// Writes to data/versions/index.json until when each release line of the tools in Dev Env AI gets fixes, from endoflife.date (MIT license).
// Also the same for the frameworks whose version a request can name, with the Python or PHP that each one runs with, and which of those lines have an image to download, for the dev containers and databases that Dev Env AI writes.
// Usage: node scripts/versions.mjs [--out data/versions]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { SLUGS, releases } from '../dev-env-ai/doctor.js'; import { IMAGES } from '../dev-env-ai/files.js'; import { FRAMEWORKS, linesOf } from '../dev-env-ai/frameworks.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/versions' } } }), file = path.join(a.out, 'index.json'), net = new Net({ ua: 'DevEnvAI/1.0', defaultPerSec: 2, retries: 2 });
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { tools: {} }, tools = { ...old.tools }; let failed = 0;
for (const [id, slug] of Object.entries(SLUGS)) {
  let l = []; const r = await net.get(`https://endoflife.date/api/v1/products/${slug}/`); try { l = r.ok ? releases(JSON.parse(r.body)) : []; } catch { /* reported below */ }
  if (l.length) tools[id] = l; else failed++; console.log(`${id}: ${l.length ? `${l.length} lines, newest ${l[0][0]}` : r.error || 'nothing usable'}`);
}
const frameworks = { ...old.frameworks }; for (const [name, { slug, field }] of Object.entries(FRAMEWORKS)) if (slug) { let l = []; const r = await net.get(`https://endoflife.date/api/v1/products/${slug}/`); try { l = r.ok ? linesOf(JSON.parse(r.body), field) : []; } catch { /* reported below */ } if (l.length) frameworks[name] = l; console.log(`${name}: ${l.length ? `${l.length} lines, newest ${l[0][0]}, ${l.filter(x => x[2]).length} say what they run with` : r.error || 'nothing usable'}`); }
const images = { ...old.images }, today = new Date().toISOString().slice(0, 10), json = async (url, headers) => { const r = await net.get(url, { headers }); try { return r.ok ? JSON.parse(r.body) : null; } catch { return null; } };
for (const [id, { at, tag }] of Object.entries(IMAGES)) {
  const want = (tools[id] || []).filter(l => l[1] !== true && !(typeof l[1] === 'string' && l[1] <= today)).map(l => l[0]), [host, ...rest] = at.split('/'), name = rest.join('/'); let l = null;
  if (host === 'docker.io') { l = []; for (const v of want) { const r = await net.get(`https://hub.docker.com/v2/repositories/${name}/tags/${tag(v)}/`); if (r.ok) l.push(v); else if (r.status !== 404) { l = null; break; } } } else { const j = await json(`https://${host}/v2/${name}/tags/list`), all = Array.isArray(j?.tags) ? new Set(j.tags) : null; if (all) l = want.filter(v => all.has(tag(v))); }
  if (l?.length) images[id] = l; console.log(`${id}: ${l ? `images for ${l.join(', ') || 'none'} of ${want.join(', ')}` : 'the list of images did not load'}`);
}
if (JSON.stringify([tools, images, frameworks]) !== JSON.stringify([old.tools, old.images || {}, old.frameworks || {}])) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', source: 'https://endoflife.date', tools, frameworks, images })); }
if (failed === Object.keys(SLUGS).length) process.exit(1);
