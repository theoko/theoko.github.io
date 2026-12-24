// Two phrases side by side, year by year: which one more is written about, since when, and whether that could be chance. No DOM.
import { straight } from './engine.js';
import { PLACES, show } from './trend.js';
/** Whether two phrases are one, whichever capitals and whatever kind of apostrophe they are written with. */
export const same = (a, b) => straight(a).trim().toLowerCase() === straight(b).trim().toLowerCase();

const LEAST = 20, NOUN = { papers: 'papers', stories: 'stories', views: 'views' };
/** a, b: the rows { y, v, n } of one place. The last full year decides, and `since` is the first of the years without a break in which the same phrase had more. */
export function pair(a, b, counted, now = new Date()) {
  const y = now.getUTCFullYear() - 1, at = l => l.find(r => r.y === y), [p, q] = [at(a), at(b)]; if (!p || !q) return { way: 'none', y }; const out = { y, a: p, b: q };
  if (counted && p.n + q.n < LEAST) return { ...out, way: 'few' };
  const more = p.v >= q.v ? 'a' : 'b', [hi, lo] = more === 'a' ? [p, q] : [q, p], times = lo.v > 0 ? hi.v / lo.v : null;
  // Few things counted differ by chance alone, and a fifth more is no lead.
  if (times && Math.log(times) < Math.max(Math.log(1.2), counted ? 1.96 * Math.sqrt(1 / hi.n + 1 / Math.max(lo.n, 1)) : 0)) return { ...out, way: 'even' };
  const both = a.filter(r => r.y <= y && b.some(s => s.y === r.y)).map(r => ({ y: r.y, d: r.v - b.find(s => s.y === r.y).v })).sort((m, n) => n.y - m.y); let since = y; for (const r of both) { if (more === 'a' ? r.d > 0 : r.d < 0) since = r.y; else break; }
  return { ...out, way: more, times, since, always: since === both.at(-1).y };
}
const many = t => (t >= 10 ? Math.round(t).toLocaleString('en-US') : t.toFixed(1).replace(/\.0$/, ''));
/** One sentence for one place. `names`: the two phrases. */
export function pairSays(id, c, [a, b]) {
  const n = r => show(id === 'views' ? r.v : r.n);
  if (c.way === 'none') return `Nothing to compare in ${c.y}: one of the two has no number.`; if (c.way === 'few') return `Too few ${NOUN[id]} about either in ${c.y} to compare.`; if (c.way === 'even') return `About as many ${NOUN[id]} for both in ${c.y}: ${n(c.a)} and ${n(c.b)}.`;
  const [x, y, hi, lo] = c.way === 'a' ? [a, b, c.a, c.b] : [b, a, c.b, c.a], when = c.since === c.y ? `, and that is new: the year before it did not lead` : c.always ? `, and more in every year since ${c.since}` : `, and more since ${c.since}`;
  return `“${x}” had ${c.times ? `${many(c.times)} times the ${NOUN[id]} of “${y}”` : `${NOUN[id]}, “${y}” none`} in ${c.y}: ${n(hi)} against ${n(lo)}${id === 'views' ? ' a month' : ''}${when}.`;
}
/** The line on top. found: { id: pair }. */
export function pairHeadline(found, [a, b]) {
  const l = way => Object.entries(found).filter(([, c]) => c.way === way).map(([id]) => ({ papers: 'papers', stories: 'Hacker News', views: 'Wikipedia views' })[id]), and = s => (s.length > 1 ? `${s.slice(0, -1).join(', ')} and ${s.at(-1)}` : s[0]), [x, y, even] = [l('a'), l('b'), l('even')];
  if (!x.length && !y.length) return even.length ? `Both are about level: ${and(even)}.` : 'Too little is written about them to compare.'; const tail = even.length ? ` Level in ${and(even)}.` : '';
  if (x.length && y.length) return `“${a}” leads in ${and(x)}, “${b}” in ${and(y)}.${tail}`; return `“${x.length ? a : b}” is ahead of “${x.length ? b : a}” in ${and(x.length ? x : y)}.${tail}`;
}
/** r, s: what `trend` found for each phrase. Places that both have, compared: { id: pair }. */
export const pairs = (r, s, now = new Date()) => Object.fromEntries(Object.entries(PLACES).filter(([id]) => r[id]?.rows && s[id]?.rows).map(([id, p]) => [id, pair(r[id].rows, s[id].rows, p.counted, now)]));
/** The numbers of both on the same years, null where one has none: { years, a, b }. */
export function side(a, b) { const years = [...new Set([...a, ...b].map(r => r.y))].sort(), v = l => years.map(y => l.find(r => r.y === y)?.v ?? null); return { years, a: v(a), b: v(b) }; }
