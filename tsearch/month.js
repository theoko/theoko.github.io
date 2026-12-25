// The calendar of a month or of a whole year, with the public holidays of the visitor's country. No DOM and no network.
import { MONTHS } from './calendar.js';
import { at, plus } from './days.js';
import { here } from './dayoff.js';
import { fold } from './figures.js';
import { LANDS, holidays, weekday } from './lands.js';

const NAME = `(?:${MONTHS.map(m => `(${m.source.slice(4, -2)})`).join('|')})`, YEAR = '(20\\d\\d|this year|next year|του χρονου|φετοσ|φετινο)', WITH = '(?: (?:with|and) (?:the )?(?:public |bank |national )?(?:holidays|days off)| (?:με|και) (?:τισ )?(?:αργιεσ|εορτεσ|γιορτεσ))?';
const WHEN = `(?:(this month|next month|(?:τον |του )?επομενου? μηνα|(?:αυτου? )?(?:του |τον )?μηνα)|(?:the )?(?:month of )?(?:του |τον |μηνασ |μηνα )?${NAME}(?: (?:of )?(?:του )?${YEAR})?|(?:the )?(?:year )?(?:του |ετουσ )?${YEAR})`;
const ASKS = [new RegExp(`^(?:(?:show|the|a|my|blank|monthly|yearly|printable|print|full) )*calendar${WITH}(?:(?: (?:for|of|in))? ${WHEN})?${WITH}$`), new RegExp(`^(?:(?:show|the|a|blank|printable|print|full) )*${WHEN} (?:(?:monthly|yearly|month|year|blank|printable) )?calendar${WITH}$`), new RegExp(`^(?:το )?(?:(?:μηνιαιο|ετησιο) )?ημερολογιο${WITH}(?:(?: για)? ${WHEN})?${WITH}$`), new RegExp(`^${WHEN} ημερολογιο${WITH}$`)];

/** "calendar january 2027" -> { el, land, year, month }, with month 0 for a whole year, or null. `home`: the country of the visitor, or ''. A question in Greek is about Greece, or about Cyprus for somebody there. */
export function month(text, today, home = here()) {
  const s = fold(String(text).normalize('NFC')).replace(/[?;.!,/\u037e]+/gu, ' ').replace(/(\d)-(?=\d)/g, '$1 ').replace(/\s+/g, ' ').trim(); if (s.length > 70 || !/calendar|ημερολογιο/.test(s)) return null;
  const m = ASKS.map(re => re.exec(s)).find(Boolean); if (!m) return null;
  const el = /[α-ω]/.test(s), [y, now] = today.split('-').map(Number), said = m.slice(1), span = said[0], i = said.slice(1, 13).findIndex(Boolean), word = said[13] || said[14], year = !word ? 0 : /^2/.test(word) ? +word : /next|χρονου/.test(word) ? y + 1 : y;
  if (year && (year < 2000 || year > 2099)) return null;
  const made = (year, month) => ({ el, land: el ? (home === 'CY' ? 'CY' : 'GR') : home, year, month });
  if (i >= 0) return made(year || (i + 1 < now ? y + 1 : y), i + 1); if (year) return made(year, 0); // a month without a year is the next one of its name
  const next = /next|επομεν/.test(span || ''); return next ? made(now === 12 ? y + 1 : y, now === 12 ? 1 : now + 1) : made(y, now);
}

/** Where the week begins on the calendars of a country: on Sunday in the United States, on Monday in Europe. */
export const firstDay = land => (land === 'US' ? 0 : 1);
/** The weeks of a month, each with seven days, '' where a day belongs to the month before or after it. */
export function weeks(year, month, first = 1) {
  const from = at(year, month, 1), lead = (weekday(from) - first + 7) % 7, n = new Date(Date.UTC(year, month, 0)).getUTCDate(), all = [...Array(lead).fill(''), ...Array.from({ length: n }, (_, i) => plus(from, i))]; while (all.length % 7) all.push('');
  return Array.from({ length: all.length / 7 }, (_, i) => all.slice(i * 7, i * 7 + 7));
}
/** The public holidays of a month, or with month 0 of the year. None without a country. */
export const free = ({ land, year, month }) => (LANDS[land] ? holidays(land, year).filter(r => +r.date.slice(0, 4) === year && (!month || +r.date.slice(5, 7) === month)) : []);
