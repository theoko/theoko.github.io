// What a report does not write down and two or three of its lines give: debt to equity, working capital, a cost as a share of the sales, an amount for each share. No DOM and no network.
// Every answer says from which lines it was worked out. Where one of them is missing there is no number.
import { each, whole as byMark } from './tags.js';

const SHARES = ['EntityCommonStockSharesOutstanding'];
/**
 * { id, name: [English, Greek], en, el, of: the lines that it takes, how: what to do with their numbers, look }. It gives money, unless it has
 * pct: a percentage, times: a plain number (or 'x' for "7.3 times"), days: days. long: only the longest time in the report, first: only the shortest. note(v, say): a sentence on what the number means.
 */
export const RATIOS = [
  { id: 'toebitda', name: ['Debt to EBITDA', 'Δάνεια προς EBITDA'], en: /\bdebt ?(?:to|\/|-to-|over) ?ebitda|leverage ratio|times ebitda/, el: /(?:χρεοσ|δανει[α-ω]*) (?:προσ|\/) (?:το )?ebitda/, of: ['debt', 'ebitda'], how: (a, b) => (b > 0 ? a / b : NaN), times: true, year: true, look: ['ebitda'] },
  { id: 'ebitdam', name: ['EBITDA margin', 'Περιθώριο EBITDA'], en: /ebitda margin/, el: /περιθωρι[α-ω]* (?:του )?ebitda/, of: ['ebitda', 'revenue'], how: (a, b) => (a / b) * 100, pct: true, look: ['ebitda'] },
  { id: 'toequity', name: ['Debt to equity', 'Δάνεια προς ίδια κεφάλαια'], en: /\bdebt[- ]?(?:to|\/|over|vs\.?|versus|compared (?:to|with))[- ]?(?:its |the )?equity|\bd\/e\b|\bgearing\b/, el: /(?:χρεοσ|χρε[α-ω]+|δανει[α-ω]*|ξεν[α-ω]* κεφαλαι[α-ω]*) (?:προσ|\/|σε σχεση με) (?:τα )?(?:ιδι[α-ω]* κεφαλαι|καθαρη θεση)|μοχλευσ/, of: ['debt', 'equity'], how: (a, b) => (b > 0 ? a / b : NaN), times: true, look: ['debt to equity', 'debt'],
    note: v => [`For each dollar of its shareholders it has ${v} in loans. Some count all that a company owes, which gives a larger number.`, `Για κάθε δολάριο των μετόχων της έχει ${v} σε δάνεια. Μερικοί μετράνε όλες τις υποχρεώσεις, και τότε ο αριθμός είναι μεγαλύτερος.`] },
  { id: 'roe', name: ['Return on equity', 'Απόδοση ιδίων κεφαλαίων'], en: /\breturns? on (?:its |the |shareholders'? |stockholders'? |common )*equity|\broe\b/, el: /αποδο(?:τικοτητα|ση) (?:των |στα )?ιδι|\broe\b/, of: ['netinc', 'equity'], how: (a, b) => (b > 0 ? (a / b) * 100 : NaN), pct: true, long: true, look: ['return on equity'] },
  { id: 'roa', name: ['Return on assets', 'Απόδοση ενεργητικού'], en: /\breturns? on (?:its |the |total |average )*assets|\broa\b/, el: /αποδο(?:τικοτητα|ση) (?:του )?ενεργητικ|\broa\b/, of: ['netinc', 'assets'], how: (a, b) => (a / b) * 100, pct: true, long: true, look: ['return on assets'] },
  { id: 'working', name: ['Working capital', 'Κεφάλαιο κίνησης'], en: /working capital/, el: /κεφαλαι[α-ω]* κινησησ/, of: ['curassets', 'curdebts'], how: (a, b) => a - b, look: ['working capital'],
    note: () => ['What should turn into cash within a year, less what is due by then.', 'Όσα θα γίνουν μετρητά μέσα σε έναν χρόνο, χωρίς όσα πρέπει να πληρώσει ως τότε.'] },
  { id: 'quick', name: ['Quick ratio', 'Άμεση ρευστότητα'], en: /quick ratio|acid[- ]test/, el: /(?:αμεσ|ειδικ)[α-ω]* ρευστοτητα/, of: ['curassets', 'stock', 'curdebts'], how: (a, b, c) => (a - b) / c, times: true, look: ['liquidity'], note: () => ['Like the current ratio, without the goods that it has not sold yet.', 'Όπως η γενική ρευστότητα, χωρίς όσα εμπορεύματα δεν έχει πουλήσει ακόμα.'] },
  { id: 'netdebt', name: ['Net debt', 'Καθαρός δανεισμός'], en: /\bnet debts?\b|\bnet cash(?! (?:provided|used|from|flow|generated|paid|received|increase|decrease|and))\b|more (?:cash|money) than (?:its |their )?(?:debts?|loans|(?:it|they) owes?)|more (?:debts?|loans) than (?:cash|money)|\bdebts? (?:minus|less|after|net of) (?:its |the )?cash/, el: /καθαρ(?:οσ|α|ο|η) (?:δανεισμ|χρε|δανει)|περισσοτερα (?:μετρητα|λεφτα|χρηματα) απο (?:χρε|δαν|οσα χρωσ)|περισσοτερ[α-ω]+ (?:χρε|δαν)[α-ω]+ απο (?:μετρητα|λεφτα|χρηματα)/, of: ['debt', 'cash'], how: (a, b) => a - b, look: ['net debt', 'net cash'],
    note: (s, v) => (v < 0 ? ['Less than nothing means that it has more cash than loans.', 'Κάτω από το μηδέν σημαίνει ότι έχει περισσότερα μετρητά από δάνεια.'] : ['Its loans less its cash and what it can sell at once.', 'Τα δάνειά της χωρίς τα μετρητά της και όσα πουλιούνται αμέσως.']) },
  { id: 'coverage', name: ['Interest coverage', 'Κάλυψη τόκων'], en: /\binterest (?:coverage|cover)\b|\btimes interest\b|\b(?:can|able to|enough to) .*(?:cover|pay|afford) (?:its |their |the )?interest/, el: /καλυψη (?:των )?τοκων|(?:καλυπτει|φτανουν|βγαινουν|μπορει να πληρωσει) .*τοκ/, of: ['opinc', 'interest'], how: (a, b) => (b > 0 ? a / b : NaN), times: 'x', look: ['interest expense'],
    note: (s, v) => (v < 0 ? ['It made an operating loss, so nothing is left for the interest.', 'Είχε λειτουργική ζημιά, άρα δεν μένει τίποτα για τους τόκους.'] : ['Its operating income against the interest that it pays.', 'Τα λειτουργικά κέρδη της σε σχέση με τους τόκους που πληρώνει.']) },
  { id: 'daysstock', name: ['Days that its goods stay in stock', 'Ημέρες που μένουν τα εμπορεύματα στην αποθήκη'], en: /\bdays (?:of |in |sales (?:of|in) )?inventor(?:y|ies)|\binventor(?:y|ies) (?:days|turn\w*)|\bhow (?:long|many days) .*\b(?:inventor(?:y|ies)|goods|products) .*\b(?:last|sit|stay|take)|\bhow (?:fast|quickly) .*\b(?:inventor(?:y|ies)|goods|products)\b|\bdio\b/, el: /(?:ημερεσ|μερεσ|ποσο καιρο|ποσο γρηγορα) .*(?:αποθεμα|αποθηκ|στοκ|εμπορευμ)|κυκλοφοριακ[α-ω]* ταχυτητα [α-ω ]*αποθεμ/, of: ['stock', 'cogs'], how: (a, b, d) => (b > 0 ? (a / b) * d : NaN), days: true, first: true, look: ['inventory', 'inventories'],
    note: () => ['What it had at the end, against what its sales cost in that time.', 'Όσα είχε στο τέλος, σε σχέση με το κόστος όσων πούλησε σε αυτό το διάστημα.'] },
  { id: 'dayscust', name: ['Days until its customers pay', 'Ημέρες μέχρι να πληρώσουν οι πελάτες'], en: /\bdays (?:of )?(?:sales outstanding|receivables?)\b|\bdso\b|\breceivables? days\b|\bhow (?:long|fast|quickly|many days) .*\bcustomers? .*\bpay|\bcustomers? (?:pay(?:ing)?) (?:on time|late|fast|slowly|quickly|their bills|them)\b/, el: /(?:μερεσ|ποσο καιρο|σε ποσο|ποσο γρηγορα|ποτε) .*πληρωνουν [α-ω ]*πελατ|πελατεσ [α-ω ]*πληρωνουν|πληρωνουν (?:[α-ω]+ )?(?:οι )?πελατεσ/, of: ['receivables', 'revenue'], how: (a, b, d) => (b > 0 ? (a / b) * d : NaN), days: true, first: true, shop: true, look: ['accounts receivable', 'receivables'],
    note: () => ['An average: what they owed at the end, against the sales of that time. It does not say who pays late.', 'Μέσος όρος: όσα χρωστούσαν στο τέλος, σε σχέση με τις πωλήσεις του διαστήματος. Δεν λέει ποιος αργεί.'] },
  { id: 'payshare', name: ['Part of its profit that it pays as dividends', 'Μέρος του κέρδους που δίνει σε μερίσματα'], en: /(?:\bdividends? )?\bpay-?out ratio(?: of (?:the |its )?dividends?)?|\b(?:share|part|percent(?:age)?|%|how much) of (?:its |their |the )?(?:profits?|earnings|net income) .*\b(?:dividends?|(?:share|stock)holders)|\bdividends? as .*\b(?:profits?|earnings|net income)|\bafford .*\bdividends?|\bdividends? (?:safe|covered|sustainable|cover(?:age)?|secure)\b/, el: /(?:μεροσ|ποσοστο|ποσο) (?:των |του |απο τα )?κερδ[α-ω]* .*(?:μερισμ|μετοχουσ)|(?:καλυπτ|αντεχει|σιγουρο|ασφαλεσ)[α-ω]* .*μερισμα|μερισμα [α-ω ]*(?:καλυπτ|σιγουρο|ασφαλεσ)/, of: ['dividend', 'netinc'], how: (a, b) => (b > 0 ? (a / b) * 100 : NaN), pct: true, long: true, look: ['dividends'] },
];
const SALES = /(?:\bas )?\b(?:a |an |the |what |which )*(?:share|percent(?:age)?|part|fraction|portion|proportion) of (?:(?:its|their|the|total|net|all) )*(?:sales|revenues?)\b|% of (?:(?:its|their|the|total|net) )*(?:sales|revenues?)\b|\b(?:relative|compared) to (?:its |their )?(?:sales|revenues?)\b|\bhow much of (?:(?:its|their|the|total|net|each|every) )*(?:sales|revenues?) (?:goes|go|went|is spent|do they spend|does it spend) (?:to|on|into|for)\b|(?:\bto|\/) ?(?:sales|revenues?) ratio\b/;
const COSTS = /\b(?:share|percent(?:age)?|part|fraction|portion|proportion|%) of (?:(?:its|their|the|total|all|operating) )*(?:costs|expenses|spending)\b|\bhow much of (?:(?:its|their|the|total|all|operating) )*(?:costs|expenses|spending) (?:goes|go|went|is spent|do they spend|does it spend) (?:to|on|into|for)\b/, COSTS_GREEK = /(?:ωσ |σαν )?(?:τι |ποιο |το )?(?:ποσοστο|μεροσ|μεριδιο|κομματι|τοισ εκατο|%) (?:επι )?(?:των |απο τα )?(?:συνολικων |λειτουργικων )?(?:εξοδ[α-ω]*|δαπαν[α-ω]*)(?: (?:τησ|του))?(?: (?:πα(?:ει|νε)|πηγ(?:ε|αν)) (?:σε|στ[α-ω]*|για))?/;
const SALES_GREEK = /(?:ωσ |σαν )?(?:τι |ποιο |το )?(?:ποσοστο|μεροσ|μεριδιο|κομματι|τοισ εκατο|%) (?:επι )?(?:των |απο τισ |απο τα |στισ )?(?:συνολικων )?(?:πωλησ[α-ω]*|εσοδ[α-ω]*)(?: (?:τησ|του))?(?: (?:πα(?:ει|νε)|πηγ(?:ε|αν)|ξοδευ[α-ω]*|δινει) (?:σε|στ[α-ω]*|για))?/;
const EACH = /\b(?:per|for (?:each|every|one)) share\b|\ba share\b(?! of)/, EACH_GREEK = /ανα μετοχη|(?:για |σε )?(?:καθε|μια) μετοχη/;
/** What makes no sense for each share or as a part of the sales, or has a line of its own. */
const NOT_EACH = new Set(['eps', 'netinc', 'dividend', 'divper', 'newshares', 'buyback', 'shares', 'price', 'staff', 'taxrate', 'opm', 'netm', 'grossm', 'ratio', 'due', 'loanrate', 'float', 'comps', 'runway', 'leftbuy', 'room', 'rent', 'adverts', 'payout', 'interest', 'tax', 'sbc']);
const IS_FLOW = l => ['income', 'cash'].includes(l.in) || ['fcf', 'ebitda'].includes(l.id), made = new Map();
const join = (...l) => new RegExp(l.filter(Boolean).map(r => `(?:${r.source})`).join('|'));
/** "Research as a share of sales", "as a share of its costs" and "cash per share", for a line that the question names: a line of its own, "rd/sales", "rd/costs" or "cash/share". Null for anything else. */
export function against(s, lines) {
  for (const [kind, en, el] of [['costs', COSTS, COSTS_GREEK], ['sales', SALES, SALES_GREEK], ['share', EACH, EACH_GREEK]]) {
    if (!en.test(s) && !el.test(s)) continue; const rest = s.replace(new RegExp(en.source, 'g'), ' ').replace(new RegExp(el.source, 'g'), ' ').replace(/ +/g, ' ').trim(), base = lines.find(l => (/[α-ω]/.test(s) && l.el.test(rest)) || l.en.test(rest));
    if (!base || !(kind === 'costs' ? base.size && IS_FLOW(base) : kind === 'sales' ? base.id !== 'revenue' && IS_FLOW(base) : !NOT_EACH.has(base.id) && (base.in || base.of || IS_FLOW(base)) && !base.pct && !base.times && !base.days)) continue; const id = `${base.id}/${kind}`; if (!made.has(id)) made.set(id, { id, base: base.id, name: kind === 'costs' ? [`${base.name[0]} as a share of its operating expenses`, `${base.name[1]}, ως ποσοστό των λειτουργικών εξόδων`] : kind === 'sales' ? [`${base.name[0]} as a share of sales`, `${base.name[1]}, ως ποσοστό των πωλήσεων`] : [`${base.name[0]} for each share`, `${base.name[1]} για κάθε μετοχή`], en: join(base.en, en), el: join(base.el, el), look: base.look, per: kind === 'share', gain: Boolean(base.gain), of: [base.id, ...(kind === 'sales' ? ['revenue'] : kind === 'costs' ? ['allcosts'] : [])] });
    return made.get(id);
  } return null;
}
/** The line of against() with this id, or undefined. */
export const derived = id => made.get(id);

const near = (a, b) => (a.end != null && b.end != null ? Math.abs(a.end - b.end) < 4 * 864e5 : a.year === b.year && (a.months === 12 || b.months === 12));
/** The shares that there are: of the first page, all kinds together, or null. */
function outstanding(doc) { const one = byMark(doc.tags, SHARES, { late: true }), l = one ? [one.facts[0]] : each(doc.tags, SHARES).map(x => x.fact); return l.length ? { n: l.reduce((a, f) => a + f.v, 0), end: l[0].end } : null; }

/**
 * The number of a ratio as a line like those of take() in ask.js: { l, label, unit, head, spans, from }, or null. more: a line that belongs beside it, `outOf` the shares that it was divided by.
 * env has take, scale and same of ask.js.
 */
export function workOut(l, doc, { take, scale, same, cost }) {
  const of = id => (id === 'cogs' ? cost(doc) : take(id, doc)), one = (x, col) => { if (!col) return null; const all = x.spans.flatMap(y => [y.now, y.was]).filter(Boolean), y = all.find(c => same(c.col, col)) || (!x.spans[0].months && col.months ? all.find(c => near(c.col, col)) : null); return y ? y.v * scale(x.unit) : null; };
  // What a bank is owed are loans, and nobody pays those like a bill.
  if (l.shop && byMark(doc.tags, ['Deposits'])) return null;
  const [kind] = l.id.split('/').slice(1), parts = l.of.map(of); if (parts.some(x => !x?.spans.length)) return null;
  // A table that does not say what it is in cannot stand beside one that does.
  const money = parts.filter(x => !x.l.count); if (money.some(x => !x.unit) && money.some(x => x.unit)) return null;
  const extra = l.id === 'netdebt' && parts[1].beside?.spans.length ? parts[1].beside : null; let share = null, now = null;
  if (kind === 'share') {
    const mean = take('shares', doc), base = parts[0]; if (!base.spans[0].months) now = outstanding(doc);
    if (!now) { if (!mean?.spans.length || !base.unit) return null; const k = mean.mark ? 1 : thousands(mean, doc, take, scale); if (!k) return null; share = c => { const v = one({ ...mean, unit: '' }, c) ?? (c.months ? null : mean.spans[0].now.v); return v && v * k; }; }
  }
  const flow = parts.find(x => x.spans[0].months) || parts[0]; let spans = flow.spans.map(s => {
    const put = c => { if (!c) return null; const v = parts.map(x => one(x, c.col)); if (v.includes(null)) return null; if (extra) { const e = one(extra, c.col); if (e == null) return null; v[1] += e; } const n = kind === 'share' ? v[0] / (now ? now.n : share(c.col)) : kind ? (v[1] > 0 ? (v[0] / v[1]) * 100 : NaN) : l.how(...v, (s.months * 365) / 12); return Number.isFinite(n) ? { v: n, pct: Boolean(l.pct || kind === 'sales' || kind === 'costs'), s: '', col: c.col } : null; };
    return { months: s.months, now: put(s.now), was: now || (share && !s.months) ? null : put(s.was) };
  }).filter(s => s.now); if (l.year) spans = spans.filter(s => s.months === 12); if (l.long) spans = spans.slice(-1); if (l.first) spans = spans.slice(0, 1); if (!spans.length) return null;
  return { l, label: '', unit: 'ones', head: flow.head, spans, from: [...parts, ...(extra ? [extra] : []), ...(share ? [take('shares', doc)] : [])], outOf: now };
}
/** What the number of shares in a table is in, told by the net income and the earnings per share: 1, 1,000 or 1,000,000, or 0. */
function thousands(mean, doc, take, scale) { const a = take('netinc', doc), b = take('eps', doc), v = mean.spans[0]?.now.v, p = a?.spans.find(s => s.months === mean.spans[0].months), e = b?.spans.find(s => s.months === mean.spans[0].months); if (!p || !e || !v || !e.now.v || !a.unit) return 0; const n = Math.abs((p.now.v * scale(a.unit)) / e.now.v); return [1, 1e3, 1e6].find(k => v * k > n * 0.6 && v * k < n * 1.7) || 0; }
/** Which of the lines that a ratio takes the report does not have. */
export const missing = (l, doc, { take, cost }) => l.of.filter(id => !(id === 'cogs' ? cost(doc) : take(id, doc))?.spans.length);
