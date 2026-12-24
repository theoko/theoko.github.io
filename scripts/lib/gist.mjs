// The few facts that the home page shows about each app, taken from the data the other collectors wrote.
import { toUtc } from '../../greek-events/extract.js';
import { isGreek } from '../../greek-events/food.js';
// Of all events the ones that sound open to everyone: a feast or a concert, not the party of a school or a youth group.
const OPEN = /festiv|\bfest\b|concert|glendi|\bdance\b|greek night|\bgala\b|parade|lecture|exhibit|\bfilm|theat|bazaar|taverna|pan[iy][gy][iy]ri|vasilopit|music|celebrat|luncheon|reception|party|χορο|γιορτ|συναυλ|πανηγυρ|βασιλοπιτ|διαλεξ/, INNER = /school|nursery|academy|youth|goya|\bjoy\b|\bhope\b|\byal\b|\bya\b|\bcamp\b|class|lesson|practice|rehears|committee|women|\bmen.?s\b|senior|altar|\bhall\b|kitchen|\bsale\b|volunteer|student|clergy|\bsell\b|dance (group|troupe|preview)|σχολει/;
const open = t => { const s = t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); return OPEN.test(s) && !INNER.test(s); };
const newest = l => l?.find(x => x[2])?.[2]?.split('+')[0] || null;
/** read(path): the parsed file under data/, or null. cities: [{ id, en }]. A part whose data is missing is left out. */
export function gist(read, cities, now = Date.now()) {
  const out = {}, docs = read('tsearch/docs.json'), ix = read('tsearch/index.json'), day = read('stock-trends/days.json')?.[0], gamma = read('gamma/index.json')?.days?.BTC?.at(-1), tools = read('versions/index.json');
  if (docs && ix) out.search = { pages: docs.docs.length, links: ix.edges.length / 2, updated: docs.updated };
  if (day) out.stocks = { day: day.day, title: day.title };
  if (gamma) out.gamma = { day: gamma[0], price: gamma[1], net: gamma[2] };
  if (tools) out.tools = { updated: tools.updated, node: newest(tools.tools.node), python: newest(tools.tools.python), java: newest(tools.tools.java) };
  const food = cities.map(c => read(`greek-food/${c.id}.json`)).filter(Boolean); if (food.length) out.places = { spots: food.reduce((s, f) => s + f.spots.filter(isGreek).length, 0), cities: food.length };
  // Only what has an hour, so that the page can tell what comes next. Two organizers can list the same evening.
  const next = cities.flatMap(c => { const d = read(`greek-events/${c.id}.json`); return (d?.events || []).filter(e => e.kind === 'event' && !e.allDay && e.start.length === 16 && e.title.length <= 80 && open(e.title)).map(e => ({ title: e.title, wall: e.start, at: new Date(toUtc(e.start, d.tz)).toISOString().slice(0, 16) + 'Z', city: c.en, id: c.id })); }).filter(e => Date.parse(e.at) > now);
  next.sort((a, b) => a.at.localeCompare(b.at)); if (next.length) out.events = next.filter((e, i) => !next.slice(0, i).some(x => x.at === e.at && x.id === e.id)).slice(0, 40); return out;
}
