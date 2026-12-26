// Who writes about a phrase: people, institutions and journals of its papers from OpenAlex, and the sites whose stories Hacker News read. No DOM here, so tests can import it.
import { get, quoted, straight } from './engine.js';

const E = encodeURIComponent, YEARS = 5, MOST = 6, failed = r => { throw new Error(r.error); };
/** Quotes end a phrase, and commas and bars part the filters of OpenAlex, so a phrase holds none of them. */
export const clean = q => straight(q).replace(/["\\,|]/g, ' ').replace(/\s+/g, ' ').trim();
/** The first day that counts: five calendar years, the running one included. */
export const since = (now = new Date()) => `${now.getUTCFullYear() - YEARS + 1}-01-01`;
const about = (q, day) => `title_and_abstract.search:${quoted(q, ' AND ')},from_publication_date:${day}`;

/** The groups of one answer as { id, name, n }. One paper alone says nothing about who works on a subject, so two are the least. */
export const groups = j => (j?.group_by || []).filter(g => /\/[AIS]\d+$/.test(g.key) && g.count > 1).map(g => ({ id: g.key.split('/').pop(), name: String(g.key_display_name), n: g.count })).slice(0, MOST);
const SHARED = new Set(['github.com', 'gitlab.com', 'medium.com', 'twitter.com', 'x.com', 'dev.to', 'huggingface.co']);
/** The site behind an address. On hosts where everyone has a page of their own, the page counts and not the host. */
export function siteOf(url) {
  let u; try { u = new URL(url); } catch { return ''; } if (!/^https?:$/.test(u.protocol)) return ''; const host = u.hostname.replace(/^(www|m)\./, ''), own = u.pathname.split('/')[1]; return SHARED.has(host) && own ? `${host}/${own}` : host;
}
/** Stories as sites { id, name, n, points }, the ones with more stories first. */
export function sites(hits) {
  const m = new Map(); for (const x of hits || []) { const s = x.url && siteOf(x.url); if (!s) continue; const a = m.get(s) || { id: s, name: s, n: 0, points: 0 }; a.n++; a.points += +x.points || 0; m.set(s, a); }
  return [...m.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n || b.points - a.points).slice(0, MOST);
}
const papers = by => async (q, day, o) => { const r = await get(`https://api.openalex.org/works?filter=${E(about(q, day))}&group_by=${by}`, o); return r.ok ? { rows: groups(r.data), of: r.data.meta?.count ?? 0 } : failed(r); };

export const KINDS = {
  people: { name: 'People', of: 'papers', by: 'authorships.author.id', source: 'OpenAlex', none: 'Nobody has written two papers about it.' },
  places: { name: 'Universities and companies', of: 'papers', by: 'authorships.institutions.id', source: 'OpenAlex', none: 'No institution has two papers about it.' },
  journals: { name: 'Journals and archives', of: 'papers', by: 'primary_location.source.id', source: 'OpenAlex', none: 'No journal has two papers about it.' },
  sites: { name: 'Sites on Hacker News', of: 'stories', source: 'Hacker News', none: 'No site has two stories about it.' },
};
const ASK = {
  people: async (q, day, o) => { const r = await papers(KINDS.people.by)(q, day, o); if (!r.rows.length) return r; const a = await get(`https://api.openalex.org/authors?filter=${E('ids.openalex:' + r.rows.map(x => x.id).join('|'))}&select=id,orcid,last_known_institutions&per-page=${MOST}`, o); // Where they work helps to tell two people with one name apart. Without it the list still stands.
    const at = new Map((a.ok ? a.data.results || [] : []).map(x => [String(x.id).split('/').pop(), x])); return { ...r, rows: r.rows.map(x => ({ ...x, at: at.get(x.id)?.last_known_institutions?.[0]?.display_name || '', orcid: /^https:\/\/orcid\.org\/[\dX-]+$/.test(at.get(x.id)?.orcid || '') ? at.get(x.id).orcid : '' })) }; },
  places: papers(KINDS.places.by), journals: papers(KINDS.journals.by),
  sites: async (q, day, o) => { const r = await get(`https://hn.algolia.com/api/v1/search?query=${E(quoted(q))}&tags=story&hitsPerPage=1000&attributesToRetrieve=url,points&attributesToHighlight=&numericFilters=${E('created_at_i>=' + Date.parse(day + 'T00:00Z') / 1000)}`, o); return r.ok ? { rows: sites(r.data.hits), of: r.data.nbHits ?? 0 } : failed(r); },
};
/** Asks for all four lists. One that does not answer has an error and does not stop the others. */
export async function who(phrase, { now = new Date(), ...o } = {}) {
  const q = clean(phrase), day = since(now), out = {}; if (!q) return out; await Promise.all(Object.entries(ASK).map(async ([id, f]) => { try { out[id] = await f(q, day, o); } catch (e) { out[id] = { error: e.message }; } })); return out;
}
/** What one person, institution or journal wrote about the phrase, newest first. */
export async function works(phrase, kind, id, { now = new Date(), ...o } = {}) {
  if (!/^[AIS]\d+$/.test(id) || !KINDS[kind]?.by) return { error: 'bad_response' }; const r = await get(`https://api.openalex.org/works?filter=${E(`${about(clean(phrase), since(now))},${KINDS[kind].by}:${id}`)}&sort=publication_date:desc&per-page=10&select=id,doi,title,publication_date,cited_by_count`, o); if (!r.ok) return { error: r.error };
  return { rows: (r.data.results || []).filter(w => w.title).map(w => ({ title: w.title, url: w.doi || w.id, date: w.publication_date, cited: w.cited_by_count || 0 })), of: r.data.meta?.count ?? 0 };
}
