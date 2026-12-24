// The days of a feast in a question about churches and events, and the church that the question names: "Christmas liturgy at St. Demetrios in Astoria". No DOM and no network.
import { feasts } from '../greek-events/feasts.js';
import { finder } from '../greek-events/find.js';
import { FEAST, withoutPlaces } from './site.js';

/** [the words, the feast in feasts.js, days before it and after it, how a sentence says them]. The longer names come first: Christmas Eve is not Christmas. */
const DAYS = [
  ['christmas eve|παραμονη (?:των )?χριστουγεννων', 'christmas', -1, -1, 'on Christmas Eve'], ['christmas day', 'christmas', 0, 0, 'on Christmas Day'], ['christmas|xmas|χριστουγενν\\p{L}*', 'christmas', -1, 0, 'for Christmas'],
  ['new years? eve|παραμονη (?:τησ )?πρωτοχρονιασ', 'basil', -1, -1, 'on New Year’s Eve'], ['new years? day|ανημερα πρωτοχρονιασ', 'basil', 0, 0, 'on New Year’s Day'], ['new years?|πρωτοχρονια\\p{L}*', 'basil', -1, 0, 'for New Year'],
  ['theophany|epiphany|blessing of (?:the )?waters?|θεοφαν\\p{L}*|φωτα|φωτων', 'theophany', -1, 0, 'for Theophany'], ['clean monday|kathara deftera|καθαρα\\p{L}? δευτερα\\p{L}?', 'clean', 0, 0, 'on Clean Monday'], ['palm sunday|κυριακη των βαιων', 'palm', 0, 0, 'on Palm Sunday'],
  ['holy week|μεγαλη\\p{L}? (?:ε|ο)βδομαδα\\p{L}?', 'pascha', -7, -1, 'in Holy Week'], ['(?:holy|great) thursday|μεγαλη\\p{L}? πεμπτη\\p{L}?', 'pascha', -3, -3, 'on Holy Thursday'], ['(?:good|holy|great) friday|μεγαλη\\p{L}? παρασκευη\\p{L}?', 'friday', 0, 0, 'on Good Friday'], ['(?:holy|great) saturday|μεγαλο\\p{L}? σαββατο\\p{L}?', 'pascha', -1, -1, 'on Holy Saturday'],
  ['easter|pascha|πασχα|πασχαλιν\\p{L}*', 'pascha', -1, 0, 'for Easter'], ['independence day|25(?:th)? (?:of )?march|march 25(?:th)?|25η? μαρτιου', 'annunciation', 0, 0, 'on March 25'], ['ohi day|oxi day|28η? οκτωβριου', 'ohi', 0, 0, 'on Ohi Day'],
].map(([words, id, before, after, name]) => ({ re: new RegExp(`(?<=\\s)(?:${words})(?=\\s)`, 'gu'), id, before, after, name }));
const plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);

/** The days of the feast that a question names, the next time that it comes, as daysIn() gives them. null when it names none. A feast that has begun starts today. */
export function feastDays(s, today) {
  const f = DAYS.find(x => { x.re.lastIndex = 0; return x.re.test(s); }); if (!f) return null; const on = feasts(plus(today, -7), plus(today, 372)).find(x => x.id === f.id && plus(x.date, f.after) >= today); if (!on) return null;
  const from = plus(on.date, f.before); return { from: from > today ? from : today, to: plus(on.date, f.after + 1), name: f.name };
}

const COMMON = new Set('saint saints sts greek orthodox church cathedral holy community parish archdiocesan christian christ the and our lady hellenic chapel monastery shrine center centre'.split(' '));
/** The town of an address: its last part. */
export const townOf = x => String(x.address || '').split(',').at(-1).trim();
/** The churches that a question names, by the words that set them apart: "trinity", "demetrios", «Δημήτριος». Two of them are left when it says only what they share, such as "St. John". The town of one counts when the question says it too. */
export function churchesIn(s, sources, city = '') {
  const flat = String(s).normalize('NFD').replace(/\p{M}/gu, ''), said = withoutPlaces(s).replace(new RegExp(FEAST.source, 'gu'), ' '), own = x => [...new Set(String(x.name).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/\p{L}{4,}/gu) || [])].filter(w => !COMMON.has(w));
  const l = sources.map(x => { const n = own(x).filter(a => finder(a)(said)).length, town = townOf(x).toLowerCase(); return { x, n: n && n + (town && flat.includes(` ${town} `) ? (town === city.toLowerCase() ? 0.25 : 0.5) : 0) }; }), most = Math.max(0, ...l.map(y => y.n)); return most ? l.filter(y => y.n === most).map(y => y.x) : [];
}
/** The churches of a part of the city: those whose address says its name, and those within four kilometers. */
export function churchesBy(near, sources) {
  const far = x => Math.hypot((x.lon - near.lon) * 111.3 * Math.cos(near.lat * Math.PI / 180), (x.lat - near.lat) * 111.3); return sources.filter(x => String(x.address || '').toLowerCase().includes(near.name.toLowerCase()) || (x.lat != null && far(x) < 4));
}
