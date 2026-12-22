#!/usr/bin/env node
// Crawls the opening section of Wikipedia articles through its public API, following links from a list of seeds, then builds the tSearch index.
// Uses the API that Wikipedia offers to programs instead of fetching its pages: one request at a time, compressed, with maxlag, and it backs off when asked to.
// Usage: node scripts/tsearch.mjs [--size 2600] [--max-age 7] [--minutes 14]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { build } from '../tsearch/build.js'; import { SEEDS } from '../tsearch/seeds.js';
const { values: a } = parseArgs({ options: { size: { type: 'string', default: '2600' }, 'max-age': { type: 'string', default: '0' }, minutes: { type: 'string', default: '14' }, out: { type: 'string', default: 'data/tsearch' } } }), OUT = path.resolve(a.out), until = Date.now() + a.minutes * 60000, N = +a.size;
const age = () => { try { return (Date.now() - Date.parse(JSON.parse(fs.readFileSync(path.join(OUT, 'docs.json'), 'utf8')).updated)) / 864e5; } catch { return Infinity; } }; if (age() < +a['max-age']) { console.log('index is recent, nothing to do'); process.exit(0); }
const AGENT = 'tSearchCrawler', net = new Net({ ua: `${AGENT}/2.0`, perSec: { 'en.wikipedia.org': 6 }, retries: 4 }), API = 'https://en.wikipedia.org/w/api.php', say = m => { console.log(m); if (process.env.GITHUB_ACTIONS) console.log('::notice title=tsearch::' + m); };
const api = async p => { const u = new URL(API); u.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', maxlag: '5', ...p }); const r = await net.get(u.href); if (!r.ok) return null; try { const j = JSON.parse(r.body); return j.error ? (await new Promise(k => setTimeout(k, 5000)), null) : j; } catch { return null; } };
const BAD = /^(List of|Lists of|Outline of|Index of|Timeline of|Glossary of|\d+(st|nd|rd|th)? (century|millennium)|\d{1,4}( BC)?$|(January|February|March|April|May|June|July|August|September|October|November|December) \d+$)|\(disambiguation\)|\(identifier\)|identifier$/i;
/** Opening text and Greek title for up to 20 pages. */
async function intros(titles) { const out = new Map(), j = await api({ prop: 'extracts|langlinks|pageprops', exintro: '1', explaintext: '1', exlimit: '20', lllang: 'el', lllimit: '500', ppprop: 'disambiguation', redirects: '1', titles: titles.join('|') }); if (!j) return null; for (const p of j.query?.pages || []) if (!p.missing && !p.pageprops && p.extract?.length > 200) out.set(p.title, { t: p.title, e: p.langlinks?.[0]?.title || '', b: p.extract.replace(/\s*\((?:[^()]*(?:listen|pronounced|\/[^()]*\/|IPA)[^()]*)\)/g, '').replace(/\s+/g, ' ').trim() }); for (const r of j.query?.redirects || []) if (out.has(r.to)) out.get(r.to).from = r.from; return out; }
async function linksOf(t) { const l = []; let c = {}; for (let i = 0; i < 4 && c; i++) { const j = await api({ prop: 'links', titles: t, plnamespace: '0', pllimit: 'max', ...c }); if (!j) return i ? l : null; for (const p of j.query?.pages || []) for (const x of p.links || []) l.push(x.title); c = j.continue; } return l; }
const cut = s => { if (s.length <= 720) return s; const x = s.slice(0, 720), i = Math.max(x.lastIndexOf('. '), x.lastIndexOf('; ')); return i > 300 ? x.slice(0, i + 1) : x.replace(/\s+\S*$/, '') + '…'; };
const docs = new Map(), votes = new Map(), tried = new Set(), links = new Map(); let queue = [...SEEDS];
while (docs.size < N && queue.length && Date.now() < until) {
  const batch = queue.splice(0, 20); batch.forEach(t => tried.add(t)); const got = await intros(batch); if (!got) continue;
  for (const [t, d] of got) { if (docs.has(t) || docs.size >= N) continue; docs.set(t, d); tried.add(t); const l = await linksOf(t); if (!l) continue; links.set(t, l); const w = 1 / Math.sqrt(l.length || 1); for (const x of l) if (!tried.has(x) && !BAD.test(x)) votes.set(x, (votes.get(x) || 0) + w); }
  if (queue.length < 20) { const best = [...votes].filter(([t]) => !tried.has(t)).sort((x, y) => y[1] - x[1]).slice(0, 60).map(x => x[0]); for (const t of best) if (!queue.includes(t)) queue.push(t); }
}
const list = [...docs.values()], at = new Map(list.map((d, i) => [d.t, i])); if (list.length < Math.min(300, N * 0.5)) { say(`only ${list.length} pages, index not replaced`); console.log(JSON.stringify(net.stats)); process.exit(1); }
for (const d of list) { d.links = (links.get(d.t) || []).map(t => at.get(t)).filter(i => i != null); d.b = cut(d.b); }
const t0 = Date.now(), ix = build(list); fs.mkdirSync(OUT, { recursive: true }); const write = (f, v) => { fs.writeFileSync(path.join(OUT, f + '.tmp'), JSON.stringify(v) + '\n'); fs.renameSync(path.join(OUT, f + '.tmp'), path.join(OUT, f)); };
write('docs.json', { updated: new Date().toISOString().slice(0, 16) + 'Z', docs: list.map(d => [d.t, d.b, d.e || 0]) }); write('index.json', ix);
say(`${list.length} pages, ${list.reduce((s, d) => s + d.links.length, 0)} links, ${new Set(ix.com).size} communities, modularity ${ix.modularity}, built in ${((Date.now() - t0) / 1000).toFixed(1)} s`); console.log(JSON.stringify(net.stats));
