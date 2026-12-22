// For each city: Greek restaurants, cafés, bakeries and shops from OpenStreetMap, once a week, into data/greek-food/<city>.json.
// Asks the public Overpass servers one question at a time, with a pause after each, because they are shared and turn away whoever asks again too soon.
// A city that got no answer keeps its last list. It is asked again while there is time, and then on the next day.
// Usage: node scripts/greek-food.mjs [--city boston,chicago] [--minutes 20] [--days 6] [--pause 40] [--out data/greek-food]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { CITIES, MIRRORS } from '../greek-events/cities.js'; import { food, foodQuery } from '../greek-events/food.js';
const { values: a } = parseArgs({ options: { city: { type: 'string' }, minutes: { type: 'string', default: '20' }, days: { type: 'string', default: '6' }, pause: { type: 'string', default: '40' }, out: { type: 'string', default: 'data/greek-food' } } });
const net = new Net({ ua: 'GreekCommunityEvents/1.0', defaultPerSec: 0.2, retries: 0, timeout: 100000 }), until = Date.now() + a.minutes * 60000, file = id => path.join(a.out, id + '.json'), read = id => { try { return JSON.parse(fs.readFileSync(file(id), 'utf8')); } catch { return null; } }, wait = s => new Promise(r => setTimeout(r, s * 1000));
/** What an Overpass server says when it does not answer: a page with the reason in it, or a remark next to an empty list. */
const reason = body => (body.match(/<strong[^>]*>\s*Error\s*<\/strong>:?\s*([^<]+)/i)?.[1] || body.match(/<title>([^<]+)/i)?.[1] || 'an answer that is not JSON').replace(/\s+/g, ' ').trim();
async function ask(city, had, m) {
  const r = await net.get(m, { method: 'POST', body: 'data=' + encodeURIComponent(foodQuery(city)), headers: { 'content-type': 'application/x-www-form-urlencoded' } }); if (!r.ok) throw new Error(r.error);
  let j; try { j = JSON.parse(r.body); } catch { throw new Error(reason(r.body)); } if (j.remark) throw new Error(j.remark); const list = food(j); if (!list.length && had) throw new Error('an empty answer where there were places'); return list;
}
const fails = new Map(), score = m => fails.get(m) || 0; let got = 0; fs.mkdirSync(a.out, { recursive: true });
let todo = CITIES.filter(c => !a.city || a.city.split(',').includes(c.id)).map(c => ({ city: c, old: read(c.id) })).sort((x, y) => (x.old?.updated || '').localeCompare(y.old?.updated || ''));
todo = todo.filter(({ city, old }) => { const fresh = old && Date.now() - Date.parse(old.updated) < a.days * 864e5; if (fresh) console.log(`${city.id}: ${old.spots.length} places, still fresh`); return !fresh; }); const asked = todo.length;
for (let round = 1; todo.length && round <= 4 && Date.now() < until; round++) {
  const again = [];
  for (const x of todo) {
    if (Date.now() > until) { again.push(x); continue; } let list = null; const { city, old } = x;
    for (const m of [...MIRRORS].sort((p, q) => score(p) - score(q))) try { list = await ask(city, old?.spots.length, m); fails.set(m, 0); break; } catch (e) { fails.set(m, score(m) + 1); console.log(city.id, new URL(m).host, e.message.slice(0, 160)); }
    if (list) { got++; fs.writeFileSync(file(city.id), JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', source: 'OpenStreetMap contributors, ODbL', spots: list })); console.log(`${city.id}: ${list.length} places, ${list.filter(s => s.hours).length} with hours`); } else again.push(x);
    if (Date.now() + a.pause * 1000 < until) await wait(+a.pause);
  }
  todo = again;
}
if (todo.length) console.log(`No answer for ${todo.map(x => x.city.id).join(', ')}. They keep what they had until the next run.`);
if (asked && !got) process.exit(1);
