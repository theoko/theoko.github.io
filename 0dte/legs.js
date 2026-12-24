// Option structures priced with the bids and asks of this moment: what comes in, what can be lost, and how likely each is by the options' own prices. Pure functions, so tests can import them.
import { analyse, payoff, price } from '../stock-trends/options.js';
const YEAR = 31536e6;
/** What Deribit takes from a customer without a discount, read on 24 December 2026: 0.03% of the coin's price for each option, at most 12.5% of the option's own price. In an order with bought and sold legs only the dearer direction pays. */
export const FEE = { share: 0.0003, cap: 0.125, url: 'https://support.deribit.com/hc/en-us/articles/25944746248989', read: '24 December 2026' };
/** at: where the first leg may stand. 'below' and 'above' the price, 'near' it, or 'out' on both sides. */
export const KINDS = [
  { id: 'put-credit', name: 'Sell a put spread', sells: true, wants: 'The price stays above the sold put.', at: 'below', legs: (k, i, w) => [['put', -1, k[i]], ['put', 1, k[i - w]]] },
  { id: 'call-credit', name: 'Sell a call spread', sells: true, wants: 'The price stays below the sold call.', at: 'above', legs: (k, i, w) => [['call', -1, k[i]], ['call', 1, k[i + w]]] },
  { id: 'condor', name: 'Sell both, an iron condor', sells: true, wants: 'The price stays between the two sold options.', at: 'out', legs: (k, i, w, j) => [['put', -1, k[i]], ['put', 1, k[i - w]], ['call', -1, k[j]], ['call', 1, k[j + w]]] },
  { id: 'fly', name: 'Sell an iron butterfly', sells: true, wants: 'The price ends close to the sold strike.', at: 'near', legs: (k, i, w) => [['put', -1, k[i]], ['put', 1, k[i - w]], ['call', -1, k[i]], ['call', 1, k[i + w]]] },
  { id: 'call-debit', name: 'Buy a call spread', wants: 'The price rises past the bought call.', at: 'near', legs: (k, i, w) => [['call', 1, k[i]], ['call', -1, k[i + w]]] },
  { id: 'put-debit', name: 'Buy a put spread', wants: 'The price falls past the bought put.', at: 'near', legs: (k, i, w) => [['put', 1, k[i]], ['put', -1, k[i - w]]] },
  { id: 'call', name: 'Buy a call', wants: 'The price rises.', at: 'near', single: true, legs: (k, i) => [['call', 1, k[i]]] },
  { id: 'put', name: 'Buy a put', wants: 'The price falls.', at: 'near', single: true, legs: (k, i) => [['put', 1, k[i]]] },
  { id: 'straddle', name: 'Buy a straddle', wants: 'The price goes far, to either side.', at: 'near', single: true, legs: (k, i) => [['put', 1, k[i]], ['call', 1, k[i]]] },
  { id: 'strangle', name: 'Buy a strangle', wants: 'The price goes very far, to either side.', at: 'out', single: true, legs: (k, i, w, j) => [['put', 1, k[i]], ['call', 1, k[j]]] },
];
/** The options of one expiry: the forward price they are quoted on, the time left in years, the strikes in order and a quote for each. */
export function ladder(rows, expiry, now) {
  const own = rows.filter(r => r.expiry === expiry); if (!own.length) return null; const put = new Map(), call = new Map(); for (const r of own) (r.type === 'put' ? put : call).set(r.K, r);
  const F = own.reduce((s, r) => s + r.F, 0) / own.length, strikes = [...new Set(own.map(r => r.K))].sort((a, b) => a - b), L = { expiry, F, T: Math.max(0, expiry - now) / YEAR, strikes, put, call };
  L.smile = strikes.map(K => [K, (K < F ? put.get(K)?.iv || call.get(K)?.iv : call.get(K)?.iv || put.get(K)?.iv)]).filter(x => x[1] > 0); L.sigma = L.smile.length ? volAt(L, F) * Math.sqrt(L.T) : null; return L;
}
/** The volatility of a strike, on a straight line between its neighbours. */
export function volAt({ smile }, K) { if (K <= smile[0][0]) return smile[0][1]; for (let i = 1; i < smile.length; i++) { const [a, u] = smile[i - 1], [b, v] = smile[i]; if (K <= b) return u + (v - u) * (K - a) / (b - a); } return smile.at(-1)[1]; }
/** The chance that the price ends below x, read from the options: how fast the price of a put grows with its strike. Measured over a strike to each side, so that one odd quote does not decide it, but never over more than a third of the expected move. */
export function below(L, x) {
  if (x <= 0) return 0; if (x === Infinity) return 1; const i = Math.max(1, L.strikes.findIndex(k => k >= x)), d = Math.min(L.strikes[i] - L.strikes[i - 1] || Infinity, 0.35 * L.sigma * L.F), put = K => price({ type: 'put', S: L.F, K, T: L.T, iv: volAt(L, K) }); return Math.min(1, Math.max(0, (put(x + d) - put(x - d)) / (2 * d)));
}
export function fees(legs, F, f = FEE) { if (f.flat != null) return legs.length * f.flat; const by = { 1: 0, '-1': 0 }; for (const l of legs) by[l.side] += Math.min(f.share * F, f.cap * l.premium); return by[1] && by[-1] ? Math.max(by[1], by[-1]) : by[1] + by[-1]; }
/** One structure for one coin. Sold legs get the bid and bought legs pay the ask. Null when a leg has no quote. */
export function priced(L, plan, f = FEE) {
  const legs = []; for (const [type, side, K] of plan) { const q = L[type].get(K), premium = side > 0 ? q?.ask : q?.bid; if (!(premium > 0)) return null; legs.push({ type, side, K, premium, qty: 1, mark: q.mark }); }
  const fee = fees(legs, L.F, f), net = legs.reduce((s, l) => s - l.side * l.premium, 0), gap = legs.reduce((s, l) => s + l.side * (l.premium - l.mark), 0), real = legs.map((l, i) => (i ? l : { ...l, premium: l.premium + l.side * fee })), a = analyse(real, { S: L.F, T: L.T, iv: 0.5, size: 1 });
  const at = S => payoff(real, S), cuts = [0, ...a.breakevens, Infinity]; let chance = 0; for (let i = 1; i < cuts.length; i++) { const lo = cuts[i - 1], hi = cuts[i]; if (at(hi === Infinity ? (lo || L.F) * 2 : (lo + hi) / 2) > 0) chance += below(L, hi) - below(L, lo); }
  return { legs, net, fee, gap, cost: gap + fee, max: a.max, min: a.min, breakevens: a.breakevens, chance, at };
}
/** Every place where the structure can stand, from the price outwards, with `width` strikes between the legs. dropped: without a quote. eaten: the fees and the bid-ask leave nothing to win. */
export function offers(L, kind, width = 1, { most = 14, fee = FEE } = {}) {
  const k = L.strikes, up = k.findIndex(x => x >= L.F), hi = up < 0 ? k.length : up, spots = [], ok = i => i >= 0 && i < k.length;
  if (kind.at === 'below') for (let i = (k[hi] === L.F ? hi : hi - 1); i >= 0; i--) spots.push([i]);
  else if (kind.at === 'above') for (let i = hi; i < k.length; i++) spots.push([i]);
  else if (kind.at === 'out') for (let i = hi - 1, j = k[hi] === L.F ? hi + 1 : hi; i >= 0 && j < k.length; i--, j++) spots.push([i, j]);
  else spots.push(...k.map((x, i) => [i]).sort((a, b) => Math.abs(k[a[0]] - L.F) - Math.abs(k[b[0]] - L.F)).slice(0, 9).sort((a, b) => a[0] - b[0]));
  const rows = []; let dropped = 0, eaten = 0; for (const [i, j] of spots) {
    const plan = kind.legs(k, i, width, j); if (plan.some(l => l[2] === undefined) || !ok(i)) continue; const p = priced(L, plan, fee); if (!p) { dropped++; continue; } if (!(p.max > 0)) { eaten++; continue; }
    if (rows.length < most) rows.push({ ...p, away: kind.at === 'out' ? [k[i] / L.F - 1, k[j] / L.F - 1] : [k[i] / L.F - 1] });
  }
  return { rows, dropped, eaten };
}
/** The result at the end for prices from three expected moves below to three above, in even steps. The step next to a strike moves onto it, so that the corners are where they belong. */
export function curve(L, p, steps = 60) { const w = 3 * L.sigma, lo = L.F * Math.exp(-w), hi = L.F * Math.exp(w), xs = Array.from({ length: steps + 1 }, (_, i) => lo + (hi - lo) * i / steps); for (const l of p.legs) if (l.K > lo && l.K < hi) xs[Math.round((l.K - lo) / (hi - lo) * steps)] = l.K; return [...new Set(xs)].sort((a, b) => a - b).map(x => ({ x, v: p.at(x) })); }
/** The row to open first: about four chances in five for what is sold, and the one nearest to the price for what is bought. */
export function first(rows, kind) { if (!rows.length) return null; const miss = kind.at === 'near' ? r => Math.abs(r.away[0]) : r => Math.abs(r.chance - (kind.sells ? 0.8 : 0.3)); return rows.reduce((a, b) => (miss(b) < miss(a) ? b : a)); }
/** Quotes for a market that has none here, such as an index: the formula with one volatility for every strike, and a bid and an ask `half` away from it. `hours` are hours of trading. An index moves mostly while it trades, so its volatility is shared out over 252 days of 6.5 hours and not over the nights. */
export const TRADING = 252 * 6.5;
export function made({ F, vol, hours, step, half = 0 }, now) {
  const T = hours / TRADING, expiry = now + T * YEAR, reach = Math.min(60, Math.max(8, Math.ceil(4 * vol * Math.sqrt(T) * F / step))), mid = Math.round(F / step), rows = [];
  for (let i = mid - reach; i <= mid + reach; i++) { const K = +(i * step).toFixed(6); if (K > 0) for (const type of ['put', 'call']) { const mark = price({ type, S: F, K, T, iv: vol }), bid = mark - half; rows.push({ expiry, K, type, iv: vol, F, mark, bid: bid > 0 ? bid : null, ask: mark + half }); } } return rows;
}
