import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../0dte/engine.js'; import { simulate, rng } from '../0dte/data.js'; import { coin } from '../0dte/luck.js'; import { range, t95 } from '../0dte/range.js'; import { sum } from '../0dte/moves.js';
const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`), trade = d => ({ result: 'TRADED', dollars: d }), none = { result: 'NO_BREAKOUT', dollars: 0 };

test('the deepest fall counts from the start: losing from the first day on is a fall', () => {
  const fall = l => E.summarize(l.map(trade)).maxDrawdown; assert.equal(fall([-100, -50, 30]), -150); assert.equal(fall([100, -30, -40, 200]), -70); assert.equal(fall([10, 20]), 0); assert.equal(fall([-5]), -5);
});
test('Sharpe is for a year of sessions, so rules that trade once a month do not look like rules that trade every day', () => {
  const s = E.summarize([trade(30), none, none, trade(-10)]); near(s.sharpe, 5 / Math.sqrt((25 ** 2 + 5 ** 2 + 5 ** 2 + 15 ** 2) / 3) * Math.sqrt(252)); near(s.avg, 10);
  const daily = E.summarize([trade(30), trade(-10), trade(20), trade(-20)]).sharpe, seldom = E.summarize([trade(30), trade(-10), trade(20), trade(-20), ...Array(80).fill(none)]).sharpe; assert.ok(seldom < daily / 3); assert.equal(E.summarize([trade(5)]).sharpe, null);
});
test('few trades get a wider range than many', () => {
  near(t95(9), 2.262); near(t95(1), 12.706); near(t95(30), 2.042, 0.003); near(t95(1000), 1.962, 0.001); for (let n = 1; n < 60; n++) assert.ok(t95(n + 1) < t95(n)); assert.deepEqual(range(4, 0, 1), [4, 4]);
  const l = [12, -5, 3, 8, -9], s = E.summarize(l.map(trade)), sd = Math.sqrt(l.reduce((a, x) => a + (x - 1.8) ** 2, 0) / 4); near(s.ci[0], 1.8 - 2.776 * sd / Math.sqrt(5)); near(s.ci[1], 1.8 + 2.776 * sd / Math.sqrt(5));
  const rows = [0.4, -1.2, 0.1].map(z => ({ sigma: 0.01, z, move: z / 100, reach: Math.abs(z) })), k = sum(rows); assert.ok(k.keptCi[0] < k.kept && k.keptCi[1] - k.kept > 4 * 0.003 / Math.sqrt(3));
});
test('a stop is an order, not a price: a bar that opens past it fills at its open', () => {
  const bar = (min, o, h, l, c) => ({ min, o, h, l, c }), out = (b, long, sl, tp) => { const r = E.leave([bar(585, 100, 100, 100, 100), b], 585, { e: 100, long, sl, tp }, { ...E.DEFAULTS, multiplier: 1 }); return [r.exit, r.reason, r.dollars]; };
  assert.deepEqual(out(bar(590, 97, 99, 96, 98), true, 98.5, 103), [97, 'Stop', -3]); assert.deepEqual(out(bar(590, 99, 99.5, 96, 98), true, 98.5, 103), [98.5, 'Stop', -1.5]);
  assert.deepEqual(out(bar(590, 104, 105, 101, 102), false, 101.5, 97), [104, 'Stop', -4]); assert.deepEqual(out(bar(590, 101, 105, 100, 102), false, 101.5, 97), [101.5, 'Stop', -1.5]);
  assert.deepEqual(out(bar(590, 105, 106, 104, 105), true, 98.5, 103), [103, 'Target', 3], 'a target that is jumped over is not paid more');
});
test('the coin takes the other side with the same way out, its wall included', () => {
  const day = [[570, 100, 101, 99, 100], [585, 100, 102, 100, 102], [590, 102, 102, 97, 97], [955, 97, 97, 97, 97]].map(([min, o, h, l, c]) => ({ min, o, h, l, c })), cfg = { ...E.DEFAULTS, slipEntry: 0, stopPct: 0.2, targetPct: 0.1, wallOffset: 1, pointsFrom: 0, multiplier: 1 };
  const t = { date: 'd', result: 'TRADED', direction: 'LONG', entry: 102, entryMin: 585, dollars: -5, callWall: 110, putWall: 97 }, k = coin(new Map([['d', day]]), Array(5).fill(t), cfg, { runs: 10 }); near(k.other, 5 * 4);
});
test('a narrower spread needs a larger share of its width', () => {
  const r = rng(4), rets = Array.from({ length: 400 }, () => (r() - 0.5) * 0.02); let was = Infinity; for (const w of [0.001, 25 / 7000, 0.0095, 0.02]) { const b = E.spreadExpectancy(rets, 0.0025, w).breakeven; assert.ok(b < was); was = b; }
});

/** The rules once more, written from their description and not from engine.js. */
function second(bars, c, usual) {
  const open = bars[0].o, box = bars.filter(b => b.min < 585), hi = box.reduce((m, b) => Math.max(m, b.h), 0), lo = box.reduce((m, b) => Math.min(m, b.l), Infinity); if (!(hi > lo) || !bars.some(b => b.min >= 585)) return null;
  const b = bars.find(x => x.min >= 585 && x.min <= 615 && (x.c > hi || x.c < lo)); if (!b) return { result: 'NO_BREAKOUT', dollars: 0 };
  const s = b.c > hi ? 1 : -1, e = b.c + s * c.slipEntry, side = s > 0 ? 'LONG' : 'SHORT'; if ((c.direction && c.direction !== side) || (c.maxOrbPct && hi - lo > c.maxOrbPct * open)) return { result: 'FILTERED', dollars: 0 };
  const stop = e * (1 - s * c.stopPct), wall = (s > 0 ? hi : lo) + s * usual / 100 * open * 0.6, far = e * (1 + s * c.targetPct), goal = s * wall > s * e && s * wall <= s * far ? wall - s : far; let exit = bars.at(-1).c, min = bars.at(-1).min;
  for (const x of bars) { if (x.min <= b.min) continue; min = x.min; if (s * x.o <= s * stop) { exit = x.o; break; } if (s * (s > 0 ? x.l : x.h) <= s * stop) { exit = stop; break; } if (s * (s > 0 ? x.h : x.l) >= s * goal) { exit = goal; break; } if (x.min >= 955) { exit = x.c; break; } }
  return { result: 'TRADED', dollars: s * (exit - e) * c.cash / e - c.costPerTrade, min };
}
test('a second backtest written from the rules finds the same trades and the same money, on bars with holes and jumps', () => {
  const r = rng(99); let k = 1, jumped = 0; const bars = []; for (const b of simulate({ sessions: 300, seed: 21, start: 90000, end: Date.UTC(2026, 10, 30) })) { if (r() < 0.02) continue; if (r() < 0.03) k *= Math.exp((r() - 0.5) * 0.012); bars.push(E.makeBar(b.ms, b.o * k, b.h * k, b.l * k, b.c * k)); }
  const days = E.groupDays(bars), free = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, cash: 10000, costPerTrade: 5 };
  for (const cfg of [free, { ...free, direction: 'SHORT', maxOrbPct: 0.005 }, { ...free, stopPct: 0.002, targetPct: 0.003 }]) {
    const got = E.runBacktest(days, new E.Gex(cfg), cfg), wide = [], mine = []; for (const l of days.values()) { if (l.length < 5) continue; const back = wide.slice(-20), x = second(l, cfg, back.length < 5 ? 1 : back.reduce((a, b) => a + b, 0) / back.length); wide.push((Math.max(...l.map(b => b.h)) - Math.min(...l.map(b => b.l))) / l[0].o * 100); if (x) mine.push(x); }
    assert.equal(got.length, mine.length); assert.ok(got.filter(x => x.result === 'TRADED').length > 30); got.forEach((g, i) => { assert.equal(g.result, mine[i].result, g.date); near(g.dollars, mine[i].dollars, 0.0051); if (g.result === 'TRADED') assert.equal(g.exitMin, mine[i].min, g.date); if (g.reason === 'Stop' && Math.abs(g.exit - g.sl) > 1e-9) jumped++; });
  }
  assert.ok(jumped > 10, 'the bars have to test the jump');
});
