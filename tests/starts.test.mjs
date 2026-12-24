// The workflow that collects starts again when a file changes that a collector uses. A file missing from its list would keep the old data until the next day.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const yml = fs.readFileSync('.github/workflows/refresh-data.yml', 'utf8'), listed = new Set([...yml.slice(0, yml.indexOf('permissions:')).matchAll(/^ {6}- "([^"!]+)"$/gm)].map(m => m[1])), collectors = [...new Set([...yml.matchAll(/node (?:--\S+ )*(scripts\/[\w-]+\.mjs)/g)].map(m => m[1]))];
/** Every file that a script brings in, also through others. */
function uses(file, seen = new Set()) { if (seen.has(file) || !fs.existsSync(file)) return seen; seen.add(file); for (const m of fs.readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) uses(path.join(path.dirname(file), m[1]), seen); return seen; }

test('the collectors are found', () => { assert.ok(collectors.length >= 10, collectors.join()); assert.ok(uses('scripts/greek-events.mjs').has('greek-events/extract.js')); });
// These change how a page looks or how it searches. The collector of tSearch only tries its searches with them.
const PAGES = new Set(['assets/lib/dom.js', ...['cases', 'deeds', 'engine', 'everyday', 'greek', 'most', 'seat', 'gist', 'spell', 'titles', 'told'].map(f => `tsearch/${f}.js`)]);
test('a change in any file that a collector uses starts it', () => {
  const quiet = /^(scripts|assets\/vendor)\//, missing = new Set(); for (const c of collectors.filter(c => !/due|open-pages|heads/.test(c))) for (const f of uses(c)) if (!quiet.test(f) && !PAGES.has(f) && !listed.has(f)) missing.add(f); assert.deepEqual([...missing].sort(), []);
});
test('no listed file is gone', () => assert.deepEqual([...listed].filter(f => !/\*/.test(f) && !fs.existsSync(f)), []));
