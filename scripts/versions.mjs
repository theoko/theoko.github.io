// Writes to data/versions/index.json until when each release line of the tools in Dev Env AI gets fixes, from endoflife.date (MIT license).
// Usage: node scripts/versions.mjs [--out data/versions]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { SLUGS, releases } from '../dev-env-ai/doctor.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/versions' } } }), file = path.join(a.out, 'index.json'), net = new Net({ ua: 'DevEnvAI/1.0', defaultPerSec: 2, retries: 2 });
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { tools: {} }, tools = { ...old.tools }; let failed = 0;
for (const [id, slug] of Object.entries(SLUGS)) {
  let l = []; const r = await net.get(`https://endoflife.date/api/v1/products/${slug}/`); try { l = r.ok ? releases(JSON.parse(r.body)) : []; } catch { /* reported below */ }
  if (l.length) tools[id] = l; else failed++; console.log(`${id}: ${l.length ? `${l.length} lines, newest ${l[0][0]}` : r.error || 'nothing usable'}`);
}
if (JSON.stringify(tools) !== JSON.stringify(old.tools)) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', source: 'https://endoflife.date', tools })); }
if (failed === Object.keys(SLUGS).length) process.exit(1);
