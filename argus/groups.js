// Puts results about the same thing under one of them: a repository and the discussion of it, a paper and its preprint, the same news from two sites. Scores stay as they are. No DOM.
import { talk } from './engine.js';
import { COMMON } from './learn.js';
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), LEAD = /^\s*(show|launch|ask|tell)\s+hn\s*:\s*/i, GENERIC = new Set('awesome demo docs example examples server client backend frontend website tutorial course starter template tools toolkit library framework engine index search database data code core main open source'.split(' '));
const SMALL = new Set('the and for with from its are was our your you his her how why who not but can new all any has had one two via per via της του των τον την τις τους και που για από απο στο στη στην στον στα στις στους ένα ενα μια μία ειναι ήταν ηταν θα να με σε ως'.split(' ').map(fold)), PAPER = ['openalex', 'crossref'];
/** Results whose titles share three rare words, and more than half of the shorter title, are taken as one story. Two papers can share a place, a method and a problem, so there nearly all of the shorter title has to be in the other. */
const SHARED = 3, PART = 0.6, NEARLY = 0.85, RARE = 4;

/** What a result is about: its words without the common ones and without the words that were searched for, the name of its repository, and the addresses it mentions. A paper stays a paper when people talk about it. */
function read(r, asked) {
  const page = r.sources.filter(s => !talk(s)), of = (...l) => (page.length ? page : r.sources).every(x => l.includes(x)), post = of('bluesky'), title = fold(r.title).replace(LEAD, ''), all = title.match(/[\p{L}\p{N}]+/gu) || [], repo = r.sources.includes('github') ? /^https?:\/\/(?:www\.)?github\.com\/[^/]+\/([^/?#]+)/i.exec(r.url)?.[1] : null, name = repo && fold(repo).replace(/\.git$/, '');
  return { r, post, paper: of(...PAPER), wiki: of('wikipedia'), repo, id: /\b(?:cve|euvd|ghsa)-[\da-z-]*\d[\da-z-]*/.exec(title)?.[0], plain: all.join(' '), words: new Set(all.filter(w => w.length > 2 && !COMMON.has(w) && !SMALL.has(w) && !asked.has(w) && !asked.has(w.replace(/s$/, '')))), name: name && name.length > 3 && !GENERIC.has(name) && !COMMON.has(name) && !asked.has(name) ? name : null, first: title.split(/\s+/).slice(0, 3).map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')) };
}
/** Why two results belong together, or null. seen: in how many results each word stands. */
function same(a, b, seen, names) {
  if (a.id && b.id) return a.id === b.id ? `both about ${a.id.toUpperCase()}` : null;
  if (a.wiki && b.wiki) return null; // two articles, two subjects
  if (a.plain === b.plain && a.plain.split(' ').length > 2) return 'the same title';
  for (const [x, y] of [[a, b], [b, a]]) if (x.name && !y.name && !y.post && names.get(x.name) === 1 && y.first.includes(x.name)) return `both about ${x.repo}`;
  if (a.name && b.name) return null; // two repositories are two things, however alike their names
  const both = [...a.words].filter(w => b.words.has(w)), rare = both.filter(w => seen.get(w) <= RARE), part = both.length / Math.min(a.words.size, b.words.size); if (both.length < SHARED) return null;
  // Many people share a big story, and then its words are not rare any more.
  return part >= NEARLY || (part >= PART && rare.length >= SHARED && !(a.paper && b.paper)) ? `both mention ${(rare.length >= SHARED ? rare : both).slice(0, 3).join(', ')}` : null;
}
/**
 * The results in their order, each group in the place of its best one: [{ head, more: [{ r, why }] }].
 * Every result is compared with the best one of a group only, so that A and C do not meet just because both resemble B.
 */
export function groups(results, m) {
  const asked = new Set([...m.phrases, ...(m.also || []), ...m.prefer, ...m.require].flatMap(p => fold(p).match(/[\p{L}\p{N}]+/gu) || []).flatMap(w => [w, w.replace(/s$/, '')])), l = results.map(r => read(r, asked)), seen = new Map(), names = new Map(), out = [];
  for (const x of l) { for (const w of x.words) seen.set(w, (seen.get(w) || 0) + 1); if (x.name) names.set(x.name, (names.get(x.name) || 0) + 1); }
  // With thousands of results only those are compared that have something in common: three words, the title, the number of a hole, or a name.
  const at = new Map(), put = (k, i) => { const v = at.get(k); if (v) v.push(i); else at.set(k, [i]); }, near = x => { const n = new Map(), hit = new Set([`t ${x.plain}`, x.id && `i ${x.id}`, x.name && `f ${x.name}`, ...x.first.map(w => `n ${w}`)].flatMap(k => at.get(k) || [])); for (const w of x.words) for (const i of at.get(`w ${w}`) || []) n.set(i, (n.get(i) || 0) + 1); for (const [i, c] of n) if (c >= SHARED) hit.add(i); return [...hit].sort((a, b) => a - b); };
  for (const x of l) {
    let why = null; const i = near(x).find(i => (why = same(out[i].x, x, seen, names))); if (i !== undefined) { out[i].more.push({ r: x.r, why }); continue; }
    const k = out.push({ x, head: x.r, more: [] }) - 1; put(`t ${x.plain}`, k); if (x.id) put(`i ${x.id}`, k); if (x.name) put(`n ${x.name}`, k); for (const w of new Set(x.first)) put(`f ${w}`, k); for (const w of x.words) put(`w ${w}`, k);
  }
  return out.map(({ head, more }) => ({ head, more }));
}
