import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../0dte/engine.js'; import { simulate } from '../0dte/data.js'; import { TIMES, exitMap, marks, paths, readMap, went } from '../0dte/exits.js';
const days = E.groupDays(simulate({ sessions: 160, seed: 4, end: Date.UTC(2026, 10, 30) })), cfg = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, stopPct: 0.004, targetPct: 0.006 }, run = c => E.runBacktest(days, new E.Gex(c), c);
test('stop and target: each cell of the map is what the backtest gives with those settings', () => {
  const res = run(cfg), m = exitMap(days, res, cfg); assert.ok(m.n > 40); assert.equal(m.rows.length, TIMES.length);
  for (const [i, j] of [[3, 3], [0, 0], [0, 6], [6, 0], [5, 2]]) { const x = m.rows[i][j], s = E.summarize(run({ ...cfg, stopPct: cfg.stopPct * TIMES[i], targetPct: cfg.targetPct * TIMES[j] })); assert.equal(s.trades, m.n); assert.ok(Math.abs(s.total - x.total) < 1e-6 && Math.abs(s.avg - x.avg) < 1e-9, `${i} ${j}`); assert.equal(Math.round(s.winRate * m.n), x.wins); }
  assert.deepEqual(m.rows.flat().filter(x => x.yours).map(x => [x.stop, x.target]), [[cfg.stopPct, cfg.targetPct]]);
});
test('stop and target: the way of a trade is counted for its own side and ends with the exit', () => {
  const bar = (min, h, l) => ({ min, o: 100, c: 100, h, l }), bars = [bar(585, 150, 50), bar(590, 101, 99.5), bar(595, 102, 98), bar(600, 180, 20)], t = { entry: 100, exit: 103, entryMin: 585, exitMin: 600 }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
  const long = went(bars, { ...t, direction: 'LONG' }); near(long.against, 0.02); near(long.ahead, 0.03); const short = went(bars, { ...t, direction: 'SHORT' }); near(short.against, 0.03); near(short.ahead, 0.02);
  const at = went(bars, { ...t, exitMin: 590, exit: 99, direction: 'LONG' }); near(at.against, 0.01); assert.equal(at.ahead, 0);
});
test('stop and target: a trade that was stopped went all the way, and further is rarer', () => {
  const l = paths(days, run(cfg), cfg), k = marks(l, cfg); for (const x of l) { assert.ok(x.against <= cfg.stopPct + 1e-9, 'never past the stop'); if (x.reason === 'Stop') assert.ok(x.against > cfg.stopPct - 1e-9); }
  for (const s of [k.stop, k.target]) for (let i = 0; i < 3; i++) { assert.ok(s[i].won <= s[i].n); if (i) assert.ok(s[i].n <= s[i - 1].n); } assert.ok(k.stop[2].n >= l.filter(x => x.reason === 'Stop').length);
});
test('stop and target: the words about the map', () => {
  const c = (avg, first, second, o = {}) => ({ avg, first, second, ...o }), r = readMap({ n: 30, rows: [[c(-1, 5, -7), c(-1, 0, 0)], [c(-2, 0, 1), c(9, 4, 14, { yours: true })]] });
  assert.equal(r.good, 1); assert.equal(r.of, 4); assert.equal(r.best.avg, 9); assert.equal(r.near.toFixed(4), '-1.3333'); assert.equal(r.yours.avg, 9); assert.equal(r.early.first, 5); assert.equal(r.later, 4, 'the best of the first half came in last');
});
