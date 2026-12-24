// How far two places are apart when nothing stands between their names ("distance Athens London", "απόσταση Αθήνα Λονδίνο"), and how long a flight between them takes. which.js reads the questions that part the two names clearly. No DOM and no network here: the card finds the places.
import { fold } from './figures.js';
import { apart, toward, which } from './which.js';

const FLY = '(?:direct |non-?stop )?(?:flights?|fly|flight time|plane ride)', DRIVE = '(?:drive|car ride|road trip)', CAR = '(?:το )?αυτοκινητο', PLANE = '(?:το )?αεροπλανο', LONG = '(?:ποσεσ ωρεσ|ποση ωρα|ποσο|ποσο χρονο|ποσα λεπτα|τι διαρκεια)', DOES = '(?: (?:ειναι|διαρκει|κανει|κανω|κανουμε|κρατα|κραταει|θελει|εχει))?', LINKS = '(?:between |from |of |απο |μεταξυ |αναμεσα σε |αναμεσα )?';
/** What is asked, and where the two names stand. */
const FORMS = [
  ['fly', `^how (?:long|many hours)(?: is| does| would| will)?(?: the| a| it take to| it takes to| to)? ${FLY}(?: take)? ${LINKS}(?<two>.+?)(?: take| last)?$`], ['fly', `^(?:(?:what(?:'?s| is) )?the )?(?:flight|flying|plane) (?:time|times|duration|hours|length) ${LINKS}(?<two>.+)$`], ['fly', '^(?<two>.+?) (?:flight|flying|plane) (?:time|duration|hours)$'], ['fly', `^how (?:long|many hours) (?:is it |does it take )?${LINKS}(?<two>.+?) by (?:plane|air|airplane)$`],
  ['fly', `^${LONG}${DOES}(?: η| μια| με)? (?:πτηση|αεροπορικωσ|${PLANE}) ${LINKS}(?<two>.+)$`], ['fly', `^${LONG}${DOES} ${LINKS}(?<two>.+?) (?:με ${PLANE}|αεροπορικωσ)$`], ['fly', `^(?:ποια ειναι )?(?:η |οι |ο )?(?:διαρκεια|χρονοσ|ωρεσ) (?:τησ )?(?:πτηση|πτησησ|πτησεων) ${LINKS}(?<two>.+)$`], ['fly', `^πτηση ${LINKS}(?<two>.+?) (?:διαρκεια|ωρεσ|ποσεσ ωρεσ|ποση ωρα|χρονοσ)$`],
  ['drive', `^how (?:long|far|many hours)(?: is| does| would)?(?: the| a| it take to| to)? ${DRIVE} ${LINKS}(?<two>.+)$`], ['drive', `^(?:the )?driving (?:time|distance|hours) ${LINKS}(?<two>.+)$`], ['drive', '^(?<two>.+?) driving (?:time|distance)$'], ['drive', `^${LONG}${DOES} με ${CAR} ${LINKS}(?<two>.+)$`], ['drive', `^${LONG}${DOES} ${LINKS}(?<two>.+?) με ${CAR}$`],
  ['far', `^(?:(?:what(?:'?s| is) )?the )?distance ${LINKS}(?<two>.+)$`], ['far', '^(?<two>.+?) distance$'], ['far', `^(?:how many )?(?:kms?|kilomet(?:er|re)s|miles)(?: is it| is| are there)? ${LINKS}(?<two>.+)$`], ['far', '^(?<two>.+ to .+?)(?: in)? (?:kms?|kilomet(?:er|re)s|miles)$'],
  ['far', `^(?:(?:ποια|ποση|τι) (?:ειναι )?)?(?:η )?(?:χιλιομετρικη )?αποσταση(?: (?:εχει|εχουν|ειναι))? ${LINKS}(?<two>.+)$`], ['far', '^(?<two>.+?) (?:χιλιομετρικη )?αποσταση$'], ['far', `^(?:ποσα )?(?:χιλιομετρα|χλμ|km)(?: (?:ειναι|απεχει|απεχουν|εχει))? ${LINKS}(?<two>.+)$`], ['far', '^(?<two>.+?) (?:ποσα )?(?:χιλιομετρα|χλμ|km)$'], ['far', `^ποσο (?:μακρια (?:ειναι|βρισκεται)|απεχει|απεχουν) ${LINKS}(?<two>.+)$`],
].map(([ask, re]) => [ask, new RegExp(re, 'd')]);
const PART = [/ (?:to|and|till|until|μεχρι|εωσ|ωσ|και|προσ|για|με|απο|στην?|στον?|στισ?|στα|στουσ|σε) /, / [-–/] |, /, /[-–/]/], THE = /^(?:the|from|between|απο|ο|η|το|οι|τα|τον|την|τη|τουσ|τισ|του|τησ|των|στον|στην|στη|στο|στα|στισ|στουσ|σε) (?=\S)/;
/** What stands in a question and in no name of a place: "how many steps in a km" is not about the way from "How" to somewhere. */
const NONE = /^(?:how|what|which|who|why|when|where|is|are|do|does|ποσ\p{L}+|τι|ποι\p{L}+|πωσ|γιατι|ποτε|που)(?: |$)|(?:^| )(?:in|at|of|an?|the|per|ανα|το|ενα|μια)$/u;
/** { ask, cuts: [[a, b], …] } for a search about the way between two places, or null. ask: far, fly or drive. The cuts are the ways to part the names, as they were typed, for the page to try. */
export function way(query) {
  const q = query.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[\s?;.!,]+$/u, ''), f = [...q].map(c => fold(c) || c).join(''); if (f.length !== q.length || f.length > 90 || which(query)) return null;
  for (const [ask, re] of FORMS) {
    const m = re.exec(f); if (!m) continue; const [i, j] = m.indices.groups.two, two = f.slice(i, j), sep = PART.map(p => p.exec(two)).find(Boolean), at = [];
    if (sep) at.push([sep.index, sep.index + sep[0].length]); else if (two.split(' ').length <= 5) for (let k = two.indexOf(' '); k > 0; k = two.indexOf(' ', k + 1)) at.push([k, k + 1]);
    const name = (x, y) => { for (let t; (t = THE.exec(f.slice(x, y))); ) x += t[0].length; return q.slice(x, y).trim(); }, fine = p => p.length > 1 && p.length < 40 && /^[\p{L}\p{M}.'’ -]+$/u.test(p) && !THE.test(fold(p) + ' x') && !NONE.test(fold(p));
    const cuts = at.map(([x, y]) => [name(i, i + x), name(i + y, j)]).filter(([a, b]) => fine(a) && fine(b) && fold(a) !== fold(b)); if (cuts.length) return { ask, cuts };
  } return null;
}

/** Kilometers or miles as people say them: to one decimal under ten, to the ten above a thousand. */
export const about = n => (n < 10 ? +n.toFixed(1) : n >= 1000 ? Math.round(n / 10) * 10 : Math.round(n));
/** Minutes from gate to gate for a flight of so many kilometers: half an hour for the climb, the descent and the ground, the rest at 830 km an hour. 0 where nobody flies. Rounded to five minutes, and to a quarter of an hour on a long way, where the wind decides. */
export const aloft = km => { if (km < 150) return 0; const m = 30 + km / 830 * 60, step = m < 240 ? 5 : 15; return Math.round(m / step) * step; };
/** { km, miles, toward, minutes, road } between two points { latitude, longitude }, or null when they are the same place. */
export function between(a, b) {
  const [p, q] = [a, b].map(x => ({ lat: x.latitude, lon: x.longitude })), km = apart(p, q); if (!(km >= 1)) return null; const at = x => `${x.lat.toFixed(4)},${x.lon.toFixed(4)}`;
  return { km: about(km), miles: about(km / 1.609344), toward: toward(p, q), minutes: aloft(km), road: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(`${at(p)};${at(q)}`)}` };
}
