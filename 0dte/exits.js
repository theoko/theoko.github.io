// Questions about the way out of a trade: how far it went before it closed, and what other stops and targets would have made of the same entries. No DOM.
import { DEFAULTS, aims, leave } from './engine.js';

export const TIMES = [0.4, 0.6, 0.8, 1, 1.25, 1.5, 2];
const traded = results => results.filter(r => r.result === 'TRADED'), mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);

/** How far a trade was against you and ahead while it was open, as shares of the entry price. The candle that closed it counts with the exit price only, since nobody knows what came first inside it. */
export function went(bars, r, cfg = DEFAULTS) {
  const s = r.direction === 'LONG' ? 1 : -1, off = p => s * (p - r.entry) / r.entry, end = off(r.exit); let against = Math.max(0, -end), ahead = Math.max(0, end);
  for (const b of bars) { if (b.min <= r.entryMin || b.min < cfg.breakoutStart) continue; if (b.min >= r.exitMin) break; const [low, high] = s > 0 ? [off(b.l), off(b.h)] : [off(b.h), off(b.l)]; against = Math.max(against, -low); ahead = Math.max(ahead, high); }
  return { against, ahead };
}
/** All trades with the way they went. */
export const paths = (days, results, cfg = DEFAULTS) => traded(results).map(r => ({ ...went(days.get(r.date), r, cfg), date: r.date, dollars: r.dollars, reason: r.reason, long: r.direction === 'LONG' }));
/** For a quarter, half and three quarters of the way to the stop and to the target: how many trades got there, and how many of them won. */
export function marks(list, cfg = DEFAULTS, shares = [0.25, 0.5, 0.75]) {
  const at = (key, whole) => shares.map(share => { const l = list.filter(x => x[key] >= share * whole - 1e-12); return { share, pct: share * whole, n: l.length, won: l.filter(x => x.dollars > 0).length }; });
  return { stop: at('against', cfg.stopPct), target: at('ahead', cfg.targetPct) };
}
/** The same entries with every pair of stop and target. rows[i][j] has stop times[i] and target times[j] of the settings. `first` and `second` are the averages of the two halves of the trades in time. */
export function exitMap(days, results, cfg = DEFAULTS, times = TIMES) {
  const t = traded(results), cut = Math.ceil(t.length / 2);
  const rows = times.map(a => times.map(b => {
    const c = { ...cfg, stopPct: cfg.stopPct * a, targetPct: cfg.targetPct * b }, d = t.map(r => leave(days.get(r.date), r.entryMin, { e: r.entry, long: r.direction === 'LONG', ...aims(r, c) }, c).dollars);
    return { stop: c.stopPct, target: c.targetPct, yours: a === 1 && b === 1, avg: mean(d), total: d.reduce((x, y) => x + y, 0), wins: d.filter(x => x > 0).length, first: mean(d.slice(0, cut)), second: mean(d.slice(cut)) };
  }));
  return { rows, n: t.length, cut: t[cut]?.date || null };
}
/** What the map says: how many pairs made money, the best one, the pairs that touch it, and where the best pair of the first half came in the second. */
export function readMap({ rows, n }) {
  const all = rows.flatMap((r, i) => r.map((x, j) => ({ ...x, i, j }))), best = all.reduce((a, b) => (b.avg > a.avg ? b : a)), near = all.filter(x => x !== best && Math.abs(x.i - best.i) <= 1 && Math.abs(x.j - best.j) <= 1), early = all.reduce((a, b) => (b.first > a.first ? b : a));
  return { of: all.length, good: all.filter(x => x.avg > 0).length, best, near: mean(near.map(x => x.avg)), yours: all.find(x => x.yours), early, later: n > 1 ? 1 + all.filter(x => x.second > early.second).length : null };
}
