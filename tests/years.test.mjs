// 0DTE over years: which sessions are asked for, what is kept, and that the past alone chooses the settings.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../0dte/engine.js'; import { sessionDays, candles, newest, saved, volatility, several, simulate } from '../0dte/data.js'; import { fair, parts, stepFor, walk } from '../0dte/years.js';
const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) <= d, `${a} is not near ${b}`), NOW = Date.parse('2026-12-22T17:02Z');   // a Tuesday, 12:02 in New York
const rows = (_, day) => { const a = Date.parse(day + 'T13:30Z'); return Array.from({ length: 90 }, (_, i) => [a + i * 3e5, 100, 101, 99, 100 + i / 100]); };

test('sessionDays: full New York sessions, without weekends, holidays and half days, newest first', () => {
  assert.deepEqual(sessionDays(Date.parse('2026-12-17T20:00Z'), NOW), ['2026-12-22', '2026-12-21', '2026-12-18', '2026-12-17']);
  assert.equal(sessionDays(NOW, Date.parse('2026-12-23T03:00Z'))[0], '2026-12-22');   // still Tuesday evening in New York
  assert.deepEqual(sessionDays(Date.parse('2026-12-22T20:00Z'), Date.parse('2026-12-29T20:00Z')), ['2026-12-29', '2026-12-28', '2026-12-23', '2026-12-22']);
});
test('newest: the last bar of a session that must have closed by now', () => {
  const at = s => newest(Date.parse(s)); assert.deepEqual(at('2026-12-22T17:02Z'), ['2026-12-22', 715]); assert.deepEqual(at('2026-12-22T14:35Z'), ['2026-12-22', 570]); assert.deepEqual(at('2026-12-22T14:34Z'), ['2026-12-21', 955], 'the first bar is still open');
  assert.deepEqual(at('2026-12-22T21:00Z'), ['2026-12-22', 955]); assert.deepEqual(at('2026-12-21T13:00Z'), ['2026-12-18', 955], 'Monday before the open'); assert.deepEqual(at('2026-12-20T18:00Z'), ['2026-12-18', 955], 'a Sunday');
  for (const s of ['2026-12-24T16:00Z', '2026-12-25T16:00Z', '2026-12-26T16:00Z', '2026-12-28T14:34Z']) assert.deepEqual(at(s), ['2026-12-23', 955], `${s}: a short day, a holiday and a weekend bring no bar`); assert.deepEqual(at('2026-12-28T14:35Z'), ['2026-12-28', 570]);
  for (let t = Date.parse('2016-01-10T13:00Z'); t < Date.parse('2036-01-01'); t += 864e5) assert.ok(newest(t), new Date(t).toISOString());
});
test('candles: a session that is being watched keeps its exchange, and an exchange that stops is not replaced', async t => {
  const asked = [], real = globalThis.fetch; t.after(() => { globalThis.fetch = real; }); globalThis.fetch = async url => { asked.push(new URL(url).hostname); if (/binance/.test(url)) return { ok: false, status: 503 }; const a = Date.parse(new URL(url).searchParams.get('start')); return { ok: true, json: async () => [[a / 1000 + 3600, 99, 101, 100, 100]] }; };
  await assert.rejects(candles({ days: 1, now: NOW, only: 'Binance' }), /Binance: HTTP 503/); assert.ok(asked.length && asked.every(h => /binance/.test(h))); assert.match((await candles({ days: 1, now: NOW })).source, /^Coinbase/);
});
test('nobody is asked for a session that has not begun, because Coinbase answers that with an error', async () => {
  const early = Date.parse('2026-12-22T12:00Z'), r = await candles({ days: 5, now: early, get: async (m, d) => { if (Date.parse(d + 'T13:30Z') > early) throw new Error('HTTP 400'); return rows(m, d); } }); assert.equal(r.bars.at(-1).date, '2026-12-21');
});
test('candles: one request a session, the session hours only, and no candle that is still open', async () => {
  const asked = [], keep = new Map(), r = await candles({ days: 5, now: NOW, keep, get: async (m, d) => { asked.push([m.binance, d]); return rows(m, d); } });
  assert.deepEqual(asked.map(x => x[1]).sort(), ['2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22']); assert.ok(asked.every(x => x[0] === 'BTCUSDT'));
  const full = r.bars.filter(b => b.date === '2026-12-18'), now = r.bars.filter(b => b.date === '2026-12-22'); assert.equal(full.length, 78); assert.equal(full[0].min, 570); assert.equal(full.at(-1).min, 955);
  assert.equal(now.at(-1).min, 715); assert.ok(r.bars.every((b, i, l) => !i || b.ms > l[i - 1].ms)); assert.deepEqual([...keep.keys()].sort(), ['2026-12-17', '2026-12-18', '2026-12-21']);   // today is not finished, so it is not kept
  const again = []; const b = await candles({ days: 5, now: NOW, keep, get: async (m, d) => { again.push(d); return rows(m, d); } }); assert.deepEqual(again, ['2026-12-22']); assert.deepEqual(b.bars, r.bars);
});
test('candles: saved days of another exchange are not mixed in', async () => {
  const keep = new Map([['2026-12-21', [[Date.parse('2026-12-21T15:00Z'), 1, 1, 1, 1]]]]); keep.source = 'Coinbase'; const r = await candles({ days: 1, now: NOW, keep, get: rows });
  assert.ok(r.bars.every(b => b.o === 100)); assert.equal(keep.source, 'Test'); assert.equal(keep.get('2026-12-21').length, 90);
});
test('candles: a source that fails is an error, and what was saved stays', async () => {
  const keep = new Map([['2026-12-18', rows(0, '2026-12-18')]]); keep.source = 'Test'; await assert.rejects(candles({ days: 5, now: NOW, keep, get: async () => { throw new Error('HTTP 451'); } }), /451/); assert.equal(keep.size, 1);
});
test('candles: an exchange that stops for a moment is asked again, and one that never answered is not', async () => {
  let n = 0, pauses = 0; const seen = new Map(), get = async (m, d) => { seen.set(d, (seen.get(d) || 0) + 1); if (++n > 8 && n < 13) throw new Error('HTTP 429'); return rows(m, d); }, r = await candles({ days: 20, now: NOW, rest: 1, onProgress: (p, pause) => { if (pause) pauses++; }, get }); assert.equal(new Set(r.bars.map(b => b.date)).size, sessionDays(NOW - 20 * 864e5, NOW).length); assert.equal(pauses, 4); assert.ok(Math.max(...seen.values()) <= 3);
  let asked = 0; await assert.rejects(candles({ days: 20, now: NOW, rest: 1, get: async () => { asked++; throw new Error('HTTP 451'); } }), /451/); assert.ok(asked <= 4);
});
test('candles: what the device kept stands in when no exchange answers, from five sessions on and only inside the chosen time', async () => {
  const keep = new Map(); await candles({ days: 12, now: NOW, keep, get: rows }); const s = saved({ days: 12, now: NOW, keep }); assert.equal(s.source, 'Test BTC'); assert.equal(s.last, '2026-12-21'); assert.equal(s.sessions, keep.size); assert.equal(s.bars.length, 78 * keep.size); assert.ok(s.bars.every((b, i, l) => !i || b.ms > l[i - 1].ms));
  assert.equal(saved({ days: 4, now: NOW, keep }), null); assert.equal(saved({ days: 12, now: NOW, keep: new Map() }), null); assert.equal(saved({ days: 12, now: NOW }), null);
});
test('candles: a download that is cut short goes on where it stopped', async () => {
  const keep = new Map(); let n = 0; await assert.rejects(candles({ days: 20, now: NOW, keep, rest: 1, get: async (m, d) => { if (++n > 9) throw new Error('offline'); return rows(m, d); } }), /offline/); const had = keep.size; assert.ok(had > 4 && had < 15);
  const asked = [], r = await candles({ days: 20, now: NOW, keep, get: async (m, d) => { asked.push(d); return rows(m, d); } }), all = sessionDays(NOW - 20 * 864e5, NOW); assert.equal(asked.length, all.length - had); assert.equal(new Set(r.bars.map(b => b.date)).size, all.length);
});
test('several: every item once, and the first error stops the rest', async () => {
  const seen = []; await several([1, 2, 3, 4, 5], 2, async x => { seen.push(x); }); assert.deepEqual(seen.sort(), [1, 2, 3, 4, 5]); let n = 0; await assert.rejects(several([1, 2, 3, 4, 5, 6], 1, async x => { n++; if (x === 2) throw new Error('stop'); }), /stop/); assert.equal(n, 2);
});
test('volatility: the reading known at 3:30 in New York, winter and summer, never a later one', async () => {
  const asked = [], get = async (cur, a, b) => { asked.push([cur, new Date(a).toISOString().slice(0, 10), new Date(b).toISOString().slice(0, 13)]); const out = []; for (let t = a; t <= b; t += 36e5) out.push([t, 0, 0, 0, new Date(t).getUTCHours() + 1]); return out; };
  const keep = await volatility({ market: 'ETH', days: ['2026-12-21', '2026-07-06', '2020-05-04'], get }); assert.deepEqual([...keep], [['2026-07-06', 19], ['2026-12-21', 20]]);   // the hour that closed at 15:00 in New York
  assert.deepEqual(asked, [['ETH', '2026-07-06', '2026-07-06T23'], ['ETH', '2026-12-21', '2026-12-21T23']]); await volatility({ market: 'ETH', days: ['2026-12-21'], keep, get }); assert.equal(asked.length, 2);
});
test('size in dollars and a range cap in percent do not depend on the price level', () => {
  const at = k => { const f = (min, o, h, l, c) => ({ min, date: '2026-12-21', ms: min * 6e4, o: o * k, h: h * k, l: l * k, c: c * k }), bars = [f(570, 100, 100.5, 99.5, 100), f(575, 100, 100.4, 99.6, 100), f(580, 100, 100.3, 99.7, 100), f(585, 100, 101, 100, 100.9), f(590, 100.9, 103, 100.9, 102.9), f(955, 102.9, 103, 102.8, 102.9)]; return cfg => E.runBacktest(new Map([['2026-12-21', bars]]), new E.Gex(), { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, slipEntry: 0, wallOffset: 0, cash: 10000, ...cfg })[0]; };
  const a = at(1)({}), b = at(500)({}); assert.equal(a.result, 'TRADED'); near(a.dollars, 1e4 * (a.exit - a.entry) / a.entry, 0.01); near(a.dollars, b.dollars, 1); assert.equal(at(500)({ maxOrbPct: 0.005 }).result, 'FILTERED'); assert.equal(at(1)({ maxOrbPct: 0.005 }).result, 'FILTERED'); assert.notEqual(at(500)({ maxOrbPct: 0.02 }).result, 'FILTERED');
});
test('parts: calendar steps, sums and the step that fits the length', () => {
  const t = (date, dollars) => ({ date, result: 'TRADE', dollars, points: dollars, direction: 'LONG' }), l = [t('2025-12-30', 5), t('2026-01-02', -2), t('2026-04-01', 4)]; assert.deepEqual(parts(l, 'year').map(p => p.part), ['2025', '2026']); assert.deepEqual(parts(l, 'quarter').map(p => p.part), ['2025 Q4', '2026 Q1', '2026 Q2']);
  assert.equal(stepFor(['2023-12-22', '2026-12-21']), 'year'); assert.equal(stepFor(['2025-12-22', '2026-12-21']), 'quarter'); assert.equal(stepFor(['2026-08-01', '2026-12-21']), 'month');
});
test('fair: a year of six trades is shown and not counted', () => { const y = (part, trades) => ({ part, s: { trades, total: 1 } }), f = fair([y('2023', 6), y('2024', 228), y('2025', 226), y('2026', 210)]); assert.deepEqual([f.whole.map(x => x.part), f.thin.map(x => x.part)], [['2024', '2025', '2026'], ['2023']]); assert.deepEqual(fair([y('2026', 0)]).whole, []); assert.deepEqual(fair([]), { whole: [], thin: [] }); });
test('walk: a quarter is traded with what was best before it, and changing its own candles does not change the choice', () => {
  const cfg = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity }, days = E.groupDays(simulate({ sessions: 420, seed: 11, end: NOW })), gex = c => new E.Gex(c), w = walk(days, gex, cfg);
  assert.ok(w.rows.length >= 2); const last = w.rows.at(-1).part, inLast = d => `${d.slice(0, 4)} Q${Math.ceil(+d.slice(5, 7) / 3)}` === last;
  const flipped = new Map([...days].map(([d, bars]) => [d, inLast(d) ? bars.map(b => { const m = x => 2 * bars[0].o - x; return { ...b, o: m(b.o), c: m(b.c), h: m(b.l), l: m(b.h) }; }) : bars])), v = walk(flipped, gex, cfg);
  assert.equal(v.rows.at(-1).label, w.rows.at(-1).label); assert.equal(v.rows.at(-1).before, w.rows.at(-1).before); assert.notEqual(v.rows.at(-1).own.total, w.rows.at(-1).own.total);
  near(w.chosen.total, w.rows.reduce((s, r) => s + r.now.total, 0), 1e-6); assert.equal(walk(new Map([...days].slice(-100)), gex, cfg), null);
});
test('half-hour put: at the money it matches the short formula, and it never costs less than nothing', () => {
  const sd = 0.5 * Math.sqrt(0.5 / 8760); near(E.halfHourPut(0, 0.5), sd / Math.sqrt(2 * Math.PI), 1e-6); assert.ok(E.halfHourPut(0.0025, 0.5) < E.halfHourPut(0, 0.5)); assert.ok(E.halfHourPut(0.05, 0.3) < 1e-7 && E.halfHourPut(0.05, 0.3) > -1e-7); near(E.halfHourPut(-0.01, 0.0001), 0.01, 1e-6);
});
test('priced spread: credit less loss, only days with a reading, and a loss that stops at the width', () => {
  const vols = new Map([['a', 50], ['b', 50], ['c', 100]]), r = E.pricedSpread([{ date: 'a', ret: 0.001 }, { date: 'b', ret: -0.05 }, { date: 'c', ret: -0.003 }, { date: 'x', ret: 0 }], vols, 0.0025, 0.005);
  assert.equal(r.n, 3); assert.equal(r.rows[0].loss, 0); near(r.rows[1].loss, 1); near(r.rows[2].loss, 0.1, 1e-9); assert.ok(r.rows[2].credit > r.rows[0].credit); near(r.net, r.credit - r.loss); assert.ok(r.ci[0] < r.net && r.net < r.ci[1]); assert.equal(E.pricedSpread([{ date: 'x', ret: 0 }], vols, 0.0025, 0.005), null);
});
