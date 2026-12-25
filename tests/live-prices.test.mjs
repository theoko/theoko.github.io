// Share prices newer than the SEC's lists: collected into their own file, preferred by the page, never mixed into the look-back study.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lastClose } from '../stock-trends/following.js';
import { fresh } from '../stock-trends/watch.js';
import { preferGauge, preferMoves, yahooNames, chartCloses } from '../stock-trends/prices.js';
import { collect } from '../scripts/closes.mjs';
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
