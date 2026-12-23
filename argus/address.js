// One key for one page. A paper has an address at its journal, at doi.org and at arXiv, and a repository can be written in capitals, but each is one thing. No DOM.
import { merge } from './notes.js';

/** The DOI in a link, or null: of doi.org, of arXiv, of Nature or PLOS, or one that stands in the address of a journal. */
export function doiOf(link) {
  const u = new URL(link), host = u.hostname.replace(/^(?:www|dx|export)\./, ''); let path; try { path = decodeURIComponent(u.pathname); } catch { return null; }
  const paper = host === 'arxiv.org' && /^\/(?:abs|pdf|html)\/((?:[a-z-]+(?:\.[A-Z]{2})?\/)?\d{4}[\d.]*\d)(?:v\d+)?(?:\.pdf)?\/?$/.exec(path); if (paper) return `10.48550/arxiv.${paper[1]}`;
  const own = host === 'nature.com' && /^\/articles\/([\w-]+)(?:\.pdf)?\/?$/.exec(path); if (own) return `10.1038/${own[1]}`;
  const plos = host === 'journals.plos.org' && /^10\.1371\/[\w.]+$/.exec(u.searchParams.get('id') || ''); if (plos) return plos[0].toLowerCase();
  const any = /\/(10\.\d{4,9}\/[^\s?#]+)$/.exec(path); return any ? any[1].replace(/(?:\/(?:full|pdf|epdf|abstract|meta|html|summary|references))+\/?$/i, '').replace(/\.pdf$|\/$/i, '').toLowerCase() : null;
}
/** Letters of a path as they are read. The three signs that would end it stay coded, so that a key read again gives itself. */
const plain = p => p.replace(/(?:%(?!23|25|3f)[\da-f]{2})+/gi, x => { try { return decodeURIComponent(x); } catch { return x; } });
/** The key of an address: scheme, www, tracking parameters, fragments and a trailing slash do not make a new page, and neither does a second address of the same paper, repository, article or video. */
export function keyOf(url) {
  let u; try { u = new URL(url); } catch { return String(url); } const doi = /^https?:$/.test(u.protocol) && doiOf(url); if (doi) return `doi.org/${doi.toLowerCase().replace(/^(10\.(?:1101\/|48550\/arxiv\.)\S*\d)v\d+\S*$/, '$1')}`;
  const host = u.hostname.replace(/^(?:www|m|mobile)\./, ''); let m;
  if (host === 'github.com' && (m = /^\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/tree\/(?:main|master))?(\/.*)?$/.exec(u.pathname))) return `github.com/${m[1]}/${m[2]}`.toLowerCase() + (m[3] || '').replace(/\/+$/, '') + (m[3]?.length > 1 ? u.search : '');
  if ((m = /^([a-z-]{2,12})(?:\.m)?\.wikipedia\.org$/.exec(host)) && u.pathname.startsWith('/wiki/')) return `${m[1]}.wikipedia.org${plain(u.pathname)}`;
  if ((m = host === 'youtu.be' ? u.pathname.slice(1) : host === 'youtube.com' && u.pathname === '/watch' && u.searchParams.get('v')) && /^[\w-]{6,20}$/.test(m)) return `youtube.com/watch?v=${m}`;
  u.hash = ''; for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mc_|ref$|ref_src|igshid)/i.test(k)) u.searchParams.delete(k); u.searchParams.sort(); return u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + (u.search || '');
}

/** Results that were kept under older keys: each gets the key of its address, and two that are one page become one. The better one comes first and stays. */
export function joined(results) {
  const all = new Map(); for (const r of results) { const key = keyOf(r.url), o = all.get(key); if (!o) { all.set(key, r.key === key ? r : { ...r, key }); continue; } const first = [o.first, r.first].filter(Boolean).sort()[0]; all.set(key, { ...o, sources: [...new Set([...o.sources, ...r.sources])], notes: merge(o.notes, r.notes), fresh: Boolean(o.fresh && r.fresh), ...(first && { first }) }); }
  return [...all.values()];
}
/** What the browser remembers by key, moved to the keys of today: { known, marks }. Of two marks on one page the kept one counts. */
export function moved({ known = {}, marks = {} }) {
  const again = k => { const n = keyOf('https://' + k); return n.startsWith('https:') ? k : n; }, each = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([n, x]) => [n, f(x)]));
  return { known: each(known, l => [...new Set((Array.isArray(l) ? l : []).map(again))]), marks: each(marks, m => { const out = {}; for (const [k, x] of Object.entries(m || {})) { const key = x?.url ? keyOf(x.url) : again(k); if (out[key]?.v !== 'keep') out[key] = { ...x, key }; } return out; }) };
}
