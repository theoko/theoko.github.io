// Reads the lock files of a project: every package that gets installed, its exact version, and which package brought it in. Pure functions, no DOM.
export const LOCKS = /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lock|poetry\.lock|uv\.lock|pdm\.lock|Pipfile\.lock|requirements[^/]*\.txt|go\.mod|Cargo\.lock|Gemfile\.lock|composer\.lock|packages\.lock\.json|pom\.xml|gradle\.lockfile|pubspec\.lock)$/;
/** The file that names a project's own packages, next to a lock file that does not. */
const BESIDE = { 'yarn.lock': 'package.json', 'package-lock.json': 'package.json', 'npm-shrinkwrap.json': 'package.json', 'poetry.lock': 'pyproject.toml', 'pdm.lock': 'pyproject.toml', 'composer.lock': 'composer.json' };
const base = p => p.split('/').pop(), dirOf = p => p.split('/').slice(0, -1).join('/'), join = (d, f) => (d ? `${d}/${f}` : f), json = (t, or = {}) => { try { return JSON.parse(t); } catch { return or; } };
/** PyPI reads "Flask_Login", "flask.login" and "flask-login" as one name. */
export const plain = (eco, name) => (eco === 'PyPI' ? name.toLowerCase().replace(/[-_.]+/g, '-') : eco === 'NuGet' || eco === 'Packagist' ? name.toLowerCase() : name);
const HOME = { npm: /^https?:\/\/(registry\.npmjs\.org|registry\.yarnpkg\.com)\//, PyPI: /^https?:\/\/(pypi\.org|files\.pythonhosted\.org)\//, 'crates.io': /github\.com\/rust-lang\/crates\.io-index|index\.crates\.io/, RubyGems: /^https?:\/\/rubygems\.org\/?$/ };
/** The host a package comes from when that is not the public registry, or "". A private registry's package names are nobody else's business. */
const from = (eco, url) => { if (!url || HOME[eco].test(url)) return ''; try { return new URL(url.replace(/^(registry|sparse)\+/, '')).host || 'another place'; } catch { return 'another place'; } };

/** One lock file being read. add() names a package, need() a package that another one needs, own() one that the project itself asks for. */
const sheet = (eco, tool) => { const list = new Map(), direct = new Map(); return { eco, tool, list, direct, loose: 0, graph: true, add(key, name, version, more = {}) { if (name && /^\d/.test(version || '')) list.set(key, { eco, name, version: String(version), needs: [], ...more }); }, own(key, dev = false) { if (key != null) direct.set(key, (direct.get(key) ?? true) && dev); } }; };

function npm(j, manifest) {
  const s = sheet('npm', 'npm'), P = j.packages || {}; s.flagged = true;
  if (!j.packages) { P[''] = manifest || {}; const walk = (deps, at) => { for (const [n, d] of Object.entries(deps || {})) { const k = `${at}node_modules/${n}`; const other = /^npm:(@?[^@]+)@(.+)$/.exec(d.version || ''); P[k] = { ...d, ...(other && { name: other[1], version: other[2] }), dependencies: d.requires }; walk(d.dependencies, `${k}/`); } }; walk(j.dependencies, ''); }
  const find = (at, name) => { for (;;) { const k = join(at, `node_modules/${name}`); if (P[k]) return P[k].link ? P[k].resolved : k; if (!at) return null; const i = at.lastIndexOf('/node_modules/'); at = i < 0 ? '' : at.slice(0, i); } };
  for (const [k, x] of Object.entries(P)) {
    const mine = !/(^|\/)node_modules\//.test(k); if (x.link) continue;
    if (mine) { for (const n of Object.keys({ ...x.dependencies, ...x.optionalDependencies })) s.own(find(k, n)); for (const n of Object.keys(x.devDependencies || {})) s.own(find(k, n), true); continue; }
    if (/^(git|file:)/.test(x.resolved || '') || /^(git|file:)/.test(x.version || '')) continue;
    s.add(k, x.name || k.slice(k.lastIndexOf('node_modules/') + 13), x.version, { dev: !!(x.dev || x.devOptional), host: from('npm', x.resolved), needs: Object.keys({ ...x.dependencies, ...x.optionalDependencies }).map(n => find(k, n)).filter(Boolean) });
  }
  return s;
}
const nameOf = spec => { const i = spec.indexOf('@', 1); return i < 0 ? [spec, ''] : [spec.slice(0, i), spec.slice(i + 1)]; }, bare = x => x.replace(/^["']|["']$/g, '');
/** The two formats of yarn.lock. A block starts with every "name@range" that leads to it. */
function yarn(text, manifests) {
  const s = sheet('npm', /^__metadata:/m.test(text) ? 'yarn2' : 'yarn'), key = new Map(), spec = (n, r) => `${n}@${r.replace(/^npm:/, '')}`, later = [];
  for (const block of text.split(/\n(?=\S)/)) {
    const l = block.split('\n'); if (!/^\S.*:$/.test(l[0]) || /^(#|__metadata)/.test(l[0])) continue; const heads = l[0].slice(0, -1).replace(/"/g, '').split(/,\s*/), at = n => bare(l.find(x => x.startsWith(`  ${n}`))?.slice(n.length + 2).replace(/^:/, '').trim() || '');
    const version = at('version'), res = at('resolution'), needs = [], all = []; let part = ''; for (const x of l.slice(1)) { const p = /^  (\w+):$/.exec(x); if (p) part = p[1]; else if (/^  \S/.test(x)) part = ''; const m = /^    ("[^"]+"|[^\s:"]+):? +(.+)$/.exec(x); if (m && /^(dev|optional)?[dD]ependencies$/.test(part)) all.push(spec(bare(m[1]), bare(m[2].trim()))); }
    if (/@workspace:/.test(res || l[0])) { for (const n of all) later.push(n); continue; } needs.push(...all);
    const alias = /^npm:(@?[^@]+)@/.exec(nameOf(heads[0])[1]), name = res ? nameOf(res)[0] : alias ? alias[1] : nameOf(heads[0])[0], id = heads.map(x => spec(...nameOf(x)))[0]; for (const x of heads) key.set(spec(...nameOf(x)), id); if (/@(git|file:|link:|patch:|https?:)/.test(res)) continue;
    s.add(id, name, version, { needs, host: from('npm', at('resolved') || decodeURIComponent(/__archiveUrl=([^&]+)/.exec(res)?.[1] || '')) });
  }
  const to = x => key.get(x); for (const x of s.list.values()) x.needs = x.needs.map(to).filter(Boolean); const main = new Set(manifests.flatMap(m => Object.entries({ ...m.dependencies, ...m.optionalDependencies }).map(([n, r]) => spec(n, String(r))))), only = new Set(manifests.flatMap(m => Object.entries(m.devDependencies || {}).map(([n, r]) => spec(n, String(r)))).filter(x => !main.has(x))); for (const x of later) s.own(to(x), only.has(x));   // the newer format does not say which of them only development needs
  for (const m of manifests) { for (const [n, r] of Object.entries({ ...m.dependencies, ...m.optionalDependencies })) s.own(to(spec(n, String(r)))); for (const [n, r] of Object.entries(m.devDependencies || {})) s.own(to(spec(n, String(r))), true); }
  return s;
}
/** pnpm-lock.yaml of the versions 5 to 9. Only the few shapes that pnpm writes are read. */
function pnpm(text) {
  const s = sheet('npm', 'pnpm'), v5 = /^lockfileVersion:\s*'?5/m.test(text), cut = v => bare(v).replace(/\(.*$/, '').replace(v5 ? /_.*$/ : /$^/, '');
  const id = raw => { const k = cut(raw).replace(/^\//, ''); if (v5) { const i = k.lastIndexOf('/'); return `${k.slice(0, i)}@${k.slice(i + 1)}`; } return k; }, dep = (n, v) => { const x = cut(v); return /^\/|^@?[\w.-]+(\/[\w.-]+)?@\d/.test(x) ? id(x) : `${bare(n)}@${x}`; }; let top = '', at = '', part = '', name = '';
  for (const line of text.split('\n')) {
    const m = /^( *)(.*)$/.exec(line), d = m[1].length, t = m[2]; if (!t || t[0] === '#') continue; const kv = /^((?:'[^']*'|"[^"]*"|[^:\s]|:(?!\s|$))+):(?:\s+(.*))?$/.exec(t); if (!kv) continue; const [, k, v] = kv;
    if (d === 0) { top = k; part = k; continue; }
    if (top === 'importers') { if (d === 2) part = ''; else if (d === 4) part = k; else if (d === 6) { name = k; if (v) own(k, v); } else if (d === 8 && k === 'version') own(name, v); }
    else if (/ependencies$/.test(top)) { if (d === 2) { name = k; if (v) own(k, v); } else if (d === 4 && k === 'version') own(name, v); }
    else if (top === 'packages' || top === 'snapshots') {
      if (d === 2) { at = id(k); part = ''; const i = at.lastIndexOf('@'); if (!s.list.has(at) && i > 0) s.add(at, at.slice(0, i), at.slice(i + 1)); } else if (d === 4) { part = k; if (k === 'resolution') { const u = /tarball:\s*([^,}\s]+)/.exec(v || '')?.[1], x = s.list.get(at); if (u && x) x.host = from('npm', u); } }
      else if (d === 6 && /^(optionalD|d)ependencies$/.test(part) && v) s.list.get(at)?.needs.push(dep(k, v));
    }
  }
  function own(n, v) { if (!/^(link|file):/.test(bare(v))) s.own(dep(n, v), part === 'devDependencies'); }
  return s;
}
function bun(text) {
  const s = sheet('npm', 'bun'), j = JSON.parse(text.replace(/,(\s*[}\]])/g, '$1')), P = j.packages || {}, find = (at, n) => (P[`${at}/${n}`] ? `${at}/${n}` : P[n] ? n : null);
  for (const w of Object.values(j.workspaces || {})) { for (const n of Object.keys({ ...w.dependencies, ...w.optionalDependencies })) s.own(find(w.name, n)); for (const n of Object.keys(w.devDependencies || {})) s.own(find(w.name, n), true); }
  for (const [k, x] of Object.entries(P)) { const [name, version] = nameOf(String(x?.[0] || '')), more = x.find?.(y => y && typeof y === 'object') || {}; s.add(k, name, version, { host: x[1] ? from('npm', x[1]) : '', needs: Object.keys({ ...more.dependencies, ...more.optionalDependencies }).map(n => find(k, n)).filter(Boolean) }); }
  return s;
}
const LOCAL = /source\s*=\s*\{\s*(editable|virtual|directory|path|git|url)\b/, tomlList = (t, k) => new RegExp(`^${k}\\s*=\\s*\\[([\\s\\S]*?)^\\]|^${k}\\s*=\\s*\\[(.*)\\]\\s*$`, 'm').exec(t), textIn = t => [...(t || '').matchAll(/"((?:[^"\\]|\\.)+)"/g)].map(m => m[1]);
const wants = t => /^[A-Za-z0-9][\w.-]*/.exec(t)?.[0] || '';
/** The names that a pyproject.toml asks for, by the standard table or by Poetry's own. */
function pyproject(t) {
  const main = [], dev = [], part = n => new RegExp(`^\\[${n}\\]\\s*$([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))`, 'm').exec(t)?.[1] || '', keys = x => [...x.matchAll(/^["']?([A-Za-z0-9][\w.-]*)["']?\s*=/gm)].map(m => m[1]).filter(n => n !== 'python'), l = tomlList(part('project'), 'dependencies');
  main.push(...textIn(l?.[1] ?? l?.[2]).map(wants), ...keys(part('tool\\.poetry\\.dependencies'))); for (const m of t.matchAll(/^\[tool\.poetry\.(?:dev-dependencies|group\.[\w-]+\.dependencies)\]\s*$([\s\S]*?)(?=^\[|(?![\s\S]))/gm)) dev.push(...keys(m[1])); for (const m of part('dependency-groups').matchAll(/=\s*\[([\s\S]*?)\]/g)) dev.push(...textIn(m[1]).map(wants)); return { main, dev };
}
/** poetry.lock, uv.lock, pdm.lock and Cargo.lock are all lists of [[package]]. */
function toml(text, eco, tool, manifest) {
  const s = sheet(eco, tool), names = new Map(), id = n => plain(eco, n), later = [];
  for (const b of text.split(/^\[\[package\]\]\s*$/m).slice(1)) {
    const at = k => new RegExp(`^${k}\\s*=\\s*"([^"]*)"`, 'm').exec(b)?.[1] || '', name = at('name'), version = at('version'), deps = tomlList(b, 'dependencies'), body = deps?.[1] ?? deps?.[2] ?? '', table = /^\[package\.dependencies\]\s*$([\s\S]*?)(?=^\[|(?![\s\S]))/m.exec(b)?.[1] || '';
    const needs = eco === 'crates.io' ? textIn(body).map(x => x.split(' ').slice(0, 2).join(' ')) : tool === 'uv' ? [...body.matchAll(/name\s*=\s*"([^"]+)"/g)].map(m => m[1]) : tool === 'pdm' ? textIn(body).map(wants) : [...table.matchAll(/^["']?([A-Za-z0-9][\w.-]*)["']?\s*=/gm)].map(m => m[1]);
    const src = eco === 'crates.io' ? at('source') : /source\s*=\s*\{\s*registry\s*=\s*"([^"]+)"/.exec(b)?.[1] || /^\[package\.source\][\s\S]*?^url\s*=\s*"([^"]+)"/m.exec(b)?.[1] || '', mine = eco === 'crates.io' ? !src : LOCAL.test(b);
    if (mine) { const tail = /^\[package\.(?:dev-dependencies|optional-dependencies)\]\s*$([\s\S]*?)(?=^\[(?!\[?package\.metadata)|(?![\s\S]))/m.exec(b)?.[1] || ''; later.push([needs, false], [[...tail.matchAll(/name\s*=\s*"([^"]+)"/g)].map(m => m[1]), true]); continue; } if (/^git\+/.test(src)) continue;
    const key = `${id(name)} ${version}`; s.add(key, name, version, { needs, host: from(eco, src) }); names.set(id(name), [...(names.get(id(name)) || []), key]);
  }
  const find = n => { const [a, v] = n.split(' '), l = names.get(id(a)) || []; return v ? l.find(k => k === `${id(a)} ${v}`) : l[0]; }; for (const x of s.list.values()) x.needs = x.needs.map(find).filter(Boolean); for (const [l, dev] of later) for (const n of l) s.own(find(n), dev);
  if (manifest) { const p = pyproject(manifest); for (const n of p.main) s.own(find(n)); for (const n of p.dev) s.own(find(n), true); } return s;
}
function pipfile(j) { const s = sheet('PyPI', 'pipenv'), url = j._meta?.sources?.[0]?.url || ''; s.graph = false; s.flagged = true; for (const [k, dev] of [['default', false], ['develop', true]]) for (const [n, x] of Object.entries(j[k] || {})) if (!s.list.has(plain('PyPI', n))) s.add(plain('PyPI', n), n, (x.version || '').replace(/^==/, ''), { dev, host: from('PyPI', url) }); return s; }
/** Only exact versions can be looked up. The comments that pip-compile and uv write say what brought a package in. */
function requirements(text, path) {
  const s = sheet('PyPI', 'pip'), dev = /dev|test|lint|docs?\b/i.test(base(path)), up = []; let last = null, told = false; s.graph = /^\s*# via\b/m.test(text);
  const private_ = [...text.matchAll(/^\s*(?:-i|--(?:extra-)?index-url)[ =]+(\S+)/gm)].map(m => from('PyPI', m[1])).find(Boolean) || '';
  for (const raw of text.replace(/\\\n/g, ' ').split('\n')) {
    const c = /^\s*#\s*(?:via\s*)?(.*)$/.exec(raw); if (c) { if (/^\s*#\s*via\b/.test(raw)) told = true; if (last && told && c[1].trim()) for (const w of c[1].split(/,\s*/)) up.push([last, w.trim()]); continue; }
    told = false; const t = raw.replace(/\s#.*$/, '').trim(); last = null; if (!t || t[0] === '-') continue; const m = /^([A-Za-z0-9][\w.-]*)\s*(?:\[[^\]]*\])?\s*(?:===?\s*([^\s;,]+))?/.exec(t); if (!m) continue; if (!m[2] || /\*/.test(m[2]) || /^\S+\s*@/.test(t)) { s.loose++; continue; }
    last = plain('PyPI', m[1]); s.add(last, m[1], m[2], { dev, host: private_ }); if (!s.graph) s.own(last, dev); const w = /#\s*via\s+(.+)$/.exec(raw); if (w) for (const x of w[1].split(/,\s*/)) up.push([last, x.trim()]);
  }
  for (const [k, w] of up) { if (/^-r |\.(in|toml|cfg|py)\b/.test(w)) s.own(k, dev); else s.list.get(plain('PyPI', wants(w)))?.needs.push(k); } return s;
}
function gomod(text) { const s = sheet('Go', 'go'); s.graph = false; const away = new Set([...text.matchAll(/^\s*(?:replace\s+)?(\S+)(?:\s+v\S+)?\s*=>/gm)].map(m => m[1])); for (const m of text.matchAll(/^\s*(?:require\s+)?([\w.-]+\.[\w-]+(?:\/\S+)?)\s+v(\d\S*)([ \t]*\/\/ indirect)?/gm)) if (!away.has(m[1])) { s.add(m[1], m[1], m[2].replace(/\+incompatible$/, '')); if (!m[3]) s.own(m[1]); } return s; }
function gemfile(text) {
  const s = sheet('RubyGems', 'bundler'); let host = '', part = '', last = null;
  for (const l of text.split('\n')) { if (/^\S/.test(l)) { part = l.trim(); host = ''; continue; } const r = /^  remote: (\S+)/.exec(l); if (r) { host = from('RubyGems', r[1]); continue; } if (part === 'GEM') { const a = /^    (\S+) \(([^)]+)\)/.exec(l), b = /^      (\S+)/.exec(l); if (a) { last = a[1]; if (!s.list.has(last)) s.add(last, last, a[2].split('-')[0], { host }); } else if (b && last) s.list.get(last)?.needs.push(b[1]); } else if (part === 'DEPENDENCIES') { const a = /^  ([^\s!]+)/.exec(l); if (a) s.own(a[1]); } } return s;
}
function composer(j, manifest) { const s = sheet('Packagist', 'composer'); s.flagged = true; for (const [l, dev] of [[j.packages, false], [j['packages-dev'], true]]) for (const p of l || []) s.add(p.name, p.name, String(p.version).replace(/^v/, ''), { dev, needs: Object.keys(p.require || {}), host: p['notification-url'] && !/packagist\.org/.test(p['notification-url']) ? from('PyPI', p['notification-url']) : '' }); for (const n of Object.keys(manifest?.require || {})) if (s.list.has(n)) s.own(n); for (const n of Object.keys(manifest?.['require-dev'] || {})) if (s.list.has(n)) s.own(n, true); return s; }
function nuget(j) { const s = sheet('NuGet', 'dotnet'); for (const f of Object.values(j.dependencies || {})) for (const [n, x] of Object.entries(f)) { const k = n.toLowerCase(); if (x.type === 'Project') { continue; } if (!s.list.has(k)) s.add(k, n, x.resolved, { needs: Object.keys(x.dependencies || {}).map(y => y.toLowerCase()) }); if (x.type === 'Direct') s.own(k); } return s; }
function maven(text) {
  const s = sheet('Maven', 'maven'), t = text.replace(/<!--[\s\S]*?-->/g, ''), in_ = (b, k) => new RegExp(`<${k}>\\s*([^<]*?)\\s*</${k}>`).exec(b)?.[1] || '', props = Object.fromEntries([...(/<properties>([\s\S]*?)<\/properties>/.exec(t)?.[1] || '').matchAll(/<([\w.-]+)>\s*([^<]*?)\s*<\/\1>/g)].map(m => [m[1], m[2]])), real = v => v.replace(/\$\{([^}]+)\}/g, (a, k) => props[k] ?? (k === 'project.version' ? in_(t.replace(/<parent>[\s\S]*?<\/parent>/, ''), 'version') : a)), seen = new Map(); s.graph = false;
  for (const [, b] of t.replace(/<exclusions>[\s\S]*?<\/exclusions>/g, '').matchAll(/<dependency>([\s\S]*?)<\/dependency>/g)) { const n = `${real(in_(b, 'groupId'))}:${in_(b, 'artifactId')}`, v = real(in_(b, 'version')); if (in_(b, 'scope') === 'import') continue; const old = seen.get(n) || {}; seen.set(n, { v: v || old.v, dev: in_(b, 'scope') === 'test' }); }
  for (const [n, x] of seen) { if (!/^\d/.test(x.v || '')) { s.loose++; continue; } s.add(n, n, x.v); s.own(n, x.dev); } return s;
}
function gradle(text) { const s = sheet('Maven', 'gradle'); s.graph = false; s.flagged = true; for (const m of text.matchAll(/^([\w.-]+:[\w.-]+):([^=\s]+)=(.*)$/gm)) s.add(m[1], m[1], m[2], { dev: m[3].split(',').every(c => /test/i.test(c)) }); return s; }
function pubspec(text) { const s = sheet('Pub', 'pub'); s.graph = false; for (const b of text.split(/\n(?=  \S)/)) { const n = /^  (\w+):/.exec(b)?.[1], at = k => bare(new RegExp(`^    ${k}: (.+)$`, 'm').exec(b)?.[1].trim() || ''); if (!n || at('source') !== 'hosted') continue; const u = bare(/^\s+url: (.+)$/m.exec(b)?.[1].trim() || ''); s.add(n, n, at('version'), { host: u && !/pub\.(dev|dartlang\.org)/.test(u) ? from('PyPI', u) : '' }); if (/^direct/.test(at('dependency'))) s.own(n, /dev/.test(at('dependency'))); } return s; }

function readOne(path, text, at) {
  const f = base(path), side = at(BESIDE[f] || '');
  if (f === 'package-lock.json' || f === 'npm-shrinkwrap.json') return npm(JSON.parse(text), json(side)); if (f === 'yarn.lock') return yarn(text, at.all('package.json').map(t => json(t))); if (f === 'pnpm-lock.yaml') return pnpm(text); if (f === 'bun.lock') return bun(text); if (f === 'Cargo.lock') return toml(text, 'crates.io', 'cargo');
  if (f === 'poetry.lock' || f === 'uv.lock' || f === 'pdm.lock') return toml(text, 'PyPI', f.split('.')[0], side); if (f === 'Pipfile.lock') return pipfile(JSON.parse(text)); if (f.endsWith('.txt')) return requirements(text, path); if (f === 'go.mod') return gomod(text); if (f === 'Gemfile.lock') return gemfile(text); if (f === 'composer.lock') return composer(JSON.parse(text), json(side));
  if (f === 'packages.lock.json') return nuget(JSON.parse(text)); if (f === 'pom.xml') return maven(text); if (f === 'gradle.lockfile') return gradle(text); return pubspec(text);
}
/** Walks from what the project asks for to everything that comes with it. Each package learns the shortest way to it, and whether only development needs it. */
function trace(s) {
  const way = new Map(), run = new Set(), walk = (starts, seen) => { let at = starts.filter(k => s.list.has(k)); for (const k of at) if (!seen.has(k)) seen.set(k, null); while (at.length) { const next = []; for (const k of at) for (const n of s.list.get(k).needs) if (s.list.has(n) && !seen.has(n)) { seen.set(n, k); next.push(n); } at = next; } };
  walk([...s.direct.keys()], way); const main = new Map(); walk([...s.direct].filter(([, dev]) => !dev).map(([k]) => k), main); for (const k of main.keys()) run.add(k);
  return [...s.list].map(([k, x]) => { const via = []; for (let p = way.get(k); p; p = way.get(p)) via.unshift(s.list.get(p).name); return { eco: x.eco, name: x.name, version: x.version, host: x.host || '', tool: s.tool, direct: s.direct.has(k), via, dev: s.flagged || !s.direct.size ? !!x.dev : way.has(k) ? !run.has(k) : !!x.dev }; });
}
const FAMILY = [[/(^|\/)package\.json$/, /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lock)$/], [/(^|\/)pyproject\.toml$/, /(^|\/)(poetry\.lock|uv\.lock|pdm\.lock|Pipfile\.lock|requirements[^/]*\.txt)$/], [/(^|\/)Cargo\.toml$/, /(^|\/)Cargo\.lock$/], [/(^|\/)composer\.json$/, /(^|\/)composer\.lock$/], [/(^|\/)Gemfile$/, /(^|\/)Gemfile\.lock$/], [/(^|\/)build\.gradle(\.kts)?$/, /(^|\/)gradle\.lockfile$/], [/\.(cs|fs)proj$/, /(^|\/)packages\.lock\.json$/], [/(^|\/)pubspec\.yaml$/, /(^|\/)pubspec\.lock$/]];
/** Files that ask for packages while no lock file next to them, or above them, says which versions. */
export const unlocked = paths => paths.filter(p => FAMILY.some(([want, lock]) => want.test(p) && !paths.some(q => { const d = dirOf(q); return lock.test(q) && (d === '' || dirOf(p) === d || dirOf(p).startsWith(d + '/')); })));
/** files: [{ path, text }], the lock files and the files next to them. Returns every package once: { eco, name, version, tool, direct, via, dev, host, files }. */
export function packagesOf(files) {
  const all = new Map(), read = [], locks = files.filter(f => LOCKS.test(f.path)), py = new Set(locks.filter(f => /(poetry|uv|pdm|Pipfile)\.lock$/.test(f.path)).map(f => dirOf(f.path)));
  for (const { path, text } of locks) {
    if (/\.txt$/.test(path) && py.has(dirOf(path))) continue; const d = dirOf(path), at = n => (n && files.find(f => f.path === join(d, n))?.text) || ''; at.all = n => files.filter(f => base(f.path) === n && (!d || f.path.startsWith(d + '/'))).map(f => f.text);
    let s; try { s = readOne(path, text, at); } catch { read.push({ path, count: 0, failed: true }); continue; } const l = trace(s); read.push({ path, eco: s.eco, tool: s.tool, count: l.length, loose: s.loose, known: s.direct.size > 0 });
    for (const x of l) { const k = `${x.eco} ${plain(x.eco, x.name)} ${x.version}`, o = all.get(k); if (!o) all.set(k, { ...x, files: [path] }); else { if (!o.files.includes(path)) o.files.push(path); o.dev &&= x.dev; if (x.direct && !o.direct) Object.assign(o, { direct: true, via: [], tool: x.tool }); else if (!o.direct && x.via.length && (!o.via.length || x.via.length < o.via.length)) o.via = x.via; } }
  }
  return { files: read, list: [...all.values()] };
}
/** Which files of a project have to be read for that, nearest to the top first. */
export function lockPaths(paths, { most = 12, aside = () => false } = {}) {
  const deep = p => p.split('/').length, ok = paths.filter(p => !/(^|\/)(node_modules|vendor|\.git|\.venv|venv)\//.test(p) && !aside(p)), l = ok.filter(p => LOCKS.test(p)).sort((a, b) => deep(a) - deep(b) || a.localeCompare(b)), locks = l.slice(0, most);
  const next = new Set(locks.map(p => BESIDE[base(p)] && join(dirOf(p), BESIDE[base(p)])).filter(Boolean)); if (locks.some(p => base(p) === 'yarn.lock')) for (const p of ok.filter(x => base(x) === 'package.json').sort((a, b) => deep(a) - deep(b)).slice(0, 30)) next.add(p); return { locks, beside: ok.filter(p => next.has(p)), left: l.length - locks.length, unlocked: unlocked(ok) };
}
