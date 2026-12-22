// The plan as tasks that VS Code runs one after the other in its own terminal. Pure functions that return text, nothing in here runs.
// One file serves everyone on a project: each task holds the command for macOS, Windows and Linux, and VS Code picks the right one.
import { ALREADY, plan } from './planner.js'; import { extensions, safe } from './files.js';
const SYSTEMS = [['osx', 'mac'], ['windows', 'win'], ['linux', 'linux']], IN = /^cd "([^"]+)" && (.+)$/;
// VS Code puts the whole command between double quotes for PowerShell, and reads ${…} as a name of its own. So neither may be in a command.
const q = (s, os) => `'${String(s).replace(/'/g, os === 'win' ? "''" : "'\\''")}'`;
/** A program that winget has just installed is not in the Path that VS Code started with. */
const PATH = "$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')", STOP = 'if ($LASTEXITCODE) { exit $LASTEXITCODE }';
const found = (s, os) => { const bin = s.check?.split(' ')[0]; return !bin ? '' : os === 'win' ? `$c = Get-Command ${bin} -ErrorAction SilentlyContinue; if ($c -and $c.Source -notlike '*\\WindowsApps\\*')` : os === 'mac' && s.id === 'cpp' ? 'if xcode-select -p >/dev/null 2>&1' : `if command -v ${bin} >/dev/null 2>&1`; };

/** Installs one tool, or says which version is already there. */
function install(s, os) {
  const here = found(s, os), byHand = `echo ${q(`Install ${s.name} by hand${s.link ? ': ' + s.link : ''}`, os)}`, first = `echo ${q(`${s.name} is already here`, os)}`;
  if (os === 'win') { const go = s.commands ? s.commands.map(c => `${c}; ${c.startsWith('winget') ? `if ($LASTEXITCODE -and $LASTEXITCODE -notin ${ALREADY}) { exit $LASTEXITCODE }` : STOP}`).join('; ') : byHand; return `${PATH}; ${here ? `${here} { ${first}; ${s.check} } else { ${go} }` : go}`; }
  const go = s.commands ? s.commands.join(' && ') : byHand; return here ? `${here}; then ${first}; ${s.check}; else ${go}; fi` : go;
}
/** Homebrew, winget or apt-get, before anything needs it. */
const manager = { mac: `command -v brew >/dev/null 2>&1 || { echo 'Install Homebrew first: https://brew.sh'; exit 1; }`, win: `if (Get-Command winget -ErrorAction SilentlyContinue) { winget --version } else { echo 'Install winget first: https://learn.microsoft.com/windows/package-manager/winget/'; exit 1 }`, linux: 'sudo apt-get update' };
/** Looks for every tool once more, because a step that has to be done by hand does not stop the others. */
function summary(steps, os) {
  const l = steps.filter(s => s.check); if (os === 'win') return `${PATH}; $missing = 0; ${l.map(s => `${found(s, os)} { echo ${q('here: ' + s.name, os)} } else { echo ${q('MISSING: ' + s.name, os)}; $missing = 1 }`).join('; ')}; exit $missing`;
  return `missing=0; ${l.map(s => `${found(s, os)}; then echo ${q('here: ' + s.name, os)}; else echo ${q('MISSING: ' + s.name, os)}; missing=1; fi`).join('; ')}; exit $missing`;
}
/** Commands of the project, in the folder where each one belongs. The Python environment is opened in the same shell, or it would be gone again. */
function inside(commands, os, venv = []) {
  if (os !== 'win') return [...venv, ...commands.map(c => (IN.test(c) && commands.length > 1 ? `(${c})` : c))].join(' && ');
  return [PATH, ...venv.map(c => c.replace(/^\.venv/, '& .\\.venv')), ...commands.map(c => { const m = c.match(IN), run = (m ? m[2] : c).replace(/^sh \.\/gradlew/, '.\\gradlew.bat').replace(/^bin\//, 'ruby bin/').replace(/"/g, "'").replace(/ -- /g, " '--' "); return m ? `Push-Location ${q(m[1].replace(/\//g, '\\'), os)}; ${run}; ${STOP}; Pop-Location` : `${run}; ${STOP}`; })].join('; ');
}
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
/**
 * What readProject returns, or the tools and commands of a wish. real: the folder holds a project already.
 * Returns the files for the .vscode folder as { path, text, about }. The first one also has main, the names of the tasks that a person picks.
 */
export function editorFiles({ tools, asks = new Map(), project = [], tests = [], starts = [], real = false }) {
  const on = Object.fromEntries(SYSTEMS.map(([, os]) => [os, plan({ tools, asks, project: [] }, os)])), steps = on.mac.steps, commands = [...new Set(project)], own = commands.filter(c => c !== 'VENV' && safe(c)), checks = tests.filter(safe), start = starts.filter(safe), env = commands.includes('VENV'); if (!steps.length) return [];
  const each = f => Object.fromEntries(SYSTEMS.map(([k, os]) => [k, { command: f(os) }])), task = (label, detail, f, more) => ({ label, detail, type: 'shell', ...each(f), problemMatcher: [], presentation: { panel: 'shared', focus: true, showReuseMessage: false }, ...more }), all = (label, detail, dependsOn, more) => ({ label, detail, dependsOn, problemMatcher: [], ...more });
  // The environment is made by the first command that needs it. Later tasks only open it.
  const venv = (os, make) => (!env ? [] : plan({ tools, asks, project: ['VENV'] }, os).project.slice(make ? 0 : 1)), python = c => /^(python|pip|django-admin|jupyter)\b/.test(c.match(IN)?.[2] || c), group = kind => ({ group: { kind, isDefault: true } }), names = steps.map(s => `Install ${s.name}`);
  const tasks = [all('Set up this computer', `${names.length + 2} steps. It stops at the first one that fails.`, ['Check the package manager', ...names, 'Look for every tool'], { dependsOrder: 'sequence' }), task('Check the package manager', 'Homebrew, winget or apt-get', os => manager[os]),
    ...steps.map((s, i) => task(names[i], 'Skipped when it is already here', os => install(on[os].steps.find(x => x.id === s.id), os))), task('Look for every tool', 'Says what is here and what is missing', os => summary(on[os].steps, os))];
  if (own.length || env) tasks.push(task(real ? 'Install the project' : 'Create the project', own.join(', ') || 'Makes the Python environment', os => inside(own, os, venv(os, true)), real ? group('build') : {}));
  const run = (word, list, more, last) => { const l = list.map(c => { const m = c.match(IN); return task(`${word}: ${m ? `${m[2]} (${m[1]})` : c}`, `In ${m ? m[1] : 'the project folder'}`, os => inside([c], os, python(c) ? venv(os) : []), more); }); if (l.length === 1) Object.assign(l[0], last); tasks.push(...l); return l.map(t => t.label); };
  const checked = run('Check', checks, {}, group('test')); if (checked.length > 1) tasks.push(all('Check the project', checked.length + ' checks, one after the other', checked, { dependsOrder: 'sequence', ...group('test') }));
  const started = run('Start', start, { isBackground: true, presentation: { panel: 'dedicated', showReuseMessage: false } }); if (started.length > 1) tasks.push(all('Start the project', 'Side by side, each in its own terminal', started));
  const main = ['Set up this computer', ...tasks.filter(t => /^(Install|Create) the project$/.test(t.label)).map(t => t.label), ...(checked.length > 1 ? ['Check the project'] : checked), ...(started.length > 1 ? ['Start the project'] : started)];
  const shell = (executable, ...args) => ({ options: { shell: { executable, args } } }), recommendations = extensions(tools);
  return [{ path: '.vscode/tasks.json', main, about: 'One task for each step of the plan, with the command for macOS, Windows and Linux.', text: JSON.stringify({ version: '2.0.0', osx: shell('/bin/bash', '-c'), linux: shell('/bin/bash', '-c'), windows: shell('powershell.exe', '-NoProfile', '-ExecutionPolicy', 'RemoteSigned', '-Command'), tasks }, null, 2) + '\n' },
    ...(recommendations.length ? [{ path: '.vscode/extensions.json', about: 'VS Code offers these extensions to everyone who opens the folder, and installs none by itself.', text: JSON.stringify({ recommendations }, null, 2) + '\n' }] : [])];
}
