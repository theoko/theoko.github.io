import test from 'node:test'; import assert from 'node:assert/strict'; import { account, ahead, orders, rowChance, run } from '../0dte/runs.js'; import { summarize } from '../0dte/engine.js'; import { rng } from '../0dte/data.js';
const close = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} is not within ${e} of ${b}`);
test('bad runs: the fall counts from zero and from every new top, and a trade at zero ends a row of losses', () => {
  assert.deepEqual(run([-1, -2, 5, -1, 0, -1, -4, 9]), { end: 5, fall: 6, row: 2 }); assert.deepEqual(run([-3]), { end: -3, fall: 3, row: 1 }); assert.deepEqual(run([]), { end: 0, fall: 0, row: 0 });
  const rnd = rng(9), l = Array.from({ length: 200 }, () => (rnd() - 0.45) * 100), s = summarize(l.map((dollars, i) => ({ result: 'TRADED', dollars, date: `d${i}` }))); close(run(l).fall, -s.maxDrawdown, 1e-9);
});
test('bad runs: rows of losses agree with the exact chance', () => {
  close(rowChance(3, 2, 0.5), 3 / 8, 1e-12); close(rowChance(4, 4, 0.5), 1 / 16, 1e-12); assert.equal(rowChance(2, 3, 0.5), 0); assert.equal(rowChance(5, 0, 0.1), 1);
  const list = [...Array(11).fill(-1), ...Array(9).fill(1.3)], a = ahead(list, { next: 100, runs: 4000 }), q = 0.55; const mid = [...Array(40).keys()].findLast(k => rowChance(100, k, q) >= 0.5), bad = [...Array(40).keys()].findLast(k => rowChance(100, k, q) >= 0.05); close(a.row.mid, mid, 1); close(a.row.bad, bad, 1);
  close(a.end.mid, 100 * (0.45 * 1.3 - 0.55), 1.2); const sd = Math.sqrt(0.45 * 0.55) * 2.3 * 10; close((a.end.high - a.end.low) / 2, 1.645 * sd, sd * 0.1);
});
test('bad runs: without an edge the fall is what a walk by chance gives', () => {
  // The deepest fall of a walk without drift is about 1.25 times its spread at the end, a known result for Brownian motion (the square root of pi over two).
  const a = ahead([-1, 1, -1, 1, -1, 1, -1, 1, -1, 1], { next: 1000, runs: 1500 }), mean = a.falls.reduce((s, x) => s + x, 0) / a.runs; close(mean / Math.sqrt(1000), Math.sqrt(Math.PI / 2), 0.06); close(a.below, 0.5, 0.05); close(a.fall.bad / Math.sqrt(1000), 2.24, 0.1);   // one such walk in twenty falls 2.24 times its spread or more
});
test('bad runs: another order of the same trades ends at the same place, and an order that was kind is found', () => {
  const kind = Array.from({ length: 40 }, (_, i) => (i % 2 ? 11 : -10)), rough = [...kind].sort((a, b) => a - b); assert.equal(orders(kind).real, 10); assert.ok(orders(kind).deeper > 0.99); assert.equal(orders(rough).deeper, 0); assert.equal(orders(rough).real, 200); close(orders(kind).mid, orders(rough).mid, 4);
  assert.equal(orders([1, 2]), null); assert.equal(ahead([1, 2]), null); assert.equal(account(500, 0.2), 2500); assert.deepEqual(ahead(kind, { runs: 50 }), ahead(kind, { runs: 50 }), 'the same seed gives the same runs');
});
