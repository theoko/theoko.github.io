// "Your Turn": past sessions one candle at a time, with the date and the price hidden. This file has the rules and no page, so tests can import it.
import { buildOrb, leave } from './engine.js';

/** Sessions that can be played: whole ones, from 9:30 to the close, with an opening range. */
export const playable = (days, cfg) => [...days].filter(([, b]) => { const o = b.length >= 20 && buildOrb(b, cfg); return o && o.high > o.low && b[0].min <= cfg.orbStart + 5 && b[b.length - 1].min >= cfg.eodClose - 15; }).map(([d]) => d);
/** One that was not played yet, or null after the last. */
export function pick(dates, played, random = Math.random) { const done = new Set(played), l = dates.filter(d => !done.has(d)); return l.length ? l[Math.min(l.length - 1, Math.floor(random() * l.length))] : null; }
/** Prices as percent from the open, so that nobody knows the day by its price. */
export const hide = bars => { const o = bars[0].o, p = v => (v / o - 1) * 100; return bars.map(b => ({ ...b, o: p(b.o), h: p(b.h), l: p(b.l), c: p(b.c) })); };
/** How many candles are on the table at the start: the opening range. */
export const dealt = (bars, cfg) => { const i = bars.findIndex(b => b.min >= cfg.breakoutStart); return i < 1 ? bars.length : i; };

/** A position opened at the close of the last candle shown, at the price, with the stop and the target that the rules would use. */
export function enter(bars, shown, side, cfg) { const b = bars[shown - 1], long = side === 'LONG', s = long ? 1 : -1, e = b.c + s * cfg.slipEntry; return { side, long, min: b.min, e, tp: e * (1 + s * cfg.targetPct), sl: e * (1 - s * cfg.stopPct) }; }
/** Where it stands once `shown` candles are known. open is false when it hit its stop, its target or the end of the day. */
export function mark(bars, shown, p, cfg) { const last = bars[shown - 1]; if (last.min <= p.min) return { open: true, ...part(p.long ? p.e - cfg.slipEntry : p.e + cfg.slipEntry, p, cfg), exitMin: last.min, reason: '' }; const r = leave(bars.slice(0, shown), p.min, p, cfg), open = r.reason === 'Last bar' && shown < bars.length; return { open, ...part(r.exit, p, cfg), exitMin: r.exitMin, reason: open ? '' : r.reason }; }
/** What a trade made as a share of the money in it, after costs. */
function part(exit, p, cfg) { return { exit, made: ((p.long ? 1 : -1) * (exit - p.e)) / p.e - costs(p.e, cfg) }; }
export const costs = (e, cfg) => cfg.costPerTrade / (cfg.cash || e * cfg.multiplier * cfg.contracts);
/** The same share for a day of the backtest. 0 when the rules did not trade. */
export const ruled = (r, cfg) => (r?.result === 'TRADED' ? ((r.direction === 'LONG' ? 1 : -1) * (r.exit - r.entry)) / r.entry - costs(r.entry, cfg) : 0);

const DAY = /^\d{4}-\d\d-\d\d$/, fine = x => typeof x === 'number' && Math.abs(x) < 1;
/** What the browser kept, without anything that is not a round. */
export const clean = l => (Array.isArray(l) ? l.filter(r => r && DAY.test(r.d) && typeof r.m === 'string' && r.m.length <= 200 && fine(r.y) && fine(r.r) && (r.s === null || r.s === 'LONG' || r.s === 'SHORT')).slice(-1000) : []);
/** You against the rules over the same days. gap is the difference a day with its 95% range, from five days on. */
export function score(rounds) {
  const n = rounds.length, sum = f => rounds.reduce((a, r) => a + f(r), 0), you = sum(r => r.y), rules = sum(r => r.r), traded = rounds.filter(r => r.s), out = { n, you, rules, traded: traded.length, won: traded.filter(r => r.y > 0).length, gap: null }; if (n < 5) return out;
  const mean = (you - rules) / n, sd = Math.sqrt(sum(r => (r.y - r.r - mean) ** 2) / (n - 1)), t = T95[n - 1] ?? 1.96 + 2.4 / (n - 1), half = t * sd / Math.sqrt(n); return { ...out, gap: { mean, lo: mean - half, hi: mean + half } };
}
/** Few days need a wider range than 1.96 standard errors: Student's t. */
const T95 = { 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228, 11: 2.201, 12: 2.179, 13: 2.16, 14: 2.145, 15: 2.131, 16: 2.12, 17: 2.11, 18: 2.101, 19: 2.093 };
export const verdict = ({ n, gap }) => (!gap ? 'few' : gap.lo > 0 ? 'better' : gap.hi < 0 ? 'worse' : 'luck');
