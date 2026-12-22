// Answers that need no page: sums, units, currencies, dates, the time and the weather somewhere, what a word means.
// `instant` only reads the question. The page works out the rest and asks the service that a question needs.
import { pascha } from '../greek-events/feasts.js';
const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').trim(), DAY = 864e5;

// ---------- sums ----------
const FN = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, abs: Math.abs, round: Math.round, exp: Math.exp }, CONST = { pi: Math.PI, π: Math.PI, e: Math.E };
/** "1,200" is twelve hundred, "3,5" is three and a half. */
const number = s => +(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.'));
/** The value of a sum, or null when the text is anything else. Nothing is evaluated as code. */
export function calc(text) {
  let s = fold(text).replace(/=\s*\??$/, ' = '); const told = / = $/.test(s); s = s.replace(/ = $/, '').replace(/^(what('?s| is)|calculate|compute|how much is|ποσο κανει|ποσο ειναι( το)?)\s+/, '').replace(/\?$/, '').trim();
  s = s.replace(/^([\d.,]+)\s*% (?:off|less than) (.+)$/, '($2) - $1%');
  if (!/\d|pi|π/.test(s) || (!told && /^\+?\d+([/.–-]\d+)+$/.test(s))) return null;
  s = s.replace(/[×·]|\btimes\b|\bmultiplied by\b|\bεπι\b/g, '*').replace(/(\d)\s*x\s*(?=\d)/g, '$1*').replace(/÷|\bdivided by\b|\bδια\b/g, '/').replace(/[−–]|\bminus\b/g, '-').replace(/(^|\s)μειον(?=\s)/g, '$1-').replace(/\bplus\b|(^|\s)συν(?=\s)/g, '+').replace(/\*\*/g, '^').replace(/\s*\bsquared\b/g, '^2').replace(/\s*\bcubed\b/g, '^3').replace(/\bsquare root of\b/g, 'sqrt').replace(/\s*\bpercent\b|(\d)\s*τοισ εκατο/g, '$1%').replace(/%\s*(of|του|τησ|των|απο( το)?)\s+/g, '%*');
  const toks = s.match(/\d+(?:[.,]\d+)*(?:e[+-]?\d+)?|[a-zπ]+|[-+*/^%()!]|\S/g) || []; let at = 0, ops = 0; const bad = Symbol('not a sum');
  const eat = t => (toks[at] === t ? (at++, true) : false);
  const atom = () => { const t = toks[at++]; if (t === undefined) throw bad; if (t === '(') { const v = add(); if (!eat(')') && at < toks.length) throw bad; return v; } if (/^\d/.test(t)) { const v = number(t); if (Number.isNaN(v)) throw bad; return v; } if (t in CONST) return CONST[t]; if (t in FN) { ops++; return FN[t](toks[at] === '(' ? atom() : unary()); } throw bad; };
  const post = () => { let v = atom(); while (toks[at] === '!') { at++; ops++; if (v < 0 || v > 170 || v % 1) throw bad; let f = 1; for (let i = 2; i <= v; i++) f *= i; v = f; } return v; };
  const power = () => { const v = post(); if (eat('^')) { ops++; return v ** unary(); } return v; };
  const unary = () => (eat('-') ? -unary() : eat('+') ? unary() : power());
  const share = () => { const v = unary(); if (eat('%')) { ops++; return { v: v / 100, part: true }; } return { v }; };
  const mul = () => { let { v, part } = share(); for (;;) { const t = toks[at]; if (t === '*' || t === '/') { at++; ops++; const r = share().v; v = t === '*' ? v * r : v / r; part = false; } else if (t === '(') { ops++; v *= atom(); part = false; } else return { v, part }; } };
  // 200 + 10% means ten per cent more.
  const add = () => { let { v } = mul(); for (;;) { const t = toks[at]; if (t !== '+' && t !== '-') return v; at++; ops++; const r = mul(), d = r.part ? v * r.v : r.v; v = t === '+' ? v + d : v - d; } };
  try { const v = add(); return at === toks.length && ops && Number.isFinite(v) ? v : null; } catch (x) { if (x === bad) return null; throw x; }
}
export const show = v => { const a = Math.abs(v); if (a && (a >= 1e15 || a < 1e-6)) return v.toExponential(6).replace(/\.?0+e/, 'e').replace('e+', 'e').replace(/e(-?\d+)$/, ' × 10^$1'); return (+v.toPrecision(12)).toLocaleString('en-US', { maximumFractionDigits: 10 }); };

// ---------- units ----------
const UNITS = {
  length: { mm: [0.001, 'millimeter', 'mm|millimet(re|er)s?|χιλιοστ[αο]'], cm: [0.01, 'centimeter', 'cm|centimet(re|er)s?|εκατοστ[αο]|ποντοι?'], m: [1, 'meter', 'm|met(re|er)s?|μετρ[αο]'], km: [1000, 'kilometer', 'km|kms|kilomet(re|er)s?|χιλιομετρ[αο]|χλμ'], in: [0.0254, 'inch', 'in|inch|inches|ιντσ(α|εσ)|"'], ft: [0.3048, 'foot', "ft|foot|feet|ποδι?α?|'"], yd: [0.9144, 'yard', 'yd|yards?|γιαρδ(α|εσ)'], mi: [1609.344, 'mile', 'mi|miles?|μιλι(α|ων)?'], nmi: [1852, 'nautical mile', 'nmi|nautical miles?|ναυτικ[αο] μιλι[αο]'] },
  mass: { mg: [1e-6, 'milligram', 'mg|milligrams?'], g: [0.001, 'gram', 'g|gr|grams?|γραμμαρι[αο]|γρ'], kg: [1, 'kilogram', 'kg|kgs|kilos?|kilograms?|κιλ[αο]'], t: [1000, 'tonne', 't|tonnes?|tons?|τονο[ιυσ]*'], oz: [0.028349523125, 'ounce', 'oz|ounces?|ουγγι[αε]σ?'], lb: [0.45359237, 'pound', 'lbs?|pounds?|λιβρ(α|εσ)'], st: [6.35029318, 'stone', 'stones?'] },
  volume: { ml: [0.001, 'milliliter', 'ml|millilit(re|er)s?'], l: [1, 'liter', 'l|lit(re|er)s?|λιτρ[αο]'], cup: [0.2365882365, 'US cup', 'cups?|φλιτζανι(α)?'], tbsp: [0.01478676478125, 'US tablespoon', 'tbsp|tablespoons?'], tsp: [0.00492892159375, 'US teaspoon', 'tsp|teaspoons?'], floz: [0.0295735295625, 'US fluid ounce', 'fl ?oz|fluid ounces?'], pt: [0.473176473, 'US pint', 'pt|pints?'], gal: [3.785411784, 'US gallon', 'gal|gallons?|γαλονι(α)?'] },
  area: { m2: [1, 'square meter', 'm2|m²|sqm|sq m|square met(re|er)s?|τετραγωνικ[αο]|τ\\.?μ\\.?'], km2: [1e6, 'square kilometer', 'km2|km²|square kilomet(re|er)s?'], ft2: [0.09290304, 'square foot', 'ft2|ft²|sq ?ft|square (feet|foot)'], acre: [4046.8564224, 'acre', 'acres?'], ha: [1e4, 'hectare', 'ha|hectares?|εκταρι[αο]'], str: [1000, 'stremma', 'stremma(ta)?|στρεμμα(τα)?'] },
  speed: { kmh: [1 / 3.6, 'km/h', 'km/?h|kph|kmh|χλμ/?ω'], mph: [0.44704, 'mph', 'mph|miles per hour'], ms: [1, 'm/s', 'm/s|met(re|er)s per second'], kn: [1852 / 3600, 'knot', 'kn|kts?|knots?|κομβ(οι|ων)'] },
  time: { s: [1, 'second', 's|secs?|seconds?|δευτερολεπτ[αο]'], min: [60, 'minute', 'mins?|minutes?|λεπτ[αο]'], h: [3600, 'hour', 'h|hrs?|hours?|ωρ(α|εσ)'], d: [86400, 'day', 'days?|η?μερ(α|εσ)'], wk: [604800, 'week', 'weeks?|εβδομαδ(α|εσ)'] },
  data: { kb: [1e3, 'kilobyte', 'kb|kilobytes?'], mb: [1e6, 'megabyte', 'mb|megabytes?'], gb: [1e9, 'gigabyte', 'gb|gigabytes?'], tb: [1e12, 'terabyte', 'tb|terabytes?'], mib: [1048576, 'mebibyte', 'mib|mebibytes?'], gib: [1073741824, 'gibibyte', 'gib|gibibytes?'], mbit: [125000, 'megabit', 'mbit|megabits?'] },
  energy: { j: [1, 'joule', 'j|joules?'], kj: [1000, 'kilojoule', 'kj|kilojoules?'], kcal: [4184, 'kilocalorie', 'kcal|calories|kilocalories?|θερμιδεσ'], kwh: [3.6e6, 'kilowatt hour', 'kwh|kilowatt hours?|κιλοβατωρ(α|εσ)'] },
  power: { w: [1, 'watt', 'w|watts?'], kw: [1000, 'kilowatt', 'kw|kilowatts?'], hp: [735.49875, 'metric horsepower', 'hp|ps|horsepower|ιππο[ιυσ]*'] },
  pressure: { bar: [1e5, 'bar', 'bars?'], psi: [6894.757293168, 'psi', 'psi'], atm: [101325, 'atmosphere', 'atm|atmospheres?'], hpa: [100, 'hectopascal', 'hpa|mbar|millibars?'] },
  temperature: { c: [0, '°C', '(degrees? )?(c|celsius|κελσιου)|°c|βαθμ(ουσ|οι) κελσιου'], f: [0, '°F', '(degrees? )?(f|fahrenheit|φαρεναιτ)|°f|βαθμ(ουσ|οι) φαρεναιτ'], k: [0, 'K', 'k|kelvins?'] },
};
const byName = Object.entries(UNITS).flatMap(([kind, l]) => Object.entries(l).map(([id, [f, name, re]]) => ({ kind, id, f, name, re: new RegExp(`^(${re})$`) }))), PLAIN = /^(°|US |km\/h|mph|m\/s|psi|K$)/;
const unit = s => byName.filter(u => u.re.test(s)), plural = (u, v) => (/^(°.|K|km\/h|mph|m\/s|psi)$/.test(u.name) ? u.name : v === 1 ? u.name : u.name === 'foot' ? 'feet' : u.name === 'square foot' ? 'square feet' : u.name === 'inch' ? 'inches' : u.name === 'stremma' ? 'stremmata' : /horsepower|stone$/.test(u.name) ? u.name : u.name + 's');
const heat = (v, a, b) => { const c = a === 'c' ? v : a === 'f' ? (v - 32) / 1.8 : v - 273.15; return b === 'c' ? c : b === 'f' ? c * 1.8 + 32 : c + 273.15; };
const N = '(-?\\d+(?:[.,]\\d+)*)', TO = '(?:in|to|into|as|σε|=)';
function parts(s) {
  let m; s = s.replace(/^(convert|what('?s| is)|how much is|ποσο ειναι|ποσα ειναι)\s+/, '').replace(/\s*\?$/, '');
  if ((m = new RegExp(`^(?:how many|ποσ(?:α|εσ|οι)) (.+?) (?:are |is |there are )?(?:in|εχει|ειναι|εχουν) (?:(an?|one|ενα|μια|the)|${N}) (.+)$`).exec(s))) return { v: m[3] ? number(m[3]) : 1, from: m[4], to: m[1] };
  if ((m = new RegExp(`^${N}\\s*(?:ft|feet|foot|')\\s*${N}\\s*(?:in|inch|inches|")?\\s+${TO}\\s+(.+)$`).exec(s)) && unit(m[3]).some(u => u.kind === 'length')) return { v: number(m[1]) + number(m[2]) / 12, from: 'ft', to: m[3], said: `${m[1]} ft ${m[2]} in` };
  if ((m = new RegExp(`^${N}\\s*(.+?)\\s+${TO}\\s+(.+)$`).exec(s))) return { v: number(m[1]), from: m[2], to: m[3] };
  return null;
}
/** "5 miles in km" -> the value and both names. */
export function convert(text) {
  const p = parts(fold(text)); if (!p) return null; for (const a of unit(p.from)) for (const b of unit(p.to)) if (a.kind === b.kind && a.id !== b.id) { const r = a.kind === 'temperature' ? heat(p.v, a.id, b.id) : p.v * a.f / b.f, sep = u => (u.name.startsWith('°') ? '' : ' '), num = x => (+x.toPrecision(6)).toLocaleString('en-US', { maximumFractionDigits: 8 }); return { value: r, from: p.said || num(p.v) + sep(a) + plural(a, p.v), to: num(r) + sep(b) + plural(b, +r.toPrecision(6)), back: `${+r.toPrecision(6)} ${plural(b, 2)} in ${plural(a, 2)}` }; }
  return null;
}

// ---------- money ----------
const COINS = { USD: '\\$|usd|(us |american )?dollars?|δολαρι(α|ο)', EUR: '€|eur|euros?|ευρω', GBP: '£|gbp|(british )?pounds?( sterling)?|sterling|λιρεσ αγγλιασ|στερλιν(α|εσ)', JPY: '¥|jpy|(japanese )?yen|γιεν', CHF: 'chf|swiss francs?|ελβετικ[αο] φραγκ[αο]', CAD: 'cad|canadian dollars?|δολαρια καναδα', AUD: 'aud|australian dollars?|δολαρια αυστραλιασ', NZD: 'nzd|new zealand dollars?', SEK: 'sek|swedish (krona|kronor|crowns?)', NOK: 'nok|norwegian (krone|kroner|crowns?)', DKK: 'dkk|danish (krone|kroner|crowns?)', PLN: 'pln|zlot(y|ys|ych)', CZK: 'czk|czech (koruna|korunas|crowns?)', HUF: 'huf|forints?', RON: 'ron|(romanian )?(leu|lei)', TRY: 'try|(turkish )?liras?|τουρκικ(η|εσ) λιρ(α|εσ)', ILS: 'ils|shekels?', CNY: 'cny|rmb|(chinese )?yuan|renminbi|γουαν', INR: 'inr|(indian )?rupees?|ρουπι(α|εσ)', BRL: 'brl|(brazilian )?(real|reais)', MXN: 'mxn|(mexican )?pesos?', ZAR: 'zar|(south african )?rand', KRW: 'krw|(korean )?won', SGD: 'sgd|singapore dollars?', HKD: 'hkd|hong kong dollars?', THB: 'thb|(thai )?baht', ISK: 'isk|icelandic (krona|kronur)' };
const coins = Object.entries(COINS).map(([id, re]) => [id, new RegExp(`^(${re})$`)]), coin = s => coins.find(([, re]) => re.test(s.trim()))?.[0];
export function money(text) {
  const s = fold(text).replace(/^(convert|what('?s| is)|how much is|how much are|ποσο ειναι|ποσα ειναι)\s+/, '').replace(/\s*\?$/, ''); let m, a, b, v = 1;
  if ((m = new RegExp(`^([$€£¥])\\s*${N}\\s+${TO}\\s+(.+)$`).exec(s))) { a = coin(m[1]); v = number(m[2]); b = coin(m[3]); }
  else if ((m = new RegExp(`^${N}\\s*(.+?)\\s+${TO}\\s+(.+)$`).exec(s))) { v = number(m[1]); a = coin(m[2]); b = coin(m[3]); }
  else if ((m = new RegExp(`^(.+?)\\s+(?:to|in|σε)\\s+(.+?)(?: (?:rate|exchange rate|ισοτιμια))?$`).exec(s)) || (m = /^([a-z]{3})\s*\/\s*([a-z]{3})$/.exec(s))) { a = coin(m[1]); b = coin(m[2]); }
  return a && b && a !== b && v > 0 ? { v, from: a, to: b } : null;
}

// ---------- dates ----------
const MONTHS = [/^(jan|january|ιανουαριου|γεναρη)$/, /^(feb|february|φεβρουαριου|φλεβαρη)$/, /^(mar|march|μαρτιου|μαρτη)$/, /^(apr|april|απριλιου|απριλη)$/, /^(may|μαιου|μαη)$/, /^(jun|june|ιουνιου|ιουνη)$/, /^(jul|july|ιουλιου|ιουλη)$/, /^(aug|august|αυγουστου)$/, /^(sep|sept|september|σεπτεμβριου|σεπτεμβρη)$/, /^(oct|october|οκτωβριου|οκτωβρη)$/, /^(nov|november|νοεμβριου|νοεμβρη)$/, /^(dec|december|δεκεμβριου|δεκεμβρη)$/], utc = s => Date.parse(s + 'T00:00Z'), iso = ms => new Date(ms).toISOString().slice(0, 10);
/** Easter of the Western churches, by the Gregorian computus. */
export function western(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114; return iso(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1)); }
const FIXED = [[/^(christmas( day)?|(τα )?χριστουγεννα)$/, '12-25', 'Christmas'], [/^(christmas eve|παραμονη χριστουγεννων)$/, '12-24', 'Christmas Eve'], [/^(new year('?s)?( day)?|(την )?πρωτοχρονια)$/, '01-01', 'New Year’s Day'], [/^(new year('?s)? eve|παραμονη πρωτοχρονιασ)$/, '12-31', 'New Year’s Eve'], [/^(valentine('?s)?( day)?|(του )?αγιου βαλεντινου)$/, '02-14', 'Valentine’s Day'], [/^(halloween)$/, '10-31', 'Halloween'], [/^((τον )?δεκαπενταυγουστο(σ)?)$/, '08-15', 'the Dormition, 15 August'], [/^(ohi day|(την )?28η? οκτωβριου)$/, '10-28', 'Ohi Day'], [/^((την )?25η? μαρτιου|greek independence day)$/, '03-25', 'Greek Independence Day']];
/** A day named in words, as the next one from today when it has no year. */
function named(s, today) {
  const y0 = +today.slice(0, 4), ahead = f => [0, 1].map(k => f(y0 + k)).find(d => d >= today); let m;
  if (/^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(utc(s)) && iso(utc(s)) === s) return { date: s, name: '' };
  const year = /\s+(\d{4})$/.exec(s)?.[1], t = s.replace(/,?\s+\d{4}$/, '').replace(/^the\s+/, ''), pick = f => (year ? f(+year) : ahead(f));
  if (/^((greek |orthodox )+easter|(το )?(ορθοδοξο )?πασχα|pascha)$/.test(t)) return { date: pick(pascha), name: 'Orthodox Easter' }; if (/^((western |catholic )?easter( sunday)?|(το )?(καθολικο πασχα|πασχα των καθολικων))$/.test(t)) return { date: pick(western), name: 'Easter in the Western churches' };
  for (const [re, md, name] of FIXED) if (re.test(t)) return { date: pick(y => `${y}-${md}`), name };
  if ((m = /^(\d{1,2})(?:st|nd|rd|th|η)?\s+(?:of\s+)?([a-zα-ω]+)$/.exec(t)) || ((m = /^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?$/.exec(t)) && (m = [0, m[2], m[1]]))) { const k = MONTHS.findIndex(r => r.test(m[2])); if (k < 0) return null; const f = y => `${y}-${String(k + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`, d = pick(f); return d && iso(utc(d)) === d ? { date: d, name: '' } : null; }
  return null;
}
export function dates(text, today) {
  const s = fold(text).replace(/[?’]/g, c => (c === '?' ? '' : "'")).trim(); let m;
  if ((m = /^(?:how many )?days (?:until|till|to|before|since) (.+)$/.exec(s)) || (m = /^(?:how long|countdown) (?:until|till|to) (.+)$/.exec(s)) || (m = /^ποσε[σ] (?:η?μερεσ) (?:μεχρι|μενουν μεχρι|ωσ|για|απο) (?:τισ |την |τη |το |τα |τον )?(.+)$/.exec(s))) { const d = named(m[1], today); return d && { kind: 'days', ...d, days: Math.round((utc(d.date) - utc(today)) / DAY) }; }
  if ((m = /^(?:when is|when's|date of|what day is|ποτε (?:ειναι|πεφτει|εχουμε)(?: φετοσ)?)\s+(.+)$/.exec(s)) || (m = /^((?:(?:greek|orthodox|western|catholic) )*easter(?: sunday)?(?: \d{4})?|(?:ορθοδοξο )?πασχα(?: \d{4})?)$/.exec(s))) {
    const plain = /^(?:το )?(?:easter(?: sunday)?|πασχα)(?: (\d{4}))?$/.exec(m[1]); if (plain) { const y = plain[1] ? +plain[1] : [0, 1].map(k => +today.slice(0, 4) + k).find(x => pascha(x) >= today); return y >= 1583 && y <= 4099 ? { kind: 'easter', year: y, orthodox: pascha(y), western: western(y) } : null; }
    const d = named(m[1].replace(/^(το|τα|την|η) /, ''), today); return d?.date ? { kind: 'days', ...d, days: Math.round((utc(d.date) - utc(today)) / DAY) } : null;
  }
  return null;
}

// ---------- places and words ----------
const AT = '(?:στην |στη |στον |στο |στισ |στα |στουσ |σε )?', clean = s => s.replace(/^the /i, '').replace(/[?!.,]+$/, '').replace(/\s+(now|right now|today|tomorrow|τώρα|σήμερα|αύριο)$/i, '').trim();
/** The question behind a search, or null. `today` is the visitor's own date, YYYY-MM-DD. */
export function instant(text, today) {
  const q = text.trim().replace(/\s+/g, ' '); if (!q || q.length > 90) return null; let v, m;
  if ((v = calc(q)) != null) return { kind: 'sum', value: v, text: q.replace(/\s*=?\s*\??$/, '') }; if ((v = convert(q))) return { kind: 'unit', ...v }; if ((v = money(q))) return { kind: 'money', ...v }; if ((v = dates(q, today))) return v;
  // The words of a place keep their accents and capitals, so match on a folded copy and cut the original at the same spot.
  const f = [...q].map(c => fold(c) || c).join(''), tail = part => { const i = f.lastIndexOf(part); return clean(f.length === q.length && i >= 0 ? q.slice(i, i + part.length) : part); };
  if ((m = /^(?:what(?:'s| is) the )?(?:current |local )?time(?: is it)?(?: now| right now)? (?:in|at) (.+)$/.exec(f)) || (m = /^what time is it (?:now )?in (.+)$/.exec(f)) || (m = new RegExp(`^(?:τι )?ωρα (?:ειναι )?(?:τωρα )?${AT}(.+)$`).exec(f))) { const p = tail(m[1]); if (p.length > 1 && !/^(ειναι|τωρα)$/.test(fold(p))) return { kind: 'time', place: p }; }
  if (/^(weather|weather forecast|the weather|καιροσ|ο καιροσ)( today| tomorrow| now| σημερα| αυριο)?$/.test(f)) return { kind: 'weather', place: '' };
  if ((m = /^(?:what(?:'s| is) the |how is the )?(?:weather|weather forecast|forecast|temperature)(?: like)?(?: today| tomorrow| now)?(?: in| for| at)? (.+)$/.exec(f)) || (m = new RegExp(`^(?:ο |τι )?(?:καιρ(?:οσ|ο)|θερμοκρασια)(?: κανει| εχει)?(?: σημερα| αυριο)? ${AT}(.+)$`).exec(f))) { const p = tail(m[1]); if (p.length > 1 && !/^(forecast|report|map|radar|station|balloon|vane|app|of|and|today|tomorrow)\b/.test(fold(p))) return { kind: 'weather', place: p }; }
  if ((m = /^(.+?) weather(?: forecast)?(?: today| tomorrow| now)?$/.exec(f))) { const p = tail(m[1]); if (p.length > 2) return { kind: 'weather', place: p, loose: true }; }
  if ((m = /^(?:define|definition of|meaning of|what is the meaning of|τι σημαινει|τι θα πει|ορισμοσ) (?:the word |η λεξη )?(.+)$/.exec(f)) || (m = /^what does (.+?) mean$/.exec(f.replace(/\?$/, ''))) || (m = /^(.+?) (?:definition|meaning)$/.exec(f))) { const w = tail(m[1]).replace(/^["“«]|["”»]$/g, ''); if (w && w.split(' ').length < 4) return { kind: 'word', word: w }; }
  return null;
}

// ---------- weather codes ----------
const SKY = { 0: ['Clear', '☀️', '🌙'], 1: ['Mostly clear', '🌤️', '🌙'], 2: ['Partly cloudy', '⛅', '☁️'], 3: ['Overcast', '☁️'], 45: ['Fog', '🌫️'], 48: ['Freezing fog', '🌫️'], 51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Heavy drizzle', '🌧️'], 56: ['Freezing drizzle', '🌧️'], 57: ['Freezing drizzle', '🌧️'], 61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'], 66: ['Freezing rain', '🌧️'], 67: ['Freezing rain', '🌧️'], 71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '❄️'], 77: ['Snow grains', '🌨️'], 80: ['Light showers', '🌦️'], 81: ['Showers', '🌧️'], 82: ['Heavy showers', '🌧️'], 85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'], 95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm with hail', '⛈️'], 99: ['Thunderstorm with hail', '⛈️'] };
export const sky = (code, day = 1) => { const s = SKY[code]; return s ? { text: s[0], icon: (!day && s[2]) || s[1] } : { text: '', icon: '' }; };
export const fahrenheit = c => Math.round(c * 1.8 + 32);
