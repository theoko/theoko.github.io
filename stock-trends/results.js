// How far a share went when its company published results, and what that means for a put sold on it. Pure functions: the collector, the pages and the tests share them.
import { symbolOf } from './market.js';

const SPAN = 6, KEEP = 8, ENOUGH = 100;
/**
 * The largest steps between two printed prices of a share over a year, in the order of time, as one flat list: trading day of the first price, trading days to the second, change in tenths of a percent.
 * The SEC prints a price for about every second day, so a step often covers two or three days. Null when there are too few prices to say that anything else was smaller.
 */
export function leaps(a, keep = KEEP) {
  const l = []; let p = -1, n = 0; for (let i = 0; i < a.length; i++) { if (!(a[i] > 0)) continue; n++; if (p >= 0 && i - p <= SPAN) l.push([p, i - p, Math.round((a[i] / a[p] - 1) * 1000)]); p = i; }
  if (n < ENOUGH) return null; const far = x => Math.abs(Math.log(1 + x[2] / 1000)); return l.sort((x, y) => far(y) - far(x)).slice(0, keep).sort((x, y) => x[0] - y[0]).flat();
}
/**
 * What the share did around one day of results: from the last price before that day to the first one after it, because some companies publish before the market opens and others after it closes.
 * { day, move } or, when none of the largest steps falls there, { day, under }: it went less far than that. Null when the prices do not reach the day.
 */
export function around(file, ticker, day) {
  const l = file?.v?.[symbolOf(ticker)], d = file?.dates; if (!l?.length || !d) return null; const i = d.findIndex(x => x >= day); if (i < 1 || i > d.length - 2) return null;
  let k = 1, hit = false, least = Infinity; for (let j = 0; j < l.length; j += 3) { const from = l[j], to = from + l[j + 1], m = l[j + 2] / 1000; least = Math.min(least, Math.abs(m)); if (from < i + 1 && to > i - 1) { k *= 1 + m; hit = true; } }
  return hit ? { day, move: k - 1 } : { day, under: least };
}
/** The last results of a company that the prices reach, newest first, at most four. */
export const record = (file, ticker, days = []) => days.map(d => around(file, ticker, d)).filter(Boolean).slice(0, 4);
/** The usual size of the move: the middle one of the list, as { size, atMost }. atMost says that it was at most that. Null for fewer than two. */
export function usual(list) {
  if (list.length < 2) return null; const l = list.map(x => ({ size: Math.abs(x.move ?? x.under), atMost: x.move == null })).sort((a, b) => a.size - b.size); return l[(l.length - 1) >> 1];
}

const DAY = 864e5, plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * DAY).toISOString().slice(0, 10);
export const NUMBER = ['none', 'one', 'two', 'three', 'four'], pc = x => `${(100 * Math.abs(x)).toFixed(Math.abs(x) < 0.0995 ? 1 : 0)}%`;
export const near = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
/** “+12%, −8.1%, under 4.2% and +15%”, newest first, or “less than 4.2% each time”. */
export function moved(list) { if (list.length > 1 && list.every(x => x.move == null)) return `less than ${pc(Math.max(...list.map(x => x.under)))} ${list.length === 2 ? 'both times' : 'each time'}`; const w = list.map(x => (x.move == null ? `under ${pc(x.under)}` : `${x.move < 0 ? '−' : '+'}${pc(x.move)}`)); return w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w.at(-1)}`; }
/**
 * What the expected results mean for a put that ends in `days` days with a strike `under` (a fraction) below the price: { inside, text }.
 * next is the estimate of nextResults(), or null when the past reports give none, and past the record of the share.
 */
export function warn({ next, past = [], today, days, under }) {
  if (!next) return { inside: null, text: 'Its past reports do not tell when its next results are due.' };
  const end = plus(today, days), day = next.day < today ? today : next.day, when = next.day < today ? 'any day now' : `around ${near(next.day)}`;
  if (day > plus(end, 7)) return { inside: false, text: `No results are expected before this put ends. The next ones should come ${when}.` };
  const said = past.length ? ` ${past.length === 1 ? 'On the last ones' : `On the last ${NUMBER[past.length]}`} the share went ${moved(past)}.` : '', worse = past.filter(x => x.move != null && x.move < -under).length;
  if (day > end) return { inside: null, text: `Results are expected ${when}, just after this put ends. The day is an estimate, so they can also come before.${said}` };
  return { inside: true, text: `Results are expected ${when}, before this put ends.${said}${past.length > 1 ? (worse ? ` ${worse === past.length ? 'Each time' : cap(NUMBER[worse]) + (worse === 1 ? ' time' : ' times')} it fell further than from here to the strike.` : past.some(x => x.move == null && Math.abs(x.under) > under) ? '' : ' It never fell as far as from here to the strike.') : ''}` };
}
const cap = s => s[0].toUpperCase() + s.slice(1);

/** The companies of a list whose results are expected in the next `days` days, soonest first. A day that has passed without results counts as due any day. rows: [{ k, t, … }], answers: { k: { next, days } }. */
export function calendar(rows, answers, file, today, days = 45) {
  const end = plus(today, days); return rows.map(g => { const a = answers[g.k]; return a?.next && a.next.day <= end ? { g, next: a.next, late: a.next.day < today, past: record(file, g.t, a.days) } : null; }).filter(Boolean).sort((x, y) => (x.next.day < y.next.day ? -1 : x.next.day > y.next.day ? 1 : y.g.v - x.g.v));
}
