// "Which is bigger, Crete or Cyprus?", "is Plato older than Aristotle?", "how far is Athens from Sparta?": reads which two subjects a question names and what it wants to know about them, and answers from what Wikidata says about both. No DOM and no network here, so tests can import it.
import { fact, sides, valid } from './compare.js';
import { greekNumber } from './facts.js'; import { oneDot } from './tongue.js';

const G = s => `${s}(?:οσ|η|ο|οι|εσ|α)`, ANY = l => l.join('|');
/** What can be asked: the words for more and for less, and the facts that settle it, the first one that both subjects have. `also` is said too, because "bigger" can mean the area or the people. A fact is [property, label, kind, measure], as in compare.js. */
const AREA = ['P2046', '', 'n', 'area'], PEOPLE = ['P1082', '', 'n', ''], HEIGHT = ['P2048', '', 'n', 'length'], ABOVE = ['P2044', '', 'n', 'length'], LENGTH = ['P2043', '', 'n', 'length'], LASTS = ['P2047', '', 'n', 'time'], MASS = ['P2067', '', 'n', 'mass'], ACROSS = ['P2386', '', 'n', 'length'], ROUND = ['P2120', '', 'n', 'length'], BORN = ['P569', 'was born', 'd'], DIED = ['P570', 'died', 'd'], EARNS = ['P2139', '', 'n', 'usd'], STAFF = ['P1128', '', 'n', ''];
const BEGAN = [['P571', 'began', 'd'], ['P580', 'began', 'd'], ['P577', 'came out', 'd'], ['P575', 'was discovered', 'd']];
const MEASURES = [
  { more: ANY(['more people', 'more inhabitants', 'more residents', 'more populous', 'more populated', 'most people', '(?:a |the )?(?:bigger|larger|greater|higher|biggest|largest) population', 'περισσοτερο(?:υσ|ι) (?:κατοικο(?:υσ|ι)|ανθρωπο(?:υσ|ι))', 'μεγαλυτεροσ? πληθυσμοσ?']), less: ANY(['fewer people', 'less people', 'fewer inhabitants', 'less populous', 'less populated', '(?:a |the )?(?:smaller|lower|smallest) population', 'λιγοτερο(?:υσ|ι) (?:κατοικο(?:υσ|ι)|ανθρωπο(?:υσ|ι))', 'μικροτεροσ? πληθυσμοσ?']), says: ['has more people', 'has fewer people'], facts: [PEOPLE] },
  { more: ANY(['more employees', 'employs more people', 'περισσοτερουσ εργαζομενουσ']), less: 'fewer employees', says: ['has more employees', 'has fewer employees'], facts: [STAFF] },
  { more: ANY(['more revenue', 'higher revenue', 'makes more money', 'earns more', 'μεγαλυτερα εσοδα']), less: ANY(['less revenue', 'lower revenue', 'makes less money', 'earns less']), says: ['takes in more', 'takes in less'], facts: [EARNS] },
  { more: ANY(['lived longer', 'live longer', 'lived the longest', 'εζησε (?:περισσοτερο|πιο πολυ)']), less: 'lived shorter', says: ['lived longer', 'lived shorter'], life: true, facts: [] },
  { more: ANY(['died first', 'died earlier', 'die first', 'πεθανε (?:πρωτ(?:οσ|η|ο)|νωριτερα)']), less: ANY(['died later', 'died last', 'πεθανε (?:αργοτερα|τελευται(?:οσ|α|ο))']), says: ['died first', 'died later'], facts: [DIED] },
  { more: ANY(['older', 'oldest', 'born first', 'born earlier', 'came first', 'came out first', 'comes first', 'founded first', 'built first', 'started first', 'began first', 'earlier', 'γεννηθηκε (?:πρωτ(?:οσ|η|ο)|νωριτερα)', G('παλ(?:αι|ι)οτερ'), G('αρχαιοτερ')]), less: ANY(['younger', 'youngest', 'newer', 'newest', 'more recent', 'born later', 'born last', 'came later', 'came last', 'γεννηθηκε (?:αργοτερα|τελευται(?:οσ|α|ο))', G('νεοτερ'), G('νεωτερ')]), says: ['is older', 'is younger'], facts: [BORN, ...BEGAN] },
  { more: ANY(['taller', 'tallest', G('ψηλοτερ')]), less: ANY(['shorter', 'shortest', G('κοντοτερ'), G('χαμηλοτερ')]), says: ['is taller', 'is shorter'], facts: [HEIGHT, ABOVE], under: [HEIGHT, LENGTH, LASTS, ABOVE] },
  { more: ANY(['higher', 'highest']), less: ANY(['lower', 'lowest']), says: ['is higher', 'is lower'], facts: [ABOVE, HEIGHT] },
  { more: ANY(['longer', 'longest', G('μακρυτερ'), G('μεγαλυτερ') + ' σε μηκοσ']), less: '(?!)', says: ['is longer', 'is shorter'], facts: [LENGTH, LASTS] },
  { more: ANY(['heavier', 'heaviest', 'weighs? more', G('βαρυτερ')]), less: ANY(['lighter', 'lightest', 'weighs? less', G('ελαφρυτερ')]), says: ['is heavier', 'is lighter'], facts: [MASS] },
  { more: ANY(['denser', G('πυκνοτερ')]), less: 'less dense', says: ['is denser', 'is less dense'], facts: [['P2054', '', 'n', 'dense']] },
  { more: ANY(['hotter', 'hottest', 'warmer', 'warmest', G('θερμοτερ')]), less: ANY(['colder', 'coldest', 'cooler', G('ψυχροτερ')]), says: ['is hotter', 'is colder'], facts: [['P2076', '', 'n', 'heat']] },
  { more: ANY(['faster', 'fastest', G('γρηγοροτερ'), G('ταχυτερ')]), less: ANY(['slower', 'slowest', G('αργοτερ')]), says: ['is faster', 'is slower'], facts: [['P2052', '', 'n', 'speed']] },
  { more: ANY(['deeper', 'deepest', G('βαθυτερ')]), less: ANY(['shallower', 'shallowest']), says: ['is deeper', 'is shallower'], facts: [['P4511', '', 'n', 'length']] },
  { more: ANY(['richer', 'richest', 'wealthier', 'wealthiest', G('πλουσιοτερ')]), less: ANY(['poorer', 'poorest', G('φτωχοτερ')]), says: ['is richer', 'is poorer'], by: { P2132: 'by what its economy makes per person', P2131: 'by its whole economy' }, facts: [['P2218', '', 'n', 'usd'], ['P2132', '', 'n', 'usd'], ['P2131', '', 'n', 'usd']] },
  { more: ANY(['bigger', 'biggest', 'larger', 'largest', 'greater', G('μεγαλυτερ')]), less: ANY(['smaller', 'smallest', G('μικροτερ')]), says: ['is bigger', 'is smaller'], by: { P2046: 'by area', P2386: 'across', P2139: 'by revenue', P1128: 'by employees' }, facts: [AREA, ACROSS, ROUND, EARNS, STAFF, PEOPLE, MASS, HEIGHT, LENGTH], also: { P2046: [PEOPLE, ['has more people', 'has fewer people']], P2139: [STAFF, ['has more employees', 'has fewer employees']] }, el: [BORN, ['is older', 'is younger']] },
];
/** Words that no number settles. The two are put next to each other, and nobody is told which one to like. */
const TASTE = ANY(['better', 'best', 'worse', 'nicer', 'safer', 'healthier', 'easier', 'harder', 'cheaper', 'more expensive', 'more popular', 'stronger', 'more beautiful', 'more important', 'more powerful', G('καλυτερ'), G('χειροτερ'), G('ασφαλεστερ'), G('ομορφοτερ')]);
const PHRASE = `(?:${ANY([...MEASURES.flatMap(m => [m.more, m.less]), TASTE])})`, whole = p => new RegExp(`^(?:${p})$`);
const measureOf = p => { for (const m of MEASURES) { if (whole(m.more).test(p)) return { m, less: false }; if (whole(m.less).test(p)) return { m, less: true }; } return null; };

/** The same letters without accents, one for one, so that a place in this text is the same place in the other. */
const flat = s => [...s].map(c => (c.length > 1 ? c : c.normalize('NFD')[0].toLowerCase().replace('ς', 'σ'))).join('');
const NOUN = /^(?:country|countries|island|islands|city|cities|town|state|planet|river|mountain|lake|sea|ocean|company|building|tower|bridge|animal|person|one|χωρα|πολη|νησι|πλανητησ|βουνο|ποταμι|λιμνη|εταιρεια)\s+/, ARTICLE = /^(?:the|a|an|ο|η|το|οι|τα|τον|την|τη|τουσ|τισ|του|τησ|των|στον|στην|στη|στο|στα)\s+(?=\S)/;
const EDGE = '\\s+(?:is|are|was|were|has|have|had|does|do|did|be|came|died|lived|ειναι|ηταν|εχει|ειχε|εχουν)(?=\\s)';
const PAIRED = [
  // "is Crete bigger than Cyprus", "how much bigger is Cyprus than Crete", "does Athens have more people than Sparta"
  ['is', new RegExp(`^(?:is|are|was|were|does|do|did|has|have)\\s+(?<a>.+?)\\s+(?:have\\s+|has\\s+|really\\s+|actually\\s+|much\\s+|still\\s+)*(?<p>${PHRASE})\\s+than\\s+(?<b>.+)$`, 'd')],
  ['is', new RegExp(`^(?:ειναι|ηταν|εχει|ειχε)\\s+(?<a>.+?)\\s+(?:πολυ\\s+)?(?<p>${PHRASE})\\s+απο\\s+(?<b>.+)$`, 'd')],
  ['which', new RegExp(`^how\\s+(?:much|many\\s+(?:times|years))\\s+(?<p>${PHRASE})\\s+(?:is|are|was|were)\\s+(?<a>.+?)\\s+than\\s+(?<b>.+)$`, 'd')],
  ['which', new RegExp(`^ποσο\\s+(?<p>${PHRASE})\\s+(?:ειναι|ηταν)\\s+(?<a>.+?)\\s+απο\\s+(?<b>.+)$`, 'd')],
], ASKED = new RegExp(`^(?:which|what|who|ποιοσ|ποια|ποιο|ποιοι|ποιεσ|τι)(?![\\p{L}])[^,:]*?(?<![\\p{L}])(?<p>${PHRASE})(?![\\p{L}])(?<rest>.*)$`, 'du'), BEHIND = new RegExp(`^(?<two>.+?)\\s*[,:;.–-]?\\s+(?:which|what|who|ποιοσ|ποια|ποιο)(?:\\s+one|\\s+of\\s+them|\\s+of\\s+the\\s+two)?(?:${EDGE})?\\s+(?:the\\s+)?(?<p>${PHRASE})$`, 'd');
const FAR = [
  /^(?:(?:what(?:['’]?s|\s+is)|calculate|find)\s+)?(?:the\s+)?distance\s+(?:between|from|of)\s+(?<a>.+?)\s+(?:and|to|from|till|until)\s+(?<b>.+)$/d, /^(?:the\s+)?(?<a>\S.*?)\s+(?:to|and|-|–)\s+(?<b>.+?)\s+distance$/d, /^how\s+far\s+(?:away\s+)?(?:apart\s+)?(?:is|are)\s+(?:it\s+)?(?:from\s+)?(?<a>.+?)\s+(?:away\s+)?(?:from|to|and)\s+(?<b>.+)$/d,
  /^how\s+many\s+(?:km|kms|kilomet(?:er|re)s|miles)\s+(?:is|are|away\s+is)?\s*(?:it\s+|there\s+)?(?:from\s+|between\s+)?(?<a>.+?)\s+(?:from|to|and)\s+(?<b>.+)$/d, /^ποσο\s+(?:μακρια\s+(?:ειναι|βρισκεται)|απεχει|απεχουν)\s+(?<a>.+?)\s+(?:απο|με|και|μεχρι)\s+(?<b>.+)$/d,
  /^ποσα\s+(?:χιλιομετρα|χλμ)\s+(?:ειναι|απεχει)\s+(?:απο\s+)?(?<a>.+?)\s+(?:απο|μεχρι|εωσ|ωσ|και)\s+(?<b>.+)$/d, /^(?:ποια\s+ειναι\s+|ποση\s+ειναι\s+)?(?:η\s+)?(?:χιλιομετρικη\s+)?αποσταση\s+(?:μεταξυ\s+|αναμεσα\s+σε\s+|απο\s+)?(?<a>.+?)\s+(?:μεχρι|εωσ|ωσ|και|απο|με|προσ|-|–)\s+(?<b>.+)$/d,
];
/** Where "A or B" parts. The Greek word for "or" without its accent looks like an article, so there it counts only before another one. */
const orAt = (q, f) => /\s+(?:or|ή)\s+/iu.exec(q) || /\s+η\s+(?=(?:ο|η|το|οι|τα)\s)/u.exec(f);
/** The two names, as they were typed, with what is asked about them, or null. ask: "which", "is", "far" or "taste". by: the measure, less: whether the smaller one is asked for. */
export function which(query) {
  const q = query.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[\s?;.!,]+$/u, ''), f = flat(q); if (f.length !== q.length || f.length > 160) return null;
  const cut = ([i, j]) => { let g = f.slice(i, j), s = q.slice(i, j); for (const re of [/^[\s,:;–-]+/, NOUN, ARTICLE]) { const m = re.exec(g); if (m) { g = g.slice(m[0].length); s = s.slice(m[0].length); } } return s.replace(/[\s,;:?.!]+$/u, ''); };
  const two = (ask, a, b, p) => { const x = cut(a), y = cut(b), by = p && measureOf(p); return x && y && x.length < 60 && y.length < 60 && flat(x) !== flat(y) && !/\b(?:than|or|in|for)\b/.test(flat(x) + ' ' + flat(y)) ? { a: x, b: y, loose: false, ask: p && !by ? 'taste' : ask, ...(by && { by: by.m, less: by.less }) } : null; };
  for (const re of FAR) { const m = re.exec(f); if (m) return two('far', m.indices.groups.a, m.indices.groups.b); }
  for (const [ask, re] of PAIRED) { const m = re.exec(f); if (m) return two(ask, m.indices.groups.a, m.indices.groups.b, m.groups.p); }
  const m = ASKED.exec(f), n = !m && BEHIND.exec(f), hit = m || n; if (!hit) return null; let [i, j] = hit.indices.groups[m ? 'rest' : 'two']; const rest = f.slice(i, j); if (m && /^\s+(?:than|απο)\s/.test(rest)) return null;
  const o = orAt(q.slice(i, j), rest); if (!o) return null; if (m) { const c = rest.slice(0, o.index).search(/[,:]/); if (c >= 0) i += c + 1; } const start = m ? m.indices.groups.rest[0] : n.indices.groups.two[0]; return two('which', [i, start + o.index], [start + o.index + o[0].length, j], hit.groups.p);
}
/** The two subjects of a search, whichever way it names them. */
export const pairIn = query => which(query) || sides(query);

const number = n => n.toLocaleString('en-US', { maximumFractionDigits: 0 }), bareYear = at => Math.floor(at / 10000);
/** Years between two dates. There is no year 0. */
const gap = (x, y) => { const n = Math.abs(bareYear(x) - bareYear(y)); return bareYear(x) < 0 !== bareYear(y) < 0 ? n - 1 : n; };
/** How many years wide a date is that names only a century or a decade. */
const width = t => (/century/.test(t) ? 100 : /\d0s\b/.test(t) ? 10 : 0);
/** Which of two dates is the earlier one: -1, 1, or 0 when the sources are too rough to say. */
const earlier = (x, y) => { const rough = Math.max(width(x.text), width(y.text)); return x.text === y.text || (rough && gap(x.at, y.at) < rough) || (bareYear(x.at) === bareYear(y.at) && !(x.at % 10000 && y.at % 10000)) ? 0 : Math.sign(x.at - y.at); };
/** How long somebody lived. Exact only when both dates name a day. */
function life(c) { const b = fact(c, BORN), d = fact(c, DIED); if (!b || !d || width(b.text) || width(d.text)) return null; const whole = b.at % 100 && d.at % 100, n = gap(d.at, b.at) - (whole && d.at % 10000 < b.at % 10000 ? 1 : 0); return { n, text: `${whole ? '' : 'about '}${number(n)} years` }; }
const nearly = (x, y) => x.text === y.text || Math.abs(x.n - y.n) < 0.005 * Math.max(Math.abs(x.n), Math.abs(y.n));

/** What the facts of both say: a list of { p, x, y, won }, the telling one first. won: "a" or "b" for the one that was asked for, null when neither. */
export function weigh({ by, less }, a, b, greek = false) {
  if (!by) return []; const one = (F, x, y) => { const d = F[2] === 'd' ? earlier(x, y) : nearly(x, y) ? 0 : y.n - x.n; return { p: F[0], x, y, won: d === 0 ? null : (d < 0) !== less ? 'a' : 'b' }; };
  if (by.life) { const x = life(a), y = life(b); return x && y ? [one(['life', '', 'n'], x, y)] : []; }
  for (const F of [...((less && by.under) || by.facts), ...(greek && by.el ? [by.el[0]] : [])]) {
    const x = fact(a, F), y = fact(b, F); if (!x || !y || (F[2] === 'n' && F[3] !== 'heat' && !(x.n > 0 && y.n > 0))) continue;
    const next = by.also?.[F[0]], p = next && fact(a, next[0]), r = p && fact(b, next[0]); return [one(F, x, y), ...(p?.n > 0 && r?.n > 0 ? [one(next[0], p, r)] : [])];
  }
  return [];
}

/** How much more the larger number is. */
export const more = r => (r >= 1.995 ? `${r < 9.95 ? String(+r.toFixed(1)) : number(r)} times as much` : r >= 1.005 ? `${r < 1.1 ? String(+((r - 1) * 100).toFixed(1)) : Math.round((r - 1) * 100)}% more` : '');
const ratio = ({ p, x, y }) => { const lo = Math.min(x.n, y.n), r = Math.max(x.n, y.n) / lo; return p !== 'P2076' && p !== 'life' && lo > 0 && r < 1e6 ? r : 1; };
const verbOf = p => [BORN, DIED, ...BEGAN].find(F => F[0] === p)?.[1], when = t => (/^[A-Z]\w+ \d+, /.test(t) ? 'on ' : /century|\d0s\b/.test(t) ? 'in the ' : 'in ') + t;
const EN = {
  number({ won, x, y, p }, A, B, [up, down], less, how) {
    const h = how ? ' ' + how : ''; if (!won) return x.text === y.text ? `Both have the same figure${h}: ${x.text}.` : `The two are nearly the same${h}: ${A} ${x.text}, ${B} ${y.text}.`;
    const [w, l, W] = won === 'a' ? [x, y, A] : [y, x, B], much = less ? '' : more(ratio({ p, x, y })); return `${W} ${less ? down : up}${h}: ${w.text} against ${l.text}${much && `, ${much}`}.`;
  },
  date({ won, x, y, p }, A, B, [up, down], less, over) {
    const verb = verbOf(p); if (!won) return x.text === y.text ? `Both ${verb.replace('was ', 'were ')} ${when(x.text)}.` : `${A} ${verb} ${when(x.text)}, ${B} ${when(y.text)}. That is too rough to say which was first.`;
    const [w, l, W, L] = won === 'a' ? [x, y, A, B] : [y, x, B, A], n = gap(x.at, y.at), about = width(x.text) || width(y.text) ? 'about ' : ''; return `${over ? `${W} ${verb} ${less ? 'later' : 'first'}, ` : `${W} ${less ? down : up} and ${verb} `}${when(w.text)}. ${L} ${verb} ${when(l.text)}${n > 0 ? `, ${about}${number(n)} ${n === 1 ? 'year' : 'years'} ${less ? 'earlier' : 'later'}` : ''}.`;
  },
};
const NOUNS = { P2046: 'έκταση', P1082: 'κάτοικοι', P1128: 'εργαζόμενοι', P2139: 'έσοδα', P2048: 'ύψος', P2044: 'υψόμετρο', P2043: 'μήκος', P2047: 'διάρκεια', P2067: 'μάζα', P2054: 'πυκνότητα', P2076: 'θερμοκρασία', P2052: 'ταχύτητα', P4511: 'βάθος', P2218: 'περιουσία', P2132: 'ΑΕΠ ανά κάτοικο', P2131: 'ΑΕΠ', P2386: 'διάμετρος', P2120: 'ακτίνα', life: 'διάρκεια ζωής', P569: 'γέννηση', P570: 'θάνατος', P571: 'αρχή', P580: 'αρχή', P577: 'πρώτη κυκλοφορία', P575: 'ανακάλυψη' };
const MONTHS = { January: 'Ιανουαρίου', February: 'Φεβρουαρίου', March: 'Μαρτίου', April: 'Απριλίου', May: 'Μαΐου', June: 'Ιουνίου', July: 'Ιουλίου', August: 'Αυγούστου', September: 'Σεπτεμβρίου', October: 'Οκτωβρίου', November: 'Νοεμβρίου', December: 'Δεκεμβρίου' };
/** A date of compare.js in Greek: "March 3, 1847", "428 BC", "5th century BC", "1990s". */
export const greekWhen = t => t.replace(' BC', ' π.Χ.').replace(/^(\d+)(?:st|nd|rd|th) century/, '$1ος αιώνας').replace(/^(\d+)s\b/, 'δεκαετία $1').replace(/^([A-Z][a-z]+) (?:(\d+), )?/, (m, month, d) => (MONTHS[month] ? (d ? `${d} ${MONTHS[month]} ` : `${MONTHS[month].replace(/ου$/, 'ος').replace('Μαΐος', 'Μάιος')} `) : m));
// Without articles and genders, which a name does not tell.
const EL = {
  number({ won, x, y, p }, A, B) { const say = v => greekNumber(v.text.replace('about ', 'περίπου ')); if (!won) return `Σχεδόν το ίδιο, ${NOUNS[p]}: ${A} ${say(x)}, ${B} ${say(y)}.`; const [w, l, W, L] = won === 'a' ? [x, y, A, B] : [y, x, B, A]; return `${W}: ${NOUNS[p]} ${say(w)}. ${L}: ${say(l)}.`; },
  date({ won, x, y, p }, A, B, _, less) {
    if (!won) return `${A}: ${NOUNS[p]} ${greekWhen(x.text)}. ${B}: ${greekWhen(y.text)}. ${x.text === y.text ? 'Το ίδιο.' : 'Με αυτά δεν φαίνεται ποιο ήταν πρώτο.'}`; const [w, l, W, L] = won === 'a' ? [x, y, A, B] : [y, x, B, A], n = gap(x.at, y.at);
    return `${W}: ${NOUNS[p]} ${greekWhen(w.text)}. ${L}: ${greekWhen(l.text)}${n > 0 ? `, ${width(x.text) || width(y.text) ? 'περίπου ' : ''}${number(n).replace(/,/g, '.')} ${n === 1 ? 'χρόνο' : 'χρόνια'} ${less ? 'νωρίτερα' : 'αργότερα'}` : ''}.`;
  },
};
/** The answer in words from what Wikidata says about both (their claims), or "" when it has nothing that settles it. */
export function settle(w, a, b, A, B, greek = false) {
  const l = weigh(w, a, b, greek); if (!l.length) return ''; const { by, less, ask } = w, V = greek ? EL : EN, gone = fact(a, DIED) || fact(b, DIED);
  const out = l.map((r, i) => { const says = i ? by.also[l[0].p][1] : by.says; return verbOf(r.p) ? V.date(r, A, B, r.p === 'P569' && by.el ? by.el[1] : says, less, r.p === 'P570' || (r.p === 'P569' && gone)) : V.number(r, A, B, says, less, i ? '' : by.by?.[r.p]); });
  if (!greek && out[1] && l[1].won && l[1].won === l[0].won) out[1] = out[1].replace(' has ', ' also has '); return (ask === 'is' ? (l[0].won === 'a' ? (greek ? 'Ναι. ' : 'Yes. ') : greek ? 'Όχι. ' : 'No. ') : '') + (greek ? oneDot(out.join(' ')) : out.join(' '));
}

const EARTH = /Q2$/, rad = d => d * Math.PI / 180;
export const WINDS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], GREEK_WINDS = ['βόρεια', 'βορειοανατολικά', 'ανατολικά', 'νοτιοανατολικά', 'νότια', 'νοτιοδυτικά', 'δυτικά', 'βορειοδυτικά'];
/** Where something lies on the Earth: { lat, lon }, or null for a place elsewhere or without one. */
export function place(claims) { const v = valid(claims?.P625, 's')[0]?.mainsnak.datavalue.value; return v && EARTH.test(v.globe || 'Q2') && Math.abs(v.latitude) <= 90 && Math.abs(v.longitude) <= 180 ? { lat: v.latitude, lon: v.longitude } : null; }
/** The shortest way over the surface, in kilometers, on a ball with the mean radius of the Earth. That is right to about half a percent. */
export function apart(p, q) { const h = Math.sin(rad(q.lat - p.lat) / 2) ** 2 + Math.cos(rad(p.lat)) * Math.cos(rad(q.lat)) * Math.sin(rad(q.lon - p.lon) / 2) ** 2; return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h))); }
/** The direction in which q lies, seen from p: 0 for north, 1 for north-east and so on. */
export function toward(p, q) { const y = Math.sin(rad(q.lon - p.lon)) * Math.cos(rad(q.lat)), x = Math.cos(rad(p.lat)) * Math.sin(rad(q.lat)) - Math.sin(rad(p.lat)) * Math.cos(rad(q.lat)) * Math.cos(rad(q.lon - p.lon)); return Math.round(((Math.atan2(y, x) * 180 / Math.PI + 360) % 360) / 45) % 8; }
/** How far apart two places are: { km, text, road }, or null when one of them has no place on the Earth. */
export function distance(a, b, A, B, greek = false) {
  const p = place(a), q = place(b); if (!p || !q) return null; const km = apart(p, q); if (km < 0.05) return null; const say = n => (n < 10 ? String(+n.toFixed(1)) : number(n >= 1000 ? Math.round(n / 10) * 10 : n)), at = x => `${x.lat.toFixed(4)},${x.lon.toFixed(4)}`, k = say(km), m = say(km / 1.609344), to = toward(p, q);
  return { km, text: greek ? `${A} – ${B}: περίπου ${greekNumber(k)} km (${greekNumber(m)} μίλια) σε ευθεία γραμμή. Κατεύθυνση από ${A} προς ${B}: ${GREEK_WINDS[to]}.` : `${A} and ${B} are about ${k} km (${m} miles) apart in a straight line. Seen from ${A}, ${B} lies to the ${WINDS[to]}.`, road: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(`${at(p)};${at(q)}`)}` };
}
