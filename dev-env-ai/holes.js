// Which packages have known security holes, by the open list of OSV.dev. It gets the names and versions of the packages and nothing else. No DOM here.
import { plain } from './locks.js';
export const API = 'https://api.osv.dev/v1', RANK = ['malicious', 'critical', 'high', 'moderate', 'low', 'unrated'];
const LETTERS = { dev: -5, a: -4, alpha: -4, b: -3, beta: -3, m: -3, milestone: -3, c: -2, rc: -2, cr: -2, pre: -2, preview: -2, snapshot: -1, final: 0, ga: 0, release: 0, post: 1, sp: 1, patch: 1, pl: 1 }, bits = v => (String(v).toLowerCase().replace(/^v|\+.*$/g, '').match(/\d+|[a-z]+/g) || []).map(x => (/\d/.test(x) ? Number(x) : x));
/** Puts two versions in order. 1.0rc1 comes before 1.0 and 1.0.post1 after it, in every package system the page reads. */
export function order(a, b) {
  const x = bits(a), y = bits(b), w = t => (typeof t === 'string' ? LETTERS[t] ?? -2 : t > 0 ? 9 : 0);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i], q = y[i]; if (typeof (p ?? 0) === 'number' && typeof (q ?? 0) === 'number') { if ((p ?? 0) !== (q ?? 0)) return (p ?? 0) < (q ?? 0) ? -1 : 1; continue; } if (w(p) !== w(q)) return w(p) < w(q) ? -1 : 1; if (typeof p === typeof q && p !== q) return p < q ? -1 : 1; } return 0;
}
/** The first version without this hole, for somebody who has `version`. "" when there is none yet. */
export function fixed(v, eco, name, version) {
  for (const a of v.affected || []) { if (a.package?.ecosystem !== eco || plain(eco, a.package.name) !== plain(eco, name)) continue; for (const r of a.ranges || []) { if (r.type === 'GIT') continue; let open = false; for (const e of [...(r.events || [])].map(e => [e.introduced ?? e.fixed ?? e.last_affected ?? '', e]).filter(([, e]) => !e.limit).sort((p, q) => order(p[0], q[0]) || ('fixed' in p[1] ? -1 : 1))) { const [at, x] = e; if ('introduced' in x) open = at === '0' || order(at, version) <= 0; else if ('fixed' in x && open) { if (order(version, at) < 0) return at; open = false; } else if ('last_affected' in x && open && order(version, at) > 0) open = false; } } } return '';
}
/** The base score of a CVSS 3 vector, by the formula of the standard. */
export function score(vector) {
  if (!/^CVSS:3\.[01]\//.test(vector || '')) return null; const m = Object.fromEntries(vector.split('/').slice(1).map(x => x.split(':'))), wide = m.S === 'C', w = { AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 }, AC: { L: 0.77, H: 0.44 }, PR: wide ? { N: 0.85, L: 0.68, H: 0.5 } : { N: 0.85, L: 0.62, H: 0.27 }, UI: { N: 0.85, R: 0.62 }, C: { H: 0.56, L: 0.22, N: 0 } }, c = x => w.C[x];
  const iss = 1 - (1 - c(m.C)) * (1 - c(m.I)) * (1 - c(m.A)), hit = wide ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss, ease = 8.22 * w.AV[m.AV] * w.AC[m.AC] * w.PR[m.PR] * w.UI[m.UI]; if (!Number.isFinite(hit * ease)) return null; if (hit <= 0) return 0;
  const n = Math.round(Math.min((wide ? 1.08 : 1) * (hit + ease), 10) * 1e5); return n % 1e4 === 0 ? n / 1e5 : (Math.floor(n / 1e4) + 1) / 10;
}
export const levelOf = n => (n >= 9 ? 'critical' : n >= 7 ? 'high' : n >= 4 ? 'moderate' : n > 0 ? 'low' : 'unrated');
function rate(v) { if (/^MAL-/.test(v.id)) return 'malicious'; const said = String(v.database_specific?.severity || '').toLowerCase(); if (said === 'medium') return 'moderate'; if (RANK.includes(said)) return said; const l = [...(v.severity || []), ...(v.affected || []).flatMap(a => a.severity || [])].map(s => score(s.score)).filter(n => n != null); return l.length ? levelOf(Math.max(...l)) : 'unrated'; }

/** One hole is often on several lists under several numbers. Those become one. */
export function same(list) {
  const groups = []; for (const v of list) { const ids = new Set([v.id, ...(v.aliases || [])]), hit = groups.filter(g => [...ids].some(i => g.ids.has(i))); const g = { ids, all: [v] }; for (const o of hit) { for (const i of o.ids) g.ids.add(i); g.all.push(...o.all); groups.splice(groups.indexOf(o), 1); } groups.push(g); } return groups;
}
const major = v => parseInt(v, 10);
/** A version that may break what uses it: another first number, or another second one while the first is 0. */
export const leap = (from, to) => !!to && (major(from) !== major(to) || (major(to) === 0 && from.split('.')[1] !== to.split('.')[1]));
/** The furthest one can go without a big step, and how many holes that closes. null when the version that closes all of them is no big step. */
function near(version, holes, fixes) { if (!leap(version, fixes.at(-1))) return null; const to = fixes.filter(f => !leap(version, f)).at(-1); return to ? { to, closes: holes.filter(x => x.fix && order(x.fix, to) <= 0).length } : null; }
/** What the page says about one package: its holes, the worst first, and the version that closes all of them. */
export function judge(p, found) {
  const holes = same(found.filter(v => v && !v.withdrawn)).map(({ ids, all }) => {
    const main = all.find(v => /^MAL-/.test(v.id)) || all.find(v => /^GHSA-/.test(v.id)) || all[0], level = RANK[Math.min(...all.map(v => RANK.indexOf(rate(v))))], fixes = all.map(v => fixed(v, p.eco, p.name, p.version)).filter(Boolean).sort(order);
    const text = (all.find(v => v.id === main.id)?.summary || all.find(v => v.summary)?.summary || (main.details || '').replace(/[#*`]/g, '').trim().split(/\n|(?<=\.)\s/)[0] || '').trim();
    return { id: main.id, cve: [...ids].filter(i => /^CVE-/.test(i)).sort()[0] || '', level, text: text.length > 220 ? `${text.slice(0, 217)}…` : text, fix: fixes.at(-1) || '', since: main.published?.slice(0, 10) || '' };
  }).sort((a, b) => RANK.indexOf(a.level) - RANK.indexOf(b.level) || (a.since < b.since ? 1 : -1));
  const bad = holes.some(x => x.level === 'malicious' && !x.fix), fixes = holes.map(x => x.fix).filter(Boolean).sort(order); return { ...p, holes, worst: holes[0]?.level, to: bad ? '' : fixes.at(-1) || '', near: bad ? null : near(p.version, holes, fixes), open: holes.filter(x => !x.fix).length };
}
async function reach(get, url, body) { let r; try { r = await get(url, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw Error('OSV.dev did not answer. Check your connection and try again.'); } if (!r.ok) throw Error(`OSV.dev answered with an error (${r.status}). Try again later.`); return r.json(); }
/** The numbers of the holes of each package, in the order of the list. */
async function numbers(list, get, step = () => {}) {
  const out = list.map(() => []), ask = i => ({ package: { ecosystem: list[i].eco, name: list[i].name }, version: list[i].version }); let todo = list.map((_, i) => ({ i })), done = 0;
  while (todo.length) { const part = todo.splice(0, 1000), j = await reach(get, `${API}/querybatch`, { queries: part.map(x => ({ ...ask(x.i), ...(x.page && { page_token: x.page }) })) }); if (!Array.isArray(j.results) || j.results.length !== part.length) throw Error('OSV.dev gave an answer this page cannot read. Try again later.'); j.results.forEach((r, n) => { for (const v of r?.vulns || []) out[part[n].i].push(v.id); if (r?.next_page_token) todo.push({ i: part[n].i, page: r.next_page_token }); }); done += part.length; step(Math.min(done, list.length)); } return out;
}
/** Looks every package up. Returns { asked, hit: [package with holes, the worst first] }. Each version that should be safe is looked up too, because it can have holes of its own. */
export async function lookUp(list, { get = (...a) => fetch(...a), step = () => {} } = {}) {
  const ids = await numbers(list, get, n => step('packages', n, list.length)), need = [...new Set(ids.flat())], known = new Map(); let next = 0, done = 0; const missed = [];
  await Promise.all(Array.from({ length: 8 }, async () => { while (next < need.length) { const id = need[next++]; try { known.set(id, await reach(get, `${API}/vulns/${encodeURIComponent(id)}`)); } catch { missed.push(id); } step('holes', ++done, need.length); } }));
  if (need.length && !known.size) throw Error('OSV.dev found holes but did not say which. Try again later.'); for (const id of missed) known.set(id, { id, summary: '' });
  const hit = list.map((p, i) => (ids[i].length ? judge(p, ids[i].map(x => known.get(x))) : null)).filter(p => p?.holes.length), better = hit.filter(p => p.to); if (better.length) { const again = await numbers(better.map(p => ({ ...p, version: p.to })), get); better.forEach((p, i) => { p.after = again[i].length; }); }
  return { asked: list.length, missed: missed.length, hit: hit.sort((a, b) => RANK.indexOf(a.worst) - RANK.indexOf(b.worst) || a.dev - b.dev || b.direct - a.direct || b.holes.length - a.holes.length || a.name.localeCompare(b.name)) };
}
const q = s => (/^[\w@./:+-]+$/.test(s) ? s : JSON.stringify(s));
/** The command that brings the version without the hole. A package that something else brought in moves only as far as that one lets it. null: there is no command for it. */
export function remedy(p) {
  const n = q(p.name), to = p.to, dev = (a, b = '') => (p.dev ? ` ${a}` : b); if (!to || !/^\d[\w.+-]*$/.test(to) || !/^[A-Za-z0-9@][\w@./:~-]*$/.test(p.name) || !/^\d[\w.+-]*$/.test(p.version)) return null;   // both end up in a command, so nothing else may pass
  if (!p.direct) return { npm: `npm update ${n}`, yarn2: `yarn up ${n} --recursive`, pnpm: `pnpm update ${n} --depth Infinity`, uv: `uv lock --upgrade-package ${n}`, poetry: `poetry update ${n}`, pdm: `pdm update --update-reuse ${n}`, pipenv: `pipenv upgrade ${n}`, go: `go get ${n}@v${to}`, cargo: `cargo update -p ${q(`${p.name}@${p.version}`)}`, bundler: `bundle update ${n} --conservative`, composer: `composer update ${n} -W`, dotnet: `dotnet add package ${n} --version ${to}`, pub: `dart pub upgrade ${n}` }[p.tool] || null;
  return { npm: `npm install ${n}@${to}${dev('--save-dev')}`, yarn: `yarn add ${n}@^${to}${dev('--dev')}`, yarn2: `yarn add ${n}@^${to}${dev('--dev')}`, pnpm: `pnpm add ${n}@^${to}${dev('--save-dev')}`, bun: `bun add ${n}@^${to}${dev('--dev')}`, uv: `uv add ${q(`${p.name}>=${to}`)}${dev('--dev')}`, poetry: `poetry add ${q(`${p.name}@>=${to}`)}${dev('--group dev')}`, pdm: `pdm add ${q(`${p.name}>=${to}`)}${dev('--dev')}`, pipenv: `pipenv install ${q(`${p.name}>=${to}`)}${dev('--dev')}`, go: `go get ${n}@v${to}`, cargo: `cargo add ${q(`${p.name}@${to}`)}`, composer: `composer require ${q(`${p.name}:^${to}`)}${dev('--dev')} -W`, dotnet: `dotnet add package ${n} --version ${to}`, pub: `dart pub add ${q(`${p.name}:^${to}`)}` }[p.tool] || null;
}
/** The same commands with as few lines as possible: tools that take several names get them at once. */
export function together(commands) { const m = new Map(); for (const c of new Set(commands)) { const x = /^(npm update|poetry update|pipenv upgrade|dart pub upgrade) (\S+)$/.exec(c); if (!x) m.set(c, c); else m.set(x[1], m.has(x[1]) ? `${m.get(x[1])} ${x[2]}` : c); } return [...m.values()]; }
/** The packages that the project asks for itself and that bring in the most of the others: [name, how many]. */
export function bringers(hit) { const m = new Map(); for (const p of hit) if (!p.direct && p.via[0]) m.set(p.via[0], (m.get(p.via[0]) || 0) + 1); return [...m].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 3); }
/** What to write where there is no command. */
export const edit = p => (!p.to ? '' : { pip: `Write ${p.name}==${p.to} in ${p.files[0]}.`, maven: `Write version ${p.to} in ${p.files[0]}.`, gradle: `Ask for ${p.to} in the build file, then write the lock file again.`, bundler: `Ask for "~> ${p.to}" in the Gemfile, then run bundle install.`, yarn: `Add "resolutions": { "${p.name}": "^${p.to}" } to package.json, then run yarn install.`, bun: `Add "overrides": { "${p.name}": "^${p.to}" } to package.json, then run bun install.` }[p.tool] || '');
