// Fear and greed for one company at a time, from its closing prices: 0 is panic, 100 is euphoria. And what came of buying at each level.
// The original scored about ninety companies this way. Pure functions: the collector, the page and the tests share them.
import { HOLDS, stats } from './backtest.js';

/** The four price parts of the original with their weights. It added what funds and insiders do, which the page Agreement counts by itself. */
export const PARTS = {
  trend: [22, 'Trend', 'the price next to its average of the last 125 trading days'],
  range: [16, 'Year range', 'where the price stands between the lowest and the highest of the last year'],
  rsi: [13, 'Two weeks', 'how much of the movement of about two weeks went up (RSI)'],
  calm: [12, 'Calm', 'how quiet the last month was next to the other months of the year'],
};
export const BANDS = [['Extreme fear', 0], ['Fear', 25], ['Neutral', 45], ['Greed', 55], ['Extreme greed', 75]];
export const bandOf = score => BANDS.findLastIndex(b => score >= b[1]);
const YEAR = 252, clip = x => Math.max(0, Math.min(100, x)), avg = l => l.reduce((a, b) => a + b, 0) / l.length;

/**
 * The gauge on day i. a: closing prices with the splits taken out, 0 where none is known. A hole keeps the price before it.
 * Null when fewer than seven in ten days of the last year have a price, or none of the last five, because then the parts mean nothing.
 */
export function gauge(a, i = a.length - 1) {
  const from = i - YEAR + 1; if (from < 0) return null; let n = 0, first = -1, last = -1; for (let k = from; k <= i; k++) if (a[k] > 0) { n++; if (first < 0) first = k; last = k; }
  if (n < YEAR * 0.7 || i - last > 5) return null; const p = []; for (let k = first; k <= i; k++) p.push(a[k] > 0 ? a[k] : p.at(-1)); const now = p.at(-1), hi = Math.max(...p), lo = Math.min(...p);
  const mean = avg(p.slice(-125)), r = p.slice(1).map((x, k) => x / p[k] - 1); let up = 0, down = 0; r.forEach((_, k) => { const d = p[k + 1] - p[k], g = Math.max(0, d), l = Math.max(0, -d); if (k) { up += (g - up) / 14; down += (l - down) / 14; } else { up = g; down = l; } });
  const wild = []; for (let k = 20; k <= r.length; k++) { const w = r.slice(k - 20, k), m = avg(w); wild.push(Math.sqrt(w.reduce((s, x) => s + (x - m) ** 2, 0) / 19)); } const cur = wild.at(-1);
  const x = { trend: clip(50 + (now / mean - 1) * 250), range: hi > lo ? (now - lo) / (hi - lo) * 100 : 50, rsi: up + down ? 100 * up / (up + down) : 50, calm: 100 - 100 * wild.filter(w => w < cur).length / wild.length };
  const whole = Object.values(PARTS).reduce((s, q) => s + q[0], 0); return { ...x, score: Math.round(Object.entries(PARTS).reduce((s, [k, q]) => s + q[0] * x[k], 0) / whole), price: now, off: now / mean - 1, below: now / hi - 1, back: i - last };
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
  const l = Object.values(picks).map(p => ({ by: p.by, keys: [...owned(p).keys()] })).sort((a, b) => (a.by < b.by ? -1 : 1)), out = [], kept = new Map(), get = k => { if (!kept.has(k)) kept.set(k, priceOf(k)); return kept.get(k); };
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
/** What the numbers allow one to say about a group. */
export const verdict = s => (!s?.range ? 'early' : s.range[0] > 0 ? 'better' : s.range[1] < 0 ? 'worse' : 'same');
