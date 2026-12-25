import test from 'node:test';
import assert from 'node:assert/strict';
import { NEED, alike, degree, level, likeness, points, size, together } from '../stock-trends/together.js';
import { daysBack, files, weekly, weeks } from '../stock-trends/year.js';
import { oneOrMany, togetherBox } from '../stock-trends/together-box.js';

const near = (a, b, d, say) => assert.ok(Math.abs(a - b) <= d, `${say || ''} ${a} is not ${b} ± ${d}`), DAYS = 260, W = weeks(DAYS).map(i => `d${i}`);
/** Made-up chance that is the same in every run. */
const chance = seed => { let q = seed; const u = () => ((q = (q * 16807) % 2147483647) / 2147483647); return { u, g: () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()) }; };
/** Prices of every day from daily moves, printed only on the days that `on` says. */
const path = (moves, start = 100, on = () => true) => { let x = Math.log(start); return moves.map((m, i) => { x += m; return on(i) ? Math.exp(x) : 0; }); };
const file = all => Object.values(files(W, Object.fromEntries(Object.entries(all).map(([t, a]) => [t, weekly(a)])), {}, '', Object.fromEntries(Object.entries(all).map(([t, a]) => [t, daysBack(a)])))).reduce((o, f) => ({ ...f, v: { ...o.v, ...f.v }, b: { ...o.b, ...f.b } }), {});
const read = a => points(weekly(a), daysBack(a));

test('two shares with the same moves are alike, also when their prices are printed on other days', () => {
  const c = chance(11), m = Array.from({ length: DAYS }, () => 0.015 * c.g()), a = path(m), b = path(m, 30); near(alike(read(a), read(b)).r, 1, 1e-3); near(alike(read(a), read(path(m.map(x => -x)))).r, -1, 1e-3); // the files keep four digits of a price
  // The second is printed on the third day of the week only. Week by week they would no longer look the same, by the days they still do on average.
  const found = [], naive = []; for (let s = 1; s <= 60; s++) { const c = chance(s * 7919), m = Array.from({ length: DAYS }, () => 0.015 * c.g()), a = weekly(path(m)), late = path(m, 30, i => i % 5 === 1), b = weekly(late); found.push(alike(read(path(m)), read(late)).r); let ab = 0, aa = 0, bb = 0; for (let i = 1; i < a.length; i++) { const x = Math.log(a[i] / a[i - 1]), y = Math.log(b[i] / b[i - 1]); ab += x * y; aa += x * x; bb += y * y; } naive.push(ab / Math.sqrt(aa * bb)); }
  const mean = l => l.reduce((s, x) => s + x, 0) / l.length; assert.ok(mean(found) > 0.9, `${mean(found)}`); assert.ok(mean(naive) < 0.55, `${mean(naive)}`);
});

test('a known likeness is found on average, and the swing of a week is that of five days', () => {
  for (const rho of [0.6, 0, -0.4]) { const r = [], w = []; for (let s = 1; s <= 80; s++) { const c = chance(s * 104729), a = [], b = []; for (let i = 0; i < DAYS; i++) { const m = c.g(); a.push(0.015 * m); b.push(0.02 * (rho * m + Math.sqrt(1 - rho * rho) * c.g())); } const A = read(path(a, 50, () => c.u() < 0.7)), B = read(path(b, 50, () => c.u() < 0.5)); r.push(alike(A, B).r); w.push(size(A)); } const mean = l => l.reduce((x, y) => x + y, 0) / l.length; near(mean(r), rho, 0.06, 'likeness'); near(mean(w), 0.015 * Math.sqrt(5), 0.0015, 'swing'); }
});

test('too few prices, a share that never moved, and an unknown one give nothing', () => {
  const few = path(Array(DAYS).fill(0.01), 100, i => i > DAYS - 5 * NEED), still = path(Array(DAYS).fill(0)), c = chance(5), a = path(Array.from({ length: DAYS }, () => 0.01 * c.g())); assert.equal(alike(read(few), read(a)), null); assert.equal(alike(read(still), read(a)), null); assert.equal(size(read(few)), null); assert.equal(size([]), null); assert.equal(alike([], read(a)), null);
  const f = file({ AAA: a, BBB: few }); assert.equal(together([{ t: 'AAA', w: 1 }, { t: 'BBB', w: 1 }, { t: 'constructor', w: 1 }], () => f), null); assert.equal(likeness('AAA', f, 'NONE', f), null); assert.equal(likeness('AAA', null, 'AAA', f), null);
  // Files from before the days were kept.
  const { b, ...old } = f; assert.ok(b.AAA); assert.equal(together([{ t: 'AAA', w: 1 }, { t: 'BBB', w: 1 }], () => old), null);
});

test('an account: the parts of the moves add up to one, and shares that go their own ways count as many', () => {
  const c = chance(77), one = Array.from({ length: DAYS }, () => 0.02 * c.g()), other = Array.from({ length: DAYS }, () => 0.02 * c.g()), all = { AAA: path(one), AAB: path(one, 40), CCC: path(other), SPY: path(one.map((x, i) => (x + other[i]) / 2), 500) }, f = file(all), of = list => together(list.map(([t, w]) => ({ t, w })), () => f);
  const same = of([['AAA', 500], ['AAB', 500]]); near(same.bets, 1, 1e-3); near(same.week, same.shares[0].week, 1e-4); near(same.shares[0].share, 0.5, 1e-3); near(same.shares[0].rest, 1, 1e-3); near(same.shares[0].without, same.week / 2, 1e-4);
  const two = of([['AAA', 500], ['CCC', 500]]), v = two.shares.map(x => x.w * x.week), r = two.pairs[0].r; near(two.week, Math.sqrt(v[0] ** 2 + v[1] ** 2 + 2 * v[0] * v[1] * r), 1e-12); near(two.bets, 2, 0.45); near(two.shares.reduce((s, x) => s + x.share, 0), 1, 1e-12); assert.ok(two.market > 0.8 && two.beta > 0.8, `${two.market} ${two.beta}`);
  // Three times the money of one share, twice in the list, and a short one that takes the swing away.
  const three = of([['AAA', 500], ['CCC', 500], ['AAA', 1000]]); assert.equal(three.shares.length, 2); near(three.shares.find(x => x.t === 'AAA').w, 0.75, 1e-12); assert.equal(three.shares[0].t, 'AAA'); assert.ok((of([['AAA', 500], ['AAB', -500]])?.week ?? 0) < 1e-3, 'nothing is left that moves'); const hedge = of([['AAA', 500], ['AAB', -300]]); near(hedge.week, 0.25 * hedge.shares[0].week, 1e-3); assert.ok(hedge.shares.find(x => x.t === 'AAB').share < 0);
  assert.deepEqual(of([['AAA', 1], ['CCC', 1], ['ZZZ', 1]]).out, ['ZZZ']); assert.deepEqual([same.from, same.to], [W[0], W.at(-1)]);
});

test('a price that falls to a clean fraction in one week is a split, and the page can say so', () => {
  const cutUp = level([100, 102, 0, 34, 35]); assert.deepEqual(cutUp.split, [[3, 102, 34]]); assert.deepEqual(cutUp.p.map(x => +x.toFixed(6)), [33.333333, 34, 0, 34, 35]); assert.deepEqual(level([100, 71, 70]).split, []); assert.deepEqual(level([10, 5, 5]).split, [], 'a cheap share that halves has fallen'); assert.deepEqual(level([50, 100]).split, []);
  const c = chance(9), m = Array.from({ length: DAYS }, () => 0.01 * c.g()), whole = path(m), cut = whole.map((p, i) => (i < 122 ? p : p / 4)), f = file({ AAA: cut, BBB: whole }), a = together([{ t: 'AAA', w: 1 }, { t: 'BBB', w: 1 }], () => f); assert.equal(a.split.length, 1); assert.equal(a.split[0].t, 'AAA'); assert.ok(a.pairs[0].r > 0.95); assert.ok(a.week < 0.035);
});

test('the words follow the number that is shown', () => {
  assert.equal(degree(0.29), degree(0.3)); assert.equal(degree(0.96), 'almost always together'); assert.equal(degree(0.04), 'each on its own'); assert.equal(degree(-0.3), 'rather against each other'); assert.equal(degree(-0.1), 'each on its own');
});

test('the panel says first whether the shares are one bet or many', () => {
  const says = (n, bets) => oneOrMany(`Your ${n} shares`, n, bets).slice(`Your ${n} shares `.length); assert.equal(says(10, 1.1), 'are almost a single bet.'); assert.equal(says(2, 1.5), 'are between one and two bets.'); assert.equal(says(10, 1.8), 'are about 2 separate bets.'); assert.equal(says(10, 4.3), 'are about 4 separate bets.'); assert.equal(says(3, 2.8), 'are 3 separate bets.'); assert.equal(says(2, 2.4), 'are 2 separate bets.'); assert.equal(says(2, 16), 'partly cancel each other out.');
});

test('the panel counts funds without a number at the SEC, and gives a reason for every share that it leaves out', async t => {
  class El { constructor(s) { Object.assign(this, { s, nodeType: 1, l: [] }); } append(x) { this.l.push(x); } replaceChildren() { this.l = []; } setAttribute() {} addEventListener() {} get textContent() { return this.s ?? this.l.map(x => x.textContent).join(''); } }
  const had = [globalThis.document, globalThis.fetch]; t.after(() => { [globalThis.document, globalThis.fetch] = had; }); globalThis.document = { createElement: () => new El(), createElementNS: () => new El(), createTextNode: s => new El(s) };
  const c = chance(21), some = () => path(Array.from({ length: DAYS }, () => 0.02 * c.g())), all = file({ AAA: some(), VOO: some(), SPY: some() }); globalThis.fetch = async u => { if (/X.json$/.test(u)) throw new Error('no answer'); return { ok: true, json: async () => all }; };
  const of = async l => (await togetherBox(l.map(([t, w, page = true]) => ({ t, w, page, k: t === 'VOO' ? null : 7 })), 'USD'))?.textContent, says = await of([['AAA', 600], ['VOO', 400], ['XXX', 100], ['AAB', 100], ['HERE', 100, false], ['NONE', null]]);
  assert.match(says, /^Do your shares move together\?The weekly prices of XXX did not load.*2 of your 6 shares are .*VOO.*none: AAB and HERE\. Left out for want of a price or a rate to USD: NONE\./); assert.match(await of([['XXX', 1], ['XXY', 1]]), /prices of XXX and XXY did not load/); assert.equal(await of([['AAA', 1]]), undefined);
  const { b, ...old } = all; assert.ok(b.AAA); globalThis.fetch = async () => ({ ok: true, json: async () => old }); assert.equal(await of([['BBB', 1], ['CCC', 1]]), undefined, 'files from before the days were kept');
});
