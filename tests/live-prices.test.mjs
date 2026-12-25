// Share prices newer than the SEC's lists: collected into their own file, preferred by the page, never mixed into the look-back study.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lastClose } from '../stock-trends/following.js';
import { fresh } from '../stock-trends/watch.js';
import { preferGauge, preferMoves, preferYear, yahooNames, chartCloses } from '../stock-trends/prices.js';
import { closedBy, collect, fitOf, newWeeks, scaleOf } from '../scripts/closes.mjs';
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
    assert.deepEqual(lots, [1, 20, 20, 5]);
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

const secYear = () => ({ till: '2026-09-30', weeks: ['2026-11-12', '2026-11-19', '2026-11-27'], v: { AAA: [10, 11, 12], BBB: [100, 110, 120], CCC: [5, 5, 5] }, b: { AAA: '000', BBB: '010', CCC: '000' }, i: { AAA: [[0, 1, 9, 0, 0], [2, 0, 0, 1, 7]], CCC: [[1, 1, 9, 0, 0]] }, s: {} });
const newer = over => ({ day: '2026-12-09', source: 'Yahoo Finance', weeks: { after: '2026-11-27', ends: ['2026-12-04', '2026-12-09'], back: 2, v: { AAA: [13, 14], BBB: [61, 62] }, k: { BBB: 0.5 }, ...over } });
test('preferYear: the newer weeks follow the SEC weeks, the year stays one year, and a split scales the older prices', () => {
  const sec = secYear(), y = preferYear(sec, newer());
  assert.deepEqual(y.weeks, ['2026-11-27', '2026-12-04', '2026-12-09']);
  assert.deepEqual(y.v, { AAA: [12, 13, 14], BBB: [60, 61, 62], CCC: [5, 0, 0] });
  assert.deepEqual(y.b, { AAA: '002', BBB: '002', CCC: '0--' }, 'a week that has not ended stands on its real trading day');
  assert.deepEqual(y.i, { AAA: [[0, 0, 0, 1, 7]] }, 'trades move with their weeks and leave with them');
  assert.equal(y.secTo, '2026-11-27'); assert.equal(y.till, '2026-09-30');
  assert.deepEqual(sec, secYear(), 'the file that came in is not changed');
});
test('preferYear: the SEC file stays as it is when the newer weeks do not follow it', () => {
  const s = secYear();
  for (const l of [null, { day: '2026-12-09' }, newer({ after: '2026-11-19' }), newer({ ends: [] })]) assert.equal(preferYear(s, l), s);
});

test('closes: the weeks after the SEC files are written, a split is scaled and another company under the same name is left out', async () => {
  const w = world(['AAA', 'BBB', 'CCC']), at = d => DAYS.indexOf(d), ends = ['2026-10-30', '2026-11-06', '2026-11-13', '2026-11-20', '2026-11-27'], a = wave(100), b = wave(60), c = wave(300);
  try {
    mkdirSync(join(w.data, 'backtest/year'), { recursive: true });
    const sec = (l, k) => ends.map(d => l[at(d)] * k);
    for (const [t, v] of [['AAA', sec(a, 1.001)], ['BBB', sec(b, 2)], ['CCC', [9, 30, 4, 80, 11]]]) writeFileSync(join(w.data, `backtest/year/${t[0]}.json`), JSON.stringify({ weeks: ends, v: { [t]: v }, b: { [t]: '00000' }, i: {}, s: {} }));
    const r = await collect({ data: w.data, fetch: server({ SPY: wave(700), AAA: a, BBB: b, CCC: c }), minutes: 1 });
    assert.equal(r.ok, true, r.reason);
    const l = JSON.parse(readFileSync(w.live, 'utf8')).weeks, p4 = x => +x.toPrecision(4);
    assert.equal(l.after, '2026-11-27');
    assert.deepEqual(l.ends, ['2026-12-04', '2026-12-11', '2026-12-18', '2026-12-24']);
    assert.equal(l.back, 1);
    assert.deepEqual(l.v.AAA, l.ends.map(d => p4(a[at(d)])));
    assert.deepEqual(Object.keys(l.v), ['AAA', 'BBB']);
    assert.deepEqual(l.k, { BBB: 0.5 });
    // A new SEC file moves the start, also on a day when no price moved.
    for (const t of 'ABC') { const f = join(w.data, `backtest/year/${t}.json`), j = JSON.parse(readFileSync(f, 'utf8')); j.weeks = j.weeks.map(d => DAYS[at(d) + 5]); writeFileSync(f, JSON.stringify(j)); }
    await collect({ data: w.data, fetch: server({ SPY: wave(700), AAA: a, BBB: b, CCC: c }), minutes: 1, now: Date.now() + 2 * 36e5 });
    assert.equal(JSON.parse(readFileSync(w.live, 'utf8')).weeks.after, '2026-12-04');
  } finally { w.drop(); }
});

test('scaleOf: a split is told from another company', () => {
  assert.equal(scaleOf([[10, 10.1], [11, 11], [12, 12.1]]), 1); assert.equal(scaleOf([[10, 40], [11, 44], [12, 48]]), 0.25);
  assert.equal(scaleOf([[10, 40], [11, 5], [12, 90]]), null); assert.equal(scaleOf([[10, 10]]), null); assert.equal(scaleOf([[0, 10], [undefined, 9]]), null);
});
test('fitOf: a split that only the newest SEC weeks have right scales only the weeks before it', () => {
  assert.deepEqual(fitOf([[50, 40], [55, 44], [60, 48], [85.4, 85.36]]), [1.25, 1]); assert.deepEqual(fitOf([[50, 40], [55, 44], [60, 48], [61, 61], [0, 9], [62, 62]]), [1.25, 3]);
  assert.equal(fitOf([[10, 40], [11, 44], [12, 48]]), 0.25, 'one factor for every week stays one number'); assert.equal(fitOf([[10, 10], [11, 11], [12, 12]]), 1);
  assert.equal(fitOf([[10, 40], [11, 5], [12, 90], [13, 13]]), null, 'another company'); assert.equal(fitOf([]), null);
  const ends = DAYS.slice(-26, -5).filter((_, i) => i % 5 === 0), file = { weeks: ends, v: { AAA: [40, 44, 48, 60, 61] }, b: {} }, m = new Map(ends.map((d, i) => [d, [50, 55, 60, 60, 61][i]])); m.set(DAYS.at(-1), 63);
  const w = newWeeks([file], DAYS, new Map([['AAA', m]]));
  assert.deepEqual(w.k, { AAA: [1.25, 2] });
  assert.deepEqual(preferYear({ ...file, i: {}, s: {} }, { source: 'Yahoo Finance', weeks: w }).v.AAA, [55, 60, 60, 61, 63]);
});
test('closes: weeks written before the partial split are collected again once', async () => {
  const w = world(['AAA']), at = d => DAYS.indexOf(d), ends = DAYS.slice(-26, -5).filter((_, i) => i % 5 === 0), a = wave(100);
  try {
    mkdirSync(join(w.data, 'backtest/year'), { recursive: true });
    // Older SEC weeks are a fifth under Yahoo. The two newest already match, as after a split the file has only partly taken.
    const sec = ends.map((d, i) => a[at(d)] * (i < ends.length - 2 ? 0.8 : 1));
    writeFileSync(join(w.data, 'backtest/year/A.json'), JSON.stringify({ weeks: ends, v: { AAA: sec }, b: { AAA: '0'.repeat(ends.length) }, i: {}, s: {} }));
    const ask = server({ SPY: wave(700), AAA: a }), run = now => collect({ data: w.data, fetch: ask, minutes: 1, now: Date.parse(now) });
    assert.equal((await run('2026-12-24T20:00Z')).ok, true);
    const wrote = JSON.parse(readFileSync(w.live, 'utf8'));
    assert.equal(wrote.weeks.fit, 2);
    assert.deepEqual(wrote.weeks.k.AAA, [1.25, 2]);
    // A file from before that mark still holds one factor for every week. The next collect has to write it again, even when no price moved.
    const stale = JSON.parse(readFileSync(w.live, 'utf8')); delete stale.weeks.fit; stale.weeks.k.AAA = 1.25;
    writeFileSync(w.live, JSON.stringify(stale));
    const again = await run('2026-12-24T22:00Z');
    assert.notEqual(again.reason, 'nothing moved', again.reason);
    const fixed = JSON.parse(readFileSync(w.live, 'utf8'));
    assert.equal(fixed.weeks.fit, 2);
    assert.deepEqual(fixed.weeks.k.AAA, [1.25, 2]);
    const kept = readFileSync(w.live, 'utf8');
    assert.equal((await run('2026-12-24T23:10Z')).reason, 'nothing moved');
    assert.equal(readFileSync(w.live, 'utf8'), kept);
  } finally { w.drop(); }
});
test('closes: the largest steps are written once a day, and never with a day that is still trading', async () => {
  const w = world(['AAA']), f = join(w.data, 'backtest/steps-live.json'), a = wave(100), ask = server({ SPY: wave(700), AAA: a }), run = now => collect({ data: w.data, fetch: ask, minutes: 1, now: Date.parse(now) }), last = () => JSON.parse(readFileSync(f, 'utf8'));
  assert.equal(closedBy(Date.parse('2026-12-24T18:00Z')), '2026-12-23'); assert.equal(closedBy(Date.parse('2026-12-24T21:21Z')), '2026-12-24');
  try {
    assert.equal((await run('2026-12-24T18:00Z')).ok, true); assert.equal(last().dates.at(-1), '2026-12-23'); assert.equal(last().gaps, true); assert.equal(last().dates.length, 257); assert.equal(last().v.AAA.length % 3, 0); assert.equal(last().source, 'Yahoo Finance');
    const was = last().updated; await run('2026-12-24T19:30Z'); assert.equal(last().updated, was);
    await run('2026-12-24T22:00Z'); assert.equal(JSON.parse(readFileSync(w.live, 'utf8')).steps, '2026-12-24'); assert.equal(last().dates.at(-1), '2026-12-24', 'also when no price moved since the last run');
    assert.equal((await run('2026-12-25T02:00Z')).reason, 'nothing moved');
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
    assert.ok(job, f); assert.match(job, /node scripts\/closes\.mjs/); assert.match(job, /group: refresh-live-prices/); assert.match(job, /git add data\/backtest\/live\.json/); assert.match(job, /scripts\/open-pages\.mjs/); assert.doesNotMatch(job, /needs:/);
    assert.match(yml, /publish:[\s\S]*?needs: \[[^\]]*prices/);
    if (f === 'refresh-data') assert.match(yml.slice(yml.indexOf('  publish:')), /if: .*\|\| needs\.prices\.result == 'success'\)/, 'new prices are published also on a run that collects nothing else');
  }
});
