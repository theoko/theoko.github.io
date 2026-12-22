// What a poster, a post or an email says about an event, in English or Greek. It proposes, the visitor decides. Pure functions, so the tests can import them.
import { norm } from './extract.js';
const DAY = 864e5, pad = n => String(n).padStart(2, '0'), iso = (y, m, d) => { const s = `${y}-${pad(m)}-${pad(d)}`, t = Date.parse(s + 'T00:00Z'); return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== s ? null : s; }, plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * DAY).toISOString().slice(0, 10), weekday = d => new Date(d + 'T00:00Z').getUTCDay();
/** Lower case without accents, letter for letter, so that a place in it is the same place in the original. */
export const fold = s => [...s].map(c => { const b = c.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); return b.length === c.length ? b : c; }).join('').replace(/ς/g, 'σ');

const EN = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?', EL = 'ιαν[α-ω]*|γεναρ[α-ω]*|φεβ[α-ω]*|φλεβ[α-ω]*|μαρ(?:τ[α-ω]*)?|απρ[α-ω]*|μα[ιη][α-ω]*|ιουν[α-ω]*|ιουλ[α-ω]*|αυγ[α-ω]*|σεπ[α-ω]*|οκτ[α-ω]*|νοε[α-ω]*|δεκ[α-ω]*', MONTH = `(?:${EN}|${EL})`;
const LEAD = [/^(jan|ιαν|γεν)/, /^(feb|φεβ|φλε)/, /^(mar|μαρ)/, /^(apr|απρ)/, /^(may|μα[ιη])/, /^(jun|ιουν)/, /^(jul|ιουλ)/, /^(aug|αυγ)/, /^(sep|σεπ)/, /^(oct|οκτ)/, /^(nov|νοε)/, /^(dec|δεκ)/], month = s => LEAD.findIndex(r => r.test(s)) + 1;
const DAYS = 'sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|κυριακη[σ]?|δευτερα[σ]?|τριτη[σ]?|τεταρτη[σ]?|πεμπτη[σ]?|παρασκευη[σ]?|σαββατο[υ]?', dayNo = s => [/^(sun|κυρ)/, /^(mon|δευ)/, /^(tue|τρι)/, /^(wed|τετ)/, /^(thu|πεμ)/, /^(fri|παρ)/, /^(sat|σαβ)/].findIndex(r => r.test(s));
const L = '(?<![\\p{L}\\d])', R = '(?![\\p{L}\\d])', N = '(\\d{1,2})(?!\\d)(?:st|nd|rd|th|ησ?|ου|ο)?', TO = '\\s*(?:-|–|—|&|and|to|through|thru|και|εωσ|μεχρι|ωσ)\\s*', YEAR = "(?:,?\\s*(?:του\\s+)?(20\\d\\d|['’]\\d\\d)(?!\\d|[:.]\\d))?", OF = '\\s*(?:of\\s+)?', re = s => new RegExp(s, 'giu'), WD = `(?:(?:${DAYS})\\.?,?\\s*)?`;
const FORMS = [
  [re(`${L}(20\\d\\d)-(\\d\\d)-(\\d\\d)(?!\\d)`), m => ({ y: m[1], m: +m[2], d: +m[3] })],
  // "May 29 to June 1", "May 29-31, 2027", "May 29"
  [re(`${L}(${MONTH})\\.?\\s*${N}${TO}${WD}(${MONTH})\\.?\\s*${N}${R}${YEAR}`), m => ({ m: month(m[1]), d: +m[2], m2: month(m[3]), d2: +m[4], y: m[5] })],
  [re(`(?<!(?<!\\d)\\d{1,2}(?:st|nd|rd|th|ησ?|ου|ο)?\\s+(?:of\\s+)?)${L}(${MONTH})\\.?\\s*${N}(?:${TO}${WD}${N}(?!\\s*(?::|[ap]\\.?m|[πμ]\\.?μ)))?(?![\\p{L}:])${YEAR}`), m => ({ m: month(m[1]), d: +m[2], d2: m[3] && +m[3], y: m[4] })],
  // "29 Μαΐου έως 1 Ιουνίου", "29-31 May 2027", "29 Μαΐου"
  [re(`${L}${N}${OF}(${MONTH})\\.?${TO}${WD}${N}${OF}(${MONTH})${R}\\.?${YEAR}`), m => ({ d: +m[1], m: month(m[2]), d2: +m[3], m2: month(m[4]), y: m[5] })],
  [re(`${L}${N}(?:${TO}${WD}${N})?${OF}(${MONTH})${R}\\.?${YEAR}`), m => ({ d: +m[1], d2: m[2] && +m[2], m: month(m[3]), y: m[4] })],
  [re(`${L}(\\d{1,2})[/.](\\d{1,2})[/.](20\\d\\d|\\d\\d)(?![\\d:])`), m => ({ a: +m[1], b: +m[2], y: m[3] })],
  [re(`${L}(\\d{1,2})/(\\d{1,2})(?![\\d/])`), m => ({ a: +m[1], b: +m[2] })],
];

/** Every date in the text, in the order it is written: [{ i, end, first, last, other, off, old }]. `us` reads 3/4 as March 4. */
export function dates(text, { today, us = true }) {
  const f = fold(text), taken = [], out = [];
  for (const [r, get] of FORMS) for (const m of f.matchAll(r)) {
    const i = m.index, end = i + m[0].length; if (taken.some(([a, b]) => i < b && end > a)) continue; const g = get(m); let other = null;
    if (g.a) { [g.m, g.d] = us ? [g.a, g.b] : [g.b, g.a]; if (g.m > 12) [g.m, g.d] = [g.d, g.m]; else if (g.d <= 12 && g.d !== g.m) other = [g.d, g.m]; }
    // A day of the week next to the date says which year is meant, and shows a wrong date.
    const near = [...f.slice(Math.max(0, i - 16), i).matchAll(re(`${L}(${DAYS})${R}`))].at(-1)?.[1] || f.slice(end, end + 16).match(new RegExp(`^[\\s,(]*(${DAYS})${R}`, 'iu'))?.[1], w = near ? dayNo(near) : -1;
    const y = g.y && (String(g.y).length === 4 ? +g.y : 2000 + +String(g.y).slice(-2)), now = +today.slice(0, 4), at = (mm, dd) => { if (y) return iso(y, mm, dd); const l = [now, now + 1].map(q => iso(q, mm, dd)).filter(d => d && d >= today); return l[0] || iso(now, mm, dd); };
    let first = at(g.m, g.d); if (!first) continue; let off = w >= 0 && weekday(first) !== w; if (off && other) { const b = at(...other); if (b && weekday(b) === w) { first = b; other = null; off = false; } }
    let last = first; if (g.d2) { const mm = g.m2 || g.m, l = iso(+first.slice(0, 4) + (mm < +first.slice(5, 7) ? 1 : 0), mm, g.d2); if (l && l >= first && Date.parse(l) - Date.parse(first) < 100 * DAY) last = l; }
    const lead = f.slice(Math.max(0, i - 24), i).match(re(`${L}(?:${DAYS})[.,]?\\s*(?:the\\s+)?$`))?.[0].length || 0; taken.push([i, end]); out.push({ i: i - lead, end, first, last, other: other && at(...other), off: off ? weekday(first) : null, old: !!y && last < today });
  }
  if (!out.length) {
    const near = f.match(re(`${L}(today|tonight|σημερα|αποψε|tomorrow|αυριο)${R}`)), m = f.match(new RegExp(`${L}(?:(?:this|next|coming|αυτο|αυτη|αυτην|το|την|τη|on)\\s+){0,3}(${DAYS})${R}`, 'iu'));
    if (near) { const first = /^(tom|αυρ)/.test(near[0]) ? plus(today, 1) : today, i = f.indexOf(near[0]); out.push({ i, end: i + near[0].length, first, last: first, other: null, off: null, old: false, loose: true, cut: true }); }
    else if (m && m[1].length > 3) { const first = plus(today, (dayNo(m[1]) - weekday(today) + 7) % 7); out.push({ i: m.index, end: m.index + m[0].length, first, last: first, other: null, off: null, old: false, loose: true, cut: m[0].length > m[1].length }); }
  }
  return out.sort((a, b) => a.i - b.i);
}

const HALF = '(a\\.?\\s?m|p\\.?\\s?m|π\\.?\\s?μ|μ\\.?\\s?μ)\\b\\.?', PART = '(?:το\\s+)?(πρωι|μεσημερι|απογευμα|βραδυ)', AP = `(?:\\s*(?:(a\\.?\\s?m|p\\.?\\s?m|π\\.?\\s?μ|μ\\.?\\s?μ)(?![\\p{L}])\\.?|${PART}))`, H = '(\\d{1,2})(?:[:.](\\d\\d))?';
const SPAN = re(`${L}${H}${AP}?${TO}(?:(midnight|μεσανυχτα|late|αργα)|${H}${AP}?)(?!\\d|/|[:.]\\d)`), ONE = re(`${L}${H}${AP}`), CLOCK = re(`${L}([01]?\\d|2[0-3]):([0-5]\\d)(?!\\d)`), SAID = re(`(?:(?<!\\p{L})(?:στισ|ωρα:?|at|from|απο)\\s+)(\\d{1,2})(?:[:.]([0-5]\\d))?(?![\\d/.:]|\\s*(?:${MONTH})${R}|\\s*(?:€|ευρω|\\$|%))`), NOON = re(`${L}(noon|midnight|12 το μεσημερι|μεσανυχτα)${R}`);
const late = s => (!s ? null : /^(p|μ\.?\s?μ|απ|βρ)/.test(s) ? 'p' : /^μεσ/.test(s) ? 'n' : 'a'), clock = (h, min, half) => { h = +h; min = +(min || 0); if (min > 59 || h > 23 || (half && (h < 1 || h > 12) && !(h > 12 && half === 'p'))) return null; if (half && h <= 12) h = half === 'a' ? h % 12 : half === 'n' ? (h < 5 ? h + 12 : h) : (h % 12) + 12; return `${pad(h)}:${pad(min)}`; };
/** The hours: { from, to, i }. A bare "at 7" is taken as the evening, which `loose` says. */
export function hours(text, after = 0) {
  const f = fold(text).replace(/\u00a0/g, ' '), all = [];
  for (const m of f.matchAll(SPAN)) {
    const a = late(m[3] || m[4]), b = m[5] ? null : late(m[8] || m[9]), sure = a || b || (m[2] && (m[7] || m[5])); if (!sure || /^\s*(?:-|–|—)?\s*$/.test(m[0]) || re(`^\\s*(?:${MONTH})${R}`).test(f.slice(m.index + m[0].length))) continue;
    const to = m[5] ? (/^(mid|μεσ)/.test(m[5]) ? '00:00' : '') : clock(m[6], m[7], b); let from = clock(m[1], m[2], a || (b === 'p' && +m[1] < 12 && +m[1] > +m[6] % 12 && +m[6] !== 12 ? 'a' : b)); if (from == null || to == null) continue; all.push({ i: m.index, end: m.index + m[0].length, from, to });
  }
  const free = m => !all.some(x => m.index < x.end && m.index + m[0].length > x.i), add = (m, from, loose) => { if (from && free(m)) all.push({ i: m.index, end: m.index + m[0].length, from, to: '', ...(loose && { loose: true }) }); };
  for (const m of f.matchAll(ONE)) add(m, clock(m[1], m[2], late(m[3] || m[4]))); for (const m of f.matchAll(CLOCK)) add(m, clock(m[1], m[2])); for (const m of f.matchAll(NOON)) add(m, /^(mid|μεσαν)/.test(m[1]) ? '00:00' : '12:00');
  if (!all.length) for (const m of f.matchAll(SAID)) { const h = +m[1]; if (h > 0 && h < 24) add(m, clock(h < 10 ? h + 12 : h, m[2]), h < 10); }
  all.sort((a, b) => a.i - b.i); return all.find(x => x.i >= after) || all[0] || null;
}

const URLS = /https?:\/\/[^\s<>"')\]]+/gi, STREET = /(?<![\d/:])\d{1,5}(?:-\d{1,5})?[a-z]?\s+(?:[\p{Lu}\d][\p{L}\d.'’-]*\s+){1,5}(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|way|place|pl|square|sq|highway|hwy|parkway|pkwy|terrace|court|ct|turnpike|tpke|crescent|cres)\b\.?(?:[^\n|•]{0,60})/iu, NAMED = /(?:where|place|location|venue|address|πο[υύ]|τ[οό]πος|χ[ωώ]ρος|διε[υύ]θυνση|μ[εέ]ρος)\s*[:：]\s*([^\n]{3,140})/iu, HALLS = /church|cathedral|hall|cent(?:er|re)|club|school|hotel|restaurant|theat(?:er|re)|museum|park|room|taverna|εκκλησ[ιί]α|να[οό]ς|α[ιί]θουσα|κ[εέ]ντρο|λ[εέ]σχη|σχολε[ιί]ο|θ[εέ]ατρο|ξενοδοχε[ιί]ο/iu;
const INSIDE = /(?<!\p{L})(?:at|@|in|inside|στ[οη]ν?|στα|στισ)\s+(?:the\s+|our\s+)?([^\n,.;|•!]{0,60}?(?:church|cathedral|hall|center|centre|club|school|hotel|restaurant|theat(?:er|re)|museum|park|taverna|εκκλησια|ναο[υσ]?|αιθουσα|κεντρο|λεσχη|σχολειο|θεατρο|ξενοδοχειο|ταβερνα)(?!\p{L})[^\n,.;|•!]{0,50})/iu;
const CALL = /^(?:(?:please|come|kindly)\s+)*(?:join us|you(?:'|’)?(?:re| are)(?: cordially)? invited|save the date|we invite you|invites? you|presents?|σα[ςσ] προσκαλο[υύ]με|ελ[αά]τε|προσκληση|πρ[οό]σκληση|παρουσι[αά]ζ[εο][ιυ]ν?)\s*(?:to celebrate|to|for|at|στην?|στο[νυ]?ς?|στις|στα|για)?\s*(?:our|the|an?|την?|το[νυ]?|μας)?\s*[:!.…,-]*\s*/iu, DULL = /^(?:when|where|date|time|price|tickets?|admission|entry|free|rsvp|info(?:rmation)?|contact|call|tel|phone|email|e-mail|doors|food|music|cost|donation|parking|πο[υύ]|π[οό]τε|[ωώ]ρα|ημερομην[ιί]α|ε[ιί]σοδος|εισιτ[ηή]ρια|τιμ[ηή]|τηλ[^\s]*|πληροφορ[ιί]ες|κρατ[ηή]σεις)\b\s*[:.!]?/iu;
const tidy = s => s.replace(/[\s|•·–—:,;-]+$/u, '').replace(/^[\s|•·–—:,;*#>-]+/u, '').replace(/\s+/g, ' ').trim();
/**
 * Reads one event. `lines` may come from a photo as [{ text, size }], where the largest letters are the title.
 * Returns the fields of the form, `days` with every date in the text, and `check` with the names of the fields that are a guess.
 */
export function readFound(input, { today, us = true, sources = [] }) {
  const lines = (Array.isArray(input) ? input : String(input).split(/\r?\n/).map(text => ({ text }))).map(l => ({ size: 0, ...l, text: l.text.normalize('NFC').replace(/[\u200b-\u200f\ufeff]/g, '').replace(/[\t\u00a0]+/g, ' ').trim() })).filter(l => l.text), text = lines.map(l => l.text).join('\n'), check = new Set();
  const plain = text.replace(URLS, m => ' '.repeat(m.length)), days = dates(plain, { today, us }), day = days.find(d => d.last >= today) || days[0] || null, time = hours(plain, day ? Math.max(0, day.i - 60) : 0), url = (text.match(URLS) || [''])[0].replace(/[.,;:!?]+$/, '');
  if (!day || day.loose || day.other || day.off != null || day.old) check.add('first'); if (!time || time.loose) check.add('from');
  // Where: what the text calls the place, a street address with the name above it, or an organizer that the city's list knows.
  const flat = ' ' + norm(plain) + ' ', known = sources.map(s => ({ s, n: norm(s.name) })).filter(x => x.n.length > 9 && flat.includes(` ${x.n} `)).sort((a, b) => b.n.length - a.n.length)[0]?.s, named = plain.match(NAMED)?.[1], at = lines.findIndex(l => STREET.test(l.text)); let place = '';
  if (named) place = tidy(named); if (at >= 0) { const street = tidy(lines[at].text.match(STREET)[0]), before = tidy(lines[at].text.slice(0, lines[at].text.search(STREET))), above = lines[at - 1]?.text || ''; if (!place) place = [HALLS.test(before) ? before.split(/\s(?:at|in|στην?|στο)\s/iu).at(-1) : HALLS.test(above) && !dates(above, { today, us }).length ? tidy(above) : '', street].filter(Boolean).join(', '); else if (!fold(place).includes(fold(street).slice(0, 12)) && !/\d/.test(place)) place = `${place}, ${street}`; }
  if (!place && known) place = [known.name, known.address].filter(Boolean).join(', '); if (!place) { const l = lines.find(x => HALLS.test(x.text) && x.text.length < 90 && !dates(x.text, { today, us }).length && !DULL.test(x.text) && !CALL.test(x.text)); const f = fold(plain), m = f.match(INSIDE), from = m ? m.index + m[0].length - m[1].length : 0, said = m && tidy(plain.slice(from, from + m[1].length).split(/\s(?:on|from|at|until|with|στις|από|με|την?|this|το βράδυ)\s/iu)[0]); const part = !l && !said && plain.split(/[,\n|•;]/).map(tidy).find((x, i) => i && x.length < 60 && /^\p{Lu}/u.test(x) && HALLS.test(x) && !dates(x, { today, us }).length && !hours(x)); place = l ? tidy(l.text) : said && !hours(said) ? said : part || ''; check.add('place'); }
  // What: the largest letters of a poster, or the first line that is more than a date, an hour or an address.
  const bare = s => { let x = s.replace(URLS, ' '); for (const d of dates(x, { today, us }).filter(d => !d.loose || d.cut).reverse()) x = x.slice(0, d.i) + '\u0001' + x.slice(d.end); const h = hours(x); if (h && !h.loose) x = x.slice(0, h.i) + '\u0001' + x.slice(h.end); return x.replace(/\u0001[\s,|–—-]*(?:at|on|from|στις|και|and|&)?[\s,|–—-]*(?=\u0001)/giu, ''); };
  const word = l => { const cut = bare(l.text), of = cut.replace(CALL, '').match(/^([^\u0001]{4,}\s(?:της|του|των|of|of the))\s*\u0001/iu); if (of) { const d = dates(l.text, { today, us })[0]; return tidy(l.text.slice(0, d.end).replace(CALL, '')); } const head = tidy(cut.replace(CALL, '').split('\u0001')[0].replace(/(?:^|\s)(?:on|at|from|this|the|στις|την?|το|απ[οό]|και|&)\s*$/iu, '')), rest = tidy(cut.replace(CALL, '').replace(/\u0001/g, ' ')); return DULL.test(l.text) || STREET.test(l.text) || /@|^\W*\+?[\d\s().-]{7,}$/.test(l.text) ? '' : head.replace(/[^\p{L}]/gu, '').length > 3 ? head : rest.replace(/[^\p{L}]/gu, '').length > 3 ? rest : ''; };
  const good = lines.map((l, i) => ({ i, size: l.size, t: word(l) })).filter(l => l.t); let title = '';
  if (good.length) {
    const big = Math.max(...good.map(l => l.size)); let a = big ? good.findIndex(l => l.size === big) : 0, b = a; if (big) { const like = l => l && l.size > big * 0.72; while (like(good[a - 1]) && good[a - 1].i === good[a].i - 1) a--; while (like(good[b + 1]) && good[b + 1].i === good[b].i + 1) b++; }
    title = good.slice(a, b + 1).map(l => l.t).join(' '); if (title.length > 90) title = tidy(title.split(/(?<=[.!?;])\s/)[0]); if (title.length > 90) title = title.slice(0, 90).replace(/\s+\S*$/, '');
  }
  title = title.replace(/[!.…]+$/, '').replace(/^\p{Ll}/u, c => c.toUpperCase()); if (!title || (lines.length < 2 && title.length > 60) || known && norm(title) === norm(known.name)) check.add('title');
  return { title, place: place.slice(0, 300), first: day?.first || '', last: day && day.last !== day.first ? day.last : '', from: time?.from || '', to: time?.to || '', url, source: known?.name || '', about: text.replace(/\s*\n\s*/g, ' / ').slice(0, 260), off: day?.off ?? null, old: !!day?.old, repeats: new RegExp(`${L}(?:every|each|weekly|καθε|εβδομαδιαι\\p{L}*)\\s*(?:(?:first|second|third|last|other|πρωτη|τελευταια)\\s+)?(?:${DAYS}|week|εβδομαδα)?${R}`, 'iu').test(fold(plain)), days: [...new Map(days.flatMap(d => [[d.first, d], ...(d.other ? [[d.other, { ...d, first: d.other, last: d.other }]] : [])])).values()].map(d => [d.first, d.last]), check: [...check] };
}
