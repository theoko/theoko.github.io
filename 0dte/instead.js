// The same trades with an option in place of the coin or the share: a call for a break up, a put for a break down, both ending at 4:00 PM of that day. No DOM.
//
// Nobody here has old prices of such options, so each one gets its price from the formula of Black and Scholes. How far the price may still go comes from the same hours of the sessions
// before and from how lively this one has been so far. Nothing is used that was not known at that minute, and the hours after the open count for more than the quiet ones at noon.
import { price } from '../stock-trends/options.js';
import { range } from './range.js';

/** How many earlier sessions say how far the price goes, and how many minutes of today weigh as much as they do. */
export const LOOK = 20, TODAY = 60;
const OPEN = 570, CLOSE = 960, SPAN = CLOSE - OPEN;
const sum = l => l.reduce((a, b) => a + b, 0), mean = l => (l.length ? sum(l) / l.length : 0), hours = bars => bars.filter(b => b.min >= OPEN && b.min < CLOSE), step = (day, i) => Math.log(day[i].c / (i ? day[i - 1].c : day[i].o)) ** 2;

/** The squared movement that was left in a session after the bar of each minute, from bar to bar, and in the last place that of the whole session. Null for one that did not run from the open to the last quarter of an hour. */
export function rest(bars) {
  const day = hours(bars); if (day.length < 12 || day[0].min !== OPEN || day.at(-1).min < CLOSE - 15) return null;
  const out = new Float64Array(SPAN + 1); let s = 0, at = SPAN - 1; for (let i = day.length - 1; i >= 0; i--) { for (; at >= day[i].min - OPEN; at--) out[at] = s; s += step(day, i); } out[SPAN] = s; return out;
}
/** For every session that has LOOK whole ones before it: how far the price may still go after the bar of a minute, as a share of the price. It is what those sessions did in the hours that are left, more on a day that has been livelier than they were by then and less on a calmer one. */
export function reach(days, look = LOOK) {
  const out = new Map(), last = [], total = new Float64Array(SPAN + 1);
  for (const [date, bars] of days) {
    if (last.length === look) {
      const day = hours(bars), at = new Map(); let went = 0;
      day.forEach((b, i) => { went += step(day, i); const left = Math.max(0, total[b.min - OPEN]) / look, usual = total[SPAN] / look - left, past = b.min - OPEN + (day[1]?.min - OPEN || 0); at.set(b.min, Math.sqrt(left * (usual > 0 ? (TODAY + past * went / usual) / (TODAY + past) : 1))); });
      out.set(date, min => at.get(min));
    }
    const r = rest(bars); if (!r) continue; last.push(r); for (let i = 0; i <= SPAN; i++) total[i] += r[i];
    if (last.length > look) { const old = last.shift(); for (let i = 0; i <= SPAN; i++) total[i] -= old[i]; }
  }
  return out;
}
/** Where the strike stands, in distances that the price usually still goes. Below zero the option is already worth something, above zero the price has to get there first. */
export const STRIKES = [{ id: 'in', away: -0.5 }, { id: 'at', away: 0 }, { id: 'out', away: 0.5 }, { id: 'far', away: 1 }];
/** What counts until somebody says otherwise. dear: how much more an option costs than the sessions before say, counted in its volatility. cost: what the gap between bid and ask and the fees take each time, as a share of the option's price. */
export const TERMS = Object.freeze({ dear: 0, cost: 0.02 });

/** What one trade of the rule is worth in dollars: the amount that goes into the coin, and for which the option is bought too. */
const worth = (r, cfg) => (cfg.cash ? cfg.cash : cfg.multiplier * cfg.contracts * r.entry);

/** One trade of the rule with each strike, in dollars for the same amount. paid: what the option cost, with costs. sold: what it brought where the rule got out. kept: what it was worth at 4:00 PM. raw and idle: its price at the entry, and what that would have been where the rule got out if the price had stood still. far: how far the price went the right way by 4:00 PM, in distances that it usually goes. */
export function swap(bars, r, still, cfg, { dear, cost } = TERMS) {
  const long = r.direction === 'LONG', type = long ? 'call' : 'put', sg = long ? 1 : -1, end = hours(bars).at(-1), go = still(r.entryMin), left = still(r.exitMin); if (!(go > 0) || !(left >= 0) || end.min < CLOSE - 15) return null;
  const S = r.entry, size = worth(r, cfg) / S, at = (x, K, v) => size * price({ type, S: x, K, T: 1, iv: v * (1 + dear) });
  return { date: r.date, long, far: sg * (end.c / S - 1) / go, move: sg * (end.c / S - 1), dollars: r.dollars, risk: cfg.stopPct < 0.5 ? cfg.stopPct * worth(r, cfg) + cfg.costPerTrade : null,
    legs: Object.fromEntries(STRIKES.map(({ id, away }) => { const K = S * (1 + sg * away * go), raw = at(S, K, go); return [id, { K, raw, paid: raw * (1 + cost), sold: at(r.exit, K, left) * (1 - cost), kept: at(end.c, K, 0), idle: at(S, K, left) }]; })) };
}
/** All trades of a run that have enough sessions before them, and how many there were. */
export function swaps(days, results, cfg, terms = TERMS, known = reach(days)) {
  const t = results.filter(r => r.result === 'TRADED'); return { of: t.length, list: t.filter(r => known.has(r.date)).map(r => swap(days.get(r.date), r, known.get(r.date), cfg, terms)).filter(Boolean) };
}
/** The average of a list with its 95% range. */
const stats = l => { const m = mean(l), sd = l.length > 1 ? Math.sqrt(sum(l.map(x => (x - m) ** 2)) / (l.length - 1)) : 0; return { avg: m, ci: sd > 0 ? range(m, sd, l.length) : null }; };
/** What one kind of option made. `how` is 'sold' or 'kept'. avg: what each dollar that was paid made on average. trade: the average result for the amount of the rule, in dollars. gone: how many ended without any worth. */
export function row(list, id, how) {
  const legs = list.map(x => x.legs[id]), net = legs.map(l => l[how] - l.paid), each = legs.map((l, i) => net[i] / l.paid);
  return { id, how, n: list.length, paid: mean(legs.map(l => l.paid)), wins: net.filter(v => v > 0).length, gone: legs.filter(l => l[how] < l.paid * 0.005).length, best: Math.max(...each), trade: mean(net), ...stats(each) };
}
/** The rule itself on the same trades: what each dollar made that its stop puts at risk. Without a stop nobody can say how much that is. */
export const own = list => ({ n: list.length, wins: list.filter(x => x.dollars > 0).length, trade: mean(list.map(x => x.dollars)), ...(list.every(x => x.risk > 0) ? stats(list.map(x => x.dollars / x.risk)) : { avg: null, ci: null }) });
/** The road there, from what each trade made: the sum after every trade, the deepest fall from a peak or from the start, and the longest row of losses. */
export function road(each) { const line = []; let c = 0, peak = 0, fall = 0, now = 0, most = 0; for (const v of each) { c += v; line.push(c); peak = Math.max(peak, c); fall = Math.min(fall, c - peak); now = v > 0 ? 0 : now + 1; most = Math.max(most, now); } return { line, fall, most }; }
/** What each dollar made on average without the `n` best trades. */
export const without = (each, n = 5) => (each.length > n ? mean([...each].sort((a, b) => a - b).slice(0, -n)) : null);
/** What an option at the money loses until the rule gets out when the price stands still, as a share of its price. */
export const waiting = list => { const l = list.map(x => x.legs.at); return l.length ? 1 - sum(l.map(x => x.idle)) / sum(l.map(x => x.raw)) : null; };
/** The minute of the New York day by which half of the price of an option at the money is gone when the price stands still from the entry on: the middle one of all trades. */
export function halfGone(days, results, known = reach(days)) {
  const l = results.filter(r => r.result === 'TRADED' && known.has(r.date)).map(r => { const still = known.get(r.date), v = still(r.entryMin), day = hours(days.get(r.date)), i = day.findIndex(b => b.min > r.entryMin && still(b.min) <= v / 2); return i < 0 ? null : day[i].min + (day[1].min - OPEN); }).filter(v => v != null).sort((a, b) => a - b); return l.length ? l[Math.floor(l.length / 2)] : null;
}
/** How much dearer an option may be than the sessions before say, or how much cheaper it has to be, for the average trade to end at nothing. Null when that is less than half the price or more than twice. */
export function even(days, results, cfg, id, how, cost = TERMS.cost, known = reach(days)) {
  const at = dear => { const { list } = swaps(days, results, cfg, { dear, cost }, known); return list.length ? row(list, id, how).avg : 0; }; let a = -0.5, b = 1; if (!(at(a) > 0) || !(at(b) < 0)) return null;
  for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (at(m) > 0) a = m; else b = m; } return (a + b) / 2;
}
