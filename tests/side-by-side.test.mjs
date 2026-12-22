import test from 'node:test';
import assert from 'node:assert/strict';
import { MOST, apart, listOf, sideBySide, usualWeek, worstFall } from '../stock-trends/compare.js';

const weeks = (n, from = '2026-01-07') => Array.from({ length: n }, (_, i) => new Date(Date.parse(from + 'T12:00Z') + i * 7 * 864e5).toISOString().slice(0, 10));
const file = (t, v) => ({ t, file: { weeks: weeks(v.length), v: { [t]: v }, i: {} } });

test('worst fall and usual week are read off the prices', () => {
  assert.equal(worstFall([100, 120, 60, 90, 130, 117]), -0.5);
  assert.equal(worstFall([1, 2, 3]), 0);
  const up = Array.from({ length: 12 }, (_, i) => 100 * 1.02 ** i);
  assert.ok(Math.abs(usualWeek(up) - 0.02) < 1e-9);
  assert.equal(usualWeek([1, 2, 3]), null);
});

test('shares start together, in the first week in which each has a price', () => {
  const a = Array.from({ length: 20 }, (_, i) => 100 + i), b = Array.from({ length: 20 }, (_, i) => (i < 4 ? 0 : 50 - i));
  const s = sideBySide([file('AAA', a), file('BBB', b)]);
  assert.equal(s.days[0], weeks(20)[4]);
  assert.equal(s.lines[0].v[0], 0); assert.equal(s.lines[1].v[0], 0);
  assert.ok(Math.abs(s.lines[0].change - (119 / 104 - 1)) < 1e-9);
  assert.ok(Math.abs(s.lines[1].change - (31 / 46 - 1)) < 1e-9);
  assert.ok(s.lines.every(x => x.v.length === s.days.length));
});

test('a week without a price is bridged, not drawn as a fall to zero', () => {
  const a = Array.from({ length: 16 }, (_, i) => (i === 7 ? 0 : 100)), b = a.map(() => 10);
  const s = sideBySide([file('AAA', a), file('BBB', b)]);
  assert.ok(s.lines[0].v.every(v => v === 0)); assert.equal(s.lines[0].fall, 0);
});

test('too few weeks in common gives nothing', () => {
  const late = Array.from({ length: 20 }, (_, i) => (i < 14 ? 0 : 10));
  assert.equal(sideBySide([file('AAA', late.map(() => 5)), file('BBB', late)]), null);
});

test('a list of symbols in the address is told from a search', () => {
  assert.deepEqual(listOf('NVDA,SPY'), ['NVDA', 'SPY']);
  assert.deepEqual(listOf('nvda,brk.b'), ['NVDA', 'BRK-B']);
  assert.equal(listOf('Alphabet, Inc'), null);
  assert.deepEqual(listOf('A,B,C,D,E'), ['A', 'B', 'C', 'D']); assert.equal(MOST, 4); assert.equal(listOf(undefined), null);
});

test('names at the ends of the lines do not cover each other', () => {
  const at = apart([100, 102, 101, 40], 15, 10, 300);
  const s = [...at].sort((a, b) => a - b); assert.ok(s.every((y, i) => !i || y - s[i - 1] >= 14.99)); assert.equal(at[3], 40);
  assert.ok(Math.max(...apart([298, 299, 300], 15, 10, 300)) <= 300);
});
