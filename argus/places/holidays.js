// Public holidays, for opening hours. Worked out from the rules, so no list is needed for every year. The rules of nine countries of Europe are those of tsearch/lands.js. No DOM here.
import { pascha } from '../../greek-events/feasts.js';
import { LANDS, holidays, landOf } from '../../tsearch/lands.js';
const D = 864e5, ms = iso => Date.parse(iso + 'T00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), day = (y, m, d) => iso(Date.UTC(y, m - 1, d)), dow = date => new Date(ms(date)).getUTCDay();
export const move = (date, n) => iso(ms(date) + n * D);
/** The nth Monday (1), Tuesday (2) and so on of a month. With n = 0 the last one of the month before. */
const nth = (y, m, weekday, n) => { const first = day(y, m, 1); return move(first, (weekday - dow(first) + 7) % 7 + 7 * (n - 1)); };
/** Easter Sunday of the western churches, after the anonymous Gregorian computus. */
export function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return day(y, Math.floor(n / 31), n % 31 + 1); }

const XMAS = ['Christmas Day', 'Χριστούγεννα'], NEW = ['New Year’s Day', 'Πρωτοχρονιά'], GOOD = ['Good Friday', 'Μεγάλη Παρασκευή των δυτικών'], BOXING = ['Boxing Day', 'η επομένη των Χριστουγέννων'], THANKS = ['Thanksgiving', 'Ημέρα των Ευχαριστιών'], EASTER = ['Easter Sunday', 'Κυριακή του Πάσχα'], WESTERN = ['Easter Sunday', 'Πάσχα των δυτικών'], MAY = ['May Day', 'Πρωτομαγιά'], SECOND = ['the second day of Christmas', 'η δεύτερη μέρα των Χριστουγέννων'];
/** The countries whose rules come from tsearch/lands.js. On Easter Sunday the hours of an ordinary Sunday say little in all of them. */
const EUROPE = ['GR', 'CY', 'IE', 'DE', 'FR', 'IT', 'BE', 'AT', 'PT'], sunday = (y, c) => (LANDS[c].east ? [pascha(y), EASTER] : [easter(y), WESTERN]);
/** The days that a country gives for a year, without those that not everyone has. */
const listed = (y, c) => holidays(c, y).filter(r => r.how !== 'some');
/** When a holiday of these countries falls on a weekend, a weekday after it is one too. */
const after = (l, dates) => { const have = new Set(dates); for (const d of dates) if (dow(d) % 6 === 0) { let x = d; do x = move(x, 1); while (dow(x) % 6 === 0 || have.has(x)); have.add(x); l.push(x); } return l; };
const RULES = {
  US: y => [nth(y, 1, 1, 3), nth(y, 2, 1, 3), nth(y, 6, 1, 0), day(y, 6, 19), day(y, 7, 4), nth(y, 9, 1, 1), nth(y, 10, 1, 2), day(y, 11, 11), nth(y, 11, 4, 4)],
  GB: y => after([move(easter(y), -2), move(easter(y), 1), nth(y, 5, 1, 1), nth(y, 6, 1, 0), nth(y, 9, 1, 0), day(y, 12, 26)], [day(y, 1, 1), day(y, 12, 25), day(y, 12, 26)]),
  CA: y => [move(easter(y), -2), move(day(y, 5, 25), -((dow(day(y, 5, 25)) + 6) % 7 || 7)), day(y, 7, 1), nth(y, 9, 1, 1), nth(y, 10, 1, 2)],
  AU: y => after([day(y, 1, 26), move(easter(y), -2), move(easter(y), 1), day(y, 4, 25), day(y, 12, 26)], [day(y, 1, 1), day(y, 1, 26), day(y, 12, 25), day(y, 12, 26)]),
  ...Object.fromEntries(EUROPE.map(c => [c, y => [sunday(y, c)[0], ...listed(y, c).map(r => r.date)]])),
};
/** The holidays on which most places close or keep other hours than usual: [day, [English, Greek]]. The first two hold everywhere. */
const QUIET = { US: y => [[nth(y, 11, 4, 4), THANKS]], GB: y => [[day(y, 12, 26), BOXING]], CA: y => [[move(easter(y), -2), GOOD]], AU: y => [[move(easter(y), -2), GOOD]], ...Object.fromEntries(EUROPE.map(c => [c, y => [sunday(y, c), ...(c === 'IE' ? [] : [[day(y, 5, 1), MAY]]), ...(listed(y, c).some(r => r.date === day(y, 12, 26)) ? [[day(y, 12, 26), SECOND]] : [])]])) };
const years = new Map();
function year(y, country) {
  const k = y + country; if (!years.has(k)) years.set(k, { all: new Set([day(y, 1, 1), day(y, 12, 25), ...(RULES[country]?.(y) || [])]), quiet: new Map([[day(y, 1, 1), NEW], [day(y, 12, 25), XMAS], ...(QUIET[country]?.(y) || [])]) }); return years.get(k);
}
/** Whether a day is a public holiday in the whole country. Of a country that is not in the list only Christmas and New Year's Day are known. */
export const isHoliday = (date, country = '') => year(+date.slice(0, 4), country).all.has(date);
/** The name in English and Greek of a holiday on which the usual hours say little, or null. */
export const quiet = (date, country = '') => year(+date.slice(0, 4), country).quiet.get(date) || null;
/** The name of a holiday on which the usual hours of shops and museums say little: every public holiday on the continent of Europe, Greece and Cyprus included, and elsewhere the days of quiet(). */
export function shut(date, country = '') { const y = +date.slice(0, 4), r = country !== 'IE' && EUROPE.includes(country) && listed(y, country).find(r => r.date === date); return quiet(date, country) || (r ? [r.en, r.el] : null); }
const ELSE = { CA: /^canada$|^καναδασ$/, AU: /^australia$|^αυστραλια$/, GR: /^ελλασ$|^hellas$/, US: /^ηνωμενεσ πολιτειεσ (?:τησ )?αμερικησ$|^united states of america$/ }, bare = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').trim();
/** The two letters of a country from its name as a map writes it, in English or Greek, or '' when its holidays are not known here. */
export function countryOf(name) { for (const s of bare(name).split(/ [-/] /)) { const c = landOf(s) || Object.keys(ELSE).find(k => ELSE[k].test(s)); if (c) return c === 'SC' || c === 'NI' ? 'GB' : c; } return ''; }
