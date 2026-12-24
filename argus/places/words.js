// How the page about places writes opening hours. No DOM.
import { parseHours } from './logic.js';
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], at = (l, x) => l.findIndex(y => y.toLowerCase() === x.toLowerCase());
/** "Dec 24-26, 31" as "24-26, 31 Δεκ", in a language that brings its own months. There the day stands first. */
const dated = (s, months) => (months ? s.replace(new RegExp(`\\b(${MONTHS.join('|')})\\s+(\\d{1,2}(?:\\s*[-,]\\s*\\d{1,2}(?![\\d:]))*)`, 'gi'), (_, m, d) => `${d} ${months[at(MONTHS, m)]}`) : s);
/** Opening hours with the days in the words of the reader, and "17:00+" as an hour from which it is open. A text in another notation stays as somebody wrote it. */
export const hoursIn = (hours, days, w) => (!parseHours(hours) ? hours : /^24\/7$/.test(hours.trim()) ? w.always : dated(hours, w.months).replace(/\b(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH|off|closed)\b/gi, x => days[at(DAYS, x)] || w[x.toUpperCase()] || w.shut).replace(/(?<![-–\d]\s*)(\d{1,2}:\d\d)\+/g, `${w.from} $1`).replace(/,\s*/g, ', '));
