// Weekly items that fall on a holiday. A calendar repeats "Dance class, every Friday" on Christmas Day too, because nobody takes that one Friday out. No DOM.
import { quiet } from '../argus/places/holidays.js';
/** A title that already says that something is off. */
const OFF = /(?<!\p{L})(?:closed|cancel\S*|recess|break|no \p{L}+)(?!\p{L})/iu, day = e => e.start.slice(0, 10), WEEK = 7 * 864e5;
export const keyFor = e => `${e.source}|${e.title}|${e.start}`;
/**
 * Map of keyFor(e) to the name of the holiday, in English and Greek, for items that stand at the same hour in at least two other weeks and have no word of their own about the holiday.
 * Services are left alone: they are what a church has on a holiday.
 */
export function doubts(events, country = '') {
  const same = new Map(), out = new Map(), weekly = e => `${e.source}|${e.title}|${e.start.slice(10)}`; for (const e of events) if (!e.allDay) same.set(weekly(e), (same.get(weekly(e)) || new Set()).add(day(e)));
  for (const e of events) {
    if (e.kind === 'service' || e.kind === 'day' || e.allDay || e.added || OFF.test(e.title)) continue; const d = day(e), h = quiet(d, country); if (!h || e.title.toLowerCase().includes(h[0].toLowerCase().replace(/ day$/, ''))) continue;
    if ([...same.get(weekly(e))].filter(x => x !== d && (Date.parse(x) - Date.parse(d)) % WEEK === 0).length > 1) out.set(keyFor(e), h);
  }
  return out;
}
