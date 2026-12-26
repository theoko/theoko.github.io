// Papers about a phrase that were retracted, and newer papers on the subject that still cite one of them. From OpenAlex, whose usual answers leave retracted papers out. No DOM here, so tests can import it.
import { get, quoted } from './engine.js';
import { clean } from './who.js';
const E = encodeURIComponent, API = 'https://api.openalex.org/works?filter=', MOST = 25, id = x => String(x).split('/').pop(), failed = r => { throw new Error(r.error); };
const paper = w => ({ id: id(w.id), title: String(w.display_name || '').replace(/<[^>]*>/g, '').replace(/^\s*\[?retracted( article)?\]?\s*[:.]\s*/i, ''), year: w.publication_year || null, url: w.doi || w.id, cited: w.cited_by_count || 0, where: w.primary_location?.source?.display_name || '' });
/** Who still cites them is counted from the first day of last year. */
export const lately = (now = new Date()) => `${now.getUTCFullYear() - 1}-01-01`;
/** The papers that cite at least one of these, with how many of them each one cites. */
export function citing(papers, ids) { const set = new Set(ids); return (papers || []).map(w => ({ ...paper(w), n: new Set((w.referenced_works || []).map(id).filter(r => set.has(r))).size })).filter(x => x.title && x.n && !set.has(x.id)); }
/** { of, n, rows, still, from }: of all papers, how many were retracted, the most cited of them, and { n, rows } of those that still cite one. A part without an answer has an error instead. */
export async function taken(phrase, { now = new Date(), ...o } = {}) {
  const q = clean(phrase), out = { of: 0, n: 0, rows: [], still: { n: 0, rows: [] }, from: lately(now) }; if (!q) return out; const ask = async (f, more) => { const r = await get(`${API}${E(`title_and_abstract.search:${quoted(q, ' AND ')},${f}`)}&${more}`, o); if (!r.ok) failed(r); return r.data; };
  try {
    const [all, bad] = await Promise.all([ask('is_retracted:true|false', 'per-page=1&select=id'), ask('is_retracted:true', `per-page=${MOST}&sort=cited_by_count:desc&select=id,doi,display_name,publication_year,cited_by_count,primary_location`)]);
    out.of = all.meta?.count ?? 0; out.n = bad.meta?.count ?? 0; out.rows = (bad.results || []).map(paper).filter(x => x.title); if (!out.rows.length) return out; const ids = out.rows.map(x => x.id);
    try { const d = await ask(`cites:${ids.join('|')},from_publication_date:${out.from}`, 'per-page=25&sort=cited_by_count:desc&select=id,doi,display_name,publication_year,cited_by_count,primary_location,referenced_works'); out.still = { n: d.meta?.count ?? 0, rows: citing(d.results, ids) }; } catch (e) { out.still = { error: e.message }; }
  } catch (e) { return { error: e.message }; } return out;
}
/** How many in 10,000 papers, in words, next to the whole of science only when the subject has enough papers to say so. */
export function share(n, of) { if (!n || of < 1000) return ''; const x = n / of * 1e4; return `${x < 1 ? 'fewer than 1' : x < 10 ? x.toFixed(1).replace(/\.0$/, '') : Math.round(x)} in 10,000`; }
