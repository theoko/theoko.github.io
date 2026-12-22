// "Something missing?": a link that the search did not bring is looked up where it lives, and Argus says why it was not there. No DOM.
import { SOURCES, excerpt, get, itemOf, keyOf, says, score } from './engine.js';
import { checkUrl } from './guard.js';
import { COMMON } from './learn.js';
import { AGES } from './manifest.js';

const E = encodeURIComponent, HN = 'https://hn.algolia.com/api/v1/search?tags=', PARTS = { openalex: 'title and abstract', crossref: 'title and abstract', github: 'name, description and topics', stackoverflow: 'title and tags', hackernews: 'title and text', archive: 'title and description' };
/** The DOI in a link, or null: of doi.org, of arXiv, of Nature, or one that stands in the address of a journal. */
export function doiOf(link) {
  const u = new URL(link), host = u.hostname.replace(/^(?:www|dx)\./, ''); let path; try { path = decodeURIComponent(u.pathname); } catch { return null; }
  const paper = host === 'arxiv.org' && /^\/(?:abs|pdf|html)\/((?:[a-z-]+(?:\.[A-Z]{2})?\/)?\d{4}[\d.]*\d)(?:v\d+)?(?:\.pdf)?\/?$/.exec(path); if (paper) return `10.48550/arxiv.${paper[1]}`;
  const own = host === 'nature.com' && /^\/articles\/([\w-]+)(?:\.pdf)?\/?$/.exec(path); if (own) return `10.1038/${own[1]}`;
  const any = /\/(10\.\d{4,9}\/[^\s?#]+)$/.exec(path); return any ? any[1].replace(/(?:\/(?:full|pdf|epdf|abstract|meta|html|summary|references))+\/?$/i, '').replace(/\.pdf$|\/$/i, '').toLowerCase() : null;
}
/** Where a link can be looked up: one or two sources with the address to ask. Any other link goes to Hacker News without what stands after a “?”, because that can be private. */
export function placeOf(link) {
  const u = new URL(link), host = u.hostname.replace(/^www\./, ''), p = u.pathname.split('/').filter(Boolean), doi = doiOf(link); let m;
  if (doi) return [{ id: 'openalex', url: `https://api.openalex.org/works?filter=doi:${E(doi)}&per-page=1&select=id,doi,title,publication_date,cited_by_count,abstract_inverted_index,type,is_retracted,open_access,primary_location` }, { id: 'crossref', url: `https://api.crossref.org/works?filter=doi:${E(doi)}&rows=1&select=title,URL,abstract,issued,is-referenced-by-count,type,container-title` }];
  if (host === 'github.com' && p.length > 1) return [{ id: 'github', url: `https://api.github.com/search/repositories?q=${E(`repo:${p[0]}/${p[1].replace(/\.git$/, '')} fork:true`)}&per_page=1` }];
  if (host === 'news.ycombinator.com' && (m = /^\d+$/.exec(u.searchParams.get('id') || ''))) return [{ id: 'hackernews', url: `${HN}story,story_${m[0]}&hitsPerPage=1` }];
  if (host === 'stackoverflow.com' && /^(?:questions|q)$/.test(p[0]) && /^\d+$/.test(p[1] || '')) return [{ id: 'stackoverflow', url: `https://api.stackexchange.com/2.3/questions/${p[1]}?site=stackoverflow` }];
  if (host === 'archive.org' && p[0] === 'details' && p[1]) return [{ id: 'archive', url: `https://archive.org/advancedsearch.php?q=${E(`identifier:"${decodeURIComponent(p[1]).replace(/"/g, '')}"`)}&fl[]=identifier&fl[]=title&fl[]=description&fl[]=publicdate&fl[]=downloads&rows=1&output=json` }];
  if ((m = /^([a-z-]{2,12})(?:\.m)?\.wikipedia\.org$/.exec(host)) && p[0] === 'wiki' && p[1]) { const title = decodeURIComponent(p.slice(1).join('/')).replace(/_/g, ' '); return [{ id: 'wikipedia', lang: m[1], title, url: wiki(m[1], title) }]; }
  return [{ id: 'hackernews', of: link, url: `${HN}story&hitsPerPage=10&restrictSearchableAttributes=url&query=${E(host + u.pathname.replace(/\/$/, ''))}` }];
}
/** One Wikipedia page by its title, and only when it says a phrase if one is given. */
const wiki = (lang, title, phrase) => { const s = E(`intitle:"${title.replace(/"/g, '')}"${phrase ? ` "${phrase.replace(/"/g, '')}"` : ''}`); return `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${s}&srlimit=20&generator=search&gsrsearch=${s}&gsrlimit=20&prop=description&format=json&formatversion=2&origin=*`; };
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

/** Looks a link up. { ok, item } with the text that the source knows, { ok, item: null } when nobody knows the address, or { ok: false, error }. */
export async function find(link, m, { fetcher } = {}) {
  const c = checkUrl(link); if (!c.ok) return { ok: false, error: c.error }; const ask = async (url, id, lang) => { const r = await get(url, { ...(fetcher && { fetcher }) }); if (!r.ok) return r; try { return { ok: true, list: SOURCES[id].read(r.data, lang).filter(x => x.title) }; } catch { return { ok: true, list: [] }; } }; let failed = null;
  let places; try { places = placeOf(c.url); } catch { return { ok: false, error: 'bad_url' }; }
  for (const p of places) {
    const r = await ask(p.url, p.id, p.lang); if (!r.ok) { if (r.error !== 'not_found') failed = r; continue; }
    const x = p.title ? r.list.find(y => same(y.title, p.title)) : p.of ? r.list.find(y => keyOf(y.url) === keyOf(p.of)) : r.list[0], topics = x?.raw?.topics?.map(t => t.replace(/-/g, ' ')) || [], item = x && itemOf({ ...x, about: [x.about, topics.join(', ')].filter(Boolean).join('. ') }, p.id); if (!item) continue;
    // Wikipedia gives a line and not the page, so it is asked for each phrase.
    if (p.title) { item.said = []; for (const q of m.phrases) { const y = await ask(wiki(p.lang, p.title, q), p.id, p.lang); if (y.ok && y.list.some(z => same(z.title, p.title))) item.said.push(q); } item.lang = p.lang; }
    return { ok: true, item: { ...item, topics, key: keyOf(item.url), sources: [p.id] } };
  }
  return failed ? { ok: false, error: failed.error } : { ok: true, item: null };
}
/** Two or three words of the title that the text says too, or the topics of a repository: what the subject could look for as well. */
export function names(item, m, most = 3) {
  const text = `${item.full || item.about}`, has = new Set(m.phrases.map(p => p.toLowerCase())), out = [], add = s => { if (out.length < most && s.length < 60 && !has.has(s) && !out.some(x => x.includes(s) || s.includes(x))) { out.push(s); return true; } return false; }, used = new Set();
  const stop = w => COMMON.has(w) || w.length < 3 || /^(?:the|and|for|are|its|via|per|can|not|our|you|all|how|why|who|any|has|was|new|use|two|one)$/.test(w); const words = item.source === 'github' ? [] : item.title.toLowerCase().split(/[\s:,.;!?()[\]"“”«»—–]+/).filter(Boolean);
  for (const n of [3, 2]) for (let i = 0; i + n <= words.length; i++) { const l = words.slice(i, i + n), at = l.map((_, k) => i + k); if (!at.some(k => used.has(k)) && !stop(l[0]) && !stop(l.at(-1)) && says(text, l.join(' ')) && item.title.toLowerCase().includes(l.join(' ')) && add(l.join(' '))) at.forEach(k => used.add(k)); } for (const t of item.topics || []) if (t.includes(' ')) add(t); return out;
}
const ago = d => (AGES.find(a => a[0] === d)?.[1] || `Last ${d} days`).toLowerCase();
/** Why the search did not bring it: { at } when it did, or a list of reasons, each with a change that would help. An empty list means that the subject asks for it. */
export function why(item, m, results = [], now = Date.now()) {
  const at = results.findIndex(r => r.key === item.key); if (at >= 0) return { at: at + 1, reasons: [] };
  const reasons = [], id = item.source, name = SOURCES[id]?.name || 'Web page', all = `${item.title} ${item.full || item.about}`, phrases = [...m.phrases, ...(m.also || [])], quoted = l => l.map(p => `“${p}”`).join(' or ');
  if (SOURCES[id] && !m.sources.includes(id)) reasons.push({ k: 'source', say: `${name} is off for this subject.`, fix: { sources: id }, press: `Ask ${name} too` });
  else if (id === 'wikipedia' && item.lang !== m.language) reasons.push({ k: 'language', say: `It is in another Wikipedia. This subject reads ${m.language}.wikipedia.org.` });
  const age = item.date ? (now - Date.parse(item.date)) / 864e5 : 0; if (id !== 'wikipedia' && age > m.days) { const d = AGES.find(a => a[0] >= age); reasons.push({ k: 'age', say: `It is from ${item.date}, and the search goes back to ${new Date(now - m.days * 864e5).toISOString().slice(0, 10)}.`, ...(d ? { fix: { days: d[0] }, press: `Search the ${ago(d[0])}` } : { fix: { days: Math.min(20000, Math.ceil(age / 365) * 365) }, press: `Search the last ${Math.ceil(age / 365)} years` }) }); }
  for (const x of m.exclude) if (says(all, x)) reasons.push({ k: 'exclude', say: `It says “${x}”, which this subject leaves out.`, fix: { allow: x }, press: `Allow “${x}”` });
  for (const x of m.require) if (!says(all, x)) reasons.push({ k: 'require', say: `It does not say “${x}”, which this subject asks for.`, fix: { spare: x }, press: `Do not ask for “${x}”` });
  if (item.said ? !item.said.length : !phrases.some(p => says(all, p))) {
    const apart = phrases.find(p => /\s/.test(p.trim()) && p.trim().split(/\s+/).every(w => says(all, w))); const bare = /^(?:openalex|crossref)$/.test(id) && !item.about;
    reasons.push({ k: 'phrase', say: item.said ? `The page never says ${quoted(phrases)}.` : bare ? `${name} has no abstract of it, and the title does not say ${quoted(phrases)}.` : apart ? `It has the words of “${apart}”, but not next to each other. A search asks for the exact phrase.` : `Its ${PARTS[id] || 'title and text'} do not say ${quoted(phrases)}.`, names: m.phrases.length < 6 ? names(item, m) : [] });
  } else if (!reasons.length) { const s = score(item, m, now).score; if (s < m.minScore) reasons.push({ k: 'score', say: `It scores ${s}, and this subject shows results from ${m.minScore}.`, fix: { minScore: Math.max(0, s) }, press: `Show results from ${s}` }); }
  return { at: 0, reasons };
}
/** The manifest with one of those changes. */
export function mend(m, fix) {
  if (fix.sources) return { sources: Object.keys(SOURCES).filter(s => m.sources.includes(s) || s === fix.sources) }; if (fix.days) return { days: fix.days }; if (fix.allow) return { exclude: m.exclude.filter(x => x !== fix.allow) }; if (fix.spare) return { require: m.require.filter(x => x !== fix.spare) }; if ('minScore' in fix) return { minScore: fix.minScore }; if (fix.phrase) return { phrases: [...new Set([...m.phrases, fix.phrase])].slice(0, 6) }; return {};
}
/** The link as a kept result. Without a source it has the title that the visitor wrote. */
export function own(link, m, item, title = '') {
  const c = checkUrl(link); if (!item && !c.ok) return null; const x = item || { key: keyOf(c.url), url: c.url, title: title.trim().slice(0, 240) || c.url, about: '', date: null, weight: 0, source: 'web', sources: ['web'] }, s = score(x, m);
  return { key: x.key, url: x.url, title: x.title, about: x.full ? excerpt(x.full, m.phrases) : x.about, date: x.date, sources: x.sources, notes: x.notes, score: s.score, why: ['you added it'] };
}
