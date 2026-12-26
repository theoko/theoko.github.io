// Where a subject comes from: the works that its papers cite in common, and newer papers that build on the same works without ever saying the phrase. From OpenAlex. No DOM here, so tests can import it.
import { get, parts, quoted } from './engine.js';
import { clean, since } from './who.js';

const E = encodeURIComponent, API = 'https://api.openalex.org/works?filter=', SAMPLE = 100, ASKED = 40, MOST = 10, LEAST = 3, id = x => String(x).split('/').pop(), failed = r => { throw new Error(r.error); };
const paper = w => ({ id: id(w.id), title: String(w.display_name || '').replace(/<[^>]*>/g, ''), year: w.publication_year || null, url: w.doi || w.id, cited: w.cited_by_count || 0 });
/** Citations since a year. OpenAlex counts them year by year. */
const lately = (w, year) => (w.counts_by_year || []).reduce((s, y) => s + (y.year >= year ? y.cited_by_count || 0 : 0), 0);

/** How many papers of the sample cite each work, the most cited ones first. A paper that lists no references says nothing. */
export function shared(papers) {
  const lists = (papers || []).filter(w => w.referenced_works?.length), n = new Map(); for (const w of lists) for (const r of new Set(w.referenced_works.map(id))) n.set(r, (n.get(r) || 0) + 1);
  return { lists: lists.length, works: [...n].filter(x => x[1] >= LEAST).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([id, n]) => ({ id, n })) };
}
/** The part of a work's citations of these years that comes from this subject, estimated from the sample. A tool that everyone cites has a small one. */
export const own = (n, lists, of, recent) => (recent > 0 && lists ? Math.min(1, ((n / lists) * of) / recent) : 1);
/** The works that point to this subject and to no other: cited often here, and not everywhere. */
export const telling = rows => [...rows].sort((a, b) => b.n / Math.sqrt(b.cited + 30) - a.n / Math.sqrt(a.cited + 30)).slice(0, 12).map(x => x.id);
/** Papers that cite at least three of these works. Between equals the one with the shorter list of references goes first, because long surveys cite everything. */
export function kin(papers, ids) {
  const set = new Set(ids); return (papers || []).map(w => ({ ...paper(w), n: new Set((w.referenced_works || []).map(id).filter(r => set.has(r))).size, refs: w.referenced_works?.length || 0 })).filter(x => x.title && x.n >= LEAST).sort((a, b) => b.n - a.n || a.refs - b.refs).slice(0, MOST);
}
/** { of, lists, rows, missed, from }. rows are the common works, missed the papers without the phrase. A part that got no answer has an error instead. */
export async function roots(phrase, { now = new Date(), ...o } = {}) {
  const q = clean(phrase), out = { of: 0, lists: 0, rows: [], missed: [], from: `${now.getUTCFullYear() - 1}-01-01` }; if (!q) return out;
  try {
    const r = await get(`${API}${E(`title_and_abstract.search:${quoted(q, ' AND ')},from_publication_date:${since(now)}`)}&per-page=${SAMPLE}&select=id,referenced_works`, o); if (!r.ok) failed(r); const s = shared(r.data.results); out.of = r.data.meta?.count ?? 0; out.lists = s.lists; if (!s.works.length) return out;
    const top = s.works.slice(0, ASKED), a = await get(`${API}${E('ids.openalex:' + top.map(x => x.id).join('|'))}&per-page=${ASKED}&select=id,doi,display_name,publication_year,cited_by_count,counts_by_year`, o); if (!a.ok) failed(a);
    const by = new Map((a.data.results || []).map(w => [id(w.id), { ...paper(w), recent: lately(w, +since(now).slice(0, 4)) }])), known = top.filter(x => by.get(x.id)?.title).map(x => ({ ...by.get(x.id), n: x.n })).map(x => ({ ...x, own: own(x.n, s.lists, out.of, x.recent) })); out.rows = known.slice(0, MOST);
    if (known.length < LEAST) return out; const ids = telling(known), m = await get(`${API}${E(`cites:${ids.join('|')},from_publication_date:${out.from},title_and_abstract.search:!"${parts(q)[0]}"`)}&per-page=100&sort=cited_by_count:desc&select=id,doi,display_name,publication_year,cited_by_count,referenced_works`, o);
    out.missed = m.ok ? kin(m.data.results, ids) : { error: m.error };
  } catch (e) { return { error: e.message }; } return out;
}
