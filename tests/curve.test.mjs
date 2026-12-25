import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { TERMS, climb, curveOf, daysOf, dips, expected, plus, read, twoYears, usual } from '../stock-trends/curve.js';
// Made-up yields. The columns stand in another order than in TERMS, and one of them is not drawn.
const HEAD = 'Date,"3 Mo","1.5 Month","10 Yr","2 Yr"', day = (m, i) => `${m.slice(5)}/${String(i + 1).padStart(2, '0')}/${m.slice(0, 4)}`, table = l => [HEAD, ...l.flatMap(([m, two, ten, n = 12]) => Array.from({ length: n }, (_, i) => `${day(m, i)},1,9,${ten},${two}`)).reverse()].join('\r\n');

test('curve: the table is read by the names of its columns, the oldest day first, and an empty cell is no zero', () => {
  const l = daysOf(`${HEAD}\n01/03/2020,1.5,,2,1\n01/02/2020,,9,2.5,1.25\nnote,1,2,3,4\n`), of = (d, t) => d[1][TERMS.indexOf(t)]; assert.deepEqual(l.map(x => x[0]), ['2020-01-02', '2020-01-03']); assert.equal(of(l[0], '3 Mo'), null); assert.equal(of(l[1], '3 Mo'), 1.5); assert.equal(of(l[0], '10 Yr'), 2.5); assert.equal(of(l[0], '30 Yr'), null, 'a column that is not there');
  assert.deepEqual(read(l[1]), { day: '2020-01-03', bill: 1.5, two: 1, ten: 2 }); assert.throws(() => daysOf('Date,"1 Mo"\n01/02/2020,1'), /other columns/); assert.throws(() => daysOf('<html>'), /other columns/);
});
test('curve: the last day, the day a year before, and the average of each month with ten days or more', () => {
  const c = curveOf(daysOf(table([['2019-01', 2, 3], ['2019-02', 2, 1.5], ['2020-01', 2, 2.25], ['2020-02', 1, 3, 4]]))); assert.deepEqual(c.gaps, [['2019-01', 1], ['2019-02', -0.5], ['2020-01', 0.25]]); assert.equal(c.now[0], '2020-02-04'); assert.equal(c.ago[0], '2019-02-04');
  assert.equal(curveOf(daysOf(table([['2020-01', 1, 2]]))).ago, null); assert.equal(curveOf([]), null);
});
test('curve: months below zero that come back within a year are one time, later ones are another', () => {
  assert.deepEqual(dips([['2000-01', 1], ['2000-02', -0.2], ['2000-03', -0.4], ['2000-04', 0.1], ['2001-03', -0.1], ['2001-04', 0], ['2002-04', -0.3]]), [{ from: '2000-02', to: '2001-03', n: 3, low: -0.4 }, { from: '2002-04', to: '2002-04', n: 1, low: -0.3 }]); assert.deepEqual(dips([]), []);
  assert.equal(plus('2026-11', 2), '2027-01'); assert.equal(plus('2026-01', -1), '2025-12'); assert.equal(plus('2026-12', 36), '2029-12');
});
test('curve: unemployment counts three years on and says when they are not over', () => {
  const jobs = new Map(Array.from({ length: 48 }, (_, i) => [plus('2010-01', i), i === 20 ? 9 : i === 45 ? 12 : 5])); jobs.delete('2010-07');
  assert.deepEqual(climb(jobs, '2010-01'), { now: 5, high: 9, whole: true }); assert.deepEqual(climb(jobs, '2010-12'), { now: 5, high: 12, whole: true }, 'month 45 is within three years of month 11'); assert.deepEqual(climb(jobs, '2012-01'), { now: 5, high: 12, whole: false }); assert.equal(climb(jobs, '2010-07'), null); assert.equal(climb(jobs, '2013-12'), null, 'nothing after it is known');
});
test('curve: shares two years after the quarter of a month, and what is usual', () => {
  const shares = Array.from({ length: 12 }, (_, i) => [`${2010 + (i >> 2)}-Q${i % 4 + 1}`, 100 * 1.1 ** i]), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`); near(twoYears(shares, '2010-01'), 1.1 ** 8 - 1); near(twoYears(shares, '2010-12'), 1.1 ** 8 - 1); assert.equal(twoYears(shares, '2011-01'), null); assert.equal(twoYears([], '2010-01'), null);
  const jobs = new Map(Array.from({ length: 40 }, (_, i) => [plus('2010-01', i), i === 2 ? 7 : 5])), u = usual([['2010-01', 1], ['2010-04', 1], ['2012-01', 1]], jobs, shares); near(u.climb, 1); near(u.shares, 1.1 ** 8 - 1); assert.deepEqual(usual([], jobs, shares), { climb: null, shares: null });
});
test('curve: the collected file has what the page needs', () => {
  const d = JSON.parse(readFileSync(new URL('../data/rates/index.json', import.meta.url), 'utf8')), r = read(d.now); assert.ok(r.two > 0 && r.ten > 0 && r.bill > 0); assert.equal(d.gaps[0][0], '1990-01'); assert.ok(d.gaps.length > 400 && d.jobs.length > 400); assert.equal(d.now[1].length, TERMS.length); assert.ok(dips(d.gaps).length > 0);
});

test('the yields of a day are expected from half past three in New York, and never of a weekend', () => {
  const at = s => expected(Date.parse(s));
  assert.equal(at('2026-12-23T20:00Z'), '2026-12-22'); assert.equal(at('2026-12-23T20:31Z'), '2026-12-23'); assert.equal(at('2026-12-27T22:00Z'), '2026-12-25'); assert.equal(at('2026-12-28T14:00Z'), '2026-12-25');
});
