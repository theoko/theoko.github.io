// The days the New York Stock Exchange trades from 9:30 AM to 4:00 PM. No DOM.
// Computed from the exchange's rules, so it needs no list for every year. tests/calendar.test.mjs compares it with what the exchange published.

const D = 864e5, ms = iso => Date.parse(iso + 'T00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), dow = date => new Date(ms(date)).getUTCDay();
const day = (y, m, d) => iso(Date.UTC(y, m - 1, d)), move = (date, n) => iso(ms(date) + n * D);
/** The nth Monday, Tuesday and so on of a month. */
const nth = (y, m, weekday, n) => { const first = day(y, m, 1); return move(first, (weekday - dow(first) + 7) % 7 + 7 * (n - 1)); };
/** Western Easter Sunday, after the anonymous Gregorian computus. */
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return day(y, Math.floor(n / 31), n % 31 + 1);
}
/** A holiday on a Saturday is kept on Friday, one on a Sunday on Monday. */
const kept = date => move(date, dow(date) === 6 ? -1 : dow(date) === 0 ? 1 : 0);
// Closed for a day of mourning. Such days are announced a week or two ahead and follow no rule.
const MOURNING = ['2018-12-05', '2025-01-09'];

const years = new Map();
function year(y) {
  if (years.has(y)) return years.get(y); const shut = new Map(), short = new Map(), jan1 = day(y, 1, 1), thanks = nth(y, 11, 4, 4), july3 = day(y, 7, 3), eve = day(y, 12, 24), workday = date => dow(date) > 0 && dow(date) < 6;
  if (dow(jan1) !== 6) shut.set(kept(jan1), 'New Year’s Day');   // on a Saturday it is not moved to the year before
  shut.set(nth(y, 1, 1, 3), 'Martin Luther King Jr. Day').set(nth(y, 2, 1, 3), 'Washington’s Birthday').set(move(easter(y), -2), 'Good Friday').set(move(nth(y, 6, 1, 1), -7), 'Memorial Day');
  if (y >= 2022) shut.set(kept(day(y, 6, 19)), 'Juneteenth');
  shut.set(kept(day(y, 7, 4)), 'Independence Day').set(nth(y, 9, 1, 1), 'Labor Day').set(thanks, 'Thanksgiving').set(kept(day(y, 12, 25)), 'Christmas');
  for (const d of MOURNING) if (d.startsWith(y)) shut.set(d, 'a day of mourning');
  for (const [d, why] of [[july3, 'the day before Independence Day'], [move(thanks, 1), 'the day after Thanksgiving'], [eve, 'Christmas Eve']]) if (workday(d) && !shut.has(d)) short.set(d, why);
  years.set(y, { shut, short }); return years.get(y);
}
const weekday = date => dow(date) > 0 && dow(date) < 6;
/** Why the exchange is closed on a weekday, or null. */
export const holiday = date => (weekday(date) && year(+date.slice(0, 4)).shut.get(date)) || null;
/** Why it closes at 1 PM, or null. */
export const half = date => (weekday(date) && year(+date.slice(0, 4)).short.get(date)) || null;
/** A session as the rules here need it: a weekday with the full six and a half hours. */
export const isSession = date => weekday(date) && !holiday(date) && !half(date);
/** What a visitor should know about a weekday without a full session, or nothing. */
export const about = date => (holiday(date) ? `Today the New York market is closed for ${holiday(date)}. ` : half(date) ? `Today, ${half(date)}, the New York market closes at 1\u00a0PM. The rule needs a full session, so today does not count. ` : '');
/** The first session after a day. */
export function nextSession(date) { do date = move(date, 1); while (!isSession(date)); return date; }
