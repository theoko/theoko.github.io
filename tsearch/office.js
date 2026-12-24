// "16th president of the United States", "πρωθυπουργός το 1981", "who was president before Obama": reads which office a search asks about, writes the question for Wikidata, and finds the answer among those who held the office. No DOM and no network here, so tests can import it.
import { dayOf } from '../assets/lib/day.js';
import { fold } from './text.js';
import { codeOf, nameOf } from './clubs.js';
import { sameNoun } from './greek.js';

/** The offices. en and el: how one holder and several are called, name: what the card writes. */
const ROLES = {
  vice: { en: ['vice[- ]president', 'vice[- ]presidents'], el: ['αντιπροεδροσ', 'αντιπροεδροι'], name: ['Vice president', 'Αντιπρόεδρος'], many: ['Vice presidents', 'Αντιπρόεδροι'] },
  president: { en: ['president', 'presidents'], el: ['προεδροσ(?: τησ (?:ελληνικησ )?δημοκρατιασ)?', 'προεδροι(?: τησ (?:ελληνικησ )?δημοκρατιασ)?'], name: ['President', 'Πρόεδρος'], many: ['Presidents', 'Πρόεδροι'] },
  pm: { en: ['prime minister|premier|pm', 'prime ministers|premiers|pms'], el: ['πρωθυπουργοσ', 'πρωθυπουργοι'], name: ['Prime minister', 'Πρωθυπουργός'], many: ['Prime ministers', 'Πρωθυπουργοί'] },
  chancellor: { en: ['chancellor', 'chancellors'], el: ['καγκελαριοσ', 'καγκελαριοι'], name: ['Chancellor', 'Καγκελάριος'], many: ['Chancellors', 'Καγκελάριοι'] },
  monarch: { en: ['king|queen|monarch|king or queen', 'kings|monarchs|kings and queens|kings & queens'], el: ['βασιλιασ|βασιλισσα|μοναρχησ', 'βασιλιαδεσ|βασιλεισ|μοναρχεσ'], name: ['King or queen', 'Βασιλιάς'], many: ['Kings and queens', 'Βασιλιάδες'] },
  emperor: { en: ['emperor', 'emperors'], el: ['αυτοκρατορασ', 'αυτοκρατορεσ'], name: ['Emperor', 'Αυτοκράτορας'], many: ['Emperors', 'Αυτοκράτορες'] }, sultan: { en: ['sultan', 'sultans'], el: ['σουλτανοσ', 'σουλτανοι'], name: ['Sultan', 'Σουλτάνος'], many: ['Sultans', 'Σουλτάνοι'] },
  tsar: { en: ['(?:tsar|czar)', '(?:tsars|czars)'], el: ['τσαροσ', 'τσαροι'], name: ['Tsar', 'Τσάρος'], many: ['Tsars', 'Τσάροι'] }, pope: { en: ['pope', 'popes'], el: ['παπασ', 'παπεσ'], name: ['Pope', 'Πάπας'], many: ['Popes', 'Πάπες'] },
  mayor: { en: ['mayor', 'mayors'], el: ['δημαρχοσ', 'δημαρχοι'], name: ['Mayor', 'Δήμαρχος'], many: ['Mayors', 'Δήμαρχοι'] }, governor: { en: ['governor', 'governors'], el: ['κυβερνητησ', 'κυβερνητεσ'], name: ['Governor', 'Κυβερνήτης'], many: ['Governors', 'Κυβερνήτες'] },
  general: { en: ['secretary[- ]general', 'secretaries[- ]general|secretary[- ]generals'], el: ['γενικοσ γραμματεασ', 'γενικοι γραμματεισ'], name: ['Secretary-general', 'Γενικός γραμματέας'], many: ['Secretaries-general', 'Γενικοί γραμματείς'] }, state: { en: ['secretary of state', 'secretaries of state'], el: ['υπουργοσ εξωτερικων', 'υπουργοι εξωτερικων'], name: ['Secretary of state', 'Υπουργός Εξωτερικών'], many: ['Secretaries of state', 'Υπουργοί Εξωτερικών'] },
  patriarch: { en: ['(?:ecumenical )?patriarch', '(?:ecumenical )?patriarchs'], el: ['(?:οικουμενικοσ )?πατριαρχησ', '(?:οικουμενικοι )?πατριαρχεσ'], name: ['Patriarch', 'Πατριάρχης'], many: ['Patriarchs', 'Πατριάρχες'] }, archbishop: { en: ['archbishop', 'archbishops'], el: ['αρχιεπισκοποσ', 'αρχιεπισκοποι'], name: ['Archbishop', 'Αρχιεπίσκοπος'], many: ['Archbishops', 'Αρχιεπίσκοποι'] },
};
const all = (lang, n) => Object.values(ROLES).map(r => r[lang][n]).join('|'), PEOPLE = {
  US: 'us|u\\.s\\.?|usa|american|αμερικαν(?:οσ|οι)', GB: 'uk|u\\.k\\.|british|βρεταν(?:οσ|οι)', england: 'english|αγγλ(?:οσ|οι)', FR: 'french|γαλλ(?:οσ|οι)', DE: 'german|γερμαν(?:οσ|οι)', GR: 'greek|ελληνασ|ελληνεσ', IT: 'italian|ιταλ(?:οσ|οι)', ES: 'spanish|ισπαν(?:οσ|οι)', PT: 'portuguese', RU: 'russian|ρωσ(?:οσ|οι)', TR: 'turkish|τουρκ(?:οσ|οι)', CY: 'cypriot|cyprus|κυπρι(?:οσ|οι)', CA: 'canadian', AU: 'australian', NZ: 'new zealand', IN: 'indian', IL: 'israeli|ισραηλιν(?:οσ|οι)', IE: 'irish', PL: 'polish', BR: 'brazilian', AR: 'argentine|argentinian', MX: 'mexican', JP: 'japanese|ιαπων(?:ασ|εσ)', CN: 'chinese', KR: 'south korean|korean', UA: 'ukrainian|ουκραν(?:οσ|οι)', RS: 'serbian', BG: 'bulgarian', RO: 'romanian', AL: 'albanian', EG: 'egyptian', NL: 'dutch', BE: 'belgian', SE: 'swedish', DK: 'danish', NO: 'norwegian', FI: 'finnish', AT: 'austrian', HU: 'hungarian', CZ: 'czech',
  rome: 'roman|ρωμαι(?:οσ|οι)', byzantium: 'byzantine|eastern roman|βυζαντιν(?:οσ|οι)', ottoman: 'ottoman|οθωμαν(?:οσ|οι)', un: 'un|u\\.n\\.|united nations', nato: 'nato',
}, ADJ = Object.values(PEOPLE).join('|');
/** Places that are no country of today, under the words for them. A king of something else ("king of pop", the band Kings of Leon) is no question about an office. */
const REALMS = {
  england: ['england|english|αγγλιασ?', 'England', 'Αγγλία'], scotland: ['scotland|σκωτιασ?', 'Scotland', 'Σκωτία'], rome: ['rome|(?:the )?roman empire|ρωμησ?|ρωμαικησ αυτοκρατοριασ', 'Roman Empire', 'Ρωμαϊκή Αυτοκρατορία'], byzantium: ['byzantium|(?:the )?byzantine empire|(?:the )?eastern roman empire|βυζαντιου?|βυζαντινησ αυτοκρατοριασ', 'Byzantine Empire', 'Βυζάντιο'], ottoman: ['(?:the )?ottoman empire|(?:the )?ottomans|οθωμανικησ αυτοκρατοριασ|οθωμανων', 'Ottoman Empire', 'Οθωμανική Αυτοκρατορία'],
  prussia: ['prussia|πρωσ[ιί]ασ?', 'Prussia', 'Πρωσία'], macedon: ['macedon|ancient macedonia|(?:αρχαιασ )?μακεδονιασ', 'Macedon', 'Μακεδονία'], sparta: ['sparta|σπαρτησ', 'Sparta', 'Σπάρτη'], bavaria: ['bavaria|βαυαριασ', 'Bavaria', 'Βαυαρία'], jerusalem: ['jerusalem|ιερουσαλημ', 'Jerusalem', 'Ιερουσαλήμ'], bohemia: ['bohemia|βοημιασ', 'Bohemia', 'Βοημία'],
  un: ['(?:the )?(?:un|u\\.n\\.|united nations)|οηε|ηνωμενων εθνων', 'United Nations', 'ΟΗΕ'], nato: ['nato|νατο', 'NATO', 'ΝΑΤΟ'], commission: ['(?:the )?(?:european|eu) commission|ευρωπαικησ επιτροπησ|κομισιον', 'European Commission', 'Ευρωπαϊκή Επιτροπή'], ecb: ['(?:the )?(?:ecb|european central bank)|εκτ|ευρωπαικησ κεντρικησ τραπεζασ', 'European Central Bank', 'Ευρωπαϊκή Κεντρική Τράπεζα'],
  constantinople: ['constantinople|κωνσταντινουπολησ|κωνσταντινουπολεωσ', 'Constantinople', 'Κωνσταντινούπολη'],
};
/** Offices whose number in Wikidata was looked up, some under several numbers, because a country that changed its name has a new office there. The rest is searched for. */
const KNOWN = {
  'president|US': 'Q11696', 'vice|US': 'Q11699', 'state|US': 'Q14213', 'pm|GB': 'Q14211', 'monarch|GB': 'Q9134365 Q111722535 Q110324075', 'monarch|england': 'Q18810062', 'pm|GR': 'Q4377230', 'president|GR': 'Q3409203', 'monarch|GR': 'Q87071077', 'president|FR': 'Q191954', 'pm|FR': 'Q1587677', 'monarch|FR': 'Q18384454 Q3439798', 'chancellor|DE': 'Q4970706', 'president|DE': 'Q25223', 'pm|IT': 'Q796897', 'president|IT': 'Q332711', 'president|CY': 'Q841760',
  'president|RU': 'Q218295', 'pm|IL': 'Q208487', 'monarch|ES': 'Q3847454', 'emperor|JP': 'Q208233', 'pope|': 'Q19546', 'emperor|rome': 'Q842606', 'emperor|byzantium': 'Q18577504', 'sultan|ottoman': 'Q15315411', 'general|un': 'Q81066', 'president|commission': 'Q8882', 'patriarch|constantinople': 'Q60719', 'archbishop|GR': 'Q108242644', 'tsar|RU': 'Q12370489',
};
/** The last year of offices that are no more. Wikidata goes on with the heads of the family, who ruled nothing. */
const ENDED = { 'sultan|ottoman': 1922, 'monarch|england': 1707, 'monarch|scotland': 1707, 'emperor|byzantium': 1453, 'emperor|rome': 480, 'tsar|RU': 1917, 'monarch|FR': 1848, 'monarch|GR': 1974, 'monarch|prussia': 1918, 'monarch|bavaria': 1918, 'monarch|IT': 1946, 'monarch|PT': 1910, 'monarch|RO': 1947, 'monarch|BG': 1946 };
/** What a reader of the list has to know. */
const MORE = { 'monarch|england': ['In 1707 England and Scotland became one kingdom. For those after that search for “British monarchs”.', 'Το 1707 η Αγγλία και η Σκωτία έγιναν ένα βασίλειο. Για τους επόμενους ψάξε «βρετανοί μονάρχες».'] };
/** Asked without a place: whose office is meant, in English and in Greek. */
const HOME = { president: ['US', 'GR'], vice: ['US', 'US'], state: ['US', ''], pm: ['GB', 'GR'], chancellor: ['DE', 'DE'], monarch: ['GB', 'GR'], emperor: ['', ''], general: ['un', 'un'], patriarch: ['constantinople', 'constantinople'], archbishop: ['', 'GR'], sultan: ['ottoman', 'ottoman'], tsar: ['RU', 'RU'], pope: ['', ''] };

const FAR = ['(?:mayor|governor)', '(?:mayors|governors)'], EN = n => `(?:(?:(?:${ADJ}) )?(?:${all('en', n)})(?: of (?:the )?.{2,40}?)??|.{2,30}? ${FAR[n]})`, EL = n => `(?:(?:${ADJ}) )?(?:${all('el', n)})(?: (?!(?:το|τον|την|πριν|μετα|ο|η|οι|κατα|απο)(?: |$))(?:(?:του|τησ|των|στην|στισ|στη|στο) )?.{2,40}?)??`;
const FIRST = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'], PROTOS = ['πρωτ', 'δευτερ', 'τριτ', 'τεταρτ', 'πεμπτ', 'εκτ', 'εβδομ', 'ογδο', 'ενατ', 'δεκατ'], END = '(?: (?:ever|so far|in total|in history|of all time|ολων των εποχων|στην ιστορια|συνολικα|μεχρι σημερα|ως τωρα))*';
const W = '(?:who (?:is|was|were) )?(?:the )?', P = '(?:ποιοσ (?:ειναι|ηταν) )?(?:(?:ο|η) )?', ACC = 'προεδρουσ|πρωθυπουργουσ|καγκελαριουσ|βασιλιαδεσ|βασιλεισ|αυτοκρατορεσ|σουλτανουσ|παπεσ|δημαρχουσ|κυβερνητεσ', GEN = 'προεδρων|πρωθυπουργων|καγκελαριων|βασιλιαδων|βασιλεων|αυτοκρατορων|σουλτανων|παπων|δημαρχων|κυβερνητων';
/** [which question, what to match]. o: the office, n: a number, y: a year, x: a person, w: before or after, m: the most of what, r and p: the office and its place where they stand apart. */
const RULES = [
  ['nth', `${W}(?<n>\\d{1,3}(?:st|nd|rd|th)|${FIRST.join('|')}|last) (?<o>${EN(0)})`], ['nth', `${P}(?<n>\\d{1,3} ?(?:οσ|ησ|η|ο)|(?:${PROTOS.join('|')})(?:οσ|η)|τελευται(?:οσ|α)) (?<o>${EL(0)})`],
  ['year', `${W}(?<o>${EN(0)}) (?:(?:in|during|back in) )?(?<y>\\d{3,4})`], ['year', `${W}(?<o>${EN(0)}) in (?<y>\\d{3,4})`], ['year', `${P}(?<o>${EL(0)}) (?:(?:το|κατα το) )?(?<y>\\d{3,4})`],
  ['near', `(?:who (?:is|was|were|served as|became) )?(?:the )?(?<o>${EN(0)}) (?:right )?(?<w>before|after) (?:president |king |queen |pope )?(?<x>.{2,40}?)(?: died| resigned| left| was (?:shot|killed|assassinated))?`], ['near', `who (?:was|came) (?<w>before|after) (?<x>.{2,40}?) as (?:the )?(?<o>${EN(0)})`], ['near', `who (?<w>succeeded|replaced|followed|preceded) (?<x>.{2,40}?) as (?:the )?(?<o>${EN(0)})`],
  ['near', `${P}(?<o>${EL(0)}) (?<w>πριν|μετα)(?: απο)?(?: (?:τον|την|το))? (?<x>.{2,40})`],
  ['count', `how many (?<r>${all('en', 1)}) (?:has|have|did|does) (?:the )?(?<p>.{2,30}?) (?:had|have|have had)${END}`], ['count', `how many (?<r>${all('en', 1)}) (?:have there been|were there|are there|has there been) (?:in|of) (?:the )?(?<p>.{2,30}?)${END}`], ['count', `how many (?<o>${EN(1)})(?: have there been| has there been| were there| are there| have served| existed)?${END}`],
  ['count', `ποσουσ (?<r>${ACC}) (?:ειχε|εχει|ειχαν|εχουν|εχει αλλαξει|αλλαξε)(?: (?:η|ο|το|οι))? (?<p>.{2,30}?)${END}`], ['count', `ποσοι (?<o>${EL(1)})(?: (?:υπηρξαν|εχουν υπαρξει|ηταν|εχουν περασει|υπαρχουν|εγιναν|περασαν))?${END}`],
  ['most', `${W}(?<m>longest|shortest)(?:[- ](?:serving|reigning|ruling))? (?<o>${EN(0)})${END}`], ['most', `${W}(?<m>youngest|oldest) (?<o>${EN(0)})${END}`], ['most', `${P}(?<m>μακροβιοτερ|συντομοτερ|νεοτερ|νεαροτερ|γηραιοτερ)(?:οσ|η) (?<o>${EL(0)})${END}`],
  ['when', `(?:when|how long) (?:is|was) (?<x>.{2,40}?) (?:the )?(?<o>${EN(0)})`], ['when', `(?:when|what year) did (?<x>.{2,40}?) become (?:the )?(?<o>${EN(0)})`], ['when', `(?:ποτε|ποσα χρονια) (?:ηταν|εγινε|διετελεσε) (?<o>${EL(0)}) (?:ο|η) (?<x>.{2,40})`],
  ['list', `(?:(?:a )?(?:full |complete )?(?:list|names|timeline|chronology) of (?:all )?(?:the )?|all (?:of )?(?:the )?|the |(?:who were|what are|who are) (?:all )?(?:the )?)?(?<o>${EN(1)})(?: (?:in order|list|by year|in chronological order|timeline|in history|names))*`], ['list', `(?:λιστα|καταλογοσ|ονοματα)(?: (?:των|με (?:τουσ|ολουσ τουσ)))? (?<r>${ACC}|${GEN})(?: (?:(?:του|τησ|των) )?(?<p>.{2,30}?))?`], ['list', `(?:(?:λιστα|καταλογοσ)(?: με)?(?: οι)? |ολοι οι |οι |ποιοι ηταν (?:οι )?)?(?<o>${EL(1)})(?: (?:με τη σειρα|με σειρα|χρονολογικα|κατα σειρα|ονοματα))?`],
].map(([ask, s]) => [ask, new RegExp(`^${s}$`, 'd')]);
/** "προέδρους", "προέδρων" -> "πρόεδροι" */
const plain = r => r.replace(/(βασιλιαδ|αυτοκρατορ|παπ|κυβερνητ)ων$/, '$1εσ').replace(/βασιλεων$/, 'βασιλεισ').replace(/(?:ουσ|ων)$/, 'οι');

const roleOf = s => { for (const [key, r] of Object.entries(ROLES)) if (new RegExp(`^(?:${[...r.en, ...r.el].join('|')})$`).test(s)) return key; return ''; }, people = s => Object.keys(PEOPLE).find(k => new RegExp(`^(?:${PEOPLE[k]})$`).test(s)) || '', realm = s => Object.keys(REALMS).find(k => new RegExp(`^(?:${REALMS[k][0]})$`).test(s)) || '';
const LETTERS = { nyc: 'New York City', 'new york': 'New York City', la: 'Los Angeles', sf: 'San Francisco', dc: 'Washington, D.C.', philly: 'Philadelphia' };
/** An office in words: { role, at, place }. at is the code of a country, the key of a realm, or '' for a place that Wikidata has to know. typed: the same words as they were written. */
function officeOf(text, typed, el) {
  const w = text.split(' '), t = typed.split(' '), put = (role, from, to, adj) => {
    const words = w.slice(from, to).join(' ').replace(/^(?:the|του|τησ|των|στην|στισ|στη|στο) /, ''), said = t.slice(from, to).join(' ').replace(/^(?:the|του|της|των|στην|στις|στη|στο) /iu, ''); if (!words) { const at = HOME[role]?.[el ? 1 : 0]; return at == null || (!at && role !== 'pope') ? null : { role, at, place: '', home: !!at }; }
    if (role === 'pope') return null; const at = (adj && people(words)) || realm(words) || (role === 'mayor' ? '' : codeOf(words)), place = LETTERS[words] || (/^[a-z]/.test(said) ? said.replace(/(^|[\s-])(?!of |the |de )(\p{L})/gu, (x, a, b) => a + b.toUpperCase()) : said); if (at) return { role, at, place: '', home: false }; return adj || !/^(?:mayor|governor|archbishop|patriarch|president|pm|vice)$/.test(role) || /\d/.test(words) ? null : { role, at: '', place, home: false };
  };
  for (let n = Math.min(5, w.length); n > 0; n--) { // the longest name of an office first: "secretary of state" before "secretary"
    for (let i = 0; i + n <= w.length; i++) { const role = roleOf(w.slice(i, i + n).join(' ')); if (!role) continue; const after = w.slice(i + n); if (i === 0) return after[0] === 'of' ? put(role, n + 1, w.length) : after.length && !el ? null : put(role, n, w.length); if (!after.length) return people(w.slice(0, i).join(' ')) ? put(role, 0, i, true) : /^(?:mayor|governor)$/.test(role) ? put(role, 0, i) : null; const adj = people(w.slice(0, i).join(' ')); return adj && !after.length ? put(role, 0, i, true) : null; }
  }
  return null;
}
/** { ask, role, at, place, n, year, who, after, most, el } for a search about those who held an office, or null. */
export function office(text, today = dayOf()) {
  const q = String(text).normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[?;.!\s]+$/u, ''), f = fold(q), el = /[α-ω]/.test(f); if (q.length > 90 || q.length < 5 || f.length !== q.length) return null;
  for (const [ask, re] of RULES) {
    const m = re.exec(f); if (!m) continue; const g = m.groups, typed = k => q.slice(...m.indices.groups[k]); let o = null;
    if (g.o != null) o = officeOf(g.o, typed('o'), el); else { const r = plain(g.r), role = roleOf(r); o = g.p ? officeOf(`${r} ${el ? '' : 'of '}${g.p}`, `${r} ${el ? '' : 'of '}${typed('p')}`, el) : role ? officeOf(r, r, el) : null; }
    if (!o) continue; const out = { kind: 'office', ask, el, ...o };
    if (ask === 'nth') { const s = g.n; out.n = /^(?:last|τελευται)/.test(s) ? -1 : +/^\d+/.exec(s)?.[0] || FIRST.indexOf(s) + 1 || PROTOS.findIndex(x => s.startsWith(x)) + 1; if (!out.n) continue; }
    if (ask === 'year') { out.year = +g.y; if (out.year > +today.slice(0, 4) || out.year < 30) continue; }
    if (g.x) { out.who = typed('x').replace(/^(?:ο|η|τον|την) /iu, ''); if (/\d/.test(out.who) || /^(?:the|that|this|him|her|them|now|it|αυτον|αυτην|τωρα)$/.test(fold(out.who))) continue; }
    if (ask === 'near') out.after = /^(?:after|succeeded|replaced|followed|μετα)$/.test(g.w); if (ask === 'most') out.most = /^(?:longest|μακροβιοτερ)/.test(g.m) ? 'long' : /^(?:shortest|συντομοτερ)/.test(g.m) ? 'short' : /^(?:youngest|νεοτερ|νεαροτερ)/.test(g.m) ? 'young' : 'old';
    return out;
  }
  return null;
}
/** "Prime minister, Greece" */
export const placeOf = q => (q.at ? (REALMS[q.at] ? REALMS[q.at][q.el ? 2 : 1] : nameOf(q.at, q.el)) : q.place), titleOf = (q, many) => [ROLES[q.role][many ? 'many' : 'name'][q.el ? 1 : 0], placeOf(q)].filter(Boolean).join(!q.at && /\p{Script=Greek}/u.test(q.place) ? ' ' : ', ');

// ---------- the question for Wikidata ----------
/** The numbers of the office, when they are known. */
export const known = q => (KNOWN[`${q.role}|${q.at}`] || '').split(' ').filter(Boolean);
/** What to look for by name when they are not: [words, language]. */
export function names(q) {
  const role = { pm: 'prime minister', general: 'secretary-general', state: 'secretary of state', vice: 'vice president' }[q.role] || q.role, greek = /\p{Script=Greek}/u.test(q.place); if (greek) return [[`${ROLES[q.role].name[1]} ${q.place}`, 'el'], [`${ROLES[q.role].name[1]} της ${q.place}`, 'el'], [`${ROLES[q.role].name[1]} του ${q.place}`, 'el']];
  const place = q.at ? (REALMS[q.at] ? REALMS[q.at][1] : nameOf(q.at)) : q.place, the = /^(?:Netherlands|Philippines|Czech|United|Roman|Byzantine|Ottoman|European|Maldives|Bahamas|DR )/.test(place) ? 'the ' : ''; return [...(q.role === 'monarch' ? ['monarch', 'king'] : [role]).map(r => [`${r} of ${the}${place}`, 'en'])];
}
/** Asked about a person and without a place, the office can be that of another country: the president before Macron. The same question for each of the others. */
const WIDE = { president: ['US', 'GR', 'FR', 'RU', 'CY', 'IT', 'DE'], pm: ['GB', 'GR', 'IT', 'FR', 'IL'], monarch: ['GB', 'GR', 'ES', 'england'] };
export const others = q => (q.home && q.who && WIDE[q.role] ? WIDE[q.role].filter(at => at !== q.at).map(at => ({ ...q, at, home: false })) : []);
/** The head of the government or of the state of a country, for the countries that are not looked up. */
export const headOf = q => (/^[A-Z]{2}$/.test(q.at) && { pm: 'P1313', chancellor: 'P1313', president: 'P1906' }[q.role]) || '';
/** Everybody who held one of the offices `ids`. Only people, only with a day on which it began, and only those with a page in some Wikipedia, because the figures of films and the jokes of visitors stand there too. */
export function sparql(q, ids) {
  if (ids.some(i => !/^Q\d+$/.test(i))) throw new Error('Not an item'); const head = !ids.length && headOf(q); if (!ids.length && !head) throw new Error('No office');
  return ['SELECT ?o ?p ?pLabel ?other ?a ?ap ?b ?bp ?n ?born WHERE {', head ? `  ?c wdt:P297 "${q.at}" ; wdt:${head} ?o .` : `  VALUES ?o { ${ids.map(i => 'wd:' + i).join(' ')} }`, '  ?s ps:P39 ?o ; wikibase:rank ?rank ; pqv:P580 [ wikibase:timeValue ?a ; wikibase:timePrecision ?ap ] . FILTER(?rank != wikibase:DeprecatedRank)', '  ?p p:P39 ?s ; wdt:P31 wd:Q5 ; wikibase:sitelinks ?links . FILTER(?links > 0)',
    '  OPTIONAL { ?s pqv:P582 [ wikibase:timeValue ?b ; wikibase:timePrecision ?bp ] }', '  OPTIONAL { ?s pq:P1545 ?n }', '  OPTIONAL { ?p wdt:P569 ?born }', ...(q.el ? ['  OPTIONAL { ?p rdfs:label ?other . FILTER(LANG(?other) = "en") }'] : []), `  SERVICE wikibase:label { bd:serviceParam wikibase:language "${q.el ? 'el,en,mul' : 'en,mul'}" . }`, '} ORDER BY ?a LIMIT 2000'].join('\n');
}

// ---------- who held it, and when ----------
const DAY = 864e5, SHORT = 45 * DAY, ms = s => { const m = /^(-?)0*(\d+)-(\d\d)-(\d\d)/.exec(s || ''); if (!m) return NaN; const d = new Date(0); d.setUTCFullYear(m[1] ? -m[2] : +m[2], m[3] - 1, +m[4]); return d.getTime(); };
/** The answer of Wikidata as [{ o, id, name, other, from, to, fine, ends, n, born }]: times in milliseconds, fine and ends say how exact they are (11 a day, 9 a year). */
export function rows(json) {
  return (json?.results?.bindings || []).map(b => { const v = k => b[k]?.value || '', id = k => /Q\d+$/.exec(v(k))?.[0]; return { o: id('o'), id: id('p'), name: v('pLabel'), other: v('other'), from: ms(v('a')), to: ms(v('b')), fine: +v('ap') || 9, ends: +v('bp') || 0, n: /^\d{1,3}$/.test(v('n')) ? +v('n') : 0, born: ms(v('born')) }; }).filter(r => r.id && r.name && !/^Q\d+$/.test(r.name) && Number.isFinite(r.from) && r.fine >= 7);
}
/** One entry for each time that somebody held the office. Cabinets and reigns that follow each other are one time, the way people count. */
export function terms(list) {
  const out = []; for (const r of [...list].sort((a, b) => a.from - b.from || (b.to || 0) - (a.to || 0))) {
    const e = out.findLast(x => x.id === r.id && (r.from <= x.from + 3 * DAY || !Number.isFinite(x.to) || r.from <= x.to + 3 * DAY || (r.from <= x.to + SHORT && !out.some(y => y.id !== r.id && y.from > x.from && y.from >= x.to - 3 * DAY))));
    if (!e) { out.push({ ...r, n: new Set(r.n ? [r.n] : []) }); continue; }
    if (r.n) e.n.add(r.n); if (!Number.isFinite(e.born)) e.born = r.born; if (Number.isFinite(r.to) ? !(e.to >= r.to) : r.from > e.from + SHORT) { e.to = r.to; e.ends = r.ends; }
  }
  // Somebody who is said to have stayed for more than forty years while three others came and went has a wrong day there.
  for (const x of out) if (x.to - x.from > 40 * 365 * DAY && new Set(out.filter(y => y.id !== x.id && y.from > x.from + DAY && y.from < x.to - DAY && y.to < x.to - DAY).map(y => y.id)).size > 2) { x.to = NaN; x.ends = 0; }
  return out;
}
/** Those whose time begins on a day to come, such as somebody who was elected, stand apart from those who have held the office. */
export const within = (q, x) => !(new Date(x.from).getUTCFullYear() > ENDED[`${q.role}|${q.at}`]);
export const split = (l, now = Date.now()) => ({ held: l.filter(x => x.from <= now), next: l.filter(x => x.from > now) });
/** Is the term going on? Only the last one can be: an older one without an end has one that Wikidata does not know. */
const open = (l, i, now) => l[i].to > now || !Number.isFinite(l[i].to) && !l.slice(i + 1).some(x => x.from > l[i].from + 400 * DAY) && now - l[i].from < 75 * 365 * DAY;
/** Stretches of more than a year and a month in which Wikidata has nobody: [from, to]. */
export function gaps(l) { const out = []; let end = null; l.forEach((x, i) => { if (end != null && x.from - end > 400 * DAY) out.push([end, x.from]); const to = Number.isFinite(x.to) ? x.to : (l[i + 1]?.from ?? x.from); end = Math.max(end ?? -Infinity, to); }); return out; }
const year = t => new Date(t).getUTCFullYear(), yearText = (t, el) => { const y = year(t); return y > 99 ? String(y) : y > 0 ? `${y} ${el ? 'μ.Χ.' : 'AD'}` : `${1 - y} ${el ? 'π.Χ.' : 'BC'}`; };
const dayText = (t, fine, el) => (fine >= 11 && year(t) > 1752 ? new Date(t).toLocaleDateString(el ? 'el-GR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : fine === 10 && year(t) > 1752 ? new Date(t).toLocaleDateString(el ? 'el-GR' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : fine < 9 ? (el ? 'περίπου ' : 'about ') + yearText(t, el) : yearText(t, el));
/** "2015–2019", "since 2025" */
export function years(l, i, el, now) { const x = l[i], a = yearText(x.from, el); if (open(l, i, now)) return el ? `από το ${a}` : `since ${a}`; if (!Number.isFinite(x.to)) return el ? `από το ${a}, το τέλος δεν είναι γνωστό` : `from ${a}, the end is not known`; const b = yearText(x.to, el), end = / (?:AD|BC|μ\.Χ\.|π\.Χ\.)$/.exec(a)?.[0]; return a === b ? a : `${end && b.endsWith(end) ? a.slice(0, -end.length) : a}–${b}`; }
const span = (l, i, el, now) => { const x = l[i], a = dayText(x.from, x.fine, el); return open(l, i, now) ? (el ? `${a} έως σήμερα.` : `Since ${a}.`) : Number.isFinite(x.to) ? (el ? `${a} έως ${dayText(x.to, x.ends, el)}.` : `From ${a} to ${dayText(x.to, x.ends, el)}.`) : el ? `Αρχή: ${a}.` : `From ${a}.`; };
const words = s => fold(String(s)).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean), same = (name, who) => { const n = words(name), w = words(who).filter(x => x.length > 1); return w.length > 0 && w.every(x => n.some(y => x === y || sameNoun(y, x) || (/[α-ω]/.test(x) && x.length > 4 && y.startsWith(x.replace(/(?:ου|η|α|ο)$/, '')) && y.length - x.length < 3))); };
const lasted = (l, i, now) => (open(l, i, now) ? now : Number.isFinite(l[i].to) ? l[i].to : l[i + 1]?.from ?? l[i].from) - l[i].from;
const long = (t, el) => { const d = Math.round(t / DAY), y = Math.floor(d / 365.2425), m = Math.floor((d - y * 365.2425) / 30.44); if (d < 60) return el ? `${d} ${d === 1 ? 'ημέρα' : 'ημέρες'}` : `${d} ${d === 1 ? 'day' : 'days'}`; const a = y && (el ? `${y} ${y === 1 ? 'χρόνος' : 'χρόνια'}` : `${y} ${y === 1 ? 'year' : 'years'}`), b = m && (el ? `${m} ${m === 1 ? 'μήνας' : 'μήνες'}` : `${m} ${m === 1 ? 'month' : 'months'}`); return [a, b].filter(Boolean).join(el ? ' και ' : ' and '); };
const th = (n, el) => (el ? `${n}ος` : n + (/1[1-3]$/.test(n) ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));

/** The number that each term has. Wikidata gives it for some offices. Where the numbers it gives are those of counting, the rest is counted. */
export function numbered(l) {
  const own = l.map(x => (x.n.size === 1 ? [...x.n][0] : 0)), told = own.map((n, i) => [n, i]).filter(x => x[0]), fits = told.filter(([n, i]) => n === i + 1).length; return told.length > 4 && fits / told.length > 0.8 && told.length / l.length > 0.6 ? l.map((x, i) => i + 1) : own;
}
/** The answer: { ask, answer, small, lines, list, note }, or null when Wikidata knows too little. list: the numbers of the terms to show, the newest first. */
export function answerOffice(q, every, now = Date.now()) {
  const { held: l, next: soon } = split(every.filter(x => within(q, x)), now), { el } = q, over = !!ENDED[`${q.role}|${q.at}`], t = (en, gr) => (el ? gr : en), at = i => years(l, i, el, now), who = i => `${l[i].name}, ${at(i)}`, title = titleOf(q), nums = numbered(l), holes = gaps(l), last = l.length - 1; if (l.length < 2) return null;
  const hole = holes.length ? t(`Wikidata has nobody for ${holes.slice(-2).map(([a, b]) => `${yearText(a)} to ${yearText(b)}`).join(' and ')}${holes.length > 2 ? ` and for ${holes.length - 2} earlier ${holes.length === 3 ? 'stretch' : 'stretches'}` : ''}.`, `Τα Wikidata δεν έχουν κανέναν για ${holes.slice(-2).map(([a, b]) => `${yearText(a, true)} έως ${yearText(b, true)}`).join(' και ')}${holes.length > 2 ? ` και για ${holes.length - 2} ακόμη ${holes.length === 3 ? 'διάστημα' : 'διαστήματα'} πιο πριν` : ''}.`) : '';
  const beside = i => [i > 0 && t(`Before: ${who(i - 1)}.`, `Πριν: ${who(i - 1)}.`), i < last && t(`After: ${who(i + 1)}.`, `Μετά: ${who(i + 1)}.`)].filter(Boolean), small = title[0].toLowerCase() + title.slice(1), later = soon.length ? t(`Next: ${soon[0].name}, from ${dayText(soon[0].from, soon[0].fine)}.`, `Επόμενος: ${soon[0].name}, ${dayText(soon[0].from, soon[0].fine, true)}.`) : '', more = MORE[`${q.role}|${q.at}`]?.[el ? 1 : 0] || '';
  if (q.ask === 'list') return { ask: titleOf(q, true), answer: '', lines: [later].filter(Boolean), list: l.map((x, i) => i).reverse(), note: [more, hole].filter(Boolean).join(' ') };
  if (q.ask === 'count') { const n = new Set(l.map(x => x.id)).size, top = nums[last]; return { ask: titleOf(q, true), answer: t(`${n} people`, `${n} άνθρωποι`), lines: [l.length > n && t(`They held the office ${l.length} times, because some came back.`, `Ανέλαβαν ${l.length} φορές, γιατί μερικοί επέστρεψαν.`), top > 0 && top !== n && t(`${l[last].name} is counted as number ${top}.`, `Επίσημη αρίθμηση: ${l[last].name}, αριθμός ${top}.`), t(`The first: ${who(0)}. The latest: ${who(last)}.`, `Ο πρώτος: ${who(0)}. Ο πιο πρόσφατος: ${who(last)}.`)].filter(Boolean), list: [], note: [hole, t('Acting holders are counted where Wikidata has them.', 'Μετράνε και οι προσωρινοί, όπου τους έχουν τα Wikidata.')].filter(Boolean).join(' ') }; }
  if (q.ask === 'nth') {
    const i = q.n === -1 ? last : q.n === 1 && nums[0] !== 1 && !nums.includes(1) ? 0 : nums.indexOf(q.n); if (i < 0) return { ask: titleOf(q, true), answer: '', lines: [t(`Wikidata gives nobody the number ${q.n}.`, `Τα Wikidata δεν δίνουν σε κανέναν τον αριθμό ${q.n}.`)], list: l.map((x, k) => k).reverse(), note: hole };
    return { ask: q.n === -1 ? over ? t(`The last ${small}`, `Ο τελευταίος: ${title}`) : t(`The latest: ${small}`, `Ο πιο πρόσφατος: ${title}`) : `${th(q.n, el)} ${small}`, answer: l[i].name, id: l[i].id, lines: [span(l, i, el, now), ...beside(i).slice(q.n === 1 && i > 0 ? 1 : 0)], list: [], note: q.n === 1 && !nums[i] ? [t('The earliest that Wikidata has.', 'Ο πιο παλιός που έχουν τα Wikidata.'), hole].filter(Boolean).join(' ') : '' };
  }
  if (q.ask === 'year') {
    const a = Date.UTC(q.year, 0, 1), b = Date.UTC(q.year + 1, 0, 1), fix = d => { const x = new Date(d); if (q.year < 100) x.setUTCFullYear(d === a ? q.year : q.year + 1); return x.getTime(); }, on = l.map((x, i) => i).filter(i => l[i].from < fix(b) && l[i].from + Math.max(lasted(l, i, now), 0) >= fix(a)), ask = `${title}, ${q.year}`;
    if (!on.length) { const i = l.findLastIndex(x => x.from < fix(a)); return { ask, answer: t('Nobody in Wikidata', 'Κανείς στα Wikidata'), lines: [i >= 0 && t(`The last before: ${who(i)}.`, `Ο τελευταίος πριν: ${who(i)}.`), i < last && t(`The next after: ${who(i + 1)}.`, `Ο επόμενος: ${who(i + 1)}.`)].filter(Boolean), list: [], note: t('The office can have been empty, or the entry is missing.', 'Μπορεί η θέση να ήταν κενή ή να λείπει η εγγραφή.') }; }
    const most = [...on].sort((x, y) => { const part = i => Math.min(l[i].from + lasted(l, i, now), fix(b)) - Math.max(l[i].from, fix(a)); return part(y) - part(x); })[0]; if (on.length === 1) return { ask, answer: l[most].name, id: l[most].id, lines: [span(l, most, el, now), ...beside(most)], list: [], note: '' };
    return { ask, answer: on.map(i => l[i].name).filter((x, i, a) => a.indexOf(x) === i).slice(0, 4).join(', '), lines: on.map(i => `${l[i].name}: ${span(l, i, el, now).replace(/^(?:From|Since) /, x => x.toLowerCase())}`), list: [], note: '' };
  }
  if (q.ask === 'most') {
    const sum = new Map(); l.forEach((x, i) => { const v = q.most === 'long' || q.most === 'short' ? lasted(l, i, now) : x.from - x.born, o = sum.get(x.id); if (!Number.isFinite(v) || v < 0 || (q.most !== 'long' && q.most !== 'short' && (v < 0 || x.fine < 9))) return; if (q.most === 'long' || q.most === 'short') sum.set(x.id, { i, v: v + (o?.v || 0) }); else if (!o || (q.most === 'old' ? v > o.v : v < o.v)) sum.set(x.id, { i, v }); });
    const s = [...sum.values()].filter(x => q.most !== 'short' || !open(l, x.i, now)).sort((a, b) => (q.most === 'long' || q.most === 'old' ? b.v - a.v : a.v - b.v)); if (s.length < 3) return null; const say = v => (q.most === 'long' || q.most === 'short' ? long(v, el) : t(`${Math.floor(v / DAY / 365.2425)} years old`, `${Math.floor(v / DAY / 365.2425)} ετών`));
    const head = { long: t('Longest in office', 'Τα περισσότερα χρόνια'), short: t('Shortest in office', 'Ο πιο σύντομος'), young: t('Youngest on the first day', 'Ο νεότερος την πρώτη ημέρα'), old: t('Oldest on the first day', 'Ο μεγαλύτερος σε ηλικία την πρώτη ημέρα') }[q.most];
    return { ask: `${head}: ${el ? title : small}`, answer: l[s[0].i].name, id: l[s[0].i].id, small: say(s[0].v), lines: s.slice(1, 5).map((x, k) => `${k + 2}. ${l[x.i].name}, ${say(x.v)}`), list: [], note: [q.most === 'long' && s.some(x => l.filter(y => y.id === l[x.i].id).length > 1) && t('All times in office are added up.', 'Όλες οι θητείες του καθενός μαζί.'), hole].filter(Boolean).join(' ') };
  }
  const mine = l.map((x, i) => i).filter(i => same(l[i].name, q.who) || same(l[i].other, q.who)); if (!mine.length) return null;
  if (q.ask === 'when') { const ids = [...new Set(mine.map(i => l[i].id))].reverse(), i = ids[0]; const own = mine.filter(k => l[k].id === i); return { ask: `${l[own[0]].name} · ${title}`, answer: own.map(at).join(', '), lines: [own.length === 1 && span(l, own[0], el, now), t(`In all: ${long(own.reduce((a, k) => a + lasted(l, k, now), 0))}.`, `Συνολικά: ${long(own.reduce((a, k) => a + lasted(l, k, now), 0), true)}.`), ...ids.slice(1, 4).map(id => { const o = mine.filter(k => l[k].id === id); return `${l[o[0]].name}: ${o.map(at).join(', ')}.`; })].filter(Boolean), list: [], note: '' }; }
  // Before or after somebody. A break of less than 100 days, when a caretaker ran an election, does not end a time in office.
  const runs = []; for (const i of mine) { const r = runs.at(-1); if (r && l[r.at(-1)].id === l[i].id && l[i].from - (l[r.at(-1)].to || 0) < 100 * DAY) r.push(i); else runs.push([i]); }
  const found = runs.reverse().map(r => { const k = q.after ? r.at(-1) + 1 : r[0] - 1; return { r, k: k >= 0 && k <= last && l[k].id !== l[r[0]].id ? k : -1 }; }), good = found.filter(x => x.k >= 0); if (!good.length) return { ask: `${title}, ${q.after ? t('after', 'μετά') : t('before', 'πριν')}: ${l[mine[0]].name}`, answer: q.after ? t('Nobody yet', 'Κανείς ακόμη') : t('Nobody', 'Κανείς'), lines: [who(mine.at(-1))], list: [], note: hole };
  const part = r => `${l[r[0]].name}, ${r.length > 1 ? open(l, r.at(-1), now) ? t(`since ${yearText(l[r[0]].from)}`, `από το ${yearText(l[r[0]].from, true)}`) : `${yearText(l[r[0]].from, el)}–${yearText(l[r.at(-1)].to, el)}` : at(r[0])}`, step = k => (q.after ? k + 1 : k - 1), x = good[0], next = step(x.k);
  return { ask: `${title}, ${q.after ? t('after', 'μετά') : t('before', 'πριν')}: ${part(x.r)}`, answer: l[x.k].name, id: l[x.k].id, lines: [span(l, x.k, el, now), next >= 0 && next <= last && (q.after ? t(`Then: ${who(next)}.`, `Ύστερα: ${who(next)}.`) : t(`Before that: ${who(next)}.`, `Πιο πριν: ${who(next)}.`)), ...good.slice(1, 4).map(y => t(`${q.after ? 'After' : 'Before'} ${part(y.r)}: ${l[y.k].name}.`, `${part(y.r)}, ${q.after ? 'μετά' : 'πριν'}: ${l[y.k].name}.`))].filter(Boolean), list: [], note: '' };
}
