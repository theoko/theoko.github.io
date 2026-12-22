// What came of selling a put on every company that insiders bought. The premium is calculated from how much the share had moved by then, because nobody gives away old option quotes. Pure functions: the collector, the page and the tests share them.
import { stats } from './backtest.js';
import { LEVELS, movement, put, strike } from './puts.js';

/** Trading days until the put ends, and the same time on the calendar. */
export const SPANS = [[21, 30], [63, 91]], RISKS = Object.keys(LEVELS), OFF = 0.1, YEAR = 252;
/** One put per purchase. a: closing prices with the splits taken out, i: the day it is sold, p: the price that was printed that day. Null when the share is too cheap or was priced too rarely to know how much it moves, as on the Puts page. */
export function sell({ a, i, p }, risk, [hold, days], { off = OFF } = {}) {
  if (!(p >= 2) || i + hold >= a.length) return null; const m = movement(a.slice(Math.max(0, i - YEAR), i + 1)); if (!m || !(m.vol > 0.02 && m.vol < 4)) return null;
  const K = strike({ S: p, vol: m.vol, days, risk }); if (!(K > 0)) return null; const x = put({ S: p, K, vol: m.vol, days }); if (x.model < 0.05) return null;
  let k = i + hold; while (k > i && !a[k]) k--; if (k === i) return null; const end = p * a[k] / a[i], get = x.model * (1 - off);
  return { K, vol: m.vol, odds: x.odds, get: get / K, end, under: end < K, r: (get - Math.max(0, K - end)) / K, share: a[k] / a[i] - 1 };
}
const avg = (l, f) => l.reduce((t, x) => t + f(x), 0) / l.length, flat = n => new Float64Array(n).fill(1);
/** The same purchases three ways: the put, the share itself and an index, with the ranges that chance leaves open. index: a price for every day. */
export function sum(l, hold, index) {
  if (!l.length) return null; const h = [21, 63, 126, 252].indexOf(hold), as = f => l.map(e => ({ d: e.d, i: e.i, r: [0, 1, 2, 3].map(j => (j === h ? f(e.x) : null)) })), one = flat(index.length);
  const own = stats(as(x => x.r), h, one, { cost: 0 }), against = stats(as(x => x.r), h, index, { cost: 0 }), hit = stats(as(x => +x.under), h, one, { cost: 0 }), bad = l.filter(e => e.x.under);
  return { n: l.length, odds: avg(l, e => e.x.odds), under: hit.mean, underRange: hit.range, get: avg(l, e => e.x.get), mean: own.mean, range: own.range, market: against.market, over: against.over, overRange: against.range, share: avg(l, e => e.x.share), loss: bad.length ? avg(bad, e => e.x.r) : null, won: l.filter(e => e.x.r > 0).length / l.length };
}
const r4 = v => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : Array.isArray(v) ? v.map(r4) : v), small = s => s && Object.fromEntries(Object.entries(s).map(([k, v]) => [k, r4(v)]));
/** Everything the page shows. list: purchases with their prices, days: the trading days, index: a price for each of them. */
export function past(list, days, index) {
  const out = { off: OFF, spans: {}, count: list.length };
  for (const span of SPANS) for (const risk of RISKS) {
    const l = list.map(e => ({ ...e, x: sell(e, risk, span) })).filter(e => e.x), years = [...new Set(l.map(e => e.d.slice(0, 4)))].sort(), key = `${span[0]}-${risk}`, side = [...l].sort((a, b) => a.x.r - b.x.r);
    out.spans[key] = l.length ? { all: small(sum(l, span[0], index)), ten: small(sum(l.filter(e => e.p >= 10), span[0], index)), years: years.map(y => ({ y, ...small(sum(l.filter(e => e.d.startsWith(y)), span[0], index)) })), worst: side.slice(0, 5).map(e => [e.t, e.d, r4(e.p), e.x.K, r4(e.x.end), r4(e.x.r)]), from: days[l.reduce((m, e) => Math.min(m, e.i), Infinity)] } : null;
  }
  return out;
}
/** Did the odds hold? Compares what the formula promised with what happened. */
export function held(s) { return !s?.underRange ? 'wait' : s.underRange[0] > s.odds ? 'worse' : s.underRange[1] < s.odds ? 'better' : 'held'; }
