// What a quote asks for in all: the total among its amounts, whether tax is in it, what it comes to with the tax on top, and whether its parts add up. No DOM.
import { fold } from './facts.js';

/** A number as people write it: "1.234,50", "1,234.50", "1 234". A point or comma with three digits behind it parts thousands. */
export function amount(text) { const m = /\d[\d.,\u00a0\u202f ]*\d|\d/.exec(text); if (!m) return NaN; const s = m[0].replace(/[\u00a0\u202f ]/g, ''), at = Math.max(s.lastIndexOf('.'), s.lastIndexOf(',')); if (at < 0) return +s; const tail = s.length - at - 1, mixed = s.includes('.') && s.includes(','), many = s.split(s[at]).length > 2; return tail === 3 && !mixed || (many && !mixed) ? +s.replace(/[.,]/g, '') : +`${s.slice(0, at).replace(/[.,]/g, '')}.${s.slice(at + 1)}`; }
const COINS = [['€', /€|eur|ευρω/], ['C$', /c\$|cad/], ['A$', /a\$|aud/], ['$', /\$|dollar|usd/], ['£', /£|pound|gbp|sterling/]];
/** The sign of the money that a value is in, or its word when it has no sign here. */
export const coin = value => { const t = fold(value); return COINS.find(([, r]) => r.test(t))?.[0] || t.replace(/[\d.,\s]+/g, ''); };

const VAT = '(?:vat|v\\.a\\.t\\.?|(?:sales |value added )?tax(?:es)?|φ\\.? ?π\\.? ?α(?:\\.|(?!\\p{L}))|φορο[συ])', RATE = '(?:\\(?\\d+(?:[.,]\\d+)? ?% ?\\)? ?)?', re = s => new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})`, 'u');
/** Tax comes on top, tax is in it, and a row that is the tax itself. */
const ON = re(`(?:without|excluding|excl\\.?|exclusive of|ex|before|net of|(?:do(?:es)? )?not (?:including|include)|plus|χωρισ|προ|συν|πλεον|εκτοσ|δεν (?:συμ)?περιλαμβαν\\p{L}+|μη (?:συμ)?περιλαμβανομενου)(?: the| του| τον| το| ο)? ${RATE}${VAT}|${VAT} ?${RATE}(?:is |are |ειναι )?(?:not in|extra|on top|excl|added|will be added|δεν (?:συμ)?περιλαμβ|επιπλεον|εκτοσ|χωριστα)|καθαρη αξια|καθαρο ποσο`), PLUS = new RegExp(`\\+ ?${RATE}${VAT}`, 'u');
const IN = re(`(?:including|incl\\.?|includes?|inclusive of|with|με|μαζι με|και ο|(?<!δεν |μη )(?:συμ)?περιλαμβαν\\p{L}+)(?: the| all| του| τον| το| ο)? ${RATE}${VAT}|${VAT} ?${RATE}(?:is |are |ειναι )?(?:incl|in the price|μεσα|(?:συμ)?περιλαμβ)`), ROW = new RegExp(`^[^\\p{L}]*(?:\\+|plus |συν )?${VAT}[^\\p{L}]*$`, 'u');
/** A sentence without its words on tax: "4,200 plus VAT" leaves nothing out but the tax. */
export const untaxed = t => t.replace(ON, ' ').replace(IN, ' ').replace(PLUS, ' ');
const TOTAL = re('(?:grand |overall )?total|in total|all in(?!cl)|altogether|amount (?:due|payable)|final (?:price|amount)|συνολ\\p{L}*|τελικ\\p{L} (?:τιμη|ποσο|αξια|κοστοσ)|πληρωτεο|γενικο συνολο'), SUB = re('sub-? ?total|υποσυνολο|μερικο συνολο'), COST = re('prices?|costs?|ask for|charges?|quote|offer|fee|for the sum of|amounts? to|κοστ\\p{L}+|τιμη|τιμημα|αμοιβη|αξια|στοιχιζ\\p{L}+|ζηταμε|χρεωνουμε|ανερχεται');
/** Amounts that are not what the whole costs: an advance, an extra, a fee for being late, what an insurance pays. */
const ASIDE = re('in advance|advance|deposit|down ?payment|up ?front|on (?:acceptance|order|signing|completion)|balance|remaining|the rest|instal?lments?|extra|additional\\p{L}*|optional\\p{L}*|surcharge|supplement|insur\\p{L}*|covered up to|liab\\p{L}*|cancel\\p{L}*|late|penalty|fine|discount|voucher|refund\\p{L}*|save|προκαταβολη|εναντι|υπολοιπο|εξοφληση|δοσ(?:η|εισ)|επιπλεον|εξτρα|προαιρετικ\\p{L}*|προσθετ\\p{L}*|επιβαρυνση|ασφαλι\\p{L}*|ευθυνη|ακυρω\\p{L}*|καθυστερ\\p{L}*|προστιμο|ρητρα|εκπτωση|επιστρ\\p{L}+');
const PER = /^\s*(?:\/|(?:per|an?|each|every|ανα|την|τον|το|τη|η|καθε)(?![\p{L}])) ?(?:(hours?|hr|ωρα)|(days?|η?μερα|ημερησιωσ)|(m2|m²|sq\S* ?\p{L}*|square \p{L}+|τ\.? ?μ|τετραγωνικο)|(persons?|people|head|guests?|ατομο|αναφορα)|(nights?|βραδια|νυχτα)|(months?|μηνα)|(years?|annum|χρονο|ετοσ))(?!\p{L})/u, UNITS = ['hour', 'day', 'area', 'person', 'night', 'month', 'year'];

/** What stands between the two ends of "from 1,500 to 1,800". */
const TILL = /^\s*(?:and|to|or|up to|-|–|—|εωσ|μεχρι|ωσ|η|και)\s*$/, FROM = /(?:between|from|μεταξυ|απο)\s*$/, EACH = /unit|μοναδασ/;
/** One amount of a sentence with what the words around it say of it. */
const RANGE = /\d\D*(?:-|–|—|(?<!\p{L})(?:to|and|or|εωσ|ωσ|η|και)(?!\p{L}))\D*\d/u;
const cand = (l, i, f, before, after) => { const near = after.split(/[,;(·|]|\. /)[0], last = before.split(/[;·|]|, (?=\D)/).pop(), unit = PER.exec(after); return { l, i, value: f.value, n: amount(f.value), range: RANGE.test(fold(f.value)), unit: coin(f.value), per: unit ? UNITS[unit.slice(1).findIndex(Boolean)] : '', aside: ASIDE.test(last) || ASIDE.test(near), total: TOTAL.test(before) || TOTAL.test(near), sub: SUB.test(before), row: ROW.test(before), tax: ON.test(`${before} . ${after}`) || PLUS.test(after) ? 'on' : IN.test(`${before} . ${after}`) ? 'in' : '', cost: COST.test(before) || COST.test(near) }; };
const round = n => Math.round(n * 100) / 100, close = (a, b) => Math.abs(a - b) <= 0.5;
/**
 * The price among the sentences of a paper, which are { t (folded), figures, head, … } in their order: { n, unit, per, tax: 'in' | 'on' | '', rate, gross, worked, from: sentences, adds } or null.
 * `gross` is the price with tax, 0 when it cannot be told; `worked` says that it was worked out here. `rows` are the sentences with one amount each right above the total, and `adds` is { sum, said, unit, from } when they come to something else.
 * Of several prices without a total none is taken for the whole: then `n` is 0 and `from` has them all.
 */
export function priceOf(all) {
  const c = []; let rate = 0, said = null; all.forEach((l, i) => {
    const m = l.figures.filter(f => f.kind === 'money' && /\d/.test(f.value)), head = fold(l.head || ''), t = l.t; const r = new RegExp(`${VAT}[^\\p{L}\\d]{0,4}(\\d+(?:[.,]\\d+)?) ?%|(\\d+(?:[.,]\\d+)?) ?% ?\\)?(?: of)? ?${VAT}`, 'u').exec(t); if (r) rate ||= amount(r[1] || r[2]);
    if (!said && (!m.length || PER.test(t.slice(m[0].at + m[0].value.length)))) { const tax = ON.test(t) ? 'on' : IN.test(t) ? 'in' : ''; if (tax) said = { tax, l }; }
    m.forEach((f, k) => { const from = k ? m[k - 1].at + m[k - 1].value.length : 0, to = m[k + 1]?.at ?? t.length, x = cand(l, i, f, t.slice(from, f.at), t.slice(f.at + f.value.length, to)); if (x.n) { const till = TILL.exec(k ? t.slice(from, f.at) : '')?.[0].trim(), first = c.at(-1); if (till && first && first.l === l && (/^(?:to|up to|-|–|—|εωσ|μεχρι|ωσ)$/.test(till) || FROM.test(t.slice(0, m[k - 1].at)))) { first.range = true; return; } c.push(COST.test(head) && !x.aside ? { ...x, cost: true } : x); } });
  });
  const open = c.filter(x => !x.aside && !x.row), totals = open.filter(x => x.total && !x.sub && !x.per), net = totals.filter(x => x.tax === 'on').pop(), over = totals.filter(x => x.tax !== 'on'), gross = over.filter(x => x.tax === 'in').pop() || (net || c.some(x => x.row) ? over.filter(x => !net || x.n > net.n).pop() : null), distinct = l => [...new Map(l.map(x => [`${x.n} ${x.unit} ${x.per}`, x])).values()];
  let best = gross || net || over.pop(), from = best ? [best.l] : []; const taxed = gross && c.filter(x => x.row).pop();
  if (!best) { const cost = open.filter(x => x.cost && !(x.per && EACH.test(x.l.t))), l = distinct(cost.some(x => x.per) && cost.some(x => !x.per) ? cost : cost.filter(x => !x.per)), one = l.length ? l : distinct(open.filter(x => !x.per)), each = one.length ? one : distinct(open); if (!each.length) return null; if (each.length > 1 || each[0].range) return { n: 0, unit: each[0].unit, per: '', tax: '', rate, gross: 0, worked: false, from: [...new Set(each.map(x => x.l))], rows: [], adds: null }; best = each[0]; from = [best.l]; }
  if (best.range) return { n: 0, unit: best.unit, per: '', tax: '', rate, gross: 0, worked: false, from, rows: [], adds: null };
  let tax = best === gross ? best.tax || 'in' : best.tax; if (!tax && rate && c.some(x => x !== best && close(x.n * (1 + rate / 100), best.n))) tax = 'in'; if (!tax && said) { tax = said.tax; if (!from.includes(said.l)) from.push(said.l); } if (taxed && !from.includes(taxed.l) && net) from.unshift(net.l);
  const worked = tax === 'on' && rate > 0, whole = tax === 'in' ? best.n : worked ? round(best.n * (1 + rate / 100)) : 0; return { n: best.n, unit: best.unit, per: best.per, tax, rate, gross: whole, worked, from, ...added(c, totals, rate) };
}
/** Whether the rows right above the first total come to it. Only rows with one amount each are added, at least two of them, and none when something between them is an extra, a discount or a price for each hour. */
function added(c, totals, rate) {
  const end = [...c.filter(x => x.sub), ...totals].sort((a, b) => a.i - b.i)[0]; const nothing = { rows: [], adds: null }; if (!end) return nothing; const rows = []; for (let i = end.i - 1; i >= 0; i--) { const l = c.filter(x => x.i === i); if (l.length !== 1) break; const x = l[0]; if (x.per || x.aside || x.unit !== end.unit) return nothing; if (!x.row) rows.unshift(x); }
  if (rows.length < 2 || c.filter(x => x.i === end.i).length > 1) return nothing; const sum = round(rows.reduce((s, x) => s + x.n, 0)); return { rows: rows.map(x => x.l), adds: close(sum, end.n) || (rate && close(sum * (1 + rate / 100), end.n)) ? null : { sum, said: end.n, unit: end.unit, from: [...rows.map(x => x.l), end.l] } };
}
