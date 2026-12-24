// Writes data/prizes/index.json: who won which prize in which year. The Nobel Prizes come from the service of the Nobel Prize (CC0), with the reason that the committee gave. The others, the Greek names and the citizenships come from Wikidata (CC0).
// It asks once in six days, because the answers change a few times a year. When a source fails, the winners of the last run stay.
// Usage: node scripts/prizes.mjs [--out data/prizes] [--days 6] [--pace 0.5]   (requests a second)
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { FIXES, details, detailsQuery, fixed, laureates, pack, pagesFound, pagesQuery, winners, winnersQuery } from './lib/prizes.mjs'; import { NOBEL, OTHERS } from '../tsearch/prizes.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/prizes' }, days: { type: 'string', default: '6' }, pace: { type: 'string', default: '0.5' } } });
const SERVICE = process.env.NOBEL_API || 'https://api.nobelprize.org/2.1/laureates', WIKI = process.env.WIKIDATA || 'https://query.wikidata.org/sparql', RULES = 3;
const file = path.join(a.out, 'index.json'), net = new Net({ ua: 'PrizeList/1.0', defaultPerSec: +a.pace, retries: 2, timeout: 70000 }); let old = null; try { old = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* the first run */ }
const age = (Date.now() - Date.parse(old?.updated)) / 864e5; if (old?.rules === RULES && age >= 0 && age < +a.days && !old.missing?.length) { console.log(`collected ${age.toFixed(1)} days ago, still fresh`); process.exit(0); }
const wiki = async (query, what) => { const r = await net.get(`${WIKI}?${new URLSearchParams({ format: 'json', query })}`, { headers: { accept: 'application/sparql-results+json' } }); try { if (r.ok) return JSON.parse(r.body); } catch { r.error = 'no JSON'; } console.log(`${what}: ${r.error}`); return null; };

let nobel = []; for (let offset = 0, all = 1; offset < all && offset < 5000; offset += 250) { const r = await net.get(`${SERVICE}?${new URLSearchParams({ limit: 250, offset })}`); let j = null; try { j = r.ok && JSON.parse(r.body); } catch { /* reported below */ } if (!j?.laureates?.length) { console.log(`Nobel Prizes from ${offset}: ${r.error || 'nothing usable'}`); nobel = []; break; } all = +j.meta?.count || 0; nobel.push(...laureates(j)); }
const asked = [...new Set(FIXES.flatMap(f => f.slice(2)))], known = await wiki(pagesQuery(asked), 'corrections'), found = pagesFound(known), gone = asked.filter(t => !found.has(t)); if (gone.length) console.log(`corrections without a page: ${gone.join(', ')}`);
const others = {}, missing = []; for (const [id, { pages, only }] of Object.entries(OTHERS)) {
  const l = []; let left = 0, failed = false; for (const p of pages) { const j = await wiki(winnersQuery(p), p); if (!j) { failed = true; continue; } const r = winners(j, { only, oscars: id.startsWith('oscar') }); l.push(...r.won); left += r.left; }
  const all = [...new Map(l.map(w => [`${w.wiki}|${w.year}`, w])).values()], won = all.length ? fixed(id, all, found) : []; if (!won.length || failed) missing.push(id); if (won.length) others[id] = won; console.log(`${id}: ${won.length} winners, ${won.length ? `${won[0].year} to ${won.at(-1).year}` : 'none'}${left ? `, ${left} without a year` : ''}`);
}
const ids = [...new Set([...nobel.map(l => l.wiki), ...Object.values(others).flatMap(l => l.flatMap(w => [w.wiki, ...w.of.map(o => o.wiki)]))].filter(Boolean))], more = new Map(); let lost = 0; for (let i = 0; i < ids.length; i += 150) { const j = await wiki(detailsQuery(ids.slice(i, i + 150)), `details ${i}`); if (j) for (const [k, v] of details(j)) more.set(k, v); else lost++; }
// A file that lost a whole part is worse than an old one.
if (old && (!nobel.length || lost || missing.some(id => old.prizes[id]))) { console.log(`not written: ${!nobel.length ? 'the Nobel Prizes are missing' : lost ? `${lost} answers about names are missing` : `${missing.join(', ')} missing`}`); process.exit(1); }
if (!nobel.length && !Object.keys(others).length) { console.log('nothing was read'); process.exit(1); }
const { things, prizes } = pack(nobel, others, more); fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', rules: RULES, missing, things, prizes }) + '\n');
console.log(`${things.length} names, ${things.filter(t => t[1]).length} of them in Greek; ${Object.keys(NOBEL).map(id => `${id} ${prizes[id].length}`).join(', ')}; ${fs.statSync(file).size} bytes`);
