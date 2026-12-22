// Writes data/home/index.json, the small file behind the lines on the home page. Runs after the other collectors.
// Usage: node scripts/home.mjs [--data data] [--out data/home]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { CITIES } from '../greek-events/cities.js'; import { gist } from './lib/gist.mjs';
const { values: a } = parseArgs({ options: { data: { type: 'string', default: 'data' }, out: { type: 'string', default: 'data/home' } } });
const read = f => { try { return JSON.parse(fs.readFileSync(path.join(a.data, f), 'utf8')); } catch { return null; } }, d = gist(read, CITIES); if (!Object.keys(d).length) { console.log('no data to read'); process.exit(1); }
const s = JSON.stringify(d) + '\n'; fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(path.join(a.out, 'index.json'), s); console.log(`${s.length} bytes: ${Object.keys(d).join(', ')}`);
