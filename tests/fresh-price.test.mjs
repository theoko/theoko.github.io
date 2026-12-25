import test from 'node:test';
import assert from 'node:assert/strict';
import { freshest } from '../stock-trends/fresh.js';

const row = (d, p, more = {}) => ({ t: 'MADE', d, p, b: 0, w: '', f: '2026-12-20', u: '1/2.txt', ...more }), of = (rows, more = {}) => freshest(rows, { ticker: 'MADE', after: '2026-11-27', last: 100, today: '2026-12-24', ...more });

test('the newest price that an insider traded at on the market', () => {
  assert.deepEqual(of([row('2026-12-10', 104), row('2026-12-18', 110, { b: 1 }), row('2026-11-20', 90)]), { price: 110, day: '2026-12-18', filed: '2026-12-20', bought: true, n: 1, url: '1/2.txt' });
  const day = of([row('2026-12-18', 108), row('2026-12-18', 121), row('2026-12-18', 110)]); assert.equal(day.price, 110); assert.equal(day.n, 3);
  assert.equal(of([row('2026-12-18', 110, { t: 'MA.DE' })]).price, 110, 'a point in a ticker makes no other share');
});

test('prices that are none of the market, or of another share, are left out', () => {
  for (const w of ['o', 'c', 'n', 'g']) assert.equal(of([row('2026-12-18', 110, { w })]), null, w);
  for (const w of ['', 'm', 'd', 't', 'e']) assert.equal(of([row('2026-12-18', 110, { w })]).price, 110, w);
  for (const w of ['b', 'p', 'e', 'c', 'n', 'o']) assert.equal(of([row('2026-12-18', 110, { b: 1, w })]), null, 'bought, ' + w);
  assert.equal(of([row('2026-12-18', 210)]), null); assert.equal(of([row('2026-12-18', 40)]), null); assert.equal(of([row('2026-12-18', 110, { t: 'OTHER' })]), null); assert.equal(of([row('2026-11-27', 110)]), null, 'not newer'); assert.equal(of([row('2027-01-03', 110)]), null, 'a day that has not come'); assert.equal(of([]), null);
});
