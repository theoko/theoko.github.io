#!/usr/bin/env node
// Writes into the head of each page which modules it needs, so that a browser fetches them all at once and not one after the other.
// Usage: node scripts/heads.mjs   (after a module gets a new import; tests/heads.test.mjs says when that is needed)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PAGES = ['', '0dte/', 'argus/', 'argus/places/', 'dev-env-ai/', 'getmycoat/', 'greek-events/', 'stock-trends/'].map(d => d + 'index.html').concat(['index', 'claude', 'graph', 'money', 'rankings', 'selftest'].map(n => `tsearch/${n}.html`));
/** The files that a module imports, and those that they import, in the order they are met. */
export function modules(file, seen = new Set()) { if (seen.has(file)) return seen; seen.add(file); for (const [, to] of fs.readFileSync(file, 'utf8').matchAll(/(?:^|;)\s*(?:import\s*|(?:import|export)\b[^;'"=()]*?\bfrom\s*)['"](\.\.?\/[^'"]+)['"]/gm)) modules(path.resolve(path.dirname(file), to), seen); return seen; }
/** The page with the right list in its head. */
export function headed(page) {
  const at = path.join(ROOT, page), dir = path.dirname(at), html = fs.readFileSync(at, 'utf8'), all = new Set(); for (const [, src] of html.matchAll(/<script type="module" src="([^"]+)"/g)) modules(path.resolve(dir, src), all);
  const list = [...all].map(f => path.relative(dir, f).split(path.sep).join('/')), data = list.some(f => f.endsWith('assets/lib/data.js'));
  const line = (data ? '<link rel="preconnect" href="https://raw.githubusercontent.com" crossorigin>' : '') + list.map(f => `<link rel="modulepreload" href="${f}">`).join('') + '\n'; return html.replace(/^.*<link rel="modulepreload".*\n/gm, '').replace('</head>', () => line + '</head>');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const p of PAGES) { const at = path.join(ROOT, p), now = headed(p); if (now === fs.readFileSync(at, 'utf8')) continue; fs.writeFileSync(at, now); console.log(`${p}: ${(now.match(/modulepreload/g) || []).length} modules`); }
