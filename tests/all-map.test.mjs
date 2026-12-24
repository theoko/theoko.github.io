import test from 'node:test'; import assert from 'node:assert/strict';
import { WorldMap, depthOf, evenly, sizeOf } from '../tsearch/all-map.js';

const few = (x, y) => (x < 0 || y < 0 || x > 3 || y > 3 ? undefined : (x * 7 + y * 3) % 4 ? 900 * (1 + x + y * y) : Infinity);
test('a crowded square and one that shows everything meet without an edge', () => {
  const most = evenly(few, 500000), near = (a, b) => Math.abs(Math.log(a / b)) < 0.02; let steps = 0;
  for (let i = 1; i < 4; i++) for (let t = 0.013; t < 4; t += 0.05) { assert.ok(near(most(i - 1e-4, t), most(i + 1e-4, t)), `left and right of ${i}, ${t}`); assert.ok(near(most(t, i - 1e-4), most(t, i + 1e-4)), `above and below ${i}, ${t}`); if (few(i - 1, Math.floor(t)) !== few(i, Math.floor(t))) steps++; }
  assert.ok(steps > 20);
});
test('no place asks for pages that its square does not hold, and the middle of a square shows all that it has', () => { const most = evenly(few, 500000); for (let x = 0.03; x < 4; x += 0.09) for (let y = 0.03; y < 4; y += 0.09) assert.ok(most(x, y) <= Math.min(few(Math.floor(x), Math.floor(y)), 500000) + 1); assert.ok(Math.abs(most(1.5, 0.5) - 1800) < 1); assert.ok(Math.abs(most(0.5, 0.5) - 500000) < 1); });

test('deeper squares come with a closer view, and never more than there are', () => { const at = k => depthOf(k, 1280, 860, 6); assert.equal(at(0.35), 0); assert.equal(at(0.86), 1); assert.equal(at(1.72), 2); assert.equal(at(1000), 6); assert.ok(depthOf(0.37, 390, 844, 6) === 0); });
test('the best known pages are the largest dots, and all dots grow with the view', () => { for (const k of [0.5, 2, 20]) for (const [a, b] of [[0, 100], [100, 5000], [5000, 200000]]) assert.ok(sizeOf(a, k) >= sizeOf(b, k)); assert.ok(sizeOf(5000, 8) > sizeOf(5000, 1)); assert.ok(sizeOf(500000, 0.5) >= 0.8 && sizeOf(0, 1000) <= 11); });
test('pages and lines of a square stand where they belong', () => {
  const t = { pages: [7, 9], x: [0, 2048], y: [0, 4095], group: [3, 4], lines: [2048, 4095, -2048, -4095], names: ['Seven'], labels: [{ x: 1024, y: 1024, r: 512, size: 99, level: 1, name: 'Area' }] }, o = WorldMap.prototype.lay.call({ most: () => Infinity, index: { n: 10 }, deepest: 1, w: 900, h: 900, view: { k: 1, x: 500, y: 500 } }, [{ t, z: 1, x: 1, y: 0, id: 5 }]), near = (a, b) => assert.ok(Math.abs(a - b) < 0.2, `${a} ${b}`);
  near(o.x[0] + o.ox, 500); near(o.y[0] + o.oy, 0); near(o.x[1] + o.ox, 750); near(o.y[1] + o.oy, 500); near(o.x[2], o.x[1]); near(o.x[3], o.x[0]); near(o.y[3], o.y[0]); assert.deepEqual([o.n, o.m, o.side[0], o.said.get(0)], [2, 1, 4, 'Seven']); near(o.labels[0].x + o.ox, 625); near(o.labels[0].r, 62.5);
});
const square = (pages, kids = [], lines = []) => ({ pages, kids, lines, x: pages.map((_, j) => (j * 997) % 4096), y: pages.map((_, j) => (j * 1409) % 4096), group: pages.map(() => 1), names: ['The first', 'The second'], labels: [] });
/** One square above four, of which the first is crowded and has more below it. */
const world = () => {
  const row = (n, from, step) => Array.from({ length: n }, (_, j) => from + j * step), top = square(row(200, 0, 1), [['a'], ['b'], null, null]), a = square(row(200, 200, 2), [['c']]), b = square(row(200, 201, 90)); b.lines = [b.x[199], b.y[199], 5, 5, b.x[0], b.y[0], 9, 9];
  return Object.assign(Object.create(WorldMap.prototype), { index: { root: ['top'], n: 20000 }, deepest: 1, got: new Map([['top', top], ['a', a], ['b', b]]), bad: new Map(), view: { k: 1.6, x: 500, y: 250 }, w: 1000, h: 700, late: 0, on: {} });
};
test('the map leaves out what would make an edge, with its lines and its name, and nothing else', () => {
  const m = world(), l = m.shown(); assert.equal(depthOf(1.6, 1000, 700, 1), 1); assert.deepEqual(l.map(q => q.id), ['top', 'a', 'b']); assert.equal(m.most(0, 0, 1), 598); assert.equal(m.most(1, 0, 1), Infinity); assert.equal(m.most(0, 1, 1), Infinity); assert.equal(m.most(2, 0, 1), undefined);
  const o = m.lay(l), here = new Set(o.page); assert.equal(o.x.length, o.n + 2 * o.m); assert.ok(o.n < 600 && o.n > 450); for (let i = 0; i < 200; i++) assert.ok(here.has(i)); assert.equal(o.names.length, 6);
  const left = [...m.got.get('b').pages].filter(p => !here.has(p)); assert.ok(left.length > 10 && left.every(p => p > 598)); assert.ok(o.m >= 1); assert.equal(o.x[o.n + 1] - o.x[o.n] > 0, true);
  m.got.get('a').kids = []; const all = m.lay(m.shown()); assert.equal(all.n, 600); assert.equal(all.m, 2);
});
test('a square that is on its way counts as the one above it, and one that nobody asked for does not count', () => { const m = world(); m.got.delete('b'); assert.equal(m.most(1, 0, 1), undefined); m.bad.set('b', Infinity); assert.equal(m.most(1, 0, 1), 199); });
