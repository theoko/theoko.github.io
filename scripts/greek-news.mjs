// Writes data/greek-news/index.json: the news sites of Greece, and in which group of the Chrome UX Report each was in every month of the last two years.
// The groups come from the monthly files that the Internet Health Report keeps per country (Chrome UX Report by Google, CC BY 4.0). Names and years come from Wikidata (CC0). Nothing about a visitor is in either.
// It reads the 24 files, about 1.3 MB each, once a month when a new one is there, and does nothing on the other days.
// Half of the sites stand in the first group of Greece. The newest worldwide list of the same report, kept at github.com/zakird/crux-top-lists, tells the large ones among them from the small.
// facts.json beside it has what Wikidata knows about the sites: owner, year, seat, and their articles in Wikipedia. It is asked again after 30 days, or when the list has a new address.
// Usage: node scripts/greek-news.mjs [--out data/greek-news] [--months 24] [--today 2026-12-24]
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { QUERY, RULES, build, fromWikidata, month, monthsTo } from '../greece-news-sites/logic.js'; import { MOVED, READ, SEED } from '../greece-news-sites/seed.js'; import { SHAPE, factsFrom, query } from '../greece-news-sites/facts.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/greek-news' }, months: { type: 'string', default: '24' }, today: { type: 'string', default: new Date().toISOString().slice(0, 10) } } });
const FILES = process.env.CRUX_FILES || 'https://raw.githubusercontent.com/InternetHealthReport/crux-top-lists-country/main/data/country/gr/', WORLD = process.env.CRUX_WORLD || 'https://raw.githubusercontent.com/zakird/crux-top-lists/main/data/global/current.csv.gz', WIKI = process.env.WIKIDATA || 'https://query.wikidata.org/sparql';
const file = path.join(a.out, 'index.json'), net = new Net({ ua: 'GreekNewsList/1.0', defaultPerSec: 2, retries: 2, timeout: 60000 }); let old = null; try { old = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* the first run */ }

/** One file of the report as site => group, or null when there is no usable one. */
async function load(m, at = `${FILES}${m.replace('-', '')}.csv.gz`) { const r = await net.get(at, { binary: true }); if (!r.ok) { if (r.status !== 404) console.log(`${m}: ${r.error}`); return null; } try { const all = month(zlib.gunzipSync(r.body, { maxOutputLength: 100e6 }).toString('utf8')); return all.size >= 1000 ? all : null; } catch { console.log(`${m}: not a file that can be read`); return null; } }

/** Writes facts.json, a few dozen addresses at a time. When a part of the questions fails, the file of the last run stays. */
async function facts(sites) {
  const at = path.join(a.out, 'facts.json'), names = new Map(sites.map(s => [s[0], s[1]])), was = Object.entries(MOVED).filter(m => names.has(m[1])); let had = null; try { had = JSON.parse(fs.readFileSync(at, 'utf8')); } catch { /* the first run */ }
  if (had?.shape === SHAPE && Date.parse(a.today) - Date.parse(had.updated) < 30 * 864e5 && sites.every(s => had.asked.includes(s[0]))) return;
  const all = [...names.keys(), ...was.map(m => m[0])], rows = []; for (let i = 0; i < all.length; i += 40) {
    const r = await net.get(WIKI, { method: 'POST', body: new URLSearchParams({ query: query(all.slice(i, i + 40)) }).toString(), headers: { accept: 'application/sparql-results+json', 'content-type': 'application/x-www-form-urlencoded' } }); let l = null; try { l = r.ok ? JSON.parse(r.body).results.bindings : null; } catch { /* reported below */ }
    if (!l) return console.log(`facts: ${r.error || 'nothing usable'} after ${i} addresses, so the last file stays`); rows.push(...l);
  }
  const found = factsFrom(rows, new Map([...names, ...was.map(m => [m[0], names.get(m[1])])])); for (const [from, to] of was) { if (found[from] && !found[to]) found[to] = found[from]; delete found[from]; } const list = Object.values(found), n = k => list.filter(x => x[k]).length;
  fs.writeFileSync(at, JSON.stringify({ updated: a.today, shape: SHAPE, asked: [...names.keys()], sites: found }) + '\n'); console.log(`facts: ${list.length} of ${sites.length} sites are in Wikidata, ${n('year')} with a year, ${n('owners')} with an owner, ${n('seat')} with a seat, ${n('el')} with a Greek and ${n('en')} with an English article`);
}

// The report of a month comes out in the next one, so the newest file is one or two months old.
const recent = monthsTo(a.today.slice(0, 7), 5).slice(0, 4).reverse(); let last = '', newest = null;
for (const m of recent) { if (old?.rules === RULES && old.month === m) { console.log(`nothing newer than ${m}`); await facts(old.sites); process.exit(0); } newest = await load(m); if (newest) { last = m; break; } }
if (!last) { console.log('no month could be read'); process.exit(1); }

const months = monthsTo(last, Math.max(1, +a.months)), read = []; for (const m of months) read.push([m, m === last ? newest : await load(m)]);
while (read.length > 1 && !read[0][1]) read.shift(); // The files do not go back that far.
let world = await load('worldwide', WORLD); const seen = Boolean(world); if (!world && old?.world) world = new Map(old.sites.map(s => [s[0], s[5] || 0]));
let wiki = new Map(); const w = await net.get(`${WIKI}?format=json&query=${encodeURIComponent(QUERY)}`, { headers: { accept: 'application/sparql-results+json' } }); try { wiki = w.ok ? fromWikidata(JSON.parse(w.body)) : wiki; } catch { /* reported below */ }
if (!wiki.size) { console.log(`Wikidata: ${w.error || 'nothing usable'}, so the names of the last run stay`); wiki = new Map((old?.sites || []).filter(s => s[2] || s[3] === 'w').map(s => [s[0], { name: s[1], year: s[2] }])); }
const sites = build(SEED, wiki, read, { moved: MOVED, more: READ, world }), count = f => sites.filter(s => s[3] === f).length; fs.mkdirSync(a.out, { recursive: true });
fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', rules: RULES, month: last, months: read.map(r => r[0]), world: Boolean(world), sites }) + '\n');
console.log(`${last}: ${sites.length} sites, ${count('s')} by hand, ${count('r')} read in the report, ${count('w')} more from Wikidata (${wiki.size} there), ${count('n')} by their address; ${read.filter(r => r[1]).length} of ${read.length} months read, the worldwide list ${seen ? `has ${sites.filter(s => s[5]).length} of the sites` : 'did not come'}, ${fs.statSync(file).size} bytes`);
await facts(sites);
