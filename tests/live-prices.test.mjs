// Share prices newer than the SEC's lists: collected into their own file, preferred by the page, never mixed into the look-back study.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lastClose } from '../stock-trends/following.js';
import { fresh } from '../stock-trends/watch.js';
import { preferGauge, preferMoves, preferYear, yahooNames, chartCloses } from '../stock-trends/prices.js';
import { carried, steady, closedBy, collect, entry, scaleOf, weekEnds, weekRow } from '../scripts/closes.mjs';
import { loadData } from '../assets/lib/data.js';

// 260 weekdays that end on 2026-12-24
const DAYS = (() => { const out = []; for (let t = Date.UTC(2026, 11, 24); out.length < 260; t -= 864e5) if (![0, 6].includes(new Date(t).getUTCDay())) out.unshift(new Date(t).toISOString().slice(0, 10)); return out; })();
const chart = (closes, days = DAYS, adj = null) => ({ chart: { result: [{ meta: { exchangeTimezoneName: 'America/New_York' }, timestamp: days.map(d => Date.parse(d + 'T14:30:00Z') / 1000),
  indicators: { quote: [{ close: closes }], ...(adj && { adjclose: [{ adjclose: adj }] }) } }], error: null } });
const wave = base => DAYS.map((_, i) => base + i / 10 + Math.sin(i) * 2);

function world(keys) {
  const data = mkdtempSync(join(tmpdir(), 'closes-')), put = (f, o) => { mkdirSync(join(data, f, '..'), { recursive: true }); writeFileSync(join(data, f), JSON.stringify(o)); };
  put('backtest/gauge.json', { updated: '2026-12-25T02:26Z', day: '2026-11-27', v: Object.fromEntries(keys.map(k => [k, [50, 50, 50, 50, 50, 10, 0, 0]])), good: {}, past: { to: '2026-11-02' } });
  put('backtest/moves.json', { updated: '2026-12-25T02:26Z', days: ['2025-11-17', '2026-11-27'], v: Object.fromEntries(keys.map(k => [k, [20, 10, 0, 9, 11]])) });
  put('stock-trends/tickers.json', [['BRK-B', 1, 'Sample']]);
  return { data, read: f => readFileSync(join(data, f), 'utf8'), live: join(data, 'backtest/live.json'), drop: () => rmSync(data, { recursive: true, force: true }) };
}
const server = (answers, seen = [], lots = []) => async url => {
  const names = new URL(url).searchParams.get('symbols').split(','), result = names.filter(s => answers[s]).map(symbol => ({ symbol, response: chart(answers[symbol]).chart.result })).reverse();
  seen.push(...names); lots.push(names.length);
  if (names.length > 20) return new Response('{}', { status: 400 });
  return new Response(JSON.stringify({ spark: { result, error: null } }), { status: result.length ? 200 : 404 });
};

test('closes: a class share is found, only the live file is written, and the SEC files stay as they were', async () => {
  const w = world(['AAA', 'BRKB']);
  try {
    const was = [w.read('backtest/gauge.json'), w.read('backtest/moves.json')], seen = [], aaa = wave(100);
    const r = await collect({ data: w.data, fetch: server({ SPY: wave(700), AAA: aaa, 'BRK-B': wave(500) }, seen), minutes: 1 });
    assert.equal(r.ok, true, r.reason);
    const live = JSON.parse(readFileSync(w.live, 'utf8'));
    assert.equal(live.day, '2026-12-24');
    assert.deepEqual(Object.keys(live.gauge.v).sort(), ['AAA', 'BRKB']);
    assert.equal(live.gauge.v.AAA.length, 8);
    assert.equal(live.moves.v.AAA[1], +aaa.at(-1).toPrecision(5));
    assert.equal(live.moves.v.AAA[2], 0);
    assert.equal(live.moves.days.at(-1), '2026-12-24');
    assert.ok(seen.includes('BRK-B'));
    assert.deepEqual([w.read('backtest/gauge.json'), w.read('backtest/moves.json')], was);
  } finally { w.drop(); }
});

test('closes: many shares go out in lots of at most 20, and every one keeps its own price', async () => {
  const keys = Array.from({ length: 45 }, (_, i) => 'A' + String.fromCharCode(65 + (i % 26), 65 + Math.floor(i / 26))), w = world(keys);
  try {
    const lots = [], r = await collect({ data: w.data, fetch: server({ SPY: wave(700), ...Object.fromEntries(keys.map((k, i) => [k, wave(50 + i)])) }, [], lots), minutes: 1 });
    assert.equal(r.ok, true, r.reason);
    assert.deepEqual(lots, [1, 20, 20, 6, 1], 'the last one is the listed share that is not known, under its other name');
    const v = JSON.parse(readFileSync(w.live, 'utf8')).moves.v;
    keys.forEach((k, i) => assert.equal(v[k][1], +wave(50 + i).at(-1).toPrecision(5)));
  } finally { w.drop(); }
});

test('closes: an unchanged market writes nothing, a moved one does', async () => {
  const w = world(['AAA']);
  try {
    const spy = wave(700), get = server({ SPY: spy, AAA: wave(100) });
    await collect({ data: w.data, fetch: get, minutes: 1, now: Date.parse('2026-12-24T20:00Z') });
    const first = readFileSync(w.live, 'utf8'); assert.match(first, /2026-12-24T20:00Z/);
    await collect({ data: w.data, fetch: get, minutes: 1, now: Date.parse('2026-12-24T21:00Z') });
    assert.equal(readFileSync(w.live, 'utf8'), first);
    const moved = [...spy]; moved[moved.length - 1] += 3;
    await collect({ data: w.data, fetch: server({ SPY: moved, AAA: wave(100) }), minutes: 1, now: Date.parse('2026-12-24T21:00Z') });
    assert.equal(JSON.parse(readFileSync(w.live, 'utf8')).updated, '2026-12-24T21:00Z');
  } finally { w.drop(); }
});

test('closes: too few answers, or no market calendar, write no file', async () => {
  const w = world(['AAA', 'BBB', 'CCC', 'DDD', 'EEE']);
  try {
    assert.equal((await collect({ data: w.data, fetch: server({ SPY: wave(700), AAA: wave(100) }), minutes: 1 })).ok, false);
    assert.equal(existsSync(w.live), false);
    assert.equal((await collect({ data: w.data, fetch: server({ AAA: wave(100) }), minutes: 1 })).ok, false);
    assert.equal(existsSync(w.live), false);
  } finally { w.drop(); }
});

test('prices: Yahoo names and closes', () => {
  assert.equal(yahooNames('BRKB', 'BRK.B')[0], 'BRK-B');
  assert.deepEqual(yahooNames('BFB'), ['BFB', 'BF-B']);
  assert.equal(yahooNames('GOOGL')[0], 'GOOGL');
  const days = ['2026-12-22', '2026-12-23', '2026-12-24'];
  assert.deepEqual([...chartCloses(chart([10, null, 12], days))], [['2026-12-22', 10], ['2026-12-24', 12]]);
  assert.deepEqual([...chartCloses(chart([10, 11, 12], days, [5, 5.5, 12]))].map(x => x[1]), [5, 5.5, 12]);
  assert.equal(chartCloses({}).size, 0);
});

test('prices: the newer file wins, the look-back study keeps its own day', () => {
  const sec = { day: '2026-11-27', v: { AAA: [1], OLD: [2] }, good: { AAA: 1 }, past: { to: '2026-11-02' } }, moves = { days: ['2025-11-17', '2026-11-27'], v: { AAA: [1, 2, 0] } };
  const live = { day: '2026-12-24', source: 'Yahoo Finance', gauge: { v: { AAA: [9] } }, moves: { days: ['2026-12-23', '2026-12-24'], v: { AAA: [1, 3, 0] } } };
  const g = preferGauge(sec, live);
  assert.equal(g.day, '2026-12-24'); assert.equal(g.studyDay, '2026-11-27'); assert.equal(g.past, sec.past); assert.deepEqual(g.v, { AAA: [9] });
  assert.equal(preferMoves(moves, live).v.AAA[1], 3);
  for (const none of [null, { ...live, day: '2026-11-27' }]) { assert.equal(preferGauge(sec, none).day, '2026-11-27'); assert.equal(preferGauge(sec, none).studyDay, '2026-11-27'); assert.equal(preferMoves(moves, none), moves); }
});

const secYear = () => ({ till: '2026-09-30', weeks: ['2026-11-12', '2026-11-19', '2026-11-27'], v: { AAA: [10, 11, 12], BBB: [100, 110, 120], CCC: [5, 5, 5] }, b: { AAA: '000', BBB: '010', CCC: '000' }, i: { AAA: [[0, 1, 9, 0, 0], [2, 0, 0, 1, 7]], CCC: [[1, 1, 9, 0, 0]], NEW: [[2, 1, 50, 0, 0]] }, s: { BBB: [['2026-11-18', 2]], CCC: [['2026-11-18', 3]] } });
const closes = over => ({ after: '2026-11-27', source: 'Yahoo Finance', weeks: ['2026-11-19', '2026-11-27', '2026-12-04'], v: { AAA: [11.1, 12.1, 13], BBB: [55, 60, 61], NEW: [0, 7, 8] }, b: { AAA: '000', BBB: '000', NEW: '-10' }, ...over });
const now = (days, v) => ({ day: days.at(-1), moves: { days: ['2026-12-03', '2026-12-04', ...days], v } }), D = ['2026-12-07', '2026-12-08', '2026-12-09'];
test('preferYear: daily closes stand instead of the prices of the SEC, the last price stands for the week that is not over, and the year stays one year', () => {
  const sec = secYear(), y = preferYear(sec, closes(), now(D, { AAA: [20, 14.1234, 0, 9, 15], BBB: [20, 62, 1, 50, 70], NEW: [null, 8.5, 9, 7, 9], CCC: [20, 99, 0, 5, 99] }));
  assert.deepEqual(y.weeks, ['2026-11-27', '2026-12-04', '2026-12-09']);
  assert.deepEqual(y.v, { AAA: [12.1, 13, 14.12], BBB: [60, 61, 62], NEW: [7, 8, 0], CCC: [5, 0, 0] }, 'a share without daily closes keeps those of the SEC, and gets no price from another source');
  assert.deepEqual(y.b, { AAA: '002', BBB: '003', NEW: '10-', CCC: '0--' }, 'a week that is not over stands on its real trading day');
  assert.deepEqual(y.i, { AAA: [[0, 0, 0, 1, 7]], NEW: [[0, 1, 50, 0, 0]] }, 'trades move with their weeks and leave with them');
  assert.deepEqual(y.s, { CCC: [['2026-11-18', 3]] }, 'the daily closes have no split that was only guessed');
  assert.equal(y.short, 2); assert.equal(y.secTo, '2026-11-27'); assert.equal(y.till, '2026-09-30'); assert.equal(y.source, 'Yahoo Finance'); assert.ok(y.closes.AAA && !y.closes.CCC);
  assert.deepEqual(sec, secYear(), 'the file that came in is not changed');
});
test('preferYear: more than one week after the last file, and none', () => {
  const l = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-14'], y = preferYear(secYear(), closes(), now(l, { AAA: [20, 15, 0, 9, 15], BBB: [20, 62, 2, 50, 70] }));
  assert.deepEqual(y.weeks, ['2026-12-04', '2026-12-11', '2026-12-14']); assert.deepEqual(y.v.AAA, [13, 0, 15]); assert.deepEqual(y.v.BBB, [61, 62, 0]); assert.deepEqual([y.b.AAA, y.b.BBB, y.short], ['0-4', '01-', 4]);
  for (const none of [null, now([], {})]) { const x = preferYear(secYear(), closes(), none); assert.deepEqual(x.weeks, closes().weeks); assert.deepEqual(x.v.AAA, [11.1, 12.1, 13]); assert.equal(x.short, 0); }
});
test('preferYear: the SEC file stays as it is when the daily closes do not follow it', () => {
  const s = secYear();
  for (const c of [null, {}, closes({ after: '2026-11-19' }), closes({ weeks: ['2026-11-27', '2026-12-04'] })]) assert.equal(preferYear(s, c, now(D, { AAA: [20, 14, 0, 9, 15] })), s);
});

const ENDS = ['2026-10-30', '2026-11-06', '2026-11-13', '2026-11-20', '2026-11-27'], place = d => DAYS.indexOf(d), p4 = x => +x.toPrecision(4);
/** The yearly files of the SEC for these shares: { TICKER: prices }. */
const yearly = (w, by, ends = ENDS) => { mkdirSync(join(w.data, 'backtest/year'), { recursive: true }); const l = {}; for (const [t, v] of Object.entries(by)) { const f = l[t[0]] ||= { weeks: ends, v: {}, b: {}, i: {}, s: {} }; f.v[t] = v; f.b[t] = '0'.repeat(ends.length); } for (const [k, f] of Object.entries(l)) writeFileSync(join(w.data, `backtest/year/${k}.json`), JSON.stringify(f)); };
const book = (w, l) => { const f = join(w.data, `backtest/weekly/${l}.json`); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };

test('closes: a year of weekly closes is written for every share, on the weeks of the SEC and those after them', async () => {
  const w = world(['AAA', 'BBB', 'CCC']), a = wave(100), b = wave(60), c = wave(300);
  try {
    yearly(w, { AAA: ENDS.map(d => a[place(d)]), BBB: ENDS.map(d => 2 * b[place(d)]), CCC: [9, 30, 4, 80, 11] }); writeFileSync(join(w.data, 'stock-trends/tickers.json'), JSON.stringify([['AAA', 1, 'Sample'], ['ANEW', 2, 'Not in the lists of the SEC']]));
    const fetch = server({ SPY: wave(700), AAA: a, BBB: b, CCC: c, ANEW: DAYS.map((_, i) => (i < 252 ? null : 0.5 + i / 1000)) }), run = t => collect({ data: w.data, fetch, minutes: 1, now: Date.parse(t) });
    let r = await run('2026-12-24T18:00Z'); assert.equal(r.ok, true, r.reason);
    const weeks = ['2026-11-20', '2026-11-27', '2026-12-04', '2026-12-11', '2026-12-18'], A = book(w, 'A');
    assert.deepEqual([A.after, A.weeks, A.source], ['2026-11-27', weeks, 'Yahoo Finance']);
    assert.deepEqual(A.v.AAA, weeks.map(d => p4(a[place(d)]))); assert.equal(A.b.AAA, '00000');
    assert.deepEqual([A.v.ANEW, A.b.ANEW], [[0, 0, 0, 0, p4(0.5 + place('2026-12-18') / 1000)], '----0'], 'a new listing begins where it begins');
    assert.deepEqual(book(w, 'B').v.BBB, weeks.map(d => p4(b[place(d)])), 'a split: the closes of the whole year are on the new scale');
    assert.deepEqual(book(w, 'C').v, {}, 'not listed, and other prices than those of the SEC: another company under the same name');
    const live = JSON.parse(readFileSync(w.live, 'utf8')); assert.equal(live.weeks, undefined); assert.equal(live.index.length, live.moves.days.length); assert.equal(live.index.at(-1), live.spy); assert.deepEqual(live.moves.v.ANEW, [null, 0.759, 0, 0.752, 0.759]); assert.equal(live.gauge.v.ANEW, undefined, 'too young for a number, but with a price');
    // The next hours change the last price and nothing in the weeks that are over.
    const was = A.updated, y = preferYear(JSON.parse(readFileSync(join(w.data, 'backtest/year/A.json'), 'utf8')), A, live); assert.deepEqual(y.weeks.slice(-2), ['2026-12-18', '2026-12-24']); assert.equal(y.v.AAA.at(-1), p4(a.at(-1))); assert.equal(y.b.AAA.at(-1), '1');
    r = await run('2026-12-24T19:00Z'); assert.equal(r.reason, 'nothing moved'); r = await run('2026-12-24T22:00Z'); assert.equal(r.ok, true); assert.equal(book(w, 'A').updated, was);
    // A new file of the SEC moves the weeks, also on a day when no price moved.
    yearly(w, { AAA: ENDS.map(d => a[place(d) + 5]) }, ENDS.map(d => DAYS[place(d) + 5]));
    r = await run('2026-12-25T02:00Z'); assert.notEqual(r.reason, 'nothing moved'); assert.equal(book(w, 'A').after, '2026-12-04');
  } finally { w.drop(); }
});

test('closes: every listed share is asked for, also those that the lists of the SEC lack and those under $2', async () => {
  const w = world(['AAA']);
  try {
    writeFileSync(join(w.data, 'stock-trends/tickers.json'), JSON.stringify([['AAA', 1, 'A'], ['CHEAP', 2, 'B'], ['T-PC', 3, 'C'], ['CASH', 4, 'D'], ['GONE', 5, 'E']]));
    const seen = [], r = await collect({ data: w.data, fetch: server({ SPY: wave(700), AAA: wave(100), CHEAP: wave(100).map(x => x / 1000), 'T-PC': wave(20), CASH: DAYS.map((_, i) => 100 + i / 1000) }, seen), minutes: 1 });
    assert.equal(r.ok, true, r.reason); assert.match(r.reason, /4 of the 5 listed shares/); assert.ok(seen.includes('T-PC'));
    const l = JSON.parse(readFileSync(w.live, 'utf8')); assert.deepEqual(Object.keys(l.moves.v), ['AAA', 'CASH', 'CHEAP', 'SPY', 'TPRC'].filter(k => l.moves.v[k])); assert.equal(l.moves.v.CHEAP[1], +(wave(100).at(-1) / 1000).toPrecision(5));
    assert.deepEqual(Object.keys(l.gauge.v), ['AAA', 'CHEAP', 'TPRC']); assert.equal(l.moves.v.CASH[0], 0, 'a price that hardly moves has no fear in it');
  } finally { w.drop(); }
});

test('closes: a share that gets no answer once keeps its last price with its day', async () => {
  const keys = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'], w = world(keys), all = Object.fromEntries(keys.map((k, i) => [k, wave(50 + 9 * i)])), extra = Array.from({ length: 16 }, (_, i) => 'Z' + String.fromCharCode(65 + i) + 'Q');
  try {
    writeFileSync(join(w.data, 'stock-trends/tickers.json'), JSON.stringify([...keys, ...extra].map((k, i) => [k, i + 1, k])));
    const day = n => { const days = DAYS.slice(0, n), cut = l => l.slice(0, n); return async url => { const names = new URL(url).searchParams.get('symbols').split(','); if (n === 260 && names.includes('ZPQ')) return new Response('{}', { status: 400 }); return new Response(JSON.stringify({ spark: { result: names.filter(s => s === 'SPY' || all[s] || extra.includes(s)).map(symbol => ({ symbol, response: chart(cut(symbol === 'SPY' ? wave(700) : all[symbol] || wave(30)), days).chart.result })) } }), { status: 200 }); }; };
    assert.equal((await collect({ data: w.data, fetch: day(259), minutes: 1, now: Date.parse('2026-12-23T18:00Z') })).ok, true);
    const was = JSON.parse(readFileSync(w.live, 'utf8')); assert.equal(was.moves.v.ZPQ[2], 0);
    const r = await collect({ data: w.data, fetch: day(260), minutes: 1, now: Date.parse('2026-12-24T18:00Z') }), l = JSON.parse(readFileSync(w.live, 'utf8')); assert.equal(r.ok, true, r.reason);
    assert.equal(l.day, '2026-12-24'); assert.deepEqual(l.moves.v.ZPQ, [was.moves.v.ZPQ[0], was.moves.v.ZPQ[1], 1, ...was.moves.v.ZPQ.slice(3)]); assert.deepEqual(l.gauge.v.ZPQ, was.gauge.v.ZPQ);
  } finally { w.drop(); }
});

test('closes: a share of which Yahoo has only the newest prices keeps the year that the SEC has', async () => {
  const w = world(['AAA']), a = wave(100), few = n => wave(40).map((x, i) => (i < 260 - n ? null : x));
  try {
    yearly(w, { AAA: ENDS.map(d => a[place(d)]), ATO: [38, 39, 40, 41, 42] }); writeFileSync(join(w.data, 'stock-trends/tickers.json'), JSON.stringify([['AAA', 1, 'A'], ['ATO', 2, 'Taken over']]));
    const run = (n, t) => { rmSync(w.live, { force: true }); return collect({ data: w.data, fetch: server({ SPY: wave(700), AAA: a, ATO: few(n) }), minutes: 1, now: Date.parse(t) }); };
    assert.equal((await run(9, '2026-12-24T18:00Z')).ok, true); assert.deepEqual(Object.keys(book(w, 'A').v), ['AAA']); const live = JSON.parse(readFileSync(w.live, 'utf8')), sec = JSON.parse(readFileSync(join(w.data, 'backtest/year/A.json'), 'utf8')); assert.ok(live.moves.v.ATO, 'its price is there');
    assert.deepEqual(preferYear(sec, book(w, 'A'), live).v.ATO.filter(Boolean), [42], 'the weeks of the SEC move on with the others'); assert.equal((await run(260, '2026-12-24T18:00Z')).ok, true); assert.deepEqual(Object.keys(book(w, 'A').v), ['AAA', 'ATO']);
  } finally { w.drop(); }
});
test('steady: a close that is missing in one answer does not move a week that is over, and a split does', () => {
  const was = { v: [10, 11, 12], b: '000' }, row = (v, b) => ({ v, b }); assert.deepEqual(steady(row([10, 11, 11.5], '001'), was), was); assert.deepEqual(steady(row([10, 11, 0], '00-'), was), was); assert.deepEqual(steady(row([5, 5.5, 5.75], '001'), was), row([5, 5.5, 5.75], '001'));
  assert.deepEqual(steady(row([10, 11, 12], '000'), row([10, 11, 11.5], '001')), was, 'the price nearer to the end of its week comes in'); assert.deepEqual(steady(row([10, 11, 12.1], '000'), was), row([10, 11, 12.1], '000')); assert.deepEqual(steady(row([1, 2], '00'), was), row([1, 2], '00')); assert.deepEqual(steady(row([1], '0'), undefined), row([1], '0'));
});
test('carried: a share without an answer when a week ends keeps its year, and the new week gets its last known price', () => {
  const cal = DAYS, weeks = ENDS.slice(1).concat('2026-12-04'), o = { weeks: ENDS, v: { AAA: [1, 2, 3, 4, 5] }, b: { AAA: '00100' } }, go = last => carried('AAA', o, weeks, last, cal);
  assert.deepEqual(go({ day: '2026-12-03', price: 6 }), { v: [2, 3, 4, 5, 6], b: '01001' }); assert.deepEqual(go({ day: '2026-11-27', price: 6 }), { v: [2, 3, 4, 5, 0], b: '0100-' }, 'a price of the week before is no price of this one'); assert.deepEqual(go({ day: '2026-12-07', price: 6 }), { v: [2, 3, 4, 5, 0], b: '0100-' }); assert.deepEqual(go(null), { v: [2, 3, 4, 5, 0], b: '0100-' });
  assert.equal(carried('BBB', o, weeks, null, cal), null); assert.equal(carried('AAA', null, weeks, null, cal), null); assert.equal(carried('AAA', { weeks: ['2025-01-03'], v: { AAA: [1] }, b: { AAA: '0' } }, weeks, null, cal), null);
});
test('closes: no answer at the end of a week, an answer of the day before, and a new list of the SEC', async () => {
  const keys = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'], w = world(keys), extra = Array.from({ length: 16 }, (_, i) => 'Z' + String.fromCharCode(65 + i) + 'Q'), all = Object.fromEntries([...keys, ...extra].map((k, i) => [k, wave(50 + 9 * i)]));
  try {
    writeFileSync(join(w.data, 'stock-trends/tickers.json'), JSON.stringify([...keys, ...extra].map((k, i) => [k, i + 1, k]))); yearly(w, Object.fromEntries([...keys, 'ZAQ'].map(k => [k, ENDS.map(d => all[k][place(d)])])));
    const until = (n, silent) => async url => { const names = new URL(url).searchParams.get('symbols').split(','); if (silent && names.includes('ZPQ')) return new Response('{}', { status: 400 }); return new Response(JSON.stringify({ spark: { result: names.filter(s => s === 'SPY' || all[s]).map(symbol => ({ symbol, response: chart((symbol === 'SPY' ? wave(700) : all[symbol]).slice(0, n), DAYS.slice(0, n)).chart.result })) } }), { status: 200 }); }, run = (n, t, silent) => collect({ data: w.data, fetch: until(n, silent), minutes: 1, now: Date.parse(t) }), live = () => JSON.parse(readFileSync(w.live, 'utf8'));
    const E = place('2026-12-18') + 1; assert.equal((await run(E - 1, '2026-12-17T23:00Z')).ok, true); const Z = book(w, 'Z'); assert.equal(Z.weeks.at(-1), '2026-12-11'); assert.equal(Z.v.ZPQ.length, 5);
    assert.equal((await run(E, '2026-12-18T23:00Z', true)).ok, true); const y = book(w, 'Z'); assert.equal(y.weeks.at(-1), '2026-12-18'); assert.deepEqual([y.v.ZPQ, y.b.ZPQ], [[...Z.v.ZPQ.slice(1), p4(all.ZPQ[E - 2])], '00001']); assert.equal(y.b.ZAQ, '00000');
    // In the night Yahoo leaves the newest day out for a while.
    const was = readFileSync(w.live, 'utf8'), r = await run(E - 1, '2026-12-19T01:00Z'); assert.equal(r.ok, true); assert.match(r.reason, /ends on 2026-12-17/); assert.equal(readFileSync(w.live, 'utf8'), was); assert.equal((await run(E - 1, '2026-12-23T01:00Z')).reason.includes('ends on'), false, 'not for longer than three days');
    // Ten minutes after a collection nothing is asked, except when the weeks no longer follow the lists of the SEC.
    assert.equal((await run(E, '2026-12-23T02:00Z')).ok, true); assert.equal((await run(E, '2026-12-23T02:10Z')).reason, 'collected less than an hour ago'); const next = ENDS.map(d => DAYS[place(d) + 5]); yearly(w, Object.fromEntries([...keys, 'ZAQ'].map(k => [k, next.map(d => all[k][place(d)])])), next);
    await run(E, '2026-12-23T02:20Z'); assert.equal(book(w, 'Z').after, '2026-12-04'); assert.equal(live().updated, '2026-12-23T02:20Z');
  } finally { w.drop(); }
});
test('closes: a share listed for five months has a number, and a new fund that hardly moves has none', async () => {
  const w = world(['AAA']), young = f => DAYS.map((_, i) => (i < 160 ? null : f(i))), a = wave(100);
  try {
    yearly(w, { AAA: ENDS.map(d => a[place(d)]), NEW: [0, 0, 0, 0, 0], CASH: [0, 0, 0, 0, 0] }); writeFileSync(join(w.data, 'stock-trends/tickers.json'), JSON.stringify(['AAA', 'NEW', 'CASH'].map((t, i) => [t, i + 1, t])));
    const r = await collect({ data: w.data, fetch: server({ SPY: wave(700), AAA: a, NEW: young(i => 30 + Math.sin(i)), CASH: young(i => 100 + i / 500) }), minutes: 1, now: Date.parse('2026-12-24T18:00Z') }), l = JSON.parse(readFileSync(w.live, 'utf8')); assert.equal(r.ok, true, r.reason);
    assert.equal(l.moves.v.NEW[0], null); assert.ok(l.gauge.v.NEW); assert.equal(l.moves.v.CASH[0], null); assert.equal(l.gauge.v.CASH, undefined);
  } finally { w.drop(); }
});
test('weekEnds and weekRow: every fifth trading day after the last week of the SEC, and only when it is over', () => {
  const sec = ['2026-12-04', '2026-12-11'], cal = DAYS.slice(-20);
  assert.deepEqual(weekEnds(sec, cal, '2026-12-17'), sec); assert.deepEqual(weekEnds(sec, cal, '2026-12-18'), ['2026-12-11', '2026-12-18']); assert.equal(weekEnds(['2020-01-01'], cal, '2026-12-18'), null);
  const a = [1, 2, 3, 4, 5, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0]; assert.deepEqual(weekRow(a, [4, 9, 14]), { v: [5, 8, 0], b: '02-' });
  assert.deepEqual(weekRow([9, 0, 0, 0, 0, 0], [-1, 5]), { v: [0, 0], b: '--' }, 'a price from before the week is not its own');
});
test('entry: a price for every share, and a movement only where the prices can tell it', () => {
  assert.equal(entry([0, 0]), null); assert.deepEqual(entry([0, 0.01234567, 0.02, 0]), [null, 0.02, 1, 0.012346, 0.02]);
  assert.equal(entry(DAYS.map((_, i) => 100 + i / 1000))[0], 0); assert.ok(entry(wave(100))[0] > 2); assert.ok(entry(DAYS.map((_, i) => (i % 2 ? 1 : 3)))[0] > 400, 'also a wild one');
});

test('scaleOf: a split is told from another company', () => {
  assert.equal(scaleOf([[10, 10.1], [11, 11], [12, 12.1]]), 1); assert.equal(scaleOf([[10, 40], [11, 44], [12, 48]]), 0.25);
  assert.equal(scaleOf([[10, 40], [11, 5], [12, 90]]), null); assert.equal(scaleOf([[10, 10]]), null); assert.equal(scaleOf([[0, 10], [undefined, 9]]), null);
});
test('closes: the largest steps are written once a day, and never with a day that is still trading', async () => {
  const w = world(['AAA']), f = join(w.data, 'backtest/steps-live.json'), a = wave(100), ask = server({ SPY: wave(700), AAA: a }), run = now => collect({ data: w.data, fetch: ask, minutes: 1, now: Date.parse(now) }), last = () => JSON.parse(readFileSync(f, 'utf8'));
  assert.equal(closedBy(Date.parse('2026-12-24T18:00Z')), '2026-12-23'); assert.equal(closedBy(Date.parse('2026-12-24T21:21Z')), '2026-12-24');
  try {
    assert.equal((await run('2026-12-24T18:00Z')).ok, true); assert.equal(last().dates.at(-1), '2026-12-23'); assert.equal(last().gaps, true); assert.equal(last().dates.length, 257); assert.equal(last().v.AAA.length % 3, 0); assert.equal(last().source, 'Yahoo Finance');
    const was = last().updated; await run('2026-12-24T19:30Z'); assert.equal(last().updated, was);
    await run('2026-12-24T22:00Z'); assert.equal(JSON.parse(readFileSync(w.live, 'utf8')).steps, '2026-12-24'); assert.equal(last().dates.at(-1), '2026-12-24', 'also when no price moved since the last run');
    assert.equal((await run('2026-12-25T02:00Z')).reason, 'nothing moved');
    const file = JSON.parse(readFileSync(w.live, 'utf8')); writeFileSync(w.live, JSON.stringify({ ...file, rules: file.rules - 1 })); const r = await run('2026-12-25T02:05Z'); assert.ok(!/nothing moved|less than an hour/.test(r.reason), 'files of older rules are written again at once'); assert.equal(JSON.parse(readFileSync(w.live, 'utf8')).rules, file.rules);
  } finally { w.drop(); }
});

test('lastClose: a price day newer than the newest insider day still has its date', () => {
  const m = { days: ['2026-12-22', '2026-12-23', '2026-12-24'], v: { AAA: [1, 30, 0, 9, 31], BBB: [1, 40, 1, 9, 41] } }, insiders = ['2026-12-23', '2026-12-22'];
  assert.equal(lastClose(m, 'AAA', insiders).price, 30); assert.equal(lastClose(m, 'AAA', insiders).day, '2026-12-24');
  assert.equal(lastClose(m, 'BBB', insiders).day, '2026-12-23');
});

test('an open tab notices new filings and new prices, and ignores a failed look', () => {
  const seen = { index: 'a', prices: 'p' };
  assert.equal(fresh(seen, { updated: 'a' }, { updated: 'p' }), false);
  assert.equal(fresh(seen, { updated: 'b' }, { updated: 'p' }), true);
  assert.equal(fresh(seen, { updated: 'a' }, { updated: 'q' }), true);
  assert.equal(fresh(seen, { updated: 'a' }, null), false);
});

test('data files are asked for past the browser cache', async () => {
  const real = globalThis.fetch, asked = [];
  globalThis.fetch = async (url, o) => { asked.push(o?.cache); return new Response('{"a":1}', { status: 200 }); };
  try { assert.deepEqual(await loadData('x.json'), { a: 1 }); } finally { globalThis.fetch = real; }
  assert.ok(asked.length && asked.every(c => c === 'no-cache' || c === 'no-store'), String(asked));
});

test('both workflows collect share prices in a job of their own, and publish waits for it', () => {
  for (const f of ['refresh-filings', 'refresh-data']) {
    const yml = readFileSync(new URL(`../.github/workflows/${f}.yml`, import.meta.url), 'utf8'), job = yml.split(/^  (?=[a-z]+:$)/m).find(x => x.startsWith('prices:'));
    assert.ok(job, f); assert.match(job, /node scripts\/closes\.mjs/); assert.match(job, /group: refresh-live-prices/); assert.match(job, /git add data\/backtest\/live\.json/); assert.match(job, /git add data\/backtest\/weekly/); assert.match(job, /scripts\/open-pages\.mjs/); assert.doesNotMatch(job, /needs:/);
    assert.match(yml, /publish:[\s\S]*?needs: \[[^\]]*prices/);
    if (f === 'refresh-data') assert.match(yml.slice(yml.indexOf('  publish:')), /if: .*\|\| needs\.prices\.result == 'success'\)/, 'new prices are published also on a run that collects nothing else');
  }
});
