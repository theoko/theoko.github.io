// For each city: Greek restaurants, cafés, bakeries and shops from OpenStreetMap, once a week, into data/greek-food/<city>.json.
// Asks the public Overpass servers one question at a time. A city that got no answer keeps its last list and is asked again the next day.
// Usage: node scripts/greek-food.mjs [--city boston,chicago] [--minutes 20] [--days 6] [--out data/greek-food]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { CITIES, MIRRORS } from '../greek-events/cities.js'; import { food, foodQuery } from '../greek-events/food.js';
const { values: a } = parseArgs({ options: { city: { type: 'string' }, minutes: { type: 'string', default: '20' }, days: { type: 'string', default: '6' }, out: { type: 'string', default: 'data/greek-food' } } });
const net = new Net({ ua: 'GreekCommunityEvents/1.0', defaultPerSec: 0.2, retries: 0, timeout: 100000 }), until = Date.now() + a.minutes * 60000, file = id => path.join(a.out, id + '.json'), read = id => { try { return JSON.parse(fs.readFileSync(file(id), 'utf8')); } catch { return null; } };
const down = new Map(); let asked = 0, got = 0; fs.mkdirSync(a.out, { recursive: true });
for (const c of CITIES.filter(c => !a.city || a.city.split(',').includes(c.id)).map(c => ({ c, old: read(c.id) })).sort((x, y) => (x.old?.updated || '').localeCompare(y.old?.updated || ''))) {
  const { c: city, old } = c; if (old && Date.now() - Date.parse(old.updated) < a.days * 864e5) { console.log(`${city.id}: ${old.spots.length} places, still fresh`); continue; } if (Date.now() > until) { console.log(`${city.id}: no time left`); continue; } asked++; let list = null;
  for (const m of [...MIRRORS].sort((x, y) => (down.get(x) || 0) - (down.get(y) || 0))) {
    const r = await net.get(m, { method: 'POST', body: 'data=' + encodeURIComponent(foodQuery(city)), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
    try { if (!r.ok) throw new Error(r.error); const j = JSON.parse(r.body); if (j.remark) throw new Error(j.remark); list = food(j); if (!list.length && old?.spots.length) throw new Error('an empty answer where there were places'); down.set(m, 0); break; } catch (e) { list = null; down.set(m, (down.get(m) || 0) + 1); console.log(city.id, new URL(m).host, e.message.slice(0, 80)); }
  }
  if (!list) continue; got++; fs.writeFileSync(file(city.id), JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', source: 'OpenStreetMap contributors, ODbL', spots: list })); console.log(`${city.id}: ${list.length} places, ${list.filter(s => s.hours).length} with hours`);
}
if (asked && !got) process.exit(1);
