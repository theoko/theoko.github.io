// One line under each project on the home page, from the data that the apps themselves show.
import { h } from './lib/dom.js';
import { loadData } from './lib/data.js';
const nf = n => Math.round(n).toLocaleString('en-US'), day = (s, o = {}) => new Date(s.slice(0, 10) + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC', ...o });
const hour = s => new Date(s + ':00Z').toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
/** d: data/home/index.json. Gives [id of the project, text, address]. What has no data gets no line. */
export function lines(d, now = Date.now()) {
  const next = d.events?.find(e => Date.parse(e.at) > now), t = d.tools, tools = t && [t.node && `Node.js ${t.node}`, t.python && `Python ${t.python}`, t.java && `Java ${t.java}`].filter(Boolean);
  return [
    d.search && ['tsearch', `On the map: ${nf(d.search.pages)} pages and ${nf(d.search.links)} links between them, read on ${day(d.search.updated)}`, 'tsearch/graph.html'],
    next && ['greek-community-events', `Next: ${next.title}, ${day(next.wall, { weekday: 'long' })}, ${hour(next.wall)} in ${next.city}`, `greek-events/?city=${next.id}`],
    d.places && ['greek-community-events', `${nf(d.places.spots)} places to eat and shop in ${d.places.cities} ${d.places.cities === 1 ? 'city' : 'cities'}`, 'greek-events/#food'],
    d.stocks && ['stock-trends', `${day(d.stocks.day, { weekday: 'long' })}: ${d.stocks.title}`, `stock-trends/#brief=${d.stocks.day}`],
    tools?.length > 0 && ['dev-env-ai', `Newest on ${day(t.updated)}: ${tools.join(', ')}`, 'dev-env-ai/'],
  ].filter(Boolean);
}
if (typeof document !== 'undefined') loadData('home/index.json').then(d => { for (const [id, text, href] of lines(d)) document.getElementById(id)?.querySelector('.name')?.append(h('p', { class: 'now' }, h('a', { href }, text))); }, () => { /* the page is complete without these lines */ });
