// The parts of an account that its owner wants, and the orders that lead there. All accounts here are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, hundred, orders, parts, wanted } from '../stock-trends/weights.js';
import { cleaned } from '../stock-trends/holdings.js'; import { ownDoor } from '../stock-trends/own.js'; import { termOf } from '../stock-trends/terms.js'; import { aboutShares } from '../tsearch/apps.js';

const x = (t, q, p, want, paid = null) => ({ t, q, p, v: q * p, want, paid }), by = r => Object.fromEntries(r.rows.map(y => [y.t, y.n])), near = (a, b, d = 1e-6) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
/** Made-up accounts that are the same on every run. */
const dice = seed => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

test('buying and selling until each of two has its half', () => {
  const r = orders([x('AAA', 80, 10, 50), x('BBB', 10, 20, 50)]); assert.deepEqual(by(r), { AAA: -30, BBB: 15 }); assert.deepEqual([r.bought, r.sold, r.left, r.before, r.after], [300, 300, 0, 1000, 1000]); assert.deepEqual(r.rows.map(y => [y.now, y.then, y.have]), [[0.8, 0.5, 50], [0.2, 0.5, 25]]);
});
test('new money goes to the one that is furthest behind, and nothing is sold', () => {
  const l = [x('AAA', 80, 10, 50), x('BBB', 10, 20, 30), x('CCC', 10, 10, 20)], r = orders(l, { money: 300, way: 'new' }); assert.deepEqual(by(r), { AAA: 0, BBB: 8, CCC: 14 }); assert.equal(r.sold, 0); assert.equal(r.left, 0);
  near(r.rows[1].then / 0.3, r.rows[2].then / 0.2); // both stand at the same height now
  assert.deepEqual(by(orders(l, { way: 'new' })), { AAA: 0, BBB: 0, CCC: 0 }, 'without new money there is nothing to do');
});
test('money that is taken out comes from the one that is furthest ahead', () => {
  const l = [x('AAA', 80, 10, 50), x('BBB', 10, 20, 50)], r = orders(l, { money: -300, way: 'new' }); assert.deepEqual(by(r), { AAA: -30, BBB: 0 }); assert.equal(r.left, 0);
  assert.deepEqual(by(orders([x('AAA', 10, 10, 100), x('OLD', 5, 10, 0)], { money: -80, way: 'new' })), { AAA: -3, OLD: -5 }, 'first what nobody wants to keep'); assert.equal(orders(l, { money: -1001 }).error, 'money'); assert.equal(orders(l, { money: -1000 }).after, 0);
});
test('what has no part is sold to the last fraction of a share', () => { const r = orders([x('AAA', 10, 10, 100), x('OLD', 2.5, 40, 0)]); assert.deepEqual(by(r), { AAA: 10, OLD: -2.5 }); assert.equal(r.rows[1].have, 0); });
test('a share that nobody holds yet can have a part', () => { const r = orders([x('AAA', 10, 100, 60), { ...x('NEW', 0, 50, 40) }]); assert.deepEqual(by(r), { AAA: -4, NEW: 8 }); });
test('whole shares: no more is spent than there is, and what is left would not buy another one that is missing', () => {
  const r = orders([x('AAA', 0, 300, 50), x('BBB', 0, 70, 50)], { money: 1000 }); assert.deepEqual(by(r), { AAA: 1, BBB: 7 }); assert.equal(r.left, 210); const f = orders([x('AAA', 0, 300, 50), x('BBB', 0, 70, 50)], { money: 1000, whole: false }); near(f.rows[0].n, 1.6666, 1e-9); assert.ok(f.left >= 0 && f.left < 0.1);
});
test('small orders are left out, and the others divide the rest', () => {
  const l = [x('AAA', 52, 10, 50), x('BBB', 30, 10, 20), x('CCC', 18, 10, 30)], r = orders(l, { least: 50 }); assert.equal(by(r).AAA, 0); assert.equal(r.rows.every(y => !y.n || Math.abs(y.money) >= 40), true); near(r.bought, r.sold, 10);
  assert.deepEqual(by(orders(l, { least: 5000 })), { AAA: 0, BBB: 0, CCC: 0 });
});
test('the gain of a sale is counted at the average cost, and is not made up when the file has none', () => { const r = orders([x('AAA', 80, 10, 50, 400), x('BBB', 10, 20, 50, 900)]); assert.equal(r.won, 150); assert.equal(r.known, 1); const none = orders([x('AAA', 80, 10, 50), x('BBB', 10, 20, 50)]); assert.equal(none.won, null); assert.deepEqual([none.known, none.sales], [0, 1]); });
test('parts that do not add up to 100 are counted against each other', () => { assert.deepEqual(parts([1, 1, 2]), [0.25, 0.25, 0.5]); assert.equal(parts([0, 0]), null); assert.equal(orders([x('AAA', 1, 1, 0)]).error, 'parts'); assert.deepEqual(by(orders([x('AAA', 80, 10, 30), x('BBB', 10, 20, 30)])), { AAA: -30, BBB: 15 }); });
test('a share without a price stays as it is', () => { const r = orders([x('AAA', 50, 10, 50), { ...x('BBB', 10, 0, 50), v: 100 }], { money: 100 }); assert.equal(by(r).BBB, 0); assert.equal(r.rows.every(y => Number.isFinite(y.n) && Number.isFinite(y.money)), true); });
test('4,000 made-up accounts: the money is never overspent, nobody sells more than there is, and each part is hit to the share', () => {
  const r = dice(7); for (let k = 0; k < 4000; k++) {
    const n = 1 + Math.floor(r() * 9), l = Array.from({ length: n }, (_, i) => ({ ...x('T' + i, r() < 0.2 ? 0 : Math.round(r() * 400) / (r() < 0.3 ? 8 : 1), +(1 + r() * 600).toFixed(2), r() < 0.15 ? 0 : Math.round(r() * 100)) })), all = l.reduce((s, y) => s + y.v, 0), money = r() < 0.3 ? 0 : r() < 0.7 ? Math.round(r() * 20000) : -Math.round(r() * all), way = r() < 0.5 ? 'new' : 'both', whole = r() < 0.6, least = r() < 0.7 ? 0 : Math.round(r() * 500), o = orders(l, { money, way, whole, least }), name = JSON.stringify({ l, money, way, whole, least }).slice(0, 700);
    if (o.error) { assert.equal(l.every(y => !y.want), true, name); continue; }
    assert.ok(o.left >= -0.01 || (least && money < 0 && o.rows.some(y => !y.n)), `${o.left} ${name}`); near(o.left, money - o.bought + o.sold, 0.01); for (const y of o.rows) { assert.ok(y.have >= -1e-6, name); if (whole && y.have > 0) near(y.n, Math.round(y.n)); if (way === 'new') assert.ok(money > 0 ? y.n >= 0 : money < 0 ? y.n <= 0 : y.n === 0, name); }
    if (way === 'both' && !least) { const top = Math.max(...l.map(y => y.p)); for (const y of o.rows) near(y.v + y.money, y.want * (all + money), whole ? top * 1.6 + 0.01 : 0.2 + y.p * 1e-3); }
    if (way === 'new' && !least && !whole && money > 0) { const level = Math.min(...o.rows.filter(y => y.want > 0).map(y => (y.v + y.money) / y.want)); for (const y of o.rows) if (y.n > 0) near((y.v + y.money) / y.want, level, level * 1e-3 + 100); }
  }
});
test('sold calls that would lose the shares behind them', () => {
  const r = orders([x('AAA', 200, 10, 50), x('BBB', 0, 10, 50)]).rows, call = (q, more) => ({ t: 'AAA', put: false, q, mult: 100, days: 20, ...more }); assert.equal(r[0].have, 100);
  assert.deepEqual(bare(r, [call(-2, { covered: 2 })]), [{ t: 'AAA', need: 200, have: 100 }]); for (const l of [[], [call(-1, { covered: 1 })], [call(2)], [{ ...call(-2, { covered: 2 }), put: true }], [call(-2, { covered: 2, days: -1 })], [call(-2, { covered: 0 })]]) assert.deepEqual(bare(r, l), []);
});
test('the parts as they are now add up to exactly 100', () => { for (const v of [[1, 1, 1], [5], [812.4, 33.1, 9, 0.02], [0, 3]]) near(hundred(v).reduce((a, b) => a + b, 0), 100); assert.deepEqual(hundred([1, 1, 1]), [33.4, 33.3, 33.3]); assert.deepEqual(hundred([0, 0]), [0, 0]); });
test('only tickers with a part between 0 and 100 are kept', () => { assert.deepEqual(wanted({ AAA: 40, 'BRK-B': 0, bad: 3, CCC: 101, DDD: '5', EEE: NaN }), { AAA: 40, 'BRK-B': 0 }); for (const b of [null, 3, 'x', [1, 2], undefined]) assert.deepEqual(wanted(b), {}); });
test('the parts stay with the account, and an account without them is kept as before', () => {
  const file = { shares: [{ t: 'AAA', q: 3 }], options: [], want: { AAA: 60, 'not one': 3 } }; assert.deepEqual(cleaned(file).want, { AAA: 60 }); assert.equal('want' in cleaned({ ...file, want: undefined }), false); assert.deepEqual(cleaned(JSON.parse(JSON.stringify(cleaned(file)))).want, { AAA: 60 });
});
test('the search field leads to the orders, and leaves other questions about shares alone', () => {
  const goes = q => ownDoor(q)?.links[0][0]; for (const q of ['rebalance my portfolio', 'How do I rebalance?', 'rebalancing calculator', 'rebalance to 60/40', 'split $5,000 over my shares', 'invest 1000 in my portfolio equally', 'how many shares do I buy to have 20% in each', 'what do I sell to get back to equal weights', 'how often should I rebalance my portfolio', 'when should i rebalance']) assert.equal(goes(q), '#portfolio=weights', q);
  for (const q of ['what should i sell', 'how much should i buy of nvidia', 'who bought nvidia', 'rsp equal weight etf', 'invest in apple', 'how many shares did buffett buy']) assert.notEqual(goes(q), '#portfolio=weights', q); assert.equal(goes('how did my trades do'), '#portfolio=trades'); assert.equal(goes('my portfolio'), '#portfolio=account');
  assert.equal(termOf('what is rebalancing').name, 'Rebalancing'); assert.equal(termOf('rebalancing'), null); assert.match(ownDoor('how often should i rebalance').say, /six to twelve months/);
  for (const q of ['rebalance my portfolio', 'how do i rebalance my stocks', 'portfolio rebalancing calculator', 'how did my trades do', 'did i beat the market']) assert.equal(aboutShares(q), true, q); for (const q of ['rebalancing investments', 'rebalance hormones', 'rebalance washing machine', 'did i beat the high score', 'how do i trade pokemon']) assert.equal(aboutShares(q), false, q);
});
