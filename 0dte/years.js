// The same rules over a long stretch of time: how each part of it went, and what choosing the settings from the past would have brought. No DOM.
import { DEFAULTS, runBacktest, summarize, sweepGrid } from './engine.js';
const MONTHS = { year: d => d.slice(0, 4), quarter: d => `${d.slice(0, 4)} Q${Math.ceil(+d.slice(5, 7) / 3)}`, month: d => d.slice(0, 7) };
/** Which calendar step gives a readable number of parts. */
export const stepFor = dates => { const days = (Date.parse(dates.at(-1)) - Date.parse(dates[0])) / 864e5; return days > 900 ? 'year' : days > 200 ? 'quarter' : 'month'; };
/** One summary for each part of the calendar, oldest first. */
export function parts(results, step) { const m = new Map(); for (const r of results) { const k = MONTHS[step](r.date); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m].map(([part, l]) => ({ part, s: summarize(l) })); }
/** Parts with less than half the usual number of trades, such as the first weeks of a download, do not count as a good or a bad year. */
export function fair(l) { const n = l.map(x => x.s.trades).sort((a, b) => a - b), usual = n[n.length >> 1] || 0, whole = l.filter(x => x.s.trades > 0 && x.s.trades * 2 >= usual); return { whole, thin: l.filter(x => !whole.includes(x)) }; }
/**
 * Every quarter is traded with the setting that made the most per trade over the `back` quarters before it, and never with one that was chosen knowing the quarter itself.
 * Settings with fewer than `least` trades in those quarters cannot be chosen. The first and the last quarter may be incomplete.
 */
export function walk(days, gexOf, cfg = DEFAULTS, { back = 4, least = 20 } = {}) {
  const runs = sweepGrid(cfg).map(v => ({ label: v.label, by: new Map(parts(runBacktest(days, gexOf(v.cfg), v.cfg), 'quarter').map(p => [p.part, p.s])), all: new Map() })), names = [...runs[0].by.keys()], rows = [];
  if (names.length < back + 2) return null; const sum = (r, l) => l.reduce((a, k) => { const s = r.by.get(k); return s ? { trades: a.trades + s.trades, total: a.total + s.total } : a; }, { trades: 0, total: 0 });
  for (let i = back; i < names.length; i++) {
    const past = names.slice(i - back, i), able = runs.map(r => ({ r, was: sum(r, past) })).filter(x => x.was.trades >= least).sort((a, b) => b.was.total / b.was.trades - a.was.total / a.was.trades); const best = able[0];
    rows.push({ part: names[i], label: best?.r.label ?? null, before: best ? best.was.total / best.was.trades : null, now: best ? sum(best.r, [names[i]]) : { trades: 0, total: 0 }, own: sum(runs[0], [names[i]]) });
  }
  const add = k => rows.reduce((a, r) => ({ trades: a.trades + r[k].trades, total: a.total + r[k].total }), { trades: 0, total: 0 }); return { rows, chosen: add('now'), own: add('own'), back, of: runs.length };
}
