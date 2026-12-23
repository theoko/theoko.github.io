import test from 'node:test'; import assert from 'node:assert/strict'; import { niceTicks } from '../assets/lib/chart.js';
const whole = v => String(Math.round(v)), thousands = v => (Math.abs(v) >= 1000 ? Math.round(v / 1000) + 'K' : String(Math.round(v)));
test('the numbers beside a chart say what their line stands for, and none stands there twice', () => {
  assert.deepEqual(niceTicks(0, 1.06, 4), [0, 0.5, 1], 'without a label nothing changes'); assert.deepEqual(niceTicks(0, 1.06, 4, whole), [0, 1]); assert.deepEqual(niceTicks(0, 2.12, 4, whole), [0, 1, 2]); assert.deepEqual(niceTicks(0, 8.48, 4, whole), [0, 2, 4, 6, 8], 'no line at 2.5 that says 3');
  for (let top = 1; top <= 400; top++) for (const n of [3, 4, 5]) { const l = niceTicks(0, top * 1.06, n, whole); assert.ok(l.length > 1 && l.length <= 7, `${top}: ${l}`); for (const t of l) assert.equal(+whole(t), t); }
  for (let top = 1000; top <= 90000; top += 250) { const l = niceTicks(0, top * 1.06, 4, thousands); assert.ok(l.length > 1); for (const t of l) assert.equal(parseFloat(thousands(t)) * (thousands(t).endsWith('K') ? 1000 : 1), t, `${top}: ${l}`); }
  const blank = v => (Number.isInteger(v) ? String(v) : ''); assert.deepEqual(niceTicks(0, 2.12, 4, blank), niceTicks(0, 2.12, 4), 'a chart that leaves halves without a number keeps its lines'); assert.deepEqual(niceTicks(-3, 9, 4, v => v.toFixed(1)), niceTicks(-3, 9, 4)); assert.deepEqual(niceTicks(5, 5, 4, whole), [4, 5, 6]); assert.deepEqual(niceTicks(0, 2.12, 4, Math.round), [0, 1, 2], "a label may be a number");
});
