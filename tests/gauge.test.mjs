import test from 'node:test'; import assert from 'node:assert/strict';
import { BANDS, bandOf, gauge, owned, past, readings, verdict } from '../stock-trends/gauge.js'; import { Moves } from '../stock-trends/puts.js'; import { symbolOf } from '../stock-trends/market.js';
// Made-up prices.
const days = (n, from = '2024-01-01') => { const l = []; for (let t = Date.parse(from); l.length < n; t += 864e5) { const d = new Date(t); if (d.getUTCDay() % 6) l.push(d.toISOString().slice(0, 10)); } return l; }, wave = (n, step, amp = 0) => Array.from({ length: n }, (_, i) => 100 * (1 + step) ** i * (1 + amp * Math.sin(i)));
test('gauge: a share that rises every day is greedy, one that falls every day is fearful', () => {
  const up = gauge(wave(260, 0.003, 0.001)), down = gauge(wave(260, -0.003, 0.001)); assert.ok(up.score >= 80, String(up.score)); assert.ok(down.score <= 25, String(down.score)); assert.ok(up.trend > 90 && up.range > 98 && up.rsi > 80); assert.ok(down.trend < 10 && down.range < 2 && down.rsi < 20); assert.ok(down.below < -0.5); assert.ok(Math.abs(up.below) < 0.01);
  const flat = gauge(wave(260, 0)); assert.equal(flat.range, 50); assert.equal(flat.rsi, 50); assert.equal(flat.trend, 50);
});
test('gauge: a wild month lowers it, and the numbers fit the ones the original gives', () => {
  const a = wave(260, 0, 0.002); for (let i = 240; i < 260; i++) a[i] = 100 * (1 + 0.04 * (i % 2 ? 1 : -1)); assert.ok(gauge(a).calm < 1); assert.ok(gauge(wave(260, 0, 0.002)).calm > 20);
});
test('gauge: with a price for every day it is the number of the original, worked out here step by step', () => {
  let s = 7; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648), a = [50]; while (a.length < 252) a.push(a.at(-1) * (1 + 0.04 * (rnd() - 0.48))); const g = gauge(a), mean = l => l.reduce((x, y) => x + y, 0) / l.length, now = a.at(-1), near = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, `${x} ${y}`);
  near(g.trend, Math.max(0, Math.min(100, 50 + (now / mean(a.slice(-125)) - 1) * 250))); near(g.range, 100 * (now - Math.min(...a)) / (Math.max(...a) - Math.min(...a))); const d = a.slice(1).map((x, i) => x - a[i]); let up = Math.max(0, d[0]), down = Math.max(0, -d[0]); for (const x of d.slice(1)) { up = up * 13 / 14 + Math.max(0, x) / 14; down = down * 13 / 14 + Math.max(0, -x) / 14; } near(g.rsi, 100 - 100 / (1 + up / down));
  const r = a.slice(1).map((x, i) => x / a[i] - 1), sd = l => Math.sqrt(l.reduce((t, x) => t + (x - mean(l)) ** 2, 0) / 19), w = r.slice(19).map((_, i) => sd(r.slice(i, i + 20))); near(g.calm, 100 - 100 * w.filter(x => x < w.at(-1)).length / w.length); assert.equal(g.score, Math.round((22 * g.trend + 16 * g.range + 13 * g.rsi + 12 * g.calm) / 63));
});
test('gauge: with a price on every second day it stays close and does not lean to one side', () => {
  let s = 11, lean = 0, n = 0; const off = []; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); for (let t = 0; t < 200; t++) { const a = [50]; while (a.length < 252) a.push(a.at(-1) * (1 + 0.05 * (rnd() - 0.5) + 0.001 * Math.sin(t))); const g = gauge(a), h = gauge(a.map(x => (rnd() < 0.5 ? 0 : x))); if (!h) continue; n++; lean += h.score - g.score; off.push(Math.abs(h.score - g.score)); } off.sort((x, y) => x - y); assert.ok(n > 180); assert.ok(Math.abs(lean / n) < 1.2, String(lean / n)); assert.ok(off[n >> 1] <= 4, String(off[n >> 1])); assert.ok(off.filter(x => x > 10).length / n < 0.15);
});
test('gauge: too few prices or an old last one give no number, and what comes later changes nothing', () => {
  const a = wave(300, 0.001, 0.002); assert.equal(gauge(a.map((x, i) => (i % 4 ? 0 : x))), null, 'a price every fourth day'); assert.ok(gauge(a.map((x, i) => (i % 2 ? x : 0)))); const d = a.map((x, i) => (i > 290 ? 0 : x)); assert.equal(gauge(d), null); assert.equal(gauge(d.slice(0, 295)).back, 4); assert.equal(gauge(wave(200, 0)), null, 'less than a year'); assert.equal(gauge(a, 280).score, gauge(a.slice(0, 281)).score);
});
test('a preferred share does not get the price of another company with the same letters', () => { assert.deepEqual(['T-PC', 'TPC', 'BRK-B', 'BRK.B', 'NE-WT', 'NEWT', 'f'].map(symbolOf), ['TPRC', 'TPC', 'BRKB', 'BRKB', 'NEWS', 'NEWT', 'F']); });
test('gauge: every number has one band', () => { assert.deepEqual([0, 24, 25, 44, 45, 54, 55, 74, 75, 100].map(x => BANDS[bandOf(x)][0]), ['Extreme fear', 'Extreme fear', 'Fear', 'Fear', 'Neutral', 'Neutral', 'Greed', 'Greed', 'Extreme greed', 'Extreme greed']); });
const pick = (by, keys) => ({ by, copy: { A: keys.slice(0, 2).map(k => [k, 0.5]), B: [[keys[0], 1]] }, held: [[keys[1], 700]], best: [[keys[2], 9]], giants: [[keys[2], 50]] });
test('gauge: the companies of a quarter are those that funds own or the most money is in', () => { assert.deepEqual([...owned(pick('2024-02-14', ['x', 'y', 'z']))], [['x', [2, null]], ['y', [1, 700]], ['z', [0, null]]]); });
test('gauge: a company is read from the day after its owners had to report, and bought a day later', () => {
  const D = days(520), P = { x: wave(520, 0.001, 0.002), y: wave(520, -0.001, 0.002), z: wave(520, 0, 0.002), late: wave(520, 0.002, 0.002) }, l = readings({ a: pick('2024-02-14', ['x', 'y', 'z']), b: pick('2025-06-16', ['x', 'late', 'z']) }, k => P[k], D);
  assert.ok(l.every(e => D[e.i - 1] === e.d && (e.d.slice(0, 7) !== D[e.i - 2].slice(0, 7)))); assert.equal(l.filter(e => e.k === 'late')[0].d, '2025-07-01'); assert.ok(!l.some(e => e.k === 'y' && e.d > '2025-06-30')); const e = l.find(q => q.k === 'x'); assert.equal(e.r[0], P.x[e.i + 21] / P.x[e.i] - 1); assert.equal(l.at(-1).r[3], null, 'not over yet');
  P.y.fill(0, 400); const gone = readings({ a: pick('2024-02-14', ['x', 'y', 'z']) }, k => P[k], D).filter(q => q.k === 'y'); assert.equal(gone.at(-1).r[0], P.y[399] / P.y[gone.at(-1).i] - 1, 'what stops trading counts with its last price');
});
test('gauge: groups are held against all the companies of the same months', () => {
  const D = days(900, '2022-01-03'), keys = Array.from({ length: 12 }, (_, i) => 'k' + i), P = Object.fromEntries(keys.map((k, i) => [k, wave(900, i < 6 ? 0.001 : -0.001, 0.002)])), l = readings({ a: { by: '2022-02-14', copy: { A: keys.map(k => [k, 1]) } } }, k => P[k], D), r = past(l, D, wave(900, 0)), s = r.spans[63]; assert.equal(r.companies, 12); assert.equal(verdict(s.greed), 'better'); assert.equal(verdict(s.fear), 'worse'); assert.ok(Math.abs(s.greed.over + s.fear.over) < 0.01); assert.ok(Math.abs(s.greed.mean - (1.001 ** 63 - 1)) < 0.004); assert.equal(s.greed.won, 1); assert.deepEqual(Object.keys(r.spans), ['21', '63', '126']); assert.ok(r.years.length >= 2 && r.years.every(y => y.greed > y.fear)); assert.equal(verdict(null), 'early');
});
test('gauge: the price files give a number for every share with a year of prices', () => {
  const D = days(262), m = new Moves(), P = wave(262, 0.002, 0.002); m.add(D.map((d, i) => `${d.replace(/-/g, '')}|111111111|ABC|100|ABC INC|${P[i].toFixed(2)}`).join('\n')); m.add(D.slice(200).map((d, i) => `${d.replace(/-/g, '')}|222222222|NEW|100|NEW INC|${P[i].toFixed(2)}`).join('\n')); const r = m.done(); assert.deepEqual(Object.keys(r.g), ['ABC']); assert.equal(r.g.ABC.length, 8); assert.ok(r.g.ABC[0] > 75); assert.equal(r.g.ABC[5], r.v.ABC[1]);
});
