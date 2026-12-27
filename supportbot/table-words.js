// The words of a question to a table: which column a word means, which days, which amounts, and the words that carry no meaning of their own. In English and in Greek. No DOM.
import { plain } from '../assets/lib/alike.js';
import { monthOf } from './table-read.js';

export const L = '(?<![\\p{L}\\p{N}])', R = '(?![\\p{L}\\p{N}])', rx = (s, flags = 'u') => new RegExp(L + '(?:' + s + ')' + R, flags);
export const safe = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** Endings of Greek nouns and verbs, so that "Αθήνα" is found in "της Αθήνας" and "πόλη" in "ανά πόλεις". */
const ENDS = /(?:ματων|ματοσ|ματα|εων|εωσ|εισ|ουσ|ων|ησ|εσ|οσ|ου|ασ|οι|αι|ια|ιο|α|η|ο|ε|ι|υ|ω|σ)$/;
/** One word as a pattern that takes its other forms too. */
export function form(word) {
  const w = plain(word); if (/^\p{N}/u.test(w) || w.length < 3) return safe(w); if (/[α-ω]/.test(w)) { const r = w.length > 4 ? w.replace(ENDS, '') : w.length > 3 ? w.replace(/[αηοσ]$/, '') : w; return r.length < 3 ? safe(w) : `${safe(r)}[α-ω]{0,${r.length > 4 ? 5 : 3}}`; }
  const r = w.replace(/(?:'s|s')$/, ''); return /ies$/.test(r) && r.length > 4 ? `${safe(r.slice(0, -3))}(?:y|ies)(?:'s)?` : /(?:ss|sh|ch|x)es$/.test(r) ? `${safe(r.slice(0, -2))}(?:es)?(?:'s)?` : /[^sui]s$/.test(r) && r.length > 3 ? `${safe(r.slice(0, -1))}s?(?:'s|')?` : /[^aeiou]y$/.test(r) ? `(?:${safe(r)}|${safe(r.slice(0, -1))}ies)(?:'s)?` : `${safe(r)}(?:e?s)?(?:'s|')?`;
}
/** Several words in a row, with any sign or gap between them. */
export const phrase = text => plain(text).split(/[^\p{L}\p{N}€$£%&+.']+/u).map(w => w.replace(/^[.']+|[.']+$/g, '')).filter(Boolean).map(form).join('[\\s_/&-]+');

/** Names of columns that mean the same, in both languages. The first of a line names it. */
const SAME = `amount|amounts|τιμημα|total|totals|sum|value|revenue|revenues|sales|turnover|income|earnings|takings|proceeds|sell|sold|spend|spent|paid|pay|earn|earned|make|made|money|due|bill|συνολο|αξια|εσοδα|εσοδο|τζιροσ|τζιρο|πωλησεισ|πωλησεων|εισπραξεισ|πληρωμη|πουλησε|πουλησαμε|πουλησαν|πληρωσε|πληρωσαμε|πληρωσαν|ξοδεψε|ξοδεψαμε|εβγαλε|εβγαλαμε|λεφτα|χρηματα
expenses|expense|spending|costs|cost|εξοδα|εξοδο|δαπανεσ|δαπανη|κοστοσ|κοστιζει|κοστισε
price|prices|unit price|rate|cost|costs|expensive|cheap|cheapest|τιμη|τιμεσ|κοστιζει|κοστιζουν|κοστοσ|κανει|ακριβο|ακριβοτερο|ακριβη|φθηνο|φθηνοτερο|φτηνοτερο|φθηνοτερη
quantity|qty|units|unit|pieces|pcs|copies|items sold|ποσοτητα|ποσοτητεσ|τεμαχια|τεμ|κομματια
date|day|when|on|ημερομηνια|ημερα|ποτε
customer|customers|client|clients|buyer|πελατησ|πελατεσ|πελατη|πελατων|πελατισσα
employee|employees|staff|worker|colleague|υπαλληλοσ|υπαλληλοι|εργαζομενοσ|εργαζομενοι|προσωπικο
seller|sellers|salesperson|sales rep|rep|agent|πωλητησ|πωλητεσ|πωλητρια
name|names|full name|person|people|member|members|guest|guests|student|students|who|ονομα|ονοματα|ονοματεπωνυμο|ποιοσ|ποια|ποιοι|ατομο|ατομα|μελοσ|μελη|καλεσμενοι|μαθητησ|μαθητεσ|φοιτητησ
city|cities|town|towns|where|πολη|πολεισ|πολησ|που
place|location|venue|area|region|where|τοποθεσια|μεροσ|περιοχη|περιοχεσ|περιφερεια|που
country|countries|nation|where|χωρα|χωρεσ|που
product|products|item|items|article|articles|goods|sku|dish|προιον|προιοντα|ειδοσ|ειδη|πιατο
category|categories|type|types|kind|kinds|group|class|κατηγορια|κατηγοριεσ|τυποσ|τυποι|ομαδα|ειδοσ
phone|telephone|mobile|phone number|number|cell|τηλεφωνο|τηλεφωνα|κινητο|τηλ
email|e-mail|mail|email address|μειλ|ημειλ
address|street|διευθυνση|οδοσ
age|ages|old|older|oldest|younger|youngest|ηλικια|ετων|χρονων|μεγαλυτεροσ|μικροτεροσ
salary|salaries|wage|wages|pay|earn|earns|earned|μισθοσ|μισθοι|αμοιβη|παιρνει|αποδοχεσ
department|departments|team|teams|unit|division|τμημα|τμηματα|ομαδα|ομαδεσ
status|state|stage|κατασταση
store|stores|shop|shops|branch|branches|outlet|καταστημα|καταστηματα|υποκαταστημα|μαγαζι|μαγαζια
profit|profits|margin|gain|κερδοσ|κερδη
stock|inventory|on hand|αποθεμα|αποθεματα|αποθηκη
weight|heavy|heavier|heaviest|βαροσ|βαρυτερο
hours|hour|time|duration|long|longest|shortest|ωρεσ|ωρα|διαρκεια
score|scores|grade|grades|mark|marks|points|rating|βαθμοσ|βαθμοι|βαθμολογια|ποντοι|σκορ
supplier|suppliers|vendor|vendors|προμηθευτησ|προμηθευτεσ
company|companies|firm|business|εταιρεια|εταιρεια|εταιρειεσ|επιχειρηση
project|projects|εργο|εργα
invoice|invoices|receipt|τιμολογιο|τιμολογια|αποδειξη
order|orders|παραγγελια|παραγγελιεσ
birthday|birth date|date of birth|born|dob|γενεθλια|γεννηση|γεννηθηκε
hired|hire date|start date|started|joined|start|προσληψη|προσληφθηκε|εναρξη|ξεκινησε
due date|deadline|due|προθεσμια|ληξη
discount|discounts|εκπτωση|εκπτωσεισ
tax|vat|φπα|φοροσ
note|notes|comment|comments|description|details|σημειωσεισ|σχολια|περιγραφη
month|months|μηνασ|μηνεσ
year|years|ετοσ|ετη|χρονια|χρονιεσ
quarter|quarters|τριμηνο|τριμηνα
job|role|position|title|occupation|θεση|επαγγελμα|ιδιοτητα
size|sizes|μεγεθοσ|μεγεθη
colour|color|colours|colors|χρωμα|χρωματα
size|area|sqm|τετραγωνικα|εμβαδον
distance|km|miles|kilometres|kilometers|αποσταση|χιλιομετρα
views|visits|visitors|clicks|επισκεψεισ|επισκεπτεσ|προβολεσ
temperature|degrees|θερμοκρασια|βαθμοι`.split('\n').map(l => l.split('|'));
/** The lines that the name of a column belongs to: all that hold it whole, else those that hold one of its words. */
export const meanings = key => { const w = key.replace(/[_./-]+/g, ' ').replace(/\(.*?\)|[€$£%#]/g, ' ').replace(/\s+/g, ' ').trim(), whole = SAME.filter(l => l.includes(w)); if (whole.length) return whole; const parts = w.split(' '); return SAME.filter(l => parts.some(p => p.length > 2 && l.slice(0, 1).concat(l.filter(x => x.length > 3)).includes(p) && !/^(?:who|where|when|what|make|made|pay|number|unit|time|start|due|on|old|day)$/.test(p))); };

/** Columns whose numbers are not added up: a price, an age, a percentage. */
export const RATE = /(?:^|[\s_(/])(?:price|rate|age|percent|percentage|score|grade|rating|avg|average|mean|temperature|ratio|discount|margin|height|size|level|limit|threshold|unit cost|cost per|balance|οριο|κοστοσ μοναδασ|υπολοιπο|latitude|longitude|gpa|index|τιμη|ηλικια|ποσοστο|βαθμοσ|βαθμολογια|μεσοσ|θερμοκρασια|εκπτωση|υψοσ|μεγεθοσ)(?:$|[\s_)/.])|%|\bper\b|^(?:maths?|mathematics|algebra|physics|chemistry|biology|english|history|geography|science|literature|spanish|french|german|greek|test|exam|quiz|midterm|final|μαθηματικα|φυσικη|χημεια|βιολογια|ιστορια|γλωσσα|αρχαια|γεωγραφια|εκθεση|αγγλικα|τεστ|διαγωνισμα)(?: ?\d+)?$/;
export const QUANTITY = /(?:^|[\s_])(?:in stock|stock|on hand|inventory|αποθεμα|αποθεματα|qty|quantity|quantities|units|pieces|pcs|copies|ποσοτητα|ποσοτητεσ|τεμαχια|τεμ|κομματια)(?:$|[\s_.])/, PRICE = /(?:^|[\s_])(?:price|unit price|unit cost|rate|τιμη|τιμη μοναδασ|κοστοσ μοναδασ)(?:$|[\s_.])/, SUMS = /(?:^|[\s_])(?:amount|total|sum|value|revenue|sales|turnover|income|earnings|takings|subtotal|net|gross|ποσο|συνολο|αξια|εσοδα|τζιροσ|πωλησεισ|εισπραξεισ|καθαρο|πληρωτεο)(?:$|[\s_.])/;

/** Words that carry no condition. What is left of a question without them was not understood. */
export const EMPTY = rx(`wants?|wanted|choose|chose|sits?|sitting|eats?|have|θελ\\p{L}+|καθεται|καθονται|τρωει|τρωνε|διαλεξ\\p{L}+|μπηκε|μπηκαν|βγηκε|βγηκαν|bring|brings|ακομα|ακομη|ηδη|εκανα|κανω|θα|φορα|φορεσ|the|a|an|of|in|on|at|for|to|from|with|into|out|up|is|are|was|were|be|been|being|am|do|does|did|done|have|has|had|having|we|i|you|they|he|she|it|me|my|our|ours|your|their|his|her|its|us|them|and|or|but|that|there|this|these|those|what|what's|whats|which|who|who's|whom|whose|where|when|how|much|many|long|show|give|tell|list|find|get|see|print|display|calculate|compute|work|count|all|any|some|only|just|please|can|could|would|will|should|might|than|then|as|if|by|per|each|every|about|altogether|overall|together|over|time|total|totals|sum|summed|average|avg|mean|number|amount|amounts|value|values|row|rows|entry|entries|record|records|line|lines|item|items|table|sheet|spreadsheet|file|data|column|columns|field|result|results|sold|sell|selling|sells|buy|bought|buys|order|ordered|orders|spend|spent|spending|pay|pays|paid|make|made|makes|earn|earned|earns|receive|received|cost|costs|charge|charged|go|went|come|came|comes|live|lives|lived|work|works|worked|take|took|bring|brought|happen|happened|there's|different|unique|distinct|separate|called|named|name|between|during|within|also|so|far|ever|get|got|people|person|one|ones|thing|things|same|other|most|least|not|no|money|euros?|dollars?|pounds?|eur|usd|gbp|more|less|very|really|exactly|current|currently|now|own|need|want|know|me|say|says|stand|put|compare|compared|comparison|versus|vs|against|break|breakdown|split|grouped|group|sorted|sort|ordered|order|rank|ranked|ranking|like|look|looks|month|months|year|years|day|days|week|weeks|quarter|customers?|clients?|sales?|products?|invoices?|bills?|expenses?|receipts?|transactions?|payments?|purchases?|revenue|owe|owes|owed|employees?|members?|students?|guests?|hello|hi|hey|thanks|thank|ok|yet|still|already|times|often|we've|i've|
  ο|η|το|οι|τα|του|τησ|των|τον|την|τη|τουσ|τισ|ενα|ενασ|μια|μιασ|ενοσ|και|κι|ή|να|θα|σε|στο|στον|στη|στην|στα|στισ|στουσ|απο|με|για|προσ|ωσ|οτι|που|πωσ|τι|ποιο|ποιοσ|ποια|ποιοι|ποιεσ|ποιον|ποιουσ|ποιων|ποιανου|ποσο|ποσα|ποσοι|ποσεσ|ποσουσ|ποσων|ποσου|ποτε|ειναι|ηταν|εχει|εχουν|εχουμε|ειχε|ειχαν|ειχαμε|εχω|εισαι|υπαρχει|υπαρχουν|υπηρχαν|καναμε|κανει|κανουν|εκανε|εκαναν|εγινε|εγιναν|γινεται|δειξε|δειξε|μου|μασ|σου|σασ|του|πεσ|βρεσ|δωσε|υπολογισε|μετρα|ολα|ολεσ|ολοι|ολουσ|ολων|ολη|ολο|μονο|παρακαλω|μπορεισ|συνολο|συνολικα|συνολικο|συνολικη|συνολικοσ|αθροισμα|μεσοσ|μεση|μεσο|οροσ|ορο|αριθμοσ|αριθμο|γραμμη|γραμμεσ|εγγραφη|εγγραφεσ|στηλη|στηλεσ|πινακασ|πινακα|αρχειο|δεδομενα|πουλησε|πουλησαμε|πουλησαν|πουληθηκαν|πουληθηκε|πουλαει|πουλαμε|πουλησα|εδωσα|εδωσε|εδωσαμε|δινω|δινουμε|πληρωσα|πληρωνω|ξοδεψα|ξοδευω|ξοδευουμε|αγορασα|εβγαλα|εισπραξα|χρωσταω|χρωσταμε|χρωσταει|χρωστανε|χρωσταν|οφειλω|οφειλουν|οφειλει|εξοδα|εξοδο|εσοδα|τιμημα|λογαριασμο[ισ]|λογαριασμων|λογαριασμουσ|αποδειξεισ|αγορασε|αγορασαμε|αγορασαν|πληρωσε|πληρωσαμε|πληρωσαν|πληρωνει|πληρωνουμε|ξοδεψε|ξοδεψαμε|ξοδεψαν|εβγαλε|εβγαλαμε|εισπραξαμε|παιρνει|κοστιζει|κοστιζουν|κοστισε|κοστισαν|ανα|κατα|καθε|διαφορετικα|διαφορετικεσ|διαφορετικοι|διαφορετικουσ|λεγεται|λεγονται|μενει|μενουν|δουλευει|δουλευουν|ζει|ζουν|αυτο|αυτα|αυτοσ|αυτη|αυτεσ|αυτοι|εκει|εδω|αλλα|αλλο|πιο|πολυ|λιγο|πολλα|πολλεσ|ευρω|δολαρια|λεφτα|χρηματα|ατομα|ατομο|δεν|δε|μη|μην|οχι|μεταξυ|κατα|διαρκεια|σειρα|ανθρωποι|φορεσ|φορα|συγκρινε|συγκριση|σχεση|εναντι|μηνα|μηνασ|μηνεσ|ετοσ|χρονο|χρονια|ημερα|μερα|μερεσ|ημερεσ|εβδομαδα|πελατεσ|πελατησ|πωλησεισ|παραγγελιεσ|παραγγελια|προιοντα|προιον|τιμολογια|πληρωμεσ|αγορεσ|γεια|ευχαριστω`.replace(/\s+/g, ''), 'gu');

/* Days */
const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ιαν|φεβ|μαρ|απρ|μαι|μαησ|ιουν|ιουλ|αυγ|σεπ|οκτ|νοε|δεκ)\\p{L}*\\.?', DAY = [/^(?:sun|κυρ)/, /^(?:mon|δευτ)/, /^(?:tue|τριτ)/, /^(?:wed|τεταρτ)/, /^(?:thu|πεμπτ)/, /^(?:fri|παρασ)/, /^(?:sat|σαββ)/], ORD = { first: 1, '1st': 1, πρωτ: 1, second: 2, '2nd': 2, δευτερ: 2, third: 3, '3rd': 3, τριτ: 3, fourth: 4, '4th': 4, last: 4, τεταρτ: 4 };
const utc = (y, m, d) => Date.UTC(y, m - 1, d), of = t => { const x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; }, ends = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
/** The first and the last day of a span { y, m, d, q }, as numbers that can be compared: 20260314. */
const num = x => x.y * 1e4 + x.m * 100 + x.d; export const from = x => num({ y: x.y, m: x.m || (x.q ? x.q * 3 - 2 : 1), d: x.d || 1 }), until = x => { const m = x.m || (x.q ? x.q * 3 : 12); return num({ y: x.y, m, d: x.d || ends(x.y, m) }); };
const step = (n, by) => num(of(utc(Math.floor(n / 1e4), Math.floor(n / 100) % 100, n % 100) + by * 864e5));
/**
 * The days that a question names. Takes them out of `s`, which has signs in their places, and gives { s, at } where `at` is a list of tests:
 * { y, m, q, d, w } for one span (a month without a year is that month of every year, `w` days of the week), { a, b } for a stretch between two numbers of from() and until().
 */
export function daysIn(s, today, known = {}) { const SUM_BEFORE = /(?:(?:more|greater|higher|bigger|larger|less|fewer|lower|smaller|cheaper|dearer) than|over|above|under|below|at least|at most|exceed\p{L}*|πανω απο|κατω απο|ανω των|κατω των|τουλαχιστον|το πολυ|ξεπερν\p{L}+|(?:περισσοτερ|λιγοτερ|μεγαλυτερ|μικροτερ|υψηλοτερ|χαμηλοτερ)\p{L}+ απο|[€$£])\s*$/u;
  const at = [], t = today.split('-').map(Number), now = utc(t[0], t[1], t[2]), put = x => ` ⟨d${at.push(x) - 1}⟩ `, take = (r, fn) => { s = s.replace(r, (...m) => { const x = fn(...m); return x ? put(x) : m[0]; }).replace(/ {2,}/g, ' '); }, back = n => { const d = new Date(Date.UTC(t[0], t[1] - 1 - n, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 }; }, span = (a, b) => ({ a: num(of(a)), b: num(of(b)) }), monday = now - ((new Date(now).getUTCDay() + 6) % 7) * 864e5, g = 'gu';
  take(rx('(?:in |over |for |during |within )?(?:the )?(?:last|past|previous) (\\d+) (day|week|month|year)s?|(?:για |στισ |στουσ |στα |κατα )?(?:τισ |τουσ |τα )?τελευται\\p{L}+ (\\d+) (μερεσ|ημερεσ|εβδομαδεσ|μηνεσ|χρονια|ετη)', g), (m, a, u, b, v) => { const n = +(a || b), k = u || { μερεσ: 'day', ημερεσ: 'day', εβδομαδεσ: 'week', μηνεσ: 'month' }[v] || 'year'; return k === 'day' ? span(now - (n - 1) * 864e5, now) : k === 'week' ? span(now - (7 * n - 1) * 864e5, now) : { a: num(of(Date.UTC(t[0] - (k === 'year' ? n : 0), t[1] - 1 - (k === 'month' ? n : 0), t[2] + 1))), b: num(of(now)) }; });
  take(rx('today|σημερα', g), () => of(now)); take(rx('yesterday|χθεσ|χτεσ', g), () => of(now - 864e5)); take(rx('this week|αυτη(?:ν)? την? (?:ε)?βδομαδα', g), () => span(monday, monday + 6 * 864e5)); take(rx('last week|(?:την )?(?:περασμενη|προηγουμενη) (?:ε)?βδομαδα', g), () => span(monday - 7 * 864e5, monday - 864e5));
  take(rx('this month|(?:αυτον? τον?|τον τρεχοντα) μηνα', g), () => back(0)); take(rx('last month|(?:τον )?(?:περασμενο|προηγουμενο) μηνα', g), () => back(1)); take(rx('this year|φετοσ|αυτη τη χρονια', g), () => ({ y: t[0] })); take(rx('last year|περυσι|περσι|(?:την )?(?:περασμενη|προηγουμενη) χρονια', g), () => ({ y: t[0] - 1 }));
  take(/(?<![\d./-])(\d{4})-(\d{1,2})-(\d{1,2})(?![\d./-])/gu, (m, y, mo, d) => ({ y: +y, m: +mo, d: +d })); take(/(?<![\d./-])(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?![\d./-])/gu, (m, a, b, y) => { const [d, mo] = known.first === 'm' ? [+b, +a] : [+a, +b]; return mo < 13 && { y: +y < 100 ? 2000 + +y : +y, m: mo, d }; }); take(/(?<![\d./-])(\d{1,2})[/.-](\d{4})(?![\d./-])/gu, (m, a, y) => +a < 13 && { y: +y, m: +a });
  take(rx(`(\\d{1,2})(?:st|nd|rd|th|η|ησ)?(?: of)? (${MONTH})(?:,? (?:of |του )?((?:19|20)\\d\\d))?`, g), (m, d, mo, y) => monthOf(mo) && { d: +d, m: monthOf(mo), ...(y && { y: +y }) }); take(rx(`(${MONTH}) (\\d{1,2})(?:st|nd|rd|th)?(?:,? ((?:19|20)\\d\\d))?(?! ?(?:€|\\$|£|%|eur))`, g), (m, mo, d, y) => monthOf(mo) && +d < 32 && { d: +d, m: monthOf(mo), ...(y && { y: +y }) });
  take(rx(`(${MONTH})(?:,? (?:of |του )?((?:19|20)\\d\\d))?`, g), (m, mo, y) => monthOf(mo) && { m: monthOf(mo), ...(y && { y: +y }) }); take(rx("(?:(q[1-4])|(?:the )?(first|second|third|fourth|last|1st|2nd|3rd|4th) quarter|(?:το |στο )?(πρωτο|δευτερο|τριτο|τεταρτο) τριμηνο)(?:,? (?:of |του )?((?:19|20)\\d\\d))?", g), (m, a, b, c, y) => ({ q: a ? +a[1] : ORD[b] || ORD[c.slice(0, -1)], ...(y && { y: +y }) }));
  take(rx('(?:το |του |τα )?((?:19|20)\\d\\d)', g), (m, y, i, all) => (known.years === false || SUM_BEFORE.test(all.slice(0, i)) || /^\s*(?:€|\$|£|%|eur|euros?|usd|dollars?|ευρω)(?![\p{L}])/u.test(all.slice(i + m.length)) ? null : { y: +y })); take(rx('(?:on |at |the )?weekends?|(?:τα |το |στα )?σαββατοκυριακ\\p{L}+', g), () => ({ w: [6, 0] })); take(rx('(?:on )?(?:weekdays|working days)|(?:τισ )?καθημερινεσ|εργασιμεσ', g), () => ({ w: [1, 2, 3, 4, 5] }));
  take(rx('(?:on |every |τισ |την |τα |το |καθε )?((?:sun|mon|tues|wednes|thurs|fri|satur)days?|κυριακ(?:η|εσ|ησ)|δευτερ(?:εσ|ασ)|τριτ(?:εσ)|τεταρτ(?:εσ)|πεμπτ(?:η|εσ|ησ)|παρασκευ(?:η|εσ|ησ)|σαββατ(?:ο|α|ου))', g), (m, w) => ({ w: [DAY.findIndex(r => r.test(w))] })); take(rx('(?:την |καθε )(δευτερα|τριτη|τεταρτη)', g), (m, w) => ({ w: [DAY.findIndex(r => r.test(w))] }));
  // Two of them with a word between them are a stretch, and one with "since" or "before" is open at one end.
  const D = '(?:the |τησ? |τον? |το |τα |τισ |στισ |του )*⟨d(\\d+)⟩', whole = (i, first) => { const x = at[i]; return x.a ? x : x.y ? { a: from(x), b: until(x) } : { ...x, y: first }; }, year = known.year || t[0];
  take(new RegExp(`${L}(?:between|from|μεταξυ|απο) ${D}\\s*(?:and|to|until|till|through|-|–|και|εωσ|μεχρι|ωσ) ${D}`, g), (m, i, j) => { let a = at[i], b = at[j]; if (a.w || b.w || (known.change && !a.a && !b.a)) return null; if (!a.y && !a.a && b.y) a = { ...a, y: b.y }; if (!a.y && !a.a && a.m && b.m && !b.y && !a.d) return { ms: [a.m, b.m] }; a = a.a ? a : a.y ? { a: from(a) } : { a: from({ ...a, y: year }) }; b = b.b ? b : { b: until(b.y ? b : { ...b, y: year }) }; return { a: a.a, b: b.b }; });
  take(new RegExp(`${L}(?:since|starting|from|as of|απο)(?: and after)? ${D}(?: (?:on|onwards|and later|και μετα|κι επειτα|και εξησ))?`, g), (m, i) => { const x = whole(i, year); return x.w ? at[i] : /^(?:απο|from)/.test(m) && !/μετα|επειτα|εξησ|later|\bon/.test(m) && !known.since && !at[i].d ? at[i] : { a: x.a || from(x), b: 99999999 }; }); take(new RegExp(`${L}(?:after|later than|μετα)(?: απο)? ${D}`, g), (m, i) => { const x = whole(i, year); return x.w ? null : { a: step(x.b || until(x), 1), b: 99999999 }; });
  take(new RegExp(`${L}(?:before|earlier than|πριν)(?: απο)? ${D}`, g), (m, i) => { const x = whole(i, year); return x.w ? null : { a: 0, b: step(x.a || from(x), -1) }; }); take(new RegExp(`${L}(?:until|till|up to|by|through|μεχρι|εωσ|ωσ) ${D}`, g), (m, i) => { const x = whole(i, year); return x.w ? null : { a: 0, b: x.b || until(x) }; });
  const used = [...s.matchAll(/⟨d(\d+)⟩/g)].map(m => +m[1]); return { s: s.replace(/⟨d(\d+)⟩/g, (m, i) => `⟨d${used.indexOf(+i)}⟩`), at: used.map(i => at[i]) };
}

/* Amounts */
const N = '(?:€|\\$|£)?\\s?(\\d[\\d.,]*)\\s?(k|thousand|million|χιλιαδεσ|χιλ|εκατομμυρια)?(?:\\s?(?:€|\\$|£|%|euros?|eur|dollars?|usd|ευρω|per ?cent))?', value = (n, k, el) => { const s = n.replace(/[.,]$/, ''), v = /^\d{1,3}(?:[.,]\d{3})+$/.test(s) ? +s.replace(/[.,]/g, '') : el ? +s.replace(/\./g, '').replace(',', '.') : +s.replace(/,/g, ''); return v * (/^(?:k|th|χιλ)/.test(k || '') ? 1e3 : k ? 1e6 : 1); };
/** The amounts that a question compares with. Takes them out of `s` like daysIn(): { s, at } with { over, under, least, most, is } for each. */
export function amountsIn(s, el) {
  const at = [], put = x => ` ⟨n${at.push(x) - 1}⟩ `, take = (r, fn) => { s = s.replace(new RegExp(L + '(?:' + r + ')(?![\\p{L}\\p{N}])', 'gu'), (...m) => put(fn(...m))).replace(/ {2,}/g, ' '); };
  take(`(?:between|from|μεταξυ|απο) ${N} (?:and|to|-|και|εωσ|μεχρι|ωσ) ${N}`, (m, a, k, b, l) => ({ least: value(a, k || l, el), most: value(b, l, el) })); s = s.replace(/>=|≥/g, ' at least ').replace(/<=|≤/g, ' at most ').replace(/>/g, ' over ').replace(/</g, ' under ');
  take(`(?:at least|minimum|no less than|τουλαχιστον) ${N}|${N} (?:or (?:more|above|over)|and (?:above|over)|και πανω|η περισσοτερο)`, (m, a, k, b, l) => ({ least: value(a || b, k || l, el) })); take(`(?:at most|maximum|no more than|up to|το πολυ|μεχρι(?: και)?|εωσ) ${N}|${N} (?:or (?:less|fewer|below|under)|και κατω|η λιγοτερο)`, (m, a, k, b, l) => ({ most: value(a || b, k || l, el) }));
  take(`(?:(?:more|greater|higher|bigger|larger|older|longer|heavier|later|dearer) than|more expensive than|over|above|exceed(?:s|ing)?|exceeded|πανω απο|ανω των|ακριβοτερ\\p{L}+ απο|(?:περισσοτερ|μεγαλυτερ|υψηλοτερ|πιο πολλ)\\p{L}+ απο|ξεπερν\\p{L}+(?: τα)?) ${N}`, (m, a, k) => ({ over: value(a, k, el) })); take(`(?:(?:less|fewer|lower|smaller|younger|shorter|lighter|cheaper) than|under|below|κατω απο|κατω των|φ[θτ]ηνοτερ\\p{L}+ απο|(?:λιγοτερ|μικροτερ|χαμηλοτερ)\\p{L}+ απο) ${N}`, (m, a, k) => ({ under: value(a, k, el) })); take(`(?:exactly|equals?(?: to)?|=|ακριβωσ|ισο με) ${N}`, (m, a, k) => ({ is: value(a, k, el) }));
  return { s, at };
}
export const inRange = (v, x) => (x.over === undefined || v > x.over) && (x.under === undefined || v < x.under) && (x.least === undefined || v >= x.least) && (x.most === undefined || v <= x.most) && (x.is === undefined || v === x.is);
