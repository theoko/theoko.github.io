// Two places and their clocks: "time difference between Athens and New York", "5pm Athens in New York". Which zone a place is in comes from the page; everything here only counts. No DOM.
import { fold } from './figures.js';

const DAY = 864e5, NY = 'America/New_York', forms = new Map();
/** How far a zone is ahead of UTC at a moment, in minutes. */
export function ahead(zone, at) {
  if (!forms.has(zone)) forms.set(zone, new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
  const p = {}; for (const x of forms.get(zone).formatToParts(at)) p[x.type] = +x.value; return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(at / 6e4) * 6e4) / 6e4);
}
/** The moment when the clocks of a zone show `min` minutes after midnight of `day`, YYYY-MM-DD. */
export function moment(day, min, zone) { const wall = Date.parse(day + 'T00:00Z') + min * 6e4; let t = wall - ahead(zone, wall) * 6e4; t = wall - ahead(zone, t) * 6e4; return t; }
/** The date in a zone at a moment, YYYY-MM-DD. */
export const dayIn = (zone, at) => new Date(at + ahead(zone, at) * 6e4).toISOString().slice(0, 10);
/** Stretches of the next year when `a` is ahead of `b` by something else than now: [{ from, to, min }]. Clocks that change on different days make short ones. `to` is empty for one that is not over by then. */
export function otherwise(a, b, now) {
  // Clocks change in the night or early in the morning, so noon tells which rule the day has.
  const gap = t => ahead(a, t) - ahead(b, t), today = gap(now), noon = Math.floor(now / DAY) * DAY + DAY / 2, day = t => new Date(t).toISOString().slice(0, 10), out = []; let run = null;
  for (let i = 1; i <= 365; i++) { const t = noon + i * DAY, g = gap(t); if (run && g !== run.min) { run.to = day(t - DAY); run = null; } if (!run && g !== today) out.push(run = { from: day(t), to: '', min: g }); }
  return out;
}

// Letters that people write for a zone. Few keep summer and winter time apart, "EST" in July means the clock in New York, so each stands for a place.
const LETTERS = { UTC: ['utc|gmt|zulu', 'UTC'], [NY]: ['e[sd]?t|eastern', 'New York'], 'America/Chicago': ['c[sd]t|central', 'Chicago'], 'America/Denver': ['m[sd]t|mountain', 'Denver'], 'America/Los_Angeles': ['p[sd]?t|pacific', 'Los Angeles'], 'Europe/London': ['bst', 'London'], 'Europe/Paris': ['ces?t', 'Paris'], 'Europe/Athens': ['ees?t', 'Athens'], 'Asia/Kolkata': ['ist', 'India'], 'Asia/Tokyo': ['jst', 'Tokyo'], 'Asia/Hong_Kong': ['hkt', 'Hong Kong'], 'Asia/Singapore': ['sgt', 'Singapore'], 'Australia/Sydney': ['ae[sd]?t', 'Sydney'] };
const letters = Object.entries(LETTERS).map(([zone, [re, name]]) => [new RegExp(`^(?:${re})(?: (?:standard|daylight))?(?: time)?$`), zone, name]);
// Short names of countries that the gazetteer does not know.
const SHORT = [[/^(?:usa?|u\.s\.(?:a\.?)?|america|the states|αμερικη|ηπα)$/, 'United States'], [/^(?:uk|u\.k\.?|britain|great britain)$/, 'United Kingdom'], [/^uae$/, 'United Arab Emirates']];
export const inFull = place => SHORT.find(([re]) => re.test(fold(place)))?.[1] || place;
/** "EST" -> { name, timezone, said }, or null for anything that is not such letters. */
export function byLetters(place) { const s = fold(place), x = letters.find(([re]) => re.test(s)); return x ? { name: x[2], timezone: x[1], said: x[2] === 'UTC' ? '' : place.replace(/ time$/i, '') } : null; }

// Countries with more than one time, or with zones that only differ in the past. The gazetteer gives them no zone. The first city is the one most people live near.
const WIDE = { US: `${NY} America/Chicago America/Denver America/Los_Angeles America/Anchorage Pacific/Honolulu`, CA: 'America/Toronto America/Vancouver America/Edmonton America/Winnipeg America/Halifax America/St_Johns', AU: 'Australia/Sydney Australia/Brisbane Australia/Adelaide Australia/Darwin Australia/Perth', BR: 'America/Sao_Paulo America/Manaus America/Rio_Branco', RU: 'Europe/Moscow Europe/Kaliningrad Europe/Samara Asia/Yekaterinburg Asia/Omsk Asia/Krasnoyarsk Asia/Irkutsk Asia/Yakutsk Asia/Vladivostok Asia/Magadan Asia/Kamchatka', MX: 'America/Mexico_City America/Cancun America/Hermosillo America/Tijuana', ID: 'Asia/Jakarta Asia/Makassar Asia/Jayapura', ES: 'Europe/Madrid Atlantic/Canary', PT: 'Europe/Lisbon Atlantic/Azores', CL: 'America/Santiago Pacific/Easter', EC: 'America/Guayaquil Pacific/Galapagos', NZ: 'Pacific/Auckland Pacific/Chatham', MN: 'Asia/Ulaanbaatar Asia/Hovd', CD: 'Africa/Kinshasa Africa/Lubumbashi', FR: 'Europe/Paris', DE: 'Europe/Berlin', UA: 'Europe/Kiev', CY: 'Asia/Nicosia', CN: 'Asia/Shanghai', AR: 'America/Buenos_Aires', KZ: 'Asia/Almaty', UZ: 'Asia/Tashkent', MY: 'Asia/Kuala_Lumpur', VN: 'Asia/Saigon', PS: 'Asia/Hebron', PG: 'Pacific/Port_Moresby', PF: 'Pacific/Tahiti', GL: 'America/Godthab' };
const NAMES = { St_Johns: "St. John's", Canary: 'Canary Islands', Azores: 'the Azores', Easter: 'Easter Island', Galapagos: 'the Galápagos', Chatham: 'the Chatham Islands', Kiev: 'Kyiv', Sao_Paulo: 'São Paulo', Cancun: 'Cancún', Saigon: 'Ho Chi Minh City', Godthab: 'Nuuk' };
/** The cities whose clocks stand for a country, by its two letters: [{ name, timezone }]. */
export const citiesOf = code => (WIDE[code] || '').split(' ').filter(Boolean).map(z => { const c = z.split('/').pop(); return { name: NAMES[c] || c.replace(/_/g, ' '), timezone: z }; });
/** One line for each time that a country has at the moment, the earliest clock first: [{ names, timezone }]. */
export function timesOf(cities, now) { const m = new Map(); for (const c of cities) { const k = ahead(c.timezone, now); if (!m.has(k)) m.set(k, { names: [], timezone: c.timezone }); m.get(k).names.push(c.name); } return [...m].sort((x, y) => x[0] - y[0]).map(x => x[1]); }

/** Ways to say a Greek name that a sentence has bent: "Νέας Υόρκης" -> "Νέα Υόρκη", "Λονδίνου" -> "Λονδίνο" or "Λονδίνος". */
export function unbent(name) {
  if (!/\p{Script=Greek}/u.test(name)) return []; const as = end => name.split(' ').map(w => (w.length < 4 ? w : w.replace(/([αά])ς$/, '$1').replace(/([ηή])ς$/, '$1').replace(/ιού$/, 'ι').replace(/ου$/, end).replace(/ού$/, end === 'ο' ? 'ό' : 'ός'))).join(' ');
  return [...new Set([as('ο'), as('ος')])].filter(x => x !== name);
}

/** 450 -> "7 hours and 30 minutes" */
export function hours(min) { const n = Math.abs(min), h = Math.floor(n / 60), m = n % 60, many = (x, one) => `${x} ${one}${x === 1 ? '' : 's'}`; return [h && many(h, 'hour'), m && many(m, 'minute')].filter(Boolean).join(' and ') || 'No difference'; }
/** 1020 -> "5:00 PM" */
export const clock = min => `${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, '0')} ${min < 720 ? 'AM' : 'PM'}`;

// ---------- the question ----------
const IN = '(?:στην |στη |στον |στο |στισ |στα |στουσ |σε )', THE = /^(?:the |την |τη |τησ |τον |το |του |των |τισ |τουσ |τα |στην |στη |στον |στο |στισ |στα |στουσ |σε )/, HERE = /^(?:here|me|my (?:time|place|city|town)|local(?: time)?|εδω|εμασ|μασ|εμενα)$/;
const T = '(?<t>\\d{1,2}(?:[:.]\\d\\d)? ?(?:[ap]\\.?m\\b\\.?|[πμ]\\.?μ(?![α-ω])\\.?|το (?:πρωι|μεσημερι|απογευμα|βραδυ)|τα μεσανυχτα)|\\d{1,2}[:.]\\d\\d|noon|midnight)';
/** Minutes after midnight for "5pm", "17:00", "5.30 μ.μ.", "noon"; null when no clock shows it. */
export function minutes(text) {
  const s = fold(text); if (s === 'noon') return 720; if (s === 'midnight') return 0; const m = /^(\d{1,2})(?:[:.](\d\d))? ?(.*)$/.exec(s); if (!m) return null; let h = +m[1]; const min = +(m[2] || 0), half = m[3].replace(/\./g, ''); if (min > 59) return null; if (!half) return h < 24 ? h * 60 + min : null;
  if (h < 1 || h > 12) return h > 12 && h < 24 && /^(pm|μμ)$/.test(half) ? h * 60 + min : null; const late = /^(?:pm|μμ|το απογευμα|το βραδυ)$/.test(half) || (half === 'το μεσημερι' && h < 5); return ((h % 12) + (late || (half === 'το μεσημερι' && h === 12) ? 12 : 0)) * 60 + min;
}
const APART = [
  /^(?:what(?:'?s| is) the )?(?:time (?:zone )?difference|difference in (?:time|hours)|hours?(?: of)? difference)(?: is there)?(?: between| from| with| to| in)? (?<two>.+)$/, /^(?<two>.+?) time (?:zone )?difference$/,
  /^how many hours (?:ahead|behind)(?: of)? is (?<a>.+?) (?:from|of|to|than|compared to|vs) (?<b>.+)$/, /^how many hours is (?<a>.+?) (?:ahead of|behind|before|after|from) (?<b>.+)$/, /^how many hours (?:ahead|behind) is (?<a>.+)$/,
  /^(?:(?:ποια|ποση|τι) (?:ειναι )?(?:η )?)?(?:διαφορα (?:τησ )?ωρ(?:ασ|α|ων)|ωρα διαφορα|ωριαια διαφορα)(?: (?:εχει|εχουμε|ειναι|υπαρχει))?(?: (?:αναμεσα σε|αναμεσα|μεταξυ|με|απο))? (?<two>.+)$/, /^ποσεσ ωρεσ (?:διαφορα (?:εχουμε |εχει |ειναι |υπαρχει )?|(?:εχουμε |εχει |ειναι )(?:η )?διαφορα )(?:με |απο |μεταξυ )?(?<two>.+)$/,
];
const CLOCK = [
  new RegExp(`^what time (?:is it |will it be )?(?:in |at )?(?<b>.+?) (?:when|if) (?:it(?:'?s| is) )?${T}(?: in| at)? (?<a>.+)$`), new RegExp(`^(?:what(?:'?s| time is| is) |when it(?:'?s| is) |if it(?:'?s| is) |convert )?${T}(?: in| at)? (?<a>.+?)(?:,? (?:is )?what time(?: is it)?)?,? (?:in|to) (?<b>.+)$`),
  new RegExp(`^τι ωρα (?:ειναι |θα ειναι )?${IN}(?<b>.+?) (?:οταν|αν) (?:ειναι )?${T} ${IN}(?<a>.+)$`), new RegExp(`^τι ωρα (?:ειναι |θα ειναι )?${IN}(?<b>.+?) (?:οταν|αν) ${IN}(?<a>.+?) (?:ειναι |εχει )${T}$`), new RegExp(`^(?:οταν ειναι |αν ειναι )?${T}(?: η)?(?: ωρα)? ${IN}?(?<a>.+?),?(?: τι ωρα ειναι)? ${IN}(?<b>.+)$`), new RegExp(`^(?:what(?:'?s| time is| is) |convert )?${T}(?: in| at)? ${IN}?(?<a>.+)$`),
];
const known = (() => { let s; return w => { if (!s) { s = new Set(); try { for (const z of Intl.supportedValuesOf('timeZone')) s.add(fold(z.split('/').pop().replace(/_/g, ' '))); } catch { /* an old browser */ } } return s.has(w) || letters.some(([re]) => re.test(w)); }; })();
/** "Tokyo" out of "Tokyo time", in a folded text. "Prime time" and "Easter time" are something else. */
export const cityTime = f => { const m = /^(.+?) time(?: now| right now)?$/.exec(f); return m && known(m[1]) && m[1] !== 'easter' ? m[1] : ''; };
/** "Αθήνα Νέα Υόρκη", with nothing between the two: every way to cut it, for the page to try. */
export const cuts = name => { const w = name.split(' '); return w.length > 4 ? [] : w.slice(1).map((_, i) => [w.slice(0, i + 1).join(' '), w.slice(i + 1).join(' ')]); };
/** Where one place ends and the next begins, in a folded text: "athens and new york", "athens new york". */
export function cut(s) {
  const m = / (?:and|και|to|vs\.?|versus|με|απο|with|-|–|\/) |, | ?[–/] ?|(?<=\w)-(?=\w)/.exec(s); if (m) return [[0, m.index], [m.index + m[0].length, s.length]];
  for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) if (known(s.slice(0, i)) && known(s.slice(i + 1))) return [[0, i], [i + 1, s.length]]; return [[0, s.length]];
}
/** What a search asks about two clocks: { kind: 'apart', a, b } or { kind: 'shift', min, a, b, sure }, else null. An empty `b` is the place of the visitor. */
export function zones(q) {
  const f = [...q].map(c => fold(c) || c).join(''), whole = f.length === q.length, s = f.replace(/[?!.,;]+$/, ''), kind = (re) => { const m = re.exec(s); return m && { m, part: g => (m.indices.groups[g] ? m.indices.groups[g] : null) }; };
  // A place keeps its capitals and accents, without the article before it and the word "time" behind it.
  const place = ([x, y]) => { for (let m; (m = THE.exec(f.slice(x, y))); ) x += m[0].length; const low = f.slice(x, y), end = low.replace(/(?:'s)?(?: local)?(?: time| now| right now| τωρα)?$/, '').length; return (whole ? q.slice(x, x + end) : low.slice(0, end)).trim(); }, here = p => (HERE.test(fold(p)) ? '' : p), fine = p => p.length > 1 && p.length < 40 && /^[\p{L}\p{M}.,'’ -]+$/u.test(p);
  const g = l => l.map(re => new RegExp(re.source, 'd'));
  for (const re of g(APART)) { const x = kind(re); if (!x) continue; const l = x.part('two') ? cut(x.m.groups.two).map(([i, j]) => [x.part('two')[0] + i, x.part('two')[0] + j]) : [x.part('a'), x.part('b')].filter(Boolean); let [a, b = ''] = l.map(place); if (!here(a)) [a, b] = [b, a]; if (!here(b) && re.source.startsWith('^(?<two>') && !known(fold(a))) continue; if (fine(a) && (!here(b) || fine(b)) && fold(a) !== fold(b)) return { kind: 'apart', a, b: here(b) }; }
  for (const re of g(CLOCK)) {
    const x = kind(re); if (!x) continue; const t = x.m.groups.t, min = minutes(t), a = place(x.part('a')), b = x.part('b') ? place(x.part('b')) : ''; if (min == null || !here(a) || !fine(a) || (here(b) && !fine(b)) || fold(a) === fold(b)) continue;
    // "10:30 liturgy" is no question about a place. Without a second place the hour needs its half of the day, or the word "time".
    if (!x.part('b') && !/[apμ]\.?[mμ]|noon|midnight/.test(t) && !/ time$/.test(s)) continue; return { kind: 'shift', min, a, b: here(b), sure: !!x.part('b') };
  }
  return null;
}
