#!/usr/bin/env node
// Reads the opening section of Wikipedia articles through its public API: first the seeds and everything the notes in tsearch/notes.json point to, then the links they share. Then it builds the tSearch index of notes and articles.
// Uses the API that Wikipedia offers to programs instead of fetching its pages: one request at a time, about ten in a minute, because faster ones were asked to wait, compressed, with maxlag, and it backs off when asked to.
// Usage: node scripts/tsearch.mjs [--size 8000] [--max-age 7] [--minutes 28]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { build, wikiLinks, choose, topics, withNotes, groupNames, NAMING } from '../tsearch/build.js'; import { tidy } from '../tsearch/text.js'; import { SEEDS } from '../tsearch/seeds.js'; import { otherNames } from '../tsearch/names.js'; import { Engine } from '../tsearch/engine.js'; import { pack, belongs } from '../tsearch/pack.js'; import { CASES, check } from '../tsearch/cases.js'; import { LEAST, titles } from './search-rules.mjs';
const { values: a } = parseArgs({ options: { size: { type: 'string', default: '8000' }, 'max-age': { type: 'string', default: '0' }, minutes: { type: 'string', default: '28' }, out: { type: 'string', default: 'data/tsearch' } } }), OUT = path.resolve(a.out), start = Date.now(), N = +a.size; let until = start + (a.minutes - 4) * 60000; // The last four minutes belong to the other names and the index.
const VERSION = 6; // Raise it when the crawl changes, so that the next run does not wait for the old index to age.
/** Days since the last crawl, against the days it may keep. A crawl that ran out of time and missed over a twentieth of its articles is tried again the next day. */
const fresh = () => { try { const d = JSON.parse(fs.readFileSync(path.join(OUT, 'docs.json'), 'utf8')), days = (Date.now() - Date.parse(d.updated)) / 864e5, full = d.docs.filter(x => !x[3]).length >= 0.95 * N; return d.version === VERSION && days < (full ? +a['max-age'] : Math.min(+a['max-age'], 0.5)); } catch { return false; } }; const write = (f, v) => { fs.writeFileSync(path.join(OUT, f + '.tmp'), JSON.stringify(v) + '\n'); fs.renameSync(path.join(OUT, f + '.tmp'), path.join(OUT, f)); }, read = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch { return null; } };
/** The word index is made again when the pages or the rules for words are new, also between two crawls. */
const packed = () => { const { docs } = read('docs.json'), old = read('words.json'); if (belongs(old, docs.map(([t, b, e]) => ({ t, b, e: e || '' })))) return new Engine(docs, read('index.json'), old); const E = new Engine(docs, read('index.json')); write('words.json', pack(E)); console.log(`word index: ${E.stemIds.size} stems`); return E; };
/** So are the names of the groups on the map, when the way they are chosen has changed. */
const named = () => { const ix = read('index.json'); if (ix.naming === NAMING) return; const docs = read('docs.json').docs.map(([t, b, , n]) => ({ t, b, n })); ix.names = groupNames(docs, ix.com, ix.pr, ix.edges); ix.naming = NAMING; write('index.json', ix); console.log(`groups: ${ix.names.map(x => docs[x.top[0]].t).join(', ')}`); };
if (fresh()) { named(); packed(); console.log('index is recent, no new crawl'); process.exit(0); }
const AGENT = 'tSearchCrawler', net = new Net({ ua: `${AGENT}/2.0`, perSec: { 'en.wikipedia.org': 0.16 }, retries: 4 }), API = 'https://en.wikipedia.org/w/api.php', say = m => { console.log(m); if (process.env.GITHUB_ACTIONS) console.log('::notice title=tsearch::' + m); };
const trouble = {}, api = async p => {
  const u = new URL(API); u.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', maxlag: '5', ...p });
  for (let i = 0; i < 4 && Date.now() < until; i++) { const r = await net.get(u.href); let j = null; try { j = r.ok && JSON.parse(r.body); } catch { /* counted below */ } if (j && !j.error) return j; const why = j?.error?.code || r.error || 'not_json'; trouble[why] = (trouble[why] || 0) + 1; await new Promise(k => setTimeout(k, 5000)); }
  return null;
};
const BAD = /^(List of|Lists of|Outline of|Index of|Timeline of|Glossary of|\d+(st|nd|rd|th)? (century|millennium)|\d{1,4}( BC)?$|(January|February|March|April|May|June|July|August|September|October|November|December) \d+$)|\(disambiguation\)|\(identifier\)|identifier$/i;
/** Opening text, Greek title and article links of up to 20 pages. The links come from the text of the page, so one request answers everything. */
async function pages(titles) {
  const got = new Map(), out = new Map(); let c = {};
  for (let i = 0; i < 8 && c; i++) {
    const j = await api({ prop: 'extracts|langlinks|pageprops|revisions', exintro: '1', explaintext: '1', exlimit: '20', lllang: 'el', lllimit: '500', ppprop: 'disambiguation', rvprop: 'content', rvslots: 'main', redirects: '1', titles: titles.join('|'), ...c }); if (!j) break; c = j.continue;
    for (const r of [...(j.query?.normalized || []), ...(j.query?.redirects || [])]) alias.set(r.from, r.to);
    for (const p of j.query?.pages || []) { if (p.missing || p.invalid) continue; const g = got.get(p.title) || { x: '', el: '', w: '' }; got.set(p.title, g); g.x ||= p.extract || ''; g.el ||= p.langlinks?.[0]?.title || ''; g.w ||= p.revisions?.[0]?.slots?.main?.content || ''; g.off ||= !!p.pageprops; }
  }
  for (const [t, g] of got) if (!g.off && g.x.length > 200) out.set(t, { t, e: g.el, b: tidy(g.x.replace(/\s*\((?:[^()]*(?:listen|pronounced|\/[^()]*\/|IPA)[^()]*)\)/g, '')), to: wikiLinks(g.w) });
  return out;
}
/** The other spellings that lead to each page ("WW2", "Flu"), from the redirects that Wikipedia lists for it. */
async function others(titles) {
  const got = new Map(titles.map(t => [t, []])); for (let i = 0; i < titles.length; i += 50) { let c = {}; for (let n = 0; n < 12 && c; n++) { const j = await api({ prop: 'redirects', rdprop: 'title', rdnamespace: '0', rdlimit: 'max', titles: titles.slice(i, i + 50).join('|'), ...c }); if (!j) break; c = j.continue; for (const p of j.query?.pages || []) got.get(p.title)?.push(...(p.redirects || []).map(r => r.title)); } }
  return new Map([...got].map(([t, l]) => [t, otherNames(t, l)]));
}
const cut = s => { if (s.length <= 720) return s; const x = s.slice(0, 720), i = Math.max(x.lastIndexOf('. '), x.lastIndexOf('; ')); return i > 300 ? x.slice(0, i + 1) : x.replace(/\s+\S*$/, '') + '…'; };
const NOTES = JSON.parse(fs.readFileSync(new URL('../tsearch/notes.json', import.meta.url), 'utf8')), alias = new Map(), real = t => { for (let i = 0; i < 4 && alias.has(t); i++) t = alias.get(t); return t; }, docs = new Map(), votes = new Map(), tried = new Set(), links = new Map(), from = new Map(SEEDS.map(t => [t, t])), size = new Map(); let queue = [...new Set([...SEEDS, ...topics(NOTES)])]; for (const t of queue) if (!from.has(t)) from.set(t, t);
while (docs.size < N && queue.length && Date.now() < until) {
  const batch = queue.splice(0, 20), got = await pages(batch); for (const t of batch) { tried.add(t); votes.delete(t); if (!from.has(real(t))) from.set(real(t), from.get(t)); }
  for (const [t, { to, ...d }] of got) {
    tried.add(t); votes.delete(t); if (docs.has(t) || docs.size >= N) continue; const seed = from.get(t) || t; docs.set(t, d); links.set(t, to); size.set(seed, (size.get(seed) || 0) + 1);
    const w = 1 / Math.sqrt(to.length || 1); for (const x of to) if (!tried.has(x) && !BAD.test(x)) { if (!votes.has(x)) votes.set(x, new Map()); const m = votes.get(x); m.set(seed, (m.get(seed) || 0) + w); }
  }
  if (!queue.length) for (const [t, seed] of choose(votes, size, 60)) { queue.push(t); from.set(t, seed); }
}
const list = [...docs.values()], at = new Map(list.map((d, i) => [d.t, i])); if (list.length < Math.min(300, N * 0.5)) { say(`only ${list.length} pages, index not replaced ${JSON.stringify(trouble)}`); console.log(JSON.stringify({ ...net.stats, trouble })); process.exit(1); }
for (const d of list) { d.links = [...new Set((links.get(d.t) || []).map(t => at.get(real(t))).filter(i => i != null))]; d.b = cut(d.b); }
until = start + a.minutes * 60000; const also = await others(list.map(d => d.t)), articles = list.length, all = withNotes(list, NOTES, t => at.get(real(t)));
const t0 = Date.now(), ix = build(all); ix.also = list.map(d => (also.get(d.t) || []).join('|') || 0); fs.mkdirSync(OUT, { recursive: true });
const FILES = ['docs.json', 'index.json', 'words.json'], kept = FILES.map(f => { try { return fs.readFileSync(path.join(OUT, f)); } catch { return null; } });
write('docs.json', { version: VERSION, updated: new Date().toISOString().slice(0, 16) + 'Z', docs: all.map(d => (d.n ? [d.t, d.b, d.e || 0, d.n, ...(d.src.length ? [d.src] : [])] : [d.t, d.b, d.e || 0])) }); write('index.json', ix);
say(`${articles} articles with ${ix.also.reduce((s, x) => s + (x ? x.split('|').length : 0), 0)} other names and ${all.length - articles} notes, ${all.reduce((s, d) => s + d.links.length, 0)} links, ${new Set(ix.com).size} communities, modularity ${ix.modularity}, built in ${((Date.now() - t0) / 1000).toFixed(1)} s`); console.log(JSON.stringify({ ...net.stats, trouble }));
const E = packed(), miss = CASES.map(c => [c, check(E, c)]).filter(x => !x[1].ok); say(`self-test: ${CASES.length - miss.length} of ${CASES.length} searches put the right page first${miss.length ? '. Missed: ' + miss.map(([c, r]) => `${c.q} → ${r.got?.t || 'nothing'}${r.place ? ` (wanted page number ${r.place})` : r.known ? '' : ' (page not in the index)'}`).join('; ') : ''}`);
// The rule for every page and not only for the searches above: who types its title gets it first. An index that breaks it does not replace the one before.
const rule = titles(E), share = 1 - rule.missed.length / (rule.asked || 1); say(`titles: ${rule.asked - rule.missed.length} of ${rule.asked} bring their page first${rule.missed.length ? '. Not: ' + rule.missed.slice(0, 20).map(m => `${m.q} → ${m.got || 'nothing'}`).join('; ') : ''}`);
if (share < LEAST && kept.every(Boolean)) { FILES.forEach((f, i) => fs.writeFileSync(path.join(OUT, f), kept[i])); say('that is too few, so the index before stays'); process.exit(1); }
