// A forward test: the rules are frozen on one day and only the sessions after it count, so nothing can be fitted to them. No DOM.
import { DEFAULTS, Gex, closed, nyParts, runBacktest, summarize } from './engine.js';
import { rng } from './data.js';
import { isSession, nextSession } from './calendar.js';

export const LEAST = [40, 100, 200];
const plain = cfg => ({ ...cfg, chopThreshold: Number.isFinite(cfg.chopThreshold) ? cfg.chopThreshold : null }), real = cfg => ({ ...DEFAULTS, pointsFrom: 0, ...cfg, chopThreshold: cfg.chopThreshold ?? Infinity });   // a test without pointsFrom was frozen when the points were the same at every price, and it stays that way
/** The first full session in New York from a day on. A test that was frozen before this page knew the holidays can begin on one. */
export const firstFrom = date => (isSession(date) ? date : nextSession(date));
/** The first one that has not begun at `now`, today only before 9:30. */
export function firstSession(now) { const p = nyParts(now); return p.min < 570 ? firstFrom(p.date) : nextSession(p.date); }

/** What the backtest found, kept with the test: the money of every trade and how often a session brings one. */
export function promise(results) { const s = summarize(results), pnl = results.filter(r => r.result === 'TRADED').map(r => r.dollars); return { days: s.days, trades: s.trades, avg: s.avg, winRate: s.winRate, since: results[0]?.date || '', until: results.at(-1)?.date || '', pnl: pnl.slice(-1500) }; }
export const freeze = ({ id, market, cfg, results, least = LEAST[0], now }) => ({ id, market, cfg: plain(cfg), least, at: new Date(now).toISOString(), from: firstSession(now), was: promise(results) });

/** How often rules without any edge may pass by luck, at most. */
const LUCK = 0.1;
/**
 * What to expect over the next trades if they are drawn from those of the backtest: the 5%, 50% and 95% line of the running total after each trade.
 * `bar` is the total that rules which only break even pass at most once in ten times, `luck` is how often they do, and `kept` is how often the rules of the backtest would get over it.
 */
export function odds(pnl, least, { runs = 2000, seed = 1 } = {}) {
  if (pnl.length < 5) return null; const r = rng(seed), at = Array.from({ length: least }, () => new Float64Array(runs)), mean = pnl.reduce((a, b) => a + b, 0) / pnl.length;
  for (let i = 0; i < runs; i++) { let t = 0; for (let k = 0; k < least; k++) { t += pnl[Math.floor(r() * pnl.length)]; at[k][i] = t; } }
  for (const l of at) l.sort(); const line = q => at.map(l => l[Math.round((runs - 1) * q)]), end = at[least - 1], edge = mean * least, bar = Math.max(0, end[Math.round((runs - 1) * (1 - LUCK))] - edge), over = x => end.filter(t => t > x + 1e-6).length / runs;
  return { low: line(0.05), mid: line(0.5), high: line(0.95), bar, kept: over(bar), luck: over(bar + edge) };
}
/** Of several tests of rules that only break even, the chance that at least one passes, at most. */
export const anyLuck = n => 1 - (1 - LUCK) ** n;

/** How a test stands. The verdict comes from the first `least` trades and never changes after them, however long one goes on looking. */
export function judge(test, days, now) {
  const cfg = real(test.cfg), results = runBacktest(closed(days, now), new Gex(cfg), cfg).filter(r => r.date >= test.from), trades = results.filter(r => r.result === 'TRADED'), counted = trades.slice(0, test.least), n = counted.length;
  const line = []; let sum = 0; for (const r of counted) line.push(sum += r.dollars); const o = odds(test.was.pnl, test.least), low = n && o ? o.low[n - 1] : null, high = n && o ? o.high[n - 1] : null, done = n >= test.least;
  const state = !n ? 'waiting' : done ? (sum <= 0 ? 'failed' : o && sum <= o.bar ? 'unclear' : 'held') : low != null && sum < low ? 'low' : high != null && sum > high ? 'high' : 'early';
  return { state, done, n, sessions: results.length, total: sum, avg: n ? sum / n : null, winRate: n ? counted.filter(r => r.dollars > 0).length / n : null, line, odds: o, results, after: trades.length - n };
}
/** The same thing on days that are already known, to see how it works: frozen after the session before `from`, judged on the rest. */
export function replay(days, cfg, from, least, now) { const c = real(cfg), all = runBacktest(days, new Gex(c), c), before = all.filter(r => r.date < from); if (before.filter(r => r.result === 'TRADED').length < 10) return null; const test = { cfg: plain(cfg), least, from, was: promise(before) }; return { test, now: judge(test, days, now) }; }
/** Weeks until enough trades, at the pace of the backtest. */
export const weeks = (was, left) => (was.trades && was.days ? Math.ceil(left / (was.trades / was.days) / 5) : null);
/** Only what a test needs, from what the browser kept. */
export const clean = l => (Array.isArray(l) ? l : []).filter(t => t && typeof t.id === 'string' && /^(BTC|ETH)$/.test(t.market) && /^\d{4}-\d\d-\d\d$/.test(t.from) && t.cfg && Number.isInteger(t.least) && t.least >= 10 && t.least <= 500 && Array.isArray(t.was?.pnl) && t.was.pnl.every(Number.isFinite)).slice(0, 12);
