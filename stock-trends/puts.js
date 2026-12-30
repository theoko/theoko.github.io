// Puts to sell under what insiders paid. The odds come from how much each share moved over the last year. Pure functions: the collector, the page and the tests share them.
import { misprints, unsplit } from './backtest.js';
import { price, cdf } from './options.js';
import { PARTS, gauge } from './gauge.js';
import { leaps } from './results.js';
import { daysBack, weekly, weeks } from './year.js';

/** Yearly movement of a share from closing prices with holes: every step counts for the days it spans. Null when the prices are too few to tell. */
export function movement(a, least = 120) {
  let last = -1, sum = 0, days = 0, n = 0, lo = Infinity, hi = 0; for (let i = 0; i < a.length; i++) { const p = a[i]; if (!(p > 0)) continue; if (last >= 0) { sum += Math.log(p / a[last]) ** 2; days += i - last; } last = i; n++; if (p < lo) lo = p; if (p > hi) hi = p; }
  return n >= 40 && days >= least ? { vol: Math.sqrt(sum / days * 252), last, price: a[last], lo, hi, n } : null;
}
/** Reads the SEC price files of the last year for every symbol, not only for those that insiders bought. */
export class Moves {
  /** fell: as in Prices of backtest.js. */
  constructor(fell = new Set()) { this.fell = fell; this.dates = new Set(); this.by = new Map(); }
  add(text) { for (const line of text.split('\n')) { const f = line.split('|'); if (f.length < 6 || !/^\d{8}$/.test(f[0])) continue; this.dates.add(f[0]); const p = +f[5], t = f[2].replace(/[^A-Z]/g, ''); if (!(p > 0) || !t) continue; let m = this.by.get(t); if (!m) this.by.set(t, m = new Map()); let x = m.get(f[1]); if (!x) m.set(f[1], x = new Map()); x.set(f[0], p); } }
  /** { days: [first, last], v: { TICKER: [yearly movement in %, last price, days since the last price, low, high] }, top: { TICKER: highest price } for the shares that are too cheap or too rarely priced for v, g: { TICKER: [fear and greed, its four parts in the order of PARTS, last price, % under or over the average, % under the high] }, leaps: the largest steps of each share, see leaps() in results.js, year: a price for every week and the splits that were taken out, see year.js }. A price belongs to the trading day before its settlement date. */
  done({ min = 2 } = {}) {
    const s = [...this.dates].sort(), at = new Map(s.map((d, i) => [d, i - 1])), iso = d => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`, v = {}, top = {}, g = {}, far = {}, year = {}, splits = {}, back = {}, r = x => +x.toPrecision(5), pc = x => Math.round(x * 1000) / 10;
    for (const [t, m] of [...this.by].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))) { const rows = oneShare([...m.values()].map(x => [...x].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))), at), a = new Float64Array(Math.max(0, s.length - 1)); for (const [d, p] of rows) if (at.get(d) >= 0) a[at.get(d)] = p; misprints(a); const cut = []; unsplit(a, (i, k) => cut.push([iso(s[i]), k]), i => [...m.keys()].some(id => this.fell.has(`${id} ${iso(s[i])}`))); const x = movement(a); if (x && x.price >= min && x.vol > 0.02 && x.vol < 4) v[t] = [Math.round(x.vol * 100), r(x.price), a.length - 1 - x.last, r(x.lo), r(x.hi)], (l => { if (l) far[t] = l; })(leaps(a)), year[t] = weekly(a), cut.length && (splits[t] = cut), back[t] = daysBack(a), (q => { if (q) g[t] = [q.score, ...Object.keys(PARTS).map(k => (q[k] == null ? null : Math.round(q[k]))), r(q.price), pc(q.off), pc(q.below)]; })(gauge(a)); else { const p = a.filter(x => x > 0); if (p.length >= 5) top[t] = r(Math.max(...p)); } }
    return { days: [iso(s[0]), iso(s.at(-2) || s[0])], v, top, g, leaps: { gaps: true, dates: s.slice(0, -1).map(iso), v: far }, year: { weeks: weeks(Math.max(0, s.length - 1)).map(i => iso(s[i])), v: year, b: back, splits } };
  }
}
/** The newest share under a symbol. When a company changes its number at the SEC, an older one that stops just before, at about the same price, is the same share. */
function oneShare(l, at) { l.sort((a, b) => (a.at(-1)[0] < b.at(-1)[0] ? 1 : -1)); let rows = l[0]; for (const o of l.slice(1)) { const [d, p] = o.at(-1), gap = at.get(rows[0][0]) - at.get(d), r = p / rows[0][1]; if (gap > 0 && gap <= 15 && r > 0.8 && r < 1.25) rows = [...o, ...rows]; } return rows; }

/** Risk is the chance that the share ends under the strike. The last number is that chance on the normal curve. */
export const LEVELS = { low: ['Lower, about 1 in 10', 0.1, -1.2816], mid: ['Middle, about 1 in 5', 0.2, -0.8416], high: ['Higher, about 1 in 3', 1 / 3, -0.4307] };
/** The strike with the chosen risk, rounded down to the steps of an exchange, so the real risk is the same or a little lower. */
export function strike({ S, vol, days, risk, rate = 0.04 }) { const T = days / 365, sd = vol * Math.sqrt(T), x = S * Math.exp(LEVELS[risk][2] * sd - (sd * sd) / 2 + rate * T), step = S >= 200 ? 5 : S >= 25 ? 1 : 0.5; return Math.floor(Math.min(x, S * 0.995) / step + 1e-9) * step; }
/** Exchanges list options only on shares that cost $3 or more (Nasdaq ISE, options 4, section 3). */
export const FLOOR = 3;
/** Up to three strikes under a price, in the steps that exchanges use, for a card: [{ K, name, tone, under }]. None for a share under $3, which has no options as a rule, and fewer when the steps are too wide for three. */
export function offers(S) {
  if (!(S >= FLOOR)) return []; const step = S < 5 ? 0.5 : S < 50 ? 1 : S < 200 ? 5 : 10, l = [...new Set([0.98, 0.95, 0.9].map(k => Math.floor(S * k / step + 1e-9) * step))], names = l.length === 3 ? [['Closer', 'warn'], ['Middle', ''], ['Safer', 'good']] : l.length === 2 ? [['Closer', 'warn'], ['Safer', 'good']] : [['', '']];
  return l.map((K, i) => ({ K, name: names[i][0], tone: names[i][1], under: 1 - K / S }));
}
/** One put sold for cash. S: price today, K: strike, vol: yearly movement as a fraction, days: until it ends, bid: what a broker shows, if known. */
export function put({ S, K, vol, days, bid = null, rate = 0.04 }) {
  const T = days / 365, sd = vol * Math.sqrt(T), model = price({ type: 'put', S, K, T, iv: vol, r: rate }), get = bid ?? model, odds = cdf((Math.log(K / S) + (sd * sd) / 2 - rate * T) / sd);
  return { K, model, get, odds, week: get / K / (days / 7), cash: K * 100, even: K - get, under: 1 - K / S, implied: bid > 0 ? implied({ S, K, T, bid, rate }) : null };
}
/** The movement that a price on the market expects, by halving. Null when no movement explains the price. */
export function implied({ S, K, T, bid, rate = 0.04 }) { const f = iv => price({ type: 'put', S, K, T, iv, r: rate }); let lo = 0.01, hi = 5; if (bid <= f(lo) || bid >= f(hi)) return null; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; f(m) < bid ? lo = m : hi = m; } return (lo + hi) / 2; }
/** One row for each company that insiders bought and whose movement is known. A price far from the last one the SEC printed means another share or a split, so that company is left out. */
export function finder(groups, moves, { days = 30, risk = 'mid' } = {}) {
  const out = []; for (const g of groups) { const m = g.t && moves.v[g.t.replace(/[.-]/g, '')]; if (!(m?.[0] > 0 && m[0] < 400) || !(g.p >= FLOOR) || !(m[1] >= FLOOR)) continue; const far = Math.abs(Math.log(g.p / m[1])); if (far > Math.max(0.7, 2.5 * m[0] / 100)) continue; const vol = m[0] / 100, K = strike({ S: g.p, vol, days, risk }); if (!(K > 0)) continue; const x = put({ S: g.p, K, vol, days }); if (x.model < 0.05) continue; out.push({ g, m, ...x }); }
  return out.sort((a, b) => b.g.who.length - a.g.who.length || b.g.v - a.g.v);
}
