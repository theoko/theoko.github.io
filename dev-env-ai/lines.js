// One line of a tool, such as Python 3.12 or Java 17: which package brings it on each system, and how a script sees that it is there already. Pure functions, no DOM.
// scripts/check-registry.mjs looks every name up in the real package indexes, and the real installs try some of them.
import { NODE_MAC, beside, bounded, fits, major, newestNode } from './doctor.js'; import { RIDK, intoPath } from './registry.js'; import { install } from './linux.js';

const winget = id => [`winget install --source winget --exact --id ${id}`], brew = (name, link) => [`brew install ${name}`, ...(link ? [`brew link --overwrite --force ${name}`] : [])];
const n = v => ['sudo npm install -g n', `sudo n ${v}`], uv = (v, os) => beside('python', v, os);
/**
 * parts: how many numbers name a line. alone: only one line can answer at a time, so a script leaves another one that is there. have: the lines that have a package, lowest first. Without it every line can be had.
 * make(line) gives the whole way to install it. check and run: how that line is called when the plain name can be another one.
 */
export const LINES = {
  node: { parts: 1, alone: true, name: v => `Node.js ${v}`, mac: { make: NODE_MAC }, win: { have: ['18', '20', '22', '24'], make: v => winget(`OpenJS.NodeJS.${v}`) }, linux: { make: v => [install.linux('nodejs npm curl'), ...n(v)] }, fedora: { make: v => [install.fedora('nodejs npm'), ...n(v)] }, arch: { make: v => [install.arch('nodejs-lts-krypton npm'), ...n(v)] } },
  python: { parts: 2, name: v => `Python ${v}`, mac: { have: ['3.10', '3.11', '3.12', '3.13', '3.14', '3.15'], make: v => brew(`python@${v}`), run: v => `python${v}` }, win: { have: ['3.9', '3.10', '3.11', '3.12', '3.13', '3.14'], make: v => winget(`Python.Python.${v}`), run: v => `py -${v}` }, ...Object.fromEntries([['linux', 'python3 python3-venv python3-pip'], ['fedora', 'python3 python3-pip'], ['arch', 'python python-pip']].map(([os, p]) => [os, { uv: true, make: v => [install[os](p), ...uv(v, os)] }])) },
  java: { parts: 1, name: v => `Java ${v}`, mac: { have: ['8', '11', '17', '21', '25'], make: v => [`brew install --cask temurin@${v}`], here: v => `/usr/libexec/java_home -F -v ${v === '8' ? '1.8' : v} >/dev/null 2>&1` }, win: { have: ['8', '11', '17', '21', '25'], make: v => winget(`EclipseAdoptium.Temurin.${v}.JDK`) }, linux: { have: ['8', '11', '17', '21', '25'], make: v => [install.linux(`openjdk-${v}-jdk`)] }, fedora: { have: ['8', '11', '17', '21', '25'], make: v => [install.fedora('adoptium-temurin-java-repository'), 'sudo dnf config-manager setopt adoptium-temurin-java-repository.enabled=1', install.fedora(`temurin-${v}-jdk`)] }, arch: { have: ['8', '11', '17', '21', '25'], make: v => [install.arch(`jdk${v}-openjdk`)] } },
  dotnet: { parts: 1, name: v => `.NET SDK ${v}`, list: 'dotnet --list-sdks', mac: { have: ['8', '9', '10'], make: v => [`brew install --cask dotnet-sdk@${v}`] }, win: { have: ['6', '7', '8', '9', '10', '11'], make: v => winget(`Microsoft.DotNet.SDK.${v}`) }, linux: { have: ['8', '10'], make: v => [install.linux(`dotnet-sdk-${v}.0`)] }, fedora: { have: ['10'], make: v => [install.fedora(`dotnet-sdk-${v}.0`)] }, arch: { have: ['8', '10'], make: v => [install.arch(`dotnet-sdk-${v}.0`)] } },
  postgres: { parts: 1, alone: true, name: v => `PostgreSQL ${v}`, mac: { have: ['14', '15', '16', '17', '18'], make: v => [...brew(`postgresql@${v}`), `brew services start postgresql@${v}`] }, win: { have: ['14', '15', '16', '17', '18'], make: v => [...winget(`PostgreSQL.PostgreSQL.${v}`), intoPath([`$env:ProgramFiles\\PostgreSQL\\${v}\\bin`])] }, linux: { have: ['14', '15', '16', '17', '18'], make: v => [install.linux('postgresql-common'), 'sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y', install.linux(`postgresql-${v}`)] } },
  php: { parts: 2, alone: true, name: v => `PHP ${v}`, mac: { have: ['8.2', '8.3', '8.4', '8.5', '8.6'], make: v => brew(`php@${v}`, true) }, win: { have: ['8.2', '8.3', '8.4', '8.5'], make: v => winget(`PHP.PHP.${v}`) } },
  ruby: { parts: 2, alone: true, name: v => `Ruby ${v}`, mac: { have: ['3.3', '3.4', '4.0'], make: v => brew(`ruby@${v}`, true) }, win: { have: ['3.2', '3.3', '3.4'], make: v => [...winget(`RubyInstallerTeam.RubyWithDevKit.${v}`), RIDK] } },
};

const next = v => v.replace(/\d+$/, x => +x + 1), cut = (v, parts) => v.split('.').slice(0, parts).join('.');
/** The one version that a text names, “3.12” for “3.12.x” or “v3.12”, or nothing when it is a range. */
export const exact = want => /^\d+(\.\d+)*$/.exec(String(want || '').trim().replace(/^[=v\s]+/i, '').replace(/(\.[x*])+$/i, ''))?.[0] || '';
/** The line that the usual package of a tool brings, where its name says so: 3.14 for “python@3.14”. */
export function brings(t, os) { const first = { mac: t.brew, win: t.winget, linux: t.apt, fedora: t.dnf, arch: t.pac }[os]?.split(' ')[0] || '', v = /(?:@|\.|-|jdk)(\d+(?:\.\d+)?)(?:\.JDK|-jdk|-openjdk(?:-devel)?)?$/.exec(first)?.[1] || '', l = LINES[t.id]; return v && l ? cut(v, l.parts) : ''; }
/** The Python of Ubuntu 24.04, Debian 13 and Ubuntu 26.04. A range that leaves one of them out needs a Python of its own, or pip finds nothing to install there. */
const APT = ['3.12', '3.13', '3.14'];
/**
 * What a tool needs so that the line that somebody names comes: null when the usual package will do, { loose: true } when no package here is sure to bring it, or
 * { line, name, commands?, near?, uv?, run?, check?, here, alone? }. Without commands the usual package brings that line. near: the text names one version of that line, and the newest one comes. here: the condition with which a script sees that this line is there already.
 */
export function pick(t, want, os) {
  const l = LINES[t.id], one = exact(want), sys = l?.[os], own = brings(t, os), fit = v => (one ? cut(one, l.parts) === v || (one.split('.').length < l.parts && v.startsWith(one + '.')) : fits(`${v}.999.999`, want));
  const short = one && one.split('.').length < l?.parts, seen = (v, check) => ({ here: sys?.here?.(v) || (l.list ? listed(l.list, v, os) : says(check || (t.checkOn?.[os] ?? t.check), t.id === 'java' && v === '8' ? '1.8' : v, os)), ...(l.alone && { alone: true }) });
  if (!l) return one || bounded(want) ? { loose: true } : null; if (own && fit(own)) return one && !short ? { line: own, name: l.name(own), ...seen(own) } : null; if (!own && !one && (!bounded(want) || (t.id === 'python' && os === 'linux' && APT.every(fit)))) return null;
  if (!sys) return { loose: true }; if (short && !own && (sys.uv || fit(sys.have?.at(-1) || ''))) return null;
  // A range that goes on past the last of these lines is one that the newest package fits.
  if (!one && !own && fit(sys.have ? next(sys.have.at(-1)) : String(newestNode()))) return null;
  // uv brings every Python since 3.8, so it helps where a system has no package for one of them.
  const old = t.id === 'python' && one && +one.split('.')[1] < 8, far = t.id === 'python' && sys.have && one && !old && !sys.have.some(fit); if (old) return { loose: true, old: true }; if (far) return { line: cut(one, 2), name: l.name(cut(one, 2)), commands: uv(one, os), uv: true, here: uvHas(cut(one, 2), os) };
  const v = sys.have ? sys.have.filter(fit).at(-1) : sys.uv ? beside('python', want, os)?.at(-1).split(' ').at(-1) : one ? cut(one, l.parts) : major(want); if (!v) return { loose: true };
  const run = sys.run?.(v), check = run && `${run} --version`; return { line: v, name: l.name(v), commands: sys.make(v), ...(one.split('.').length > l.parts && { near: one }), ...(sys.uv && { uv: true }), ...(run && { run, check }), ...(sys.uv ? { here: uvHas(v, os) } : seen(v, check)) };
}
const uvHas = (v, os) => (os === 'win' ? `(cmd /c 'uv python find ${v} 2>&1' | Select-Object -First 1) -like '*python*.exe'` : `command -v uv >/dev/null 2>&1 && uv python find ${v} >/dev/null 2>&1`);
const dots = v => v.replace(/\./g, '\\.');
/** Does the first line that a program prints name this line of it? Neither a date nor a part of a longer number counts, and neither does the message that there is no such program: it can hold the number too, as in “line 22: node: command not found”. Only Java writes its version where others write their errors. Without double quotes for PowerShell, because VS Code puts its own around it. */
const says = (check, v, os, java = check.startsWith('java ')) => (os === 'win' ? `(cmd /c '${check} ${java ? '2>&1' : '2>nul'}' | Select-Object -First 1) -match '(^|[^0-9.-])${dots(v)}([^0-9]|$)'` : `${java ? 'command -v java >/dev/null 2>&1 && ' : ''}grep -qE '(^|[^0-9.-])${dots(v)}([^0-9]|$)' <<< "$(${check} ${java ? '2>&1' : '2>/dev/null'} | head -n 1)"`);
const listed = (list, v, os) => (os === 'win' ? `@(cmd /c '${list} 2>&1') -match '^${dots(v)}\\.'` : `grep -q '^${dots(v)}\\.' <<< "$(${list} 2>/dev/null)"`);
/** Every line that this page can install, as { id, os, line, commands }. */
export const everyLine = () => Object.entries(LINES).flatMap(([id, l]) => ['mac', 'win', 'linux', 'fedora', 'arch'].flatMap(os => (l[os]?.have || (l[os] ? (id === 'node' ? ['20', '22', '24', '26'] : ['3.11']) : [])).map(line => ({ id, os, line, commands: l[os].make(line) }))));
