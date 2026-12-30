// The market readings that are collected every day, the contracts, and what the page does when a source is silent. All numbers are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { BLS, COPY, CPI, FED, FUTURES, JOBS, copyOf, dueNow, fedOf, futuresOf, jobsOf, monthsOf, pricesOf } from '../stock-trends/readings.js';
import { AGENCIES, MOST, PERIODS, SOURCE, about, listed, pack, question, recent, rowsOf, unpack } from '../stock-trends/contracts.js';
import { collect as readings } from '../scripts/market.mjs'; import { collect as contracts } from '../scripts/contracts.mjs';

const NOW = Date.parse('2026-12-30T12:00Z'), hours = n => new Date(NOW - n * 36e5).toISOString();
const bls = f => ({ Results: { series: [{ data: Array.from({ length: 30 }, (_, i) => { const d = new Date(Date.UTC(2026, 10 - i, 15)); return { year: String(d.getUTCFullYear()), period: 'M' + String(d.getUTCMonth() + 1).padStart(2, '0'), periodName: 'x', value: String(f(i)) }; }) }] } });
const fed = (day = '2026-12-29', rate = 3.63) => ({ refRates: [{ type: 'SOFR', effectiveDate: day, percentRate: 9 }, { type: 'EFFR', effectiveDate: day, percentRate: rate, targetRateFrom: 3.5, targetRateTo: 3.75 }] });
const weeks = Array.from({ length: 53 }, (_, i) => ({ report_date_as_yyyy_mm_dd: new Date(Date.UTC(2026, 11, 22) - i * 7 * 864e5).toISOString(), open_interest_all: '2000', dealer_positions_long_all: '10', dealer_positions_short_all: '30', asset_mgr_positions_long: '500', asset_mgr_positions_short: '100', lev_money_positions_long: '50', lev_money_positions_short: String(100 + i) }));

test('readings: what each source answers is read into the numbers of the page', () => {
  assert.deepEqual(fedOf(fed()), { day: '2026-12-29', effr: 3.63, lo: 3.5, hi: 3.75 }); assert.throws(() => fedOf({ refRates: [] })); assert.throws(() => fedOf({ refRates: [{ type: 'EFFR', effectiveDate: '2026-12-29' }] }));
  const m = monthsOf(bls(i => (i === 13 ? '-' : 4.5 - i / 100))); assert.equal(m.length, 29, 'a month without a number is left out'); assert.deepEqual(m.at(-1), ['2026-11', 4.5]); assert.ok(m[0][0] < m[1][0]);
  const j = jobsOf(m); assert.equal(j.month, 'November 2026'); assert.equal(j.now, 4.5); assert.ok(j.sahm > 0.05 && j.sahm < 0.2); assert.throws(() => jobsOf(m.slice(-5)));
  assert.ok(Math.abs(pricesOf(monthsOf(bls(i => 300 - i))).change - (300 / 288 - 1)) < 1e-9); assert.equal(pricesOf(monthsOf(bls(i => (i === 12 ? '-' : 300 - i)))).change, null, 'the same month of the year before is missing');
  const f = futuresOf(weeks); assert.equal(f.length, 53); assert.deepEqual(f.at(-1), { day: '2026-12-22', open: 2000, dealer: -20, asset: 400, funds: -50 }); assert.throws(() => futuresOf(weeks.slice(0, 3)));
});
test('readings: a collected copy has the time at which its source answered, and one that is missing or odd is none', () => {
  const market = { fed: { at: hours(5), v: fedOf(fed()) }, cpi: { at: hours(9), v: monthsOf(bls(i => 300 - i)) }, futures: { at: hours(2), v: futuresOf(weeks) } }, rates = { asked: hours(20), jobs: monthsOf(bls(() => 4.2)) };
  assert.equal(copyOf('rates', { market, rates }).at, NOW - 5 * 36e5); assert.equal(copyOf('prices', { market, rates }).v.month, 'November 2026'); assert.equal(copyOf('jobs', { market, rates }).v.now, 4.2); assert.equal(copyOf('futures', { market, rates }).v.length, 53);
  for (const [k, x] of [['jobs', { market, rates: { jobs: rates.jobs } }], ['rates', { market: null, rates }], ['prices', { market: {}, rates }], ['mood', { market, rates }]]) assert.equal(copyOf(k, x), null, k);
  assert.ok(COPY > 24 && COPY < 48, 'a daily run that is late still counts, a day without one does not');
});
test('readings: the collector keeps what a silent source said before, with its time, and never goes back', async t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'market-')), file = () => JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8')); t.after(() => fs.rmSync(out, { recursive: true }));
  let says = { [FED]: fed(), [BLS + CPI]: bls(i => 300 - i), [FUTURES]: weeks }, asked = []; const get = async u => { asked.push(u); return says[u] ? { ok: true, status: 200, body: JSON.stringify(says[u]) } : { ok: false, status: 503, error: 'http_503' }; };
  assert.deepEqual((await readings({ out, now: NOW, get })).wrong, []); assert.deepEqual(Object.keys(file()), ['fed', 'cpi', 'futures']); assert.equal(file().cpi.v.length, 26);
  says = { [FED]: fed('2026-12-24', 3), [BLS + CPI]: bls(i => 301 - i) }; const r = await readings({ out, now: NOW + 864e5, get }); assert.equal(r.wrong.length, 2); assert.match(r.wrong.join(), /ends at 2026-12-24/); assert.match(r.wrong.join(), /CFTC: http_503/);
  assert.equal(file().fed.v.day, '2026-12-29'); assert.equal(file().fed.at, '2026-12-30T12:00Z'); assert.equal(file().cpi.at, '2026-12-31T12:00Z'); assert.equal(file().futures.at, '2026-12-30T12:00Z');
  asked = []; await readings({ out, live: true, now: NOW + 864e5 + 60e3, get }); assert.deepEqual(asked.sort(), [FED, FUTURES].sort(), 'during the day only what was asked some hours ago'); assert.equal(dueNow('cpi', undefined, NOW), true); assert.equal(dueNow('fed', { at: hours(1) }, NOW), false);
  says = {}; const was = fs.readFileSync(path.join(out, 'index.json'), 'utf8'); await readings({ out, now: NOW + 3 * 864e5, get }); const { tried, ...cpi } = file().cpi; assert.deepEqual({ ...file(), cpi }, JSON.parse(was), 'nothing came, so everything stands with its time'); assert.equal(tried, '2027-01-02T12:00Z');
  asked = []; await readings({ out, live: true, now: NOW + 3 * 864e5 + 36e5, get }); assert.deepEqual(asked.sort(), [FED, FUTURES].sort(), 'the BLS counts every question, so it is left alone for three hours'); asked = []; says = { [BLS + CPI]: bls(i => 301 - i) }; await readings({ out, live: true, now: NOW + 3 * 864e5 + 4 * 36e5, get }); assert.ok(asked.includes(BLS + CPI)); assert.equal(file().cpi.tried, undefined);
});

const row = (i, x) => ({ 'Award ID': 'A' + i, 'Recipient Name': 'SAMPLE WORKS ' + i, 'Award Amount': 5e6 - i, Description: 'ROAD  WORK\nON BASE', 'Start Date': '2026-01-02', 'Awarding Agency': 'Department of Energy', generated_internal_id: 'CONT_' + i, ...x });
test('contracts: one question for the page and the collector, and rows without anything that is not shown', () => {
  const q = question({ from: '2026-09-30', to: '2026-12-29', agency: AGENCIES[0], who: 'Sample' }); assert.deepEqual(q.filters.time_period, [{ start_date: '2026-09-30', end_date: '2026-12-29' }]); assert.equal(q.filters.agencies[0].name, AGENCIES[0]); assert.deepEqual(q.filters.recipient_search_text, ['Sample']); assert.equal(q.limit, MOST);
  assert.equal(question({ from: 'a', to: 'b' }).filters.agencies, undefined); assert.equal(about('ROAD  WORK\nON BASE'), 'Road work on base'); assert.equal(about(null), '');
  const l = rowsOf({ results: [row(1), row(2, { Description: null, 'Award Amount': null })] }); assert.deepEqual(unpack(JSON.parse(JSON.stringify(pack(l)))), l); assert.equal(l[1].amount, 0); assert.throws(() => rowsOf({ detail: 'no' }));
});
test('contracts: a period is written whole or stays as it was, and an old file does not stand for today', async t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'contracts-')); t.after(() => fs.rmSync(out, { recursive: true })); const read = n => JSON.parse(fs.readFileSync(path.join(out, `${n}.json`), 'utf8')); let bad = () => false; const post = async b => (bad(b) ? { ok: false, status: 502, error: 'http_502' } : { ok: true, body: JSON.stringify({ results: [row(1), row(2)] }) });
  assert.deepEqual((await contracts({ out, now: NOW, post })).done, PERIODS); const f = read(90), none = fs.mkdtempSync(path.join(os.tmpdir(), 'contracts-')); t.after(() => fs.rmSync(none, { recursive: true }));
  // The contracts of the Department of Defense come out 90 days late, so its list of the last 30 days is empty. A list of all agencies never is.
  const few = async b => ({ ok: true, body: JSON.stringify({ results: b.filters.agencies?.[0].name === AGENCIES[0] || (!b.filters.agencies && b.filters.time_period[0].start_date === '2026-10-01') ? [] : [row(1)] }) }), e = await contracts({ out: none, now: NOW, post: few }); assert.deepEqual(e.done, [30, 365]); assert.match(e.wrong[0], /^90 days: all agencies: no contract$/); assert.deepEqual(listed(JSON.parse(fs.readFileSync(path.join(none, '30.json'), 'utf8')), AGENCIES[0]), []);
  assert.deepEqual([f.from, f.to], ['2026-10-01', '2026-12-30']); assert.equal(listed(f).length, 2); assert.equal(listed(f, AGENCIES[3])[0].id, 'CONT_1'); assert.equal(listed(f, 'Nobody'), null); assert.equal(listed(null), null); assert.equal(listed(f, 'constructor'), null);
  bad = b => b.filters.time_period[0].start_date === '2026-10-02' && b.filters.agencies?.[0].name === AGENCIES[4]; const r = await contracts({ out, now: NOW + 864e5, post }); assert.deepEqual(r.done, [30, 365]); assert.match(r.wrong[0], /^90 days: Department of Veterans Affairs: http_502$/); assert.equal(read(90).updated, '2026-12-30T12:00Z'); assert.equal(read(30).updated, '2026-12-31T12:00Z');
  assert.equal(recent(f, NOW + 30 * 36e5), true); assert.equal(recent(f, NOW + 50 * 36e5), false); assert.equal(recent(null, NOW), false); assert.match(SOURCE, /^https:\/\/api\.usaspending\.gov\//);
});

/** live.js as a visitor has it, with these answers. The files of this site are asked at their address on it. */
async function visit(t, files, sources, kept = {}) {
  const was = globalThis.fetch, asked = []; t.after(() => { globalThis.fetch = was; delete globalThis.localStorage; }); globalThis.localStorage = { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } };
  globalThis.fetch = async u => { u = String(u); asked.push(u); const f = Object.keys(files).find(f => u.endsWith('/data/' + f)), v = f ? files[f] : Object.entries(sources).find(([s]) => u.startsWith(s))?.[1]; if (!v) throw new Error('no line'); return new Response(JSON.stringify(v), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const once = await import('../stock-trends/once.js'), prices = await import('../stock-trends/gauge-page.js'); once.drop(); prices.dropPrices(); return { live: await import('../stock-trends/live.js?' + Math.random()), once, asked, kept };
}
const at = h => new Date(Date.now() - h * 36e5).toISOString().slice(0, 16) + 'Z', yields = (h = 5) => ({ updated: at(h), now: [at(h).slice(0, 10), [4, 4, 4, 4, 4, 4, 4, 4, 4, 4.3, 4.4, 4.5]], jobs: monthsOf(bls(() => 4.2)), asked: at(h), gaps: [] });
test('the page takes the readings that were collected and asks only CNN itself', async t => {
  const days = Array.from({ length: 253 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)), files = { 'market/index.json': { fed: { at: at(3), v: fedOf(fed()) }, cpi: { at: at(8), v: monthsOf(bls(i => 300 - i)) }, futures: { at: at(3), v: futuresOf(weeks) } }, 'rates/index.json': yields(), 'backtest/live.json': { day: days.at(-1), index: days.map((_, i) => 700 + i / 10), moves: { days, v: {} } } };
  const { live, once, asked } = await visit(t, files, {}), m = await live.market(); assert.equal(m.rates.v.effr, 3.63); assert.equal(m.jobs.v.now, 4.2); assert.equal(m.futures.v.length, 53); assert.ok(m.prices.v.change > 0); for (const k of ['rates', 'jobs', 'prices', 'futures', 'curve']) assert.deepEqual([m[k].stale, m[k].copy], [false, true], k);
  assert.deepEqual(asked.filter(u => !u.includes('/data/')).map(u => new URL(u).host), ['production.dataviz.cnn.io']);
  assert.equal(m.mood, null); assert.equal(m.spy, true); assert.equal(m.index.length, 253); assert.ok(m.read.trend > 0 && m.read.rsi === 100, 'the trend of the fund stands in while CNN is silent'); assert.equal(m.read.mood, undefined, 'but it has no say about the mood');
  assert.equal(await live.market(), m); once.drop(); assert.notEqual(await live.market(), m, 'after newer data was collected everything is read again');
});
test('an old copy is not taken for today: the source is asked, and when it is silent the copy stands with its day', async t => {
  const old = { 'market/index.json': { fed: { at: at(90), v: fedOf(fed('2026-12-20', 3.5)) } }, 'rates/index.json': yields(300) };
  const a = await visit(t, old, { 'https://markets.newyorkfed.org/': fed() }), x = await a.live.market(); assert.deepEqual([x.rates.v.effr, x.rates.stale, x.rates.copy], [3.63, false, undefined]); assert.equal(x.curve.stale, true); assert.ok(a.asked.some(u => u.includes(JOBS)));
  const b = await visit(t, old, {}), y = await b.live.market(); assert.deepEqual([y.rates.v.effr, y.rates.stale, y.rates.copy], [3.5, true, true]); assert.ok(Date.now() - y.rates.at > 80 * 36e5); assert.equal(y.futures, null); assert.equal(y.index, null); assert.equal(y.read.trend ?? null, null);
});
