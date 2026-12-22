// Two questions for every backtest: would a coin have done as well, and does the best setting stay best on days it has not seen? No DOM.
import { DEFAULTS, leave, runBacktest, summarize, sweepGrid, quantile } from './engine.js';
import { rng } from './data.js';

/** The same trades, entered at the same bars, with the side chosen by a coin. p is the share of coin runs that made at least as much as the real one. */
export function coin(days, results, cfg = DEFAULTS, { runs = 5000, seed = 1 } = {}) {
  const trades = results.filter(r => r.result === 'TRADED'); if (trades.length < 5) return null;
  const pairs = trades.map(t => {
    const long = t.direction !== 'LONG', slip = cfg.slipEntry, raw = t.entry - (long ? -slip : slip), e = raw + (long ? slip : -slip), sg = long ? 1 : -1;
    return [t.dollars, leave(days.get(t.date), t.entryMin, { e, long, sl: e * (1 - sg * cfg.stopPct), tp: e * (1 + sg * cfg.targetPct) }, cfg).dollars];
  });
  const rnd = rng(seed), real = pairs.reduce((s, p) => s + p[0], 0), totals = []; for (let i = 0; i < runs; i++) { let s = 0; for (const p of pairs) s += p[rnd() < 0.5 ? 0 : 1]; totals.push(s); }
  return { n: trades.length, runs, real, other: pairs.reduce((s, p) => s + p[1], 0), p: totals.filter(x => x >= real - 1e-9).length / runs, mid: quantile(totals, 0.5), low: quantile(totals, 0.05), high: quantile(totals, 0.95), totals };
}
/** Choose on the first half of the days, then look at the second. Settings with fewer than `least` trades in the first half cannot win it. */
export function halves(days, gexOf, cfg = DEFAULTS, { least = 10 } = {}) {
  const dates = [...days.keys()], cut = Math.floor(dates.length / 2); if (cut < 20) return null; const part = l => new Map(l.map(d => [d, days.get(d)])), a = part(dates.slice(0, cut)), b = part(dates.slice(cut));
  const run = (d, c) => summarize(runBacktest(d, gexOf(c), c)), rows = sweepGrid(cfg).map(v => ({ label: v.label, first: run(a, v.cfg), second: run(b, v.cfg) })), able = rows.filter(r => r.first.trades >= least).sort((x, y) => y.first.avg - x.first.avg); if (!able.length) return null;
  const best = able[0], rank = 1 + rows.filter(r => r.second.trades && r.second.avg > best.second.avg).length; return { cut: dates[cut], best, rank, of: rows.filter(r => r.second.trades).length, rows };
}
