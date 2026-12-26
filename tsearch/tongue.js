// The words that several cards share, in English and in Greek: a question in Greek gets its answer in Greek. No DOM.
import { greek } from './figures.js'; import { NAMES } from './more-days.js';

export { greek };
const up = s => s && s[0].toUpperCase() + s.slice(1);
/** Names that the readers give in English, in Greek: feasts and other days, as calendar.js and moons.js call them. */
const DAYS = {
  Today: 'Σήμερα', Easter: 'Πάσχα', 'Orthodox Easter': 'Ορθόδοξο Πάσχα', 'Easter in the Western churches': 'Πάσχα των Δυτικών', 'Palm Sunday': 'Κυριακή των Βαΐων', 'Holy Thursday': 'Μεγάλη Πέμπτη', 'Good Friday': 'Μεγάλη Παρασκευή', 'Holy Saturday': 'Μεγάλο Σάββατο', 'Easter Monday': 'Δευτέρα του Πάσχα', Ascension: 'Ανάληψη', Pentecost: 'Πεντηκοστή', 'Monday of the Holy Spirit': 'Αγίου Πνεύματος',
  Christmas: 'Χριστούγεννα', 'Christmas Eve': 'Παραμονή Χριστουγέννων', 'New Year’s Day': 'Πρωτοχρονιά', 'New Year’s Eve': 'Παραμονή Πρωτοχρονιάς', 'Valentine’s Day': 'Αγίου Βαλεντίνου', Halloween: 'Χάλοουιν', 'Saint Patrick’s Day': 'Αγίου Πατρικίου', 'the Dormition, 15 August': 'Κοίμηση της Θεοτόκου, 15 Αυγούστου', 'Ohi Day': 'Επέτειος του Όχι', 'Greek Independence Day': '25η Μαρτίου', Epiphany: 'Θεοφάνια', 'May Day': 'Πρωτομαγιά', 'the anniversary of the Polytechnic uprising': 'Επέτειος του Πολυτεχνείου',
  'The first day of spring': 'Η πρώτη ημέρα της άνοιξης', 'The first day of summer': 'Η πρώτη ημέρα του καλοκαιριού', 'The first day of autumn': 'Η πρώτη ημέρα του φθινοπώρου', 'The first day of winter': 'Η πρώτη ημέρα του χειμώνα', 'The June solstice': 'Θερινό ηλιοστάσιο', 'The December solstice': 'Χειμερινό ηλιοστάσιο', 'The March equinox': 'Εαρινή ισημερία', 'The September equinox': 'Φθινοπωρινή ισημερία',
  Ramadan: 'Ραμαζάνι', 'Eid al-Fitr': 'Μικρό Μπαϊράμι, το τέλος του Ραμαζανιού', 'Eid al-Adha': 'Κουρμπάν Μπαϊράμι', 'Rosh Hashanah': 'Ρος Ασανά, η εβραϊκή Πρωτοχρονιά', 'Yom Kippur': 'Γιομ Κιπούρ', Hanukkah: 'Χανουκά', Purim: 'Πουρίμ', Passover: 'Εβραϊκό Πάσχα', 'The Lunar New Year': 'Κινεζική Πρωτοχρονιά',
  'Clean Monday': 'Καθαρά Δευτέρα', Tsiknopempti: 'Τσικνοπέμπτη', 'the last Sunday of the Greek Carnival': 'Τελευταία Κυριακή της Αποκριάς', 'the opening of the Triodion': 'Άνοιγμα του Τριωδίου', 'the beginning of Great Lent': 'Αρχή της Μεγάλης Σαρακοστής', 'the beginning of Lent': 'Αρχή της Σαρακοστής των Καθολικών', 'Saturday of Lazarus': 'Σάββατο του Λαζάρου', 'Mother’s Day in Greece and the United States': 'Γιορτή της Μητέρας', 'Father’s Day in Greece and the United States': 'Γιορτή του Πατέρα', 'Black Friday': 'Black Friday', 'Cyber Monday': 'Cyber Monday',
};
const CHURCH = [[/^(.+) in the Orthodox Church$/, ' των Ορθοδόξων'], [/^(.+) in the Western churches$/, ' των Δυτικών']];
/** "Good Friday in the Orthodox Church" -> "Μεγάλη Παρασκευή των Ορθοδόξων"; a name without a Greek one stays as it is. */
export function dayName(name) { if (DAYS[name] || NAMES[name]) return DAYS[name] || NAMES[name]; for (const [re, end] of CHURCH) { const m = re.exec(name); if (m && DAYS[m[1]]) return DAYS[m[1]] + end; } return name; }

/** Words for counting: [one, several] in Greek, by the English word. */
const COUNT = { day: ['ημέρα', 'ημέρες'], week: ['εβδομάδα', 'εβδομάδες'], month: ['μήνας', 'μήνες'], year: ['χρόνος', 'χρόνια'], hour: ['ώρα', 'ώρες'], minute: ['λεπτό', 'λεπτά'], second: ['δευτερόλεπτο', 'δευτερόλεπτα'] };
/** After a word such as "πριν από" only "μήνας" and "χρόνος" change. */
const AFTER = { 'μήνας': 'μήνα', 'χρόνος': 'χρόνο' };

/** A number as text, "1,234.5" as English writes it, in the way that Greek does: "1.234,5". */
export const commas = text => text.replace(/\d[\d.,]*/g, x => x.replace(/[.,](?=\d)/g, c => (c === '.' ? ',' : '.')));

/** "Στις 5:40 μ.μ..", "1,34 εκατ..": the dot of the abbreviation ends the sentence too. */
export const oneDot = text => text.replace(/([πμ]\.μ|εκατ|τρισ|δισ|χλμ|π\.Χ)\.\.(?!\.)/g, '$1.');

/** What a card needs to speak one of the two languages. `el`: Greek. */
export function tongue(el) {
  const lang = el ? 'el-GR' : 'en-US', t = (en, gr) => (!el ? en : typeof gr === 'string' ? oneDot(gr) : gr), n = (v, o) => v.toLocaleString(lang, o), utc = (day, o) => new Date(day + 'T12:00Z').toLocaleDateString(lang, { timeZone: 'UTC', ...o });
  const count = (v, one, bent) => { if (!el) return `${n(v)} ${one}${v === 1 ? '' : 's'}`; const w = COUNT[one][v === 1 ? 0 : 1]; return `${n(v)} ${(bent && AFTER[w]) || w}`; };
  const long = day => utc(day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), bare = day => utc(day, { weekday: 'long', month: 'long', day: 'numeric' }), short = day => utc(day, { month: 'long', day: 'numeric', year: 'numeric' });
  /** -3 -> "3 days ago", "πριν από 3 ημέρες" */
  const from = (v, said) => (el ? (v < 0 ? `πριν από ${said}` : `σε ${said}`) : `${said} ${v < 0 ? 'ago' : 'from today'}`);
  const away = v => (v === 0 ? t('Today', 'Σήμερα') : v === 1 ? t('Tomorrow', 'Αύριο') : v === -1 ? t('Yesterday', 'Χθες') : up(from(v, count(Math.abs(v), 'day', true))));
  const weeks = (v, bent) => { const a = Math.abs(v), d = a % 7; return count(Math.floor(a / 7), 'week', bent) + (d ? ` ${t('and', 'και')} ${count(d, 'day', bent)}` : ''); };
  const clock = (ms, zone) => new Date(ms).toLocaleTimeString(lang, { ...(zone && { timeZone: zone }), hour: 'numeric', minute: '2-digit' }), at = c => t(`at ${c}`, `${/^1:/.test(c) ? 'στη' : 'στις'} ${c}`);
  return { el: !!el, lang, t, n, up, count, long, bare, short, utc, from, away, weeks, clock, at, name: el ? dayName : s => s, or: l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${t('and', 'και')} ${l.at(-1)}`) };
}
