// "When is the next Fed meeting", "πότε συνεδριάζει η ΕΚΤ", "CPI dates 2027": the days on which central banks decide and two American reports come out. No DOM and no network.
import { daysOf } from '../0dte/news.js';
import { fold } from './figures.js';
import { clock, dayIn, moment } from './zones.js';

export const READ = '2026-12-24';
const days = o => Object.entries(o).flatMap(([y, l]) => l.split(' ').map(d => `${y}-${d}`)), NY = 'America/New_York';
/** `years`: the years whose list is whole. `soft`: the first year that its source calls tentative or provisional. `then`: when the press conference starts. */
export const RELEASES = {
  fed: { en: ['Federal Reserve', 'The next decision of the Federal Reserve on interest rates'], el: ['Fed', 'Η επόμενη απόφαση της Fed για τα επιτόκια'], at: 840, then: 870, zone: NY, town: ['New York', 'Νέα Υόρκη'], days: daysOf('fed'), years: [2022, 2027], soft: 2027, two: true, from: ['Federal Reserve', 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm'], more: { 2027: ['There are seven decisions in 2027. The meeting of October 26 and 27 is about strategy.', 'Το 2027 οι αποφάσεις είναι επτά. Η συνεδρίαση στις 26 και 27 Οκτωβρίου αφορά τη στρατηγική.'] } },
  ecb: { en: ['European Central Bank', 'The next decision of the European Central Bank on interest rates'], el: ['ΕΚΤ', 'Η επόμενη απόφαση της ΕΚΤ για τα επιτόκια'], at: 855, then: 885, zone: 'Europe/Berlin', town: ['Frankfurt', 'Φρανκφούρτη'], days: days({ 2026: '02-05 03-19 04-30 06-11 07-23 09-10 10-29 12-17', 2027: '02-04 03-18 04-29 06-10 07-22 09-09 10-28 12-16', 2028: '02-03 03-23 05-04 06-08 07-20 09-07 10-12 12-07' }), years: [2026, 2028], two: true, from: ['European Central Bank', 'https://www.ecb.europa.eu/press/calendars/mgcgc/html/index.en.html'] },
  boe: { en: ['Bank of England', 'The next decision of the Bank of England on interest rates'], el: ['Τράπεζα της Αγγλίας', 'Η επόμενη απόφαση της Τράπεζας της Αγγλίας για τα επιτόκια'], at: 720, zone: 'Europe/London', town: ['London', 'Λονδίνο'], days: days({ 2026: '02-05 03-19 04-30 06-18 07-30 09-17 11-05 12-17', 2027: '02-04 03-18 04-29 06-17 07-29 09-16 11-04 12-16', 2028: '02-03 03-09 04-27 06-15 08-03 09-21 11-02 12-14' }), years: [2026, 2028], soft: 2028, from: ['Bank of England', 'https://www.bankofengland.co.uk/monetary-policy/upcoming-mpc-dates'] },
  cpi: { en: ['US consumer prices (CPI)', 'The next consumer price index of the United States'], el: ['Πληθωρισμός ΗΠΑ (CPI)', 'Ο επόμενος δείκτης τιμών καταναλωτή των ΗΠΑ'], at: 510, zone: NY, town: ['New York', 'Νέα Υόρκη'], days: daysOf('cpi'), years: [2022, 2027], from: ['Bureau of Labor Statistics', 'https://www.bls.gov/schedule/news_release/cpi.htm'], more: { 2025: ['The index of October 2025 never came out, because of the shutdown.', 'Ο δείκτης του Οκτωβρίου 2025 δεν βγήκε ποτέ, γιατί οι υπηρεσίες ήταν κλειστές.'] } },
  jobs: { en: ['US jobs report', 'The next jobs report of the United States'], el: ['Απασχόληση ΗΠΑ', 'Τα επόμενα στοιχεία για την απασχόληση στις ΗΠΑ'], at: 510, zone: NY, town: ['New York', 'Νέα Υόρκη'], days: daysOf('jobs'), years: [2022, 2027], from: ['Bureau of Labor Statistics', 'https://www.bls.gov/schedule/news_release/empsit.htm'], more: { 2025: ['The report of October 2025 never came out, because of the shutdown.', 'Τα στοιχεία του Οκτωβρίου 2025 δεν βγήκαν ποτέ, γιατί οι υπηρεσίες ήταν κλειστές.'] } },
};

const WHO = [
  ['fed', /(?:^| )(?:(?:us|u s|american) )?(?:fomc|fed'?s?|federal reserve(?: bank)?|φεντ|ομοσπονδιακησ? τραπεζασ?)(?: (?:τησ αμερικησ|των ηπα))?(?= |$)/],
  ['ecb', /(?:^| )(?:ecb'?s?|european central bank|εκτ|ευρωπαικησ? κεντρικησ? τραπεζασ?)(?= |$)/], ['boe', /(?:^| )(?:boe'?s?|bank of england|boe mpc|τραπεζασ? τησ αγγλιασ)(?= |$)/],
  ['cpi', /(?:^| )(?:(?:us|u s|american) )?(?:cpi|consumer price index|inflation (?:report|data|numbers|figures))(?: (?:στην αμερικη|τησ αμερικησ|των ηπα|στισ ηπα|ηπα))?(?= |$)|(?:^| )(?:us|u s|american) inflation(?= |$)|(?:^| )(?:(?:ο |του )?δεικτησ? τιμων καταναλωτη|πληθωρισμοσ?υ?) (?:στην αμερικη|τησ αμερικησ|των ηπα|στισ ηπα|ηπα)(?= |$)/],
  ['jobs', /(?:^| )(?:(?:us|u s|american) )?(?:jobs (?:report|data|numbers|day)|employment (?:report|situation|data)|non ?farm payrolls?|nfp|payrolls report)(?: (?:στην αμερικη|τησ αμερικησ|των ηπα|στισ ηπα|ηπα))?(?= |$)|(?:^| )(?:τα )?στοιχεια (?:για την |τησ )?απασχολησ(?:η|ησ) (?:στην αμερικη|τησ αμερικησ|των ηπα|στισ ηπα|ηπα)(?= |$)/],
];
// Every other word of the question has to be one of these, so that "fed rate cut", "ecb president" and "uk cpi" stay searches.
const FILL = new Set('when is are the next upcoming date dates of meeting meetings decision decisions rate rates interest announcement announcements report reports release released releases schedule calendar does do will meet meets decide decides announce announces come comes out again for in on data be published publish list all day days time what at and year ποτε ειναι η ο το τα οι του τησ των την τον στην επομενη επομενο επομενεσ επομενα συνεδριαση συνεδριασησ συνεδριασεισ συνεδριαζει συνεδριασει αποφαση αποφασεισ αποφασιζει για επιτοκια επιτοκιων ανακοινωση ανακοινωσεισ ανακοινωνει ανακοινωνεται ανακοινωνονται βγαινει βγαινουν δημοσιευεται δημοσιευονται ημερομηνια ημερομηνιεσ ημερολογιο ξανα τι ωρα θα ολεσ'.split(' '));
const TOLD = /(?:^| )(?:when|next|upcoming|dates?|schedule|calendar|meetings|decisions|what time|ποτε|επομεν(?:η|ο|εσ|α)|ημερομηνι(?:α|εσ)|ημερολογιο|συνεδριασεισ|αποφασεισ|τι ωρα)(?= |$)/;

/** What asks for the one before: "last fed meeting", "when was the ECB decision", «πότε ήταν η τελευταία συνεδρίαση». The number that came out is another question, so "latest cpi" stays a search. */
const GONE = /(?:^| )(?:last|latest|(?:the )?most recent|previous|when (?:was|were|did)|τελευται(?:α|ο|οσ|εσ|ων)|προηγουμεν(?:η|ο|οσ|α|εσ)|ποτε (?:ηταν|βγηκε|βγηκαν|συνεδριασε|αποφασισε|εγινε|ανακοινωσε|ανακοινωθηκε|ανακοινωθηκαν))(?= |$)/, SAID = /(?:^| )(?:when|date|meet|meeting|decision|decide|announcement|announce|report|data|numbers|release|released|published|ποτε|συνεδριαση|αποφαση|ανακοινωση|ημερομηνια)(?= |$)/;
for (const w of 'last latest most recent previous was were did held happen take place τελευταια τελευταιο τελευταιοσ τελευταιεσ τελευταιων προηγουμενη προηγουμενο προηγουμενοσ προηγουμενα προηγουμενεσ ηταν βγηκε βγηκαν συνεδριασε αποφασισε εγινε ανακοινωσε ανακοινωθηκε ανακοινωθηκαν'.split(' ')) FILL.add(w);
/** "Fed meeting" alone asks for the next one too. */
const BARE = /^(?:(?:interest )?(?:rate )?(?:meeting|decision)|(?:η )?συνεδριαση(?: τησ)?)$/;

/** The question behind a search: { who, ask: `next`, `last`, `list` or `is`, year, date, el }, or null. */
export function releases(text, today) {
  let s = fold(String(text)).replace(/['’]s\b(?= next| rate)/g, '').replace(/[?;!.,:\u037e]+/g, ' ').replace(/when['’]?s\b/, 'when is').replace(/what['’]?s\b/, 'what is').replace(/-/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 6 || s.length > 90) return null;
  const hit = WHO.map(([who, re]) => [who, re.exec(s)]).find(x => x[1]); if (!hit) return null; const [who, m] = hit, R = RELEASES[who], el = /[α-ω]/.test(s), now = +today.slice(0, 4); s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim();
  let year = 0, near = null; s = s.replace(/(?:^| )(20\d\d|this year|next year|last year|φετοσ|του χρονου|περσι|περυσι)(?= |$)/, (a, y) => { year = /^2/.test(y) ? +y : /next|χρονου/.test(y) ? now + 1 : /last|περ/.test(y) ? now - 1 : now; return ''; }).replace(/(?:^| )(today|tomorrow|σημερα|αυριο)(?= |$)/, (a, w) => { near = /today|σημερα/.test(w) ? 0 : 1; return ''; }).trim();
  const rest = s.replace(/(?:^| )(?:is there an?|is it|εχει|υπαρχει)(?= |$)/, '').trim(); if (rest.split(' ').some(w => w && !FILL.has(w))) return null;
  if (near != null) return { who, ask: 'is', date: new Date(Date.parse(today) + near * 864e5).toISOString().slice(0, 10), el };
  if (year) return year >= R.years[0] && year <= R.years[1] ? { who, ask: 'list', year, el } : null; if (GONE.test(` ${s}`) && !/(?:^| )(?:next|upcoming|επομεν\S*)(?= |$)/.test(s)) return SAID.test(` ${s}`) || /(?:report|data|numbers|figures|payrolls)/.test(m[0]) ? { who, ask: 'last', el } : null; if (!TOLD.test(` ${s}`) && !(who !== 'cpi' && who !== 'jobs' && BARE.test(s))) return null;
  if (/(?:^| )(?:dates|schedule|calendar|meetings|decisions|releases|ημερομηνιεσ|ημερολογιο|συνεδριασεισ|αποφασεισ)(?= |$)/.test(s) && !/next|επομεν/.test(s)) { const y = R.days.some(d => d.startsWith(now) && d >= today) ? now : now + 1; return y <= R.years[1] ? { who, ask: 'list', year: y, el } : null; }
  return R.days.at(-1) >= today ? { who, ask: 'next', el } : null;
}

const here = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };
const dayName = (d, el, year) => new Date(d + 'T12:00Z').toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', ...(year && { year: 'numeric' }) });
const hour = (min, el) => (min === 720 ? (el ? '12 το μεσημέρι' : '12 noon') : el ? clock(min).replace('AM', 'π.μ.').replace('PM', 'μ.μ.') : clock(min));
/** The hour of a release where the visitor is, with the day when it is another one. Empty where the clocks agree. */
export function local(who, date, zone = here(), el = false) {
  const R = RELEASES[who]; if (!zone) return ''; let at, day, min; try { at = moment(date, R.at, R.zone); day = dayIn(zone, at); min = Math.round((at - moment(day, 0, zone)) / 6e4); } catch { return ''; }
  if (day === date && min === R.at) return ''; return `${hour(min, el)}${day === date ? '' : el ? `, ${dayName(day, el)},` : ` on ${dayName(day, el)}`} ${el ? 'στη δική σου ώρα' : 'your time'}`;
}
/** The answer in words: { label, ask, answer, lines, rows, source, note }. rows: the days of a list, { text, past }. */
export function answerRelease({ who, ask, year, date, el }, today, zone = here(), at = Date.parse(today + 'T23:59Z')) {
  const R = RELEASES[who], t = (en, gr) => (el ? gr : en), [name, title] = el ? R.el : R.en, now = +today.slice(0, 4), later = R.days.filter(d => d >= today), full = d => dayName(d, el, +d.slice(0, 4) !== now), n = Math.round((Date.parse(later[0]) - Date.parse(today)) / 864e5), far = n === 0 ? t('today', 'σήμερα') : n === 1 ? t('tomorrow', 'αύριο') : t(`in ${n} days`, `σε ${n} ημέρες`);
  const time = d => { const l = local(who, d, zone, el), town = t(`at ${hour(R.at)}, ${R.town[0]} time`, `στις ${hour(R.at, true)}, ώρα ${R.town[1].replace(/^Νέα Υόρκη$/, 'Νέας Υόρκης').replace(/^Φρανκφούρτη$/, 'Φρανκφούρτης').replace(/^Λονδίνο$/, 'Λονδίνου')}`); return l ? `${town} (${l})` : town; };
  const press = R.then && t(`The press conference starts half an hour later.`, 'Μισή ώρα μετά αρχίζει η συνέντευξη Τύπου.'), two = R.two && t('The meeting begins the day before.', 'Η συνεδρίαση αρχίζει την προηγούμενη μέρα.'), soft = y => R.soft && y >= R.soft && t(`The ${name} has not confirmed the days of ${R.soft} yet.`, `Οι ημέρες του ${R.soft} δεν είναι ακόμα οριστικές.`);
  const source = [R.from[0], R.from[1]], base = { label: name, source, ends: R.years[1] };
  if (ask === 'list') { const l = R.days.filter(d => d.startsWith(year)); return { ...base, label: `${name}, ${year}`, ask: t(`${who === 'cpi' || who === 'jobs' ? 'Days of publication' : 'Decisions'} in ${year}`, `${who === 'cpi' || who === 'jobs' ? 'Ημέρες δημοσίευσης' : 'Αποφάσεις'} του ${year}`), answer: String(l.length), rows: l.map(d => ({ text: dayName(d, el), past: d < today })), lines: [t(`Always ${time(l[0]).split(' (')[0]}.`, `Πάντα ${time(l[0]).split(' (')[0]}.`), two, soft(year), R.more?.[year]?.[el ? 1 : 0]].filter(Boolean) }; }
  if (ask === 'last') {
    const d = R.days.filter(x => moment(x, R.at, R.zone) <= at).at(-1); if (!d) return null; const n = Math.round((Date.parse(today) - Date.parse(d)) / 864e5), ago = n < 1 ? t('today', 'σήμερα') : n === 1 ? t('yesterday', 'χθες') : t(`${n} days ago`, `πριν από ${n} ημέρες`), then = R.days.find(x => x > d);
    return { ...base, ask: title.replace('The next', 'The last').replace('Η επόμενη', 'Η τελευταία').replace('Ο επόμενος', 'Ο τελευταίος').replace('Τα επόμενα', 'Τα τελευταία'), answer: full(d), lines: [`${time(d)[0].toUpperCase()}${time(d).slice(1)}, ${ago}.`, then && t(`The next one is on ${full(then)}.`, `Η επόμενη φορά είναι ${full(then)}.`)].filter(Boolean) };
  }
  if (!later.length) return null;
  const short = d => new Date(d + 'T12:00Z').toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', ...(d.slice(0, 4) !== later[0].slice(0, 4) && { year: 'numeric' }) }), after = later.slice(1, 4).map(short), rest = [press, two, after.length && t(`After it: ${after.join(', ')}.`, `Μετά: ${after.join(', ')}.`), soft(+later[0].slice(0, 4))].filter(Boolean);
  if (ask === 'is') { const yes = R.days.includes(date), day = dayName(date, el); return { ...base, ask: `${name}, ${day}`, answer: yes ? t('Yes', 'Ναι') : t('No', 'Όχι'), lines: yes ? [`${time(date)[0].toUpperCase()}${time(date).slice(1)}.`, press].filter(Boolean) : [t(`The next one is on ${full(later[0])}, ${time(later[0])}.`, `Η επόμενη φορά είναι ${full(later[0])}, ${time(later[0])}.`), soft(+later[0].slice(0, 4))].filter(Boolean) }; }
  return { ...base, ask: title, answer: full(later[0]), lines: [`${time(later[0])[0].toUpperCase()}${time(later[0]).slice(1)}, ${far}.`, ...rest] };
}

/** The card. */
export const releaseCard = ({ say, big, note, link, h }) => ({ release: (q, box, go) => {
  const a = answerRelease(q, q.today, undefined, Date.now()), el = q.el, t = (en, gr) => (el ? gr : en), R = RELEASES[q.who]; box.lang = el ? 'el' : 'en'; const y = q.ask === 'list' ? q.year + 1 : +R.days.find(d => d >= q.today)?.slice(0, 4), name = { fed: t('Fed meetings', 'συνεδριάσεις Fed'), ecb: t('ECB meetings', 'συνεδριάσεις ΕΚΤ'), boe: t('Bank of England meetings', 'συνεδριάσεις Τράπεζας της Αγγλίας'), cpi: t('CPI dates', 'ημερομηνίες CPI ΗΠΑ'), jobs: t('jobs report dates', 'jobs report dates') }[q.who];
  return [a.label.toLocaleUpperCase(el ? 'el-GR' : 'en-US'), say(a.ask), big(a.answer), a.rows?.map(r => h('div', { class: 'in-say', ...(r.past && { style: 'color:var(--dim)' }) }, r.text)), a.lines.map(l => say(l)), y <= R.years[1] && say(h('button', { class: 'linkish', type: 'button', onclick: () => go(`${name} ${y}`) }, t(`All of ${y}`, `Όλες του ${y}`))),
    note(t('The days were read on 24 December 2026 and can still be moved. Source: ', 'Οι ημερομηνίες διαβάστηκαν στις 24 Δεκεμβρίου 2026 και μπορεί να αλλάξουν. Πηγή: '), link(a.source[1], a.source[0]), '.')];
} });
