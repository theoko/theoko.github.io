// An event that somebody organizes, as a text in English and in Greek and as a description for a website. Pure functions, no DOM.
// An event here: { title, titleEl, host, place, start, end, allDay, url, extras: [ids], price: { free, adult, child, upTo }, book: { by, phone, email }, note, noteEl }. Its times are those of the clock in its city.
import { feasts, pascha } from './feasts.js'; import { lastDay } from './mine.js'; import { toUtc } from './extract.js'; import { quiet } from '../argus/places/holidays.js';

const DAY = 864e5, utc = d => new Date(d.slice(0, 10) + 'T00:00Z'), move = (d, n) => new Date(+utc(d) + n * DAY).toISOString().slice(0, 10), both = (a, b) => [a, b];
const DAYS = [['Sunday', 'Κυριακή', 'την '], ['Monday', 'Δευτέρα', 'τη '], ['Tuesday', 'Τρίτη', 'την '], ['Wednesday', 'Τετάρτη', 'την '], ['Thursday', 'Πέμπτη', 'την '], ['Friday', 'Παρασκευή', 'την '], ['Saturday', 'Σάββατο', 'το ']];
const MONTHS = [['January', 'Ιανουαρίου'], ['February', 'Φεβρουαρίου'], ['March', 'Μαρτίου'], ['April', 'Απριλίου'], ['May', 'Μαΐου'], ['June', 'Ιουνίου'], ['July', 'Ιουλίου'], ['August', 'Αυγούστου'], ['September', 'Σεπτεμβρίου'], ['October', 'Οκτωβρίου'], ['November', 'Νοεμβρίου'], ['December', 'Δεκεμβρίου']];
const SIGNS = { US: '$', CA: '$', AU: '$', GB: '£', EU: '€' }, CODES = { US: 'USD', CA: 'CAD', AU: 'AUD', GB: 'GBP', EU: 'EUR' };
/** The names of a day: { day: [en, el], month: [en, el], n, year }. */
export function named(d) { const x = utc(d); return { day: DAYS[x.getUTCDay()].slice(0, 2), month: MONTHS[x.getUTCMonth()], n: x.getUTCDate(), year: x.getUTCFullYear() }; }
/** “Saturday, January 23, 2027”, or “Saturday 23 January 2027” where the day goes first, and «Σάββατο 23 Ιανουαρίου 2027». */
export function date(d, i, { country = 'US', year = true, month = true } = {}) {
  const { day, month: m, n, year: y } = named(d); if (i) return `${day[1]} ${n}${month ? ' ' + m[1] : ''}${year ? ' ' + y : ''}`;
  return /^(?:GB|AU)$/.test(country) ? `${day[0]} ${n}${month ? ' ' + m[0] : ''}${year ? ' ' + y : ''}` : `${day[0]}, ${m[0]} ${n}${year ? ', ' + y : ''}`;
}
const article = d => DAYS[utc(d).getUTCDay()][2];
const parts = t => { const h = +t.slice(0, 2), m = t.slice(3, 5); return { h, m, n: (h % 12 || 12) + (m === '00' ? '' : ':' + m), pm: h > 11, noon: h === 12 && m === '00', midnight: h === 0 && m === '00' }; };
/** An hour as people say it: “7 PM”, “7:30 PM”, “noon”, «7 μ.μ.», «12 το μεσημέρι». */
export function hour(t, i) { const p = parts(t); if (p.noon) return i ? '12 το μεσημέρι' : 'noon'; if (p.midnight) return i ? 'μεσάνυχτα' : 'midnight'; return `${p.n} ${i ? (p.pm ? 'μ.μ.' : 'π.μ.') : p.pm ? 'PM' : 'AM'}`; }
const at = (t, few) => (parts(t).midnight ? 'τα ' : few === 'at' ? (/^1(?::|$)/.test(parts(t).n) ? 'στη ' : 'στις ') : /^1(?::|$)/.test(parts(t).n) ? 'τη ' : 'τις ');
const clockOf = e => [e.start.slice(11, 16), e.end && e.end.length > 10 ? e.end.slice(11, 16) : ''], long = e => lastDay(e) > e.start.slice(0, 10) && !small(e);
/** A dance that goes on after midnight belongs to the day on which it begins. */
const small = e => !e.allDay && !!e.end && e.end.length > 10 && e.end.slice(0, 10) === move(e.start, 1) && e.end.slice(11) <= '06:00';

/** The day or days of an event in short, for a poster: “Friday, May 21 to Sunday, May 23, 2027”, «Παρασκευή 21 ως Κυριακή 23 Μαΐου 2027». */
export function days(e, i, o = {}) { const a = e.start.slice(0, 10), b = lastDay(e); if (!long(e)) return date(a, i, o); const year = a.slice(0, 4) !== b.slice(0, 4); return `${date(a, i, { ...o, year, month: !i || a.slice(0, 7) !== b.slice(0, 7) })} ${i ? 'ως' : 'to'} ${date(b, i, o)}`; }
/** Its hours in short: “7 to 11:30 PM”, «7 ως 11:30 μ.μ.», or '' without one. */
export function hours(e, i) { const [a, b] = clockOf(e); if (e.allDay || !a) return ''; if (!b || (long(e) && a === b)) return hour(a, i); const p = parts(a), q = parts(b), same = p.pm === q.pm && ![p, q].some(x => x.noon || x.midnight) && (small(e) ? false : true); return `${same ? p.n : hour(a, i)} ${i ? 'ως' : 'to'} ${hour(b, i)}`; }

// What there is, for the sentence that says so: [id, English, Greek, whether the Greek is more than one].
export const EXTRAS = [['food', 'Greek food', 'ελληνικό φαγητό'], ['sweets', 'pastries and coffee', 'γλυκά και καφές', true], ['music', 'live music', 'ζωντανή μουσική'], ['dancing', 'dancing', 'χορός'], ['groups', 'traditional dance groups', 'παραδοσιακά χορευτικά', true], ['kids', 'games for children', 'παιχνίδια για τα παιδιά', true], ['market', 'Greek products', 'ελληνικά προϊόντα', true], ['tours', 'tours of the church', 'ξεναγήσεις στην εκκλησία', true], ['raffle', 'a raffle', 'λαχειοφόρος'], ['bar', 'a bar', 'μπαρ']];
// What is good to know, each with a sentence and with the words for a poster: [id, sentence, words].
export const FACTS = [['all', both('Everybody is welcome.', 'Όλοι είναι ευπρόσδεκτοι.'), both('Everybody is welcome', 'Όλοι ευπρόσδεκτοι')], ['parking', both('Parking is free.', 'Το πάρκινγκ είναι δωρεάν.'), both('Free parking', 'Δωρεάν πάρκινγκ')], ['steps', both('The entrance has no steps.', 'Η είσοδος δεν έχει σκαλιά.'), both('No steps at the entrance', 'Είσοδος χωρίς σκαλιά')], ['rain', both('It takes place rain or shine.', 'Γίνεται και με βροχή.'), both('Rain or shine', 'Και με βροχή')], ['cash', both('Please bring cash.', 'Φέρτε μετρητά μαζί σας.'), both('Cash only', 'Μόνο μετρητά')]];
const list = (l, i) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} ${i ? 'και' : 'and'} ${l.at(-1)}` : l[0] || ''), first = s => s.charAt(0).toUpperCase() + s.slice(1);
const has = (e, id) => (e.extras || []).includes(id), money = (n, country) => (SIGNS[country] || '') + (Number.isInteger(n) ? n : n.toFixed(2));
const lower = (s, k) => (k ? s.charAt(0).toLowerCase() + s.slice(1) : first(s));
/** What comes with it and what is good to know, a line each for a poster: “Greek food, live music, raffle” and “Free parking, rain or shine”. */
export const offers = (e, i) => [EXTRAS.filter(x => has(e, x[0])).map(x => x[1 + i].replace(/^an? /, '')).map((s, k) => (k ? s : first(s))).join(', '), FACTS.filter(x => has(e, x[0])).map((x, k) => lower(x[2][i], k)).join(', ')].filter(Boolean);
/** What it costs: “Adults: $25, children up to 12: $10”, “Free entrance”, or ''. */
export function cost(e, i, country = 'US') {
  const p = e.price || {}; if (p.free) return i ? 'Είσοδος ελεύθερη' : 'Free entrance'; if (!(p.adult > 0)) return '';
  const kids = p.child >= 0 && p.child !== null && p.child !== undefined ? `${i ? 'παιδιά' : 'children'}${p.upTo > 0 ? (i ? ` ως ${p.upTo} ετών` : ` up to ${p.upTo}`) : ''}: ${p.child === 0 ? (i ? 'δωρεάν' : 'free') : money(p.child, country)}` : '';
  return kids ? `${i ? 'Ενήλικες' : 'Adults'}: ${money(p.adult, country)}, ${kids}` : `${i ? 'Είσοδος' : 'Entrance'}: ${money(p.adult, country)}`;
}
/** How to book: “Please book by Friday, January 15: 617 555 0100”. */
export function booking(e, i, country = 'US') { const b = e.book || {}, to = [b.phone, b.email].filter(Boolean).join(', '); if (!b.by && !to) return ''; if (!b.by) return `${i ? 'Πληροφορίες' : 'Information'}: ${to}`; const d = date(b.by, i, { country, year: false }); return `${i ? `Κρατήσεις ως ${article(b.by)}${d}` : `Please book by ${d}`}${to ? ': ' + to : ''}`; }

function when(e, i, country) {
  const [a, b] = clockOf(e), from = e.start.slice(0, 10), to = lastDay(e), h = !e.allDay && a, end = h && b && !(long(e) && a === b), stem = end ? hours(e, i).split(i ? ' ως ' : ' to ')[0] : '';
  if (long(e)) { const year = from.slice(0, 4) !== to.slice(0, 4), A = date(from, i, { country, year, month: !i || from.slice(0, 7) !== to.slice(0, 7) }), B = date(to, i, { country }); return i ? `από ${article(from)}${A}${end ? ' ' + at(a, 'at') + hour(a, 1) : ''} ως ${article(to)}${B}${end ? ' ' + at(b, 'at') + hour(b, 1) : ''}` : `from ${A}${end ? ' at ' + hour(a, 0) : ''} to ${B}${end ? ' at ' + hour(b, 0) : ''}`; }
  const D = i ? article(from) + date(from, 1) : 'on ' + date(from, 0, { country }); if (!h) return D;
  if (!end) return i ? `${D}, ${at(a, 'at')}${hour(a, 1)}` : `${D}, at ${hour(a, 0)}`; return i ? `${D}, από ${at(a)}${stem} ως ${at(b)}${hour(b, 1)}` : `${D}, from ${stem} to ${hour(b, 0)}`;
}
const dot = s => (/[.!?;…]$/.test(s) ? s : s + '.');
/** The announcement. i: 0 for English, 1 for Greek. With `short` one line for a message. The Greek one without a Greek title takes the English title. */
export function text(e, i, { country = 'US', short = false, link = '' } = {}) {
  const title = (i ? e.titleEl || e.title : e.title || e.titleEl).trim(), place = (e.place || '').trim(), pay = cost(e, i, country);
  if (short) return `${title}: ${[days(e, i, { country, year: false }), hours(e, i), place].filter(Boolean).join(', ')}`.replace(/([^.])$/, '$1.') + ` ${pay ? pay + '. ' : ''}${link}`.trimEnd();
  const have = EXTRAS.filter(x => has(e, x[0])), many = have.length > 1 || have.some(x => x[3]), note = (i ? e.noteEl : e.note) || '';
  const lines = [`${i ? 'Σας περιμένουμε' : 'Join us'} ${when(e, i, country)}`, place && `${i ? 'Χώρος' : 'Place'}: ${place}`, have.length > 0 && `${i ? (many ? 'Θα υπάρχουν' : 'Θα υπάρχει') : 'There will be'} ${list(have.map(x => x[1 + i]), i)}`, FACTS.filter(x => has(e, x[0])).map(x => x[1][i]).join(' '), pay, booking(e, i, country), note.trim()].filter(Boolean).map(dot);
  return [title, lines.join('\n'), [(e.host || '').trim(), e.url, link].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
}

/** The seasons of the church year that people plan around: [English, Greek] or null. */
export function season(d) {
  const y = +d.slice(0, 4), p = +utc(pascha(y)), n = Math.round((+utc(d) - p) / DAY), md = d.slice(5);
  if (n >= -6 && n < 0) return both('It is Holy Week. Most parishes hold no dances or parties then.', 'Είναι Μεγάλη Εβδομάδα. Οι περισσότερες ενορίες δεν κάνουν τότε γλέντια.');
  if (n >= -48 && n < -6) return both('It falls in Great Lent. Many people fast, and many parishes hold no dances.', 'Πέφτει στη Μεγάλη Σαρακοστή. Πολλοί νηστεύουν, και πολλές ενορίες δεν κάνουν χορούς.');
  if (n >= -69 && n < -48) return both('It falls in Apokries, the weeks of carnival.', 'Πέφτει στις Αποκριές.');
  if (md >= '08-01' && md <= '08-14') return both('It falls in the fast of August, before the Dormition on August 15.', 'Πέφτει στη νηστεία του Δεκαπενταύγουστου.');
  if (md >= '11-15' && md <= '12-24') return both('It falls in the fast before Christmas, which begins on November 15.', 'Πέφτει στη νηστεία των Χριστουγέννων, που αρχίζει στις 15 Νοεμβρίου.');
  return null;
}
/** What else there is on the days of an event: { season, feasts, holiday, events }. `list` are the events of the city; those of an ordinary week and the services stay out. */
export function sameDay(e, list, country = '') {
  const a = e.start.slice(0, 10), b = long(e) ? lastDay(e) : a, all = Array.from({ length: Math.min(9, Math.round((+utc(b) - +utc(a)) / DAY) + 1) }, (_, k) => move(a, k));
  return { season: season(a), feasts: feasts(a, b).map(f => [f.title.en, f.title.el]), holiday: all.map(d => quiet(d, country)).find(Boolean) || null, events: list.filter(x => (!x.kind || x.kind === 'event') && x.start.slice(0, 10) <= b && (x.end && !small(x) ? lastDay(x) : x.start.slice(0, 10)) >= a && x.title !== e.title) };
}

/** The same weekday of the two weeks before and after, those that are still to come: [{ day, n, lent }]. `n` counts the events of the city on it, `lent` says that parties are rare then. */
export function near(e, list, today) {
  const a = e.start.slice(0, 10), b = long(e) ? lastDay(e) : a, all = list.filter(x => !x.kind || x.kind === 'event');
  return [-14, -7, 7, 14].map(n => [move(a, n), move(b, n)]).filter(([x]) => x >= today).map(([x, y]) => { const s = season(x)?.[0] || ''; return { day: x, n: all.filter(q => q.start.slice(0, 10) <= y && (long(q) ? lastDay(q) : q.start.slice(0, 10)) >= x).length, lent: /Holy Week/.test(s) ? both('Holy Week', 'Μεγάλη Εβδομάδα') : /Great Lent/.test(s) ? both('Great Lent', 'Σαρακοστή') : null }; });
}

// ---------- the title in the other language ----------
// [English pattern, English, Greek pattern without accents, Greek, gender of the Greek]. Longer ones first. Only a title that is understood to its last word gets a suggestion, so that no name is lost.
const NAMES = [
  ['(?:greek school )(?:greek )?(?:independence day|march 25(?:th)?|25th of march)(?: (?:program|celebration|event))?', 'Greek school Independence Day program', '(?:γιορτη|προγραμμα) του ελληνικου σχολειου για την 25η μαρτιου', 'γιορτή του ελληνικού σχολείου για την 25η Μαρτίου', 'f'], ['vasilopita sunday', 'Vasilopita Sunday', 'κυριακη τησ βασιλοπιτασ', 'Κυριακή της βασιλόπιτας', 'f'], ['vasilopita (?:lunch|luncheon)', 'Vasilopita lunch', 'γευμα (?:με|για την) κοπη (?:τησ )?βασιλοπιτασ', 'γεύμα με κοπή βασιλόπιτας', 'n'], ['godparents? sunday', 'Godparents Sunday', 'κυριακη των (?:αναδοχων|νονων)', 'Κυριακή των αναδόχων', 'f'],
  ['tsiknopempti(?: (?:celebration|party|dinner|glendi))?', 'Tsiknopempti', 'τσικνοπεμπτη|γλεντι τησ τσικνοπεμπτησ', 'Τσικνοπέμπτη', 'f'], ['(?:apokries|apokriatiko|apokreatiko) glendi', 'Apokries glendi', 'αποκριατικο γλεντι', 'αποκριάτικο γλέντι', 'n'], ['oratorical festival', 'oratorical festival', '(?:φεστιβαλ|διαγωνισμοσ) ρητορικησ', 'φεστιβάλ ρητορικής', 'n'], ['(?:dive for the cross|(?:epiphany )?cross dive)', 'dive for the cross', '(?:καταδυση|βουτια) για τον? σταυρο', 'κατάδυση για τον σταυρό', 'f'],
  ['greek letters day(?: (?:program|celebration|event))?', 'Greek Letters Day celebration', '(?:γιορτη|εορτασμοσ) των ελληνικων γραμματων', 'γιορτή των Ελληνικών Γραμμάτων', 'f'], ['greek (?:cultural|culture|heritage) (?:festival|fest)', 'Greek cultural festival', 'φεστιβαλ ελληνικου πολιτισμου', 'φεστιβάλ ελληνικού πολιτισμού', 'n'], ['valentine\'?s(?: day)? (?:dance|party)', 'Valentine’s Day dance', 'χοροσ (?:του )?αγιου βαλεντινου', 'χορός του Αγίου Βαλεντίνου', 'm'],
  ['easter egg hunt', 'Easter egg hunt', 'κυνηγι (?:των )?πασχαλινων αυγων', 'κυνήγι πασχαλινών αυγών', 'n'], ['lenten breakfast', 'Lenten breakfast', 'νηστισιμο πρωινο', 'νηστίσιμο πρωινό', 'n'], ['basketball tournament', 'basketball tournament', 'τουρνουα μπασκετ', 'τουρνουά μπάσκετ', 'n'], ['volleyball tournament', 'volleyball tournament', 'τουρνουα βολει', 'τουρνουά βόλεϊ', 'n'], ['soccer tournament', 'soccer tournament', 'τουρνουα ποδοσφαιρου', 'τουρνουά ποδοσφαίρου', 'n'], ['palm sunday fish lunch(?:eon)?', 'Palm Sunday fish lunch', 'γευμα με ψαρι (?:την |τησ )κυριακη\\S? των βαιων', 'γεύμα με ψάρι την Κυριακή των Βαΐων', 'n'],
  ['independence day parade', 'Independence Day parade', '(?:παρελαση|παρελασισ) (?:για την |τησ )?25ησ? μαρτιου', 'παρέλαση για την 25η Μαρτίου', 'f'], ['(?:greek )?independence day(?: (?:celebration|program|dinner|event))?', 'Independence Day celebration', '(?:γιορτη|εορτασμοσ) (?:για την |τησ )?25ησ? μαρτιου', 'γιορτή για την 25η Μαρτίου', 'f'], ['(?:oxi|ohi|ochi) day(?: (?:celebration|program|parade|event))?', 'Oxi Day celebration', '(?:γιορτη|εορτασμοσ) (?:για την |τησ )?28ησ? οκτωβριου', 'γιορτή για την 28η Οκτωβρίου', 'f'],
  ['vasilopita(?: (?:cake )?cutting| celebration| party)?|cutting of (?:the )?vasilopita', 'Vasilopita cutting', 'κοπη (?:τησ )?(?:πρωτοχρονιατικησ )?(?:βασιλοπιτασ|πιτασ)|βασιλοπιτα', 'κοπή βασιλόπιτας', 'f'], ['new year\'?s eve(?: (?:party|gala|dance|dinner dance|celebration|glendi))?', 'New Year’s Eve party', 'ρεβεγιον(?: (?:τησ )?πρωτοχρονιασ)?', 'ρεβεγιόν Πρωτοχρονιάς', 'n'],
  ['(?:apokries|apokri?atik[oa]s?|carnival|masquerade)(?: (?:dance|party|ball|glendi|celebration))?', 'Apokries dance', '(?:αποκριατικ\\S+ (?:χοροσ|γλεντι|παρτι|βραδια))|χοροσ μεταμφιεσμενων', 'αποκριάτικος χορός', 'm'], ['greek food festival', 'Greek food festival', 'φεστιβαλ ελληνικου φαγητου', 'φεστιβάλ ελληνικού φαγητού', 'n'], ['greek (?:festival|fest)', 'Greek festival', 'ελληνικο φεστιβαλ', 'ελληνικό φεστιβάλ', 'n'],
  ['dinner dance', 'dinner dance', 'χοροεσπεριδα', 'χοροεσπερίδα', 'f'], ['taverna night|night at the taverna', 'taverna night', 'βραδια ταβερνασ|ταβερνα', 'βραδιά ταβέρνας', 'f'], ['greek night', 'Greek night', 'ελληνικη βραδια', 'ελληνική βραδιά', 'f'], ['(?:greek )?glendi', 'Greek glendi', '(?:ελληνικο )?γλεντι', 'ελληνικό γλέντι', 'n'], ['bake sale|pastry sale|sale of pastries', 'bake sale', 'πωληση γλυκων', 'πώληση γλυκών', 'f'],
  ['lenten dinner', 'Lenten dinner', 'νηστισιμο δειπνο', 'νηστίσιμο δείπνο', 'n'], ['lenten lunch(?:eon)?', 'Lenten lunch', 'νηστισιμο γευμα', 'νηστίσιμο γεύμα', 'n'], ['palm sunday lunch(?:eon)?', 'Palm Sunday lunch', 'γευμα (?:για την |τησ )?κυριακη\\S? των βαιων', 'γεύμα της Κυριακής των Βαΐων', 'n'], ['(?:easter|pascha(?:l)?) picnic', 'Easter picnic', 'πασχαλινο πικνικ', 'πασχαλινό πικνίκ', 'n'], ['(?:easter|pascha(?:l)?) (?:lunch(?:eon)?|dinner)', 'Easter lunch', 'πασχαλινο (?:γευμα|τραπεζι)', 'πασχαλινό γεύμα', 'n'],
  ['(?:parish|church|community) picnic', 'parish picnic', 'πικνικ τησ (?:ενοριασ|κοινοτητασ|εκκλησιασ)', 'πικνίκ της ενορίας', 'n'], ['picnic', 'picnic', 'πικνικ', 'πικνίκ', 'n'], ['christmas (?:bazaar|market|fair)', 'Christmas bazaar', 'χριστουγεννιατικο παζαρι', 'χριστουγεννιάτικο παζάρι', 'n'], ['christmas concert', 'Christmas concert', 'χριστουγεννιατικη συναυλια', 'χριστουγεννιάτικη συναυλία', 'f'], ['christmas pageant', 'Christmas pageant', 'χριστουγεννιατικη παρασταση', 'χριστουγεννιάτικη παράσταση', 'f'], ['christmas party', 'Christmas party', 'χριστουγεννιατικη γιορτη', 'χριστουγεννιάτικη γιορτή', 'f'],
  ['concert', 'concert', 'συναυλια', 'συναυλία', 'f'], ['(?:greek )?(?:movie|film) night', 'film night', '(?:κινηματογραφικη βραδια|βραδια κινηματογραφου)', 'κινηματογραφική βραδιά', 'f'], ['blood drive', 'blood drive', '(?:εθελοντικη )?αιμοδοσια', 'εθελοντική αιμοδοσία', 'f'], ['(?:greek )?cooking (?:class|lesson)', 'cooking class', 'μαθημα μαγειρικησ', 'μάθημα μαγειρικής', 'n'], ['(?:greek )?dance (?:class|lesson)', 'dance class', 'μαθημα χορου', 'μάθημα χορού', 'n'], ['golf (?:outing|tournament|classic)', 'golf tournament', 'τουρνουα γκολφ', 'τουρνουά γκολφ', 'n'],
  ['book (?:presentation|launch)', 'book presentation', 'παρουσιαση βιβλιου', 'παρουσίαση βιβλίου', 'f'], ['lecture|talk', 'lecture', 'ομιλια|διαλεξη', 'ομιλία', 'f'], ['(?:charity|benefit) dinner', 'charity dinner', 'φιλανθρωπικο δειπνο', 'φιλανθρωπικό δείπνο', 'n'], ['theat(?:er|re) (?:play|performance|night)', 'theatre performance', 'θεατρικη παρασταση', 'θεατρική παράσταση', 'f'], ['general assembly', 'general assembly', 'γενικη συνελευση', 'γενική συνέλευση', 'f'], ['wine tasting', 'wine tasting', '(?:γευσιγνωσια|γευση) κρασιου|οινογευσια', 'γευσιγνωσία κρασιού', 'f'], ['bingo night', 'bingo night', 'βραδια μπινγκο', 'βραδιά μπίνγκο', 'f'],
  ['mother\'?s day (?:brunch|lunch(?:eon)?)', 'Mother’s Day lunch', 'γευμα για τη γιορτη τησ μητερασ', 'γεύμα για τη Γιορτή της Μητέρας', 'n'], ['father\'?s day (?:brunch|lunch(?:eon)?|barbecue|bbq)', 'Father’s Day lunch', 'γευμα για τη γιορτη του πατερα', 'γεύμα για τη Γιορτή του Πατέρα', 'n'], ['blessing of (?:the )?waters', 'Blessing of the Waters', 'αγιασμοσ των υδατων', 'αγιασμός των υδάτων', 'm'], ['children\'?s party|kids party', 'children’s party', 'παιδικη γιορτη', 'παιδική γιορτή', 'f'], ['family night', 'family night', 'οικογενειακη βραδια', 'οικογενειακή βραδιά', 'f'], ['dance', 'dance', 'χοροσ', 'χορός', 'm'],
].map(([a, en, b, el, g]) => [new RegExp(`^(?:${a})$`), en, new RegExp(`^(?:${b})$`), el, g]);
// Who holds it, before the English title and behind the Greek one: “Philoptochos bake sale”, «Πώληση γλυκών της Φιλοπτώχου».
const HOSTS = [['philoptochos', 'Philoptochos', 'τησ φιλοπτωχου', 'της Φιλοπτώχου'], ['goya', 'GOYA', 'τησ goya', 'της GOYA'], ['ahepa', 'AHEPA', 'τησ (?:ahepa|αχεπα)', 'της AHEPA'], ['daughters of penelope', 'Daughters of Penelope', 'των θυγατερων τησ πηνελοπησ', 'των Θυγατέρων της Πηνελόπης'], ['greek school', 'Greek school', 'του ελληνικου σχολειου', 'του ελληνικού σχολείου'], ['parish', 'Parish', 'τησ ενοριασ', 'της ενορίας']].map(([a, en, b, el]) => [new RegExp(`^${a} `), en, new RegExp(` ${b}$`), el]);
const flat = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').replace(/[’‘`´]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const YEARLY = { m: ['ετήσιος', 'ος'], f: ['ετήσια', 'η'], n: ['ετήσιο', 'ο'] }, th = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
/** A title in the other language: “5th annual dinner dance” → «5η ετήσια χοροεσπερίδα». '' when a word of it is not known here. */
export function otherTitle(title, toGreek) {
  let s = flat(String(title || '')); if (!s) return ''; let n = 0, annual = false, year = '';
  const cut = () => { s = s.replace(/^(?:the|our|το|η|ο) /, '').replace(/ (20\d\d)$|^(20\d\d) /, (m, a, b) => { year = a || b; return ''; }).replace(/^(\d{1,3})(?:st|nd|rd|th|οσ|ησ?|ο) /, (m, a) => { n = +a; return ''; }).replace(/^(?:annual|ετησι(?:οσ|α|ο)) /, () => { annual = true; return ''; }).trim(); }, find = () => NAMES.find(x => x[toGreek ? 0 : 2].test(s));
  cut(); let r = find(), by = null; if (!r) { by = HOSTS.find(x => x[toGreek ? 0 : 2].test(s)); if (by) { s = s.replace(by[toGreek ? 0 : 2], '').trim(); if (!n) cut(); r = find(); } } if (!r) return ''; const g = YEARLY[r[4]];
  return first([n && (toGreek ? n + g[1] : th(n)), annual && (toGreek ? g[0] : 'annual'), by && !toGreek && by[1], toGreek ? r[3] : r[1], by && toGreek && by[3], year].filter(Boolean).join(' '));
}

// ---------- for the organizer's own website ----------
const offset = (wall, tz) => { const m = Math.round((Date.parse(wall + ':00Z') - toUtc(wall, tz)) / 6e4), a = Math.abs(m); return `${m < 0 ? '-' : '+'}${String(a / 60 | 0).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`; }, stamp = (d, tz) => (d.length > 10 ? d + ':00' + offset(d, tz) : d);
/** A description of the event that search engines read, as schema.org writes it, ready to go into a page. */
export function markup(e, { tz, country = 'US' } = {}) {
  const p = e.price || {}, name = e.title || e.titleEl, o = { '@context': 'https://schema.org', '@type': 'Event', name, alternateName: e.titleEl && e.titleEl !== name ? e.titleEl : undefined, startDate: stamp(e.start, tz), endDate: e.end ? (e.allDay ? lastDay(e) : stamp(e.end, tz)) : undefined, eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: e.place ? { '@type': 'Place', name: e.place.split(',')[0].trim(), address: e.place.includes(',') ? e.place.split(',').slice(1).join(',').trim() : e.place } : undefined, organizer: e.host ? { '@type': 'Organization', name: e.host } : undefined, description: text(e, 0, { country }).split('\n\n')[1], url: e.url || undefined, isAccessibleForFree: p.free ? true : undefined, offers: CODES[country] && (p.free || p.adult > 0) ? { '@type': 'Offer', price: p.free ? 0 : p.adult, priceCurrency: CODES[country], url: e.url || undefined } : undefined };
  return `<script type="application/ld+json">\n${JSON.stringify(o, null, 2).replace(/</g, '\\u003c')}\n</script>`;
}
