#!/usr/bin/env node
// Looks up every package name in dev-env-ai/registry.js and dev-env-ai/lines.js in the index it comes from. Exits 1 if one does not exist.
// Usage: node scripts/check-registry.mjs   (apt names are checked when apt-cache is present, winget names need GH_TOKEN)
//        node scripts/check-registry.mjs fedora|arch   (only the names for that Linux, with its own dnf or pacman)
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { TOOLS } from '../dev-env-ai/registry.js'; import { LINES, everyLine } from '../dev-env-ai/lines.js'; import { Net, pool } from './lib/net.mjs'; import { ended } from './lib/pins.mjs'; import { PYTHON } from '../dev-env-ai/start.js';
const net = new Net({ defaultPerSec: 5, retries: 2 }), jobs = [], has = async (url, headers) => { const r = await net.get(url, { headers }); return r.ok ? true : r.status === 404 ? false : `could not check (${r.error})`; };
const gh = process.env.GH_TOKEN && { authorization: 'Bearer ' + process.env.GH_TOKEN, accept: 'application/vnd.github+json' };
/** Extensions that VS Code itself calls deprecated. They still answer, so they have to be looked up in its list. */
let list; const retired = () => (list ||= net.get('https://main.vscode-cdn.net/extensions/marketplace.json').then(r => { try { return new Set(Object.keys(JSON.parse(r.body).deprecated).map(x => x.toLowerCase())); } catch { console.log(`The list of deprecated extensions did not load (${r.error || 'not JSON'})`); return new Set(); } }));
/**
 * While a new version of an extension is being published, the address of its latest files can answer 404 for a while. So the page of the extension is asked too.
 * The page counts only as long as it also says no to a name that nobody has.
 */
const page = x => has('https://marketplace.visualstudio.com/items?itemName=' + x); let nobody; const listed = async x => { nobody ||= page('theoko.no-such-extension'); if ((await nobody) !== false || (await page(x)) !== true) return false; console.log(`vscode ${x}: the files of its latest version do not answer now, its page does`); return true; };
/** Fedora and Arch answer for themselves, also when a package goes by another name now. */
const own = { fedora: ['dnf', 'dnf', p => ['-q', 'repoquery', '--whatprovides', p], p => ['-q', 'repoquery', '--qf', '%{name}\\n', p.replace(/[\d.]+/g, '*')]], arch: ['pacman', 'pac', p => ['-Sp', '--print-format', '%n', p], p => ['-Ssq', `^${p.replace(/[\d.]+/g, '[0-9.]*')}`]] }[process.argv[2]];
/** The names that differ from a missing one only in their numbers, so that the log says what to write instead. */
const near = p => { try { return [...new Set(execFileSync(own[0], own[3](p), { stdio: ['ignore', 'pipe', 'ignore'] }).toString().split('\n').filter(Boolean))].slice(0, 12).join(', '); } catch { return ''; } };
const theirs = p => [own[0], p, async () => { try { return !!execFileSync(own[0], own[2](p), { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return e.code === 'ENOENT' ? `could not check (no ${own[0]} here)` : false; } }];
const cask = x => ['brew cask', x, () => has(`https://formulae.brew.sh/api/cask/${x}.json`)], winget = x => ['winget', x, () => has(`https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/${x[0].toLowerCase()}/${x.replace(/\./g, '/')}`, gh)];
/** python3 is a second name of the newest Python of Homebrew, which is the last one of our lines or, every October, the one after it. */
const python3 = async () => { const last = LINES.python.mac.have.at(-1), next = last.replace(/\d+$/, x => +x + 1); for (const v of [last, next]) try { if (!JSON.parse((await net.get(`https://formulae.brew.sh/api/formula/${encodeURIComponent('python@' + v)}.json`)).body).aliases.includes('python3')) continue; if (v === next) console.log(`NEWER Homebrew's python3 is ${v} now, so the lines of Python in dev-env-ai/lines.js can go up`); return true; } catch { /* the other one */ } return false; };
/** Homebrew gives its newest line a second name with the number, such as node@26, until that line gets a formula of its own. */
const formula = x => ['brew', x, async () => { if (x === 'python3') return python3(); const r = await has(`https://formulae.brew.sh/api/formula/${encodeURIComponent(x)}.json`); if (r !== false || !x.includes('@')) return r; try { return JSON.parse((await net.get(`https://formulae.brew.sh/api/formula/${x.split('@')[0]}.json`)).body).aliases.includes(x); } catch { return false; } }];
const apt = p => ['apt', p, async () => { try { return /^Package: /m.test(execFileSync('apt-cache', ['show', p], { stdio: ['ignore', 'pipe', 'ignore'] }).toString()); } catch (e) { return e.code === 'ENOENT' ? 'could not check (no apt here)' : false; } }];
if (own) for (const t of TOOLS) for (const p of (t[own[1]] || '').split(' ').filter(Boolean)) jobs.push(theirs(p));
for (const t of own ? [] : TOOLS) {
  if (t.brew?.startsWith('cask:')) jobs.push(cask(t.brew.slice(5)));
  else if (t.brew && !t.brew.includes('/')) jobs.push(...t.brew.split(' ').map(formula));
  else for (const name of t.brew?.split(' ') || []) { const [o, r, f] = name.split('/'); jobs.push(['brew tap', name, async () => { let found = false; for (const d of ['Formula/', '']) { const x = await has(`https://raw.githubusercontent.com/${o}/homebrew-${r}/HEAD/${d}${f}.rb`); if (x === true) return true; found ||= x; } return found; }]); } // an address that gave no answer is not a no
  if (t.winget && gh) jobs.push(winget(t.winget));
  for (const n of [t.npm, t.pipx].filter(Boolean)) jobs.push([t.npm === n ? 'npm' : 'pypi', n, () => has(t.npm === n ? `https://registry.npmjs.org/${n}` : `https://pypi.org/pypi/${n}/json`)]);
  for (const x of t.code || []) { const [p, n] = x.split('.'); jobs.push(['vscode', x, async () => { if ((await retired()).has(x.toLowerCase())) return false; const r = await has(`https://${p}.gallery.vsassets.io/_apis/public/gallery/publisher/${p}/extension/${n}/latest/assetbyname/Microsoft.VisualStudio.Code.Manifest`); return r === false ? listed(x) : r; }]); }
  if (t.snap) jobs.push(['snap', t.snap.split(' ')[0], () => has(`https://api.snapcraft.io/v2/snaps/info/${t.snap.split(' ')[0]}`, { 'snap-device-series': '16' })]);
  for (const p of (t.apt || '').split(' ').filter(Boolean)) jobs.push(apt(p));
}
// The single lines, such as Java 17. A package that comes from a list which the command before it adds cannot be looked up here, only installed.
const READ = { mac: [[/^brew install --cask (\S+)$/, cask], [/^brew install (\S+)$/, formula]], win: gh ? [[/^winget install .*--id (\S+)$/, winget]] : [], linux: [[/^sudo apt-get install -y (.+)$/, apt]], fedora: [[/^sudo dnf install -y (.+)$/, theirs]], arch: [[/^sudo pacman -S --needed --noconfirm (.+)$/, theirs]] };
for (const { os, commands } of everyLine()) if (own ? process.argv[2] === os : !['fedora', 'arch'].includes(os)) for (const c of commands) for (const [re, job] of READ[os]) { const m = re.exec(c); if (!m) continue; for (const p of m[1].split(' ')) if (!/^temurin-\d+-jdk$|^postgresql-\d+$/.test(p) && !jobs.some(j => j[1] === p && j[0] === job(p)[0])) jobs.push(job(p)); break; }
const { results } = await pool(jobs, 6, async ([k, n, f]) => [k, n, await f()]); const bad = results.filter(r => r[2] === false), unsure = results.filter(r => typeof r[2] === 'string');
console.log(`${results.length} names checked, ${bad.length} missing, ${unsure.length} not checked`); for (const [k, n, r] of [...bad, ...unsure]) { console.log(`${r === false ? 'MISSING' : 'UNSURE'} ${k} ${n} ${r || (own ? `(there are: ${near(n) || 'none like it'})` : '')}`); if (process.env.GITHUB_ACTIONS) console.log(`::${r === false ? 'error' : 'warning'} title=registry::${k} ${n}: ${r === false ? 'does not exist' : r}`); } if (process.env.GITHUB_ACTIONS) console.log(`::notice title=registry::${results.length} names checked, ${bad.length} missing, ${unsure.length} not checked`); 
// A version that ends in the next three months is only a warning: it still installs, but the page should name a newer one.
const { tools: lines } = JSON.parse(fs.readFileSync(new URL('../data/versions/index.json', import.meta.url)));
for (const x of ended(TOOLS, lines, new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10))) { console.log(`ENDS ${x.field} ${x.name} on ${x.end}`); if (process.env.GITHUB_ACTIONS) console.log(`::warning title=registry::${x.field} ${x.name} gets no more fixes after ${x.end}`); }
// A framework that is held back from the newest Python, and has packages for it by now, is only a warning too.
for (const [name, range] of own ? [] : Object.entries(PYTHON)) {
  const next = +range.match(/<3\.(\d+)/)[1], r = await net.get(`https://pypi.org/pypi/${name.toLowerCase()}/json`); let has = null; try { has = JSON.parse(r.body).urls.some(u => u.python_version === `cp3${next}`); } catch { /* not known now */ }
  console.log(has === null ? `UNSURE ${name} and Python 3.${next}` : has ? `NEWER ${name} supports Python 3.${next} now` : `${name} has nothing for Python 3.${next} yet`); if (has && process.env.GITHUB_ACTIONS) console.log(`::warning title=registry::${name} supports Python 3.${next} now, so PYTHON in dev-env-ai/start.js can go up`);
}
process.exit(bad.length ? 1 : 0);
