// What is already on the computer. The page cannot look, so it writes a command that only asks each tool for its version, and reads what the person pastes back. No DOM, and nothing in here runs a command.
import { TOOLS, checkOf } from './registry.js'; import { familyOf, install, isLinux } from './linux.js'; import { whole } from './whole.js';
const byId = new Map(TOOLS.map(t => [t.id, t]));

// "t" asks one tool. On Windows it also looks into the folders where some installers leave a program without putting it into the Path, and says so. Only the number is kept of what a tool says, because some also print settings and addresses. A tool that fails can name the version of another one, so lines with an error do not count.
const OUT = ' outside the Path';
const ASK_WIN = String.raw`function t($n, $c, $a, $f) { $x = Get-Command $c -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1; $p = if ($x -and ($n -eq 'winget' -or $x.Source -notlike '*\WindowsApps\*')) { $x.Source }; $w = ''; if (-not $p -and $f) { $p = (Get-Item ($f | ForEach-Object { "$_\$c.exe"; "$_\$c.bat" }) -ErrorAction SilentlyContinue | Sort-Object { $_.FullName.Length }, FullName | Select-Object -Last 1).FullName; $w = '${OUT}' }; if ($p) { $o = (& $p $a 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -notmatch '^Picked up|could not|error' }) -join ' '; "$($n): " + [regex]::Match($o, '\d+\.\d+(\.\d+)*').Value + $w } }`;
// On a Mac without the developer tools, git, cc and python3 are stand-ins in /usr/bin that open an installer window, and java is one without Java. Those are asked only when the real thing is there.
const STAND_IN = 'case "$(command -v "$1")" in /usr/bin/git|/usr/bin/cc|/usr/bin/python3) xcode-select -p >/dev/null 2>&1 || return 0;; /usr/bin/java) [ -x "${JAVA_HOME:-}/bin/java" ] || /usr/libexec/java_home >/dev/null 2>&1 || return 0;; esac; ';
// macOS keeps an old Python and an old Ruby for itself. They answer, but nobody should build on them, so the line says where they come from.
const OWN = ' from macOS', WHOSE = `w=''; case "$(command -v "$1")" in /usr/bin/python3|/usr/bin/ruby) w='${OWN}';; esac; `;
const askSh = mac => `t() { n=$1; shift; command -v "$1" >/dev/null 2>&1 || return 0; ${mac ? STAND_IN + WHOSE : ''}echo "$n: $("$@" 2>&1 </dev/null | grep -viE '^picked up|could not|error' | grep -oE '[0-9]+[.][0-9]+([.][0-9]+)*' | head -n 1)${mac ? '$w' : ''}"; }`;
/** One command for the terminal. It prints "tool: version" for each tool it finds and changes nothing. */
export function probe(os, ids = TOOLS.map(t => t.id)) {
  const list = ids.map(id => byId.get(id)).map(t => [t.id, checkOf(t, os)]).filter(x => x[1]);
  if (os === 'win') return `& { 'devenv: Windows'; ${[ASK_WIN, "t winget winget @('--version')", ...list.map(([id, c]) => { const [bin, ...a] = c.split(' '); const f = byId.get(id).folder, t = `t ${id} ${bin} @(${a.map(x => `'${x}'`).join(', ')})${f ? ` @(${f.map(x => `"${x}"`).join(', ')})` : ''}`; return whole(id, os) ? `if ${whole(id, os)} { ${t} }` : t; })].join('; ')} }`;
  return `( echo "devenv: $(uname -sm)${isLinux(os) ? ` $(grep -E '^ID(_LIKE)?=' /etc/os-release 2>/dev/null | tr '\\n' ' ')` : ''}"; ${[askSh(os === 'mac'), ...(os === 'mac' ? ['t brew brew --version'] : []), ...list.map(([id, c]) => (whole(id, os) ? `if ${whole(id, os)}; then t ${id} ${c}; fi` : `t ${id} ${c}`))].join('; ')} )`;
}

/** The first version number in a line. Java 8 still calls itself 1.8. */
export function versionOf(line) { const v = String(line).match(/\d+(?:\.\d+)+/)?.[0] || String(line).match(/\d+/)?.[0] || ''; return v.replace(/^1\.8\b/, '8'); }
/** The answer of the command, or null when it is something else. Tools that are not in it are not on the computer. */
export function readProbe(text) {
  const have = new Map(); let system = null;
  for (const raw of String(text).split(/\r?\n/)) { const m = raw.trim().match(/^([a-z]+): ?(.*)$/); if (!m) continue; if (m[1] === 'devenv') { system = /windows/i.test(m[2]) ? 'win' : /darwin/i.test(m[2]) ? 'mac' : familyOf(m[2]); continue; } if (!byId.has(m[1]) && m[1] !== 'brew' && m[1] !== 'winget') continue; const v = versionOf(m[2]); if (v) have.set(m[1], { version: v, line: m[2].slice(0, 160), ...(system === 'win' && m[2].endsWith(OUT) && { out: true }), ...(system === 'mac' && m[2].endsWith(OWN) && { own: true }) }); }
  return system ? { os: system, have } : null;
}

const nums = v => String(v).replace(/^v/i, '').split('.').map(x => (/^\d+$/.test(x) ? +x : NaN)).filter((x, i, a) => !a.slice(0, i + 1).some(Number.isNaN));
export function cmp(a, b) { const x = nums(a), y = nums(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0) ? -1 : 1; return 0; }
const starts = (v, p) => { const a = nums(v), b = nums(p); return b.every((x, i) => a[i] === x); }, up = (p, i) => { const n = nums(p).slice(0, i + 1); while (n.length <= i) n.push(0); n[i]++; return n.join('.'); };
/** One "||" part of a range as [test, lowest version] pairs. */
function rules(part) {
  const h = part.match(/^\s*v?([\d.]+)\s+-\s+v?([\d.]+)\s*$/); if (h) return [[v => cmp(v, h[1]) >= 0, h[1]], [v => cmp(v, h[2]) <= 0 || starts(v, h[2]), null]];
  return [...part.matchAll(/(>=|<=|===?|!=|~=|~>|[~^<>=])?\s*v?(\d+(?:\.(?:\d+|[x*]))*)/gi)].map(([, op = '', raw]) => {
    const p = nums(raw).join('.'), n = nums(raw).length;
    if (op === '>=') return [v => cmp(v, p) >= 0, p]; if (op === '>') return [v => cmp(v, p) > 0 && !(n < 3 && starts(v, p)), up(p, n - 1)]; if (op === '<') return [v => cmp(v, p) < 0, null]; if (op === '<=') return [v => cmp(v, p) <= 0 || starts(v, p), null]; if (op === '!=') return [v => !starts(v, p), null];
    if (op === '^') return [v => cmp(v, p) >= 0 && cmp(v, up(p, nums(p)[0] ? 0 : Math.min(1, n - 1))) < 0, p]; if (op === '~') return [v => cmp(v, p) >= 0 && cmp(v, up(p, Math.min(1, n - 1))) < 0, p]; if (op === '~=' || op === '~>') return [v => cmp(v, p) >= 0 && cmp(v, up(p, Math.max(0, n - 2))) < 0, p];
    return [v => starts(v, p), p];
  });
}
/** Does a version satisfy ">=18", "^20.1 || 22.x", ">=3.10,<4", "~=3.11" or "20"? A range that cannot be read asks for nothing. */
export function fits(version, range) { const parts = String(range || '').split('||').map(rules).filter(r => r.length); return !parts.length || parts.some(r => r.every(([ok]) => ok(version))); }
/** The lowest version that a range allows, as far as it says one. */
export const lowest = range => String(range || '').split('||').flatMap(p => rules(p).map(r => r[1]).filter(Boolean).sort(cmp).slice(-1)).sort(cmp)[0] || '';

/** "ok", "out" when it fits and the terminal does not find it because its folder is not in the Path of Windows, "old" when it is below what the project asks, "other" when it is another line than the one asked for, "missing" when macOS keeps it for itself or it is not there. */
export function state(id, have, want) { const h = have.get(id); if (!h || h.own) return 'missing'; if (!want || fits(h.version, want)) return h.out ? 'out' : 'ok'; const low = lowest(want); return low && cmp(h.version, low) < 0 ? 'old' : 'other'; }

/** The install command of a tool as the command that brings it up to date. brew, winget, apt-get and npm do that when asked to install again, also when the old copy came from elsewhere. */
export const upgrade = c => c.replace(/^(sudo )?npm install -g (.+)$/, '$1npm install -g $2@latest').replace(/^sudo snap install (\S+).*$/, 'sudo snap refresh $1').replace(/^sudo dnf install -y /, 'sudo dnf upgrade -y ').replace(/^sudo pacman -S --needed /, 'sudo pacman -Syu ').replace(/^pipx install /, 'pipx upgrade ').replace(/^pip install (?!--upgrade)/, 'pip install --upgrade ');
/** Does a range end somewhere, so that the newest version may be past it? */
export const bounded = range => !fits('9999.0.0', range);
/** The newest line of Python under the end of a range, 3.14 for “>=3.10,<3.15”, or its lowest one when it has no such end. */
const line = want => { const top = Math.max(...[...String(want).matchAll(/<\s*3\.(\d+)/g)].map(m => +m[1] - 1)), v = `3.${top}`; return top > 0 && fits(`${v}.0`, want) ? v : lowest(want); };
/** Every April brings a new line of Node.js, which carries the number of the year since 26. Before that only the even ones got long support. */
export const newestNode = (d = new Date()) => d.getFullYear() - 2000 - (d.getMonth() < 4 ? 1 : 0);
/** The newest line of Node.js that a range allows, one with long support where there is one. */
export const major = want => { const l = Array.from({ length: newestNode() - 5 }, (_, i) => newestNode() - i).filter(v => fits(`${v}.999.999`, want)); return String(l.find(v => v % 2 === 0 || v > 26) ?? l[0] ?? lowest(want).split('.')[0]); };
/** Homebrew keeps the lines of Node.js that still get fixes, and calls the newest one by its number too. An older one comes with “n”, which puts it where Homebrew's programs are, so npm needs no administrator either. */
export const NODE_MAC = v => (+v > 20 && (v % 2 === 0 || v > 26) ? [`brew install node@${v}`, `brew link --overwrite --force node@${v}`] : ['brew install n', `N_PREFIX="$(brew --prefix)" n ${v}`]);
/** One exact line of Node or Python next to the one that is there. lines.js has the packages of other tools. */
export function beside(id, want, os) {
  const v = nums(id === 'python' ? line(want) : id === 'node' && bounded(want) ? major(want) : lowest(want)); if (!v.length) return null;
  if (id === 'node') return os === 'mac' ? ['if brew list node >/dev/null 2>&1; then brew unlink node; fi', ...NODE_MAC(String(v[0]))] : os === 'win' ? ['winget install --source winget --exact --id Schniz.fnm', `fnm install ${v[0]}`, `fnm exec --using=${v[0]} node --version`] : ['sudo npm install -g n', `sudo n ${v[0]}`];
  if (id === 'python') return [...(os === 'mac' ? ['brew install uv'] : os === 'win' ? ['winget install --source winget --exact --id astral-sh.uv'] : os === 'linux' ? ['sudo apt-get install -y pipx', 'pipx install uv'] : [install[os]('uv')]), `uv python install ${v.slice(0, 2).join('.')}`]; return null;
}

/** The names of our tools at endoflife.date. Rust is missing because the page asks rustup or cargo for a version, not the compiler. */
export const SLUGS = { node: 'nodejs', python: 'python', java: 'eclipse-temurin', go: 'go', php: 'php', ruby: 'ruby', dotnet: 'dotnet', postgres: 'postgresql', mysql: 'mysql', mongodb: 'mongodb', redis: 'redis', nginx: 'nginx', kubectl: 'kubernetes', terraform: 'terraform', docker: 'docker-engine', gradle: 'gradle', maven: 'apache-maven', composer: 'composer', kotlin: 'kotlin', deno: 'deno', bun: 'bun', elixir: 'elixir', perl: 'perl', tomcat: 'tomcat' };
/** An answer of its API as [line, end of fixes, newest version], newest line first. The end is a date, true when it is over without a date, or null when none is set. */
export const releases = j => (Array.isArray(j?.result?.releases) ? j.result.releases : []).filter(r => /^[\d.]+$/.test(r.name)).map(r => [r.name, /^\d{4}-\d\d-\d\d$/.test(r.eolFrom) ? r.eolFrom : r.isEol === true ? true : null, /^\d[\w.+-]*$/.test(r.latest?.name) ? r.latest.name : '']);
/** What endoflife.date says about the line that a version belongs to: { ends, over, latest, behind }. "lines" is [[line, end of fixes, newest], …], newest first. */
export function support(version, lines, today = new Date().toISOString().slice(0, 10)) {
  const l = (lines || []).filter(x => starts(version, x[0])).sort((a, b) => nums(b[0]).length - nums(a[0]).length)[0]; if (!l) return null;
  const ends = typeof l[1] === 'string' ? l[1] : null; return { line: l[0], ends, over: l[1] === true || Boolean(ends && ends <= today), latest: l[2] || '', behind: Boolean(l[2] && cmp(version, l[2]) < 0) };
}
