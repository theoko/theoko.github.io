// Everyday sums that have words around them: a loan, savings, a body mass index, an age, the tax on a price, a tip, Roman and Greek numerals, primes, circles, a coin, a timer.
// Each reader takes the whole question apart and gives up when a word is left that it does not know. No DOM.
import { NUM, amount, fold, greek, number, plain, show } from './figures.js';
import { dates } from './calendar.js';
import { MONTHS } from './periods.js';

const cents = (v, sign = '') => sign + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }), money = (v, sign = '') => sign + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), round = (v, d = 1) => +v.toFixed(d);
const many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, card = (label, ask, answer, lines = [], note = '') => ({ kind: 'handy', label, ask, answer, lines: lines.filter(Boolean), note });
const SIGNS = [['€', '€|euros?|eur|ευρω'], ['$', '\\$|us dollars?|dollars?|usd|δολαρια'], ['£', '£|pounds?|gbp|λιρεσ']];
/** Takes the sign or the name of a currency out of a question -> [the rest, the sign]. */
const coin = s => { for (const [sign, re] of SIGNS) { const at = new RegExp(`(?<![a-zα-ω])(?:${re})(?![a-zα-ω])`); if (at.test(s)) return [s.replace(new RegExp(at, 'g'), ' ').replace(/\s+/g, ' ').trim(), sign]; } return [s, '']; };
/** What is left of a question when the parts that were read are taken out: true when only small words stand there. */
const only = (s, words) => s.replace(new RegExp(`(?<![a-zα-ω])(?:${words})(?![a-zα-ω])`, 'g'), ' ').replace(/[\s,.:?;=+@-]+/g, '') === '';
const SMALL = 'a|an|the|of|on|at|for|in|over|with|and|is|my|what|whats|what\'s|how|much|calculate|calculator|to|by|per|if|i|τι|ποσο|ποσα|ειναι|στα|στο|στισ|στουσ|στη|στην|με|για|σε|και|η|ο|το|τα|του|τησ|των|απο|υπολογισμοσ|υπολογισε|κανει|κανουν';
/** Takes the first match of `re` out of the text -> its match; `box.s` is what is left. */
const take = (box, re) => { const m = re.exec(box.s); if (m) box.s = `${box.s.slice(0, m.index)} ${box.s.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim(); return m; };
const PCT = new RegExp(`(${NUM}) ?(?:%|per ?cent|τοισ εκατο)`), YEARS = new RegExp(`(${NUM})[ -]?(years?|yrs?|y|months?|mo|χρονια|χρονοσ|χρονο|ετη|ετοσ|μηνεσ|μηνα)(?![a-zα-ω])`);

// ---------- money over time ----------
const readRate = (box, o) => { const m = take(box, PCT), v = m && number(m[1], o); return v == null ? null : +v; }, readTerm = (box, o) => { const m = take(box, YEARS), v = m && number(m[1], o); return v == null ? null : /^(m|μ)/.test(m[2]) ? +v / 12 : +v; };
const readSum = (box, o) => { const a = amount(box.s.replace(new RegExp(`^(?:(?:${SMALL}) )+(?=[\\d.,])`), '') + ' ', { ...o, money: true }); return a && a.typed && a.v > 0 ? a : null; };
/** The same payment every month that clears a loan. */
export const payment = (sum, rate, months) => { const r = rate / 1200; return r ? sum * r / (1 - (1 + r) ** -months) : sum / months; };
function loan(s, o) {
  const named = /(?<![a-zα-ω])(mortgage|loan|στεγαστικο δανειο|στεγαστικο|δανειο(?:υ)?|δοση δανειου)(?![a-zα-ω])/; if (!named.test(s)) return null; const [text, sign] = coin(s), box = { s: text }; take(box, named); const rate = readRate(box, o), years = readTerm(box, o); if (rate === null || years === null) return null;
  box.s = box.s.replace(new RegExp(`(?<![a-zα-ω])(?:${SMALL}|monthly|month|payments?|interest|rate|fixed|year|επιτοκιο|δοση|μηνιαια|τοκοσ|τοκο|σταθερο)(?![a-zα-ω])`, 'g'), ' ').replace(/[\s?@,]+/g, ' ').trim(); const a = readSum(box, o); if (!a || a.rest.trim() || rate > 100 || !(years > 0 && years <= 60)) return null;
  const months = Math.round(years * 12), pay = payment(a.v, rate, months), all = pay * months; if (!months || !Number.isFinite(all)) return null;
  return card('LOAN', `${cents(a.v, sign)} at ${show(rate)}% for ${years % 1 ? many(months, 'month') : many(years, 'year')}`, `${money(pay, sign)} a month`, [`Paid back in all: ${money(all, sign)}. Of that, ${money(all - a.v, sign)} is interest.`], 'The same payment every month at a rate that stays as it is. Fees and insurance of the bank come on top.');
}
function savings(s, o) {
  const named = /(?<![a-zα-ω])(compound(?:ed)? interest|compound|συνθετοσ τοκοσ|συνθετο τοκο|ανατοκισμοσ|savings?|save|invest(?:ed|ing|ment)?|αποταμιευση|επενδυση)(?![a-zα-ω])/, [text, sign] = coin(s), box = { s: text }, word = take(box, named), rate = readRate(box, o), years = readTerm(box, o); if (rate === null || years === null || !(years > 0 && years <= 100) || rate > 100) return null;
  // Without a word for it, only "1000 at 5% for 10 years" is about savings.
  if (!word && !/^\S+ ?(?:at|with|με|προσ)(?![a-zα-ω]).* (?:for|over|για|σε) /.test(text)) return null; const each = take(box, new RegExp(`(?:(?:plus|and|with|\\+|και|συν) )?(${NUM}) ?(?:a|per|every|each|τον|το|καθε|/) ?(?:month|μηνα)`)), more = each ? +number(each[1], { ...o, money: true }) : 0;
  box.s = box.s.replace(new RegExp(`(?<![a-zα-ω])(?:${SMALL}|interest|rate|yearly|annual(?:ly)?|year|επιτοκιο|τοκοσ|προσ|ετησιο)(?![a-zα-ω])`, 'g'), ' ').replace(/[\s?@,]+/g, ' ').trim(); const a = box.s ? readSum(box, o) : { v: 0, rest: '' }; if (!a || a.rest.trim() || !(a.v || more)) return null;
  const r = 1 + rate / 100, m = r ** (1 / 12) - 1, n = Math.round(years * 12), end = a.v * r ** years + (more ? (m ? more * ((1 + m) ** n - 1) / m : more * n) : 0), put = a.v + more * n; if (!Number.isFinite(end)) return null;
  return card('SAVINGS', `${[a.v && cents(a.v, sign), more && `${cents(more, sign)} every month`].filter(Boolean).join(' and ')} at ${show(rate)}% a year for ${years % 1 ? many(n, 'month') : many(years, 'year')}`, money(end, sign), [`You put in ${cents(put, sign)}, and ${money(end - put, sign)} is interest on it and on the interest before.`], `Interest is added once a year${more ? ', and what goes in every month earns its share of the year' : ''}. Taxes and rising prices are not counted.`);
}
/** 40 hours in each of 52 weeks. */
function pay(s, o) {
  const [text, sign] = coin(s), UNIT = { hour: 2080, day: 260, week: 52, month: 12, year: 1 }, name = w => ({ h: 'hour', hr: 'hour', hourly: 'hour', daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year', annually: 'year', annual: 'year', yr: 'year' })[w] || w, U = '(hour|hr|h|day|week|month|year|yr)', W = '(hour|hourly|day|daily|week|weekly|month|monthly|year|yearly|annually|annual)', m = new RegExp(`^(.+?) ?(?:an?|per|/|every) ?${U}(?: salary| wage| pay)? (?:is how much |to |in |as )?(?:an?|per|every)? ?${W}(?: salary| wage| pay| rate)?$`).exec(text); if (!m) return null;
  const a = amount(m[1] + ' ', { ...o, money: true }), [from, to] = [name(m[2]), name(m[3])]; if (!a || !a.typed || a.rest.trim() || !(a.v > 0) || from === to) return null; const year = a.v * UNIT[from];
  return card('PAY', `${cents(a.v, sign)} ${from === 'hour' ? 'an' : 'a'} ${from} is`, `${money(year / UNIT[to], sign)} ${to === 'hour' ? 'an' : 'a'} ${to}`, [Object.keys(UNIT).filter(u => u !== from && u !== to).map(u => `${money(year / UNIT[u], sign)} a${u === 'hour' ? 'n' : ''} ${u}`).join(', ') + '.'], 'With 40 hours in each of 52 weeks, before taxes.');
}
/** The standard rate in Greece. Smaller islands and some goods have lower ones. */
const VAT = 24;
function tax(s, o) {
  const [text, sign] = coin(s), box = { s: text }, named = take(box, /(?<![a-zα-ω])(vat|φπα|φ\.π\.α\.?)(?![a-zα-ω])/); if (!named) return null;
  const out = take(box, /(?<![a-zα-ω])(without|excluding|excl|ex|minus|less|before|remove|net of|χωρισ|πριν|μειον|προ|αφαιρεση|καθαρη αξια|καθαρο)(?![a-zα-ω])\.?/), rate = readRate(box, o) ?? (o.greek ? VAT : null); if (rate === null || !(rate > 0 && rate < 100)) return null;
  box.s = box.s.replace(new RegExp(`(?<![a-zα-ω])(?:${SMALL}|plus|incl|including|add|συν|μαζι|price|τιμη|αξια|προσθηκη)(?![a-zα-ω])`, 'g'), ' ').replace(/[\s?+,]+(?!\d)/g, ' ').replace(/^[\s+-]+/, '').trim(); const a = readSum(box, o); if (!a || a.rest.trim()) return null;
  const net = out ? a.v / (1 + rate / 100) : a.v, all = net * (1 + rate / 100);
  return card('VAT', `${cents(a.v, sign)} ${out ? 'without' : 'with'} ${show(rate)}% VAT`, money(out ? net : all, sign), [`${money(net, sign)} is the price and ${money(all - net, sign)} the tax, ${money(all, sign)} together.`], !PCT.test(s) ? 'The standard rate in Greece. Some goods and small islands have a lower one: write it, such as 13%.' : '');
}
function tip(s, o) {
  const [text, sign] = coin(s), box = { s: text }, word = take(box, /(?<![a-zα-ω])(tip|gratuity|φιλοδωρημα|split|μοιρασε|μοιρασμα)(?![a-zα-ω])/); if (!word) return null; const rate = readRate(box, o), ways = take(box, /(?:(?:split|divided)? ?(?:for|by|between|among|with|με|σε|στουσ|στα|για) |\/ ?)(\d{1,3})(?: (?:people|persons?|friends?|of us|ways?|ατομα|ανθρωπουσ|φιλουσ))?$/), n = ways ? +ways[1] : 1; if (rate === null && !(n > 1 && /split|μοιρ/.test(word[1]))) return null;
  box.s = box.s.replace(new RegExp(`(?<![a-zα-ω])(?:${SMALL}|bill|λογαριασμο(?:σ|υ)?|split)(?![a-zα-ω])`, 'g'), ' ').replace(/\s+/g, ' ').trim(); const a = readSum(box, o); if (!a || a.rest.trim() || !(n > 0) || rate > 100) return null; const extra = a.v * (rate || 0) / 100, all = a.v + extra;
  return card(rate === null ? 'BILL' : 'TIP', `${cents(a.v, sign)}${rate === null ? '' : ` with a tip of ${show(rate)}%`}${n > 1 ? ` for ${n} people` : ''}`, n > 1 ? `${money(all / n, sign)} each` : money(all, sign), [rate !== null && `The tip is ${money(extra, sign)}${n > 1 ? `, and all of it ${money(all, sign)}` : ''}.`]);
}
function fuel(s, o) {
  const [text, sign] = coin(s), box = { s: text }; if (!take(box, /(?<![a-zα-ω])(fuel(?: cost)?|gas(?:oline)?(?: cost)?|petrol(?: cost)?|diesel(?: cost)?|trip cost|cost of (?:a )?trip|βενζινη|καυσιμα|πετρελαιο|κοστοσ ταξιδιου)(?![a-zα-ω])/)) return null;
  const use = take(box, new RegExp(`(${NUM}) ?(?:l|lt|litres?|liters?|λιτρα|λ)(?: ?(?:/|per|στα|ανα|τα) ?100(?: ?(?:km|χλμ|χιλιομετρα))?)?(?![a-zα-ω])`)), way = take(box, new RegExp(`(${NUM}) ?(?:km|kilomet(?:er|re)s?|χλμ|χιλιομετρα)(?![a-zα-ω])`)); if (!use || !way) return null;
  box.s = box.s.replace(new RegExp(`(?<![a-zα-ω])(?:${SMALL}|litres?|liters?|l|λιτρο|τιμη|price|/)(?![a-zα-ω])`, 'g'), ' ').replace(/[\s/]+/g, ' ').trim(); const p = new RegExp(`^${NUM}$`).test(box.s) ? +number(box.s, o) : null, km = +number(way[1], o), l = km * +number(use[1], o) / 100; if (!p || !(l > 0)) return null;
  return card('FUEL', `${show(km)} km with ${use[1].replace(',', '.')} litres for 100 km, at ${money(p, sign)} a litre`, money(l * p, sign), [`${show(round(l, 1))} litres of fuel. That is ${money(l * p / km * 100, sign)} for 100 km.`]);
}

// ---------- a body and a life ----------
function mass(s, o) {
  const box = { s }; if (!take(box, /(?<![a-zα-ω])(bmi|body mass index|δεικτησ μαζασ(?: σωματοσ)?|δμσ)(?![a-zα-ω])/)) return null; let kg, m, x; o = { ...o, greek: false };
  if ((x = take(box, new RegExp(`(\\d) ?(?:'|ft|feet|foot) ?(${NUM})? ?(?:"|''|in(?:ches)?)?(?![a-zα-ω\\d])`)))) m = (+x[1] * 12 + +(x[2] || 0)) * 0.0254; else if ((x = take(box, new RegExp(`(${NUM}) ?(cm|εκ(?:ατοστα)?|ποντοι)(?![a-zα-ω])`)))) m = +number(x[1], o) / 100; else if ((x = take(box, new RegExp(`(?<![\\d.,])([12])[.,](\\d{1,2}) ?(?:m|μ|met(?:er|re)s?|μετρα)?(?![a-zα-ω\\d])`)))) m = +`${x[1]}.${x[2]}`;
  if (!m && (x = take(box, /(?<![\d.,])(1\d\d|2[0-3]\d)(?![\d.,]| ?(?:lb|pound|kg|kilo|κ|λιβ))/))) m = +x[1] / 100;
  if ((x = take(box, new RegExp(`(${NUM}) ?(?:lbs?|pounds?|λιβρεσ)(?![a-zα-ω])`)))) kg = +number(x[1], o) * 0.45359237; else if ((x = take(box, new RegExp(`(${NUM}) ?(?:kgs?|kilos?|κιλα|κ)?(?![a-zα-ω\\d])`)))) kg = +number(x[1], o);
  if (!(m > 1 && m < 2.6) || !(kg > 20 && kg < 400) || !only(box.s, `${SMALL}|weight|height|tall|υψοσ|βαροσ`)) return null; const v = kg / m ** 2, at = b => Math.round(b * m * m);
  return card('BODY MASS INDEX', `${show(round(kg))} kg at ${m.toFixed(2)} m`, v.toFixed(1), [`The World Health Organization calls 18.5 to 25 a normal weight for adults, 25 to 30 overweight and more than that obesity. At this height, normal is ${at(18.5)} to ${at(25)} kg.`], 'It only knows weight and height. It cannot tell muscle from fat, and children have tables of their own.');
}
function age(s, today, o) {
  const m = /^(?:(?:what is |what's )?(?:my |the )?age (?:if |of (?:someone|a person) )?(?:i was |you were )?born (?:on |in )?|how old (?:am i|are you|is someone|is a person|would i be|will i be)? ?(?:if |when )?(?:i was |i am |i'm |you were |they were )?(?:born )?(?:on |in )?|born (?:on |in )?)(.+?)(?:,? (?:how old(?: am i)?|age))?$/.exec(s) || /^(?:(?:ποια ειναι η )?ηλικια (?:μου )?(?:αν |για )?(?:γεννηθηκα |γεννηθηκε |γεννημενοσ |γεννημενη )?|(?:ποσο|ποσων|ποσω) (?:χρονων|χρονω|ετων) (?:ειμαι|ειναι|ειναι καποιοσ)(?: αν)? (?:γεννηθηκα|γεννηθηκε|γεννημενοσ|γεννημενη)? ?|γεννηθηκα )(?:στισ |στην |στο |το |τον )?(.+?)(?:,? (?:ποσο|ποσων) (?:χρονων|ετων)(?: ειμαι)?)?$/.exec(s); if (!m) return null;
  const now = +today.slice(0, 4), y = /^(\d{4})$/.exec(m[1]); if (/^born /.test(s) && !/how old|age$/.test(s)) return null; if (y) { const n = now - y[1]; return n >= 0 && n < 130 ? card('AGE', `Born in ${y[1]}`, n ? `${n - 1} or ${n} years` : 'Less than a year', [n > 0 && `${n} from the birthday in ${now} on.`]) : null; }
  const d = dates(`${o.greek ? 'τι μερα ηταν' : 'what day was'} ${m[1]}`, today); if (!d?.date || d.date > today || !/\d{4}/.test(m[1])) return null; const [by, bm, bd] = d.date.split('-').map(Number), [ty, tm, td] = today.split('-').map(Number);
  const leap = x => new Date(Date.UTC(x, 1, 29)).getUTCDate() === 29, on = x => Date.UTC(x, bm - 1, bm === 2 && bd === 29 && !leap(x) ? 28 : bd), t = Date.parse(today + 'T00:00Z'), n = ty - by - (on(ty) <= t ? 0 : 1), next = on(ty) >= t ? on(ty) : on(ty + 1), left = Math.round((next - t) / 864e5), long = (ms, x = {}) => new Date(ms).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric', ...x }), k = (ty - by) * 12 + tm - bm - (td < new Date(on(ty)).getUTCDate() ? 1 : 0); if (n > 130) return null;
  return card('AGE', `Born on ${long(Date.parse(d.date + 'T00:00Z'), { weekday: 'long' })}`, n ? many(n, 'year') : many(k, 'month'), [`${n && k % 12 ? `And ${many(k % 12, 'month')}. ` : ''}That is ${many(Math.round((t - Date.parse(d.date + 'T00:00Z')) / 864e5), 'day')}.`, left ? `The next birthday is in ${many(left, 'day')}, on a ${long(next, { weekday: 'long' }).split(',')[0]}.` : 'Happy birthday!']);
}

// ---------- numerals ----------
const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const roman = n => ROMAN.reduce((s, [v, t]) => { while (n >= v) { s += t; n -= v; } return s; }, '');
/** The number of a Roman numeral, or 0 when it is not written as Romans numbers are. */
export function fromRoman(t) { let s = t.toUpperCase(), n = 0; for (const [v, x] of ROMAN) while (s.startsWith(x)) { n += v; s = s.slice(x.length); } return !s && n < 4000 && roman(n) === t.toUpperCase() ? n : 0; }
const GREEK = ['α β γ δ ε ϛ ζ η θ', 'ι κ λ μ ν ξ ο π ϟ', 'ρ σ τ υ φ χ ψ ω ϡ'].map(l => l.split(' '));
/** 2026 -> ͵βκϛʹ, as in the names of kings and the chapters of old books. */
export const greekNumeral = n => { const d = [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100) % 10], th = Math.floor(n / 1000); return (th ? '͵' + GREEK[0][th - 1] : '') + d.map((x, i) => (x ? GREEK[i][x - 1] : '')).reverse().join('') + (n % 1000 ? 'ʹ' : ''); };
function numerals(s, raw) {
  let m = /^(?:write )?(\d{1,4}) (?:in|to|as|into|σε|με) (?:(roman|ρωμαικ\S+|λατινικ\S+)|greek|ελληνικ\S+)(?: (?:numerals?|numbers?|αριθμ\S+|αριθμησ\S+|ψηφια))?$/.exec(s) || /^(?:(roman|ρωμαικ\S+|λατινικ\S+)|greek|ελληνικ\S+) (?:numerals?|numbers?|αριθμ\S+)(?: (?:for|of|για|του|το))? (\d{1,4})$/.exec(s); if (m) { const n = +(/^\d+$/.test(m[1] || '') ? m[1] : m[2]), rom = /roman|ρωμαικ|λατινικ/.test(s); if (!n || (rom && n > 3999)) return null; return card(rom ? 'ROMAN NUMERALS' : 'GREEK NUMERALS', `${n} =`, rom ? roman(n) : greekNumeral(n), [rom && n < 4000 && `In Greek numerals ${greekNumeral(n)}.`, !rom && n < 4000 && `In Roman numerals ${roman(n)}.`]); }
  if ((m = /^(?:roman numerals? )?([ivxlcdm]+)(?: (?:in|to|as|into|σε) (?:numbers?|arabic(?: numerals?| numbers?)?|decimal|english|αριθμο(?:υσ)?|αραβικουσ(?: αριθμουσ)?)| roman numerals?)$/.exec(s)) || (m = /^roman numerals? ([ivxlcdm]+)$/.exec(s)) || (/^[MDCLXVI]{5,}$/.test(raw) && (m = [0, s]))) { const n = fromRoman(m[1]); if (n) return card('ROMAN NUMERALS', `${m[1].toUpperCase()} =`, String(n), [`In Greek numerals ${greekNumeral(n)}.`]); }
  return null;
}
const NAMES = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' }, BASE = [[2, 'binary|bin|base 2|δυαδικο'], [8, 'octal|oct|base 8|οκταδικο'], [10, 'decimal|dec|base 10|δεκαδικο'], [16, 'hex|hexadecimal|base 16|δεκαεξαδικο']], baseOf = t => BASE.find(([, re]) => new RegExp(`^(?:${re})$`).test(t))?.[0];
function bases(s) {
  const B = BASE.map(x => x[1]).join('|'), m = new RegExp(`^(?:(${B}) )?(0x[\\da-f]+|0b[01]+|0o[0-7]+|[\\da-f]+)(?: (${B}))? (?:in|to|into|σε|στο) (${B})$`).exec(s); if (!m) return null; const mark = /^0[xbo]/.exec(m[2])?.[0], from = { '0x': 16, '0b': 2, '0o': 8 }[mark] || baseOf(m[1] || m[3] || 'decimal'), to = baseOf(m[4]), t = mark ? m[2].slice(2) : m[2]; if (from === to || !(from === 2 ? /^[01]+$/ : from === 8 ? /^[0-7]+$/ : from === 10 ? /^\d+$/ : /^[\da-f]+$/).test(t) || t.length > 64) return null;
  const n = BigInt({ 2: '0b', 8: '0o', 10: '', 16: '0x' }[from] + t), w = b => n.toString(b).toUpperCase(); return card('NUMBER SYSTEMS', `${t.toUpperCase()} in ${NAMES[from]} =`, w(to), [`${[2, 8, 10, 16].filter(b => b !== from && b !== to).map(b => `${w(b)} in ${NAMES[b]}`).join(', ')}.`]);
}

// ---------- whole numbers and lists ----------
/** The primes of a number up to 10^12 -> [[2, 3], [3, 2], [5, 1]]. */
export function primes(n) { const out = []; for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) out.push([p, k]); } if (n > 1) out.push([n, 1]); return out; }
const written = l => l.map(([p, k]) => p.toLocaleString('en-US') + (k > 1 ? [...String(k)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('') : '')).join(' × '), LIST = `-?${NUM}(?:(?:,? (?:and|και) |, ?| )-?${NUM})+`;
const listOf = (t, o) => t.split(/,? (?:and|και) |, | /).flatMap(x => (/,/.test(x) && x.split(',').length > 2 ? x.split(',') : [x])).filter(Boolean).map(x => { const v = number(x.replace(/^-/, ''), o); return v === null ? NaN : (x[0] === '-' ? -1 : 1) * v; });
function whole(s, o) {
  let m = /^(?:is )?(\d[\d,]*)(?: is)?(?: an?)? prime(?: number)?$/.exec(s) || /^(?:ειναι )?(?:ο |το )?(\d[\d.]*)(?: ειναι)? πρωτοσ(?: αριθμοσ)?$/.exec(s); if (m) { const n = +m[1].replace(/[.,]/g, ''); if (n > 1e12 || n < 1) return null; const l = primes(n), yes = l.length === 1 && l[0][1] === 1; return card('PRIME NUMBERS', `Is ${n.toLocaleString('en-US')} a prime?`, yes ? 'Yes' : 'No', [yes ? 'Only 1 and the number itself divide it.' : n === 1 ? '1 is not counted among the primes.' : `${n.toLocaleString('en-US')} = ${written(l)}`]); }
  if ((m = /^(?:(?:what are )?(?:the )?(?:prime )?fact(?:ors|orization|orisation|orize|orise|or)(?: of)?|(?:αναλυση|παραγοντοποιηση|παραγοντεσ)(?: του| σε πρωτουσ)?) (\d[\d,.]*)$/.exec(s))) { const n = +m[1].replace(/[.,]/g, ''); if (n < 2 || n > 1e12) return null; const l = primes(n), d = n <= 1e7 && l.reduce((a, [p, k]) => a.flatMap(x => Array.from({ length: k + 1 }, (_, i) => x * p ** i)), [1]).sort((a, b) => a - b); return card('FACTORS', `${n.toLocaleString('en-US')} =`, written(l), [d && d.length <= 40 && `Divided by ${d.map(x => x.toLocaleString('en-US')).join(', ')}.`]); }
  const kind = [['HIGHEST COMMON FACTOR', 'gcd|gcf|hcf|greatest common (?:divisor|factor)|highest common factor|μκδ|μεγιστοσ κοινοσ διαιρετησ'], ['LOWEST COMMON MULTIPLE', 'lcm|(?:least|lowest) common (?:multiple|denominator)|εκπ|ελαχιστο κοινο πολλαπλασιο'], ['AVERAGE', 'average|mean|avg|μεσοσ οροσ|μεση τιμη'], ['MEDIAN', 'median|διαμεσοσ'], ['SUM', 'sum|αθροισμα']].find(([, re]) => (m = new RegExp(`^(?:what is |what's )?(?:the |ο |η |το )?(?:${re})(?: of| των| του)? (${LIST})$`).exec(s))); if (!kind) return null;
  const l = listOf(m[1], o); if (l.some(Number.isNaN) || l.length > 60) return null; const g = (a, b) => (b ? g(b, a % b) : a), ask = `${l.map(show).join(', ')}:`; if (/COMMON/.test(kind[0])) { if (l.some(x => x % 1 || x < 1 || x > 1e9)) return null; const v = /FACTOR/.test(kind[0]) ? l.reduce(g) : l.reduce((a, b) => a / g(a, b) * b); return v <= Number.MAX_SAFE_INTEGER ? card(kind[0], ask, show(v)) : null; }
  const all = l.reduce((a, b) => a + b, 0), sorted = [...l].sort((a, b) => a - b), mid = (sorted[(l.length - 1) >> 1] + sorted[l.length >> 1]) / 2, avg = all / l.length; return card(kind[0], ask, show(+(kind[0] === 'AVERAGE' ? avg : kind[0] === 'MEDIAN' ? mid : all).toPrecision(12)), [kind[0] === 'AVERAGE' ? `The sum is ${show(+all.toPrecision(12))}, and the middle one ${show(+mid.toPrecision(12))}.` : kind[0] === 'MEDIAN' ? `The average is ${show(+avg.toPrecision(12))}.` : `The average is ${show(+avg.toPrecision(12))}.`]);
}

// ---------- shapes ----------
const LEN = '(?: ?(mm|cm|m|km|in|ft|yd|inches|feet|εκ|μ|χλμ))?', unitOf = u => ({ inches: 'in', feet: 'ft', 'εκ': 'cm', 'μ': 'm', 'χλμ': 'km' })[u] || u || '', R = 'radius|ακτινα|r', D = 'diameter|διαμετρο(?:σ)?|d', H = 'height|υψοσ|h', num = `(${NUM})${LEN}`, eq = '(?: ?=| of)? ?';
const SHAPES = [
  ['area', 'circle|κυκλου|κυκλοσ', ['r'], r => Math.PI * r * r, 2, 'π × r²'], ['length', 'circle|κυκλου|κυκλοσ', ['r'], r => 2 * Math.PI * r, 1, '2 × π × r'],
  ['volume', 'sphere|ball|σφαιρασ|σφαιρα', ['r'], r => 4 / 3 * Math.PI * r ** 3, 3, '4/3 × π × r³'], ['area', 'sphere|ball|σφαιρασ|σφαιρα', ['r'], r => 4 * Math.PI * r * r, 2, '4 × π × r²'],
  ['volume', 'cylinder|κυλινδρου|κυλινδροσ', ['r', 'h'], (r, h) => Math.PI * r * r * h, 3, 'π × r² × h'], ['volume', 'cone|κωνου|κωνοσ', ['r', 'h'], (r, h) => Math.PI * r * r * h / 3, 3, 'π × r² × h / 3'],
  ['area', 'triangle|τριγωνου|τριγωνο', ['b', 'h'], (b, h) => b * h / 2, 2, 'base × height / 2'], ['area', 'rectangle|room|ορθογωνιου|δωματιου', ['a', 'b'], (a, b) => a * b, 2, 'length × width'], ['length', 'rectangle|ορθογωνιου', ['a', 'b'], (a, b) => 2 * (a + b), 1, '2 × (length + width)'], ['area', 'square|τετραγωνου', ['a'], a => a * a, 2, 'side²'], ['length', 'square|τετραγωνου', ['a'], a => 4 * a, 1, '4 × side'], ['volume', 'cube|κυβου', ['a'], a => a ** 3, 3, 'side³'],
];
function shape(s, o) {
  let m = new RegExp(`^(?:hypotenuse|υποτεινουσα)(?: of| για| με)?(?: a triangle)?(?: with)?(?: sides| πλευρεσ)? ${num}(?:,? (?:and|και) |, ?| )${num}$`).exec(s); if (m) { const a = +number(m[1], o), b = +number(m[3], o); return card('RIGHT TRIANGLE', `The long side over ${show(a)} and ${show(b)} =`, [show(+Math.hypot(a, b).toPrecision(10)), unitOf(m[4] || m[2])].filter(Boolean).join(' '), ['√(a² + b²)']); }
  const what = /^(?:what is |what's )?(?:the |το |ο |η )?(area|surface area|surface|volume|circumference|perimeter|εμβαδον?|επιφανεια|ογκοσ|περιμετροσ|περιφερεια|μηκοσ)(?: of)?(?: an?| the| ενοσ| μιασ| του| τησ)? ([a-zα-ω]+)/.exec(s); if (!what) return null; const kind = /^(area|surface|εμβαδ|επιφ)/.test(what[1]) ? 'area' : /^(volume|ογκ)/.test(what[1]) ? 'volume' : 'length', row = SHAPES.find(x => x[0] === kind && new RegExp(`^(?:${x[1]})$`).test(what[2])); if (!row) return null;
  const box = { s: s.slice(what[0].length).trim() }, got = {}; let unit = '', x; const named = (re, k, f = v => v) => { if ((x = take(box, new RegExp(`(?<![a-zα-ω])(?:${re})(?![a-zα-ω])${eq}${num}`))) || (x = take(box, new RegExp(`${num} ?(?:${re})(?![a-zα-ω])`)))) { got[k] = f(+number(x[1], o)); unit ||= unitOf(x[2]); } };
  if (row[2].includes('r')) { named(R, 'r'); if (got.r === undefined) named(D, 'r', v => v / 2); } if (row[2].includes('h')) named(H, 'h'); if (row[2].includes('b') && row[2].includes('h')) named('base|βαση', 'b'); if (row[2].includes('a')) named('sides?|length|πλευρα|πλευρεσ|μηκοσ', 'a'); if (row[2].join() === 'a,b') named('width|πλατοσ', 'b');
  for (const k of row[2]) if (got[k] === undefined) { if (!(x = take(box, new RegExp(`(?<![\\d.,])${num}(?![a-zα-ω\\d])`)))) return null; got[k] = +number(x[1], o); unit ||= unitOf(x[2]); }
  if (!only(box.s, `${SMALL}|x|χ|×|επι|by|sides?|πλευρεσ|${LEN.slice(5, -2)}`) && !/^[x×χ]$/.test(box.s.trim())) return null; const v = row[3](...row[2].map(k => got[k])), names = { r: 'radius', h: 'height', a: row[2].length > 1 ? 'length' : 'side', b: row[2].includes('h') ? 'base' : 'width' }; if (!(v > 0)) return null;
  return card(kind === 'length' ? (/^(circle|κυκλ)/.test(what[2]) ? 'CIRCUMFERENCE' : 'PERIMETER') : kind.toUpperCase(), `${/circle|κυκλ/.test(row[1]) && /^κυκλ|circle/.test(what[2]) ? 'Circle' : row[1].split('|')[0][0].toUpperCase() + row[1].split('|')[0].slice(1)}, ${row[2].map(k => `${names[k]} ${show(got[k])}${unit ? ' ' + unit : ''}`).join(', ')}`, `${show(+v.toPrecision(8))}${unit ? ` ${unit}${row[4] > 1 ? '²³'[row[4] - 2] : ''}` : ''}`, [row[5]]);
}

// ---------- weeks, chance ----------
/** The week of a day by ISO 8601: weeks start on Monday, and the first one has the first Thursday. */
export function week(day) { const t = Date.parse(day + 'T00:00Z'), thu = t + (3 - (new Date(t).getUTCDay() + 6) % 7) * 864e5, y = new Date(thu).getUTCFullYear(); return { year: y, week: 1 + Math.floor((thu - Date.UTC(y, 0, 1)) / 6048e5), from: new Date(thu - 3 * 864e5).toISOString().slice(0, 10) }; }
function weeks(s, today) {
  if (!/^(?:(?:what|which|current) week(?: number)?(?: (?:is it|is this|are we in|of the year))?(?: (?:now|today|is it))?|week number(?: today| now)?|(?:τι|ποια|σε ποια) εβδομαδα (?:ειναι|εχουμε|ειμαστε|του χρονου ειμαστε|του ετουσ ειμαστε)|αριθμοσ εβδομαδασ)$/.test(s)) return null; const w = week(today), d = (add, x) => new Date(Date.parse(w.from + 'T12:00Z') + add * 864e5).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', ...x });
  return card('WEEK', `This week of ${w.year}`, `Week ${w.week}`, [`From Monday, ${d(0)}, to Sunday, ${d(6)}.`], 'Counted as in Europe, by ISO 8601. In the United States weeks start on Sunday, and the number can be one higher.');
}
const FEW = 'one|a|an|1|ενα|μια';
/** Coins, dice and numbers by luck: what to throw. The page throws, and again as often as somebody likes. */
function chance(s, o) {
  let m; if (/^(?:flip|toss|throw)(?: me)?(?: a)? coin$|^coin (?:flip|toss)$|^heads or tails$|^κορ[ωο]να (?:η )?γραμματα$|^ριξε (?:ενα )?(?:νομισμα|κερμα)$|^στριψε (?:ενα )?(?:νομισμα|κερμα)$/.test(s)) return { kind: 'chance', label: 'COIN', of: 'coin', el: o.greek };
  if ((m = new RegExp(`^(?:roll|throw)(?: me)? (${FEW}|\\d{1,2}|two|three|four|five|six)? ?(?:dice|die)$`).exec(s)) || (m = /^(?:ριξε|ριχνω) (ενα|\d{1,2}|δυο|τρια)? ?ζαρι(?:α)?$/.exec(s)) || (m = /^()dice roll$/.exec(s)) || (m = /^(?:roll )?(\d{1,2})?d(4|6|8|10|12|20|100)$/.exec(s))) { const n = { two: 2, three: 3, four: 4, five: 5, six: 6, 'δυο': 2, 'τρια': 3 }[m[1]] || +m[1] || 1; return n <= 20 ? { kind: 'chance', label: 'DICE', of: 'dice', n, sides: +m[2] || 6 } : null; }
  if ((m = /^(?:pick |choose |give me )?(?:a )?random number(?: generator)?(?: (?:between|from) (\d{1,12}) (?:and|to|-) (\d{1,12})| (\d{1,12}) ?(?:-|to) ?(\d{1,12}))?$/.exec(s)) || (m = /^(?:ενασ |διαλεξε )?τυχαι(?:οσ|ο) αριθμ(?:οσ|ο)(?: (?:απο|μεταξυ) (?:το )?(\d{1,12}) (?:εωσ|ωσ|μεχρι|και|στο) (?:το )?(\d{1,12})| (\d{1,12}) ?- ?(\d{1,12}))?$/.exec(s))) { const a = +(m[1] ?? m[3] ?? 1), b = +(m[2] ?? m[4] ?? 100); return a < b ? { kind: 'chance', label: 'RANDOM NUMBER', of: 'number', from: a, to: b } : null; }
  return null;
}
/** A whole number from a to b, each as likely as the others. `more` gives 32 random bits. */
export function draw(a, b, more = () => crypto.getRandomValues(new Uint32Array(1))[0]) { const n = b - a + 1; if (n > 2 ** 32) return a + Math.floor((more() * 2 ** 21 + (more() >>> 11)) / 2 ** 53 * n); const top = Math.floor(2 ** 32 / n) * n; let x; do x = more(); while (x >= top); return a + (x % n); }
const TICKS = [[3600, 'hours?|hrs?|h|ωρεσ?|ωρα'], [60, 'minutes?|mins?|m|λεπτα?|λεπτο'], [1, 'seconds?|secs?|s|δευτερολεπτα?|δευτερολεπτο|δευτ']];
function timer(s, o) {
  if (/^(?:stop ?watch|(?:start )?(?:a )?stop ?watch|χρονομετρο)$/.test(s)) return { kind: 'timer', seconds: 0 }; const box = { s }; if (!take(box, /(?<![a-zα-ω])(timer|countdown|set (?:a )?timer|χρονομετρο|αντιστροφη μετρηση|ξυπνητηρι σε)(?![a-zα-ω])/)) return null; let sec = 0, x;
  for (const [n, re] of TICKS) if ((x = take(box, new RegExp(`(${NUM})[ -]?(?:${re})(?![a-zα-ω])`)))) sec += number(x[1], o) * n; return sec >= 1 && sec <= 86400 && only(box.s, `${SMALL}|set|start|βαλε`) ? { kind: 'timer', seconds: Math.round(sec) } : null;
}

// ---------- the sky ----------
function sky(s, raw, today) {
  let m; const after = '(?: (?:today|tomorrow|now|σημερα|αυριο))?'; if ((m = new RegExp(`^(?:when is (?:the )?|(?:date of )?(?:the )?|ποτε (?:εχει |εχουμε |ειναι )?(?:η |το )?)?(?:next |επομενη |επομενο )?(?:(full moon|πανσεληνο(?:σ)?)|(new moon|νεα σεληνη|νεο φεγγαρι)|(?:moon phases?|phases? of the moon|lunar phase|φασ(?:η|εισ) (?:τησ σεληνησ|του φεγγαριου)))${after}$`).exec(s))) return { kind: 'moon', phase: m[1] ? 'full' : m[2] ? 'new' : '' };
  // "full moon december 2026", "πανσέληνος Αυγούστου", "full moons 2027"
  if ((m = new RegExp(`^(?:when is (?:the )?|when are (?:the )?|(?:dates? of )?(?:the )?|ποτε (?:εχει |εχουμε |ειναι )?(?:η |οι |το )?)?(?:(full moons?|πανσεληνο(?:σ|ι)?)|(new moons?|νεα σεληνη|νεεσ σεληνεσ|νεο φεγγαρι))(?: dates?)?(?: in| of| for| του| τον?| στισ)?(?: ([a-zα-ω]{3,12}))?(?: (?:του )?((?:19|20|21)\\d\\d))?$`).exec(s)) && (m[3] || m[4])) { const at = m[3] ? MONTHS.findIndex(re => re.test(m[3])) : -1; if (m[3] && at < 0) return null; const [y, now] = today.split('-').map(Number), year = +m[4] || (at >= 0 && at + 1 < now ? y + 1 : y); return { kind: 'moon', phase: m[1] ? 'full' : 'new', year, month: at + 1 }; }
  if ((m = new RegExp(`^(?:what time is |when is |time of )?(?:the )?(?:sunset|sunrise|sundown|sunrise and sunset|sunset and sunrise|day length|daylight)(?: times?)?${after}(?: (?:in|at|for) (.+?))?${after}$`).exec(s)) || (m = new RegExp(`^(?:what time|when) (?:does|will|is) (?:the sun (?:set|rise|go down|come up)|it (?:get |be |going to be )?(?:dark|light))${after}(?: (?:in|at) (.+?))?${after}$`).exec(s)) || (m = new RegExp(`^(?:(?:ωρα |ποτε (?:ειναι )?(?:η )?|η )?(?:δυση|ανατολη|δυσησ|ανατολησ|ανατολη και δυση)(?: του)? ηλιου|(?:τι )?ωρα (?:δυσησ|ανατολησ|(?:ειναι |εχει )?(?:η )?(?:δυση|ανατολη)))${after}(?: (?:στην |στη |στον |στο |στα |στισ |στουσ |σε )?(.+?))?${after}$`).exec(s)) || (m = new RegExp(`^(?:τι ωρα|ποτε) (?:(?:δυει|ανατελλει|βγαινει|πεφτει) ο ηλιοσ|(?:θα )?(?:νυχτωνει|νυχτωσει|ξημερωνει|ξημερωσει|βραδιαζει|σκοτεινιαζει|σουρουπωνει|φωτιζει))${after}(?: (?:στην |στη |στον |στο |στα |στισ |στουσ |σε )?(.+?))?${after}$`).exec(s))) {
    const p = m[1] || '', at = raw.length === s.length ? s.lastIndexOf(p) : -1; return { kind: 'sun', place: p && at >= 0 ? raw.slice(at, at + p.length) : p, tomorrow: / (tomorrow|αυριο)\b/.test(' ' + s) || /αυριο/.test(s) };
  }
  // "sunset athens", and not "sunset boulevard": the page asks for a large city.
  if ((m = /^(?:sunset|sunrise|δυση ηλιου|ανατολη ηλιου) (.+)$/.exec(s)) && raw.length === s.length) return { kind: 'sun', place: raw.slice(-m[1].length), tomorrow: false, loose: true };
  return null;
}

// In a list a gap parts two numbers. Elsewhere "200 000" is one, which `plain` puts together.
/** The answer to an everyday sum, or null. `handy` is a card of words; `chance`, `timer`, `moon` and `sun` are for the page to work out. */
export function handy(text, today) {
  const raw = text.trim().replace(/\s+/g, ' ').replace(/[?;!\s]+$/, ''), list = fold(raw).replace(/’/g, "'"), s = plain(list), o = { greek: greek(s) }; if (!s || s.length > 90) return null; const same = [...raw].map(c => fold(c) || c).join('');
  return numerals(s, raw) || chance(s, o) || timer(s, o) || sky(same, raw, today) || weeks(s, today) || bases(s) || whole(list, o) || shape(list, o) || mass(list, o) || age(s, today, o) || tax(s, o) || tip(s, o) || fuel(s, o) || loan(s, o) || pay(s, o) || savings(s, o);
}
