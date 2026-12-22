import test from 'node:test'; import assert from 'node:assert/strict';
import { SERIES, above, column, endOf, groups, history, rowsOf, today } from '../stock-trends/value.js';
const quarters = (from, n) => Array.from({ length: n }, (_, i) => `${from + Math.floor(i / 4)}-Q${i % 4 + 1}`), near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) < d, `${a} is not ${b}`);
/** Made-up quarters: shares(i) and gdp(i) in billions, profits at a tenth of GDP, companies outside finance worth 80% of all. */
const rows = (n, shares, gdp = () => 1000) => quarters(1952, n).map((q, i) => [q, shares(i), gdp(i), 0.8 * shares(i), gdp(i) / 10]);

test('valuation: a series comes out of its table by its code, without the years that have one row', () => {
  const csv = 'date,"A.Q",B.Q\n1950:Q4,900,1\n1951:Q4,1000,2\n1952:Q1,250,ND\n1952:Q2,260,4\n1952:Q3,270,5\n1952:Q4,280,6\nnotes,1,2\n';
  assert.deepEqual([...column(csv, 'A.Q')], [['1952-Q1', 250], ['1952-Q2', 260], ['1952-Q3', 270], ['1952-Q4', 280]]); assert.deepEqual([...column(csv, 'B.Q').keys()], ['1952-Q2', '1952-Q3', '1952-Q4']); assert.equal(column(csv, 'C.Q').size, 0);
});
test('valuation: GDP is the sum of four quarters, and the rows start after the last gap', () => {
  const q = quarters(1952, 9), all = v => new Map(q.map((k, i) => [k, v(i)])), s = { shares: all(() => 2e6), gdp: all(i => (i + 1) * 1e5), worth: all(() => 1.5e6), profit: all(() => 9e4), tax: all(() => 3e4) };
  assert.deepEqual(rowsOf(s)[0], ['1952-Q4', 2000, 1000, 1500, 60]); assert.equal(rowsOf(s).length, 6); s.tax.delete('1953-Q2'); assert.deepEqual(rowsOf(s).map(r => r[0]), ['1953-Q3', '1953-Q4', '1954-Q1']); assert.deepEqual(rowsOf({ ...s, gdp: new Map() }), []);
  assert.equal(new Set(Object.values(SERIES)).size, 5);
});
test('valuation: price against ten years of profits, and the growth of the ten years after', () => {
  const h = history(rows(100, i => 500 * 1.02 ** i)); assert.equal(h[38].years, null); near(h[39].ratio, 0.5 * 1.02 ** 39); near(h[39].years, 0.8 * 500 * 1.02 ** 39 / 100); near(h[0].after, 1.02 ** 4 - 1); assert.equal(h[60].after, null); near(h[59].after, 1.02 ** 4 - 1);
  // Profits that fall for one year hardly move it: that is what the ten years are for.
  const r = rows(60, () => 1000); for (let i = 56; i < 60; i++) r[i][4] = 20; const y = history(r); near(y[55].years, 8); near(y[59].years, 800 / 92);
});
test('valuation: dear quarters and cheap ones fall into equal groups', () => {
  const h = history(rows(120, i => (i % 2 ? 2000 : 1000) * 1.01 ** i)), g = groups(h, 2); assert.deepEqual(g.map(x => x.n), [40, 40]); assert.ok(g[0].to <= g[1].from); for (const x of g) assert.ok(x.low <= x.mid && x.mid <= x.high); assert.deepEqual(groups(h.slice(100)), []);
  near(above([{ a: 1 }, { a: 2 }, { a: null }, { a: 3 }], 'a', 3), 1); near(above([{ a: 1 }, { a: 2 }, { a: 3 }], 'a', 2), 0.5); assert.equal(above([{ a: 1 }], 'a', 1), null);
});
test('valuation: the last quarter moves on with the S&P 500, only when the closes reach back to it', () => {
  assert.equal(endOf('2026-Q3'), '2026-09-30'); assert.equal(endOf('2027-Q1'), '2027-03-31'); const last = { q: '2026-Q3', ratio: 2 }, closes = [['2026-09-29', 90], ['2026-09-30', 100], ['2026-12-21', 110]];
  const t = today(last, closes); assert.equal(t.day, '2026-12-21'); near(t.ratio, 2.2); near(t.move, 0.1); assert.equal(today(last, closes.slice(2)), null); assert.equal(today(last, closes.slice(0, 2)), null); assert.equal(today(last, [['2026-08-01', 90], ['2026-12-21', 110]]), null); assert.equal(today(last), null);
});
