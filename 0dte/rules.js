// The three sets of rules that came before the live engine, on the same days as it, and the test that the idea behind the filters has to pass. No DOM.
// tests/rules.test.mjs checks them trade by trade against output of the Python originals on the same made-up bars.
import { DEFAULTS, filled, leave, quantile, runBacktest, summarize } from './engine.js';
import { rng } from './data.js';

/**
 * `orb` is the length of the opening range in minutes and `candle` the length of the candles the signal is read from.
 * A breakout here is a candle that opens and closes outside the range. With `again` it counts only the second time: the price broke out, came back, and breaks out on the same side.
 */
export const EARLIER = Object.freeze([
  { id: 'again', name: 'Second break', orb: 5, candle: 1, again: true, stopPct: 0.005, targetPct: 0.003 },
  { id: 'scalp', name: 'Small target', orb: 15, candle: 1, again: false, stopPct: 0.01, targetPct: 0.002 },
  { id: 'hour', name: 'First hour', orb: 60, candle: 60, again: false, stopPct: 0.01, targetPct: 0.005 },
]);

/** Minutes from one bar to the next, taken from a whole day. At least one, since the times here have no seconds. */
export function spacing(bars) { let m = Infinity; for (let i = 1; i < bars.length; i++) m = Math.min(m, bars[i].min - bars[i - 1].min); return m || 1; }
/** Joins bars into candles of `size` minutes, counted from the opening. `end` is the last bar inside, so an exit is never looked for in a bar that made the signal. */
export function bunch(bars, size, start = DEFAULTS.orbStart) {
  const out = []; let key = null;
  for (const b of bars) { const k = Math.floor((b.min - start) / size), c = out.at(-1); if (k !== key) { out.push({ min: b.min, end: b.min, o: b.o, h: b.h, l: b.l, c: b.c }); key = k; } else { c.h = Math.max(c.h, b.h); c.l = Math.min(c.l, b.l); c.c = b.c; c.end = b.min; } }
  return out;
}
/** The candle that starts a trade, or null. */
export function signal(candles, high, low, again) {
  const side = c => (c.o > high && c.c > high ? 1 : c.o < low && c.c < low ? -1 : 0); let first = 0, back = false;
  for (const c of candles) {
    const s = side(c); if (!again) { if (s) return { c, long: s > 0 }; continue; }
    if (!first) first = s; else if (!back) back = c.c >= low && c.c <= high; else if (s) return s === first ? { c, long: s > 0 } : null; // a break on the other side ends the day
  }
  return null;
}
/** What a trade of these rules is managed with: its own stop and target, held to the last bar, with the size and the costs of the page. */
export const terms = (rule, cfg = DEFAULTS) => ({ ...cfg, stopPct: rule.stopPct, targetPct: rule.targetPct, breakoutStart: 0, eodClose: Infinity });
/** One row for each session. Null when the bars are longer than the opening range, because then the range cannot be read from them. */
export function runRule(days, rule, cfg = DEFAULTS) {
  const c = terms(rule, cfg), first = [...days.values()].find(d => d.length > 1), end = c.orbStart + rule.orb, out = []; if (!first || spacing(first) > rule.orb) return null;
  for (const [date, all] of days) {
    const bars = all.filter(b => b.min >= c.orbStart), range = bars.filter(b => b.min < end), later = bars.filter(b => b.min >= end); if (!range.length || !later.length) continue;
    const orbHigh = Math.max(...range.map(b => b.h)), orbLow = Math.min(...range.map(b => b.l)), row = { date, result: 'NO_BREAKOUT', direction: null, orbHigh, orbLow, dollars: 0 }, s = signal(bunch(later, rule.candle, end), orbHigh, orbLow, rule.again);
    if (!s || s.c.end >= later.at(-1).min) { out.push(row); continue; } // a signal in the last candle leaves no time for a trade
    const sg = s.long ? 1 : -1, e = filled(s.c.c, sg, c), sl = e * (1 - sg * c.stopPct), tp = e * (1 + sg * c.targetPct);
    out.push({ ...row, result: 'TRADED', direction: s.long ? 'LONG' : 'SHORT', entry: e, entryMin: s.c.end, sl, tp, ...leave(bars, s.c.end, { e, long: s.long, tp, sl }, c) });
  }
  return out;
}
/** The share of trades that has to win for the wins and losses of this size to cancel out. */
export const needed = s => (s.trades && s.avgWin > 0 && s.avgLoss < 0 ? -s.avgLoss / (s.avgWin - s.avgLoss) : null);
/** Every set of rules on the same sessions, with the profit and loss added up day by day. `live` holds the results of the page's own settings. */
export function compare(days, live, cfg = DEFAULTS) {
  const dates = [...days.keys()], row = (id, name, results, c) => { const by = new Map(results.map(r => [r.date, r.dollars || 0])), s = summarize(results); let t = 0; return { id, name, results, cfg: c, s, need: needed(s), sum: dates.map(d => (t += by.get(d) || 0)) }; };
  return { dates, rows: [row('live', 'Your settings', live, cfg), ...EARLIER.map(r => { const l = runRule(days, r, cfg); return l && row(r.id, r.name, l, terms(r, cfg)); }).filter(Boolean)] };
}

/**
 * The idea on trial: a breakout continues on the days that the filters let through. It fails when those trades lose money after costs, or when they do no better than every breakout with no filter at all.
 * `p` says how often the same number of trades, picked blindly from all breakouts, did at least as well. Fewer than `least` trades decide nothing.
 */
export function verdict(days, gexOf, cfg = DEFAULTS, { least = 40, runs = 4000, seed = 1 } = {}) {
  const open = { ...cfg, direction: null, directionalGex: false, chopThreshold: Infinity, maxOrbRange: null, maxOrbPct: null, skipNews: false, prior: null }, mine = summarize(runBacktest(days, gexOf(cfg), cfg)), rows = runBacktest(days, gexOf(open), open), all = summarize(rows), filtered = mine.trades < all.trades;
  let p = null, mid = null; const pnl = rows.filter(r => r.result === 'TRADED').map(r => r.dollars), n = mine.trades;
  if (filtered && n >= 5) { const rnd = rng(seed), avgs = []; for (let k = 0; k < runs; k++) { let s = 0; for (let i = 0; i < n; i++) { const j = i + Math.floor(rnd() * (pnl.length - i)), x = pnl[j]; pnl[j] = pnl[i]; pnl[i] = x; s += x; } avgs.push(s / n); } p = avgs.filter(a => a >= mine.avg - 1e-9).length / runs; mid = quantile(avgs, 0.5); }
  const enough = n >= least, pays = mine.avg > 0, helps = !filtered ? null : mine.avg > all.avg;
  return { mine, all, least, enough, pays, sure: !!mine.ci && mine.ci[0] > 0, helps, p, mid, fails: enough && (!pays || helps === false), stands: enough && pays && helps !== false };
}

/** Sessions in three equal groups by the volatility reading at 3:30, from calm to wild. `rows` are { date, ret }, `vols` a Map of day to percent a year. */
export function byCalm(rows, vols, cushion, price) {
  const l = rows.filter(r => vols.has(r.date)).sort((a, b) => vols.get(a.date) - vols.get(b.date)); if (l.length < 30) return null; const cut = [0, Math.round(l.length / 3), Math.round(l.length * 2 / 3), l.length];
  return ['Calm', 'Middle', 'Wild'].map((name, i) => { const part = l.slice(cut[i], cut[i + 1]); return { name, n: part.length, from: vols.get(part[0].date), to: vols.get(part.at(-1).date), rate: part.filter(r => r.ret > -cushion).length / part.length, spread: price(part) }; });
}
