// How far a share went when its company published results, and what that means for a put sold on it. Pure functions: the collector, the pages and the tests share them.
import { symbolOf } from './market.js';

const SPAN = 6, KEEP = 8, ENOUGH = 100;
/**
 * The largest steps between two printed prices of a share over a year, in the order of time, as one flat list: trading day of the first price, trading days to the second, change in tenths of a percent.
 * The SEC prints a price for about every second day, so a step often covers two or three days. Null when there are too few prices to say that anything else was smaller.
 * A stretch without a price that is longer than that, also at the start and the end of the year, stands in the list with null for its change: nobody can say how far the share went there.
 */
export function leaps(a, keep = KEEP) {
  const l = [], dark = []; let p = -1, n = 0; for (let i = 0; i < a.length; i++) { if (!(a[i] > 0)) continue; n++; if (p < 0) { if (i) dark.push([0, i, null]); } else if (i - p <= SPAN) l.push([p, i - p, Math.round((a[i] / a[p] - 1) * 1000)]); else dark.push([p, i - p, null]); p = i; }
  if (n < ENOUGH) return null; if (p < a.length - 1) dark.push([p, a.length - 1 - p, null]); const far = x => Math.abs(Math.log(1 + x[2] / 1000)); return [...l.sort((x, y) => far(y) - far(x)).slice(0, keep), ...dark].sort((x, y) => x[0] - y[0]).flat();
}
/**
 * What the share did around one day of results: from the last price before that day to the first one after it, because some companies publish before the market opens and others after it closes.
 * { day, move } or, when none of the largest steps falls there, { day, under }: it went less far than that. The step before the results and the one after them can each stay below the smallest of the list, so together they can reach twice that. Null when the prices do not reach the day, or when none was printed around it.
 * A file without `gaps` was written before those stretches were noted. It cannot tell a calm day from an unknown one, so nothing is said about the days it has no step for.
 */
export function around(file, ticker, day) {
  const l = file?.v?.[symbolOf(ticker)], d = file?.dates; if (!l?.length || !d) return null; const i = d.findIndex(x => x >= day); if (i < 1 || i > d.length - 2) return null;
  let k = 1, hit = false, least = Infinity; for (let j = 0; j < l.length; j += 3) { const from = l[j], to = from + l[j + 1], over = from < i + 1 && to > i - 1; if (l[j + 2] == null) { if (over) return null; continue; } const m = l[j + 2] / 1000; least = Math.min(least, Math.abs(Math.log(1 + m))); if (over) { k *= 1 + m; hit = true; } }
  return hit ? { day, move: k - 1 } : file.gaps && least < Infinity ? { day, under: Math.exp(2 * least) - 1 } : null;
}
/** The last results of a company that the prices reach, newest first, at most four. part: calm ones may be missing, because a file without `gaps` cannot tell them. */
export const record = (file, ticker, days = []) => days.map(d => around(file, ticker, d)).filter(Boolean).slice(0, 4).map(x => (file.gaps ? x : { ...x, part: true }));
/** The usual size of the move: the middle one of the list, as { size, atMost }. atMost says that it was at most that. Null for fewer than two, and when calm ones may be missing. */
export function usual(list) {
  if (list.length < 2 || list.some(x => x.part)) return null; const l = list.map(x => ({ size: Math.abs(x.move ?? x.under), atMost: x.move == null })).sort((a, b) => a.size - b.size); return l[(l.length - 1) >> 1];
}

const DAY = 864e5, plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * DAY).toISOString().slice(0, 10);
export const NUMBER = ['none', 'one', 'two', 'three', 'four'], pc = x => `${(100 * Math.abs(x)).toFixed(Math.abs(x) < 0.0995 ? 1 : 0)}%`;
export const near = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const month = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }), and = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
/** One move: “−8.1%”, or “less than 4.2% either way”. */
export const size = x => (x.move == null ? `less than ${pc(x.under)} either way` : `${x.move < 0 ? '−' : '+'}${pc(x.move)}`);
/** “+12% in October and −8.1% in July”. Reads on after “the share moved”. Each move has its month, because results around which no price is known are not in the list. */
export const moved = l => (l.length > 1 && l.every(x => x.move == null) ? `${size({ under: Math.max(...l.map(x => x.under)) })} in ${and(l.map(x => month(x.day)))}` : and(l.map(x => `${size(x)} in ${month(x.day)}`)));
/**
 * What the expected results mean for a put that ends in `days` days with a strike `under` (a fraction) below the price: { inside, text }.
 * next is the estimate of nextResults(), or null when the past reports give none, and past the record of the share.
 */
export function warn({ next, past = [], today, days, under }) {
  if (!next) return { inside: null, text: 'Its past reports do not tell when its next results are due.' };
  const end = plus(today, days), day = next.day < today ? today : next.day, when = next.day < today ? 'any day now' : `around ${near(next.day)}`;
  if (day > plus(end, 7)) return { inside: false, text: `No results are expected before this put ends. The next ones should come ${when}.` };
  const said = past.length ? ` When results came before, the share moved ${moved(past)}.` : '', worse = past.filter(x => x.move != null && x.move < -under).length;
  if (day > end) return { inside: null, text: `Results are expected ${when}, just after this put ends. The day is an estimate, so they can also come before.${said}` };
  return { inside: true, text: `Results are expected ${when}, before this put ends.${said}${past.length > 1 ? (worse ? ` ${worse === past.length ? 'Each' : cap(NUMBER[worse])} of these moves went further down than from here to the strike.` : past.some(x => x.move == null && Math.abs(x.under) > under) ? '' : ' None of these moves went down as far as from here to the strike.') : ''}` };
}
const cap = s => s[0].toUpperCase() + s.slice(1);

/** The companies of a list whose results are expected in the next `days` days, soonest first. A day that has passed without results counts as due any day. rows: [{ k, t, … }], answers: { k: { next, days } }. */
export function calendar(rows, answers, file, today, days = 45) {
  const end = plus(today, days); return rows.map(g => { const a = answers[g.k]; return a?.next && a.next.day <= end ? { g, next: a.next, late: a.next.day < today, past: record(file, g.t, a.days) } : null; }).filter(Boolean).sort((x, y) => (x.next.day < y.next.day ? -1 : x.next.day > y.next.day ? 1 : y.g.v - x.g.v));
}
