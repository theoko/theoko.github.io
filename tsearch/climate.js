// "Weather in Athens in May", "κλίμα Αθήνας", "best time to visit Crete", "πιο βροχερός μήνας στο Λονδίνο": what the weather of a place is like in a month or over the year. Which place, which month and what a search asks for, and the averages of the days that Open-Meteo gives. No DOM and no network here.
import { fold } from './figures.js'; import { codeOf } from './clubs.js';

const MONTHS = ['january|jan|ιανουαρι(?:οσ|ο|ου)|γεναρησ?|γεναρη', 'february|feb|φεβρουαρι(?:οσ|ο|ου)|φλεβαρησ?', 'march|mar|μαρτι(?:οσ|ο|ου)|μαρτησ?', 'april|apr|απριλι(?:οσ|ο|ου)|απριλησ?', 'may|μαι(?:οσ|ο|ου)|μαησ?', 'june|jun|ιουνι(?:οσ|ο|ου)|ιουνησ?', 'july|jul|ιουλι(?:οσ|ο|ου)|ιουλησ?', 'august|aug|αυγουστ(?:οσ|ο|ου)', 'september|sept?|σεπτεμβρι(?:οσ|ο|ου)|σεπτεμβρησ?', 'october|oct|οκτωβρι(?:οσ|ο|ου)|οκτωβρησ?', 'november|nov|νοεμβρι(?:οσ|ο|ου)|νοεμβρησ?', 'december|dec|δεκεμβρι(?:οσ|ο|ου)|δεκεμβρησ?'];
const MONTH = new RegExp(`(?:^| )(?:(?:in|during|for|at|around|early|late|mid|τον|τουσ|το|μηνα|αρχεσ|τελη|μεσα) )*(${MONTHS.map(m => `(${m})`).join('|')})(?= |$)`, 'd'), monthOf = m => m.slice(2).findIndex(Boolean) + 1;
const IN = '(?:(?:in|at|of|for|to|σε|για|στην?|στον?|στα|στισ|στουσ|τησ|του|των) )?(?:(?:the|την?|τον?|τα|τισ|τουσ|η|ο|το|οι) )?', P = `${IN}(?<p>.{2,45}?)`;
/** [what is asked, the form without the month, whether it needs a month]. */
const FORMS = [
  ['', `(?:what(?:'?s| is) the |what is |how is the |how's the )?(?:average |typical |usual |normal )?(?:weather|temperatures?|temp)(?: like)? ${P}(?: like)?`, 1], ['', '(?<p>.{2,45}?) (?:average |typical )?(?:weather|temperatures?|temp)', 1], ['', `how (?:hot|warm|cold|cool) (?:is|does|can) (?:it )?(?:get )?${P}(?: get)?`, 1],
  ['', `(?:the )?climate ${P}`], ['', '(?<p>.{2,45}?) climate'], ['', `(?:average|typical) (?:weather|temperatures?|temp) ${P}`], ['', '(?<p>.{2,45}?) average (?:weather|temperatures?|temp)'], ['', `(?:monthly|yearly|annual) (?:weather|temperatures?) ${P}`],
  ['best', `(?:what(?:'?s| is) |when(?:'?s| is) )?(?:the )?best (?:time|month|months|season|time of (?:the )?year) (?:to (?:visit|go to|travel to|see)|for) ${P}`], ['best', `when (?:to|should i|should we) (?:visit|go to|travel to) ${P}`],
  ['wet', `(?:what(?:'?s| is) |which is )?(?:the )?(?:rainiest|wettest) month ${P}`], ['dry', `(?:what(?:'?s| is) |which is )?(?:the )?driest month ${P}`], ['hot', `(?:what(?:'?s| is) |which is )?(?:the )?(?:hottest|warmest) month ${P}`], ['cold', `(?:what(?:'?s| is) |which is )?(?:the )?coldest month ${P}`], ['snow', `(?:does|did|will) it (?:ever )?snow ${P}`], ['wet', `does it rain (?:a lot |much )?${P}`, 1],
  ['', `(?:τι |ποσο )?(?:ειναι |κανει )?(?:ο )?καιρο(?:σ|ν)?(?: κανει| εχει| ειναι)? ${P}`, 1], ['', `(?:ποια ειναι |ποση ειναι |τι |ποση )?(?:η )?(?:μεση )?θερμοκρασι(?:α|εσ)(?: κανει| εχει| ειναι)? ${P}`, 1], ['', `(?:ποση|τι) (?:ζεστη|κρυο) (?:κανει|εχει) ${P}`, 1], ['', `ποσο (?:ζεστη|κρυο) (?:κανει|εχει) ${P}`, 1], ['', `(?:(?:τι|ποιο ειναι το) )?(?:το )?κλιμα(?: εχει)? ${P}`], ['', `(?:η )?μεση θερμοκρασια ${P}`],
  ['best', `(?:(?:ποια|ποτε|ποιοσ) ειναι )?(?:η |ο )?καλυτερ(?:η|οσ) (?:εποχη|μηνασ|περιοδοσ)(?: για να (?:παω|επισκεφτω|ταξιδεψω)| να (?:παω|παμε|ταξιδεψω|επισκεφθω|επισκεφτω)| για (?:ταξιδι|διακοπεσ))? ${P}`], ['best', `ποτε να (?:παω|παμε|ταξιδεψω) ${P}`],
  ['wet', `(?:ποιοσ ειναι )?(?:ο )?(?:πιο βροχεροσ|βροχεροτεροσ) μηνασ ${P}`], ['dry', `(?:ποιοσ ειναι )?(?:ο )?(?:πιο ξεροσ|ξηροτεροσ|πιο στεγνοσ) μηνασ ${P}`], ['hot', `(?:ποιοσ ειναι )?(?:ο )?(?:πιο ζεστοσ|θερμοτεροσ|πιο θερμοσ) μηνασ ${P}`], ['cold', `(?:ποιοσ ειναι )?(?:ο )?(?:πιο κρυοσ|ψυχροτεροσ|πιο ψυχροσ) μηνασ ${P}`], ['snow', `(?:χιονιζει|κανει χιονια|ριχνει χιονι|εχει χιονι(?:α)?) ${P}`, 1], ['wet', `βρεχει (?:πολυ )?${P}`, 1],
].map(([ask, re, month]) => [ask, new RegExp(`^${re}$`, 'd'), !!month]);
/** Words that are no place, so that "climate change" and "best time to visit a doctor" stay searches. */
const NOT = /^(?:change|crisis|control|action|justice|science|model|zones?|types?|a|an|my|your|me|it|is|and|or|αλλαγη|τωρα|σημερα|αυριο|now|today|tomorrow|tonight)(?: |$)|(?:^| )(?:change|crisis|control|αλλαγη|κριση|doctor|gym|dentist|and|vs)$/;
/** Countries so small that one place speaks for them. For the others the best month depends on where in them, so that question stays a search. */
const SMALL = 'SG MC MT CY LU LI SM VA AD MV MU SC BH'.split(' ');
/** { place, month, ask, el } for a search about the weather of a place in a month (1 to 12) or over the whole year (0), or null. ask: '' the averages, 'best' when to go, 'wet', 'dry', 'hot' and 'cold' for the month that is it most, 'snow' whether it snows. The place is as it was typed. loose: it stands first, so it has to be one that people know, and "desert climate" is none. */
export function climate(query) {
  const q = String(query).normalize('NFC').trim().replace(/[\s?;.!,\u037e]+$/u, '').replace(/\s+/g, ' ').replace(/’/g, "'"); let f = [...q].map(c => fold(c) || c).join(''), raw = q; if (f.length !== q.length || f.length > 90) return null; const cut = (i, j) => { f = (f.slice(0, i) + f.slice(j)).trimStart(); raw = (raw.slice(0, i) + raw.slice(j)).trimStart(); };
  const m = MONTH.exec(f); let month = 0; if (m && (m.index > 0 || m[0].length < f.length)) { month = monthOf(m); const [i, j] = m.indices[0]; cut(i, j); }
  for (const [ask, re, need] of FORMS) { const x = re.exec(f); if (!x || (need && !month)) continue; const [i, j] = x.indices.groups.p, name = f.slice(i, j).trim(); if (NOT.test(name) || /\d/.test(name) || MONTH.test(' ' + name)) return null; const land = ask && ask !== 'snow' && codeOf(name); if (land && !SMALL.includes(land)) return null; const loose = re.source.startsWith('^(?<p>'); return { place: raw.slice(i, j).trim(), month, ask, el: /[α-ω]/.test(f), ...(loose && { loose }), ...(loose && !month && { guess: true }) }; } return null;
}

/** The ten whole years before this one. */
export const years = now => [now - 10, now - 1];
export const climateUrl = (p, now) => 'https://archive-api.open-meteo.com/v1/archive?' + new URLSearchParams({ latitude: p.latitude, longitude: p.longitude, start_date: `${years(now)[0]}-01-01`, end_date: `${years(now)[1]}-12-31`, daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum', timezone: 'auto' });
/** Twelve months from the days: { high, low } on average, { top, bottom } the extremes, wet: days with a millimeter of rain or more, rain: millimeters, snow: days with a centimeter of snow or more. Null when too many days are missing. */
export function monthsIn(json) {
  const d = json?.daily, out = Array.from({ length: 12 }, () => ({ n: 0, high: 0, low: 0, top: -99, bottom: 99, wet: 0, rain: 0, snow: 0 })), seen = new Set(); if (!d?.time?.length) return null;
  d.time.forEach((day, i) => { const a = d.temperature_2m_max?.[i], b = d.temperature_2m_min?.[i], x = out[+day.slice(5, 7) - 1]; if (a == null || b == null) return; seen.add(day.slice(0, 7)); x.n++; x.high += a; x.low += b; x.top = Math.max(x.top, a); x.bottom = Math.min(x.bottom, b); const r = d.precipitation_sum?.[i] || 0; x.rain += r; if (r >= 1) x.wet++; if ((d.snowfall_sum?.[i] || 0) >= 1) x.snow++; });
  if (out.some(x => x.n < 28)) return null; return out.map((x, i) => { const y = [...seen].filter(s => +s.slice(5) === i + 1).length; return { high: x.high / x.n, low: x.low / x.n, top: x.top, bottom: x.bottom, wet: x.wet / y, rain: x.rain / y, snow: x.snow / y }; });
}
/** The months in which most people find it pleasant outside, by the weather alone: days between 20 and 30 degrees, with rain on at most one in three. */
export const pleasant = l => l.flatMap((x, i) => (x.high >= 20 && x.high <= 30 && x.wet <= 10 ? [i + 1] : []));
/** The month that is it most: 'wet', 'dry', 'hot', 'cold' or 'snow'. */
export const most = (l, ask) => { const of = { wet: x => x.rain, dry: x => -x.rain, hot: x => x.high, cold: x => -x.low, snow: x => x.snow }[ask], v = l.map(of); return v.indexOf(Math.max(...v)) + 1; };
/** [4, 5, 6, 9, 10] -> [[4, 6], [9, 10]], also over the turn of the year. */
export function spans(l) { const out = []; for (const m of l) { const x = out.at(-1); if (x && x[1] === m - 1) x[1] = m; else out.push([m, m]); } if (out.length > 1 && out[0][0] === 1 && out.at(-1)[1] === 12) { out[0][0] = out.at(-1)[0]; out.pop(); } return out; }
