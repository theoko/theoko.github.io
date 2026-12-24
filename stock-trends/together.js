// Do the shares of an account move together? From the weekly prices of a year in year.js. Pure functions, no DOM.
// The SEC prints a price only on some days, and not on the same ones for every share. Two moves are therefore set against each other by the days that they cover (the estimator of Hayashi and Yoshida). Taken week by week, two funds on the same index would seem to go their own ways.
import { symbolOf } from './market.js';
import { STEP } from './year.js';
/** Prices that two shares need in the time that they have in common. */
export const NEED = 20;
const sum = l => l.reduce((s, x) => s + x, 0), SPLIT = [2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 40, 50];

/** { p, split } with the prices of one share, the ones before a step that looks like a share split on the scale of those after it: a price of 40 or more that falls to a clean fraction. split: [[place, from, to], …], so that the page can say so. */
export function level(prices) {
  const p = [...prices], split = []; let last = -1;
  for (let i = 0; i < p.length; i++) { if (!(p[i] > 0)) { p[i] = 0; continue; } if (last >= 0 && prices[last] >= 40 && SPLIT.some(k => Math.abs(p[i] / prices[last] * k - 1) < 0.06)) { const by = p[i] / p[last]; split.push([i, prices[last], prices[i]]); for (let k = 0; k < i; k++) p[k] *= by; } last = i; }
  return { p, split };
}
/** The days on which a share has a price: [[trading day, logarithm of the price], …], counted from the first week. `back` is the string of daysBack() in year.js. */
export const points = (p, back) => p.flatMap((x, w) => (x > 0 && back[w] >= '0' ? [[w * STEP - +back[w], Math.log(x)]] : []));
const steps = l => l.slice(1).map((x, i) => [l[i][0], x[0], x[1] - l[i][1]]);
/** How alike two shares moved, from −1 to 1, and over how many moves of the one with fewer. Null when they have too few prices in common, or when one of them never moved. */
export function alike(a, b) {
  const lo = Math.max(a[0]?.[0] ?? 0, b[0]?.[0] ?? 0), hi = Math.min(a.at(-1)?.[0] ?? 0, b.at(-1)?.[0] ?? 0), within = l => steps(l.filter(x => x[0] >= lo && x[0] <= hi)), x = within(a), y = within(b), n = Math.min(x.length, y.length); if (n < NEED) return null;
  let both = 0, k = 0; for (const [from, to, r] of x) { while (k < y.length && y[k][1] <= from) k++; for (let j = k; j < y.length && y[j][0] < to; j++) both += r * y[j][2]; }
  const square = l => sum(l.map(s => s[2] ** 2)), v = Math.sqrt(square(x) * square(y)); return v > 0 ? { r: Math.max(-1, Math.min(1, both / v)), n } : null;
}
/** The size of a usual week: the root of the mean square of the moves, for five trading days. */
export const size = a => { const l = steps(a); return l.length < NEED ? null : Math.sqrt(sum(l.map(x => x[2] ** 2)) / (a.at(-1)[0] - a[0][0]) * STEP) || null; };

const path = (f, s) => (f && Object.hasOwn(f.v, s) && f.b?.[s] ? (({ p, split }) => ({ p: points(p, f.b[s]), split }))(level(f.v[s])) : null);
/** The same for two tickers and their files of prices. */
export function likeness(a, fileA, b, fileB) { const x = path(fileA, symbolOf(a)), y = path(fileB, symbolOf(b)); return x && y ? alike(x.p, y.p) : null; }

/**
 * `list` holds { t, w } with the worth of each share, below zero for a short one. `file` gives the file of prices for a ticker. `market` is what stands for the market.
 * Gives { from, to, shares, out, pairs, week, bets, beta, market, split } or null when fewer than two shares have enough prices.
 * week: the size of a usual week of all of them together, as a part of what they are worth. bets: how many shares that have nothing to do with each other would move like these.
 * Each share: { t, w, week, share, rest, beta, without }. share is its part in the moves of the whole and the parts add up to one. rest says how alike it moved with everything else in the account, and without is the usual week of the account with cash in its place.
 */
export function together(list, file, market = 'SPY') {
  const kept = new Map(), price = t => { const f = file(t), s = symbolOf(t); if (!kept.has(s)) kept.set(s, path(f, s)); return kept.get(s); }, by = new Map(); for (const x of list) if (x.w) by.set(symbolOf(x.t), { t: x.t, w: (by.get(symbolOf(x.t))?.w || 0) + x.w });
  const all = [...by.values()].filter(x => x.w).map(x => ({ ...x, y: price(x.t) })).map(x => ({ ...x, week: x.y && size(x.y.p) })), l = all.filter(x => x.week), out = all.filter(x => !x.week).map(x => x.t); if (l.length < 2) return null;
  const gross = sum(l.map(x => Math.abs(x.w))), n = l.length, r = l.map(() => Array(n).fill(1)), pairs = []; for (let i = 0; i < n; i++) for (let k = i + 1; k < n; k++) { const a = alike(l[i].y.p, l[k].y.p); r[i][k] = r[k][i] = a?.r ?? 0; if (a) pairs.push({ a: l[i].t, b: l[k].t, r: a.r, n: a.n }); }
  const v = l.map(x => x.w / gross * x.week), row = v.map((a, i) => a * sum(v.map((b, k) => b * r[i][k]))), total = sum(row); if (!(total > 1e-12)) return null;
  const m = price(market), wide = m && size(m.p), beta = l.map(x => { const a = wide && alike(x.y.p, m.p); return a ? a.r * x.week / wide : null; }), b = wide && beta.every(x => x != null) ? sum(l.map((x, i) => x.w / gross * beta[i])) : null, f = file(l[0].t);
  return {
    from: f.weeks[0], to: f.weeks.at(-1), out, pairs: pairs.sort((x, y) => y.r - x.r), week: Math.sqrt(total), bets: sum(v.map(Math.abs)) ** 2 / total, beta: b, market: b == null ? null : Math.min(1, (b * wide) ** 2 / total), split: l.flatMap(x => x.y.split.map(([i, from, to]) => ({ t: x.t, day: f.weeks[i], from, to }))),
    shares: l.map((x, i) => { const others = total - 2 * row[i] + v[i] ** 2; return { t: x.t, w: x.w / gross, week: x.week, share: row[i] / total, rest: others > 1e-12 ? Math.max(-1, Math.min(1, (row[i] - v[i] ** 2) / Math.abs(v[i]) / Math.sqrt(others))) : null, beta: beta[i], without: Math.sqrt(Math.max(0, others)) }; }).sort((a, z) => z.share - a.share),
  };
}
/** In words how alike two shares moved. */
export const degree = x => (r => (r >= 0.7 ? 'almost always together' : r >= 0.5 ? 'mostly together' : r >= 0.3 ? 'often together' : r > -0.2 ? 'each on its own' : 'rather against each other'))(Math.round(x * 10) / 10);
