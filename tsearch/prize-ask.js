// "who won the Nobel Prize in Physics in 1921", "πόσα Όσκαρ έχει η Μέριλ Στριπ": reads which prize a question is about and what it wants to know, and answers from the list in data/prizes. No DOM and no network here, so tests can import it.
import { fold, words } from './text.js';
import { root, sameNoun, isGreek } from './greek.js';
import { NOBEL, OTHERS } from './prizes.js';

const nobel = Object.keys(NOBEL), oscars = Object.keys(OTHERS).filter(k => k.startsWith('oscar'));
/** What a prize is called on the card: English, Greek, and the two for several of them. */
export const NAMES = {
  'nobel-physics': ['Nobel Prize in Physics', 'Νόμπελ Φυσικής'], 'nobel-chemistry': ['Nobel Prize in Chemistry', 'Νόμπελ Χημείας'], 'nobel-medicine': ['Nobel Prize in Physiology or Medicine', 'Νόμπελ Ιατρικής'], 'nobel-literature': ['Nobel Prize in Literature', 'Νόμπελ Λογοτεχνίας'], 'nobel-peace': ['Nobel Peace Prize', 'Νόμπελ Ειρήνης'], 'nobel-economics': ['Nobel Prize in Economics', 'Νόμπελ Οικονομικών'],
  'oscar-picture': ['Oscar for Best Picture', 'Όσκαρ Καλύτερης Ταινίας'], 'oscar-director': ['Oscar for Best Director', 'Όσκαρ Σκηνοθεσίας'], 'oscar-actor': ['Oscar for Best Actor', 'Όσκαρ Α΄ Ανδρικού Ρόλου'], 'oscar-actress': ['Oscar for Best Actress', 'Όσκαρ Α΄ Γυναικείου Ρόλου'], 'oscar-supporting-actor': ['Oscar for Best Supporting Actor', 'Όσκαρ Β΄ Ανδρικού Ρόλου'], 'oscar-supporting-actress': ['Oscar for Best Supporting Actress', 'Όσκαρ Β΄ Γυναικείου Ρόλου'], 'oscar-foreign': ['Oscar for Best International Feature Film', 'Όσκαρ Διεθνούς Ταινίας'], 'oscar-animated': ['Oscar for Best Animated Feature', 'Όσκαρ Ταινίας Κινουμένων Σχεδίων'],
  palme: ['Palme d’Or', 'Χρυσός Φοίνικας'], lion: ['Golden Lion', 'Χρυσός Λέοντας'], ballon: ['Ballon d’Or', 'Χρυσή Μπάλα'], 'ballon-women': ['Ballon d’Or Féminin', 'Χρυσή Μπάλα Γυναικών'], 'nba-mvp': ['NBA Most Valuable Player', 'MVP του NBA'],
  fields: ['Fields Medal', 'Μετάλλιο Φιλντς'], turing: ['Turing Award', 'Βραβείο Τούρινγκ'], abel: ['Abel Prize', 'Βραβείο Άμπελ'], pritzker: ['Pritzker Architecture Prize', 'Βραβείο Πρίτσκερ'], booker: ['Booker Prize', 'Βραβείο Μπούκερ'],
};

const FIELDS = [['nobel-physics', 'physics', 'φυσικησ|φυσικη'], ['nobel-chemistry', 'chemistry', 'χημειασ|χημεια'], ['nobel-medicine', '(?:physiology or medicine|physiology and medicine|medicine|physiology)', 'ιατρικησ|ιατρικη|φυσιολογιασ'], ['nobel-literature', 'literature', 'λογοτεχνιασ|λογοτεχνια'], ['nobel-peace', 'peace', 'ειρηνησ|ειρηνη'], ['nobel-economics', '(?:economic sciences?|economics?|economy)', 'οικονομιασ|οικονομικων(?: επιστημων)?|οικονομια']];
const PARTS = [
  ['oscar-supporting-actor', 'best supporting actor', "(?:β['΄’]?|β'|δευτερου|2ου) ανδρικου(?: ρολου)?"], ['oscar-supporting-actress', 'best supporting actress', "(?:β['΄’]?|δευτερου|2ου) γυναικειου(?: ρολου)?"],
  ['oscar-foreign', 'best (?:foreign(?: language)?|international)(?: feature)?(?: film| movie)', '(?:καλυτερησ )?(?:ξενογλωσσησ|διεθνουσ|ξενησ) ταινιασ'], ['oscar-animated', 'best animated (?:feature|film|movie)(?: film)?', '(?:καλυτερησ )?(?:ταινιασ )?κινουμενων σχεδιων'],
  ['oscar-picture', 'best (?:picture|film|movie|motion picture)', 'καλυτερησ ταινιασ|καλυτερη ταινια|ταινιασ'], ['oscar-director', '(?:best )?direct(?:or|ing)', '(?:καλυτερησ )?σκηνοθεσιασ|καλυτερου σκηνοθετη'], ['oscar-actor', 'best (?:lead(?:ing)? |male )?actor', "(?:α['΄’]?|πρωτου|1ου) ανδρικου(?: ρολου)?|καλυτερου ηθοποιου|ανδρικησ ερμηνειασ|ανδρικου ρολου"], ['oscar-actress', 'best (?:lead(?:ing)? |female )?actress', "(?:α['΄’]?|πρωτου|1ου) γυναικειου(?: ρολου)?|καλυτερησ ηθοποιου|γυναικειασ ερμηνειασ|γυναικειου ρολου"],
];
const NOB = 'nobel(?: memorial)?(?: prizes?| awards?)?', OSC = '(?:academy awards?|oscars?)', BOOK = '(?: prizes?| awards?)?';
/** Each way to name a prize, the longest first. A name without a prize in it, "best picture", needs a year or a winner beside it. */
const WAYS = [
  ...FIELDS.flatMap(([id, en, el]) => [[[id], `${NOB} (?:(?:in|for|of) )?${en}|nobel ${en}${BOOK}|${en} nobel${BOOK}`], [[id], `(?:βραβει(?:ο|α) )?νομπελ (?:για την? |στην? )?(?:${el})`]]),
  [nobel, `${NOB}|(?:βραβει(?:ο|α) )?νομπελ`],
  ...PARTS.flatMap(([id, en, el]) => [[[id], `${OSC} (?:(?:for|in) )?(?:the )?${en}|${en} (?:at the )?${OSC}`], [[id], `(?:βραβει(?:ο|α) )?οσκαρ (?:για (?:την? |τον? |το )?)?(?:${el})`]]),
  [oscars, `${OSC}|(?:βραβει(?:ο|α) )?οσκαρ`],
  [['palme'], "palmes? d['’]or|golden palms?|χρυσ(?:οσ|ο|ουσ|οι|ου) φοινικ(?:ασ|α|εσ)"], [['lion'], 'golden lions?|χρυσ(?:οσ|ο|ου) λεοντ(?:ασ|α)|χρυσ(?:ο|α) λιονταρι(?:α)?'],
  [['ballon-women'], "(?:women['’]?s?|female) ballons? d['’]?or|ballons? d['’]?or feminin|χρυσ(?:η|εσ) μπαλ(?:α|εσ) (?:των )?γυναικων"], [['ballon'], "ballons? d['’]?ors?|χρυσ(?:η|ησ|εσ|ων) μπαλ(?:α|ασ|εσ|ων)"], [['nba-mvp'], 'nba (?:season )?mvps?(?: awards?)?|mvps? (?:awards? )?(?:of|in) the nba|mvp (?:του |στο )?nba|nba most valuable player(?: award)?'],
  [['fields'], 'fields medals?|μεταλλι(?:ο|α) (?:φιλντσ|fields)'], [['turing'], 'turing (?:awards?|prizes?)|βραβειο (?:turing|τουρινγκ|τιουρινγκ)'], [['abel'], 'abel prizes?|βραβειο (?:abel|αμπελ)'], [['pritzker'], 'pritzker(?: architecture)?(?: prizes?| awards?)?|βραβειο (?:pritzker|πριτσκερ|πριτζκερ)'], [['booker'], '(?:man )?booker (?:prizes?|awards?)|βραβειο (?:booker|μπουκερ)'],
].map(([ids, s]) => [ids, new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`, 'u')]);
const BARE = PARTS.filter(([id]) => id !== 'oscar-director').map(([id, en]) => [[id], new RegExp(`(?<![\\p{L}\\p{N}])${en}(?![\\p{L}\\p{N}])`, 'u')]).concat([[['oscar-director'], /(?<![\p{L}\p{N}])best director(?![\p{L}\p{N}])/u]]);

const FILL = /^(?:who|whom|which|what|won|win|wins|got|get|received|was|were|is|are|did|the|a|an|in|for|of|to|by|at|on|and|awarded|given|person|people|film|films|movie|movies|picture|player|writer|author|scientist|scientists|year|winner|winners|winning|laureate|laureates|recipient|recipients|prize|prizes|award|awards|all|list|ever|has|have|been|past|previous|names?|show|me|ποιοσ|ποια|ποιοι|ποιον|ποιο|ποιεσ|τι|πηρε|πηραν|κερδισε|κερδισαν|εχει|εχουν|παρει|κερδισει|το|τα|τη|την|τον|του|τησ|τουσ|ο|η|οι|στο|στα|στη|στην|για|με|απο|ειναι|ηταν|ταινια|ταινιεσ|νικητησ|νικητεσ|νικητρια|νικητριεσ|νικητων|νικητη|βραβευτηκε|βραβευτηκαν|βραβευμενοι|τιμηθηκε|τιμηθηκαν|δοθηκε|απονεμηθηκε|βραβειο|βραβεια|χρονια|ετοσ|ολοι|ολεσ|ολα|λιστα|καταλογοσ|παικτησ|επιστημονεσ)$/;
const NOW = /^(?:latest|last|newest|recent|current|most|this|years?|years|τελευται(?:ο|α|οσ|οι)|φετινο|φετινα|φετοσ|περσι)$/, WIN = /^(?:who|won|winners?|laureates?|recipients?|list|ποιοσ|ποια|ποιοι|ποιεσ|πηρε|πηραν|κερδισε|νικητ(?:ησ|εσ|ρια|ριεσ|ων)|τελευται(?:ο|α|οσ|οι)|latest|last|βραβευμενοι)$/;
const THE = '(?:the |a |an )?', O = '(?:ο |η |το |οι |τα )?', ANY = '(?:(?:the|a|an|any|his|her|their|its|first|με|το|τα|τη|την|καποιο|κανενα|βραβειο|καποια|καμια|μια|ενα) )*', N = '(.{2,60}?)', TOOK = '(?:πηρε|κερδισε|πηραν|κερδισαν|τιμηθηκε|βραβευτηκε|εχει παρει|εχει κερδισει|εχουν παρει|εχουν κερδισει|εχει τιμηθει|ειχε παρει)', GOT = '(?:win|won|receive|received|get|got|gotten|earn|earned|been awarded|awarded|have|has)', AW = '(?: (?:prizes?|awards?|βραβει(?:ο|α)))?';
const RE = s => new RegExp(`^${s}$`, 'd');
/** The ways to ask about one name, with § for the prize. sub: did, count, when or why. `loose` ones count only when the name is on the list. */
const FORMS = [
  [RE(`how many ${ANY}§${AW} (?:did|does|do|has|have) ${THE}${N}(?: ever)?(?: ${GOT})?`), 'count'], [RE(`(?:number of|how many times (?:did|has)) ${THE}${N} (?:won|win) ${ANY}§${AW}`), 'count'], [RE(`ποσ(?:α|εσ|ουσ|οι) §${AW} (?:εχει (?:παρει |κερδισει )?|πηρε |κερδισε |εχουν (?:παρει |κερδισει )?)${O}${N}`), 'count'], [RE(`ποσεσ φορεσ ${TOOK} ${O}${N} ${ANY}§${AW}`), 'count'],
  [RE(`(?:when|what year|in what year|in which year) did ${THE}${N} ${GOT} ${ANY}§${AW}`), 'when'], [RE(`(?:ποτε|ποια χρονια|ποιο ετοσ|ποια χρονολογια) ${TOOK} ${O}${N} ${ANY}§${AW}`), 'when'], [RE(`(?:ποτε|ποια χρονια) ${TOOK} ${ANY}§${AW} ${O}${N}`), 'when'],
  [RE(`why did ${THE}${N} ${GOT} ${ANY}§${AW}`), 'why'], [RE(`(?:for )?(?:what|which (?:film|movie|role|work|discovery)) did ${THE}${N} ${GOT} ${ANY}§${AW}(?: for)?`), 'why'], [RE(`(?:γιατι|για ποι(?:ο|α|ον) (?:ταινια|εργο|λογο|ρολο|ανακαλυψη)|για ποι(?:ο|α)|με ποια ταινια) ${TOOK} ${O}${N} ${ANY}§${AW}`), 'why'], [RE(`(?:γιατι|για ποι(?:ο|α|ον) (?:ταινια|εργο|λογο|ρολο|ανακαλυψη)|με ποια ταινια) ${TOOK} ${ANY}§${AW} ${O}${N}`), 'why'],
  [RE(`(?:did|has|have|was|were|does|do) ${THE}${N} (?:ever )?${GOT} ${ANY}§${AW}`), 'did'], [RE(`(?:is|was) ${THE}${N} an? §${AW} (?:winner|laureate|recipient)`), 'did'], [RE(`${TOOK} (?:ποτε )?${O}${N} (?:ποτε )?${ANY}§${AW}`), 'did'], [RE(`${TOOK} (?:ποτε )?${ANY}§${AW} ${O}${N}`), 'did'], [RE(`${O}${N} ${TOOK} (?:ποτε )?${ANY}§${AW}`), 'did'], [RE(`εχει ${O}${N} (?:παρει |κερδισει )?(?:ποτε )?${ANY}§${AW}`), 'did'],
  [RE(`${THE}${N}(?:['’]s)? §${AW}`), 'did', true], [RE(`§${AW} (?:of |for |του |τησ |στον |στην )?${N}`), 'did', true],
];
const MOST = /^(?:who (?:has )?(?:won|has|have|got) (?:the )?most §(?: awards?| prizes?)?|most §(?: awards?| prizes?)?(?: wins?| winners?| won)?(?: ever)?|(?:which|what) (?:player|film|movie|person|actor|actress|director) (?:has )?(?:won|has) (?:the )?most §(?: awards?| prizes?)?|ποι(?:οσ|α|οι) (?:εχει |εχουν )?(?:παρει |κερδισει |πηρε |πηραν |κερδισε )?(?:τα |τισ |τουσ )?περισσοτερ(?:α|εσ|ουσ) §|τα περισσοτερα §|οι περισσοτερεσ §)$/;
const COUNTRY = { Greece: ['Greece', 'Kingdom of Greece'], Cyprus: ['Cyprus'] }, GREEK = 'greek|greece|ελληνεσ|ελληνασ|ελληνιδα|ελληνων|ελληνικα|ελλαδα|ελλαδασ', CYPRUS = 'cypriots?|cyprus|κυπριοι|κυπριοσ|κυπρο|κυπρου|κυπροσ';
const land = w => (new RegExp(`^(?:${GREEK})$`).test(w) ? 'Greece' : new RegExp(`^(?:${CYPRUS})$`).test(w) ? 'Cyprus' : '');

/** Prizes that were given before the first year of the list, under another name or without a vote. */
const PART = new Set(['palme', 'oscar-foreign']);

/** Which prizes a text names, and where: { ids, at, end }, or null. bare: whether "best actor" alone names one. */
function find(f, bare) { for (const [ids, re] of bare ? [...WAYS, ...BARE] : WAYS) { const m = re.exec(f); if (m) return { ids, at: m.index, end: m.index + m[0].length }; } return null; }
/** The prizes that a name such as "Nobel Peace Prize" or "Oscars" means, or null. */
export const prizeOf = text => find(fold(String(text).normalize('NFC').trim()), true)?.ids || null;

/** What a question about a prize wants: { ids, ask: 'year' | 'latest' | 'name' | 'most' | 'land', year, name, sub, loose, el }, or null. The name is as it was typed. */
export function wantedPrize(text) {
  const typed = String(text).normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[?;.!\s\u037e]+$/u, '').replace(/νομπελίστ(ας|ες|ρια|ων)/giu, 'νικητής Νόμπελ').replace(/νομπελιστ(ασ|ες|εσ|ων)/giu, 'νικητής Νόμπελ'), f = fold(typed); if (!typed || typed.length > 110 || f.length !== typed.length) return null; const el = /[α-ω]/.test(f);
  const year4 = /(?<!\d)(19\d\d|20\d\d)(?!\d)/, hit = find(f, year4.test(f) || /\bwinners?\b|\bwon\b/.test(f));
  if (!hit) return null; const cut = s => (s.slice(0, hit.at) + '§' + s.slice(hit.end)).replace(/^\s+/, ''), q = cut(f), Q = cut(typed), base = { ids: hit.ids, el }, rest = q.replace('§', ' ').replace(/[,:()'’"“”«»-]/g, ' ').split(/\s+/).filter(Boolean);
  const y = year4.exec(q), left = rest.filter(w => !FILL.test(w) && !(y && w === y[1])); if (y && !left.length) return { ...base, ask: 'year', year: +y[1] };
  if (MOST.test(q)) return { ...base, ask: 'most' }; const lands = left.map(land); if (lands.length && lands.every(Boolean) && new Set(lands).size === 1 && !y) return { ...base, ask: 'land', land: lands[0] };
  if (!y && rest.some(w => WIN.test(w)) && left.every(w => NOW.test(w))) return { ...base, ask: 'latest' };
  for (const [re, sub, loose] of FORMS) { const m = re.exec(q); if (!m || (loose && q[0] === '§' && f.slice(hit.at, hit.end) === 'oscar')) continue; const name = Q.slice(...m.indices[1]).trim(); if (!name || /§/.test(name) || words(name).every(w => FILL.test(w) || NOW.test(w)) || /^(?:i|you|we|he|she|it|they|my|your|anyone|someone|nobody|women|men|κανεισ|καποιοσ)$/.test(fold(name))) return null; if (land(fold(name))) return { ...base, ask: 'land', land: land(fold(name)) }; return { ...base, ask: 'name', sub, name, ...(loose && { loose: true }) }; }
  return null;
}

const OSCARS_ONLY = ['Known here: best picture, director, the four prizes for actors, international and animated film. Not in it: the other Oscars, such as those for writing and music.', 'Εδώ υπάρχουν: καλύτερη ταινία, σκηνοθεσία, οι τέσσερις ρόλοι, διεθνής ταινία και κινούμενα σχέδια. Λείπουν τα άλλα Όσκαρ, όπως σεναρίου και μουσικής.'];
/** Years without a prize, and why, where that is known. */
const WITHOUT = { 'ballon|2020': ['It was cancelled in 2020 because of the pandemic.', 'Το 2020 ακυρώθηκε λόγω της πανδημίας.'], 'ballon-women|2020': ['It was cancelled in 2020 because of the pandemic.', 'Το 2020 ακυρώθηκε λόγω της πανδημίας.'], 'palme|2020': ['There was no festival in 2020 because of the pandemic.', 'Το 2020 δεν έγινε φεστιβάλ λόγω της πανδημίας.'], 'palme|1968': ['The festival of 1968 stopped before it gave its prizes.', 'Το φεστιβάλ του 1968 σταμάτησε πριν δοθούν βραβεία.'] };
/** The same for more than one year, from labiennale.org for Venice and oscars.org for the Oscars, whose fifth ceremony was in November 1932 and the sixth in March 1934. */
function without(id, year) { if (WITHOUT[`${id}|${year}`]) return WITHOUT[`${id}|${year}`]; if (id === 'lion' && (year === 1953 || year === 1956)) return ['Venice gave no Golden Lion in ' + year + '.', 'Η Βενετία δεν έδωσε Χρυσό Λέοντα το ' + year + '.']; if (id === 'lion' && year > 1968 && year < 1980) return ['Venice gave no prizes from 1969 to 1979.', 'Η Βενετία δεν έδωσε βραβεία από το 1969 ως το 1979.']; return id.startsWith('oscar') && year === 1933 ? ['There was no ceremony in 1933.', 'Το 1933 δεν έγινε τελετή.'] : null; }
const NOT_YET = { 'oscar-supporting-actor': 1937, 'oscar-supporting-actress': 1937, 'oscar-foreign': 1951, 'oscar-animated': 2002, oscar: 1929, palme: 1951, lion: 1949, ballon: 1956, 'ballon-women': 2018, 'nba-mvp': 1956, fields: 1936, turing: 1966, abel: 2003, pritzker: 1979, booker: 1969, 'nobel-economics': 1969, nobel: 1901 };
const begun = id => NOT_YET[id] ?? NOT_YET[id.split('-')[0]];

/** Whether one word of a question is this word of a name. Greek names change their ends. */
const same = (a, b) => a === b || (isGreek(a) && isGreek(b) && (sameNoun(a, b) || root(a, '') === root(b, '')));
/** One slip of the hand in a longer word: a letter more, less, other, or two that changed places. */
function slip(a, b) { if (a.length < 5 || Math.abs(a.length - b.length) > 1 || a === b) return a === b; let i = 0; while (a[i] === b[i] && i < a.length) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2)); }
/** The things with that name among `ids` of data.things. A single word is the last one of a name if it is that of anybody. */
export function called(data, ids, name, strict = false) {
  const q = words(name).filter(w => !/^(?:dr|prof|sir|mr|mrs|the)$/.test(w)); if (!q.length) return []; const forms = i => [data.things[i][0], data.things[i][1], data.things[i][2]].filter(x => typeof x === 'string').map(t => words(String(t).replace(/\s*\([^)]*\)$/, '')).filter(w => !/^(?:jr|sr)$/.test(w)));
  for (const like of strict ? [same] : [same, slip]) {
    const hit = ids.map(i => [i, forms(i)]).filter(([, l]) => l.some(f => q.every(w => f.some(x => like(w, x))))); if (!hit.length) continue; const whole = hit.filter(([, l]) => l.some(f => f.length === q.length)); if (whole.length) return whole.map(x => x[0]);
    const last = q.length === 1 ? hit.filter(([, l]) => l.some(f => like(q[0], f.at(-1)))) : []; return (last.length ? last : hit).map(x => x[0]);
  }
  return [];
}

/**
 * The answer from the list: { label, ask, answer, lines, more, note, nobel, wiki } or null. A text can hold { i }, the number of a thing, which the card turns into a link; `answer` and every line are lists of such parts.
 * more: further lines behind a button. nobel and wiki say which source stands behind it.
 */
export function answerPrize(w, data) {
  const { el } = w, t = (en, gr) => (el ? gr : en), name = id => NAMES[id][el ? 1 : 0].replace(/^The /, ''), ids = w.ids.filter(id => data.prizes[id]?.length); if (!ids.length) return null;
  const rows = ids.flatMap(id => data.prizes[id].map(([year, i, x, how]) => ({ id, year, i, why: typeof x === 'string' ? x : '', of: Array.isArray(x) ? x : [], how }))), one = ids.length === 1, family = one ? ids[0] : ids[0].split('-')[0], isNobel = ids[0].startsWith('nobel'), isOscar = ids[0].startsWith('oscar');
  const join = l => l.flatMap((x, k) => [k > 0 && (k === l.length - 1 ? t(' and ', ' και ') : ', '), x].filter(Boolean)), who = r => [{ i: r.i }, ...(r.of.length ? [' (', ...join(r.of.map(i => ({ i }))), ')'] : [])], people = l => join(l.map(r => ({ i: r.i })));
  const label = t('PRIZES', 'ΒΡΑΒΕΙΑ'), out = o => ({ label, lines: [], more: [], note: '', nobel: isNobel, wiki: !isNobel || !!o.lands, ...o }), all = { nobel: t('Nobel Prizes', 'Νόμπελ'), oscar: t('Oscars', 'Όσκαρ') }[family] || (one ? name(ids[0]) : ''), said = r => (r.how === 'declined' ? t(', declined', ', το αρνήθηκε') : r.how === 'restricted' ? t(', the authorities made the winner decline it', ', οι αρχές τού επέβαλαν να το αρνηθεί') : '');
  /** One year of one prize. */
  const ofYear = (id, year, ask) => {
    const l = rows.filter(r => r.id === id && r.year === year); if (!l.length) return null; const whys = [...new Set(l.map(r => r.why).filter(Boolean))], lines = whys.map(y => { const own = l.filter(r => r.why === y); return [...(whys.length > 1 ? [...people(own), ': '] : []), { quote: y }]; }); for (const r of l) if (r.how) lines.push([{ i: r.i }, said(r).replace(/^, /, ': ')]);
    if (l.some(r => r.of.length)) { const works = [...new Set(l.map(r => r.of.join()))]; if (works.length === 1) lines.push([t('For ', 'Για: '), ...join(l[0].of.map(i => ({ i })))]); else for (const r of l) if (r.of.length) lines.push([{ i: r.i }, ': ', ...join(r.of.map(i => ({ i })))]); }
    if (isOscar && year > 1934) lines.push([t(`The ceremony of ${year} was for the films of ${year - 1}.`, `Η τελετή του ${year} ήταν για τις ταινίες του ${year - 1}.`)]); if (id === 'palme' && (year < 1955 || (year > 1963 && year < 1975))) lines.push([t('In that year the first prize of Cannes was called the Grand Prix.', 'Εκείνη τη χρονιά το πρώτο βραβείο των Καννών λεγόταν Μεγάλο Βραβείο (Grand Prix).')]); return { ask, answer: people(l), lines };
  };
  const line = (id, year) => { const l = rows.filter(r => r.id === id && r.year === year); return l.length ? [`${year}: `, ...join(l.map(r => [...who(r), said(r)])).flat()] : null; }, years = id => [...new Set(rows.filter(r => r.id === id).map(r => r.year))].sort((a, b) => b - a), last = Math.max(...ids.map(id => years(id)[0]));
  if (w.ask === 'year' || (w.ask === 'latest' && !one)) {
    const year = w.year || last; if (one) {
      const id = ids[0], r = ofYear(id, year, `${name(id)}, ${year}`); if (r) return out(r); const why = without(id, year)?.[el ? 1 : 0]; if (year > last) return out({ ask: `${name(id)}, ${year}`, answer: [t('Not in the list yet', 'Δεν είναι ακόμα στον κατάλογο')], lines: [[t('The latest: ', 'Το τελευταίο: '), ...line(id, last)]] });
      return year < begun(id) ? out({ ask: `${name(id)}, ${year}`, answer: [PART.has(id) ? t(`The list here begins in ${begun(id)}`, `Ο κατάλογος εδώ αρχίζει από το ${begun(id)}`) : t(`It was first given in ${begun(id)}`, `Δόθηκε πρώτη φορά το ${begun(id)}`)] }) : out({ ask: `${name(id)}, ${year}`, answer: [isNobel || why ? t('Nobody', 'Κανένας') : t('The list has nobody for that year', 'Ο κατάλογος δεν έχει κανέναν για αυτή τη χρονιά')], lines: isNobel ? [[t(`It was not awarded in ${year}.`, `Το ${year} δεν απονεμήθηκε.`)]] : why ? [[why]] : [] });
    }
    const l = ids.map(id => [id, rows.filter(r => r.id === id && r.year === year)]).filter(x => x[1].length); if (!l.length) return isNobel && year >= 1901 && year <= last ? out({ ask: `${all}, ${year}`, answer: [t('Nobody', 'Κανένας')], lines: [[t(`No Nobel Prize was awarded in ${year}.`, `Το ${year} δεν απονεμήθηκε κανένα Νόμπελ.`)]] }) : null; return out({ ask: `${all}, ${year}`, answer: [], lines: l.map(([id, r]) => [`${name(id).replace(/^(?:Oscar for |Nobel Prize in |Όσκαρ |Νόμπελ )/, '').replace('Nobel Peace Prize', 'Peace')}: `, ...join(r.map(x => who(x))).flat()]), note: isOscar ? OSCARS_ONLY[el ? 1 : 0] : '' });
  }
  if (w.ask === 'latest') { const id = ids[0], y = years(id), r = ofYear(id, y[0], t(`${name(id)}, the latest: ${y[0]}`, `${name(id)}, το τελευταίο: ${y[0]}`)), l = y.slice(1).map(x => line(id, x)); return out({ ...r, lines: [...r.lines, ...l.slice(0, 7)], more: l.slice(7) }); }
  const count = new Map(); for (const r of [...rows].sort((a, b) => a.year - b.year)) count.set(r.i, [...(count.get(r.i) || []), r]);
  const won = l => (one && l.every(r => !r.of.length && !r.how && !r.why) ? [[l.map(r => r.year).join(', ')]] : l.map(r => [`${one ? '' : name(r.id) + ' '}${r.year}`, ...(r.of.length ? [t(' for ', ' για '), ...join(r.of.map(i => ({ i })))] : []), said(r), ...(r.why ? [': ', { quote: r.why }] : [])].filter(Boolean)));
  if (w.ask === 'most') { if (isOscar && !one) return null; const l = [...count].filter(x => x[1].length > 1).sort((a, b) => b[1].length - a[1].length); if (!l.length) return null; const top = l.filter(x => x[1].length === l[0][1].length), often = l.map(([i, r]) => [{ i }, `: ${r.length} (${r.map(x => x.year).join(', ')})`]); return top.length > 6 ? null : out({ ask: t(`Most often: ${all}`, `Τις περισσότερες φορές: ${all}`), answer: [...join(top.map(([i]) => ({ i }))), `, ${l[0][1].length}`], lines: often.slice(0, 8), more: often.slice(8) }); }
  if (w.ask === 'land') { const l = [...count].filter(([i]) => String(data.things[i][3] || '').split('|').some(x => COUNTRY[w.land].includes(x))); if (![...count.keys()].some(i => data.things[i][3])) return null; const where = { Greece: ['Greece', 'την Ελλάδα'], Cyprus: ['Cyprus', 'την Κύπρο'] }[w.land][el ? 1 : 0]; return out({ lands: true, ask: t(`${all}, winners from ${where}`, `${all}, νικητές από ${where}`), answer: l.length ? [String(l.length)] : [t('Nobody on the list', 'Κανένας στον κατάλογο')], lines: l.flatMap(([i, r]) => won(r).map(x => [{ i }, ': ', ...x])), note: [t('By the citizenships that Wikidata gives, so also people who had more than one.', 'Με τις υπηκοότητες που γράφουν τα Wikidata, άρα και όσοι είχαν περισσότερες.'), isOscar && !one ? OSCARS_ONLY[el ? 1 : 0] : ''].filter(Boolean).join(' ') }); }
  // One name. A film is asked about by its own prize and by those of its people.
  const things = [...new Set([...count.keys(), ...(isOscar ? rows.flatMap(r => r.of) : [])])], hit = called(data, things, w.name, w.loose), n = hit.length; if (!n) {
    if (w.loose) return null; const kin = isNobel && one ? called(data, [...new Set(nobel.flatMap(id => (data.prizes[id] || []).map(r => r[1])))], w.name) : [], theirs = kin.length === 1 ? nobel.flatMap(id => (data.prizes[id] || []).filter(r => r[1] === kin[0]).map(r => [{ i: kin[0] }, `: ${name(id)} ${r[0]}`])) : [];
    return out({ ask: `${w.name}, ${all}`, answer: [t('Not on the list', 'Δεν είναι στον κατάλογο')], lines: theirs.length ? theirs : [[t(`It holds ${count.size.toLocaleString('en-US')} winners, up to ${last}.`, `Έχει ${count.size.toLocaleString('el-GR')} νικητές, έως το ${last}.`)]], note: isOscar && !one ? OSCARS_ONLY[el ? 1 : 0] : '' });
  }
  if (n > 5) return null; const caveat = isOscar && !one ? OSCARS_ONLY[el ? 1 : 0] : '', wins = i => count.get(i) || [], by = i => (isOscar ? rows.filter(r => r.of.includes(i)) : []), film = i => by(i).length > 0;
  if (n > 1) return out({ ask: t(`${all}: ${n} with that name`, `${all}: ${n} με αυτό το όνομα`), answer: [], lines: hit.flatMap(i => won(wins(i)).map(x => [{ i }, ': ', ...x])), note: caveat });
  const [i] = hit, mine = wins(i), of = by(i); if (film(i)) { const l = [...mine.map(r => [`${name(r.id)} ${r.year}`]), ...of.filter(r => r.i !== i).map(r => [`${name(r.id)} ${r.year}: `, { i: r.i }])]; return out({ ask: [{ i }, `, ${all}`], answer: w.sub === 'did' ? [t('Yes', 'Ναι')] : [], lines: l, note: caveat }); }
  const first = { did: () => [mine.every(r => r.how === 'declined') ? t('Yes, and declined it', 'Ναι, αλλά το αρνήθηκε') : t('Yes', 'Ναι')], count: () => [String(mine.length)], when: () => [[...new Set(mine.map(r => r.year))].join(', ')], why: () => (mine.length > 1 || !(mine[0].why || mine[0].of.length) ? [] : mine[0].why ? [{ quote: mine[0].why }] : join(mine[0].of.map(k => ({ i: k })))) }[w.sub]();
  return out({ ask: [{ i }, `, ${all}`], answer: first, lines: w.sub === 'why' && first.length ? [[`${name(mine[0].id)} ${mine[0].year}`]] : won(mine), note: caveat });
}
