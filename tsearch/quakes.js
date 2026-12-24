// "earthquake today", "σεισμός Κρήτη": reads whether a search asks about the earthquakes of these days, and picks them from the list of the United States Geological Survey. No DOM and no network here, so tests can import it.
import { fold } from './text.js';

const FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/';
/** The list for the whole world, from magnitude 4.5, and the longer one for a place. Both hold seven days. */
export const LISTS = { world: FEED + '4.5_week.geojson', place: FEED + '2.5_week.geojson' };
const E = '(?:earthquakes?|quakes?|tremors?)', S = '(?:σεισμ(?:οσ|οι|ο|ου|ων|ουσ)|σεισμικ(?:η|εσ) (?:δραστηριοτητα|δονηση|δονησεισ))', NOW = '(?:right now|just now|now|today|tonight|yesterday|this week|this morning|recently|a (?:minute|moment) ago|live|latest|news)', TORA = '(?:τωρα|μολισ τωρα|σημερα|χθεσ|χτεσ|αποψε|πριν (?:απο )?λιγο|αυτη τη στιγμη|live|νεα)', LAST = '(?:latest|last|recent|most recent|newest|new|today[\'’]?s|current|live|strongest|biggest|largest)', TELEUT = '(?:τελευται(?:οσ|οι|ο|ουσ)|προσφατ(?:οσ|οι|ουσ)|νεοσ|τωρινοσ|σημεριν(?:οσ|οι))';
const P = '(.{2,40}?)', AT = '(?:in|near|around|at|close to|off)', STO = '(?:σε|στην?|στον?|στισ|στα|στουσ|κοντα σ(?:ε|την?|τον?|τα|τισ))';
/** [what to match, whether a place stands in it, whether the words can only mean these days]. */
const RULES = [
  [`(?:any |all |the |list of )*(?:${LAST} )*${E} ${NOW}`, 0, 1], [`(?:any |all |the |list of )*(?:${LAST} )+${E}(?: ${NOW}| map| list)*`, 0, 1], [`(?:was|is|were|are) there (?:an? |any )?${E}(?: ${NOW})?`, 0, 1], [`(?:did we|did you) (?:just )?(?:have|feel) an? ${E}(?: ${NOW})?`, 0, 1], [`where was the (?:${LAST} )?${E}(?: ${NOW})?`, 0, 1],
  [`(?:was|is|were|are) there (?:an? |any )?${E}(?: ${NOW})? ${AT} ${P}(?: ${NOW})?`, 1, 1], [`(?:any |all |the |list of )*(?:${LAST} )*${E}(?: ${NOW})? ${AT} ${P}(?: ${NOW})?`, 1, 1], [`${E} ${NOW} ${P}`, 1, 1], [`${E} ${P} ${NOW}`, 1, 1], [`${P} ${E} ${NOW}`, 1, 1], [`${E} ${P}`, 1, 0], [`${P} ${E}`, 1, 0],
  [S, 0, 1], [`(?:${TELEUT} |ο |οι )*${S} ${TORA}`, 0, 1], [`(?:ο |οι )?(?:${TELEUT} )+${S}(?: ${TORA})?`, 0, 1], [`(?:που )?(?:μολισ )?(?:εγινε|εκανε|ειχαμε|ειχε)(?: ${TORA})? ${S}(?: ${TORA})?`, 0, 1], [`ποτε εγινε ο τελευταιοσ ${S}`, 0, 1],
  [`(?:μολισ )?(?:εγινε|εκανε|ειχαμε|ειχε)(?: ${TORA})? ${S}(?: ${TORA})? ${STO} ${P}(?: ${TORA})?`, 1, 1], [`(?:${TELEUT} |ο |οι )*${S}(?: ${TORA})? (?:${STO} )?${P}(?: ${TORA})?`, 1, 1],
].map(([s, place, sure]) => [new RegExp(`^${s}$`, 'd'), !!place, !!sure]);
/** Words after or before "earthquake" that are no place. */
const OTHER = /^(?:(?:the|a|an|what|how|why|when|which|who|do|does|can|is|are|τι|πωσ|γιατι|ποτε|ποιοσ)(?: .*)?|insurance|engineering|kits?|drills?|weather|lights?|magnitude|scale|preparedness|safety|proof|resistant|prediction|definition|meaning|causes?|waves?|zones?|faults?|movies?|films?|game|emoji|bird|baroque|swarm|warning(?: system)?|alerts?|app|damage|history|facts|ever|the past|(?:big|largest|biggest|strongest|great|major|small|strong|deadliest|worst)|μεγαλ(?:οσ|οι)|ισχυρ(?:οσ|οι)|ασφαλεια|κλιμακα ριχτερ|ριχτερ|μετρα.*|οδηγιεσ.*|εφαρμογη|ιστορια|βαθμου?σ?|.*\d.*)$/;
/** { place, sure, el, word } for a search about the earthquakes of these days, or null. The place is as it was typed, or empty. sure: the words can mean nothing else, word: it is the one word, which can also ask what an earthquake is. */
export function quakes(query) {
  const q = String(query).normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[?;.!\s]+$/u, ''), f = fold(q); if (q.length > 80 || f.length !== q.length || !/quake|tremor|σεισμ/.test(f)) return null;
  for (const [re, at, sure] of RULES) { const m = re.exec(f); if (!m) continue; if (!at) return { place: '', sure, el: /[α-ω]/.test(f), word: !f.includes(' ') }; if (OTHER.test(m[1])) return null; const [a, b] = m.indices[1], place = q.slice(a, b).replace(/^the /i, ''); if (/^(?:world|earth|κόσμο|κοσμο|κόσμος)$/i.test(place)) return { place: '', sure, el: false }; if (/^(?:me|my area|here|εδώ|εδω|εμένα)$/i.test(place)) return null; return { place, sure, el: /[α-ω]/.test(f) }; }
  return null;
}

const STATES = 'Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware Florida Georgia Hawaii Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana Maine Maryland Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada New_Hampshire New_Jersey New_Mexico New_York North_Carolina North_Dakota Ohio Oklahoma Oregon Pennsylvania Rhode_Island South_Carolina South_Dakota Tennessee Texas Utah Vermont Virginia Washington West_Virginia Wisconsin Wyoming CA Puerto_Rico'.split(' ').map(s => s.replace(/_/g, ' '));
/** The American state with this name, which the service for places does not know. Georgia is a country too. */
export const stateOf = name => STATES.find(s => s.length > 2 && s !== 'Georgia' && fold(s) === fold(name)) || '';
/** Countries that the list calls by another name than others do, or by the name of a sea. */
const ALSO = { GR: ['Greece', 'Aegean Sea', 'Crete', 'Dodecanese Islands'], TR: ['Turkey', 'Türkiye'], MM: ['Burma', 'Myanmar', 'Burma (Myanmar)', 'Myanmar (Burma)'], CZ: ['Czech Republic', 'Czechia'], CD: ['Democratic Republic of the Congo'], BA: ['Bosnia and Herzegovina'], MK: ['North Macedonia', 'Macedonia'], JP: ['Japan', 'Japan region'] };
const far = (a, b) => { const r = x => x * Math.PI / 180, d = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(d)); };
/** The earthquakes of a list, the latest first: [{ mag, place, time, url, lat, lon, km }]. */
export const listed = json => (json?.features || []).map(({ properties: p = {}, geometry: g }) => ({ mag: p.mag, place: String(p.place || ''), time: p.time, url: p.url, lon: g?.coordinates?.[0], lat: g?.coordinates?.[1], km: g?.coordinates?.[2], type: p.type })).filter(x => Number.isFinite(x.mag) && x.time > 0 && x.place && (!x.type || x.type === 'earthquake')).sort((a, b) => b.time - a.time);
/** Those of a place: { name, code, kind, lat, lon }, with the English name. A country and an American state are read from the words of the list, anything else is a circle around its middle. Returns { list, km }, km being the size of the circle. */
export function around(list, { name, code, kind, lat, lon }) {
  const ends = l => x => l.some(n => new RegExp(`(?:^|[ ,])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?: region| border region|-.*)?$`, 'i').test(x.place));
  if (kind === 'country') { const names = code === 'US' ? STATES : ALSO[code] || [name]; return { list: list.filter(x => ends(names)(x) && !(code === 'US' && /, Mexico$/.test(x.place))), km: 0 }; }
  if (kind === 'state' && code === 'US') return { list: list.filter(ends(name === 'California' ? ['California', 'CA'] : [name])), km: 0 };
  const km = kind === 'state' ? 200 : 150; return { list: list.filter(x => far({ lat, lon }, x) <= km), km };
}
/** "3 hours ago" for a time in milliseconds. */
export function ago(time, now, el = false) { const m = Math.max(0, Math.round((now - time) / 6e4)), say = (n, one, many, ena, polla) => (el ? `πριν ${n} ${n === 1 ? ena : polla}` : `${n} ${n === 1 ? one : many} ago`); return m < 1 ? (el ? 'μόλις τώρα' : 'just now') : m < 60 ? say(m, 'minute', 'minutes', 'λεπτό', 'λεπτά') : m < 1440 ? say(Math.round(m / 60), 'hour', 'hours', 'ώρα', 'ώρες') : say(Math.round(m / 1440), 'day', 'days', 'ημέρα', 'ημέρες'); }
