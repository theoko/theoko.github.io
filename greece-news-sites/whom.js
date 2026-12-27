// Whom to tell a piece of news: the sites of the place first, then those around it, those on its subject, and at the end the ones that the whole country opens. No network and no DOM.
import { GROUPS } from './logic.js';
import { NEAR, town, townIn } from './towns.js';
import { REGION, WHERE } from '../tsearch/press.js';
import { fold } from '../tsearch/figures.js';

const REGIONS = new Set(['Crete', 'Central Macedonia', 'Thessaly', 'Western Greece', 'Peloponnese', 'Epirus', 'Eastern Macedonia and Thrace', 'Western Macedonia', 'Central Greece', 'Ionian Islands', 'North Aegean', 'South Aegean', 'Attica']);
const named = s => { const f = fold(s).replace(/^(?:(?:in|from|the|στην?|στον?|στα|στισ|την?|τον?|τα|τισ|η|ο|οι) )+/, '').trim(); return f && WHERE.find(w => w[0].toLowerCase() === f || new RegExp(`^(?:${w[1]}|${w[2]})$`).test(f)); };
/** A place that somebody wrote, as { place, el, en }: a town, an island, a prefecture or a region. `inside` reads it out of a whole sentence. null for one that is not known. */
export function spot(text, inside = false) {
  const s = String(text || '').trim(), t = s && (town(s) || (inside && townIn(s)?.town)); if (t) return { place: t.place, el: t.el, en: t.en };
  const w = s && (named(s) || (inside && WHERE.find(x => new RegExp(`(?:^| )(?:${x[1]}|${x[2]})(?= |$)`).test(fold(s))))); return w ? { place: w[0], el: '', en: w[0] } : null;
}
/** Where a place is: "in Laconia", «στη Λακωνία». */
export const inPlace = (p, el) => (el ? WHERE.find(w => w[0] === p)?.[3] || (p === 'Ithaca' ? 'στην Ιθάκη' : p) : `in ${/Aegean|Islands|Peloponnese|Cyclades|Dodecanese/.test(p) ? 'the ' : ''}${p}`);
/** "About Laconia", «για τη Λακωνία». */
export const forPlace = (p, el) => (el ? `για ${inPlace(p, true).replace(/(^| )στ(?=\S)/g, '$1τ')}` : inPlace(p, false).replace(/^in /, 'about '));
/** "From Laconia", «από τη Λακωνία». */
export const fromPlace = (p, el) => (el ? `από ${inPlace(p, true).replace(/(^| )στ(?=\S)/g, '$1τ')}` : inPlace(p, false).replace(/^in /, 'from '));
/** The region of a place, from the list itself and, for a place without a site, from what tSearch knows. */
export const regionOf = (rows, p) => (REGIONS.has(p) ? p : rows.find(r => r.place === p)?.region || REGION[p] || (NEAR.some(l => l.includes(p)) ? 'South Aegean' : p === 'Lasithi' ? 'Crete' : p === 'Ithaca' ? 'Ionian Islands' : ''));

/** The ones opened most first. A site that nobody has looked at, or that left the report, comes after the others. */
const by = (a, b) => (!a.group - !b.group) || ((a.from === 'n') - (b.from === 'n')) || a.rank - b.rank || a.name.localeCompare(b.name);
/** The groups for a place and a subject, in the order in which it makes sense to write to them: [{ id, list }]. Every site stands in one group only. `fold` marks the ones that are only for news that reaches further than the place. */
export function whom(rows, { place = '', about = '' } = {}) {
  const used = new Set(), out = [], take = (id, test, { most = 99, far = false } = {}) => { const list = rows.filter(r => !used.has(r) && test(r)).sort(by).slice(0, most); for (const r of list) used.add(r); if (list.length) out.push({ id, list, far }); }, region = place && regionOf(rows, place), whole = place === region;
  if (place) {
    const near = NEAR.find(l => l.includes(place)) || [], all = ['Cyclades', 'Dodecanese'].includes(place); take('here', r => (whole ? r.region === region : r.place === place || (all && near.includes(r.place))));
    if (!whole) { take('around', r => r.region === region && (r.place === region || near.includes(r.place))); take('region', r => r.region === region, { far: out.length > 0 }); }
  }
  if (about) take('about', r => r.about === about, { most: 12 });
  take('all', r => !r.place && !r.about && r.group > 0 && r.group <= 2 && r.from !== 'n', { most: 15, far: out.length > 0 }); return out;
}
/** How often a site is opened, in the words of the report: "top 5,000". */
export const often = (r, el) => { const n = GROUPS[r.group - 1]; return n ? (el ? `στα πρώτα ${n.toLocaleString('el-GR')}` : `top ${n.toLocaleString('en-US')}`) : el ? 'όχι στην τελευταία έκθεση' : 'not in the last report'; };
/** A search for the page where a site says how to reach it. The list holds no email addresses. */
export const contact = r => `https://www.google.com/search?q=${encodeURIComponent(`site:${r.domain} επικοινωνία`)}`;
/** The rows of a spreadsheet: who, where, how often, whose it is, and what somebody noted about each. */
export const sheet = (groups, { mails = {}, sent = {} } = {}) => [['site', 'address', 'place', 'region', 'subject', 'how often it is opened in Greece', 'owner', 'email', 'sent on'], ...groups.flatMap(g => g.list.map(r => [r.name, `https://${r.domain}/`, r.place, r.region, r.about, often(r), (r.known?.owners || []).map(o => o[1] || o[0]).join(', '), mails[r.domain] || '', sent[r.domain] || '']))];
