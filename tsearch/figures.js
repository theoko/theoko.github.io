// Amounts as people write them: 1,200 and 1.200, 3,5, 1/2, 1 1/2, ½, "half a", "δυόμισι", 2 million, 3k. No DOM.
/** Accents, capitals and the final sigma taken away, as the rules below expect their text. */
export const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').trim();
/** Greek words in a folded text. "π" and "μm" are not Greek words. */
export const greek = s => /[α-ω]/.test(s.replace(/π(?![α-ω])|μ(?=[gml]\b)/g, ''));

export const NUM = '(?:\\d+(?:[.,]\\d+)*|[.,]\\d+)';
/**
 * Digits with their points and commas -> a plain decimal as text, or null when they make no number.
 * "1.234,5" and "1,234.5" say themselves which sign is the point. With one sign alone, "1,234" is a thousand and more, and "1.234" is one and a bit in English but a thousand and more in Greek and for money, which has no third decimal.
 */
export function number(s, { greek = false, money = false } = {}) {
  const grouped = (x, sep) => x.split(sep).length > 1 && /^[1-9]\d{0,2}$/.test(x.split(sep)[0]) && x.split(sep).slice(1).every(p => /^\d{3}$/.test(p)), join = (x, sep) => x.split(sep).join('');
  const dot = s.lastIndexOf('.'), comma = s.lastIndexOf(',');
  if (dot >= 0 && comma >= 0) { const [point, sep] = dot > comma ? ['.', ','] : [',', '.'], [whole, part, more] = s.split(point); return more === undefined && grouped(whole, sep) ? `${join(whole, sep)}.${part}` : null; }
  const sep = dot >= 0 ? '.' : ',';
  if (grouped(s, sep) && (s.split(sep).length > 2 || money || (sep === ',' ? !greek || s.endsWith(',000') : greek))) return join(s, sep);
  return /^(\d+([.,]\d+)?|[.,]\d+)$/.test(s) ? s.replace(',', '.').replace(/^\./, '0.') : null;
}

/** What people write beside an amount for a currency when they do not write its code. A sign that several of them use belongs to each: "$" and "dollars", "kr", "λίρες". */
const DOLLAR = '|dollars?|δολαρι[οα]', MARKS = { USD: `(?:us)?\\$(?:us)?${DOLLAR}`, CAD: `(?:ca?)?\\$(?:ca?)?${DOLLAR}`, AUD: `(?:au?)?\\$${DOLLAR}`, NZD: `(?:nz)?\\$${DOLLAR}`, SGD: `s?\\$${DOLLAR}`, HKD: `(?:hk)?\\$${DOLLAR}`, MXN: '\\$', BRL: 'r?\\$', EUR: '€|euros?|ευρω', GBP: '[£₤]|pounds?|λιρ(?:α|εσ)', TRY: '₺|tl|λιρ(?:α|εσ)', JPY: '[¥￥]', CNY: '[¥￥]', SEK: 'kr\\.?', NOK: 'kr\\.?', DKK: 'kr\\.?', ISK: 'kr\\.?', CZK: 'kc', CHF: 's?fr\\.?', PLN: 'z[lł]', RON: 'lei', HUF: 'ft', INR: '[₹₨]|rs\\.?', ILS: '₪', KRW: '[₩￦]', THB: '฿' };
/** Whether that, as a folded word, can stand for the currency with this code. */
export const standsFor = (w, code) => new RegExp(`^(?:${code.toLowerCase()}${MARKS[code] ? `|${MARKS[code]}` : ''})$`).test(w);

export const PARTS = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8' };
/** "1½" -> "1 1/2", and "12 000" -> "12000". */
export const plain = s => s.replace(/(\d)?\s*([½⅓⅔¼¾⅛⅜⅝⅞])/g, (_, a, c) => (a ? a + ' ' : '') + PARTS[c]).replace(/(?<![\d.,/])([1-9]\d{0,2})((?:[ \u00a0\u202f]\d{3})+)(?![\d/]|[.,]\d{3}| \d)/g, (_, a, b) => a + b.replace(/\s/g, ''));

/** Small numbers in words, folded. */
export const WORDS = Object.fromEntries(['zero|μηδεν', 'one|ενα|εναν|ενασ|μια', 'two|δυο', 'three|τρια|τρεισ', 'four|τεσσερα|τεσσερισ', 'five|πεντε', 'six|εξι', 'seven|επτα|εφτα', 'eight|οκτω|οχτω', 'nine|εννεα|εννια', 'ten|δεκα', 'eleven|εντεκα', 'twelve|δωδεκα'].flatMap((l, i) => l.split('|').map(w => [w, i])).concat([['fifteen', 15], ['δεκαπεντε', 15], ['twenty', 20], ['εικοσι', 20], ['thirty', 30], ['τριαντα', 30], ['forty', 40], ['σαραντα', 40], ['fifty', 50], ['πενηντα', 50], ['sixty', 60], ['εξηντα', 60], ['seventy', 70], ['εβδομηντα', 70], ['eighty', 80], ['ογδοντα', 80], ['ninety', 90], ['ενενηντα', 90], ['hundred', 100], ['εκατο', 100], ['thousand', 1000], ['χιλια', 1000]]));
/** Words that make the number before them larger, as powers of ten. */
export const SCALE = Object.entries({ 3: 'thousand|χιλιαδεσ', 6: 'million|millions|mn|εκατομμυριο|εκατομμυρια|εκατ', 9: 'billion|billions|bn|δισεκατομμυριο|δισεκατομμυρια|δισ', 12: 'trillion|trillions|τρισεκατομμυρια' }).flatMap(([e, l]) => l.split('|').map(w => [w, +e])).reduce((o, [w, e]) => ({ ...o, [w]: e }), {});
const HALF = { 'μιαμιση': 1.5, 'εναμισι': 1.5, 'εναμιση': 1.5, 'δυομισι': 2.5, 'δυομιση': 2.5, 'τρεισημισι': 3.5, 'τριαμισι': 3.5 }, END = '(?![a-zα-ω\\d])';
/** The amount that a folded text starts with -> { v, rest, typed }, or null. `typed` is false for a word such as "a". */
export function amount(text, o = {}) {
  let s = plain(text).replace(/^(?:the|τα|οι|τισ|τουσ)\s+(?=[\d.,-])/, ''), sign = 1, m, v, typed = true; const cut = n => (s = s.slice(n).trimStart());
  if ((m = /^(?:[-−–]|(?:minus|μειον|πλην)\s)\s*(?=[\d.,])/.exec(s))) { sign = -1; cut(m[0].length); }
  if ((m = /^(?:(\d+)(?:\s+|\s+(?:and|και)\s+))?(\d+)\s*[/⁄]\s*([1-9]\d*)(?![\d/.,])/.exec(s))) { v = +(m[1] || 0) + m[2] / m[3]; cut(m[0].length); }
  else if ((m = new RegExp(`^(${NUM})(?:e([+-]?\\d{1,2})${END})?`).exec(s))) {
    const d = number(m[1], o); if (d == null) return null; v = +(d + 'e' + (m[2] || 0)); cut(m[0].length);
    if ((m = /^(?:and a half|και μισ[οηι]|1\/2)(?![a-zα-ω\d])\s*(?:an?\s)?/.exec(s))) { v += 0.5; cut(m[0].length); }
    if (o.money && (m = new RegExp(`^(k|m|b)${END}`).exec(s))) { v *= { k: 1e3, m: 1e6, b: 1e9 }[m[1]]; cut(1); }
  } else {
    typed = false; if ((m = /^(?:(?:a )?half(?: of)?(?: an?)?|μισ(?:ο|η|οσ|ου))\s/.exec(s))) v = 0.5; else if ((m = /^(?:(?:a )?quarter(?: of)?(?: an?)?|ενα τεταρτο(?: του| τησ)?)\s/.exec(s))) v = 0.25; else if ((m = /^one and a half\s/.exec(s))) v = 1.5;
    else if ((m = /^([a-zα-ω]+)\s/.exec(s)) && (m[1] in HALF || m[1] in WORDS)) v = HALF[m[1]] ?? WORDS[m[1]]; else if ((m = /^an?\s/.exec(s))) v = 1; else return null; cut(m[0].length);
  }
  while ((m = /^([a-zα-ω]+)(?![a-zα-ω\d])/.exec(s)) && m[1] in SCALE) { v = +(v + 'e' + SCALE[m[1]]); if (Number.isNaN(v)) return null; cut(m[0].length); typed = true; }
  return { v: sign * v, rest: s, typed };
}

/** 0.000001234 -> "1.234 × 10^-6". */
export const power = (v, digits = 6) => v.toExponential(digits).replace(/\.?0+e/, 'e').replace('e+', 'e').replace(/e(-?\d+)$/, ' × 10^$1');
/** A number that is written out as far as it is sure, 15 digits at most. */
export const show = v => { const a = Math.abs(v); return a && (a >= 1e15 || a < 1e-6) ? power(v) : (+v.toPrecision(15)).toLocaleString('en-US', { maximumFractionDigits: 10 }); };
