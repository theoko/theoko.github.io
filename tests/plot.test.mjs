// tSearch: the curve of a function. What the search says, the points, and what is told about them.
import test from 'node:test'; import assert from 'node:assert/strict';
import { compile, plot, points } from '../tsearch/plot.js'; import { instant } from '../tsearch/instant.js';

const close = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)), `${m}: ${a} is not ${b}`);
test('a function is read by the rules of arithmetic, and nothing else is', () => {
  for (const [t, x, y] of [['x^2 - 4', 3, 5], ['-x^2', 3, -9], ['2x(x+1)', 2, 12], ['1/2x', 4, 2], ['2^x^2', 2, 16], ['sin x cos x', 1, Math.sin(1) * Math.cos(1)], ['xsinx', 2, 2 * Math.sin(2)], ['sin 2x', 1, Math.sin(2)], ['sin^2 x', 1, Math.sin(1) ** 2], ['e^(-x^2)', 1, Math.exp(-1)], ['sqrt(x+1)', 3, 2], ['log x', 100, 2], ['ln x', Math.E, 1], ['abs(x-2)', -1, 3], ['pi x', 1, Math.PI], ['3', 9, 3], ['x/2/2', 8, 2], ['2-3-x', 1, -2]]) close(compile(t).f(x), y, t);
  for (const t of ['', 'x +', '(x', 'x)', 'y', 'alert(x)', 'x;x', 'constructor', 'sin', 'x^', '2..3x', 'x'.repeat(200), '('.repeat(100) + 'x']) assert.equal(compile(t), null, t); assert.ok(Number.isNaN(compile('ln x').f(-1)));
});
test('the search', () => {
  const is = (q, text, el = false) => { const v = plot(q); assert.ok(v, `no curve for "${q}"`); assert.equal(v.text, text, q); assert.equal(v.el, el, q); }; is('y = x^2 - 4', 'x^2 - 4'); is('plot sin x', 'sin x'); is('graph of 1/x', '1/x'); is('plot the graph of y = cos(2x)', 'cos(2x)'); is('f(x) = 2x + 3', '2x + 3'); is('x²', 'x^2'); is('sin x', 'sin x'); is('γραφική παράσταση της συνάρτησης y = 2x - 1', '2x - 1', true); is('ημx', 'ημx', true); is('γραφική παράσταση χ^2', 'χ^2', true);
  assert.deepEqual([plot('plot x^2 from -3 to 5').from, plot('plot x^2 from -3 to 5').to], [-3, 5]); for (const q of ['x', 'y = 5', 'plot twist', 'graph theory', 'draw a cat', 'tan', 'x^2 + y^2 = 1', 'max x', 'excel', 'space x', 'x-ray', 'malcolm x', 'iphone x', 'function', '2x', 'x + 1', 'plot x from 5 to 1', 'planet x', 'x men', '']) assert.equal(plot(q), null, q);
  assert.equal(instant('y = x^2 - 4', '2026-12-24').kind, 'plot'); assert.equal(instant('x^2 - 4 = 0', '2026-12-24').kind, 'handy');
});
test('where a curve is 0 and where it turns', () => {
  const at = (q, zeros, turns) => { const v = plot(q), p = points(v.f, v.from, v.to); assert.deepEqual(p.zeros, zeros, q); assert.deepEqual(p.turns, turns, q); return p; }; at('y = x^2 - 4', [-2, 2], [[0, -4, false]]); at('y = x^3 - 3x', [-1.73205, 0, 1.73205], [[-1, 2, true], [1, -2, false]]); at('y = x^2 + 2x + 1', [-1], [[-1, 0, false]]); at('y = 1/x', [], []); at('√x', [0], []); at('ln x', [1], []); at('e^x', [], []); at('y = sqrt(4-x^2)', [-2, 2], [[0, 2, true]]); at('|x|', [0], [[0, 0, false]]); at('y = 1/(x^2-1)', [], [[0, -1, true]]);
  const p = at('plot x^3 from -2 to 2', [0], []); assert.equal(p.xs.length, p.ys.length); assert.deepEqual([p.lo, p.hi], [-8, 8]); const tan = points(Math.tan, -10, 10); assert.ok(tan.hi < 30 && tan.zeros.length === 7); assert.equal(points(() => NaN, 0, 1), null);
});
