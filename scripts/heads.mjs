#!/usr/bin/env node
// Writes into the head of each page which modules it needs, so that a browser fetches them all at once and not one after the other,
// where its fonts are, so that it does not wait for one more file before it draws, and which version of every script and stylesheet it belongs to.
// A browser keeps each file for ten minutes. Without the version a page could get old files next to new ones right after a change; with it a changed file has a new address.
// Usage: node scripts/heads.mjs   (after a script or a stylesheet changed; tests/heads.test.mjs says when that is needed)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PAGES = ['', '0dte/', 'argus/', 'argus/places/', 'dev-env-ai/', 'filing-search/', 'getmycoat/', 'greece-news-sites/', 'greek-events/', 'stock-trends/', 'supportbot/', 'teddyos/'].map(d => d + 'index.html').concat(['index', 'claude', 'graph', 'all', 'money', 'rankings', 'selftest'].map(n => `tsearch/${n}.html`), ['announce', 'invite'].map(n => `greek-events/${n}.html`), 'greece-news-sites/tell.html', 'greece-news-sites/message.html');
const NOW = /(?:^|;)\s*(?:import\s*|(?:import|export)\b[^;'"=()]*?\bfrom\s*)['"](\.\.?\/[^'"]+)['"]/gm, LATER = /\bimport(?:\.meta\.resolve)?\(\s*['"](\.\.?\/[^'"]+)['"]\s*\)/g;
/** The files that a module imports, and those that they import, in the order they are met. With `later` also those that it fetches only when they are needed. */
export function modules(file, seen = new Set(), later = false) { if (seen.has(file)) return seen; seen.add(file); const s = fs.readFileSync(file, 'utf8'); for (const [, to] of [...s.matchAll(NOW), ...(later ? s.matchAll(LATER) : [])]) modules(path.resolve(path.dirname(file), to), seen, later); return seen; }
const stamps = new Map();
/** Eight letters that change when the file does. */
export const stamp = file => { if (!stamps.has(file)) stamps.set(file, createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8)); return stamps.get(file); };
const FONTS = ['fonts/fonts.css', 'roboto/roboto.css'].flatMap(f => [...fs.readFileSync(path.join(ROOT, 'assets/vendor', f), 'utf8').matchAll(/@font-face\{font-family:"?([^";]+)"?;[^}]*\}/g)].map(([css, name]) => ({ name, css, dir: path.join(ROOT, 'assets/vendor', path.dirname(f)) })));
/** The rules of the fonts that a page names, with the way to them from that page. */
export const faces = (names, dir) => names.split(', ').map(n => { const l = FONTS.filter(f => f.name === n); if (!l.length) throw new Error(`There is no font "${n}" in assets/vendor.`); return l.map(f => f.css.replace(/url\(([^)]+)\)/g, (_, u) => `url(${path.relative(dir, path.join(f.dir, u)).split(path.sep).join('/')})`).replace(/, U\+/g, ',U+')).join(''); }).join('');
const OWN = /(<script\b[^>]*? src="|<link rel="stylesheet"[^>]*? href=")([^"?:]+)(?:\?v=[0-9a-f]+)?"/g;
/** An address with a question needs those files from the start, before the page's own script runs. */
const SOON = "if(/[?&]q=/.test(location.search))for(const u of JSON.parse(document.getElementById('later').textContent))document.head.append(Object.assign(document.createElement('link'),{rel:'modulepreload',href:u}))";
/** The page with the right lists in its head. A script with data-later="x.js" fetches x.js by itself at a time of its choice; what x.js needs then stands in a list with the id "later", so that it can ask for all of it at once. */
export function headed(page) {
  const at = path.join(ROOT, page), dir = path.dirname(at), html = fs.readFileSync(at, 'utf8'), all = new Set(), every = new Set(), way = f => path.relative(dir, f).split(path.sep).join('/'), dated = f => `${way(f)}?v=${stamp(f)}`, dot = u => (u.startsWith('.') ? u : './' + u);
  const after = new Set(); for (const [, src, later] of html.matchAll(/<script type="module" src="([^"?]+)[^"]*"(?: data-later="([^"]+)")?/g)) { modules(path.resolve(dir, src), all); modules(path.resolve(dir, src), every, true); if (later) for (const f of modules(path.resolve(dir, later))) if (!all.has(f)) after.add(f); }
  const map = `<script type="importmap">${JSON.stringify({ imports: Object.fromEntries([...every].map(f => [dot(way(f)), dot(dated(f))])) })}</script>\n`, data = [...all].some(f => f.endsWith(path.join('assets', 'lib', 'data.js')));
  const line = (data ? '<link rel="preconnect" href="https://raw.githubusercontent.com" crossorigin>' : '') + [...all].map(f => `<link rel="modulepreload" href="${dated(f)}">`).join('') + '\n', next = after.size ? `<script type="application/json" id="later">${JSON.stringify([...after].map(dated))}</script><script>${SOON}</script>\n` : '';
  return html.replace(/(<style data-fonts="([^"]+)">)[^<]*/g, (_, tag, names) => tag + faces(names, dir)).replace(/^<script type="importmap">.*\n/gm, '').replace(/^.*<link rel="modulepreload".*\n/gm, '').replace(/^<script type="application\/json" id="later">.*\n/gm, '').replace(OWN, (_, tag, f) => `${tag}${dated(path.resolve(dir, f))}"`).replace('</head>', () => map + line + next + '</head>');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const p of PAGES) { const at = path.join(ROOT, p), now = headed(p); if (now === fs.readFileSync(at, 'utf8')) continue; fs.writeFileSync(at, now); console.log(`${p}: ${(now.match(/<link rel="modulepreload"/g) || []).length} modules`); }
