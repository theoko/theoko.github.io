// The numbers behind Brief and Cycle, and the rules that read them. No DOM and no network here, so tests can import it.
import { outside } from './deals.js'; import { chosen } from './sales.js'; import { timely } from './late.js';
export const mean = l => l.reduce((s, x) => s + x, 0) / l.length;
/** Wilder's relative strength index over the last n closes. */
export function rsi(v, n = 14) {
  if (v.length <= n) return null; let up = 0, down = 0;
  for (let i = 1; i <= n; i++) { const d = v[i] - v[i - 1]; d > 0 ? up += d : down -= d; } up /= n; down /= n;
  for (let i = n + 1; i < v.length; i++) { const d = v[i] - v[i - 1]; up = (up * (n - 1) + Math.max(d, 0)) / n; down = (down * (n - 1) + Math.max(-d, 0)) / n; }
  return down === 0 ? (up === 0 ? 50 : 100) : 100 - 100 / (1 + up / down);
}
/** Distance of the last value from its own average over n values, as a fraction. */
export const fromAverage = (v, n = 200) => (v.length < n ? null : v.at(-1) / mean(v.slice(-n)) - 1);
/** Sahm rule: the three month average of unemployment against its lowest three month average of the year before. Oldest month first. */
export function sahm(u) {
  if (u.length < 15) return null; const a = u.map((_, i) => (i < 2 ? null : mean(u.slice(i - 2, i + 1)))), last = a.at(-1); return last - Math.min(...a.slice(-13, -1));
}
/** Where the last value stands among all of them, 0 to 1. */
export const standing = v => (v.length < 8 ? null : v.filter(x => x < v.at(-1)).length / (v.length - 1));

const step = (v, bad, good) => (v == null ? null : good > bad ? (v >= good ? 1 : v <= bad ? -1 : 0) : v <= good ? 1 : v >= bad ? -1 : 0), p1 = x => (x * 100).toFixed(1) + '%', signed = x => (x > 0 ? '+' : '') + p1(x);
/** Eight readings, each with one fixed rule: 1 supports stocks, -1 warns, 0 neither. A source that failed gives no reading and no vote. */
export function agents(c) {
  return [
    ['Mood', c.mood == null ? null : c.mood < 25 ? 1 : c.mood >= 75 ? -1 : 0, c.mood != null && `Fear & Greed at ${Math.floor(c.mood)}`, 'Extreme fear, under 25, counts for. Extreme greed, 75 or higher, counts against.'],
    ['Trend', step(c.trend, -0.01, 0.01), c.trend != null && `S&P 500 ${signed(c.trend)} from its 200-day average`, 'More than 1% above the average counts for, more than 1% below counts against.'],
    ['Volatility', step(c.vix, 25, 18), c.vix != null && `VIX at ${c.vix.toFixed(1)}`, '18 or lower counts for, 25 or higher counts against.'],
    ['Credit', step(c.credit, 45, 55), c.credit != null && `Junk bond demand at ${Math.round(c.credit)} of 100`, '55 or higher counts for, 45 or lower counts against.'],
    ['Yield curve', step(c.curve, 0, 0.25), c.curve != null && `10-year minus 2-year at ${c.curve > 0 ? '+' : ''}${c.curve.toFixed(2)} points`, 'Above a quarter point counts for, zero or below counts against.'],
    ['Jobs', step(c.sahm, 0.5, 0.2), c.sahm != null && `Sahm rule at ${c.sahm.toFixed(2)}`, '0.2 or lower counts for, 0.5 or higher counts against.'],
    ['Insiders', step(c.insiders, 0.15, 0.35), c.insiders != null && `${Math.round(c.insiders * 100)}% of the insider trades here are purchases`, '35% or more counts for, 15% or less counts against.'],
    ['Futures funds', c.funds == null ? null : c.funds <= 0.2 ? 1 : c.funds >= 0.8 ? -1 : 0, c.funds != null && `Hedge funds hold more S&P 500 futures than in ${Math.round(c.funds * 100)}% of the weeks of the year`, 'Among the lowest fifth of the year counts for, among the highest fifth counts against.'],
  ].map(([name, vote, text, rule]) => ({ name, vote: text ? vote : null, text: text || 'No answer from the source', rule }));
}
export function verdict(list) {
  const v = list.filter(a => a.vote != null), sum = v.reduce((s, a) => s + a.vote, 0), avg = v.length ? sum / v.length : 0, way = v.length < 4 ? null : avg >= 0.5 ? 'bullish' : avg >= 0.2 ? 'leanUp' : avg > -0.2 ? 'neutral' : avg > -0.5 ? 'leanDown' : 'bearish';
  return { way, of: v.length, up: v.filter(a => a.vote > 0).length, down: v.filter(a => a.vote < 0).length };
}

/** The same shares at the same price on both sides of one filing. */
export const mirrored = (n, p, m, q) => Math.abs(n - m) <= n * 1e-3 && Math.abs(p - q) <= p * 0.01;
/** Takes out purchases that mirror a sale in the same filing, and those sales. Such shares usually move between holdings of one family or fund, so they say nothing about what an insider would pay on the market. */
export function transfers(rows) {
  const out = new Set(), moved = []; for (const r of rows) if (r.b) { const s = rows.find(x => !x.b && x.u === r.u && !out.has(x) && mirrored(r.s, r.p, x.s, x.p)); if (s) { out.add(r).add(s); moved.push(r); } }
  return { rows: out.size ? rows.filter(r => !out.has(r)) : rows, moved };
}
/** A ticker as the price files of the SEC write it: letters only, and T-PC as TPRC. Without that the preferred share C of AT&T would get the price of Tutor Perini, TPC. */
export const symbolOf = t => (t || '').toUpperCase().replace(/-P([A-Z])$/, 'PR$1').replace(/-WT$/, 'WS').replace(/[^A-Z]/g, '');
/** A price no buyer of the listed share could have paid: over ten times its highest price of the last year, or $10,000 where that is unknown. Only one listed share costs more. */
export const impossible = (r, highs = {}) => Boolean(r.t) && (highs[symbolOf(r.t)] ? r.p > 10 * highs[symbolOf(r.t)] : r.p >= 10000 && !/^BRK/i.test(r.t));
/** The highest prices to check filings against, only for the shares that need it. When two filings agree on a price above it, the share has a new scale, as after a reverse split, and the old price says nothing. */
export function limits(rows, high) {
  const out = {}, by = new Map(); for (const r of rows) { const t = symbolOf(r.t), top = high(t); if (top && impossible(r, { [t]: top })) by.set(t, [...(by.get(t) || []), r]); }
  for (const [t, l] of by) if (!l.some(a => l.some(b => a.u !== b.u && a.p <= b.p && b.p < 2 * a.p))) out[t] = high(t); return out;
}
/**
 * The trades of some days as they should count. Left out: prices that cannot be right, a trade that several holders of the same shares report each in a
 * filing of its own, transfers, and purchases that were not made on the market (`away`, see deals.js). Such reports agree in the holding that is left as well. Two people who bought their first shares, or sold their last, agree in
 * that by chance, so there it takes two large owners. `highs` holds the highest price of the last year by ticker.
 */
export function counted(rows, highs) {
  const odd = rows.filter(r => impossible(r, highs)), first = new Map(), twice = [], left = rows.filter(r => { if (impossible(r, highs)) return false; if ((!r.a || r.a === r.s) && !/10% owner/i.test(r.r)) return true; const k = [r.k || r.c, r.d, r.b, r.s, r.p, r.a].join('|'), u = first.get(k); if (u && u !== r.u) { twice.push(r); return false; } first.set(k, r.u); return true; });
  const { rows: all, moved } = transfers(left), away = all.filter(r => outside(r)); return { rows: away.length ? all.filter(r => !outside(r)) : all, moved, away, twice, odd };
}

/** Purchases of one company put together: who bought, for how much, at what average price. */
export function buysByCompany(rows, min = 0) {
  const by = new Map(); for (const r of rows) { if (!r.b) continue; const k = r.k || r.c, g = by.get(k) || { k, t: r.t, c: r.c, v: 0, s: 0, last: '', who: new Map(), rows: [] }; g.v += r.v; g.s += r.s; g.last = r.f > g.last ? r.f : g.last; const w = g.who.get(r.o) || { o: r.o, r: r.r, v: 0 }; w.v += r.v; g.who.set(r.o, w); g.rows.push(r); by.set(k, g); }
  return [...by.values()].filter(g => g.v >= min).map(g => ({ ...g, p: g.v / g.s, who: [...g.who.values()].sort((a, b) => b.v - a.v) })).sort((a, b) => b.who.length - a.who.length || b.v - a.v);
}
/** How insiders and House members lean on each company: the share of people who bought, 0 to 100. A sale that nobody chose on that day counts for nothing, see sales.js, and neither does a trade that a House member reported after more than 90 days, see late.js. */
export function leaning(insiders, congress, min = 3) {
  const by = new Map(), g = (t, c) => { let x = by.get(t); if (!x) by.set(t, x = { t, c: c || '', buy: new Set(), sell: new Set(), hb: new Set(), hs: new Set() }); x.c ||= c || ''; return x; };
  for (const r of insiders) if (r.t && (r.b || chosen(r))) g(r.t, r.c)[r.b ? 'buy' : 'sell'].add(r.o); for (const r of congress) if (r.ticker && timely(r)) g(r.ticker, r.asset)[r.side === 'Buy' ? 'hb' : 'hs'].add(r.name);
  return [...by.values()].map(x => { const up = x.buy.size + x.hb.size, down = x.sell.size + x.hs.size; return { t: x.t, c: x.c, insidersUp: x.buy.size, insidersDown: x.sell.size, houseUp: x.hb.size, houseDown: x.hs.size, n: up + down, score: 100 * up / (up + down) }; }).filter(x => x.n >= min).sort((a, b) => b.n - a.n || b.score - a.score);
}

/** A holding against its entry: a share position, or a cash-secured put that was sold. */
export function holding(p) {
  const now = p.now ?? null; if (p.type === 'put') { const intrinsic = now == null ? null : Math.max(0, p.strike - now), kept = p.premium / p.strike; return { cost: p.strike, ret: intrinsic == null ? null : (p.premium - intrinsic) / p.strike, kept, basis: p.strike - p.premium }; }
  return { cost: p.price, ret: now == null ? null : now / p.price - 1 };
}
/** Return of an equal-weight position, over the holdings that have a price. */
export function together(items) { const r = items.map(p => holding(p).ret).filter(x => x != null); return r.length ? { ret: mean(r), known: r.length, of: items.length } : { ret: null, known: 0, of: items.length }; }
/** Return of the index between two days, from [day, value] pairs in order. The first day uses the last close on or before it. */
export function indexReturn(series, from) { if (!series?.length || series[0][0] > from) return null; let a = null; for (const [d, v] of series) if (d <= from) a = v; else break; return a ? series.at(-1)[1] / a - 1 : null; }
