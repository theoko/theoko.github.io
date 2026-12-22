// The services of a feast: what each church of a city has on the day and on the day before. No DOM here, so tests can import it.
const NATIONAL = new Set(['language', 'eoka', 'cyprus']), host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
export const isLiturgy = title => /liturg|λειτουργ/i.test(title);
/** The church of a list of places that an event comes from. Two churches of a city can have the same name, so the site decides between them. */
export function churchOf(e, places) { const l = places.filter(p => p.name === e.source); return l.length < 2 ? l[0] : l.find(p => host(p.web) === host(e.url)) || l[0]; }
/**
 * The churches with a service on the feast or the day before, by name: { name, place, items }. An entry for the whole day is left out when the church gives hours for the same day.
 * `evening` is how many have a Liturgy on the day before from 3 PM on, `morning` how many have one on the day.
 */
export function hoursOf(feast, events, places = []) {
  if (NATIONAL.has(feast.id)) return null; const eve = new Date(Date.parse(feast.date + 'T00:00Z') - 864e5).toISOString().slice(0, 10), by = new Map();
  for (const e of events) {
    const day = e.start.slice(0, 10); if (e.kind !== 'service' || (day !== eve && day !== feast.date)) continue; const place = churchOf(e, places), key = place?.id || `${e.source} ${host(e.url)}`;
    if (!by.has(key)) by.set(key, { name: e.source, place, items: [] }); by.get(key).items.push({ day, eve: day === eve, time: e.start.length > 10 ? e.start.slice(11, 16) : '', title: e.title, liturgy: isLiturgy(e.title), url: e.url, event: e });
  }
  const list = [...by.values()].map(c => ({ ...c, items: c.items.filter((x, i, l) => (x.time || !l.some(y => y.day === x.day && y.time)) && l.findIndex(y => y.day === x.day && y.time === x.time && y.title === x.title) === i).sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : 1)) })).sort((a, b) => a.name.localeCompare(b.name));
  return list.length ? { list, eve, evening: list.filter(c => c.items.some(x => x.eve && x.liturgy && x.time >= '15')).length, morning: list.filter(c => c.items.some(x => !x.eve && x.liturgy)).length } : null;
}
/** Only the churches and hours with a Liturgy. */
export const liturgies = list => list.map(c => ({ ...c, items: c.items.filter(x => x.liturgy) })).filter(c => c.items.length);
