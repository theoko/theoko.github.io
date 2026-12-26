// Fear and greed for one company at a time, from its closing prices: 0 is panic, 100 is euphoria. And what came of buying at each level.
// The original scored about ninety companies this way. Pure functions: the collector, the page and the tests share them.
import { HOLDS, stats } from './backtest.js';
import { symbolOf } from './market.js';

/** The four price parts of the original with their weights. It added what funds and insiders do, which the page Agreement counts by itself. */
export const PARTS = {
  trend: [22, 'Trend', 'the price next to its average of the last 125 trading days'],
  range: [16, 'Year range', 'where the price stands between the lowest and the highest of the last year'],
  rsi: [13, 'Two weeks', 'how much of the movement of about two weeks went up (RSI)'],
  calm: [12, 'Calm', 'how quiet the last month was next to the other months of the year'],
};
export const BANDS = [['Extreme fear', 0], ['Fear', 25], ['Neutral', 45], ['Greed', 55], ['Extreme greed', 75]];
export const bandOf = score => BANDS.findLastIndex(b => score >= b[1]);
const YEAR = 252, LEAST = 84, clip = x => Math.max(0, Math.min(100, x));

/**
 * The gauge on day i. a: closing prices with the splits taken out, 0 where none is known, and that is every second day for most shares.
 * With a price for every day it is the number of the original. Over a hole of d days a share moves about as far as the root of d days, so a step over a hole counts for that much, and for nothing more.
 * Null when fewer than a third of the days of the last year have a price, or none of the last six, because then the parts mean nothing. least: a lower bar, for an estimate.
 */
export function gauge(a, i = a.length - 1, least = LEAST) {
  const from = i - YEAR + 1; if (from < 0) return null; const at = []; for (let k = from; k <= i; k++) if (a[k] > 0) at.push(k); const first = at[0], last = at.at(-1); if (at.length < least || i - last > 5) return null;
  const now = a[last], known = at.map(k => a[k]), hi = Math.max(...known), lo = Math.min(...known), steps = at.slice(1).map((k, j) => ({ k, d: k - at[j], x: a[k] - a[at[j]], r: a[k] / a[at[j]] - 1 }));
  let sum = 0, n = 0, j = at.length - 1; for (let k = i; k > i - 125 && k >= first; k--) { while (at[j] > k) j--; const l = at[j], r = at[j + 1]; sum += r === undefined ? a[l] : a[l] + (a[r] - a[l]) * (k - l) / (r - l); n++; } const mean = sum / n;
  let up = 0, down = 0, begun = false; for (const { d, x } of steps) { const gross = Math.abs(x) / Math.sqrt(d), net = x / d, g = (gross + net) / 2, l = (gross - net) / 2; for (let k = 0; k < d; k++) { if (begun) { up += (g - up) / 14; down += (l - down) / 14; } else { up = g; down = l; begun = true; } } }
  const wild = []; let lead = 0; for (let k = first + 20; k <= last; k++) { while (steps[lead].k <= k - 20) lead++; const w = []; for (let q = lead; q < steps.length && steps[q].k <= k; q++) w.push(steps[q]); if (w.length < 5) { if (k === last) wild.length = 0; continue; } const days = w.reduce((s, z) => s + z.d, 0), m = w.reduce((s, z) => s + z.r, 0) / days; wild.push(Math.sqrt(w.reduce((s, z) => s + (z.r - m * z.d) ** 2 / z.d, 0) / (w.length - 1))); }
  const x = { trend: clip(50 + (now / mean - 1) * 250), range: hi > lo ? (now - lo) / (hi - lo) * 100 : 50, rsi: up + down ? 100 * up / (up + down) : 50, calm: wild.length < 20 ? null : 100 - 100 * wild.filter(w => w < wild.at(-1)).length / wild.length };
  // As in the original, a part that is missing leaves its weight to the others.
  const have = Object.keys(PARTS).filter(k => x[k] != null), whole = have.reduce((s, k) => s + PARTS[k][0], 0); return { ...x, score: Math.round(have.reduce((s, k) => s + PARTS[k][0] * x[k], 0) / whole), price: now, off: now / mean - 1, below: now / hi - 1, back: i - last };
}

/** Companies that known funds or many stock pickers owned, by the reports of one quarter. pick: one quarter of data/funds/past.json. Returns number → [known funds that have it among their ten largest, stock pickers that own it or null]. */
export function owned(pick) {
  const m = new Map(), at = k => m.get(k) || m.set(k, [0, null]).get(k); for (const l of Object.values(pick.copy || {})) for (const [k] of l) at(k)[0]++; for (const [k, n] of pick.held || []) at(k)[1] = n; for (const b of ['best', 'giants']) for (const [k] of pick[b] || []) at(k); return m;
}
/**
 * What came next, at each level. Once a month every company that funds owned by the reports of that time gets its number, and is bought on the close of the day after.
 * picks: the quarters of data/funds/past.json, each with the day its reports were due. priceOf(number): closing prices. index: a price for every day.
 */
export function readings(picks, priceOf, days) {
  const l = Object.values(picks).map(p => ({ by: p.by, keys: [...owned(p).keys()] })).sort((a, b) => (a.by < b.by ? -1 : a.by > b.by ? 1 : 0)), out = [], kept = new Map(), get = k => { if (!kept.has(k)) kept.set(k, priceOf(k)); return kept.get(k); };
  for (let i = 1; i + 1 < days.length; i++) {
    if (days[i].slice(0, 7) === days[i - 1].slice(0, 7)) continue; const p = l.findLast(x => x.by < days[i]); if (!p) continue;
    for (const k of p.keys) { const a = get(k), g = a && gauge(a, i); if (!g) continue; let b = i + 1; while (b < i + 6 && !a[b]) b++; if (!a[b]) continue;
      out.push({ k, d: days[i], i: b, score: g.score, r: HOLDS.map(h => { if (b + h >= days.length) return null; let e = b + h; while (e > b && !a[e]) e--; return a[e] / a[b] - 1; }) }); }
  }
  return out;
}
const r4 = v => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : Array.isArray(v) ? v.map(r4) : v);
/** One group of readings: what it earned, against all the companies of the same months and against the index. */
function group(l, all, h, index) {
  const s = l.length ? stats(l, h, index, { cost: 0 }) : null; if (!s) return null; const mean = new Map(); for (const e of all) if (e.r[h] != null) { const m = mean.get(e.d) || mean.set(e.d, [0, 0]).get(e.d); m[0] += e.r[h]; m[1]++; }
  const v = stats(l.filter(e => e.r[h] != null).map(e => ({ ...e, r: e.r.map((x, j) => (j === h ? x - mean.get(e.d)[0] / mean.get(e.d)[1] : null)) })), h, new Float64Array(index.length).fill(1), { cost: 0 });
  return { n: s.n, mean: r4(s.mean), all: r4(s.mean - v.mean), over: r4(v.mean), range: r4(v.range), won: r4(v.won), market: r4(s.market), overMarket: r4(s.over), rangeMarket: r4(s.range) };
}
/** Everything the page shows about the past. The groups fear and greed hold both bands of their side. */
export function past(list, days, index) {
  const spans = {}, side = { fear: e => e.score < BANDS[2][1], greed: e => e.score >= BANDS[3][1] }; HOLDS.forEach((hold, h) => { if (hold > 126) return; spans[hold] = { bands: BANDS.map((_, b) => group(list.filter(e => bandOf(e.score) === b), list, h, index)), ...Object.fromEntries(Object.entries(side).map(([k, f]) => [k, group(list.filter(f), list, h, index)])) }; });
  const h = HOLDS.indexOf(63), years = [...new Set(list.filter(e => e.r[h] != null).map(e => e.d.slice(0, 4)))].map(y => { const all = list.filter(e => e.d.startsWith(y)), a = group(all.filter(side.fear), all, h, index), b = group(all.filter(side.greed), all, h, index); return { y, n: a?.n || 0, fear: a?.mean ?? null, greed: b?.mean ?? null, all: r4(stats(all, h, index, { cost: 0 }).mean) }; });
  return { from: list[0]?.d, to: list.at(-1)?.d, n: list.length, companies: new Set(list.map(e => e.k)).size, months: new Set(list.map(e => e.d)).size, spans, years };
}
/** One company of data/backtest/gauge.json as an object, or null when it has no number. */
export function rowOf(d, ticker) { const t = symbolOf(ticker), v = Object.hasOwn(d.v, t) && d.v[t]; if (!v) return null; const own = Object.hasOwn(d.good, t) ? d.good[t] : null; return { key: t, t: own?.[0] || ticker, c: own?.[1] || '', score: v[0], parts: v.slice(1, 5), price: v[5], off: v[6] / 100, below: v[7] / 100, funds: own?.[2] || 0, pickers: own?.[3] || null, good: Boolean(own) }; }
/** What the numbers allow one to say about a group. */
export const verdict = s => (!s?.range ? 'early' : s.range[0] > 0 ? 'better' : s.range[1] < 0 ? 'worse' : 'same');
