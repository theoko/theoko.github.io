import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { parseCurrent } from '../stock-trends/parse.js'; import { marketDay } from '../assets/lib/day.js'; import { due, stampOf } from '../scripts/due.mjs'; import { EVERY, changed } from '../stock-trends/watch.js';
// Made-up companies, people and filings. The feed shape follows EDGAR's latest-filings Atom, including the escaped summary.

const acc = n => `${String(n).padStart(10, '0')}-26-${String(n).padStart(6, '0')}`;
const entry = (form, cik, n, filed, role = 'Reporting', updated = `${filed}T16:30:00-05:00`) => `<entry><title>${form} - Sample ${cik} (${String(cik).padStart(10, '0')}) (${role})</title><link rel="alternate" type="text/html" href="https://www.sec.gov/Archives/edgar/data/${cik}/${acc(n).replace(/-/g, '')}/${acc(n)}-index.htm"/><summary type="html">&lt;b&gt;Filed:&lt;/b&gt; ${filed} &lt;b&gt;AccNo:&lt;/b&gt; ${acc(n)} &lt;b&gt;Size:&lt;/b&gt; 5 KB</summary><updated>${updated}</updated><category scheme="https://www.sec.gov/" label="form type" term="${form}"/><id>urn:tag:sec.gov,2008:accession-number=${acc(n)}</id></entry>`;
const feed = (...rows) => `<feed>${rows.join('')}</feed>`;
const form4 = (t, cik, day) => `<ownershipDocument><issuer><issuerCik>${cik}</issuerCik><issuerName>Sample ${t}</issuerName><issuerTradingSymbol>${t}</issuerTradingSymbol></issuer><reportingOwner><reportingOwnerId><rptOwnerName>Example Fund</rptOwnerName></reportingOwnerId><reportingOwnerRelationship><isTenPercentOwner>1</isTenPercentOwner></reportingOwnerRelationship></reportingOwner><nonDerivativeTable><nonDerivativeTransaction><securityTitle><value>Common Stock</value></securityTitle><transactionDate><value>${day}</value></transactionDate><transactionCoding><transactionCode>P</transactionCode></transactionCoding><transactionAmounts><transactionShares><value>200</value></transactionShares><transactionPricePerShare><value>10</value></transactionPricePerShare></transactionAmounts></nonDerivativeTransaction></nonDerivativeTable></ownershipDocument>`;

test('the latest-filings feed keeps Form 4 once per accession, prefers the issuer path, and drops a prefix match such as 424B2', () => {
  const day = '2026-12-24', xml = feed(entry('4', 99, 1, day, 'Reporting', '2026-12-25T01:00:00-05:00'), entry('4', 42, 1, day, 'Issuer', '2026-12-25T01:00:00-05:00'), entry('424B2', 42, 2, day), entry('4/A', 42, 3, day), entry('4', 43, 4, day));
  const got = parseCurrent(xml); assert.deepEqual(got.map(x => [x.form, x.cik, x.acc, x.date, x.path]), [['4', 42, acc(1), day, `edgar/data/42/${acc(1)}.txt`], ['4', 43, acc(4), day, `edgar/data/43/${acc(4)}.txt`]]);
  assert.deepEqual(parseCurrent('<feed></feed>'), []); assert.deepEqual(parseCurrent('not a feed'), []);
});

test('a live collect writes today from the feed, a later live run adds a new Form 4, and the day index later replaces that partial file', async t => {
  const today = marketDay(), root = fs.mkdtempSync(path.join(os.tmpdir(), 'live-')), out = path.join(root, 'out'); t.after(() => fs.rmSync(root, { recursive: true, force: true })); fs.mkdirSync(out, { recursive: true });
  const DOC = { [acc(1)]: form4('ONE', 11, today), [acc(4)]: form4('TWO', 12, today), [acc(5)]: form4('THREE', 13, today) }, ATOM = feed(entry('4', 99, 1, today, 'Reporting'), entry('4', 11, 1, today, 'Issuer'), entry('424B2', 11, 2, today), entry('4', 12, 4, today));
  const hook = path.join(root, 'net.mjs'), mock = (atom, docs) => fs.writeFileSync(hook, `const A=${JSON.stringify(atom)},D=${JSON.stringify(docs)};globalThis.fetch=async u=>{const s=String(u);console.log('ASKED '+s); if (s.includes('getcurrent')) return new Response(A,{status:200}); const a=s.match(/(\\d{10}-\\d\\d-\\d{6})\\.txt$/); if (a&&D[a[1]]) return new Response(D[a[1]],{status:200}); return new Response('',{status:404});};`);
  mock(ATOM, DOC);
  const run = extra => new Promise((ok, no) => { const p = spawn(process.execPath, ['--import', hook, 'scripts/stock-trends.mjs', '--days', '1', '--minutes', '1', '--only', 'insiders', '--out', out, ...extra], { env: { ...process.env, HOME: root } }); let s = ''; p.stdout.on('data', x => (s += x)); p.stderr.on('data', x => (s += x)); p.on('error', no); p.on('close', c => ok({ c, s })); });
  const a = await run(['--live']); assert.equal(a.c, 0, a.s); const rows = JSON.parse(fs.readFileSync(path.join(out, 'insiders', today + '.json'), 'utf8')), ix = JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8'));
  assert.deepEqual(rows.map(r => r.t).sort(), ['ONE', 'TWO']); assert.ok(ix.insiders.includes(today)); assert.deepEqual(ix.partial, [today]); assert.equal(ix.daily, undefined); assert.ok(!a.s.includes(acc(2)), a.s);
  const asked = a.s.split('\n').filter(l => l.includes(acc(1) + '.txt')); assert.equal(asked.length, 1, a.s); assert.ok(asked[0].includes('/data/11/'), a.s); assert.ok(!asked[0].includes('/data/99/'), a.s);
  mock(feed(entry('4', 11, 1, today, 'Issuer'), entry('4', 12, 4, today), entry('4', 13, 5, today)), DOC);
  const mid = await run(['--live']); assert.equal(mid.c, 0, mid.s); assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, 'insiders', today + '.json'), 'utf8')).map(r => r.t).sort(), ['ONE', 'THREE', 'TWO']);
  const line = (f, cik, n) => `${f.padEnd(12)} SAMPLE   ${String(cik).padEnd(10)}  ${today.replace(/-/g, '')}    edgar/data/${cik}/${acc(n)}.txt`;
  const IDX = [line('4', 11, 1), line('4', 12, 4), line('4', 13, 5)].join('\n'), flat = today.replace(/-/g, '');
  fs.writeFileSync(hook, `const I=${JSON.stringify(IDX)},D=${JSON.stringify(DOC)},DAY=${JSON.stringify(flat)};globalThis.fetch=async u=>{const s=String(u),i=s.match(/form\\.(\\d{8})\\.idx$/),a=s.match(/(\\d{10}-\\d\\d-\\d{6})\\.txt$/),b=i&&i[1]===DAY?I:a?D[a[1]]:null;console.log('ASKED '+s);return new Response(b||'',{status:b?200:404});};`);
  const b = await run([]); assert.equal(b.c, 0, b.s); const after = JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8'));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, 'insiders', today + '.json'), 'utf8')).map(r => r.t).sort(), ['ONE', 'THREE', 'TWO'], b.s); assert.deepEqual(after.partial || [], [], b.s); assert.ok(after.daily, b.s); assert.ok(fs.existsSync(path.join(out, 'holders', today + '.json')), b.s);
});

test('a live collect takes an earlier weekday from the feed while that day has no index', async t => {
  const today = marketDay(), root = fs.mkdtempSync(path.join(os.tmpdir(), 'live-')), out = path.join(root, 'out'), hook = path.join(root, 'net.mjs'); t.after(() => fs.rmSync(root, { recursive: true, force: true })); fs.mkdirSync(out, { recursive: true });
  let at = Date.parse(today + 'T12:00Z') - 864e5; while ([0, 6].includes(new Date(at).getUTCDay())) at -= 864e5; const before = new Date(at).toISOString().slice(0, 10);
  fs.writeFileSync(hook, `const A=${JSON.stringify(feed(entry('4', 11, 1, before, 'Issuer')))},D=${JSON.stringify(form4('ONE', 11, before))};globalThis.fetch=async u=>{const s=String(u); if (s.includes('getcurrent')) return new Response(A,{status:200}); if (s.endsWith('.txt')) return new Response(D,{status:200}); return new Response('',{status:403});};`);
  const r = await new Promise((ok, no) => { const p = spawn(process.execPath, ['--import', hook, 'scripts/stock-trends.mjs', '--live', '--days', '5', '--minutes', '1', '--only', 'insiders', '--out', out], { env: { ...process.env, HOME: root } }); let s = ''; p.stdout.on('data', x => (s += x)); p.stderr.on('data', x => (s += x)); p.on('error', no); p.on('close', c => ok({ c, s })); });
  assert.equal(r.c, 0, r.s); assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, 'insiders', before + '.json'), 'utf8')).map(x => x.t), ['ONE'], r.s);
  assert.ok(JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8')).partial.includes(before), 'the index of that day still replaces it later');
});

test('the daily gate uses the full collect, not a live filings stamp', () => {
  const at = s => Date.parse(s);
  assert.equal(stampOf({ daily: '2026-12-24T10:23Z', updated: '2026-12-24T21:07Z' }), '2026-12-24T10:23Z');
  assert.equal(stampOf({ updated: '2026-12-24T10:23Z' }), '2026-12-24T10:23Z');
  assert.equal(stampOf({}), '');
  assert.equal(due('schedule', stampOf({ daily: '2026-12-23T10:30Z', updated: '2026-12-24T21:07Z' }), at('2026-12-24T10:23Z')), true, 'an evening filings stamp must not skip the morning collect');
  assert.equal(due('schedule', stampOf({ daily: '2026-12-24T10:23Z', updated: '2026-12-24T21:07Z' }), at('2026-12-24T13:41Z')), false);
});

test('an open page treats a new index time as a change, and asks again within five minutes', () => {
  assert.equal(EVERY, 5 * 60e3); assert.equal(changed('2026-12-24T15:00Z', { updated: '2026-12-24T15:15Z' }), true);
  assert.equal(changed('2026-12-24T15:00Z', { updated: '2026-12-24T15:00Z' }), false); assert.equal(changed('2026-12-24T15:00Z', null), false); assert.equal(changed(null, { updated: '2026-12-24T15:15Z' }), true);
});

test('the filings workflow asks every quarter hour in EDGAR hours, then again after the day index', () => {
  const yml = fs.readFileSync(new URL('../.github/workflows/refresh-filings.yml', import.meta.url), 'utf8');
  assert.match(yml, /cron: "7,22,37,52 6-21 \* \* 1-5"/); assert.match(yml, /timezone: America\/New_York/);
  assert.match(yml, /cron: "22 22,23 \* \* 1-5"/); assert.match(yml, /cron: "22 0 \* \* 2-6"/);
  assert.match(yml, /scripts\/stock-trends\.mjs --live/); assert.match(yml, /refresh-stock-trends-/); assert.match(yml, /--only insiders,congress/);
});
