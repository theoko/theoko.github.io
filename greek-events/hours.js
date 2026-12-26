// The services of a feast: what each church of a city has on the day and on the day before. No DOM here, so tests can import it.
import { hasStreet, norm } from './extract.js';
const NATIONAL = new Set(['language', 'eoka', 'cyprus']), host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
export const isLiturgy = title => /liturg|λειτουργ/i.test(title);
/** The church of a list of places that an event comes from. Two churches of a city can have the same name: then the site decides, or the street or the town in the event's own place. No church is better than the wrong one. */
export function churchOf(e, places) {
  const l = places.filter(p => p.name === e.source); if (l.length < 2) return l[0];
  const at = ` ${norm(e.place || '')} `, one = fits => { const [a, more] = l.filter(p => p.address && fits(p.address)); return more ? undefined : a; };
  return l.find(p => host(p.web) && host(p.web) === host(e.url)) || one(a => hasStreet(at, a)) || one(a => at.includes(` ${norm(a.split(', ').at(-1))} `));
}
/** Whether another church of the list has the same name to the eye: one of them can be written with a no-break space or another apostrophe. */
export const hasTwin = (p, places) => places.some(s => s !== p && norm(s.name) === norm(p.name));
/** Whether a place is the church itself: its street, with nothing before it where the address has no number, or no word that its name and address do not have, such as “Belmore” or “Cathedral”. */
function isHome(at, name, address) { const [street, town] = address.split(', '), own = ` ${norm(`${name} ${address}`)} `; return hasStreet(at, address) || (!!town && norm(at).startsWith(norm(street))) || norm(at).split(' ').every(w => own.includes(` ${w} `)); }
/**
 * The churches with a service on the feast or the day before, by name: { name, place, address, items }. An entry for the whole day is left out when the church gives hours for the same day.
 * A church that is not in the list has the address that its own program gives. An item has a `place` when the church names another one: a parish can go to another one for a feast.
 * `evening` is how many have a Liturgy on the day before from 3 PM on, `morning` how many have one on the day.
 */
export function hoursOf(feast, events, places = []) {
  if (NATIONAL.has(feast.id)) return null; const eve = new Date(Date.parse(feast.date + 'T00:00Z') - 864e5).toISOString().slice(0, 10), by = new Map();
  for (const e of events) {
    const day = e.start.slice(0, 10); if (e.kind !== 'service' || (day !== eve && day !== feast.date)) continue; const place = churchOf(e, places), key = place?.id || `${e.source} ${host(e.url)}`;
    if (!by.has(key)) by.set(key, { name: e.source, place, address: place?.address || e.place || '', items: [] }); const c = by.get(key); c.items.push({ day, eve: day === eve, time: e.start.length > 10 ? e.start.slice(11, 16) : '', title: e.title, place: !e.place || isHome(e.place, c.name, c.address) ? '' : e.place, liturgy: isLiturgy(e.title), url: e.url, event: e });
  }
  const list = [...by.values()].map(c => ({ ...c, items: c.items.filter((x, i, l) => (x.time || !l.some(y => y.day === x.day && y.time)) && l.findIndex(y => y.day === x.day && y.time === x.time && y.title === x.title) === i).sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : a.day + a.time > b.day + b.time ? 1 : 0)) })).sort((a, b) => a.name.localeCompare(b.name));
  return list.length ? { list, eve, evening: list.filter(c => c.items.some(x => x.eve && x.liturgy && x.time >= '15')).length, morning: list.filter(c => c.items.some(x => !x.eve && x.liturgy)).length } : null;
}
/** Only the churches and hours with a Liturgy. */
export const liturgies = list => list.map(c => ({ ...c, items: c.items.filter(x => x.liturgy) })).filter(c => c.items.length);
