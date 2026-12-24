import test from 'node:test'; import assert from 'node:assert/strict';
import { against, baskets, follow } from '../stock-trends/funds-past.js'; import { Quarter } from '../stock-trends/funds.js'; import { sell, SPANS } from '../stock-trends/puts-past.js'; import { LEVELS, put, strike } from '../stock-trends/puts.js';

// The same questions answered a second time and in another way: with money and shares in an account, by counting managers one after the other, and by adding up what every price at the end would bring.
const random = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const near = (a, b, say, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${say}: ${a} is not ${b}`);

/** An account of $1,000,000 that is moved into a new list on some days. What waits for its first price is money. */
function account(steps, P, n, cost, size) {
  let cash = 1e6, box = new Map(); const worth = () => cash + [...box.values()].reduce((s, h) => s + h.shares * h.price, 0), daily = [], bought = [];
  for (let day = steps[0].i; day < n; day++) {
    for (const [k, h] of box) if (P[k][day] && day >= h.from) h.price = P[k][day];
    const s = steps.findIndex(x => x.i === day); daily.push(worth() / 1e6); if (s < 0 || day === n - 1) continue; const next = Math.min(n - 1, steps[s + 1]?.i ?? n - 1), list = [];
    for (const [k, w] of steps[s].l) { if (list.length === size) break; let first = -1; for (let d = day; d < day + 10 && d < next; d++) if (P[k]?.[d]) { first = d; break; } if (first >= 0) list.push({ k, w, first }); }
    const all = worth(), parts = list.reduce((x, h) => x + h.w, 0), goal = new Map(list.map(h => [h.k, all * h.w / parts])); let traded = 0;
    for (const k of new Set([...box.keys(), ...goal.keys()])) { const h = box.get(k); traded += Math.abs((goal.get(k) || 0) - (h ? h.shares * h.price : 0)); }
    const left = all - traded * cost / 2; box = new Map(list.map(h => { const price = P[h.k][h.first]; return [h.k, { shares: left * h.w / parts / price, price, from: h.first }]; })); cash = list.length ? 0 : left; bought.push(list.map(h => h.k));
  }
  return { daily, bought };
}
/** As in the collector: a share is only there when it has a price in the first ten days. */
const prices = P => (k, i) => (P[k]?.slice(i, i + 10).some(Boolean) ? P[k] : null);
/** Shares that wander, with days without a price, some that begin late and some that stop. */
function market(seed, n = 130, m = 40) {
  const r = random(seed), P = {}; for (let k = 0; k < m; k++) { let p = 5 + r() * 200; const a = [], from = r() < 0.15 ? Math.floor(r() * n) : 0, to = r() < 0.2 ? Math.floor(r() * n) : n, holes = r() * 0.4; for (let d = 0; d < n; d++) { p *= Math.exp((r() - 0.5) * 0.12); a.push(d >= from && d < to && r() >= holes ? p : 0); } P['S' + k] = a; }
  const steps = []; for (let i = Math.floor(r() * 5); i < n - 12; i += 12 + Math.floor(r() * 25)) { const l = Object.keys(P).concat('GONE').map(k => [r(), k]).sort((a, b) => a[0] - b[0]).slice(0, 14).map(x => [x[1], r() < 0.5 ? 1 : 1 + Math.floor(r() * 9)]); steps.push({ i, l }); }
  return { P, steps, n };
}
test('following a list: an account with money and shares has the same worth on every single day', () => {
  for (let s = 1; s <= 60; s++) { const { P, steps, n } = market(s), size = 3 + (s % 8), cost = s % 3 ? 0.002 : 0.05, f = follow(steps, prices(P), n, { cost, size }), b = account(steps, P, n, cost, size); assert.deepEqual(f.bought, b.bought, `market ${s}`); assert.equal(f.value.length, b.daily.length); f.value.forEach((v, d) => near(v, b.daily[d], `market ${s}, day ${d}`)); }
});
test('following a list: when nothing on it can be bought, the shares of before are sold and the sale is paid for', () => {
  const P = { A: [10, 11, 12, 12, 12, 12], B: [0, 0, 0, 0, 0, 20] }, steps = [{ i: 0, l: [['A', 1]] }, { i: 2, l: [['GONE', 1]] }, { i: 4, l: [['A', 1]] }], f = follow(steps, prices(P), 6, { cost: 0.1, size: 5 }), b = account(steps, P, 6, 0.1, 5); f.value.forEach((v, d) => near(v, b.daily[d], `day ${d}`)); near(f.value.at(-1), 0.95 * 1.2 * 0.95 * 0.95, 'the end');
});
test('next to an index: the gaps and the years counted one by one', () => {
  const { P, steps, n } = market(7, 900), wide = steps.filter((_, i) => i % 3 === 0), f = follow(wide, prices(P), n, { size: 5 }), index = Array.from({ length: n }, (_, i) => 100 * 1.0004 ** i), s = against(f, index), gaps = []; wide.forEach((x, k) => { const to = wide[k + 1]?.i ?? n - 1; if (to - x.i > 40) gaps.push(f.value[to - f.from] / f.value[x.i - f.from] - index[to] / index[x.i]); });
  assert.equal(s.quarters, gaps.length); assert.equal(s.won, gaps.filter(g => g > 0).length); near(s.gap, gaps.reduce((a, b) => a + b, 0) / gaps.length, 'the average gap'); near((1 + s.marketYear) ** ((n - 1 - f.from) / 252), 1.0004 ** (n - 1 - f.from), 'the index over all the years');
});

test('what stock pickers own, bought and sold: counted by going from manager to manager', () => {
  const key = k => k.padStart(9, '0'), quarter = own => { const ids = Object.keys(own), q = new Quarter({ of: new Map(ids.map((m, i) => ['a' + m, i])), managers: ids.map(id => ({ id, name: 'Sample ' + id })) }); for (const m of ids) for (const [k, n] of Object.entries(own[m])) q.add({ ACCESSION_NUMBER: 'a' + m, NAMEOFISSUER: k.startsWith('F') ? 'SAMPLE INDEX FUND' : 'SAMPLE ' + k, TITLEOFCLASS: 'COM', CUSIP: k, VALUE: String(n * cost(k)), SSHPRNAMT: String(n), SSHPRNAMTTYPE: 'SH', PUTCALL: '' }); return q.done(); }, cost = k => 10 + (k.charCodeAt(1) || 0) + k.length * 3;
  for (let seed = 1; seed <= 25; seed++) {
    const r = random(seed), names = [...Array.from({ length: 70 }, (_, i) => 'S' + i), 'F1', 'F2'], hold = () => Object.fromEntries(names.filter(() => r() < 0.12 + 0.1 * (seed % 3)).map(k => [k, Math.ceil(r() * 1e6)])), A = {}, B = {};
    for (let m = 0; m < 30; m++) { if (r() < 0.9) A[m + 100] = hold(); if (r() < 0.9) B[m + 100] = A[m + 100] && r() < 0.8 ? Object.fromEntries(Object.entries({ ...A[m + 100], ...Object.fromEntries(Object.entries(hold()).slice(0, 4)) }).filter(() => r() < 0.85)) : hold(); }
    const known = o => new Set(Object.values(o).flatMap(x => Object.keys(x))), both = new Set([...known(A)].filter(k => known(B).has(k))), money = m => Object.entries(B[m]).reduce((s, [k, n]) => s + n * cost(k), 0), pickers = Object.keys(B).filter(m => { const n = Object.keys(B[m]).length; return n >= 5 && n <= 60 && money(m) >= 1e8; }), got = baskets(quarter(A), quarter(B), { size: 1000 }), score = {};
    for (const m of pickers) for (const k of names) { if (k.startsWith('F')) continue; const x = (score[key(k)] ||= { held: 0, moved: 0 }); if (B[m][k]) x.held++; if (A[m] && both.has(k)) x.moved += +(!!B[m][k] && !A[m][k]) - +(!B[m][k] && !!A[m][k]); }
    const want = f => Object.fromEntries(Object.entries(score).map(([k, x]) => [k, f(x)]).filter(x => x[1] >= 3).sort()), have = l => Object.fromEntries([...l].sort()); assert.equal(got.pickers, pickers.length, `quarter ${seed}`); assert.deepEqual(have(got.held), want(x => x.held)); assert.deepEqual(have(got.bought), want(x => x.moved)); assert.deepEqual(have(got.sold), want(x => -x.moved));
    const best = {}; for (const m of pickers) for (const [k] of Object.entries(B[m]).filter(x => !x[0].startsWith('F')).sort((a, b) => b[1] * cost(b[0]) - a[1] * cost(a[0])).slice(0, 5)) best[key(k)] = (best[key(k)] || 0) + 1; assert.deepEqual(have(got.best), Object.fromEntries(Object.entries(best).filter(x => x[1] >= 3).sort()));
  }
});

/** What a put is worth and how often it is used, by adding up 40,000 possible ends of the share instead of a formula. */
function ends({ S, K, vol, days, rate = 0.04 }) { const T = days / 365, sd = vol * Math.sqrt(T), n = 40000, h = 16 / n; let value = 0, under = 0; for (let i = 0; i < n; i++) { const z = -8 + (i + 0.5) * h, p = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * h, end = S * Math.exp((rate - vol * vol / 2) * T + sd * z); if (end < K) { value += p * (K - end); under += p; } } return { value: value * Math.exp(-rate * T), under }; }
test('a put: its price and its odds are what all possible ends of the share add up to', () => {
  for (const S of [3, 27, 140, 610]) for (const vol of [0.18, 0.45, 1.3]) for (const [, days] of SPANS) for (const risk of Object.keys(LEVELS)) {
    const K = strike({ S, vol, days, risk }); if (!(K > 0)) continue; const x = put({ S, K, vol, days }), y = ends({ S, K, vol, days }), say = `${S} ${vol} ${days} ${risk}`; near(x.model, y.value, say, 2e-4); near(x.odds, y.under, say, 2e-4); assert.ok(y.under <= LEVELS[risk][1] + 1e-3, `${say}: the risk is not above the one that was chosen`);
  }
});
test('a sold put: the money in the account at the end, worked out with 100 shares', () => {
  for (let seed = 1; seed <= 80; seed++) {
    const r = random(seed), vol = 0.2 + r() * 0.8, a = [20 + r() * 150]; for (let d = 1; d < 420; d++) a.push(a[d - 1] * Math.exp(vol / Math.sqrt(252) * Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r()))); const holes = a.map((x, d) => (d !== 300 && r() < 0.2 ? 0 : x)), split = seed % 4 === 0 ? 4 : 1, p = a[300] * split, span = SPANS[seed % 2], x = sell({ a: holes, i: 300, p }, 'mid', span); if (!x) continue;
    let sum = 0, days = 0, last = -1; for (let d = 48; d <= 300; d++) if (holes[d]) { if (last >= 0) { sum += Math.log(holes[d] / holes[last]) ** 2; days += d - last; } last = d; } const moved = Math.sqrt(sum / days * 252), K = strike({ S: p, vol: moved, days: span[1], risk: 'mid' }); assert.equal(x.K, K); let end = 300 + span[0]; while (!holes[end]) end--;
    const price = holes[end] * split, premium = 100 * 0.9 * ends({ S: p, K, vol: moved, days: span[1] }).value, account = 100 * K + premium - (price < K ? 100 * (K - price) : 0); near(x.r, account / (100 * K) - 1, `share ${seed}`, 2e-4); assert.equal(x.under, price < K);
  }
});
