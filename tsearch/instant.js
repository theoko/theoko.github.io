// Answers that need no page: sums, units, currencies, dates, the time and the weather somewhere, what a word means.
// `instant` only reads the question. The page works out the rest and asks the service that a question needs.
// Sums are in sums.js, units in units.js, days in calendar.js; amounts are read in figures.js.
import { amount, fold, greek } from './figures.js';
import { sum } from './sums.js';
import { convert } from './units.js';
import { dates } from './calendar.js'; import { cityTime, zones } from './zones.js';
export { show } from './figures.js'; export { calc } from './sums.js'; export { convert } from './units.js'; export { dates, western } from './calendar.js';

// ---------- money ----------
const COINS = { USD: '\\$|usd|(us |american )?dollars?|δολαρι(α|ο|ου|ων)', EUR: '€|eur|euros?|ευρω', GBP: '£|gbp|(british )?pounds?( sterling)?|sterling|(βρετανικ(η|εσ) |αγγλικ(η|εσ) )?λιρ(α|εσ|ασ)( αγγλιασ| στερλινα| στερλινεσ)?|στερλιν(α|εσ|ασ)', JPY: '¥|jpy|(japanese )?yen|(ιαπωνικ(ο|α) )?γιεν', CHF: 'chf|swiss francs?|ελβετικ(ο|α|ου) φραγκ(ο|α|ου)', CAD: 'cad|canadian dollars?|δολαρια καναδα|καναδικ(ο|α) δολαρι(ο|α)', AUD: 'aud|australian dollars?|δολαρια αυστραλιασ|αυστραλιανα δολαρια', NZD: 'nzd|new zealand dollars?', SEK: 'sek|swedish (krona|kronor|crowns?)', NOK: 'nok|norwegian (krone|kroner|crowns?)', DKK: 'dkk|danish (krone|kroner|crowns?)', PLN: 'pln|zlot(y|ys|ych)', CZK: 'czk|czech (koruna|korunas|crowns?)', HUF: 'huf|forints?', RON: 'ron|(romanian )?(leu|lei)', TRY: 'try|(turkish )?liras?|τουρκικ(η|εσ|ησ) λιρ(α|εσ|ασ)|λιρεσ τουρκιασ', ILS: 'ils|shekels?', CNY: 'cny|rmb|(chinese )?yuan|renminbi|(κινεζικ(ο|α) )?γιουαν|γουαν', INR: 'inr|(indian )?rupees?|ρουπι(α|εσ)', BRL: 'brl|(brazilian )?(real|reais)', MXN: 'mxn|(mexican )?pesos?', ZAR: 'zar|(south african )?rand', KRW: 'krw|(korean )?won', SGD: 'sgd|singapore dollars?', HKD: 'hkd|hong kong dollars?', THB: 'thb|(thai )?baht', ISK: 'isk|icelandic (krona|kronur)' };
const coins = Object.entries(COINS).map(([id, re]) => [id, new RegExp(`^(${re})$`)]), coin = s => coins.find(([, re]) => re.test(s.trim()))?.[0];
// Currencies that the euro has replaced: units for one euro at the rate that was fixed for good, the name, with a plural that is not regular, and how people write it. https://www.bde.es/wbe/en/sobre-banco/actividad-europea/eurosistema-sebc/historia-eurosistema/euro/tipos-irrevocables/
const GONE = { GRD: ['340.750', 'drachma', 'grd|(greek )?drachmas?|(greek )?drachmae|(ελληνικ(η|εσ) )?δραχμ(η|εσ|ων)|δρχ'], DEM: ['1.95583', 'German mark', 'dem|(german |deutsche ?)?marks?|(γερμανικ(ο|α) )?μαρκ(ο|α)'], FRF: ['6.55957', 'French franc', 'frf|french francs?|γαλλικ(ο|α) φραγκ(ο|α)'], ITL: ['1936.27', 'Italian lira|Italian lire', 'itl|italian lir[ae]s?|lire|(ιταλικ(η|εσ) )?λιρετ(α|εσ)|ιταλικ(η|εσ) λιρ(α|εσ)'], ESP: ['166.386', 'Spanish peseta', 'esp|(spanish )?pesetas?|πεσετ(α|εσ)'], CYP: ['0.585274', 'Cypriot pound', 'cyp|cypr(us|iot) pounds?|κυπριακ(η|εσ) λιρ(α|εσ)|λιρ(α|εσ) κυπρου'], ATS: ['13.7603', 'Austrian schilling', 'ats|austrian schillings?|(αυστριακ(ο|α) )?σελινι(α)?'], BEF: ['40.3399', 'Belgian franc', 'bef|belgian francs?|βελγικ(ο|α) φραγκ(ο|α)'], NLG: ['2.20371', 'Dutch guilder', 'nlg|(dutch )?guilders?|φιορινι(α)?'], PTE: ['200.482', 'Portuguese escudo', 'pte|(portuguese )?escudos?'], FIM: ['5.94573', 'Finnish mark', 'fim|finnish (marks?|markka)|markka'], IEP: ['0.787564', 'Irish pound', 'iep|irish (pounds?|punts?)'], SIT: ['239.640', 'Slovenian tolar', '(slovenian )?tolars?'], SKK: ['30.1260', 'Slovak koruna', 'skk|slovak (koruna|korunas|crowns?)'], EEK: ['15.6466', 'Estonian kroon', 'eek|(estonian )?kroons?'], LVL: ['0.702804', 'Latvian lats|Latvian lats', 'lvl|(latvian )?lats'], LTL: ['3.45280', 'Lithuanian litas|Lithuanian litas', 'ltl|(lithuanian )?litas'], MTL: ['0.429300', 'Maltese lira|Maltese liri', 'mtl|maltese lir[ai]'], HRK: ['7.53450', 'Croatian kuna|Croatian kuna', 'hrk|(croatian )?kunas?|κουν(α|εσ)'], BGN: ['1.95583', 'Bulgarian lev|Bulgarian leva', 'bgn|(bulgarian )?(lev|leva|levs)|(βουλγαρικ(ο|α) )?λεβα?'] };
const gone = Object.entries(GONE).map(([id, [rate, name, re]]) => [id, new RegExp(`^(${re})$`), +rate, name, rate]), ANY = s => coin(s) || gone.find(([, re]) => re.test(s.trim()))?.[0];
const ASKS = '(?:how (?:many|much)|ποσα|ποσεσ|ποσο)', IS = '(?:is|are|in|make|ειναι|κανουν|εχουν|εχει|στα)';
/** "50 pounds in dollars" -> { v, from, to }, for the page to ask today's rate; null when the text is about something else. */
export function money(text) {
  const s = fold(text).replace(/[\s?;]+$/, '').replace(/^(convert|what('?s| is)|how much (is|are)|ποσο (ειναι|κανουν|κανει)|ποσα ειναι)\s+/, ''), o = { greek: greek(s), money: true }; let m;
  const made = (v, a, b) => (a && b && a !== b && v > 0 ? { v, from: a, to: b } : null), get = t => { const sign = /^[$€£¥]/.exec(t), x = amount(sign ? t.slice(1).trim() : t + ' ', o); return x && x.v > 0 && (sign ? !x.rest : x.rest) ? { v: x.v, id: sign ? coin(sign[0]) : ANY(x.rest) } : null; };
  // "how many euros is 100 dollars"
  if ((m = new RegExp(`^${ASKS} (.+?) ${IS} (.+)$`).exec(s))) { const x = get(m[2]); if (x) return made(x.v, x.id, ANY(m[1])); }
  for (const c of [...s.matchAll(/ (?:in|to|into|as|σε)(?= )|=/g)].reverse()) { const a = s.slice(0, c.index).trim(), b = ANY(s.slice(c.index + c[0].length).replace(/ (?:exchange )?rate$| ισοτιμια$/, '')), x = b && (get(a) || (c[0] === '=' ? null : { v: 1, id: ANY(a.replace(/^(?:an?|one|ενα|μια) /, '')) })); if (x?.id) return made(x.v, x.id, b); }
  // "eur/usd", "eurusd", "eur usd rate", "ισοτιμία ευρώ δολαρίου"
  const rate = s.replace(/^(?:exchange rate|rate|ισοτιμια)(?: of)? | (?:exchange )?rate$| ισοτιμια$/g, ''), l = rate !== s ? rate.split(/\s*[/-]\s*|\s+(?:(?:προσ|to|in|σε|and|και)\s+)?/) : (m = /^([a-z]{3})\s*[/ ]?\s*([a-z]{3})$/.exec(s)) ? [m[1], m[2]] : [];
  if (rate !== s) { for (let i = 1; i < l.length; i++) { const r = made(1, ANY(l.slice(0, i).join(' ')), ANY(l.slice(i).join(' '))); if (r) return r; } return null; }
  return l.length && [...l].every(x => x.toUpperCase() in COINS) ? made(1, coin(l[0]), coin(l[1])) : null;
}
/** Drachmas and the other currencies that the euro has replaced: an answer like those for units, with no rate to ask for. Null for money that is still in use on both sides. */
export function fixed({ v, from, to }) {
  const old = id => gone.find(([x]) => x === id), a = old(from), b = old(to); if (!a && !b) return null; if ((!a && from !== 'EUR') || (!b && to !== 'EUR')) return null;
  const value = v / (a?.[2] ?? 1) * (b?.[2] ?? 1), name = (l, one) => { const [x, more = x + 's'] = (l ? l[3] : 'euro').split('|'); return one ? x : more; }, many = (n, l) => { const x = +n.toFixed(n < 1 ? 4 : 2); return `${x.toLocaleString('en-US', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 4 })} ${name(l, x === 1)}`; };
  return { value, from: many(v, a), to: many(value, b), back: `${+value.toPrecision(12)} ${name(b)} in ${name(a)}`, note: `${[a, b].filter(Boolean).map(l => `${l[4].replace(/\.?0+$/, '')} ${name(l)} to the euro`).join(' and ')}, the rate fixed for good when the euro came. It does not count inflation since then.` };
}

// ---------- places and words ----------
const AT = '(?:στην |στη |στον |στο |στισ |στα |στουσ |σε )?', clean = s => s.replace(/^the /i, '').replace(/[?!.,]+$/, '').replace(/\s+(now|right now|today|tomorrow|τώρα|σήμερα|αύριο)$/i, '').trim();
/** The question behind a search, or null. `today` is the visitor's own date, YYYY-MM-DD. */
export function instant(text, today) {
  const q = text.trim().replace(/\s+/g, ' ').replace(/\s*[;\u037e]+$/, ''); if (!q || q.length > 90) return null; let v, m;
  if ((v = sum(q))) { const { text: shown, ...x } = v; return { kind: 'sum', ...x, shown, text: q.replace(/\s*=?\s*\??$/, '') }; } if ((v = convert(q))) return { kind: 'unit', ...v }; if ((v = money(q))) return (m = fixed(v)) ? { kind: 'unit', ...m } : v.from in GONE || v.to in GONE ? null : { kind: 'money', ...v }; if ((v = dates(q, today))) return v; if ((v = zones(q))) return v;
  // The words of a place keep their accents and capitals, so match on a folded copy and cut the original at the same spot.
  const f = [...q].map(c => fold(c) || c).join(''), tail = part => { const i = f.lastIndexOf(part); return clean(f.length === q.length && i >= 0 ? q.slice(i, i + part.length) : part); };
  if ((m = /^(?:what(?:'s| is) the )?(?:current |local )?time(?: is it)?(?: now| right now)? (?:in|at) (.+)$/.exec(f)) || (m = /^what time is it (?:now )?in (.+)$/.exec(f)) || (m = new RegExp(`^(?:τι )?ωρα (?:ειναι )?(?:τωρα )?${AT}(.+)$`).exec(f))) { const p = tail(m[1]); if (p.length > 1 && !/^(ειναι|τωρα)$/.test(fold(p))) return { kind: 'time', place: p }; }
  if (cityTime(f)) return { kind: 'time', place: tail(cityTime(f)) };
  if (/^(weather|weather forecast|the weather|καιροσ|ο καιροσ)( today| tomorrow| now| σημερα| αυριο)?$/.test(f)) return { kind: 'weather', place: '' };
  if ((m = /^(?:what(?:'s| is) the |how is the )?(?:weather|weather forecast|forecast|temperature)(?: like)?(?: today| tomorrow| now)?(?: in| for| at)? (.+)$/.exec(f)) || (m = new RegExp(`^(?:ο |τι )?(?:καιρ(?:οσ|ο)|θερμοκρασια)(?: κανει| εχει)?(?: σημερα| αυριο)? ${AT}(.+)$`).exec(f))) { const p = tail(m[1]); if (p.length > 1 && !/^(forecast\w*|reports?|maps?|radar|satellites?|stations?|balloons?|vanes?|apps?|lore|derivatives?|fronts?|warnings?|patterns?|control|modification|channel|is|of|and|or|today|tomorrow)\b/.test(fold(p))) return { kind: 'weather', place: p }; }
  if ((m = /^(.+?) weather(?: forecast)?(?: today| tomorrow| now)?$/.exec(f))) { const p = tail(m[1]); if (p.length > 2) return { kind: 'weather', place: p, loose: true }; }
  if ((m = /^(?:define|definition of|meaning of|what is the meaning of|τι σημαινει|τι θα πει|ορισμοσ) (?:the word |η λεξη )?(.+)$/.exec(f)) || (m = /^what does (.+?) mean$/.exec(f.replace(/\?$/, ''))) || (m = /^(.+?) (?:definition|meaning)$/.exec(f))) { const w = tail(m[1]).replace(/^["“«]|["”»]$/g, ''); if (w && w.split(' ').length < 4) return { kind: 'word', word: w }; }
  return null;
}

// ---------- weather codes ----------
const SKY = { 0: ['Clear', '☀️', '🌙'], 1: ['Mostly clear', '🌤️', '🌙'], 2: ['Partly cloudy', '⛅', '☁️'], 3: ['Overcast', '☁️'], 45: ['Fog', '🌫️'], 48: ['Freezing fog', '🌫️'], 51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Heavy drizzle', '🌧️'], 56: ['Freezing drizzle', '🌧️'], 57: ['Freezing drizzle', '🌧️'], 61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'], 66: ['Freezing rain', '🌧️'], 67: ['Freezing rain', '🌧️'], 71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '❄️'], 77: ['Snow grains', '🌨️'], 80: ['Light showers', '🌦️'], 81: ['Showers', '🌧️'], 82: ['Heavy showers', '🌧️'], 85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'], 95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm with hail', '⛈️'], 99: ['Thunderstorm with hail', '⛈️'] };
export const sky = (code, day = 1) => { const s = SKY[code]; return s ? { text: s[0], icon: (!day && s[2]) || s[1] } : { text: '', icon: '' }; };
export const fahrenheit = c => Math.round(c * 1.8 + 32);
