// Questions about days: how many until or since one, between two, which day of the week, the feasts that move, name days, and when the clocks change. No DOM.
import { pascha } from '../greek-events/feasts.js';
import { amount, fold, greek } from './figures.js';
import { nameDays, whoHas } from './namedays.js'; import { bell } from './bell.js'; import { exchanges } from './exchanges.js';
import { MOONS } from './moons.js';
import { MORE, saint } from './more-days.js';
import { DAY, at, iso, nth, plus, utc, western } from './days.js'; import { dayName, tongue } from './tongue.js';

const gap = (a, b) => Math.round((utc(b) - utc(a)) / DAY), real = d => (!Number.isNaN(utc(d)) && iso(utc(d)) === d ? d : null);
/** The same day some months later, or the last one of a shorter month. */
const months = (d, n) => { const [y, m, day] = d.split('-').map(Number), k = y * 12 + m - 1 + n, yy = Math.floor(k / 12), mm = k - yy * 12 + 1; return at(yy, mm, Math.min(day, new Date(Date.UTC(yy, mm, 0)).getUTCDate())); };

export const MONTHS = ['jan|january|ιανουαριοσ?|ιανουαριου|γεναρησ?', 'feb|february|φεβρουαριοσ?|φεβρουαριου|φλεβαρησ?', 'mar|march|μαρτιοσ?|μαρτιου|μαρτησ?', 'apr|april|απριλιοσ?|απριλιου|απριλησ?', 'may|μαιοσ?|μαιου|μαησ?', 'jun|june|ιουνιοσ?|ιουνιου|ιουνησ?', 'jul|july|ιουλιοσ?|ιουλιου|ιουλησ?', 'aug|august|αυγουστοσ?|αυγουστου', 'sep|sept|september|σεπτεμβριοσ?|σεπτεμβριου|σεπτεμβρησ?', 'oct|october|οκτωβριοσ?|οκτωβριου|οκτωβρησ?', 'nov|november|νοεμβριοσ?|νοεμβριου|νοεμβρησ?', 'dec|december|δεκεμβριοσ?|δεκεμβριου|δεκεμβρησ?'].map(re => new RegExp(`^(?:${re})$`));
const WEEK = ['sunday|κυριακη', 'monday|δευτερα', 'tuesday|τριτη', 'wednesday|τεταρτη', 'thursday|πεμπτη', 'friday|παρασκευη', 'saturday|σαββατο'].map(re => new RegExp(`^(?:${re})$`));
// Feasts that both churches keep, as days from Easter.
const MOVES = [['easter(?: sunday)?|πασχα|pascha', 0, 'Easter'], ['palm sunday|κυριακη των βαιων', -7, 'Palm Sunday'], ['(?:holy|maundy|great) thursday|μεγαλη πεμπτη', -3, 'Holy Thursday'], ['(?:good|holy|great) friday|μεγαλη παρασκευη', -2, 'Good Friday'], ['(?:holy|great) saturday|μεγαλο σαββατο', -1, 'Holy Saturday'], ['easter monday|δευτερα του πασχα', 1, 'Easter Monday'], ['ascension(?: day)?|(?:τησ )?αναληψ(?:η|εωσ)', 39, 'Ascension'], ['pentecost(?: sunday)?|whitsun|(?:τησ )?πεντηκοστη(?:σ)?', 49, 'Pentecost'], ['whit monday|(?:monday of )?(?:the )?holy spirit(?: monday)?|(?:δευτερα )?(?:του )?αγιου πνευματοσ', 50, 'Monday of the Holy Spirit']].map(([re, n, name]) => [new RegExp(`^(?:${re})$`), n, name]);
export { at, nth, plus, western };
const orthodox = n => y => plus(pascha(y), n), catholic = n => y => plus(western(y), n), day = (m, d) => y => at(y, m, d), us = (m, d, n, k = 0) => y => plus(nth(y, m, d, n), k);
const FIXED = [
  ['christmas(?: day)?|(?:τα )?χριστουγεννα|(?:των )?χριστουγεννων', day(12, 25), 'Christmas'], ['christmas eve|παραμονη (?:των )?χριστουγεννων', day(12, 24), 'Christmas Eve'], ["new year(?:'?s)?(?: day)?|(?:την )?(?:πρωτοχρονια|νεο ετοσ|νεα χρονια)", day(1, 1), 'New Year’s Day'], ["new year(?:'?s)? eve|(?:the )?end of (?:the )?year|παραμονη (?:τησ )?πρωτοχρονιασ|τελοσ του (?:χρονου|ετουσ)", day(12, 31), 'New Year’s Eve'], ["(?:saint |st\\.? )?valentine(?:'?s)?(?: day)?|(?:του )?αγιου βαλεντινου", day(2, 14), 'Valentine’s Day'], ['halloween', day(10, 31), 'Halloween'], ["(?:saint |st\\.? )patrick(?:'?s)?(?: day)?", day(3, 17), 'Saint Patrick’s Day'],
  ['(?:τον |το )?δεκαπενταυγουστο[συ]?|(?:τησ )?κοιμησ(?:η|εωσ)(?: τησ θεοτοκου)?|(?:the )?dormition', day(8, 15), 'the Dormition, 15 August'], ['ohi day|(?:την )?28η? οκτωβριου|(?:το )?οχι', day(10, 28), 'Ohi Day'], ['25η? μαρτιου|greek independence day|(?:του )?ευαγγελισμου?', day(3, 25), 'Greek Independence Day'], ['epiphany|theophany|(?:τα |των )?(?:αγια )?θεοφαν(?:ε)?ι(?:α|ων)|(?:τα |των )?φωτ(?:α|ων)', day(1, 6), 'Epiphany'], ['(?:την )?πρωτομαγια|may day|international workers.? day', day(5, 1), 'May Day'], ['(?:το )?πολυτεχνειο|17η? νοεμβρη', day(11, 17), 'the anniversary of the Polytechnic uprising'],
  ['clean monday|καθαρ[αη] δευτερα', orthodox(-48), 'Clean Monday'], ['(?:την )?τσικνοπεμπτη|tsiknopempti', orthodox(-59), 'Tsiknopempti'], ['(?:οι |τισ )?αποκριεσ|(?:το )?καρναβαλι(?: (?:τησ )?(?:πατρασ|πατρα|στην πατρα))?|greek carnival|patras carnival|carnival (?:in |of )?patras', orthodox(-49), 'the last Sunday of the Greek Carnival'], ['(?:the )?(?:opening of the )?triodion|(?:το )?τριωδιο', orthodox(-70), 'the opening of the Triodion'], ['lazarus saturday|(?:το )?σαββατο του λαζαρου', orthodox(-8), 'Saturday of Lazarus'], ['ash wednesday', catholic(-46), 'Ash Wednesday'], ['(?:the )?(?:orthodox|great|greek) lent|(?:η )?(?:μεγαλη )?σαρακοστη', orthodox(-48), 'the beginning of Great Lent'], ['(?:the )?(?:beginning of |start of |first day of )?(?:catholic |western )?lent', catholic(-46), 'the beginning of Lent'], ['mardi gras|shrove tuesday|fat tuesday|pancake day|(?:rio|brazil(?:ian)?|venice|new orleans) carnival|carnival (?:in )?(?:rio|brazil|venice)|(?:το )?καρναβαλι (?:του ριο|στο ριο|τησ βενετιασ|στη βενετια)', catholic(-47), 'Mardi Gras'], ['corpus christi', catholic(60), 'Corpus Christi'],
  ['(?:us )?thanksgiving(?: day)?', us(11, 4, 4), 'Thanksgiving in the United States'], ['canadian thanksgiving', us(10, 1, 2), 'Thanksgiving in Canada'], ['black friday', us(11, 4, 4, 1), 'Black Friday'], ['cyber monday', us(11, 4, 4, 4), 'Cyber Monday'], ['(?:us )?labou?r day', us(9, 1, 1), 'Labor Day in the United States'], ['memorial day', us(5, 1, -1), 'Memorial Day in the United States'], ['(?:mlk|martin luther king(?: jr\\.?)?) day', us(1, 1, 3), 'Martin Luther King Day'], ["president'?s'? day", us(2, 1, 3), 'Presidents’ Day'], ['columbus day', us(10, 1, 2), 'Columbus Day'], ['(?:the )?(?:4th|fourth) of july|us independence day', day(7, 4), 'Independence Day of the United States'], ['juneteenth', day(6, 19), 'Juneteenth'], ['veterans day', day(11, 11), 'Veterans Day'],
  ["mother'?s day|(?:η |την )?(?:γιορτη|ημερα) τησ μητερασ", us(5, 0, 2), 'Mother’s Day in Greece and the United States'], ["father'?s day|(?:η |την )?(?:γιορτη|ημερα) του πατερα", us(6, 0, 3), 'Father’s Day in Greece and the United States'],
].map(([re, f, name]) => [new RegExp(`^(?:${re})$`), f, name]);

/** A day in words -> { date, name, set } or null. Without a year it is the next one from today, or with `past` the last one; `set` says that the words fix the year. `el`: the question is in Greek, so Easter is the Orthodox one and 3/4 is in April. */
export function named(words, { today, el, past = false }) {
  let s = words.trim().replace(/^(?:the|την|τη|τον|το|τα|τισ|οι|η|ο)\s+(?=\S)/, ''), m; const fixed = (date, name = '') => date && { date, name, set: true };
  const near = { today: 0, 'σημερα': 0, tomorrow: 1, 'αυριο': 1, 'μεθαυριο': 2, yesterday: -1, 'χθεσ': -1, 'χτεσ': -1 }[s]; if (near !== undefined) return fixed(plus(today, near));
  if (/^\d{4}-\d\d-\d\d$/.test(s)) return fixed(real(s));
  // 25/12/2026 and 25.12.2026 say which number is the month. "3/4/2027" in English does not: April in Britain, March in America.
  if ((m = /^(\d{1,2})([/.])(\d{1,2})\2(\d{4})$/.exec(s))) { const [a, b, y] = [+m[1], +m[3], +m[4]]; return fixed(m[2] === '.' || el || a > 12 || a === b ? real(at(y, b, a)) : b > 12 ? real(at(y, a, b)) : null); }
  const w = WEEK.findIndex(re => re.test(s.replace(/^(?:next|last|this|επομενη|προηγουμενη) /, ''))), now = new Date(utc(today)).getUTCDay(); if (w >= 0) return fixed(plus(today, past ? -((now - w + 7) % 7 || 7) : (w - now + 7) % 7 || 7));
  const year = /[\s,]+(?:in |of |το |του )?(\d{4})$/.exec(s), y = year && +year[1]; if (year) s = s.slice(0, year.index);
  // Nine years, for 29 February around 2100.
  const pick = (f, name = '', note) => { const said = (date, set) => ({ date, name, set, ...(note ? { note: typeof note === 'function' ? note(date, el) : note[el ? 1 : 0] } : {}) }), days = y => [f(y) || []].flat(); if (y !== null) return days(y).length ? said(days(y)[0], true) : null; for (let k = 0; k < 9; k++) { const l = days(+today.slice(0, 4) + (past ? -k : k)).filter(d => (past ? d <= today : d >= today)); if (l.length) return said(past ? l.at(-1) : l[0], false); } return null; };
  const west = /^(?:western|catholic) |^καθολικο /.test(s) || / των καθολικων$/.test(s), east = !west && (el || /^(?:greek|orthodox) |^ορθοδοξο /.test(s)), bare = s.replace(/^(?:(?:greek|orthodox|western|catholic|ορθοδοξο|καθολικο) )+| των καθολικων$/g, ''), move = MOVES.find(([re]) => re.test(bare));
  if (move) { if (y !== null && !(y >= 1583 && y <= 4099)) return null; const [, n, name] = move, o = east || bare === 'pascha'; return pick(o ? orthodox(n) : catholic(n), n ? `${name} in the ${o ? 'Orthodox Church' : 'Western churches'}` : o ? 'Orthodox Easter' : 'Easter in the Western churches'); }
  for (const [re, f, name, note] of [...FIXED, ...MOONS, ...MORE]) if (re.test(s)) return pick(f, name, note);
  const feast = el && saint(s), found = feast && pick(feast[0]); if (found) return { ...found, name: feast[1](found.date).el };
  if ((m = /^(\d{1,2})(?:st|nd|rd|th|η|οσ)?\s+(?:of\s+)?([a-zα-ω]+)\.?$/.exec(s)) || ((m = /^([a-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?$/.exec(s)) && (m = [0, m[2], m[1]])) || ((m = /^(?:first of|πρωτη) ([a-zα-ω]+)$/.exec(s)) && (m = [0, 1, m[1]]))) { const k = MONTHS.findIndex(re => re.test(m[2])); return k < 0 ? null : pick(y => real(at(y, k + 1, +m[1]))); }
  return null;
}

/** These words are counted from today, also at the end of a stretch that began on another day. */
const NEAR = /^(?:today|now|tomorrow|yesterday|σημερα|τωρα|αυριο|μεθαυριο|χθεσ|χτεσ)$/;
const OLD = ['Counted in today’s calendar. Greece kept the Julian one until 1923, so an old Greek date can be 12 or 13 days off.', 'Μετρημένο με το σημερινό ημερολόγιο. Η Ελλάδα είχε το Ιουλιανό έως το 1923, οπότε μια παλιά ελληνική ημερομηνία μπορεί να διαφέρει κατά 12 ή 13 ημέρες.'], STEPS = [[/^(?:days?|η?μερ(?:α|εσ))$/, 'day', (d, n) => plus(d, n)], [/^(?:weeks?|εβδομαδ(?:α|εσ))$/, 'week', (d, n) => plus(d, 7 * n)], [/^(?:months?|μην(?:α|εσ))$/, 'month', months], [/^(?:years?|χρονο|χρονια|ετη)$/, 'year', (d, n) => months(d, 12 * n)]];
/** "90 days", "a week" from a day -> { date, said: "90 days" } or null. */
function step(words, from, sign, count) { const a = amount(words + ' '), l = a && STEPS.find(([re]) => re.test(a.rest.trim())); return l && a.v % 1 === 0 && a.v >= 0 && a.v <= 100000 ? { date: l[2](from, sign * a.v), said: count(a.v, l[1], true) } : null; }
/** When the clocks change: on the last Sundays of March and October in the European Union, on the second Sunday of March and the first of November in the United States. The EU has set its dates up to 2031. */
function clocks(y, today) {
  const eu = y => [{ date: nth(y, 3, 0, -1), way: 'forward' }, { date: nth(y, 10, 0, -1), way: 'back' }], us = y => [{ date: nth(y, 3, 0, 2), way: 'forward' }, { date: nth(y, 11, 0, 1), way: 'back' }], here = +today.slice(0, 4), next = f => (y ? f(y) : [...f(here), ...f(here + 1)].filter(x => x.date >= today).slice(0, 1));
  return (y || here) >= 2007 && (y || here) <= 2031 ? { kind: 'clocks', year: y, eu: next(eu), us: next(us) } : null;
}

const YEAR = /(?:^| )(?:(?:this year|ε?φετοσ)|(next year|του χρονου|τον επομενο χρονο|την επομενη χρονια)|(last year|περσι|περυσι))(?= |$|[?;.!])/, INSIDE = /(?:^| )(?:in|το|on) ((?:19|20)\d\d)(?= |$|[?;.!])/;
/**
 * The answer to a question about days, or null. Kinds: `days` (how far a day is), `on` (which day it is), `span` (between two days), `easter` (a feast in both churches), `names` (the name days of a name), `nameday` (the names of a day), `bell` (the hours of the stock market) and `clocks`.
 */
export function dates(text, today) {
  // "What day is Christmas next year" and "what day does Christmas fall on in 2027" are the same question as "what day is Christmas 2027".
  // "What day was I born, 5 May 1990": the day of the week of that date.
  text = text.replace(/^(?:on )?what day (?:of the week )?(?:was i|were you|was he|was she) born(?: on| if i was born on| if born on)?,?\s+/i, 'what day was ').replace(/^(?:τι|ποια) (?:η)?μ[εέ]ρα (?:της εβδομ[αά]δας )?(?:γενν[ηή]θηκα|γενν[ηή]θηκε)(?: αν γενν[ηή]θηκα)?(?: στις| την| το)?,?\s+/iu, 'τι μέρα ήταν ');
  const s = fold(text), at = (m, year) => asked(`${(s.slice(0, m.index) + s.slice(m.index + m[0].length)).replace(/[\s?;.!]+$/, '').replace(/ (?:falls?|come|be|on|fall on)$/, '').trim()} ${year}`, today), m = YEAR.exec(s), d = (m && at(m, +today.slice(0, 4) + (m[1] ? 1 : m[2] ? -1 : 0))) || asked(text, today); if (d) return d;
  const n = INSIDE.exec(s); return n && at(n, n[1]);
}
function asked(text, today) {
  const s = fold(text).replace(/’/g, "'").replace(/[\s?;!]+$/, ''), el = greek(s), day = (words, past, from = today) => named(words, { today: NEAR.test(words.trim()) ? today : from, el, past }), old = d => (d < '1923-03-01' ? { note: OLD[el ? 1 : 0] } : {}), { count, from: since } = tongue(el); let m, d;
  const { short } = tongue(el), far = (x, unit) => x && { kind: 'days', date: x.date, name: x.name, days: gap(today, x.date), ...(unit ? { unit } : {}), ...old(x.date), ...(x.note ? { note: x.note } : {}) }, on = (date, said, note) => ({ kind: 'on', date, said, days: gap(today, date), ...old(date), ...(note ? { note } : {}) });
  // From one day to another
  if ((m = /^(?:how many |number of )?days (?:(?:are )?(?:there )?between|from) (.+?) (?:and|to|until|till) (.+)$/.exec(s)) || (m = /^ποσεσ η?μερεσ (?:ειναι |εχει )?(?:απο|μεταξυ|αναμεσα)(?: σε)? (.+?) (?:μεχρι|εωσ|ωσ|και|σε) (.+)$/.exec(s))) {
    let a = day(m[1]); const b = a && day(m[2], false, a.date); if (!b) return null;
    // "1 december to 1 march 2027": the first day is the last one before the second.
    if (!a.set && b.set) a = day(m[1], true, b.date); if (!a) return null; const [from, to] = [a.date, b.date].sort(); return { kind: 'span', from, to, days: gap(from, to), ...old(from) };
  }
  // How far a day is
  if ((m = /^(?:how many )?(days|weeks) (?:until|till|to|before|(since)) (.+)$/.exec(s)) || (m = /^(?:how long|countdown)() (?:until|till|to|(since)) (.+)$/.exec(s)) || (m = /^()()(.+) countdown$/.exec(s)) || (m = /^αντιστροφη μετρηση()() (?:(?:για|μεχρι|ωσ|εωσ) )?(.+)$/.exec(s))) return far(day(m[3], !!m[2]), m[1] === 'weeks' ? 'weeks' : '');
  if ((m = /^ποσ(?:εσ|οσ) (η?μερεσ|εβδομαδεσ|καιροσ) (?:ειναι |εμειναν |μενουν |μενει |περασαν |εχουν περασει )?(?:μεχρι|ωσ|εωσ|για|(απο)) (.+)$/.exec(s))) return far(day(m[3], !!m[2]), m[1] === 'εβδομαδεσ' ? 'weeks' : '');
  // "σε πόσες μέρες είναι Χριστούγεννα", "πόσες μέρες θέλουμε για το Πάσχα", "how far away is Easter", "in how many days is Christmas"
  if ((m = /^(?:σε )?ποσ(?:εσ|ο|η) (η?μερεσ|εβδομαδεσ|καιρο|ωρα) (?:ειναι|εχουμε|ερχ(?:εται|ονται)|πεφτ(?:ει|ουν)|θελουμε(?: για| μεχρι)?|θελει(?: για| μεχρι)?|απομενουν(?: για| μεχρι)?) (.+)$/.exec(s)) || (m = /^in how many (days|weeks) (?:is|will it be|does) (.+?)(?: (?:come|start|begin))?$/.exec(s)) || (m = /^how far() (?:away |off )?is (.+?)(?: away)?$/.exec(s)) || (m = /^how many (days|weeks) (?:away|off) is (.+)$/.exec(s)) || (m = /^how many (days|weeks) is (.+?) away$/.exec(s))) { d = far(day(m[2]), /^(?:εβδομαδεσ|weeks)$/.test(m[1]) ? 'weeks' : ''); if (d) return d; }
  // The beginning and the end of the fast: a day of its own each
  if ((m = /^(?:when (?:does|will|did) |ποτε )(?:(?:ξεκιναει|ξεκινα|αρχιζει|(τελειωνει)) )?(?:the |το )?(ramadan|ramazan|ραμαζανι|ραμανταν(?:ι)?)(?: (?:start|begin|(end|finish|(?:be )?over)|ξεκιναει|ξεκινα|αρχιζει|(τελειωνει)))?(?: (?:in )?(\d{4}))?$/.exec(s))) return far(day(`${m[1] || m[3] || m[4] ? 'end of ramadan' : 'ramadan'}${m[5] ? ' ' + m[5] : ''}`));
  // Only the year is asked: "what year was it 25 years ago", "ποια χρονιά ήταν πριν 25 χρόνια"
  if ((m = /^(?:what|which) year (?:was(?: it)?|is|will(?: it)? be|would(?: it)? be)?(?: it)? ?(in )?(\d{1,4}) years(?: (ago)| from now| from today)?$/.exec(s)) || (m = /^(?:ποια χρονια|τι χρονια|ποιο ετοσ|τι ετοσ) (?:ηταν|ειχαμε|θα ειναι|θα εχουμε|ειναι) ()()(?:(?:πριν(?: απο)? (\d{1,4}))|(?:σε|μετα απο) (\d{1,4})) (?:χρονια|ετη)$/.exec(s))) {
    const n = +(m[2] || m[3] || m[4]), back = !!m[3], ahead = m[2] ? !m[3] && (!!m[1] || /from (?:now|today)$/.test(s)) : !!m[4], y = +today.slice(0, 4) + (back ? -n : n); if ((back || ahead) && y > 0) return { kind: 'handy', label: el ? 'ΗΜΕΡΟΜΗΝΙΑ' : 'DATE', ask: el ? (back ? `Πριν από ${n} χρόνια` : `Σε ${n} χρόνια`) : back ? `${n} years ago` : `In ${n} years`, answer: String(y), lines: [], el };
  }
  // Today, and so many days from a day
  if (/^(?:what(?:'s| is) (?:the )?)?(?:the )?(?:date(?: is it)?(?: today)?|today'?s date|current date)$/.test(s) && s !== 'date' && s !== 'the date' || /^what (?:day|date) is (?:it|today|it today)$/.test(s) || /^(?:(?:σημερα )?τι (?:η?μερα|ημερομηνια) (?:ειναι|εχουμε)(?: σημερα)?|(?:ποια ειναι )?(?:η )?(?:σημερινη ημερομηνια|ημερομηνια σημερα))$/.test(s)) return on(today, el ? 'Σήμερα' : 'Today');
  const rest = s.replace(/^(?:what (?:day|date)|what is the date|what will the date be|what was the date|τι (?:μερα|ημερα|ημερομηνια))(?: (?:is it|was it|will it be|is|was|will be|ειναι|θα ειναι|ηταν|εχουμε))?\s+/, ''), asked = rest !== s;
  if ((m = /^(.+?) (?:from (?:now|today)|(?:μετα )?απο (?:σημερα|τωρα))$/.exec(rest)) || (asked && (m = /^(?:in|σε) (.+)$/.exec(rest)))) if ((d = step(m[1], today, 1, count))) return { ...on(d.date, since(1, d.said)), counted: true };
  if ((m = /^(.+?) (?:ago|πριν)$/.exec(rest)) || (m = /^πριν (?:απο )?(.+)$/.exec(rest))) if ((d = step(m[1], today, -1, count))) return { ...on(d.date, since(-1, d.said)), counted: true };
  if ((m = /^(.+?) (?:after|from|μετα(?: απο)?|(before|πριν(?: απο)?)) (.+)$/.exec(rest))) { const from = day(m[3]); if (from && (d = step(m[1], from.date, m[2] ? -1 : 1, count))) return on(d.date, el ? `${d.said} ${m[2] ? 'πριν' : 'μετά'}: ${dayName(from.name) || short(from.date)}` : `${d.said} ${m[2] ? 'before' : 'after'} ${from.name || long(from.date)}`); }
  // Which day of the week a date is
  if ((m = /^(?:what|which) (?:day|weekday|day of the week|date) (?:is|(was|did)|will|does)(?: it)?(?: be| on)? (.+?)(?: (?:be|fall|fall on|on))?$/.exec(s)) || (m = /^τι (?:μερα|ημερα) (?:ειναι|πεφτ(?:ει|ουν)|θα ειναι|(ηταν|επεσ(?:ε|αν)|επεφτ(?:ε|αν))) (.+)$/.exec(s))) { d = day(m[2], !!m[1]); return d && on(d.date, d.name, d.note); }
  if ((m = /^(?:when (?:do|will|does) (?:the )?(?:clocks?|time) (?:change|go (?:back|forward))|(?:when (?:does|is) )?(?:daylight savings?(?: time)?|dst|(?:summer|winter) time(?= (?:start|end|begin|\d)))(?: (?:starts?|ends?|begins?|change))?|ποτε (?:αλλαζει|θα αλλαξει|αλλαζουμε) (?:η )?ωρα|αλλαγη ωρασ)(?: (\d{4}))?$/.exec(s))) return clocks(+m[1] || 0, today);
  // "πότε γιορτάζει ο Άγιος Βασίλης" is the feast, "πότε γιορτάζει ο Βασίλης" the name day
  if ((m = /^ποτε (?:γιορταζ(?:ει|ουν|εται|ουμε|ονται)|τιμαται|εορταζ(?:ει|εται)) (?:η εκκλησια )?((?:ο|η|οι|τον|τη|την|τουσ|τισ) (?:αγι|τρεισ|προφητ|ταξιαρχ|παναγι).+)$/.exec(s)) && (d = day(m[1]))?.name) return far(d);
  // Name days
  if ((m = /^ποτε (?:γιορταζ(?:ει|ουν)|εχ(?:ει|ουν) (?:ονομαστικη )?(?:γιορτη|εορτη)) (?:φετοσ )?(?:(ο|η|οι|το|τα) )?([α-ω]+)(?: φετοσ)?$/.exec(s)) || (m = /^(?:ποτε ειναι )?(?:η )?(?:ονομαστικη )?(?:γιορτη|εορτη) (του|τησ) ([α-ω]+)(?: ποτε(?: ειναι)?)?$/.exec(s)) || (m = /^(?:(ο|η|οι|το|τα) )?([α-ω]+) ποτε (?:γιορταζ(?:ει|ουν)|εχ(?:ει|ουν) (?:ονομαστικη )?(?:γιορτη|εορτη))(?: φετοσ)?$/.exec(s)) || (m = /^(?:when is )?()([a-z]+?)(?:'?s|s')? name ?day$/.exec(s)) || (m = /^(?:when is )?(?:the )?name ?day (?:of |for )?()([a-z]+)$/.exec(s)) || (m = /^(?:ποτε ειναι )?(?:η )?(?:ονομαστικη )?(?:γιορτη|εορτη) ()([α-ω]+)(?: ποτε(?: ειναι)?)?$/.exec(s))) {
    const l = nameDays(m[2], m[1] || (el ? 'any' : ''), today); if (l.length) return { kind: 'names', name: m[2], days: l.map(f => ({ date: f.date, days: gap(today, f.date), title: f.title?.en || 'Name day', titleEl: f.title?.el || 'Ονομαστική εορτή' })) };
  }
  // Everybody with a name day on a day, and the hours of the stock market
  if ((d = whoHas(s, today, day) || bell(s, today, day) || ((d = exchanges(s, today, day)) && { kind: 'basic', ...d }))) return d;
  // "clean monday 2027", for this year and the next ones: "halloween 2018" is a film.
  if ((m = /^(.+) (?:το )?(\d{4})$/.exec(s)) && +m[2] >= +today.slice(0, 4) && +m[2] <= +today.slice(0, 4) + 10 && !/easter|(?<!εβραικο )πασχα|^(?:spring|summer|autumn|fall|winter|ανοιξη|καλοκαιρι|φθινοπωρο|χειμωνασ) (?:το )?\d/.test(s) && (d = day(s)) && d.name) return far(d);
  // "when does Ramadan start", "πότε μπαίνει το καλοκαίρι"
  if ((m = /^when (?:does|do|will) (.+?) (?:start|begin|fall)(?: (?:in )?(\d{4}))?$/.exec(s)) || (m = /^ποτε (?:ξεκιν(?:αει|α)|αρχιζει|μπαινει) (.+?)(?: (?:το )?(\d{4}))?$/.exec(s))) return (d = day(m[1] + (m[2] ? ' ' + m[2] : ''))) && d.name ? far(d) : null;
  if ((m = /^(?:when (?:is|are|will be|(was|were))|when's|date of|ποτε (?:ειναι|πεφτ(?:ει|ουν)|εχουμε|θα ειναι|(ηταν|επεφτ(?:ε|αν)|επεσ(?:ε|αν)))(?: φετοσ)?)\s+(.+)$/.exec(s)) || (m = /^()()((?:(?:greek|orthodox|western|catholic) )*easter(?: sunday)?(?: \d{4})?|(?:το )?(?:ορθοδοξο )?πασχα(?: (?:το |του )?\d{4})?)$/.exec(s))) {
    // A feast that both churches keep, when the question names neither, has two dates.
    const past = !!(m[1] || m[2]), [, what, y] = /^(?:(?:το|τα|την|η|του|τησ|οι|the)\s+)?(.+?)(?:\s+(?:in |το |του )?(\d{4}))?$/.exec(m[3]), both = MOVES.find(([re]) => re.test(what));
    if (!both || what === 'pascha') return far(day(m[3], past)); const [, n, name] = both, f = orthodox(n), here = +today.slice(0, 4), year = y ? +y : past ? (f(here) <= today ? here : here - 1) : f(here) >= today ? here : here + 1;
    return year >= 1583 && year <= 4099 ? { kind: 'easter', year, orthodox: f(year), western: catholic(n)(year), ...(n ? { name } : {}) } : null;
  }
  return null;
}
const long = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
