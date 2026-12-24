// The days on which the United States publishes three pieces of news that are on every trader's calendar, with the minute of the New York day. No DOM.
// The days are those on which the news did come out: in the shutdown of autumn 2025 the CPI and the jobs report of September came late and those of October never came.
import { t95 } from './range.js';

/** Read on this day from the two calendars in KINDS. The Federal Reserve calls the days of 2027 tentative. It revised them in November 2026: seven decisions, and none at the meeting of October. */
export const READ = '2026-12-24', FROM = '2021-02-01', UNTIL = '2027-12-31';
export const KINDS = {
  cpi: { name: 'CPI', long: 'consumer prices (CPI)', min: 510, from: 'Bureau of Labor Statistics', url: 'https://www.bls.gov/schedule/news_release/cpi.htm' },
  jobs: { name: 'Jobs report', long: 'the jobs report', min: 510, from: 'Bureau of Labor Statistics', url: 'https://www.bls.gov/schedule/news_release/empsit.htm' },
  fed: { name: 'Fed decision', long: 'the Fed’s decision on interest rates', min: 840, from: 'Federal Reserve', url: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm' },
};
const DAYS = {
  cpi: {
    2021: '02-10 03-10 04-13 05-12 06-10 07-13 08-11 09-14 10-13 11-10 12-10', 2022: '01-12 02-10 03-10 04-12 05-11 06-10 07-13 08-10 09-13 10-13 11-10 12-13', 2023: '01-12 02-14 03-14 04-12 05-10 06-13 07-12 08-10 09-13 10-12 11-14 12-12',
    2024: '01-11 02-13 03-12 04-10 05-15 06-12 07-11 08-14 09-11 10-10 11-13 12-11', 2025: '01-15 02-12 03-12 04-10 05-13 06-11 07-15 08-12 09-11 10-24 12-18', 2026: '01-13 02-13 03-11 04-10 05-12 06-10 07-14 08-12 09-11 10-14 11-10 12-10',
    2027: '01-13 02-11 03-10 04-13 05-12 06-10 07-14 08-11 09-14 10-14 11-10 12-10',
  },
  jobs: {
    2021: '02-05 03-05 04-02 05-07 06-04 07-02 08-06 09-03 10-08 11-05 12-03', 2022: '01-07 02-04 03-04 04-01 05-06 06-03 07-08 08-05 09-02 10-07 11-04 12-02', 2023: '01-06 02-03 03-10 04-07 05-05 06-02 07-07 08-04 09-01 10-06 11-03 12-08',
    2024: '01-05 02-02 03-08 04-05 05-03 06-07 07-05 08-02 09-06 10-04 11-01 12-06', 2025: '01-10 02-07 03-07 04-04 05-02 06-06 07-03 08-01 09-05 11-20 12-16', 2026: '01-09 02-11 03-06 04-03 05-08 06-05 07-02 08-07 09-04 10-02 11-06 12-04',
    2027: '01-08 02-05 03-05 04-02 05-07 06-04 07-02 08-06 09-03 10-08 11-05 12-03',
  },
  fed: {
    2021: '03-17 04-28 06-16 07-28 09-22 11-03 12-15', 2022: '01-26 03-16 05-04 06-15 07-27 09-21 11-02 12-14', 2023: '02-01 03-22 05-03 06-14 07-26 09-20 11-01 12-13', 2024: '01-31 03-20 05-01 06-12 07-31 09-18 11-07 12-18',
    2025: '01-29 03-19 05-07 06-18 07-30 09-17 10-29 12-10', 2026: '01-28 03-18 04-29 06-17 07-29 09-16 10-28 12-09', 2027: '01-27 03-17 04-28 06-09 07-28 09-15 11-17',
  },
};
/** What a day without any of the three is called. */
export const NONE = 'No such news';
const by = new Map(); for (const [kind, years] of Object.entries(DAYS)) for (const [y, l] of Object.entries(years)) for (const d of l.split(' ')) { const date = `${y}-${d}`; by.set(date, [...(by.get(date) || []), kind]); }
const dates = [...by.keys()].sort();

/** Whether the lists above cover a day. Outside them no news is not "no news", but not known. */
export const known = date => date >= FROM && date <= UNTIL;
/** The kinds of news of a day in the order of the clock: none, one, or on some days CPI and the Fed together. */
export const newsOn = date => by.get(date) || [];
/** Their names in one word group, "CPI and Fed decision", or null. */
export const newsName = date => newsOn(date).map(k => KINDS[k].name).join(' and ') || null;
/** The next day with news, of one kind if it is given, from `date` on, that day included. Null after the end of the lists. */
export const nextNews = (date, kind = null) => { const d = dates.find(x => x >= date && (!kind || by.get(x).includes(kind))); return d ? { date: d, kinds: kind ? [kind] : by.get(d) } : null; };

/** All days of one kind, oldest first. */
export const daysOf = kind => dates.filter(d => by.get(d).includes(kind));

export const clock = min => `${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, '0')} ${min < 720 ? 'AM' : 'PM'}`;
const dayName = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const list = kinds => kinds.map(k => `${KINDS[k].long} at ${clock(KINDS[k].min)}`).join(' and ');
/** One sentence for the page of the day: the news of today, or the next one. Empty after the end of the lists. */
export function notice(date) {
  if (!known(date)) return ''; const now = newsOn(date); if (now.length) return `News today, New York time: ${list(now)}. `;
  const n = nextNews(date); return n ? `The next news day is ${dayName(n.date)}: ${list(n.kinds)}, New York time. ` : '';
}

const GROUPS = [['Any of the three', d => newsOn(d).length > 0], ['CPI', d => newsOn(d).includes('cpi')], ['Jobs report', d => newsOn(d).includes('jobs')], ['Fed decision', d => newsOn(d).includes('fed')], [NONE, d => !newsOn(d).length]];
/** Rows that have a date, in five groups: with any news, with each kind, and without. A day with two kinds counts under both. Rows outside the lists are left out. */
export const split = rows => { const l = rows.filter(r => known(r.date)); return GROUPS.map(([name, is]) => ({ name, rows: l.filter(r => is(r.date)) })); };
/** The difference between the averages of two lists with its 95% range, which does not take both to vary alike (Welch). Null with fewer than 5 values on a side. */
export function gap(a, b) {
  if (a.length < 5 || b.length < 5) return null; const m = l => l.reduce((s, x) => s + x, 0) / l.length, v = (l, k) => l.reduce((s, x) => s + (x - k) ** 2, 0) / (l.length - 1) / l.length, x = m(a), y = m(b), p = v(a, x), q = v(b, y), se = Math.sqrt(p + q);
  if (!(se > 0)) return { gap: x - y, ci: [x - y, x - y] }; const free = (p + q) ** 2 / (p * p / (a.length - 1) + q * q / (b.length - 1)), half = t95(Math.max(1, Math.floor(free))) * se; return { gap: x - y, ci: [x - y - half, x - y + half] };
}
