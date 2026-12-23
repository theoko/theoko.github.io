// "5 miles in km", "5 ft 10 in cm", "πόσα τετραγωνικά είναι ένα στρέμμα", "6 μποφόρ σε χλμ/ω". No DOM.
import { amount, fold, greek, power } from './figures.js';

// Each unit: [how many of the first unit of its kind, name, how people write it (folded), a remark for a name with two meanings].
const m = 'met(?:re|er)s?', M = 'μετρ(?:ο|α|ου|ων)', SQ = 'square |sq\\.? ?', CU = 'cubic |cu\\.? ?', TM = 'τετραγωνικ(?:ο|α|ων|ου) ', KM3 = 'κυβικ(?:ο|α|ων|ου) ', UK = '(?:uk|imperial|british) ';
const UNITS = {
  length: { m: [1, 'meter', `m|μ|${m}|${M}`], km: [1000, 'kilometer', `km|kms|kilo${m}|χιλιο${M}|χλμ`], cm: [0.01, 'centimeter', `cm|cms|centi${m}|εκατοστ(?:ο|α|ου|ων)|ποντο[ιυσ]*|ποντων|εκ`], mm: [0.001, 'millimeter', `mm|milli${m}|χιλιοστ(?:ο|α|ου|ων)`], dm: [0.1, 'decimeter', `dm|deci${m}`], um: [1e-6, 'micrometer', `um|µm|μm|micro${m}|microns?|μικρα`], nm: [1e-9, 'nanometer', `nm|nano${m}`], in: [0.0254, 'inch', 'in|inch|inches|ιντσ(?:α|εσ|ων)|"|″|\'\''], ft: [0.3048, 'foot', "ft|foot|feet|ποδι(?:α|ων)?|'|′"], yd: [0.9144, 'yard', 'yd|yds|yards?|γιαρδ(?:α|εσ)'], mi: [1609.344, 'mile', 'mi|miles?|μιλι(?:α|ων|ου)?|μιλι'], nmi: [1852, 'nautical mile', 'nmi|nautical miles?|ναυτικ(?:ο|α) μιλι(?:α)?'], au: [149597870700, 'astronomical unit', 'au|astronomical units?|αστρονομικ(?:η|εσ) μοναδ(?:α|εσ)'], ly: [9460730472580800, 'light year', 'ly|light[ -]?years?|ετ(?:οσ|η) φωτοσ'] },
  mass: { kg: [1, 'kilogram', 'kg|kgs|kilos?|kilograms?|κιλ(?:ο|α|ου|ων)|χιλιογραμμ(?:ο|α)|κγ'], g: [0.001, 'gram', 'g|gr|gm|grams?|grammes?|γραμμαρι(?:ο|α|ων)|γρ'], mg: [1e-6, 'milligram', 'mg|milligrams?|μιλιγκραμ|χιλιοστογραμμ(?:ο|α)'], ug: [1e-9, 'microgram', 'ug|µg|μg|mcg|micrograms?|μικρογραμμαρι(?:ο|α)'], t: [1000, 'tonne', 't|tonnes?|tons?|metric tons?|τονο[ιυσ]*|τονων', [/^tons?$/, 'A US ton is 907.185 kilograms.']], ust: [907.18474, 'US ton', '(?:us|short) tons?'], ukt: [1016.0469088, 'UK ton', `(?:${UK}|long )tons?`], oz: [0.028349523125, 'ounce', 'oz|ounces?|ουγγι(?:α|εσ)'], lb: [0.45359237, 'pound', 'lbs?|pounds?|λιβρ(?:α|εσ|ων)'], st: [6.35029318, 'stone', 'st|stones?'], ct: [0.0002, 'carat', 'ct|carats?|καρατι(?:α)?'] },
  volume: { l: [1, 'liter', 'l|lit(?:re|er)s?|λιτρ(?:ο|α|ου|ων)|lt'], ml: [0.001, 'milliliter', 'ml|millilit(?:re|er)s?|cc|cm3|cm³|μιλιλιτρ(?:ο|α)|κυβικ(?:ο|α) εκατοστ(?:ο|α)'], cl: [0.01, 'centiliter', 'cl|centilit(?:re|er)s?'], dl: [0.1, 'deciliter', 'dl|decilit(?:re|er)s?'], m3: [1000, 'cubic meter', `m3|m³|cbm|(?:${CU})${m}|(?:${KM3})${M}|κυβικ(?:ο|α)`], ft3: [28.316846592, 'cubic foot', `ft3|ft³|(?:${CU})(?:feet|foot|ft)`], in3: [0.016387064, 'cubic inch', `in3|in³|(?:${CU})(?:inch|inches|in)`], cup: [0.2365882365, 'US cup', '(?:us )?cups?|φλιτζανι(?:α)?|κουπ(?:α|εσ)', [/^(cup|φλ|κουπ)/, 'A metric cup is 250 milliliters.']], tbsp: [0.01478676478125, 'US tablespoon', '(?:us )?(?:tbsps?|tablespoons?)|κουταλι(?:α|εσ)(?: (?:τησ )?σουπασ)?', [/^(κουτ|table|tbsp)/, 'A metric tablespoon is 15 milliliters.']], tsp: [0.00492892159375, 'US teaspoon', '(?:us )?(?:tsps?|teaspoons?)|κουταλακι(?:α)?(?: (?:του )?γλυκου)?'], floz: [0.0295735295625, 'US fluid ounce', '(?:us )?(?:fl\\.? ?oz|fluid ounces?)|oz|ounces?|ουγγι(?:α|εσ)', [/./, 'A UK fluid ounce is 28.4131 milliliters.']], pt: [0.473176473, 'US pint', '(?:us )?(?:pt|pints?)', [/^p/, 'A UK pint is 568.261 milliliters.']], ukpt: [0.56826125, 'UK pint', `${UK}pints?`], qt: [0.946352946, 'US quart', '(?:us )?(?:qt|quarts?)'], gal: [3.785411784, 'US gallon', '(?:us )?(?:gal|gallons?)|γαλονι(?:α)?', [/^[gγ]/, 'A UK gallon is 4.54609 liters.']], ukgal: [4.54609, 'UK gallon', `${UK}gal(?:lons?)?`], bbl: [158.987294928, 'oil barrel', 'bbl|(?:oil )?barrels?|barrels? of oil|βαρελι(?:α)?(?: πετρελαιου)?'] },
  area: { m2: [1, 'square meter', `m2|m²|sqm|(?:${SQ})(?:m|${m})|(?:${TM})${M}|τετραγωνικ(?:ο|α|ων)|τ\\.? ?μ\\.?`], km2: [1e6, 'square kilometer', `km2|km²|(?:${SQ})(?:km|kilo${m})|(?:${TM})(?:χιλιο${M}|χλμ)`], cm2: [1e-4, 'square centimeter', `cm2|cm²|(?:${SQ})(?:cm|centi${m})|(?:${TM})εκατοστα`], ft2: [0.09290304, 'square foot', `ft2|ft²|sqft|(?:${SQ})(?:ft|feet|foot)|(?:${TM})ποδια`], in2: [0.00064516, 'square inch', `in2|in²|(?:${SQ})(?:in|inch|inches)`], yd2: [0.83612736, 'square yard', `yd2|yd²|(?:${SQ})(?:yd|yards?)`], mi2: [2589988.110336, 'square mile', `mi2|mi²|(?:${SQ})(?:mi|miles?)|(?:${TM})μιλια`], acre: [4046.8564224, 'acre', 'acres?|ακρ(?:α|εσ)|εικρ'], ha: [1e4, 'hectare', 'ha|hectares?|εκταρι(?:ο|α|ων)'], str: [1000, 'stremma', 'stremma(?:ta)?|στρεμμα(?:τα|των|τοσ)?'] },
  speed: { ms: [1, 'm/s', `m/s|mps|${m} (?:per|a) second|μ/δ|μετρα (?:το|ανα) δευτερολεπτο`], kmh: [1 / 3.6, 'km/h', `km/?h|kph|kmph|km per hour|kilo${m} (?:per|an) hour|χλμ/?ω(?:ρα)?|χαω|(?:χλμ|χιλιομετρα) (?:την|ανα) ωρα|km|χιλιομετρα|χλμ`], mph: [0.44704, 'mph', 'mph|miles (?:per|an) hour|mi/h|μιλια (?:την|ανα) ωρα'], kn: [1852 / 3600, 'knot', 'kn|kts?|knots?|κομβ(?:οσ|οι|ουσ|ων)'], fps: [0.3048, 'ft/s', 'ft/s|fps|feet per second'] },
  time: { s: [1, 'second', 's|secs?|seconds?|δευτερολεπτ(?:ο|α|ων)|δευτερα'], ms: [0.001, 'millisecond', 'ms|msecs?|milliseconds?|χιλιοστ(?:ο|α) του δευτερολεπτου'], min: [60, 'minute', 'mins?|minutes?|λεπτ(?:ο|α|ων)'], h: [3600, 'hour', 'h|hrs?|hours?|ωρ(?:α|εσ|ων)'], d: [86400, 'day', 'd|days?|η?μερ(?:α|εσ|ων)'], wk: [604800, 'week', 'wks?|weeks?|εβδομαδ(?:α|εσ|ων)'], mo: [2629746, 'month', 'months?|μηνα?|μηνεσ|μηνασ|μηνων', [/./, 'An average month, a twelfth of a year.']], y: [31556952, 'year', 'yrs?|years?|χρονο[σιυ]*|χρονια|ετ(?:οσ|η)', [/./, 'An average year of 365.2425 days, leap years counted.']] },
  data: { b: [0.125, 'bit', 'bits?'], byte: [1, 'byte', 'b|bytes?'], kb: [1e3, 'kilobyte', 'kb|kilobytes?'], mb: [1e6, 'megabyte', 'mb|megabytes?'], gb: [1e9, 'gigabyte', 'gb|gigabytes?|γιγα'], tb: [1e12, 'terabyte', 'tb|terabytes?'], pb: [1e15, 'petabyte', 'pb|petabytes?'], kib: [1024, 'kibibyte', 'kib|kibibytes?'], mib: [1048576, 'mebibyte', 'mib|mebibytes?'], gib: [1073741824, 'gibibyte', 'gib|gibibytes?'], tib: [1099511627776, 'tebibyte', 'tib|tebibytes?'], kbit: [125, 'kilobit', 'kbit|kbits|kilobits?'], mbit: [125000, 'megabit', 'mbit|mbits|megabits?'], gbit: [1.25e8, 'gigabit', 'gbit|gbits|gigabits?'] },
  rate: { mbps: [1, 'Mbit/s', 'mbps|mbit/s|megabits? per second'], kbps: [0.001, 'kbit/s', 'kbps|kbit/s|kilobits? per second'], gbps: [1000, 'Gbit/s', 'gbps|gbit/s|gigabits? per second'], kbs: [0.008, 'kB/s', 'kb/s|kilobytes? per second'], mbs: [8, 'MB/s', 'mb/s|megabytes? per second'], gbs: [8000, 'GB/s', 'gb/s|gigabytes? per second'] },
  energy: { j: [1, 'joule', 'j|joules?|τζουλ'], kj: [1000, 'kilojoule', 'kj|kilojoules?'], mj: [1e6, 'megajoule', 'mj|megajoules?'], kcal: [4184, 'kilocalorie', 'kcals?|calories?|kilocalories?|θερμιδ(?:α|εσ|ων)', [/^(calor|θερμ)/, 'The calories on food are kilocalories.']], cal: [4.184, 'small calorie', 'cal|small calories?'], wh: [3600, 'watt hour', 'wh|watt[ -]?hours?|βατωρ(?:α|εσ)'], kwh: [3.6e6, 'kilowatt hour', 'kwh|kilowatt[ -]?hours?|κιλοβατωρ(?:α|εσ)'], mwh: [3.6e9, 'megawatt hour', 'mwh|megawatt[ -]?hours?|μεγαβατωρ(?:α|εσ)'], btu: [1055.05585262, 'BTU', 'btus?'] },
  power: { w: [1, 'watt', 'w|watts?|βατ'], kw: [1000, 'kilowatt', 'kw|kilowatts?|κιλοβατ'], mw: [1e6, 'megawatt', 'mw|megawatts?|μεγαβατ'], ps: [735.49875, 'metric horsepower', 'ps|cv|metric (?:hp|horsepower)|ιππο[ιυσ]*|ιππων|αλογα'], hp: [745.69987158227, 'horsepower', 'hp|bhp|horsepower|horses', [/^h/, 'Metric horsepower (PS), used for cars in Europe, is 735.499 watts.']], btuh: [1055.05585262 / 3600, 'BTU per hour', 'btu/h|btuh|btus? per hour'] },
  pressure: { pa: [1, 'pascal', 'pa|pascals?'], hpa: [100, 'hectopascal', 'hpa|hectopascals?|mbar|millibars?'], kpa: [1000, 'kilopascal', 'kpa|kilopascals?'], mpa: [1e6, 'megapascal', 'mpa|megapascals?'], bar: [1e5, 'bar', 'bars?|μπαρ'], psi: [6894.757293168, 'psi', 'psi'], atm: [101325, 'atmosphere', 'atm|atmospheres?|ατμοσφαιρ(?:α|εσ)'], mmhg: [133.322387415, 'mmHg', 'mm ?hg|torr'] },
  angle: { deg: [Math.PI / 180, 'degree', 'deg|degrees?|°|μοιρ(?:α|εσ|ων)|βαθμ(?:οσ|οι|ουσ|ων)'], rad: [1, 'radian', 'rad|rads|radians?|ακτινια'], turn: [2 * Math.PI, 'turn', 'turns?|revolutions?|στροφ(?:η|εσ)'] },
  temperature: { c: [0, '°C', '(?:° ?|degrees? |deg )?(?:c|celsius|centigrade)|(?:βαθμ(?:οσ|οι|ουσ|ων) )?κελσιου'], f: [0, '°F', '(?:° ?|degrees? |deg )?(?:f|fahrenheit)|(?:βαθμ(?:οσ|οι|ουσ|ων) )?φαρεναιτ'], k: [0, 'K', '(?:degrees? )?(?:k|kelvins?)|(?:βαθμ(?:οσ|οι|ουσ) )?κελβιν'] },
  fuel: { kml: [1, 'km per liter', 'km/l|km per lit(?:re|er)|χιλιομετρα (?:το|ανα) λιτρο|χλμ/λιτρο'], l100: [100, 'liters per 100 km', 'l/100 ?km|l per 100 ?km|lit(?:re|er)s per 100 ?(?:km|kilometers|kilometres)|λιτρα (?:στα|ανα) 100(?: χλμ| χιλιομετρα)?'], mpg: [0.425143707430272, 'miles per US gallon', '(?:us )?mpg|miles per (?:us )?gallon', [/^m/, 'A UK gallon is a fifth larger: 1 UK mpg is 0.832674 US mpg.']], ukmpg: [0.354006189934647, 'miles per UK gallon', `${UK}mpg|miles per ${UK}gallon`] },
  wind: { bft: [0, 'Beaufort', 'bft|bf|beauforts?|μποφορ'] },
};
const ALL = Object.entries(UNITS).flatMap(([kind, l]) => Object.entries(l).map(([id, [f, name, re, two]]) => ({ kind, id, f, name, two, re: new RegExp(`^(?:${re})$`) }))), known = new Map();
/** Every unit that a folded name may stand for. "oz" is a weight and a volume, "km" also a speed. */
const unit = s => { const t = s.trim(); if (t.length > 40) return []; if (!known.has(t)) known.set(t, ALL.filter(u => u.re.test(t))); return known.get(t); };
const FIXED = /^(°.|K|km\/h|mph|m\/s|ft\/s|psi|mmHg|BTU|Beaufort|.*bit\/s|.*B\/s)$/, MANY = { foot: 'feet', 'square foot': 'square feet', 'cubic foot': 'cubic feet', inch: 'inches', 'square inch': 'square inches', 'cubic inch': 'cubic inches', stremma: 'stremmata' };
const plural = (u, v) => (v === 1 || FIXED.test(u.name) || /horsepower|stone$| per /.test(u.name) ? u.name : MANY[u.name] || u.name + 's');

const heat = { c: [v => v, c => c], f: [v => (v - 32) / 1.8, c => c * 1.8 + 32], k: [v => v - 273.15, c => c + 273.15] }, mileage = (u, v) => (u.id === 'l100' ? 100 / v : v * u.f);
/** The value in the other unit; NaN where there is none, as below absolute zero. */
function turn(v, a, b) {
  if (a.kind === 'temperature') { const c = heat[a.id][0](v); return c < -273.15 - 1e-9 ? NaN : heat[b.id][1](c); }
  if (a.kind === 'fuel') return v > 0 ? (b.id === 'l100' ? 100 / mileage(a, v) : mileage(a, v) / b.f) : NaN; return v * a.f / b.f;
}
const whole = (v, digits) => { const a = Math.abs(v); return a && (a < 1e-6 || a >= 1e15) ? power(v, digits - 1) : (+v.toPrecision(digits)).toLocaleString('en-US', { maximumFractionDigits: 12 }); };
/** In full when a few digits say it all, as 1,234.567 does, and else to six digits, or to the last whole one. */
const brief = v => { const x = +v.toPrecision(12), n = x.toExponential().replace(/e.*|\D/g, '').length; return whole(x, n <= 8 ? 12 : Math.max(6, Math.min(15, Math.floor(Math.log10(Math.abs(x))) + 1))); };
const write = (v, u, digits) => `${digits ? whole(v, digits) : brief(v)}${u.name.startsWith('°') ? '' : ' '}${plural(u, +v.toPrecision(digits || 6))}`;

// ---------- wind: a force is a range of speeds, by the table of the World Meteorological Organization ----------
const FORCE = { kmh: [0, 1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118], kn: [0, 1, 4, 7, 11, 17, 22, 28, 34, 41, 48, 56, 64], mph: [0, 1, 4, 8, 13, 19, 25, 32, 39, 47, 55, 64, 73], ms: [0, 0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7] }, NAMES = ['calm', 'light air', 'light breeze', 'gentle breeze', 'moderate breeze', 'fresh breeze', 'strong breeze', 'near gale', 'gale', 'strong gale', 'storm', 'violent storm', 'hurricane force'];
function wind(v, a, b) {
  const speed = a.id === 'bft' ? b : a, l = FORCE[speed.id]; if (!l || v < 0) return null;
  if (a.id !== 'bft') { const x = a.id === 'ms' ? Math.round(v * 10) / 10 : Math.round(v), f = l.findLastIndex(from => x >= from); return { value: f, from: write(v, a, 12), to: `${f} Beaufort`, note: `${NAMES[f][0].toUpperCase()}${NAMES[f].slice(1)}, by the mean wind and not the gusts.`, back: `${f} beaufort in ${speed.name}` }; }
  if (v % 1 || v > 12) return null; const step = speed.id === 'ms' ? 0.1 : 1, end = v < 12 ? +(l[v + 1] - step).toFixed(1) : null, far = end === null ? `${l[v]} ${plural(speed, 2)} and more` : l[v] === end ? `${end} ${plural(speed, end)}` : `${l[v]} to ${end} ${plural(speed, 2)}`;
  return { value: l[v], from: `${v} Beaufort`, to: far, note: `${NAMES[v][0].toUpperCase()}${NAMES[v].slice(1)}, by the mean wind and not the gusts.`, back: `${end ?? l[v]} ${speed.name} in beaufort` };
}

// ---------- reading the question ----------
/** "5 ft 10 in", "2 hours and 30 minutes", "5'10": a list of amounts, each with the units its name may stand for. */
function quantity(text, o) {
  const l = []; let s = text.trim(); while (s) {
    const a = amount(s, o); if (!a) return null; const { v, rest } = a; let us = unit(rest), left = '';
    if (!us.length) for (let i = rest.length - 1; i > 0 && !us.length; i--) if (/[\d]/.test(rest[i]) && !/[\d.,/]/.test(rest[i - 1])) { us = unit(rest.slice(0, i).replace(/(?:,|\s(?:and|και|κι))?\s*$/, '')); left = rest.slice(i); }
    // "5'10" goes on in inches and "11 stone 5" in pounds.
    if (!us.length && !rest && l.length === 1) { const next = { ft: 'in', st: 'lb' }[l[0].us[0].id]; us = ALL.filter(u => u.id === next); }
    if (!us.length || (l.length && v < 0)) return null; l.push({ v, us, name: rest }); s = left;
  }
  return l.length ? l : null;
}
const ONE = [{ v: 1, us: null, name: '' }], IN = /\s(in|to|into|as|σε|προσ)(?=\s)|=|→|->/g, MUCH = '(?:how many|how much|ποσα|ποσοι|ποσεσ|ποσο)', IS = '(?:is|are|do|does|make|makes|equals?|=|ειναι|κανουν|κανει|εχει|εχουν|περιεχει)', few = s => [{ v: 1, us: unit(s), name: s }];
/** Every way to read the question: [what is given, what is asked for]. */
function* readings(s, o) {
  let m; const q = t => quantity(t, o);
  if ((m = new RegExp(`^${MUCH} (.+?) (?:are there in|is in|are in|fit in|in|${IS})(?: there)?(?: in)? (?:(?:το|τα|οι|the) )?(.+)$`).exec(s))) { yield [q(m[2]), m[1]]; }
  if ((m = new RegExp(`^(.+?) (?:${IS} )?${MUCH} (.+?)(?: ${IS}(?: (?:it|that|they))?)?$`).exec(s))) yield [q(m[1].replace(/^(?:το|τα|οι|η|ο) /, '')), m[2]];
  if ((m = /^(.+?) in (an?|one|the|\d.*) ?(.*)$/.exec(s))) yield [q(`${m[2]} ${m[3]}`.trim()), m[1]];
  for (const c of [...s.matchAll(IN)].reverse()) { const from = s.slice(0, c.index).trim(), to = s.slice(c.index + c[0].length).replace(/^\?\s*/, '').trim(); yield [q(from), to]; if (/^(to|into|σε)$/.test(c[1] || '') && from.length > 1 && to.length > 1) yield [few(from), to]; }
}
const feet = m => { let i = Math.round(m / 0.0254 * 10) / 10; const ft = Math.floor(i / 12 + 1e-9); i = +(i - ft * 12).toFixed(1); return `${ft.toLocaleString('en-US')} ft ${i} in`; };
/** 1.75 hours -> "1 hour 45 minutes", for the units of time from the second up. */
function clock(seconds) { const l = [], us = ['wk', 'd', 'h', 'min', 's'].map(id => ALL.find(u => u.kind === 'time' && u.id === id)); let left = Math.round(seconds); for (const u of us) { const n = Math.floor(left / u.f); left -= n * u.f; if (n) l.push(`${n.toLocaleString('en-US')} ${plural(u, n)}`); } return l.slice(0, 3).join(' '); }

/** "5 miles in km" -> { value, from, to, back, note }: the value, both sides in words, the question the other way round, and a remark. Null when the text asks for something else. */
export function convert(text) {
  const raw = text.trim(), s = fold(text).replace(/[\s?;]+$/, '').replace(/^(?:convert|what(?:'?s| is| are)|how much (?:is|are)(?= [\d.,]+ .+ (?:in|to) )|ποσο (?:ειναι|κανουν|κανει)|ποσα (?:ειναι|κανουν)|μετατροπη|μετετρεψε)\s+/, ''), o = { greek: greek(s) };
  for (const [l, name] of readings(s, o)) {
    if (!l) continue; const pair = /^(?:feet (?:and|&) inches|ft (?:and|&|\+)? ?in|ποδια και ιντσεσ)$/.test(name), to = unit(pair ? 'ft' : name.replace(/^(?:the|an?|τα|το)\s+/, '')); if (!to.length) continue;
    for (let a of l[0].us) for (const b of to) {
      // "37 degrees in Fahrenheit" can only mean Celsius.
      if (a.id === 'deg' && l.length === 1 && /^[cf]$/.test(b.id)) a = ALL.find(u => u.kind === b.kind && u.id === (b.id === 'c' ? 'f' : 'c'));
      if ((a.kind === 'wind') !== (b.kind === 'wind') && (a.kind === 'speed' || b.kind === 'speed') && l.length === 1) { const w = wind(l[0].v, a, b); if (w) return w; }
      if (a.kind !== b.kind || a.kind === 'wind') continue; const more = l.slice(1).map((x, i) => ({ v: x.v, u: x.us.find(u => u.kind === a.kind && u.f < (i ? l[i].us.find(y => y.kind === a.kind)?.f : a.f)) })); if (more.some(x => !x.u) || (more.length && /temperature|fuel/.test(a.kind))) continue;
      let from = a, into = b; if (a.id === b.id && !more.length) { const bits = small(raw, a); if (!bits) continue; [from, into] = bits; }
      const v = l[0].v + (l[0].v < 0 ? -1 : 1) * more.reduce((t, x) => t + x.v * x.u.f / a.f, 0), value = turn(v, from, into); if (!Number.isFinite(value)) return null;
      const ft = a.id === 'ft' && more[0]?.u.id === 'in', said = more.length ? (ft ? `${+l[0].v} ft ${+more[0].v} in` : [{ v: l[0].v, u: a }, ...more].map(x => write(x.v, x.u, 12)).join(' ')) : write(v, from, 12);
      const names = [[a, l[0].name], [b, name]], note = [names.map(([u, n]) => (u.two?.[0].test(n.trim()) ? u.two[1] : '')).find(Boolean), into.id === 'ft' && !pair && from.id !== 'yd' && from.id !== 'mi' && from.id !== 'in' && value > 0 && value < 1e4 ? `That is ${feet(v * from.f)}.` : '', a.kind === 'time' && value > 1 && value % 1 > 1e-6 && !/^(y|mo)$/.test(a.id + b.id) && a.f < b.f && b.id !== 'mo' && b.id !== 'y' ? `That is ${clock(v * a.f)}.` : ''].filter(Boolean).join(' ');
      // The other way round has to lead back to the amount that was typed.
      let back = value; for (let p = 6; p <= 15; p++) { back = +value.toPrecision(p); if (brief(turn(back, into, from)) === brief(v)) break; }
      return { value, from: said, to: pair ? feet(v * a.f) : write(value, into), back: `${back} ${plural(into, 2)} in ${plural(from, 2)}`, note };
    }
  }
  return null;
}
/** "100 Mb in MB": the same letters twice, where a small b stands for bits. */
function small(raw, u) { const l = raw.match(/(?<![a-z])[kmgKMG][bB](?:\/s|ps)?(?![a-z])/g) || []; if (l.length !== 2 || /B/.test(l[0]) === /B/.test(l[1])) return null; const bits = { kb: 'kbit', mb: 'mbit', gb: 'gbit', kbs: 'kbps', mbs: 'mbps', gbs: 'gbps' }[u.id], b = ALL.find(x => x.id === bits); return b && (/B/.test(l[0]) ? [u, b] : [b, u]); }
