import test from 'node:test'; import assert from 'node:assert/strict';
import { SPANS, held, past, sell, sum } from '../stock-trends/puts-past.js';
// Made-up prices: a random walk with a known yearly movement, the same on every run.
const walk = (n, vol, seed, S = 50) => { let x = seed; const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648), a = [S]; for (let i = 1; i < n; i++) { const z = Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd()); a.push(a[i - 1] * Math.exp(vol / Math.sqrt(252) * z)); } return a; };
const days = Array.from({ length: 1000 }, (_, i) => new Date(Date.UTC(2022, 0, 3) + i * 1.45 * 864e5).toISOString().slice(0, 10)), flat = new Float64Array(1000).fill(100);
test('sold puts: the premium is kept when the share stays above the strike, and the loss counts below it', () => {
  const a = walk(400, 0.4, 7), up = [...a]; for (let k = 301; k < 400; k++) up[k] = up[300] * 1.1; const down = [...a]; for (let k = 301; k < 400; k++) down[k] = down[300] * 0.5;
  const w = sell({ a: up, i: 300, p: up[300] }, 'mid', SPANS[0]), l = sell({ a: down, i: 300, p: down[300] }, 'mid', SPANS[0]);
  assert.ok(!w.under && Math.abs(w.r - w.get) < 1e-12 && w.r > 0 && w.K < up[300]); assert.ok(l.under); assert.ok(Math.abs(l.r - (l.get - (l.K - l.end) / l.K)) < 1e-12 && l.r < -0.3); assert.ok(Math.abs(l.end - down[300] / 2) < 1e-9);
  assert.ok(sell({ a: up, i: 300, p: up[300] }, 'low', SPANS[0]).K < w.K, 'less risk is a lower strike'); assert.ok(sell({ a: up, i: 300, p: up[300] }, 'mid', SPANS[0], { off: 0 }).get > w.get);
});
test('sold puts: only the prices before the purchase decide the strike', () => {
  const a = walk(400, 0.4, 7), b = [...a]; for (let k = 301; k < 400; k++) b[k] = a[k] * (1 + (k % 5) / 10); assert.equal(sell({ a, i: 300, p: a[300] }, 'mid', SPANS[1]).K, sell({ a: b, i: 300, p: a[300] }, 'mid', SPANS[1]).K);
  const s = a.map((x, k) => x / 4); assert.equal(sell({ a: s, i: 300, p: a[300] }, 'mid', SPANS[0]).K, sell({ a, i: 300, p: a[300] }, 'mid', SPANS[0]).K, 'after a split the strike is still the one of that day');
});
test('sold puts: too few prices, a cheap share, a flat one or a put that has not ended gives nothing', () => {
  const a = walk(400, 0.4, 7), no = (e, span = SPANS[0]) => assert.equal(sell(e, 'mid', span), null); no({ a, i: 60, p: a[60] }); no({ a, i: 300, p: 1.5 }); no({ a, i: 390, p: a[390] }); no({ a: a.map(() => 50), i: 300, p: 50 }); no({ a: a.map((x, k) => (k > 300 ? 0 : x)), i: 300, p: a[300] });
  assert.ok(sell({ a: a.map((x, k) => (k > 310 ? 0 : x)), i: 300, p: a[300] }, 'mid', SPANS[0]), 'a share that stops trading ends at its last price');
});
test('sold puts: on shares that move as before, the odds hold and the premium pays for the losses', () => {
  const list = []; for (let n = 0; n < 700; n++) { const i = 260 + n, a = walk(1000, 0.45, 1000 + n * 77); if (i < 930) list.push({ t: 'T' + n, d: days[i], i, a, p: a[i] }); }
  const l = list.map(e => ({ ...e, x: sell(e, 'mid', SPANS[0], { off: 0 }) })).filter(e => e.x), s = sum(l, 21, flat); assert.ok(l.length > 600); assert.ok(Math.abs(s.under - s.odds) < 0.05, `${s.under} against ${s.odds}`); assert.ok(Math.abs(s.mean) < 0.01, String(s.mean)); assert.equal(held(s), 'held'); assert.equal(s.market, 0); assert.ok(s.loss < 0 && s.won > 0.7);
  const all = past(list, days, flat); assert.deepEqual(Object.keys(all.spans), ['21-low', '21-mid', '21-high', '63-low', '63-mid', '63-high']); const m = all.spans['21-mid']; assert.ok(m.all.mean < s.mean, 'the page gets a tenth less than the formula'); assert.equal(m.years.reduce((n, y) => n + y.n, 0), m.all.n); assert.ok(m.worst[0][5] <= m.worst[1][5]); assert.ok(m.all.under > all.spans['21-low'].all.under);
});
test('sold puts: the verdict on the odds needs a range', () => {
  assert.equal(held(null), 'wait'); assert.equal(held({ odds: 0.2, underRange: null }), 'wait'); assert.equal(held({ odds: 0.2, underRange: [0.22, 0.3] }), 'worse'); assert.equal(held({ odds: 0.2, underRange: [0.1, 0.18] }), 'better'); assert.equal(held({ odds: 0.2, underRange: [0.15, 0.25] }), 'held');
});
