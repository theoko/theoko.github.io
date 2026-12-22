import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../0dte/engine.js'; import { simulate, rng } from '../0dte/data.js';
const want = JSON.parse(fs.readFileSync(new URL('./fixtures/orb-reference.json', import.meta.url))).configs;
const configs = { live: {}, both_nocap: { direction: null, maxOrbRange: null }, dirgex: { direction: null, directionalGex: true, maxOrbRange: null }, nofilter: { direction: null, maxOrbRange: null, chopThreshold: 1e15 }, tight: { direction: null, maxOrbRange: null, stopPct: 0.002, targetPct: 0.003, chopThreshold: 1e15 } };
const result = { NO_BREAKOUT: 'NO_BREAKOUT', GEX_FILTERED: 'GEX_FILTERED', FILTERED: 'CUSTOM_FILTERED', TRADED: 'TRADED' }, why = { Stop: 'STOP_LOSS', Target: 'TAKE_PROFIT (DEFAULT_1PCT)', 'Target at call wall': 'TAKE_PROFIT (CALL_WALL)', 'Target at put wall': 'TAKE_PROFIT (PUT_WALL)', 'End of day': 'EOD_AUTO_CLOSE', 'Last bar': 'EOD_FALLBACK' };
const bars = simulate({ sessions: 120, seed: 11, end: Date.UTC(2026, 10, 30) }), days = E.groupDays(E.parseBars('Datetime,Open,High,Low,Close\n' + bars.map(b => `${new Date(b.ms).toISOString()},${b.o},${b.h},${b.l},${b.c}`).join('\n')).bars);
for (const [name, o] of Object.entries(configs)) test(`matches the original Python backtester day by day: ${name}`, () => {
  const got = E.runBacktest(days, new E.Gex(), { ...E.DEFAULTS, fill: 'level', ...o }), w = want[name];
  assert.equal(got.length, w.rows.length);
  got.forEach((r, i) => {
    const [date, res, dir, entry, exit, , reason, points, dollars] = w.rows[i]; assert.deepEqual([r.date, result[r.result], r.direction ?? null, r.entryMin ?? null, r.exitMin ?? null], [date, res, dir, entry, exit]);
    if (r.result === 'TRADED') { assert.equal(why[r.reason], reason); assert.ok(Math.abs(r.points - points) < 0.0101 && Math.abs(r.dollars - dollars) < 0.0101, `${date}: ${r.dollars} is not ${dollars}`); }
  });
  const s = E.summarize(got); assert.equal(s.trades, w.summary.n); assert.ok(Math.abs(s.total - w.summary.total) < 0.01 * Math.max(1, s.trades)); assert.ok(Math.abs(s.maxDrawdown - w.summary.dd) < 0.5); if (w.summary.sharpe) assert.ok(Math.abs(s.sharpe - w.summary.sharpe) < 0.01);
});
test('New York clock in winter and summer', () => { assert.deepEqual(E.nyParts(Date.UTC(2026, 0, 5, 14, 30)), { date: '2026-01-05', min: 570, dow: 1 }); assert.deepEqual(E.nyParts(Date.UTC(2026, 6, 6, 13, 30)), { date: '2026-07-06', min: 570, dow: 1 }); });
test('the same seed gives the same market', () => { const a = rng(3), b = rng(3); assert.equal(a(), b()); assert.deepEqual(simulate({ sessions: 2, seed: 5, end: 1.7e12 }), simulate({ sessions: 2, seed: 5, end: 1.7e12 })); });

test('dashboard summaries: tallies, quantiles, cushions, weekdays and bins', async () => {
  const E = await import('../0dte/engine.js'); assert.deepEqual(E.tally([{ r: 'a' }, { r: 'b' }, { r: 'b' }], 'r'), [['b', 2], ['a', 1]]); assert.equal(E.quantile([], 0.5), null); assert.equal(E.quantile([4, 1, 3, 2], 0.5), 2.5); assert.equal(E.quantile([1, 2, 3], 1), 3); assert.equal(E.lateStats([]), null);
  const r = [-0.006, -0.002, 0, 0.001]; assert.deepEqual(E.byCushion(r, [0, 0.0025, 0.01]).map(x => x.wins), [1, 3, 4]); assert.deepEqual(E.lateStats(r).worst, -0.006);
  const late = [{ date: '2026-01-05', ret: 0 }, { date: '2026-01-05', ret: -0.01 }, { date: '2026-01-09', ret: 0.01 }]; assert.deepEqual(E.byWeekday(late, 0.0025).map(x => [x.day, x.n, x.rate]), [['Monday', 2, 0.5], ['Friday', 1, 1]]);
  const b = E.histogram([0, 1, 2, 3, 4], 4); assert.deepEqual(b.map(x => x.n), [1, 1, 1, 2]); assert.equal(E.histogram([2, 2], 3).reduce((s, x) => s + x.n, 0), 2);
});
