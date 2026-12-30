// What the page and the collector know about a source that does not answer. Made-up filings, no network.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { again, aged, answered, halfEnd, overdue, owing } from '../scripts/lib/sources.mjs'; import { silent } from '../stock-trends/watch.js'; import { keepLobby } from '../stock-trends/parse.js'; import { stampOf } from '../scripts/due.mjs'; import { AGAIN, dueNow, newMonthDue } from '../stock-trends/readings.js';
const T1 = '2026-12-28T10:00Z', T2 = '2026-12-30T10:00Z', at = s => Date.parse(s);

test('the time of a source moves only when it answers, and the reason stays next to it until then', () => {
  const a = answered(undefined, ['insiders', 'congress'], new Map(), T1); assert.deepEqual(a, { insiders: { at: T1 }, congress: { at: T1 } });
  const b = answered(a, ['insiders', 'congress', 'news'], new Map([['congress', 'http_503'], ['news', 'timeout']]), T2); assert.deepEqual(b, { insiders: { at: T2 }, congress: { at: T1, since: T2, error: 'http_503' }, news: { since: T2, error: 'timeout' } });
  assert.equal(answered(b, ['news'], new Map([['news', 'http_500']]), '2026-12-31T10:00Z').news.since, T2, 'the first failure counts');
  assert.deepEqual(answered(b, ['congress'], new Map(), T2).congress, { at: T2 }); assert.equal(answered(b, ['congress'], new Map(), T2).news.error, 'timeout', 'a source that was not asked keeps what is known');
});
test('the next try of the day asks the filings again while a main source is silent, and not for the news alone', () => {
  assert.equal(again({ sources: { congress: { at: T1, since: T2, error: 'x' } } }), true); assert.equal(again({ sources: { congress: { at: T2 }, news: { since: T1, error: 'x' }, press: { since: T1, error: 'x' } } }), false); assert.equal(again({}), false); assert.equal(again(null), false);
});
test('a run fails for a source that goes on failing for longer than its patience, not for one failure', () => {
  const s = { insiders: { at: T1, since: '2026-12-29T22:00Z', error: 'x' }, congress: { at: T1, since: T2, error: 'x' }, lobbying: { at: T1 }, tickers: { since: '2026-12-29T10:00Z', error: 'x' }, press: { since: '2026-12-29T10:00Z', error: 'x' } };
  assert.deepEqual(overdue(s, Object.keys(s), at('2026-12-30T12:00Z')), ['insiders', 'tickers']); assert.deepEqual(overdue(s, ['lobbying'], at('2026-12-30T12:00Z')), []);
});
test('the BLS is asked again on the morning of a release, twice at most, and only while a month is missing', () => {
  const due = (month, asked, now) => newMonthDue(month, asked, at(now)); assert.equal(due('2026-12', '2027-01-08T10:45Z', '2027-01-08T15:00Z'), false, 'it is here'); assert.equal(due('2026-11', '2027-01-08T10:45Z', '2027-01-08T13:35Z'), false, 'before 8:40'); assert.equal(due('2026-11', '2027-01-08T10:45Z', '2027-01-08T13:41Z'), true);
  assert.equal(due('2026-11', '2027-01-08T13:41Z', '2027-01-08T14:30Z'), false); assert.equal(due('2026-11', '2027-01-08T13:41Z', '2027-01-08T15:05Z'), true); assert.equal(due('2026-11', '2027-01-08T15:05Z', '2027-01-08T23:00Z'), false); assert.equal(due('2026-11', '2027-01-08T10:45Z', '2027-01-09T16:00Z'), false, 'not on a Saturday');
  assert.equal(due('2026-05', '2026-07-02T10:45Z', '2026-07-02T12:41Z'), true, 'summer time'); assert.equal(due('2026-11', undefined, '2027-01-08T10:00Z'), true); const e = { at: '2027-01-13T10:45Z', v: [['2026-11', 330]] }; assert.equal(dueNow('cpi', e, at('2027-01-13T13:45Z')), true); assert.equal(dueNow('cpi', { ...e, v: [['2026-12', 331]] }, at('2027-01-13T13:45Z')), false); assert.equal(AGAIN.cpi, 20);
});
test('a filing that did not answer is asked again, and given up after ten tries', () => {
  const f = { d: '2026-12-29', form: '4', path: 'edgar/data/1/a.txt', cik: 1 }; let l = owing([], [f]); assert.deepEqual(l, [{ d: f.d, form: '4', path: f.path, n: 1 }]);
  assert.deepEqual(owing(l, [], new Set([f.path])), []); for (let i = 0; i < 8; i++) l = owing(l, l); assert.equal(l[0].n, 9); assert.deepEqual(owing(l, l), []);
});
test('a source that brings out no new file for too long is named', () => {
  assert.deepEqual(['202611b', '202612a', '202602b', '202802b'].map(halfEnd), ['2026-11-30', '2026-12-15', '2026-02-28', '2028-02-29']); const now = at('2026-12-30T12:00Z');
  assert.deepEqual(aged([['Prices', '2026-11-30', 50], ['Quarters', '2026-09-30', 140]], now), []); assert.deepEqual(aged([['Prices', '2026-10-31', 50]], now), ['Prices ends on 2026-10-31, 60 days ago, and 50 is the most to expect. Has the SEC renamed them?']); assert.equal(aged([['Prices', 'x', 50]], now).length, 1);
});
test('the footer names a source only when others have answered a day longer', () => {
  const index = { updated: T2, sources: { congress: { at: T1, error: 'http_503' }, insiders: { at: T2 }, lobbying: { at: '2026-12-30T01:00Z', error: 'x' }, tickers: { error: 'x' }, other: { at: T1, error: 'x' } } };
  assert.deepEqual(silent(index, t => t.slice(0, 10)), ['The House has not answered since 2026-12-28, so its reports are from then.']); assert.deepEqual(silent({ updated: T2 }), []); assert.deepEqual(silent(null), []);
  assert.match(silent({ updated: T2, sources: { news: { at: T1, error: 'x' } } })[0], /^No office with official announcements has answered since /);
});
test('in the days of a deadline the large lobbying reports stay, in the order they came', () => {
  const l = [{ id: 1, amount: null, type: '4th Quarter - Report (No Activity)' }, { id: 2, amount: 10000 }, { id: 3, amount: null, type: 'Registration' }, { id: 4, amount: 900000 }, { id: 5, amount: 60000 }];
  assert.equal(keepLobby(l, 5), l); assert.deepEqual(keepLobby(l, 3).map(f => f.id), [3, 4, 5]); assert.deepEqual(keepLobby(l, 4).map(f => f.id), [2, 3, 4, 5]);
});

const acc = n => `${String(n).padStart(10, '0')}-26-${String(n).padStart(6, '0')}`, back = n => { let d = new Date(Date.now() - 864e5 * 1); for (;;) { if (d.getUTCDay() % 6 && !n--) return d.toISOString().slice(0, 10); d = new Date(+d - 864e5); } };
const form4 = (n, d) => `<ownershipDocument><issuer><issuerCik>${n}</issuerCik><issuerName>Sample ${n}</issuerName><issuerTradingSymbol>S${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[n % 26]}</issuerTradingSymbol></issuer><reportingOwner><reportingOwnerId><rptOwnerName>Example Person</rptOwnerName></reportingOwnerId><reportingOwnerRelationship><isDirector>1</isDirector></reportingOwnerRelationship></reportingOwner><nonDerivativeTable><nonDerivativeTransaction><transactionDate><value>${d}</value></transactionDate><transactionCoding><transactionCode>P</transactionCode></transactionCoding><transactionAmounts><transactionShares><value>${100 + n}</value></transactionShares><transactionPricePerShare><value>50</value></transactionPricePerShare></transactionAmounts></nonDerivativeTransaction></nonDerivativeTable></ownershipDocument>`;
const line = (f, n, d) => `${f.padEnd(14)} SAMPLE ${n}   ${String(n).padEnd(10)}  ${d.replace(/-/g, '')}    edgar/data/${n}/${acc(n)}.txt`;
const holder = '<SEC-HEADER>SUBJECT COMPANY:\nCOMPANY CONFORMED NAME: Sample H\nCENTRAL INDEX KEY: 11\nFILED BY:\nCOMPANY CONFORMED NAME: Example Fund\n</SEC-HEADER><percentOfClass>7.5</percentOfClass>';
/** The collector against made-up answers: `net` is the body of a function (s: the address) that returns [status, text] or nothing for 404. */
function collector(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sources-')), out = path.join(root, 'out'), hook = path.join(root, 'net.mjs'); fs.mkdirSync(out); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return { put: (f, v) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), JSON.stringify(v)); }, read: f => { try { return JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')); } catch { return null; } },
    go: (data, net, args) => { fs.writeFileSync(hook, `const D=${JSON.stringify(data)};globalThis.setTimeout=((f)=>(g,ms,...x)=>f(g,Math.min(ms,5),...x))(globalThis.setTimeout);const net=s=>{${net}};globalThis.fetch=async u=>{const s=String(u),r=net(s);console.log('ASKED '+s);return new Response(r?r[1]:'',{status:r?r[0]:404});};`); return new Promise((ok, no) => { const p = spawn(process.execPath, ['--import', hook, 'scripts/stock-trends.mjs', '--minutes', '1', '--out', out, ...args], { env: { ...process.env, HOME: root, GITHUB_ACTIONS: '' } }); let s = ''; p.stdout.on('data', x => (s += x)); p.stderr.on('data', x => (s += x)); p.on('error', no); p.on('close', c => ok({ c, s })); }); } };
}
const NET = `const i=s.match(/form\\.(\\d{8})\\.idx$/); if (i) return D.index[i[1]]?[200,D.index[i[1]]]:null; const a=s.match(/(\\d{10}-\\d\\d-\\d{6})\\.txt$/); if (a) return D.down?.includes(a[1])?[404,'']:D.docs[a[1]]?[200,D.docs[a[1]]]:null;`, key = d => d.replace(/-/g, '');

test('one Form 4 and one report of a large holder that do not answer are in the file after the next run', async t => {
  const d = back(0), n = Array.from({ length: 30 }, (_, i) => i + 1), x = collector(t), docs = Object.fromEntries([...n.map(i => [acc(i), form4(i, d)]), [acc(50), holder], [acc(51), holder]]), index = { [key(d)]: [...n.map(i => line('4', i, d)), line('SCHEDULE 13D', 50, d), line('SCHEDULE 13G', 51, d)].join('\n') }, args = ['--days', '1', '--only', 'insiders'];
  const a = await x.go({ index, docs, down: [acc(7), acc(51)] }, NET, args); assert.equal(a.c, 0, a.s); assert.equal(x.read(`insiders/${d}.json`).length, 29); assert.equal(x.read(`holders/${d}.json`).length, 1); assert.deepEqual(x.read('index.json').owed.map(f => [f.d, f.form, f.n]), [[d, '4', 1], [d, 'SCHEDULE 13G', 1]], 'a run in which none of them answered is no try');
  const b = await x.go({ index, docs }, NET, args); assert.equal(b.c, 0, b.s); assert.equal(x.read(`insiders/${d}.json`).length, 30); assert.equal(x.read(`holders/${d}.json`).length, 2); assert.equal(x.read('index.json').owed, undefined); assert.ok(!b.s.includes(`ASKED https://www.sec.gov/Archives/edgar/data/8/${acc(8)}.txt`), 'only what is missing is asked');
  const v = x.read(`insiders/${d}.json`).map(r => r.v); assert.deepEqual(v, [...v].sort((p, q) => q - p));
});
test('a day that cannot be read is not saved as an empty one, is tried again, and holds up no other day', async t => {
  const [d, e] = [back(0), back(1)], x = collector(t), docs = { [acc(1)]: form4(1, e), [acc(2)]: '<html>another format</html>' }, args = ['--days', '2', '--only', 'insiders']; x.put('index.json', { updated: T1, daily: T1, sources: { insiders: { at: T1 } }, partial: [] }); x.put(`insiders/${d}.json`, []); x.put(`holders/${d}.json`, []);
  const a = await x.go({ index: { [key(d)]: line('4', 2, d), [key(e)]: line('4', 1, e) }, docs }, NET, args), i = x.read('index.json'); assert.equal(x.read(`insiders/${e}.json`).length, 1, a.s); assert.deepEqual(x.read(`insiders/${d}.json`), []);
  assert.equal(i.sources.insiders.at, T1); assert.match(i.sources.insiders.error, /1 of 1 filings could not be read/); assert.ok(again(i), 'the next try of the day asks again'); assert.equal(i.updated, T1, 'nothing answered'); assert.equal(a.c, 0, 'one failure is no news'); x.put('index.json', { ...i, sources: { insiders: { ...i.sources.insiders, since: T1 } } }); const late = await x.go({ index: { [key(d)]: line('4', 2, d) }, docs }, NET, args); assert.equal(late.c, 1, 'and after half a day somebody hears of it'); assert.match(late.s, /No good answer for a long time: insiders since 2026-12-28/);
  const b = await x.go({ index: { [key(d)]: line('4', 3, d), [key(e)]: line('4', 1, e) }, docs: { ...docs, [acc(3)]: form4(3, d) } }, NET, args), j = x.read('index.json'); assert.equal(b.c, 0, b.s); assert.equal(x.read(`insiders/${d}.json`).length, 1); assert.ok(j.sources.insiders.at > T1); assert.equal(j.sources.insiders.error, undefined); assert.equal(stampOf(j), j.updated);
  const c = await x.go({ index: { [key(back(2))]: 'Form Type   Company Name\n-----' }, docs }, NET, ['--days', '3', '--only', 'insiders']); assert.match(c.s, /no Form 4 in the index of a weekday/); assert.equal(x.read(`insiders/${back(2)}.json`), null);
});
test('a live run says which source failed and keeps the times of the others, without failing itself', async t => {
  const x = collector(t), old = { updated: T1, filings: { 1: { name: 'A', filed: back(3), year: '2026', v: 99, trades: [] } } }; x.put('congress.json', old); x.put('lobbying.json', { updated: '2026-12-28', filings: [{ id: 'a', posted: back(1), issues: [] }] }); x.put('index.json', { updated: T1, daily: T1, sources: { congress: { at: T1 }, lobbying: { at: T1 } } });
  const a = await x.go({}, `if (s.includes('/api/v1/filings/')) return [200, JSON.stringify({ results: [{ filing_uuid: 'b', dt_posted: '${back(0)}T10:00:00-05:00', client: {}, registrant: {} }], next: null })]; return [503, ''];`, ['--live', '--only', 'congress,lobbying,news']), i = x.read('index.json'); assert.equal(a.c, 0, a.s);
  assert.equal(i.sources.congress.at, T1); assert.match(i.sources.congress.error, /http_503/); assert.ok(i.sources.lobbying.at > T1); assert.equal(i.sources.lobbying.error, undefined); assert.ok(i.sources.news.error && i.sources.press.error); assert.equal(i.daily, T1); assert.ok(i.updated > T1); assert.deepEqual(x.read('congress.json'), old); assert.equal(x.read('lobbying.json').filings.length, 2);
});

test('a filing that does not answer leaves in the file what was there, and the tries are not used up while nobody answers', async t => {
  const d = back(0), n = Array.from({ length: 30 }, (_, i) => i + 1), x = collector(t), index = { [key(d)]: [...n.map(i => line('4', i, d)), line('SCHEDULE 13D', 50, d)].join('\n') }, docs = Object.fromEntries(n.map(i => [acc(i), form4(i, d)])), args = ['--live', '--days', '1', '--only', 'insiders'];
  x.put(`insiders/${d}.json`, [{ t: 'SG', c: 'Sample 7', k: 7, o: 'From the feed', r: '', b: 1, d, s: 1, p: 9e6, v: 9e6, a: 1, x: 0, w: 'm', u: `7/${acc(7)}.txt` }]); x.put(`holders/${d}.json`, [{ company: 'Sample H', cik: 11, holder: 'Example Fund', pct: 7.5, form: '13D', u: `50/${acc(50)}.txt` }]); x.put('index.json', { updated: T1, daily: T1, partial: [d] });
  const a = await x.go({ index, docs, down: [acc(7), acc(50)] }, NET, args); assert.equal(a.c, 0, a.s); const l = x.read(`insiders/${d}.json`); assert.equal(l.length, 30); assert.equal(l[0].o, 'From the feed'); assert.equal(x.read(`holders/${d}.json`).length, 1);
  for (let i = 0; i < 3; i++) await x.go({ index: {}, docs: {}, down: [] }, "return [403, ''];", args); assert.deepEqual(x.read('index.json').owed.map(f => f.n), [1, 1]); assert.match(x.read('index.json').sources.insiders.error, /feed|does not give out/);
});
test('an SEC that refuses everybody is not taken for a week of holidays', async t => {
  const x = collector(t), days = [1, 2, 3, 4, 5].map(back); for (const d of days) { x.put(`insiders/${d}.json`, [{ u: `1/${acc(1)}.txt`, v: 1, t: 'A', b: 1, d, w: 'm' }]); x.put(`holders/${d}.json`, []); } x.put('index.json', { updated: T1, daily: T1, sources: { insiders: { at: T1 } } });
  const a = await x.go({}, "return [403, ''];", ['--days', '6', '--only', 'insiders']); assert.match(x.read('index.json').sources.insiders.error, /does not give out its lists/, a.s); assert.equal(x.read('index.json').sources.insiders.at, T1);
  const b = await x.go({ index: { [key(days[0])]: line('4', 1, days[0]) }, docs: {} }, NET.replace(':null; const a', ":[403, '']; const a"), ['--days', '6', '--only', 'insiders']); assert.equal(x.read('index.json').sources.insiders.error, undefined, b.s);
});
test('a lobbying run that breaks off leaves no hole behind: the next one reads on past what it has seen', async t => {
  const y = new Date().getUTCFullYear(), x = collector(t), net = `const N=D.n, u=new URL(s), p=+(u.searchParams.get('page')||1); if (!s.includes('filing_year=${y}')) return [200, JSON.stringify({results:[],next:null})]; if (p===D.bad) return [404,'']; const ids=Array.from({length:N},(_,i)=>N-i).slice((p-1)*25,p*25); return [200, JSON.stringify({ results: ids.map(i=>({ filing_uuid: 'f'+i, dt_posted: '${back(0)}T10:00:00-05:00', client: {}, registrant: {} })), next: p*25<N ? 'https://lda.gov/api/v1/filings/?filing_year=${y}&page='+(p+1) : null })];`, args = ['--live', '--only', 'lobbying'], ids = () => new Set(x.read('lobbying.json').filings.map(f => f.id));
  await x.go({ n: 100 }, net, args); assert.equal(ids().size, 100); assert.equal(x.read('lobbying.json').loose, undefined); const a = await x.go({ n: 300, bad: 4 }, net, args); assert.equal(ids().size, 175); assert.match(x.read('index.json').sources.lobbying.error, /http_404/, a.s); assert.equal(x.read('lobbying.json').loose.ids.length, 75);
  await x.go({ n: 310 }, net, args); assert.deepEqual([...ids()].length, 310); assert.equal(x.read('lobbying.json').loose, undefined); const c = await x.go({ n: 312 }, net, args); assert.equal(ids().size, 312); assert.ok((c.s.match(/ASKED/g) || []).length <= 3, 'and then only the first page again');
});

/** scripts/rates.mjs with made-up answers. at: the time that it takes for now. */
function ratesRun(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rates-')), file = path.join(dir, 'index.json'), pre = path.join(dir, 'pre.mjs'); t.after(() => fs.rmSync(dir, { recursive: true }));
  const go = ({ now, table = null, jobs = null, live = true }) => new Promise(ok => {
    fs.writeFileSync(pre, `const real = Date, start = ${at(now)} - real.now(); globalThis.Date = class extends real { constructor(...x) { super(...(x.length ? x : [real.now() + start])); } static now() { return real.now() + start; } }; globalThis.fetch = async u => { console.log('ASKED ' + new URL(u).host); const b = String(u).includes('treasury') ? ${JSON.stringify(table)} : ${JSON.stringify(jobs && JSON.stringify({ Results: { series: [{ data: jobs }] } }))}; return new Response(b ?? '', { status: b ? 200 : 503 }); };`);
    const p = spawn(process.execPath, ['--import', pre, new URL('../scripts/rates.mjs', import.meta.url).pathname, '--out', dir, ...(live ? ['--live'] : [])]); let s = ''; p.stdout.on('data', d => { s += d; }); p.stderr.on('data', d => { s += d; }); p.on('close', c => ok({ c, s, asked: [...new Set([...s.matchAll(/ASKED (\S+)/g)].map(m => m[1]))].sort() }));
  });
  return { go, read: () => JSON.parse(fs.readFileSync(file, 'utf8')), put: x => fs.writeFileSync(file, JSON.stringify(x)) };
}
test('unemployment is asked for on the morning of its release, also when the yields of the day are here', async t => {
  const x = ratesRun(t), gaps = Array.from({ length: 443 }, (_, i) => [`${1990 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`, 1]), jobs = gaps.slice(0, -1).map(g => [g[0], 4]), BLS = 'api.bls.gov', now = ['2027-01-07', Array(12).fill(4)], file = { updated: '2027-01-07T22:00Z', now, ago: null, gaps, jobs, asked: '2027-01-08T10:45Z' }; assert.equal(jobs.at(-1)[0], '2026-10');
  x.put(file); const early = await x.go({ now: '2027-01-08T13:35Z' }); assert.deepEqual(early.asked, [], early.s);
  const a = await x.go({ now: '2027-01-08T13:45Z', jobs: [{ year: '2026', period: 'M12', value: '4.4' }, { year: '2026', period: 'M13', value: '9' }] }); assert.deepEqual(a.asked, [BLS], a.s); assert.equal(a.c, 0); assert.deepEqual(x.read().jobs.at(-1), ['2026-12', 4.4]); assert.equal(x.read().asked, '2027-01-08T13:45Z'); assert.deepEqual(x.read().now, now); assert.deepEqual((await x.go({ now: '2027-01-08T16:00Z' })).asked, [], 'it is here');
  x.put(file); const b = await x.go({ now: '2027-01-08T13:45Z' }); assert.deepEqual([b.asked, b.c], [[BLS], 0], b.s); assert.equal(x.read().tried, '2027-01-08T13:45Z'); assert.equal(x.read().asked, file.asked); assert.deepEqual((await x.go({ now: '2027-01-08T15:30Z' })).asked, [], 'it counts every question'); assert.deepEqual((await x.go({ now: '2027-01-08T16:50Z' })).asked, [BLS]);
  // A file from before the answer of the BLS had a time of its own: its age counts from the file.
  const { asked: _, ...older } = file; x.put({ ...older, updated: '2027-01-07T10:00Z' }); const c = await x.go({ now: '2027-01-08T10:45Z', live: false, table: 'Date,"2 Yr","10 Yr"\n' + gaps.flatMap(([m]) => Array.from({ length: 12 }, (_, d) => `${m.slice(5)}/${String(d + 1).padStart(2, '0')}/${m.slice(0, 4)},3,4`)).concat('01/07/2027,3,4').join('\n') }); assert.equal(c.c, 0, c.s); assert.deepEqual(c.asked, [BLS, 'home.treasury.gov']);
  x.put({ ...older, updated: '2027-01-02T10:00Z' }); const d = await x.go({ now: '2027-01-08T10:45Z', live: false, table: 'Date,"2 Yr","10 Yr"\n' + gaps.flatMap(([m]) => Array.from({ length: 12 }, (_, d) => `${m.slice(5)}/${String(d + 1).padStart(2, '0')}/${m.slice(0, 4)},3,4`)).concat('01/07/2027,3,4').join('\n') }); assert.equal(d.c, 1, 'silent for six days'); assert.match(d.s, /Bureau of Labor Statistics has not answered/);
});
test('the page reads from the second place when the first is slow or silent, and a file that is not there changes nothing', async t => {
  const was = [globalThis.fetch, globalThis.location], asked = []; t.after(() => { globalThis.fetch = was[0]; if (was[1]) globalThis.location = was[1]; else delete globalThis.location; }); globalThis.location = { hostname: 'theoko.github.io' };
  let raw = u => (u.endsWith('gone.json') ? new Response('', { status: 404 }) : new Response('1')); globalThis.fetch = async u => { u = String(u); const first = u.startsWith('https://raw.'); asked.push(first ? 'first' : 'second'); return first ? raw(u) : u.endsWith('gone.json') ? new Response('', { status: 404 }) : new Response('2'); };
  const { loadData } = await import('../assets/lib/data.js?place'); assert.equal(await loadData('a.json'), 1); await assert.rejects(loadData('gone.json'), /404/); assert.equal(await loadData('a.json'), 1, 'still the first'); raw = () => { throw new TypeError('no line'); }; assert.equal(await loadData('a.json'), 2); raw = () => new Response('1'); asked.length = 0; assert.equal(await loadData('a.json'), 2); assert.deepEqual(asked, ['second']);
});
