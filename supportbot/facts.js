// What a document says in figures: periods, dates, times, amounts of money, percentages, measures and contacts, and what has to be done or must not. And the sentence that answers "how long", "how much", "until when", "which telephone", word for word. No DOM and no network.
import { isGreek } from './everyday.js';
import { WORD, asks, words } from './find.js';

/** Small letters without accents, one for each sign, so that a place in the result is the same place in the text. */
const fold = s => Array.from({ length: s.length }, (_, i) => { const c = s[i].normalize('NFD')[0].toLowerCase()[0]; return c === 'ς' ? 'σ' : c === '\u00a0' || c === '\u202f' ? ' ' : c; }).join('');
const EN = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fourteen|fifteen|eighteen|twenty[- ]four|twenty|thirty[- ]six|thirty|forty[- ]eight|forty[- ]five|forty|fifty|sixty|seventy[- ]two|ninety|half an?', EL = 'ενα[νσ]?|ενοσ|μια|μιασ|δυο|τρεισ|τρια|τριων|τεσσερι?σ|τεσσερα|τεσσαρων|πεντε|εξι|επτα|εφτα|οκτω|οχτω|εννεα|εννια|δεκαπεντε|δεκα|δωδεκα|εικοσι τεσσερισ|εικοσι|τριαντα|σαραντα οκτω|σαραντα|πενηντα|εξηντα|ενενηντα|μισ[ηο]';
const N = `(?:\\d+(?:[.,]\\d+)?|${EN}|${EL})(?:(?<=[a-zα-ω]) ?\\(\\d+\\))?`, TO = '\\s?(?:-|–|—|to|or|and|εωσ|ωσ|με|η|και)\\s?', UP = '(?<![\\p{L}\\p{N}.,/-])', DOWN = '(?![\\p{L}\\p{N}])';
const TIME = '(?:(?:business|working|calendar|full|consecutive|εργασιμ[α-ω]+|ημερολογιακ[α-ω]+|πληρ[α-ω]+|συνεχομεν[α-ω]+) )?(?:seconds?|minutes?|mins?|hours?|hrs?|days?|nights?|weeks?|months?|quarters?|years?|δευτερολεπτ(?:ο|α|ων)|λεπτ(?:ο|α|ων)|ωρ(?:α|ασ|εσ|ων)|η?μερ(?:α|ασ|εσ|ων)|νυχτ(?:α|εσ)|εβδομαδ(?:α|ασ|εσ|ων)|μην(?:α|ασ|εσ|ων|οσ)|ετ(?:οσ|ουσ|η|ων)|χρονι(?:α|ων)|χρον(?:ο|οσ|οι|ουσ|ων))';
const MONTH = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|ιανουαριου|φεβρουαριου|μαρτιου|απριλιου|μαιου|ιουνιου|ιουλιου|αυγουστου|σεπτεμβριου|οκτωβριου|νοεμβριου|δεκεμβριου|ιανουαριο[συ]?|φεβρουαριο[συ]?|μαρτιο[συ]?|απριλιο[συ]?|μαιο[συ]?|ιουνιο[συ]?|ιουλιο[συ]?|αυγουστο[συ]?|σεπτεμβριο[συ]?|οκτωβριο[συ]?|νοεμβριο[συ]?|δεκεμβριο[συ]?';
const SUM = '\\d+(?:[.,]\\d+)*', MANY = '(?: ?(?:million|billion|thousand|mn|bn|m|k|εκατομμυρια|εκατ\\.?|δισεκατομμυρια|δισ\\.?|χιλιαδεσ|χιλ\\.?|εκ\\.)(?![\\p{L}]))?', COIN = '€|\\$|£|euros?|eur|dollars?|usd|pounds sterling|gbp|ευρω', CLOCK = '(?:[01]?\\d|2[0-3])(?::[0-5]\\d)', HALF = " ?(?:a\\.?m\\.?|p\\.?m\\.?|π\\.? ?μ\\.?|μ\\.? ?μ\\.?|o['’]clock|in the (?:morning|afternoon|evening)|at night|noon|το (?:πρωι|μεσημερι|απογευμα|βραδυ))(?![\\p{L}\\p{N}])";
const MEASURE = { text: 'characters?|χαρακτηρ(?:εσ|ων)', speed: 'km\\/h|kph|mph|m\\/s|knots|χλμ\\.?\\/(?:ωρα|ω)|χιλιομετρα την ωρα', heat: '° ?[cf]?|degrees?(?: (?:celsius|fahrenheit))?|βαθμ(?:οι|ουσ|ων)(?: κελσιου)?', weight: 'kg|kilos?|kilograms?|grams?|g|lbs?|pounds?|oz|ounces?|tonnes?|tons?|κιλα|κιλων|γραμμαρια|γραμμαριων|γρ\\.?|τονοι|τονουσ|τονων', length: 'mm|cm|km|m|met(?:er|re)s?|kilomet(?:er|re)s?|centimet(?:er|re)s?|millimet(?:er|re)s?|inch(?:es)?|feet|foot|ft|yards?|miles?|χιλιοστα|εκατοστα|μετρα|μετρων|χιλιομετρα|χιλιομετρων|χλμ\\.?|εκ\\.?', area: 'm²|m2|sq\\.? ?(?:m|ft)|square (?:met(?:er|re)s|feet)|τ\\. ?μ\\.|τετραγωνικα(?: μετρα)?', volume: 'ml|cl|lit(?:er|re)s?|l|gallons?|cups?|λιτρα|λιτρων|λιτρο', power: 'watts?|w|kw|kwh|βατ', volt: 'volts?|v|βολτ', other: 'amps?|a|hz|bar|psi', data: 'kb|mb|gb|tb|mbps|gbps|megabytes?|gigabytes?' };
const EACH = '(?:day|night|week|month|quarter|year|η?μερα|εβδομαδα|μηνα|χρονο|ετοσ|εξαμηνο|τριμηνο)', OFTEN = `(?:once|twice|(?:${EN}|\\d+) times) (?:a|an|per|each|every) ${EACH}|(?:every|καθε) (?:(?:${N}) )?${TIME}|(?:${N}) φορ(?:α|εσ) (?:τη[νσ]?|το[νυ]?|ανα|καθε) ?${EACH}|(?:daily|weekly|monthly|quarterly|yearly|annually|καθημερινα|μηνιαιωσ|ετησιωσ)`;
const re = s => new RegExp(s, 'gu'), PHONE = re('(?<![\\p{L}\\p{N}.,/€$£-])(?:\\+|00)?\\(?\\d[\\d ()./-]{7,17}\\d(?![\\p{L}\\p{N}%€$£])');
/** Each kind with its patterns, over folded text. A place that one kind has taken is not looked at again by those after it. */
const KINDS = [
  ['mail', re("[a-z0-9._%+'-]+@[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.[a-z]{2,}")],
  ['web', re('(?:https?:\\/\\/|www\\.)[^\\s<>"“”)]*[^\\s<>"“”).,;:!?]')],
  ['date', re(`${UP}(?:(?:the )?\\d{1,2}(?:st|nd|rd|th)(?: day)? (?:of|in) (?:each|every|the) month|(?:(?:η|την|στισ|τισ) )?\\d{1,2}(?:η)? (?:καθε μηνα|του μηνα)|(?:the )?(?:first|last) (?:working |business )?day (?:of|in) (?:each|every|the) month|(?:την )?(?:πρωτη|τελευταια) (?:εργασιμη )?η?μερα (?:καθε μηνα|του μηνα)|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[./-]\\d{1,2}[./-](?:\\d{4}|\\d{2})|\\d{1,2}(?:st|nd|rd|th|η|ησ|οσ)?(?: of)? (?:${MONTH})\\.?(?:,? \\d{4})?|(?:${MONTH})\\.? \\d{1,2}(?:st|nd|rd|th)?(?:,? \\d{4})?|(?:${MONTH}),? (?:19|20)\\d{2}|(?<=on the )\\d{1,2}(?:st|nd|rd|th)(?=[.,;)]|$| (?:and|at|by|if|or|unless|when)))${DOWN}`)],
  ['money', re(`${UP}(?:(?:${COIN}) ?${SUM}${MANY}(?:${TO}(?:(?:${COIN}) ?)?${SUM}${MANY})?|${SUM}(?:${TO}${SUM})?${MANY} ?(?:${COIN}))(?![\\p{L}\\p{N}])`)],
  ['percent', re(`${UP}\\d+(?:[.,]\\d+)?(?:${TO}\\d+(?:[.,]\\d+)?)? ?(?:%|percent${DOWN}|per cent${DOWN}|τοισ εκατο${DOWN})`)],
  ['clock', re(`${UP}(?:${CLOCK}(?:${HALF})?|\\d{1,2}${HALF})(?:${TO}(?:${CLOCK}(?:${HALF})?|\\d{1,2}${HALF}|midnight|noon|τα μεσανυχτα|το μεσημερι))?${DOWN}`)],
  ['often', re(`${UP}(?:${OFTEN})${DOWN}`)],
  ['span', re(`${UP}${N}(?:${TO}${N})?[ -]${TIME}(?:(?: and| και)? ${N} ${TIME})?${DOWN}`)],
  ['measure', re(`${UP}[-−]?${SUM}(?:${TO}[-−]?${SUM})? ?(?:${Object.values(MEASURE).join('|')})${DOWN}`)],
  ['phone', PHONE],
];
/** A month is written with a capital, and "may" is mostly no month. A telephone number has nine digits or more and is no year with a day. */
const real = (kind, value, text, at) => (kind === 'date' && /^(?:may|mar|march)\b|\b(?:may|mar|march)$/i.test(value) ? /M[aA]/.test(value) && !/^\s*(?:not|be|also|only|have)\b/i.test(text.slice(at + value.length)) : kind === 'phone' ? value.replace(/\D/g, '').length > 8 && !/^\d{1,2}[./-]\d{1,2}[./-]\d{4}/.test(value) && !/(?<!\p{L})(?:iban|isbn|vat|αφμ|α\.φ\.μ\.?|αμκα|gemi|γεμη|γ\.ε\.μη\.?|account|card|order|policy|contract|invoice|reference|λογαριασμ\S*|κάρτα\S*|παραγγελία\S*|no\.?|nr\.?|αρ\.?)(?: (?:number|no\.?|nr\.?|αριθμός|αρ\.?))?[\s:.#]*$/iu.test(text.slice(0, at)) : kind === 'span' ? !/^(?:one|μια|ενα|η|ένα|μία) (?:day|time|φορα)/i.test(value) || !/^\s*$/.test(value) : true);
/** The figures of a text in the order in which they stand there: { kind, value, at }. */
export function values(text) {
  const t = fold(text), out = [], taken = []; for (const [kind, r] of KINDS) for (const m of t.matchAll(r)) { const at = m.index, end = at + m[0].length, value = text.slice(at, end).trim().replace(/^([^.]*)\.$/, '$1'); if (taken.some(([a, b]) => at < b && end > a) || !real(kind, value, text, at)) continue; taken.push([at, end]); out.push({ kind, value, at }); }
  return out.sort((a, b) => a.at - b.at);
}
/** Which measure a value has: heat, weight, length … */
const measure = value => { const t = fold(value); return Object.keys(MEASURE).find(k => new RegExp(`\\d ?(?:${MEASURE[k]})$`, 'u').test(t)); };

const SHORT = /(?:^|[\s(])(?:e\.g|i\.e|etc|no|nos|art|sec|fig|approx|incl|max|min|mr|mrs|ms|dr|st|vs|tel|p|pp|cf|ltd|inc|co|π\.χ|δηλ|αρ|αρθ|παρ|τηλ|κ|κα|σελ|κλπ|κ\.λπ|κ\.ά|βλ|χιλ|εκατ|ν|ο|η|α|\p{Lu})\.$/iu;
/** After a unit a capital letter begins a new sentence, and a small one does not. */
const UNIT = /(?:^|[\s(\d])(?:εκ|χλμ|γρ|τ\. ?μ|π\. ?μ|μ\. ?μ|a\.m|p\.m|in|ft|oz|lb|hr|sq)\.$/iu;
/** The sentences of a paragraph. The point of "e.g.", "No." and "π.χ." ends none. */
export function sentences(text) {
  const end = isGreek((/\p{L}/u.exec(text) || [''])[0]) ? /[.!?;·…]["”»)]*\s+/gu : /[.!?…]["”»)]*\s+/gu, out = []; let from = 0;
  for (const m of text.matchAll(end)) { const at = m.index + m[0].length, before = text.slice(from, m.index + 1); if ((m[0][0] === '.' && SHORT.test(before) && !UNIT.test(before)) || /^\p{Ll}/u.test(text.slice(at))) continue; out.push(text.slice(from, at).trim()); from = at; }
  const last = text.slice(from).trim(); return last ? [...out, last] : out;
}

const NOT = /(?:must|may|shall|should|can|will) ?not(?! (?:only|just))|cannot|can't|mustn't|shouldn't|not (?:allowed|permitted|authori[sz]ed|to be)|prohibited|forbidden|never|do not|don't|απαγορευ|δεν (?:επιτρεπ|μπορ|δικαιου|πρεπει|γιν(?:εται|ονται) δεκτ|δεχομαστε)|μην? |ποτε μη|αποκλειεται/, DO = /(?:must|shall|have to|has to|need to|needs to)(?! not)|required to|is required|are required|obliged|responsible for|agrees? to|πρεπει|οφειλ|υποχρε|απαιτειται|απαιτουνται|ευθυνη του/, MAY = /(?:may|can)(?! ?not| be )|allowed|permitted|entitled|free to|επιτρεπ|μπορ(?:ει|ειτε|εισ|ουν)|δικαιου|δικαιωμα/;
const rule = s => { const t = ` ${fold(s)} `, at = r => new RegExp(`(?<![\\p{L}])(?:${r.source})`, 'u').exec(t); return at(NOT) ? 'not' : at(DO) ? 'do' : at(MAY) ? 'may' : ''; };

/**
 * Everything with a figure in a document, for whoever has just opened it: [{ kind, items: [{ values, text, section }] }], in the order in which one asks for it.
 * A sentence with several figures of a kind is one item. 'do' and 'not' are sentences that ask for something or forbid it, without values.
 */
export function facts(sections) {
  const out = new Map(ORDER.map(k => [k, []])), seen = new Map(), put = (kind, value, text, section) => { const key = `${kind} ${text}`, old = seen.get(key); if (!old) { const x = { values: value ? [value] : [], text, section }; seen.set(key, x); out.get(kind).push(x); } else if (value && !old.values.includes(value)) old.values.push(value); };
  for (const section of sections) for (const { text, figures } of told(section).flat()) {
    for (const { kind, value } of figures) put(kind, value, text, section); const r = text.length > 12 && rule(text); if (r === 'not' || r === 'do') put(r, '', text, section);
  }
  // An address or a number that stands on every page is one contact.
  const contacts = new Set(); for (const k of ['mail', 'web', 'phone']) out.set(k, out.get(k).filter(x => { const had = contacts.size; for (const v of x.values) contacts.add(fold(v).replace(/[\s()-]/g, '')); return contacts.size > had; }));
  return ORDER.map(kind => ({ kind, items: out.get(kind) })).filter(x => x.items.length);
}
/** The kinds in words. */
export const KINDS_IN_WORDS = { span: 'Periods and deadlines', date: 'Dates', often: 'How often', money: 'Amounts of money', percent: 'Percentages', clock: 'Times of day', measure: 'Measures', phone: 'Telephone numbers', mail: 'Email addresses', web: 'Web addresses', not: 'What is not allowed', do: 'What has to be done' };
const ORDER = ['span', 'date', 'often', 'money', 'percent', 'clock', 'measure', 'phone', 'mail', 'web', 'not', 'do'];

// ---------- the question ----------
const UNITS = 'seconds?|minutes?|hours?|(?:business |working )?days?|nights?|weeks?|months?|years?', XRONOS = '(?:εργασιμεσ )?(?:μερεσ|ημερεσ|ωρεσ|εβδομαδεσ|μηνεσ|χρονια|ετη|λεπτα|νυχτεσ)';
/** What kind of answer a question wants, the likeliest first, and which of its words only say so. */
const WANTS = [
  [/\be-?mail\b|(?:^| )(?:ηλεκτρονικ\S+ (?:διευθυνση|ταχυδρομειο)|μειλ|ιμειλ)/, ['mail']], [/\b(?:tele)?phone\b|\b(?:who|whom|where|how|which|what(?! time))\b.*\bcall\b|^ call\b|\bnumber to\b|τηλεφων/, ['phone']], [/\bweb ?site\b|\bweb address\b|\burl\b|ιστοσελιδα|ιστοτοπο/, ['web']], [/\bcontact\b|\breach (?:you|them|us|support)\b|\bget in touch\b|επικοινων/, ['phone', 'mail', 'web']],
  [/\bhow (?:hot|cold|warm)\b|temperature|θερμοκρασια|ποσουσ βαθμουσ|ποσο (?:ζεστ|κρυ)/, ['heat']], [/\bhow fast\b|\bspeed\b|ταχυτητα/, ['speed', 'data', 'span']], [/\bhow heavy\b|\bweigh|ποσο ζυγιζει|βαροσ|ποσα κιλα/, ['weight']], [/\bhow (?:tall|wide|deep|high|far|thick)\b|\bdimensions?\b|\bdistance\b|διαστασεισ|υψοσ|πλατοσ|μηκοσ|βαθοσ|αποσταση|ποσο μακρια|ποσα (?:μετρα|εκατοστα)/, ['length']], [/\bsquare (?:met|feet)|\bfloor area\b|εμβαδο|τετραγωνικα/, ['area']], [/\bcapacity\b|\bhow many (?:lit(?:er|re)s?|cups)\b|χωρητικοτητα|ποσα λιτρα/, ['volume', 'data', 'weight']], [/\bvoltage\b|\bvolts?\b|(?:^| )(?:ταση|βολτ)(?= )/, ['volt']], [/\bwatt|\bpower consumption\b|ισχυσ|καταναλωση|(?:^| )βατ /, ['power']], [/\bhow much (?:ram|memory|storage|disk)\b|ποση (?:ram|μνημη)/, ['data']],
  [/\bwhat time\b|\b(?:opening|office|business|working|check-?in|check-?out) (?:hours|times?)\b|\bwhen (?:do|does|are|is) (?:you|the \w+|it|they|we) (?:open|close)|\bwhen (?:is|do i|can i|must i|should i|do we|can we) (?:the )?check[ -]?(?:in|out)\b|(?:^| )(?:τι ωρα|ποιεσ ωρεσ|ωραριο|ποτε (?:ανοιγ|κλειν|ειναι ανοιχτ))/, ['clock']],
  [/\bhow (?:often|frequently)\b|(?:^| )(?:ποσο συχνα|καθε ποτε|ποσεσ φορεσ)/, ['often', 'span']],
  [/\bhow long (?:is|are|was|does|did|will)\b(?!.*\bopen\b)/, ['span', 'date']],
  [new RegExp(`\\bhow long\\b|\\bhow many (?:${UNITS})\\b|\\bhow (?:soon|quickly|early)\\b|\\bhow far (?:ahead|in advance)\\b|\\bhow much (?:time|notice)\\b|\\b(?:duration|time limit|notice period)\\b|\\bhow old\\b|\\bwithin (?:what|how)\\b|(?:^| )(?:ποσο (?:καιρο|χρονο|διαρκει|κραταει|διαρκουν|κρατα|ισχυει|γρηγορα|νωρισ|νωριτερα|πριν)|ποσ(?:εσ|α|ων|ουσ) ${XRONOS}|σε ποσ|μεσα σε ποσ|(?:τι|ποση) προειδοποιηση|ποση (?:εγγυηση|ωρα|διαρκεια|προθεσμια)|διαρκεια|προθεσμια|ποσων χρονων)`), ['span', 'date', 'clock', 'text']],
  [/\b(?:until|till|by) when\b|\bdeadline\b|\bexpir|(?:^| )(?:μεχρι ποτε|εωσ ποτε|ληγει|ληξη)/, ['date', 'span', 'clock']], [/\bwhat (?:date|day)\b|\bwhich (?:date|day)\b|^(?!.*\bhow (?:much|many)\b).*\bwhen\b|(?:^| )(?:ποτε|ποια (?:ημερομηνια|η?μερα)|τι ημερομηνια)/, ['date', 'span', 'clock', 'often']],
  [/\bhow much (?!(?:is|are|was|does|do|did|will|would|can|could|may|should|must|the|a|an|it|money|cash|cost|notice|time|rent|deposit|fee|tax|vat|interest|discount|commission|more|less|extra|to|for|per)\b)[a-z]+/, ['measure', 'percent', 'span', 'money']],
  [/\b(?:what )?(?:percent|percentage)\b|(?:^| )ποσοστο/, ['percent', 'money']],
  [/\bhow (?:big|large|small)\b|(?:^| )ποσο μεγαλ/, ['measure', 'percent', 'money', 'span']],
  [/\bhow much\b|\bwhat (?:do|does|will|would|must) \S+ (?:pay|cost)\b|(?:^| )τι (?:πληρων|κοστιζ|χρεων)|\bcosts?\b|\bexpensive\b|(?:^| )(?:ποσο|ποσα (?:χρηματα|λεφτα|ευρω)|κοστιζ(?:ει|ουν))(?= |$)/, ['money', 'percent', 'measure', 'span']],
];
const stems = s => s.split(' ').map(w => words(w)[0]), ASIDE = { __proto__: null,
  money: stems('cost costs price prices amount money total euros dollars pounds κάνει κοστίζει κοστίζουν κόστος τιμή ποσό ευρώ χρήματα λεφτά'), percent: stems('percent percentage rate cost ποσοστό'),
  span: stems('long time times soon day days week weeks month months year years hour hours minute minutes night nights period business working last lasts καιρό χρόνο ώρες μέρες ημέρες εβδομάδες μήνες χρόνια έτη νύχτες λεπτά διάρκεια διαρκεί διαρκούν κρατάει προθεσμία εργάσιμες'), date: stems('date day ημερομηνία μέρα ημέρα μέχρι έως'), often: stems('often frequently times συχνά φορές'), clock: stems('time times hour hours opening business working ώρα ώρες ωράριο'),
  phone: stems('number call phone telephone contact reach τηλέφωνο επικοινωνία επικοινωνήσω επικοινωνώ αριθμός'), mail: stems('email mail e address write διεύθυνση'), web: stems('website address site ιστοσελίδα διεύθυνση'),
  heat: stems('temperature hot cold warm degrees θερμοκρασία βαθμούς'), speed: stems('fast speed ταχύτητα'), weight: stems('heavy weigh weighs weight kilos βάρος ζυγίζει κιλά'), area: stems('square area metres meters τετραγωνικά εμβαδόν'), volume: stems('capacity litres liters hold holds χωρητικότητα λίτρα'), power: stems('watt watts power consumption ισχύς'), volt: stems('volt volts voltage τάση'), length: stems('far distance centimetres meters metres απόσταση μέτρα εκατοστά'), rule: stems('allowed permitted allow permit forbidden prohibited ok okay επιτρέπεται επιτρέπονται απαγορεύεται απαγορεύονται μπορώ πρέπει υποχρεούμαι'),
}, MUCH = stems('many much number exactly maximum minimum must have need get while something κάτι είναι');
/** The words of a measure that stand beside it: 60 cm high, a height of 60 cm. */
const SIDES = ['wide width πλάτος', 'high tall height ύψος', 'deep depth βάθος', 'length μήκος', 'thick thickness πάχος'].map(stems);
const SOON = /^ (?:before|prior to|in advance|ahead|πριν|νωριτερα)(?= |$|[.,;])/, MOST = /(?:up to|at most|εωσ|ωσ|μεχρι)(?: και)?\s*$/, LIMIT = /(?:within|until|till|by|no later than|not later than|at the latest|before|μεσα σε|εντοσ|εωσ|μεχρι|το αργοτερο)(?: (?:the|την?|τισ|τη))?\s*$/, HAVE = /\b(?:do|must) (?:i|we)\b|\bhave to\b|\b(?:until|till|by|when|late|latest)\b.*\bcan (?:i|we)\b|\blimit\b|(?:^| )(?:εχω|εχουμε|μπορω|μπορουμε|προθεσμια|προλαβαινω)(?= |$)/;
/** Things that are figures themselves: "what is the deposit", or only "discount". A question such as "what happens if the rent is late" names one and asks for something else. */
const THINGS = [[/\b(?:interest|discount|commission|vat|tax)\b|(?:^| )(?:επιτοκιο|εκπτωση|προμηθεια|φπα|φ\.π\.α\.?)(?= )/, ['percent', 'money']], [/\b(?:price|fee|fine|rent|deposit|salary|fare|charge|penalty|budget|excess|surcharge)s?\b|(?:^| )(?:τιμη|τιμεσ|κοστοσ|ενοικιο|μισθωμα|προστιμο|χρεωση|αμοιβη|μισθοσ|προκαταβολη)(?= )/, ['money', 'percent']], [/\b(?:warranty|guarantee|notice)\b|(?:^| )(?:εγγυηση|προειδοποιηση|αδεια)(?= )/, ['span', 'date']], [/\bcheck[ -]?(?:in|out)\b|\bhours\b|(?:^| )ωρεσ(?= )/, ['clock']]];
const PLAIN = /^ (?:(?:what is|whats|what are|what s|is there|are there|tell me|show me|and|ποι(?:α|ο|οσ|εσ|α) ειναι|τι|υπαρχει|εχει|εχετε|δειξε μου|πεσ μου) )?(?:(?:the|a|an|any|my|your|η|ο|το|οι|τα|την|τον) )?(?:[\p{L}\p{N}-]+ ){1,4}$/u;
/** What a question wants to be told, as kinds of values, the likeliest first. Empty for one that asks for no figure. */
export const wanted = question => { const t = ` ${fold(question).replace(/[^\p{L}\p{N}.-]+/gu, ' ').trim()} `, find = l => l.find(([r]) => r.test(t))?.[1], unit = measure(`1 ${/ (?:how many|ποσ(?:α|εσ|ουσ|οι|ων)) (\S+) /.exec(t)?.[1] || ''}`); return (unit && [unit]) || find(WANTS) || (PLAIN.test(t) && find(THINGS)) || []; };
/** What people say, as documents say it. */
const SAID = [[/\bhow (?:soon|fast|quickly)\b/gi, 'how long'], [/(?<!\p{L})π[όο]σο γρ[ήη]γορα(?!\p{L})/giu, 'πόσο'], [/(?<!\p{L})(?:πι[άα]ν(?:ω|ουμε) δουλει[άα]|σχολ[άα](?:ω|με))(?!\p{L})/giu, 'ωράριο'], [/\bgo(?:es|ing)? up\b/gi, 'increase'], [/\b(?:money|cash|payment|deposit)( of mine)? back\b/gi, m => `${m} refund`], [/\b(?:arrives?|get here|gets here|show up)\b/gi, 'delivery'], [/\b(?:send|bring|give|take) (?:it|them|this|something|\w+) back\b/gi, 'return'], [/(?<!\p{L})(?:έρθ(?:ει|ουν)|φτάσ(?:ει|ουν)|έρχεται|έρχονται|παραλάβω|έλθει)(?!\p{L})/giu, 'παράδοση'], [/(?<!\p{L})(?:χρήματα|χρηματα|λεφτά|λεφτα|χρήματά|λεφτά) (?:μου )?(?:πίσω|πισω)/giu, 'χρήματα επιστροφή']];
const fitsKind = (v, kind) => v.kind === kind || (v.kind === 'measure' && (kind === 'measure' || measure(v.value) === kind));
/** "Can I smoke?", "Do I have to pay for it?": the answer is the sentence that allows, forbids or asks for it. */
const RULES = /^ (?:and )?(?:can|may|could|must|should) (?!you\b)|\bam i allowed\b|\b(?:is|are) (?:it |\S+ ){1,6}(?:allowed|permitted|forbidden|prohibited|ok|okay|required|mandatory)\b|\bdo (?:i|we) (?:have|need) to\b|(?:^| )(?:μπορω|μπορουμε|μπορει|επιτρεπεται|επιτρεπονται|απαγορευεται|απαγορευονται|πρεπει|υποχρεουμαι|χρειαζεται) /;
/** The number of things in "how many guests", with the word after it: "4 guests". */
const counted = (question, text) => {
  const m = /\bhow many ([\p{L}-]+(?: [\p{L}-]+)?)|(?:^|[^\p{L}])π[όο]σ(?:α|ες|ους|οι|ων) ([\p{L}-]+)/iu.exec(question); if (!m) return []; const want = asks(m[1] || m[2]).filter(w => !MUCH.includes(w)); if (!want.length) return [];
  return [...fold(text).matchAll(new RegExp(`${UP}(?:\\d+(?:[.,]\\d+)*|${EN}|${EL})(?: \\(\\d+\\))?(?=((?: [\\p{L}-]+){1,3}))`, 'gu'))].flatMap(x => { const l = x[1].trim().split(' '), n = l.findLastIndex(w => want.includes(words(w)[0])); if (n < 0) return []; const len = x[0].length + l.slice(0, n + 1).reduce((a, w) => a + w.length + 1, 0); return [{ kind: 'count', value: text.slice(x.index, x.index + len), at: x.index }]; });
};

/** The sentences of a section with their words and figures, worked out once: [[{ text, has, figures }]], a list for each block of text. */
const read = new WeakMap(), told = section => { let l = read.get(section); if (!l) read.set(section, (l = section.blocks.filter(b => b.kind !== 'code').map(b => sentences(b.text.replace(/`/g, '')).map(text => ({ text, has: new Set(words(text)), figures: values(text) }))))); return l; };
/** How much of a long sentence is shown: what stands around the figure. */
const LONG = 420;
const around = (text, at) => { if (text.length <= LONG) return text; const from = Math.max(0, text.slice(0, Math.max(0, at - 160)).search(/[^,;:]*$/)), to = text.slice(at + 160).search(/[,;:.]/), end = to < 0 ? text.length : at + 160 + to; return `${from > 0 ? '… ' : ''}${text.slice(from, end).trim()}${end < text.length - 1 ? ' …' : ''}`; };
/** How far a value stands from a word that it should belong to, in words. A comma, an "and" or an "or" between them makes it further. */
const away = (text, v, h) => { const between = h < v.at ? text.slice(h, v.at) : text.slice(v.at + v.value.length, h); return (between.match(WORD) || []).length + 6 * (between.match(/[,;:]| (?:and|or|but|και|ή|ενώ|αλλά) /g) || []).length + (h < v.at ? 0 : 1); };
/**
 * The figure that answers a question, with its sentence: [{ value, kind, text, section, missing }], the best first. `missing` are the words of the question that neither the sentence nor its heading has. A question whether something is allowed gets the sentence that says so, with the kind 'rule' and without a value. Others are named only when they fit about as well and say something else; then the one that comes first in the document leads, because documents give the rule before the exception.
 * Empty when the question wants no figure, or when no sentence with one speaks of the subject. `finder` is the search of the document (find.js), `asked` the question in the language of the document.
 */
export function direct(question, finder, hits = [], asked = question) {
  const plain = ` ${fold(question).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `, figures = wanted(question), kinds = RULES.test(plain) && (!figures.length || /^(?:phone|mail|web)$/.test(figures[0])) ? ['rule'] : figures, q = SAID.reduce((s, [r, to]) => s.replace(r, to), asked), many = /\bhow many\b|(?:^|[^\p{L}])π[όο]σ(?:α|ες|ους|οι|ων)(?!\p{L})/iu.test(question); if (!kinds.length && !many) return [];
  const aside = new Set([...MUCH, ...kinds.slice(0, 2).flatMap(k => ASIDE[k] || [])]), about = asks(q).filter(w => !aside.has(w)), open = !about.length, subject = open ? asks(q).filter(w => !MUCH.includes(w)) : about, light = t => finder.light.has(t), groups = t => [...SIDES.filter(g => g.includes(t)).flat(), ...finder.same(t).filter(o => asks(o).length)], own = asks(q).filter(w => aside.has(w) && !MUCH.includes(w)), known = subject.map(t => new Map(!asks(t).length ? [] : [...groups(t).map(o => [o, 0.75]), [t, 1]]));
  // A word that the document does not have says little: people ask in words of their own. When it has none of them, there is no answer.
  const there = known.map(m => Math.max(0, ...[...m.keys()].filter(o => finder.df.has(o)).map(o => Math.max(0.2, finder.idf(o))))), most = Math.max(0, ...there), weights = subject.map((t, i) => (light(t) ? 0.4 : 1) * (there[i] || most / 2 || 1)), all = weights.reduce((a, b) => a + b, 0), top = new Map(hits.map((x, i) => [x.section, i])), found = [], faint = subject.every(light), limit = HAVE.test(fold(question)), unit = new RegExp(`(?:how many|ποσ(?:εσ|α|ων|ουσ)) (?:[\\p{L}]+ )?(second|minute|hour|day|night|week|month|year|λεπτ|ωρ|μερ|νυχτ|εβδομαδ|μην|χρον|ετ)`, 'u').exec(fold(question))?.[1];
  const share = (has, w) => known.map(m => { let best = 0; for (const [o, v] of m) if (has.has(o)) best = Math.max(best, v * w); return best; });
  for (const section of finder.sections) {
    const title = share(new Set(words(section.heading)), 0.75), whole = share(new Set(words(section.title)), 0.35); let last = subject.map(() => 0);
    for (const block of told(section)) {
      let before = last; for (const { text, has, figures } of block) {
        const here = share(has, 1), was = before; before = here; const vs = [...(many ? counted(question, text) : []), ...(kinds[0] === 'rule' ? (rule(text) ? [{ kind: 'rule', value: '', at: 0 }] : []) : figures)].map(v => ({ v, k: v.kind === 'count' ? 0 : kinds.findIndex(x => fitsKind(v, x)) })).filter(x => x.k >= 0); if (!vs.length) continue;
        const named = own.some(w => has.has(w)), got = subject.map((_, i) => Math.max(here[i], title[i], whole[i] * (named ? 2 : 1), was[i] * 0.4)), part = all ? got.reduce((n, g, i) => n + g * weights[i], 0) / all : 0, near = here.some((x, i) => x > 0 && (faint || !light(subject[i]))) || title.some(x => x > 0) || (named && whole.some(x => x > 0)); if (all && !(open && !most) && (part < (kinds[0] === 'rule' ? 0.55 : 0.4) || !near)) continue;
        const places = known.map(m => [...text.matchAll(WORD)].filter(w => words(w[0]).some(x => m.has(x))).map(w => w.index));
        for (const { v, k } of vs) {
          // "How much is a month?" is not answered by "one month".
          if (/^(?:span|often)$/.test(v.kind) && places.some(l => l.some(at => at >= v.at && at < v.at + v.value.length))) continue;
          // A word of the heading belongs to every figure under it, so it tells less which one is meant.
          const soon = LIMIT.test(fold(text.slice(0, v.at))) || (kinds[0] !== 'date' && MOST.test(fold(text.slice(0, v.at)))) || (kinds[0] === 'date' && /(?:^| )(?:in|σε)\s*$/.test(fold(text.slice(0, v.at)))) || SOON.test(fold(text.slice(v.at + v.value.length))), close = all ? places.reduce((n, l, i) => n + (l.length ? (title[i] ? 0.4 : 1) * weights[i] / (1 + Math.min(...l.map(h => away(text, v, h))) / 6) : 0), 0) / all : 0;
          found.push({ nth: found.length, k, value: v.value, kind: v.kind, at: v.at, text, section, named, missing: subject.filter((t, i) => !got[i] && !light(t)), score: (0.3 + part) * (soon && v.kind === 'span' ? 1.03 : [1, 0.75, 0.6, 0.5][k]) * (1 + 0.6 * close) * (limit && soon ? 1.15 : 1) * (named ? 1.15 : 1) * (unit && v.kind === 'span' && fold(v.value).includes(unit) ? 1.3 : 1) * (top.has(section) ? 1.12 - 0.02 * top.get(section) : 1) });
        }
      } last = before;
    }
  }
  const place = (a, b) => a.nth - b.nth, bare = x => fold(x.value).replace(/\s/g, '');
  // "It weighs 65 kg" is the weight. Another sentence with kilos in it speaks of something else.
  if (Object.hasOwn(MEASURE, kinds[0]) && found.some(x => x.named)) for (const x of found) if (!x.named) x.score *= 0.5;
  found.sort((a, b) => b.score - a.score || place(a, b)); if (!found.length) return [];
  // Without a subject, as in "how much is it?", there is an answer only when one figure fits, or one far better than the others.
  if (open && found.some(x => x.k === found[0].k && x.score > 0.7 * found[0].score && bare(x) !== bare(found[0]))) return [];
  const out = []; for (const x of found) if (x.score >= 0.88 * found[0].score && x.kind === found[0].kind && !out.some(y => (x.value && bare(x) === bare(y)) || x.text === y.text)) out.push(x); return out.slice(0, 3).sort(place).map(({ value, kind, at, text, section, missing }) => ({ value, kind, text: around(text, at), section, missing }));
}
/** The hits of a search with the section of the figure in front, so that what stands below the figure is where it comes from. */
export function lead(hits, section) {
  const same = hits.find(x => (x.section.group || x.section.path) === (section.group || section.path)); if (same?.section === section) return [same, ...hits.filter(x => x !== same)];
  const code = s => s.blocks.some(b => b.kind === 'code'), more = same ? [same.section, ...same.more].filter(s => s !== section).slice(0, 2) : [];
  return [{ section, score: same?.score || 0, more, code: same?.code && same.code !== section && !code(section) ? same.code : null }, ...hits.filter(x => x !== same)].slice(0, Math.max(hits.length, 1));
}
