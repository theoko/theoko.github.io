// The plan as tasks that VS Code runs one after the other in its own terminal. Pure functions that return text, nothing in here runs.
// One file serves everyone on a project: each task holds the command for macOS, Windows and Linux, and VS Code picks the right one.
import { ALREADY, onMac, plan, runs, sign } from './planner.js'; import { extensions, safe } from './files.js'; import { FIRST, SNAP, anyLinux, tells } from './linux.js'; import { follow, line, STOP } from './follow.js'; import { PATH } from './registry.js'; import { forSystem, wrapped } from './start.js';
const SYSTEMS = [['osx', 'mac'], ['windows', 'win'], ['linux', 'linux']], FAMILIES = ['fedora', 'arch'], IN = /^cd "([^"]+)" && (.+)$/;
// VS Code puts the whole command between double quotes for PowerShell, and reads ${…} as a name of its own. So neither may be in a command.
const q = (s, os) => `'${String(s).replace(/'/g, os === 'win' ? "''" : "'\\''")}'`;
const any = (s, os) => { const bin = sign(s); return !bin ? '' : os === 'win' ? `$c = Get-Command ${bin} -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1; if ($c -and $c.Source -notlike '*\\WindowsApps\\*')` : os === 'mac' && s.id === 'cpp' ? 'if xcode-select -p >/dev/null 2>&1' : `if ${os === 'mac' ? onMac(bin) : `command -v ${bin} >/dev/null 2>&1`}`; };
// A plan that names one line of a tool looks for that line.
const found = (s, os) => (s.here ? (os === 'win' ? `if (${s.here})` : `if ${s.here}`) : any(s, os));

/** Installs one tool, or says which version is already there. */
function install(s, os) {
  const here = found(s, os), byHand = `echo ${q(`Install ${s.name} by hand${s.link ? ': ' + s.link : ''}`, os)}`, first = `echo ${q(`${s.name} is already here`, os)}`, another = q(`Another version is here, and only one can answer at a time, so nothing was changed. To get ${s.name}, remove the other one first.`, os);
  if (os === 'win') { const other = s.alone ? `${any(s, os)} { echo ${another} } else ` : '', go = s.commands ? runs(s).map(c => `${c}; ${c.startsWith('winget') ? `if ($LASTEXITCODE -and $LASTEXITCODE -notin ${ALREADY}) { exit $LASTEXITCODE }` : /^\$(?!c = )|^foreach /.test(c) ? '' : STOP}`).join('; ') : byHand; return `${PATH}; ${here ? `${here} { ${first}; ${s.check} } else { ${other ? `${other}{ ${go} }` : go} }` : go}`; }
  // Where pipx and rustup put their programs. VS Code may have started before that folder was there. Homebrew asks before each tool that brings others, so step after step would wait for an answer.
  const home = os !== 'mac' && s.commands?.some(c => /^pipx install |^rustup-init /.test(c)) ? 'export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"; ' : os === 'mac' && s.commands?.some(c => c.startsWith('brew install')) ? 'export HOMEBREW_NO_ASK=1; ' : '', go = s.commands ? runs(s).join(' && ') : byHand;
  return home + (here ? `${here}; then ${first}; ${s.past ? 'uv --version' : s.check}; ${s.alone ? `el${any(s, os)}; then echo ${another}; ` : ''}else ${go}; fi` : go);
}
/** Homebrew, winget or the package manager of the Linux, before anything needs it. */
const manager = { mac: `command -v brew >/dev/null 2>&1 || { echo 'Install Homebrew first: https://brew.sh'; exit 1; }`, win: `if (Get-Command winget -ErrorAction SilentlyContinue) { winget --version } else { echo 'Install winget first: https://learn.microsoft.com/windows/package-manager/winget/'; exit 1 }`, ...FIRST };
/** Looks for every tool once more, because a step that has to be done by hand does not stop the others. */
function summary(steps, os) {
  const l = steps.filter(s => s.check); if (os === 'win') return `${PATH}; $missing = 0; ${l.map(s => `${found(s, os)} { echo ${q('here: ' + s.name, os)} } else { echo ${q('MISSING: ' + s.name, os)}; $missing = 1 }`).join('; ')}; exit $missing`;
  return `${os !== 'mac' && l.some(s => s.commands?.some(c => /^pipx install |^rustup-init /.test(c))) ? 'export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"; ' : ''}missing=0; ${l.map(s => `${found(s, os)}; then echo ${q('here: ' + s.name, os)}; else echo ${q('MISSING: ' + s.name, os)}; missing=1; fi; `).join('')}exit $missing`;
}
/** Commands of the project, in the folder where each one belongs. The Python environment is opened in the same shell, or it would be gone again. */
function inside(commands, os, venv = []) {
  if (os !== 'win') return [...(venv.some(c => c.startsWith('uv ')) ? ['export PATH="$HOME/.local/bin:$PATH"'] : []), ...venv, ...commands.map(c => (IN.test(c) && commands.length > 1 ? `(${c})` : c))].join(' && ');
  return [PATH, ...venv.map(c => c.replace(/^\.venv/, '& .\\.venv')), ...commands.map(c => { const m = c.match(IN), run = wrapped(m ? m[2] : c).replace(/^bin\//, 'ruby bin/').replace(/^curl /, 'curl.exe ').replace(/"/g, "'").replace(/ -- /g, " '--' "); return m ? `Push-Location ${q(m[1].replace(/\//g, '\\'), os)}; ${run}; ${STOP}; Pop-Location` : `${run}; ${STOP}`; })].join('; ');
}
/** Where a file waits that belongs into a folder which “Create the project” makes. It cannot lie there before, because the programs that make a project want an empty folder. */
const waits = (s, f) => (s.in && f.path.startsWith(`${s.in}/`) ? `.vscode/new/${f.path}` : ''), copied = (from, to) => { const dir = to.slice(0, to.lastIndexOf('/')), w = p => q(p.replace(/\//g, '\\'), 'win'), sh = `mkdir -p '${dir}' && cp '${from}' '${to}'`; return { mac: sh, linux: sh, fedora: sh, arch: sh, win: `New-Item -ItemType Directory -Force ${w(dir)} | Out-Null; Copy-Item ${w(from)} ${w(to)}` }; };
/** Writes files into a folder of the File System Access API. What is there already stays as it is. Returns { put, kept }, both as paths. */
export async function putInto(dir, files) {
  const put = [], kept = [];
  for (const f of files) {
    const parts = f.path.split('/'), name = parts.pop(); let d = dir; for (const p of parts) d = await d.getDirectoryHandle(p, { create: true });
    let there = true; try { await d.getFileHandle(name); } catch (e) { if (e.name !== 'NotFoundError') throw e; there = false; }
    if (there) { kept.push(f.path); continue; } const w = await (await d.getFileHandle(name, { create: true })).createWritable(); await w.write(f.text); await w.close(); put.push(f.path);
  }
  return { put, kept };
}
/** The steps of a pasted guide as tasks. chosen: a Map from the number of a part to true or false, where a person has changed the first choice. Returns { tasks, main, left, root, parts, waits }. root: the folder that the guide fetches. waits: a step needs a person. */
function fromGuide(guide, chosen, task, all) {
  const on = Object.fromEntries([...SYSTEMS.map(x => x[1]), ...FAMILIES].map(os => [os, follow(guide, os)])), { steps, starts, asks, left } = on.mac, text = s => s.replace(/\$\{/g, '$ {'), make = (key, i) => os => line(on[os][key][i], on[os], os), tasks = [], main = [];
  const many = (key, word, more, together) => { const l = on.mac[key].map((x, i) => task(text(`${word}: ${x.cmd}${on.mac[key].slice(0, i).some(y => y.cmd === x.cmd) ? ` (${i + 1})` : ''}`), `In ${x.way.findLast(p => p.go || p.root)?.go || x.way.findLast(p => p.root)?.root || 'the open folder'}`, make(key, i), more)); tasks.push(...l); const usual = l.filter((t, i) => !on.mac[key][i].aside).map(t => t.label); if (usual.length < 2 || !together) return usual; tasks.push(all(together, 'Side by side, each in its own terminal', usual)); return [together]; };
  const own = steps.map((s, i) => task(text(`Guide ${i + 1}: ${s.title}`), text(s.parts.flatMap(p => p.run || p.clone || p.hand || (p.copy ? `cp ${p.copy.join(' ')}` : [])).join(', ')), make('steps', i), { presentation: { panel: 'shared', focus: true, showReuseMessage: false, echo: false } })); tasks.push(...own);
  const picked = steps.map((s, i) => chosen?.get(i) ?? !s.aside), inOrder = own.filter((t, i) => picked[i]);
  if (own.length > 1 && inOrder.length) { tasks.push(all('Follow the guide', inOrder.length > 1 ? `${inOrder.length} steps, one after the other. It stops at the first one that fails.` : inOrder[0].label, inOrder.map(t => t.label), { dependsOrder: 'sequence' })); main.push('Follow the guide'); } else main.push(...inOrder.map(t => t.label));
  main.push(...many('starts', 'Start', { isBackground: true, presentation: { panel: 'dedicated', showReuseMessage: false, echo: false } }, 'Start the project'), ...many('asks', 'Check', {})); return { tasks, main, left, root: on.mac.root, parts: own.map((t, i) => ({ title: steps[i].title, detail: t.detail, on: picked[i] })), waits: steps.some((x, i) => picked[i] && x.parts.some(p => p.hand || p.why || p.fill?.length)) };
}
/**
 * What readProject returns, or the tools and commands of a wish. begin: how the new projects of a wish start, from start.js. real: the folder holds a project already. guide: what readGuide found in a pasted text.
 * Returns the files for the .vscode folder as { path, text, about }. The first one also has main, the names of the tasks that a person picks.
 */
export function editorFiles({ tools, asks = new Map(), project = [], tests = [], starts = [], begin = [], real = false, guide = null, chosen = null }) {
  const on = Object.fromEntries([...SYSTEMS.map(x => x[1]), ...FAMILIES].map(os => [os, plan({ tools, asks, project: [] }, os)])), steps = on.mac.steps, go = (s, c) => (s.in ? `cd "${s.in}" && ${c}` : c), commands = [...new Set([...project, ...begin.flatMap(s => [...(s.files || []).filter(f => waits(s, f)).map(f => copied(waits(s, f), f.path)), ...s.first.map(c => go(s, c))])])], own = commands.filter(c => c !== 'VENV' && (typeof c !== 'string' || safe(c))), checks = tests.filter(safe), start = [...starts, ...begin.map(s => go(s, s.run))].filter(safe), env = commands.includes('VENV'); if (!steps.length && !guide?.sections.length) return [];
  // Each task is a window of its own, so what a program of the plan needs in the path has to be put there every time. The tasks that install do that themselves. Every Linux gets the lines of all three, so that a command that is the same everywhere stays one, also for a Linux without a package manager that this page knows.
  const paths = [...new Set(['linux', ...FAMILIES].flatMap(x => on[x].steps.flatMap(s => (s.commands || []).map(c => tells(c, x)))))].filter(Boolean), each = (f, put) => Object.fromEntries(SYSTEMS.map(([k, os]) => [k, { command: os === 'linux' ? anyLinux(x => { const c = f(x); return [...(put ? paths.filter(p => !c.startsWith(p)) : []), c].join('; '); }) : f(os) }])), task = (label, detail, f, more, put = true) => ({ label, detail, type: 'shell', ...each(f, put), problemMatcher: [], presentation: { panel: 'shared', focus: true, showReuseMessage: false }, ...more }), all = (label, detail, dependsOn, more) => ({ label, detail, dependsOn, problemMatcher: [], ...more });
  // The environment is made by the first command that needs it. Later tasks only open it.
  const venv = (os, make) => (!env ? [] : plan({ tools, asks, project: ['VENV'] }, os).project.slice(make ? 0 : 1)), python = c => /^(python|pip|django-admin|jupyter|flask|fastapi|streamlit)\b/.test(c.match(IN)?.[2] || c), group = kind => ({ group: { kind, isDefault: true } }), names = steps.map(s => `Install ${s.name}`);
  const tasks = !steps.length ? [] : [all('Set up this computer', `${names.length + 2} steps. It stops at the first one that fails.`, ['Check the package manager', ...names, 'Look for every tool'], { dependsOrder: 'sequence' }), task('Check the package manager', 'Homebrew, winget, apt-get, dnf or pacman', os => (os === 'linux' && on.linux.steps.some(s => s.commands?.some(c => c.startsWith('sudo snap'))) ? `${SNAP}; ` : '') + manager[os], {}, false),
    ...steps.map((s, i) => task(names[i], 'Skipped when it is already here', os => install(on[os].steps.find(x => x.id === s.id), os), {}, false)), task('Look for every tool', 'Says what is here and what is missing', os => summary(on[os].steps, os), {}, false)];
  if (own.length || env) tasks.push(task(real ? 'Install the project' : 'Create the project', own.map(c => forSystem(c, 'mac')).filter(Boolean).join(', ') || 'Makes the Python environment', os => inside(own.map(c => forSystem(c, os)).filter(Boolean), os, venv(os, true)), real ? group('build') : {}));
  const run = (word, list, more, last) => { const l = list.map(c => { const m = c.match(IN); return task(`${word}: ${m ? `${m[2]} (${m[1]})` : c}`, `In ${m ? m[1] : 'the project folder'}`, os => inside([c], os, python(c) ? venv(os) : []), more); }); if (l.length === 1) Object.assign(l[0], last); tasks.push(...l); return l.map(t => t.label); };
  const checked = run('Check', checks, {}, group('test')); if (checked.length > 1) tasks.push(all('Check the project', checked.length + ' checks, one after the other', checked, { dependsOrder: 'sequence', ...group('test') }));
  const started = run('Start', start, { isBackground: true, presentation: { panel: 'dedicated', showReuseMessage: false } }); if (started.length > 1) tasks.push(all('Start the project', 'Side by side, each in its own terminal', started));
  const led = guide && fromGuide(guide, chosen, task, all); if (led) tasks.push(...led.tasks);
  const main = [...(steps.length ? ['Set up this computer'] : []), ...(led?.main || []), ...tasks.filter(t => /^(Install|Create) the project$/.test(t.label)).map(t => t.label), ...(checked.length > 1 ? ['Check the project'] : checked), ...(started.length > 1 ? ['Start the project'] : started)];
  const shell = (executable, ...args) => ({ options: { shell: { executable, args } } }), recommendations = extensions([...tools, ...(begin.some(s => s.run.startsWith('jupyter ')) ? ['jupyter'] : [])]);
  return [{ path: '.vscode/tasks.json', main, ...(led && { left: led.left, root: led.root, parts: led.parts, waits: led.waits }), about: 'One task for each step of the plan, with the command for macOS, Windows and Linux.', text: JSON.stringify({ version: '2.0.0', osx: shell('/bin/bash', '-c'), linux: shell('/bin/bash', '-c'), windows: shell('powershell.exe', '-NoProfile', '-ExecutionPolicy', 'RemoteSigned', '-Command'), tasks }, null, 2) + '\n' },
    ...begin.flatMap(s => (s.files || []).map(f => ({ path: waits(s, f) || f.path, about: `${s.files.length > 1 ? 'One of the first files' : 'The first lines'} of ${s.name}${s.part ? `, ${s.part}` : ''}. ${waits(s, f) ? `“Create the project” puts it at ${f.path}.` : s.run.endsWith(f.path) ? '“Start” runs this file.' : '“Start” needs it.'}`, text: f.text }))),
    ...(recommendations.length ? [{ path: '.vscode/extensions.json', about: 'VS Code offers these extensions to everyone who opens the folder, and installs none by itself.', text: JSON.stringify({ recommendations }, null, 2) + '\n' }] : [])];
}
