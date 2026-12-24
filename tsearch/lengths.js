// How long a month, a year or a season is, and how far a month is: "how many days in February 2028", "how many weeks until June", "when does winter end". No DOM.
import { dates } from './calendar.js';
import { fold } from './figures.js';
import { turn } from './moons.js';
import { MONTHS } from './periods.js';

const DAY = 864e5, NAMES = 'January February March April May June July August September October November December'.split(' '), pad = n => String(n).padStart(2, '0'), many = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`;
const gap = (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / DAY), long = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0, monthDays = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(), monthOf = w => MONTHS.findIndex(re => re.test(w)) + 1;
/** Weeks of a year as Europe counts them, by ISO 8601: 53 when it begins on a Thursday, or on a Wednesday in a leap year. */
export const weeksOf = y => { const d = new Date(Date.UTC(y, 0, 1)).getUTCDay(); return d === 4 || (d === 3 && leap(y)) ? 53 : 52; };
const card = (label, ask, answer, ...lines) => ({ kind: 'handy', label, ask, answer, lines: lines.filter(Boolean), note: '' }), nextLeap = y => { while (!leap(y)) y++; return y; };

const SEASONS = [['spring', 'ανοιξη'], ['summer', 'καλοκαιρι'], ['(?:autumn|fall)', 'φθινοπωρο'], ['winter', 'χειμωνα[σ]?']].map(([en, el]) => new RegExp(`^(?:the |η |το |ο |την? |τον? )?(?:${en}|${el})$`)), TITLE = ['Spring', 'Summer', 'Autumn', 'Winter'], local = t => new Date(t).toLocaleDateString('sv');
/** The season that runs on a day or began last, or that begins in a year: { from, to }, both days on the visitor's clock. A winter ends in the next year. */
function season(k, today, year) { const from = y => local(turn(y, k)), y = year || (from(+today.slice(0, 4)) <= today ? +today.slice(0, 4) : +today.slice(0, 4) - 1); return { from: from(y), to: local(turn(k === 3 ? y + 1 : y, (k + 1) % 4)) }; }

/** The answer to a question about a length of time in the calendar, or null. `today` is the visitor's own date, `now` the moment for a question about hours. */
export function lengths(text, today, now = Date.now()) {
  const s = fold(text).replace(/’/g, "'").replace(/[\s?;!.]+$/, '').replace(/\s+/g, ' '), here = +today.slice(0, 4); let m;
  // The days of a month: "days in february", "how many days does june have", "πόσες μέρες έχει ο Φεβρουάριος του 2028"
  if ((m = /^(?:(?:how many|number of) )?days (?:are )?(?:there )?(?:in|of) (?:the month of )?([a-z]+)(?:,? (?:of )?(\d{4}))?$/.exec(s)) || (m = /^how many days (?:does|did|will) ([a-z]+)(?: (\d{4}))? have$/.exec(s)) || (m = /^ποσεσ η?μερεσ (?:εχει|ειχε|θα εχει|ειναι) (?:(?:ο|τον?) )?(?:μηνασ )?([α-ω]+)(?: (?:του )?(\d{4}))?$/.exec(s))) {
    const n = monthOf(m[1]), y = m[2] ? +m[2] : 0; if (n) {
      if (n === 2 && !y) { const next = nextLeap(+today.slice(5, 7) > 2 ? here + 1 : here); return card('CALENDAR', 'February has', '28 days, and 29 in a leap year', `The next February with 29 days is that of ${next}.`); }
      const on = y || here; return card('CALENDAR', `${NAMES[n - 1]}${y ? ` ${y}` : ''} has`, many(monthDays(on, n), 'day'), y && `From ${long(`${y}-${pad(n)}-01`)}, to ${long(`${y}-${pad(n)}-${monthDays(y, n)}`)}.`);
    }
  }
  // The days and weeks of a year: "how many days in 2028", "weeks in 2026", "days in a leap year", "πόσες εβδομάδες έχει το 2026"
  if ((m = /^(?:(?:how many|number of) )?(days|weeks) (?:are )?(?:there )?(?:in|of) (?:the year )?(\d{4}|a leap year|this year)$/.exec(s)) || (m = /^how many (days|weeks) (?:does|did|will) (\d{4}) have$/.exec(s)) || (m = /^ποσεσ (η?μερεσ|ε?βδομαδεσ) (?:εχει|ειχε|θα εχει|ειναι) (?:(?:το|ενα|ο|ενασ|αυτο το) )?(?:ετοσ )?(\d{4}|δισεκτο(?: ετοσ)?|χρονοσ|ετοσ)$/.exec(s))) {
    const weeks = /week|βδομαδ/.test(m[1]), y = /^\d/.test(m[2]) ? +m[2] : m[2] === 'this year' ? here : 0; if (y && (y < 1583 || y > 9999)) return null; const big = /leap|δισεκτο/.test(m[2]);
    if (weeks) return y ? card('CALENDAR', `${y} has`, `${weeksOf(y)} numbered weeks`, `By the count that Europe uses. In days it is 52 weeks and ${many(leap(y) ? 2 : 1, 'day')}.`) : card('CALENDAR', big ? 'A leap year has' : 'A year has', `52 weeks and ${many(big ? 2 : 1, 'day')}`, !big && 'A leap year has 52 weeks and 2 days.');
    return y ? card('CALENDAR', `${y} has`, `${leap(y) ? 366 : 365} days`, leap(y) ? 'It is a leap year: February has 29 days.' : `The next leap year ${y < here ? 'after it was' : 'is'} ${nextLeap(y)}.`) : card('CALENDAR', big ? 'A leap year has' : 'A year has', big ? '366 days' : '365 days, and 366 in a leap year', `The next leap year is ${nextLeap(here + 1)}.`);
  }
  // How far a month is: it begins on its first day.
  if ((m = /^(?:how many )?(days|weeks|months) (?:until|till|to|before) (?:the (?:start|beginning) of )?([a-z]+)(?: (\d{4}))?$/.exec(s)) || (m = /^ποσ(?:εσ|οι) (η?μερεσ|ε?βδομαδεσ|μηνεσ) (?:ειναι |εμειναν |μενουν )?(?:μεχρι|ωσ|εωσ|για) (?:(?:τον?|την?|το) )?([α-ω]+)(?: (?:του )?(\d{4}))?$/.exec(s))) {
    const n = monthOf(m[2]); if (n) { const y = m[3] ? +m[3] : +today.slice(5, 7) < n ? here : here + 1, date = `${y}-${pad(n)}-01`, days = gap(today, date); if (days < 0) return null; if (!/^month|μην/.test(m[1])) return { kind: 'days', date, name: `${NAMES[n - 1]} begins`, days, ...(/week|βδομαδ/.test(m[1]) ? { unit: 'weeks' } : {}) }; return months(today, date, `${NAMES[n - 1]} begins on ${long(date)}:`); }
  }
  // Months and hours to any day that the calendar knows
  if ((m = /^(?:how many )?(months|hours) (?:until|till|to|before) (.+)$/.exec(s)) || (m = /^ποσ(?:οι|εσ) (μηνεσ|ωρεσ) (?:ειναι |εμειναν |μενουν )?(?:μεχρι|ωσ|εωσ|για) (.+)$/.exec(s))) {
    const d = dates(`days until ${m[2]}`, today) || dates(`πόσες μέρες μέχρι ${m[2]}`, today); if (d?.kind !== 'days' || d.days < 1) return null; const what = `${d.name ? `${d.name}, ` : ''}${long(d.date)}:`;
    if (/^(?:months|μηνεσ)$/.test(m[1])) return months(today, d.date, what); const hours = Math.round((+new Date(d.date + 'T00:00') - now) / 36e5); return hours > 0 ? card('DATE', what, many(hours, 'hour'), 'Until the day begins, on your clock.') : null;
  }
  // The season that has begun already, and when one ends
  if ((m = /^when (?:does|do|will|did|is|was) (?:the (first day|start|beginning|end|last day) of )?(.+?)(?: (start|begin|end|over|finish))?(?: (?:in )?(\d{4}))?$/.exec(s)) || (m = /^ποτε ()(?:(?:ξεκιν(?:αει|α|ησε)|αρχι(?:ζει|σε)|μπ(?:αινει|ηκε)|(τελειω(?:νει|σε)|βγαινει)) )(.+?)(?: (?:το )?(\d{4}))?$/.exec(s) || null)) {
    const el = /^ποτε/.test(s), what = el ? m[3] : m[2], k = SEASONS.findIndex(re => re.test(what)), ends = el ? !!m[2] : /^(?:end|last day)$/.test(m[1] || '') || /^(?:end|over|finish)$/.test(m[3] || ''), begins = el ? !m[2] : !ends && !!(m[1] || m[3]); if (k < 0 || !(ends || begins)) return null; const year = m[4] ? +m[4] : 0; if (year && (year < 1583 || year > 3000)) return null;
    let x = season(k, today, year && ends && k === 3 ? year - 1 : year); const on = x.to > today;
    if (ends) { if (!year && !on) x = season(k, today, +x.from.slice(0, 4) + 1); const last = new Date(Date.parse(x.to + 'T00:00Z') - DAY).toISOString().slice(0, 10); return { kind: 'days', date: last, name: `The last day of ${TITLE[k].toLowerCase()}`, days: gap(today, last), note: `${TITLE[(k + 1) % 4]} begins on ${long(x.to)}, by the sun and north of the equator.` }; }
    // Only while it runs, or for a question about the past. Before that the calendar has the next one.
    if (year || !(on || /^when (?:did|was)|^ποτε (?:ξεκινησε|αρχισε|μπηκε)/.test(s)) || /^when will/.test(s)) return null; return { kind: 'days', date: x.from, name: `${on ? 'This' : 'The last'} ${TITLE[k].toLowerCase()} began`, days: gap(today, x.from), note: `${on ? `It ends when ${TITLE[(k + 1) % 4].toLowerCase()} begins, on ${long(x.to)}. ` : ''}By the sun, north of the equator.` };
  }
  return null;
}
/** Whole months and the days that are left. */
function months(from, to, what) {
  const [a, b] = [from, to].map(d => d.split('-').map(Number)); let n = (b[0] - a[0]) * 12 + b[1] - a[1]; const at = k => { const t = a[0] * 12 + a[1] - 1 + k, y = Math.floor(t / 12), m = t % 12 + 1; return `${y}-${pad(m)}-${pad(Math.min(a[2], monthDays(y, m)))}`; }; if (at(n) > to) n--; const left = gap(at(n), to);
  return card('DATE', what, [n && many(n, 'month'), (left || !n) && many(left, 'day')].filter(Boolean).join(' and '), `${many(gap(from, to), 'day')} in all.`);
}
