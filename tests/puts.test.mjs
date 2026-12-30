import test from 'node:test'; import assert from 'node:assert/strict';
import { movement, Moves, strike, put, implied, finder, LEVELS, offers } from '../stock-trends/puts.js';
import { price } from '../stock-trends/options.js';
const near = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
/** A share that goes up and down by the same factor every day. */
const zigzag = (n, up, base = 100) => Array.from({ length: n }, (_, i) => (i % 2 ? base * up : base));

test('movement: a share that moves 1% a day moves about 16% a year', () => { const m = movement(zigzag(250, 1.01)); near(m.vol, Math.log(1.01) * Math.sqrt(252), 1e-9); assert.equal(m.lo, 100); assert.equal(m.hi, 101); assert.equal(m.last, 249); });
test('movement: days without a price count, so a hole does not make a share look calm or wild', () => {
  const day = 0.02, a = Array.from({ length: 250 }, (_, i) => 50 * Math.exp(day * Math.sqrt(i) * 0)); let x = Math.log(50); for (let i = 0; i < 250; i++) { a[i] = Math.exp(x); x += i % 4 < 2 ? day : -day; }
  const full = movement(a).vol, holes = movement(a.map((p, i) => (i % 5 === 3 ? 0 : p))).vol; near(full, day * Math.sqrt(252), 1e-9); assert.ok(Math.abs(holes / full - 1) < 0.25, `${holes} next to ${full}`);
});
test('movement: too few prices say nothing', () => { assert.equal(movement(zigzag(39, 1.01)), null); assert.equal(movement(new Float64Array(250)), null); });

const file = (days, rows) => ['SETTLEMENT DATE|CUSIP|SYMBOL|QUANTITY (FAILS)|DESCRIPTION|PRICE', ...days.flatMap((d, i) => rows.map(([cusip, t, f]) => `${d}|${cusip}|${t}|10|SAMPLE CO|${f(i)}`)), 'Trailer record count 1'].join('\n');
const days = Array.from({ length: 251 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10).replace(/-/g, ''));
test('SEC price files: a price belongs to the day before, and the newest share wins a symbol that was used twice', () => {
  const m = new Moves(); m.add(file(days, [['A1', 'AAA', i => (i % 2 ? 20.2 : 20)], ['P1', 'PENNY', () => 0.5], ['N1', 'NONE', () => '.']])); m.add(file(days.slice(0, 80), [['OLD', 'BBB', i => (i % 2 ? 90 : 60)]])); m.add(file(days.slice(90), [['NEW', 'BBB', i => (i % 2 ? 10.1 : 10)]]));
  const r = m.done(); assert.deepEqual(r.days, ['2026-01-01', '2026-09-07']); assert.deepEqual(Object.keys(r.v), ['AAA', 'BBB']); assert.deepEqual(r.top, { PENNY: 0.5 });
  assert.equal(r.v.AAA[0], 16); assert.deepEqual(r.v.AAA.slice(2), [0, 20, 20.2]); assert.equal(r.v.BBB[1], 10); assert.equal(r.v.BBB[0], 16);
});
test('SEC price files: a company that changed its number keeps its year, a stranger with the same symbol does not join', () => {
  const m = new Moves(), f = i => (i % 2 ? 20.2 : 20); m.add(file(days.slice(0, 210), [['A1', 'AAA', f], ['B1', 'BBB', f]])); m.add(file(days.slice(213), [['A2', 'AAA', f], ['B2', 'BBB', i => 3 * f(i)]])); const r = m.done().v; assert.equal(r.AAA[0], 16); assert.equal(r.AAA[1], 20.2); assert.equal(r.BBB, undefined);
});
test('SEC price files: a split is not a movement', () => { const m = new Moves(); m.add(file(days, [['A1', 'AAA', i => (i < 120 ? 100 : 50) * (i % 2 ? 1.01 : 1)]])); assert.equal(m.done().v.AAA[0], 16); });

test('strike: the highest step whose chance of ending under it is at most the one chosen', () => {
  for (const [risk, [, odds]] of Object.entries(LEVELS)) for (const S of [40, 180, 900]) for (const vol of [0.3, 0.7]) for (const days of [14, 45]) { const o = { S, vol, days }, K = strike({ ...o, risk }), step = S >= 200 ? 5 : 1; assert.ok(K < S); assert.ok(put({ ...o, K }).odds <= odds + 0.001); assert.ok(K + step >= S * 0.995 || put({ ...o, K: K + step }).odds > odds, `${risk} ${S} ${vol} ${days}`); }
  assert.equal(strike({ S: 41.3, vol: 0.5, days: 30, risk: 'mid' }) % 1, 0); assert.equal(strike({ S: 480, vol: 0.5, days: 30, risk: 'mid' }) % 5, 0); assert.equal(strike({ S: 0.3, vol: 0.9, days: 90, risk: 'low' }), 0);
});
test('put: cash, break-even and return follow the price, and the bid replaces the model', () => {
  const x = put({ S: 50, K: 45, vol: 0.4, days: 30 }); near(x.model, price({ type: 'put', S: 50, K: 45, T: 30 / 365, iv: 0.4, r: 0.04 }), 1e-9); assert.equal(x.cash, 4500); near(x.even, 45 - x.model, 1e-9); near(x.week, x.model / 45 / (30 / 7), 1e-9); near(x.under, 0.1, 1e-9); assert.equal(x.implied, null);
  const y = put({ S: 50, K: 45, vol: 0.4, days: 30, bid: 1.2 }); assert.equal(y.get, 1.2); assert.equal(y.odds, x.odds); assert.ok(y.implied > 0.4);
});
test('implied: gives back the movement that made the price, and says so when nothing does', () => { const o = { S: 50, K: 45, T: 30 / 365 }; for (const iv of [0.2, 0.55, 1.4]) near(implied({ ...o, bid: price({ type: 'put', ...o, iv, r: 0.04 }) }), iv, 1e-4); assert.equal(implied({ ...o, bid: 46 }), null); assert.equal(implied({ S: 40, K: 45, T: 30 / 365, bid: 0.01 }), null); });

const g = (t, p, n = 1, v = 1e5) => ({ t, p, v, who: Array(n).fill('x') });
test('finder: needs a year of prices, a price that fits it and a put worth 5 cents', () => {
  const moves = { v: { AAA: [60, 40, 0, 30, 50], CALM: [6, 40, 0, 39, 41], SPLIT: [40, 200, 0, 150, 210], BBB: [70, 20, 0, 10, 30] } }, l = finder([g('AAA', 41), g('CALM', 40), g('SPLIT', 20), g('BBB', 21, 3), g('NOPE', 10), g('', 10), g('AAA', 0)], moves, { days: 30, risk: 'mid' });
  assert.deepEqual(l.map(x => x.g.t), ['BBB', 'AAA']); assert.ok(l.every(x => x.K < x.g.p && x.model >= 0.05 && x.odds <= 0.201)); assert.ok(finder([g('AAA', 41)], moves, { risk: 'high' })[0].K > l[1].K);
  assert.deepEqual(finder([g('AA.A', 41), g('AA-A', 41)], moves, {}).map(x => x.g.t), ['AA.A', 'AA-A'], 'share classes are written with a dot, a dash or nothing');
  assert.deepEqual(finder([g('LATE', 6.05)], { v: { LATE: [87, 0.72, 0, 0.5, 2.7] } }, {}), [], 'an old purchase of a share that costs under $3 by now'); assert.equal(finder([g('LATE', 6.05)], { v: { LATE: [87, 5, 0, 3, 8] } }, {}).length, 1);
});

test('the strikes on a card are ones that an exchange can list', () => {
  const says = S => offers(S).map(x => `${x.name} ${x.K} -${Math.round(100 * x.under)}%`.trim()).join(' | ');
  assert.equal(says(14.75), 'Closer 14 -5% | Safer 13 -12%'); assert.equal(says(100), 'Closer 95 -5% | Safer 90 -10%'); assert.equal(says(3.89), '3.5 -10%'); assert.equal(says(33), 'Closer 32 -3% | Middle 31 -6% | Safer 29 -12%'); assert.equal(says(452), 'Closer 440 -3% | Middle 420 -7% | Safer 400 -12%');
  assert.deepEqual(offers(0.38), []); assert.deepEqual(offers(2.99), []); assert.deepEqual(offers(NaN), []);
  for (let S = 3; S < 900; S += 0.37) for (const x of offers(S)) assert.ok(x.K > 0 && x.K < S && x.under < 0.35, `${S} ${x.K}`);
});
