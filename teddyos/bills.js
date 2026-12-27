// What a bill, an invoice or a receipt says: how much, until when, and of which day it is, in English and Greek. Rules only: a sum counts when the words beside it say that it is the total. It runs in the frame that has no network, next to topic.js, and has no DOM.
import { plain } from './engine.js';

const SIGNS = '€|£|\\$|¥|₺', CODES = 'eur(?:os?)?|usd|dollars?|gbp|pounds?|chf|francs?|cad|aud|sek|nok|dkk|pln|jpy|try|bgn|ron|ευρω';
const NUM = "(?:\\d{1,3}(?:[.,'’ \\u00a0\\u202f]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)(?![\\d%]|[.,]\\d)";
const MONEY = new RegExp(`(?<![\\p{L}\\d.,])(?:(?:(us|ca|a)?(${SIGNS})|(${CODES}))[ \\u00a0]?(-?${NUM})|(-?${NUM})[ \\u00a0]?(?:(${SIGNS})|(${CODES})(?!\\p{L}))?)(?! ?%)`, 'gu');
const UNIT = { '€': '€', eur: '€', euro: '€', euros: '€', ευρω: '€', $: '$', usd: '$', dollar: '$', dollars: '$', '£': '£', gbp: '£', pound: '£', pounds: '£', '¥': '¥', jpy: '¥', '₺': '₺', try: '₺', franc: 'CHF', francs: 'CHF' }, unitOf = s => (s ? UNIT[s] || s.toUpperCase() : '');

/** "1.234,56", "1,234.56" and "1 234,56" are one number. A point or a comma with three digits after it parts the thousands. */
export function amount(s) {
  const t = s.replace(/['’ \u00a0\u202f]/g, ''), dot = t.lastIndexOf('.'), comma = t.lastIndexOf(','), last = Math.max(dot, comma); if (last < 0) return +t;
  const many = t.replace(/[^.,]/g, ''), sign = t[last], tail = t.length - last - 1; if (tail === 3 && (dot < 0 || comma < 0) && !/^-?0[.,]/.test(t)) return +t.replace(/[.,]/g, '');
  return many.length > 1 && [...many].every(c => c === sign) ? +t.replace(/[.,]/g, '') : +`${t.slice(0, last).replace(/[.,]/g, '')}.${t.slice(last + 1)}`;
}
/** The sums of a line that is in small letters without accents: [{ value, unit, at, sure }]. `sure` when it has a sign of money or two digits after the point. */
export function sums(low) { const out = []; for (const m of low.matchAll(MONEY)) { const n = m[4] || m[5], unit = unitOf((m[1] === 'ca' ? 'cad' : m[1] === 'a' ? 'aud' : '') || m[2] || m[3] || m[6] || m[7]), value = amount(n); if (Number.isFinite(value)) out.push({ value, unit, at: m.index, end: m.index + m[0].length, sure: Boolean(unit) || /[.,]\d\d$/.test(n) }); } return out; }

/** Words that say what a sum is, the surest first. "Total" alone comes last, because parts of a bill have one too. */
const LABELS = [
  '(?:total |net |full )?(?:amount|balance|sum|payment|total) (?:now )?(?:due|payable|to pay|to be paid|owed|outstanding)|(?:total|amount|sum) (?:you )?(?:owe|to pay)|please pay|you pay|to pay|πληρωτεο(?: ποσο)?|(?:συνολικο )?ποσο (?:προσ )?πληρωμησ|συνολο (?:προσ )?πληρωμησ|πληρωτεα αξια|(?:συνολικη |τελικη )?οφειλη|συνολο οφειλησ|ποσο οφειλησ|zu zahlen(?:der betrag)?|(?:net|montant) a payer|montant du|(?:total|importe) a pagar|(?:totale|importo) da pagare',
  'grand total|invoice total|order total|bill total|total (?:amount|price|cost|charges?|paid|charged|payment|sum|for this (?:bill|invoice|order))|total,? ?\\(?(?:incl\\.?|including|inc\\.?|with)[^\\d]{0,18}|amount (?:paid|charged)|you paid|(?:γενικο|τελικο|συνολικο) (?:συνολο|ποσο)|συνολικη αξια|τελικη (?:αξια|τιμη)|πληρωθηκε|εξοφληθηκε|(?:new|statement) balance|gesamt(?:betrag|summe)|rechnungsbetrag|endbetrag|total ttc|montant total|importe total|(?:totale fattura|importo totale)|συνολο (?:με|μαζι με|συμπ\\S*|παραγγελιασ|τιμολογιου|αποδειξησ|λογαριασμου)[^\\d]{0,18}',
  'total|συνολο|συν\\.|summe|totale',
  '(?:annual |yearly |total )?premium|(?:ετησια |συνολικα )?ασφαλιστρα|(?:the )?(?:sum|amount) of|ποσο (?:των|υψουσ)',
  'amount|ποσο|betrag|montant|importe|importo',
].map(l => new RegExp(`(?<![\\p{L}-])(?:${l})(?!\\p{L})`, 'u'));
/** Totals of something else than what is paid. */
const PART = /sub-? ?total|minimum (?:payment|amount)|ελαχιστη καταβολη|zwischensumme|sous-? ?total|total ht(?!\p{L})|imponibile|υποσυνολο|μερικο συνολο|total (?:net|vat|tax(?:es)?|excl|excluding|before|without|items?|qty|quantity|hours|pages|weight|savings?|discounts?|points|units|usage|kwh)|(?:net|vat|tax|discount|previous|last|items?) total|καθαρη αξια|καθαρο ποσο|προ φ\.?π\.?α|χωρισ φ\.?π\.?α|συνολο (?:φ\.?π\.?α|ειδων|τεμαχιων|εκπτωσ|καθαρ|αξιων χωρισ|πριν|kwh|σελιδων|ωρων)|(?:previous|προηγουμεν\S*) (?:balance|amount|υπολοιπο|ανεξοφλητο|οφειλη)/u;

const MONTHS = ['jan|ιαν', 'feb|φεβ', 'mar(?!k)|μαρ', 'apr|απρ', 'may|μαι', 'jun|ιουν', 'jul|ιουλ', 'aug|αυγ', 'sep|σεπ', 'oct|οκτ', 'nov|νοε', 'dec|δεκ'], MONTH = `((?:${MONTHS.join('|')})\\p{L}*)\\.?`, Y = '((?:19|20)\\d\\d)';
const DAYS = new RegExp(`(?<![\\d.,/-])(?:${Y}[-/.](\\d{1,2})[-/.](\\d{1,2})|(\\d{1,2})[-/.](\\d{1,2})[-/.]((?:19|20)?\\d\\d)|(\\d{1,2})(?:st|nd|rd|th|η|ησ)?[ -]?(?:of )?${MONTH},?[ -]?(?:του )?${Y}|${MONTH} (\\d{1,2})(?:st|nd|rd|th)?,? ${Y})(?![\\d/-]|[.,]\\d)`, 'gu');
const pad = n => String(n).padStart(2, '0'), real = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return m >= 1 && m <= 12 && d >= 1 && t.getUTCMonth() === m - 1 ? `${y}-${pad(m)}-${pad(d)}` : ''; }, monthOf = w => MONTHS.findIndex(m => new RegExp(`^(?:${m})`, 'u').test(w)) + 1;
/** The days that a line names: [{ day, at, end, loose }]. `loose` is one such as 3/4/2025, which is a day in April or in March. `first` says that the month comes first there. */
export function days(low, first = false) {
  const out = []; for (const m of low.matchAll(DAYS)) {
    let day = '', loose = false; if (m[1]) day = real(+m[1], +m[2], +m[3]); else if (m[4]) { let d = +m[4], n = +m[5]; const y = m[6].length === 2 ? 2000 + +m[6] : +m[6]; loose = d <= 12 && n <= 12 && d !== n; if (n > 12 || (loose && first && m[0].includes('/'))) [d, n] = [n, d]; day = real(y, n, d); } else if (m[7]) day = real(+m[9], monthOf(m[8]), +m[7]); else day = real(+m[12], monthOf(m[10]), +m[11]);
    if (day) out.push({ day, at: m.index, end: m.index + m[0].length, loose });
  } return out;
}
const DUE = /(?<![\p{L}-])(?:(?:payment |invoice )?due(?: date| by| on| before)?|date due(?! date)|pay(?:able|ment)? (?:by|before|until|deadline|no later than)|(?:last|final) (?:day|date) (?:of|for|to) pay(?:ment)?|deadline|(?:ημ(?:ερομηνια|\/νια|\.)? )?(?:ληξησ?|ληξεωσ)(?: πληρωμησ| προθεσμιασ)?|(?:εξοφληση|πληρωμη|πληρωτεοσ?|πληρωστε|εξοφληστε) (?:εωσ|μεχρι|ωσ)(?: και)?(?: τισ| την)?|προθεσμια(?: πληρωμησ| εξοφλησησ)?|καταληκτικη ημερομηνια(?: πληρωμησ| εξοφλησησ)?|ληγει|(?:zahlbar|fallig)(?: bis| am)?|(?:date d'|date d’)?echeance|vencimiento|scadenza)(?!\p{L})/u;
const ENDS = /(?<![\p{L}-])(?:(?:date of )?expir(?:y|ation|es|ing)(?: date| on)?|exp\.?(?: date)?|valid (?:until|through|thru|to|till)|(?:cover|policy|contract|lease|warranty|guarantee|subscription|membership) (?:ends?|end date|until)(?: on)?|end date|renewal(?: date)?|renews on|ισχυει (?:εωσ|μεχρι|ωσ)|ισχυσ? (?:εωσ|μεχρι)|ληξη (?:ισχυοσ|συμβασησ|συμβολαιου|ασφαλισησ|ασφαλειασ|εγγυησησ)|(?:ημ(?:ερομηνια|\/νια|\.)? )?ληξησ ισχυοσ)(?!\p{L})/u;
const ISSUED = /(?<![\p{L}-])(?:(?:invoice|issue|bill|billing|receipt|order|purchase|statement|payment|transaction) date|date (?:of issue|issued|paid|of purchase)|issued(?: on)?|paid on|(?:ημ(?:ερομηνια|\/νια|\.)? )(?:εκδοσησ|παραστατικου|πληρωμησ|αγορασ|τιμολογιου)|εκδοθηκε|rechnungsdatum|datum|date de (?:la )?facture|fecha(?: de (?:emision|factura))?|data (?:fattura|emissione)|(?<!(?:due|end|expiry|expiration|renewal) )date(?! due(?! date))|ημερομηνια(?! (?:ληξ|πληρ)))(?!\p{L})/u;
const PAPER = /(?<!\p{L})(?:invoices?|receipts?|bills?|billing|amount due|total due|payment|order (?:number|total|confirmation)|vat|booking|reservation|e-?tickets?|fare|premium|κρατησ\p{L}*|εισιτηρι\p{L}*|ασφαλιστρα|cash|visa|mastercard|καρτα|μετρητα|rechnung|quittung|facture|factura|recibo|fattura|ricevuta|scontrino|τιμολογι\p{L}*|αποδειξ\p{L}*|λογαριασμ\p{L}*|πληρωμ\p{L}*|πληρωτε\p{L}*|φ\.?π\.?α)(?!\p{L})/u;

const HEADS = new RegExp(`${DUE.source}|${ENDS.source}|${ISSUED.source}`, 'gu');
/** The first thing after a label: on its line, or alone on one of the two lines under it, as in a table that was taken apart. */
function beside(rows, i, end, find, alone) { const here = find(rows[i]).filter(x => x.at >= end); if (here.length) return [here, i]; for (let j = i + 1; j < Math.min(i + 3, rows.length); j++) { if (!rows[j].trim()) continue; const l = find(rows[j]); return l.length && alone(rows[j], l) ? [l, j] : null; } return null; }
/** The sums that stand together after a label, with no word between them: "Total 100.00 24.00 124.00", but not the VAT of "Total 124.00 with VAT 24.00". */
const together = (row, l) => { let n = 1; while (n < l.length && !/\p{L}/u.test(row.slice(l[n - 1].end, l[n].at))) n++; return l.slice(0, n); };
/** The text of a PDF may have a whole bill on one line. Every name of a sum begins a line of its own here: [{ row, own, line }]. */
const COLUMNS = /^[^\d]*\p{L}+\s[^\d]*\p{L}\s+(total|συνολο)\s*$/u, NAMES = new RegExp(`${PART.source}|${LABELS.map(l => l.source).join('|')}`, 'gu'), apart = (rows, own) => rows.flatMap((row, i) => { const wide = COLUMNS.exec(row), at = [0]; if (wide) at.push(wide.index + wide[0].length - wide[1].length); else for (const m of row.matchAll(NAMES)) if (m.index) at.push(m.index); return at.map((a, k) => ({ row: row.slice(a, at[k + 1]), own: own[i].slice(a, at[k + 1]), line: i + 1 })); });
const lonely = (row, l) => row.replace(/[\s:|.=-]/g, '').length <= l.reduce((n, x) => n + row.slice(x.at, x.end).replace(/\s/g, '').length, 0) + 1;

/**
 * { sum: { value, unit, line, said } | null, due: { day, line, ends } | null, day: 'YYYY-MM-DD' or '', paper, paid }, with lines from 1. `first`: 3/4/2025 is in March, unless another day of the text shows the other order.
 * `ends` is true for the last day of a policy, a card or a guarantee, and false for the day until which something is paid. `paper` says that the words of a bill are in it.
 */
export function bill(text, first = false) {
  const own = String(text).slice(0, 60000).split('\n').slice(0, 2000).map(l => l.slice(0, 400)), rows = own.map(l => plain(l)), low = rows.join('\n'), out = { sum: null, due: null, day: '', paper: PAPER.test(low), paid: /(?<!\p{L})(?:paid(?: in full| on|$)|εξοφλημεν\p{L}*|εξοφληθηκε|πληρωθηκε)(?!\p{L})/mu.test(low) && !/(?<!\p{L})(?:to be paid|not paid|unpaid|if paid)/.test(low) || /(?:amount|balance|total) due[^\d\n]{0,6}0[.,]00(?!\d)/.test(low) };
  // Every sum of a text is in one money, as a rule. One without a sign takes the sign of the others.
  const tally = new Map(); for (const r of rows) for (const x of sums(r)) if (x.unit) tally.set(x.unit, (tally.get(x.unit) || 0) + 1); const usual = [...tally].sort((a, b) => b[1] - a[1])[0]?.[0] || /[€£$]/.exec(low)?.[0] || '';
  const parts = apart(rows, own), lines = parts.map(p => p.row);
  for (const label of LABELS) {
    const found = []; for (let i = 0; i < parts.length; i++) { const { row, own: said } = parts[i], m = label.exec(row); if (!m || PART.test(row)) continue; const end = m.index + m[0].length, got = beside(lines, i, end, r => sums(r).filter(x => x.sure && x.value > 0 && !days(r).some(d => x.at >= d.at && x.at < d.end)), (r, l) => lonely(r, l) && (l.length === 1 || !/\p{L}/u.test(row.slice(end)))); if (got) found.push({ ...together(lines[got[1]], got[0]).at(-1), line: parts[got[1]].line, said: said.slice(m.index, end).replace(/[\s:(]+$/, '') }); }
    // A bill says its total more than once. Of plain totals the largest has the others in it.
    if (found.length) { const best = label === LABELS[2] ? found.reduce((a, b) => (b.value > a.value ? b : a)) : found[0]; out.sum = { value: best.value, unit: best.unit || usual, line: best.line, said: best.said }; break; }
  }
  const all = rows.flatMap(r => days(r, first)), written = low.matchAll(/(?<![\d.,/-])(\d{1,2})[-/.](\d{1,2})[-/.](?:20)?\d\d(?!\d)/g); // Where bills are in euros, pounds or Greek the day comes first.
  let order = first && !/[α-ω]{3}/.test(low) && ['', '$'].includes(usual); for (const m of written) { if (+m[1] > 12) { order = false; break; } if (+m[2] > 12) { order = true; break; } }
  const read = r => days(r, order), near = re => {
    const every = new RegExp(re.source, 'gu'); for (let i = 0; i < rows.length; i++) for (const m of rows[i].matchAll(every)) {
      const end = m.index + m[0].length, here = read(rows[i]).find(d => d.at >= end); if (here) { if (here.at - end <= 40) return { day: here.day, line: i + 1 }; continue; }
      // "Date   Due date" with the days in the same order on the line under it.
      const j = rows.findIndex((r, k) => k > i && k < i + 3 && r.trim()), under = j > 0 ? read(rows[j]) : [], heads = [...rows[i].matchAll(HEADS)].map(x => x.index), k = heads.findLastIndex(x => x <= m.index); if (under.length > 1 && under.length === heads.length && k >= 0) return { day: under[k].day, line: j + 1 };
      const got = beside(rows, i, end, read, lonely); if (got) return { day: got[0][0].day, line: got[1] + 1 };
    } return null;
  };
  const due = near(DUE), ends = near(ENDS); out.due = due ? { ...due, ends: false } : ends && { ...ends, ends: true }; if (all.length) { const issued = near(ISSUED)?.day || '', other = issued !== out.due?.day && issued; out.day = other || rows.flatMap(read).find(x => x.day !== out.due?.day)?.day || issued; } return out;
}
