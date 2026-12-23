#!/usr/bin/env node
// Runs a plan of Dev Env AI for real on a Mac or on Windows, asks every tool for its version the way the page does, and then runs the way back. try-plan.mjs does the same on Linux.
// Usage: node scripts/try-desktop.mjs mac|win [tool ...]   The tools can also stand in TOOLS, with spaces between them. It first removes programs to have an empty computer, so it starts only on a machine of GitHub Actions, which is thrown away afterwards.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { TOOLS } from '../dev-env-ai/registry.js'; import { plan, script } from '../dev-env-ai/planner.js'; import { NOTES, undo, undoScript } from '../dev-env-ai/undo.js'; import { probe, readProbe } from '../dev-env-ai/doctor.js';
const [system, ...args] = process.argv.slice(2), ids = [...args, ...(process.env.TOOLS || '').split(/\s+/).filter(Boolean)], win = system === 'win'; if (!['mac', 'win'].includes(system) || ids.some(id => !TOOLS.some(t => t.id === id))) { console.error('Usage: node scripts/try-desktop.mjs mac|win [tool ...]'); process.exit(2); }
if (!process.env.GITHUB_ACTIONS || process.platform !== (win ? 'win32' : 'darwin')) { console.error('This removes and installs programs. It runs only on a Mac or a Windows of GitHub Actions.'); process.exit(2); }

const LIMIT = 15 * 60e3, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-')), home = os.homedir(); let calls = 0;
// The output goes to a file. A program that an installer leaves running would keep a pipe open, and the wait would last until the limit.
const run = (bin, args, { input, ...o } = {}) => { const said = path.join(dir, `said-${++calls}.txt`), fd = fs.openSync(said, 'w'); let r; try { r = spawnSync(bin, args, { timeout: LIMIT, killSignal: 'SIGKILL', ...o, input, stdio: [input == null ? 'ignore' : 'pipe', fd, fd] }); } finally { fs.closeSync(fd); } return { code: r.error?.code === 'ETIMEDOUT' ? 'late' : r.status, text: fs.readFileSync(said, 'utf8') }; };
const ps = (text, o) => run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', text], o), sh = (text, o) => run('bash', ['-c', text], o);
// What a new terminal would have as its path, without the Node.js that runs this file.
const FRESH = win ? null : '/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin';
// GitHub sends the global packages of npm to a folder of its own, which no computer at home does.
for (const k of Object.keys(process.env)) if (/^npm_config_prefix$/i.test(k)) delete process.env[k];
const env = () => { const e = { ...process.env, HOMEBREW_NO_AUTO_UPDATE: '1', HOMEBREW_NO_INSTALL_CLEANUP: '1', HOMEBREW_NO_ENV_HINTS: '1' }; if (!win) return { ...e, PATH: FRESH }; for (const k of Object.keys(e)) if (/^path$/i.test(k)) delete e[k]; return { ...e, Path: ps('[Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")', { env: process.env }).text.trim() }; };
const start = (file, args = [], o = {}) => (win ? run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', file, ...args], { env: env(), ...o }) : run('bash', [file, ...args], { env: env(), ...o }));
const have = () => readProbe((win ? ps(probe(system), { env: env() }) : run('sh', ['-c', probe(system)], { env: env() })).text), end = (t, n = 14) => t.split(/\r?\n/).filter(l => /[\p{L}\p{N}]/u.test(l) && !/^\s*[█▒\d.\s/MKGB%|\\-]+$/u.test(l)).slice(-n).join('\n');

const p = plan({ tools: ids.length ? ids : TOOLS.map(t => t.id) }, system), steps = p.steps.filter(s => s.commands);
// An empty computer: what GitHub put on this one goes first. What does not go counts as a tool that was here before.
if (win) {
  const l = steps.flatMap(s => s.commands).map(c => /--exact --id (\S+)$/.exec(c)?.[1]).filter(Boolean); console.log(ps('winget --version').text.trim()); for (const id of l) { const r = ps(`winget list --source winget --exact --id ${id} --disable-interactivity | Out-Null; if (-not $LASTEXITCODE) { winget uninstall --source winget --exact --id ${id} --silent --disable-interactivity | Out-Null; "${id} was here, taking it away gave $LASTEXITCODE" }`, { timeout: 6e5 }); if (r.text.trim()) console.log(end(r.text, 3)); }
  const root = process.env.SystemRoot, keep = [`${root}\\system32`, root, `${root}\\System32\\Wbem`, `${root}\\System32\\WindowsPowerShell\\v1.0\\`, `${root}\\System32\\OpenSSH\\`].join(';'), apps = `${process.env.LOCALAPPDATA}\\Microsoft\\WindowsApps`; console.log(ps(`[Environment]::SetEnvironmentVariable('Path', '${keep}', 'Machine'); [Environment]::SetEnvironmentVariable('Path', '${apps}', 'User')`).text);
} else console.log(end(sh('brew uninstall --cask --force $(brew list --cask) 2>&1; brew uninstall --formula --force --ignore-dependencies $(brew list --formula) 2>&1; sudo mkdir -p /usr/local/before && sudo mv /usr/local/bin/* /usr/local/before/; ls /opt/homebrew/bin /usr/local/bin; df -h / | tail -n 1').text, 8));
const before = have(); console.log(`Here before: ${[...before.have].map(([id, x]) => `${id} ${x.version}`).join(', ') || 'nothing'}`);

// One tool at a time, so that one that fails does not hide the others. The needs of a tool come before it in the plan.
let failed = 0; const installed = new Set(), terms = []; const bad = (title, text) => { failed++; console.log(`::error title=${title}::${text}`); };
for (const s of steps) {
  const file = path.join(dir, `${s.id}.${win ? 'ps1' : 'sh'}`), at = Date.now(); fs.writeFileSync(file, script({ ...p, steps: [s], project: [] })); const r = start(file, [], { input: '' }), found = have()?.have.get(s.id), good = r.code === 0 && (!s.check || Boolean(found));
  console.log(`${good ? 'ok  ' : 'FAIL'} ${s.id} ${found?.version || (s.check ? 'does not answer' : 'has no command to ask')} (${Math.round((Date.now() - at) / 1000)} s)${before.have.has(s.id) ? ', was here before' : ''}`); if (good) installed.add(s.id); else if (win && /accept the agreements before installing/i.test(r.text)) { terms.push(s.id); console.log(`     ${s.id} asks a person to accept its terms, so it is left out`); } else { console.log(end(r.text)); bad(`plan on ${system}`, `${s.id} ${r.code === 'late' ? 'was stopped after 15 minutes' : r.code ? 'did not install' : 'does not answer after it was installed'}`); }
}
const cl = win && installed.has('cpp') ? ps("& (${env:ProgramFiles(x86)} + '\\Microsoft Visual Studio\\Installer\\vswhere.exe') -products Microsoft.VisualStudio.Product.BuildTools -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationVersion").text : '';
// Then the way back: it may take away only what the scripts above noted, and all of that has to be gone afterwards.
const notes = path.join(home, ...NOTES.split('/')), noted = new Set(fs.existsSync(notes) ? fs.readFileSync(notes, 'utf8').split(/\r?\n/).filter(Boolean) : []), from = Date.now(), lines = []; let kept = 0;
// One tool at a time here too, so that one that waits for a person does not hide the others.
for (const s of [...steps].reverse()) {
  const file = path.join(dir, `undo-${s.id}.${win ? 'ps1' : 'sh'}`), at = Date.now(); fs.writeFileSync(file, undoScript({ ...p, steps: [s] })); const r = start(file, ['--yes'], { input: '', timeout: 6 * 60e3 }); lines.push(...r.text.split(/\r?\n/).map(l => l.trim())); if (r.code !== 'late') continue;
  console.log(`late ${s.id}, stopped after ${Math.round((Date.now() - at) / 1000)} s`, end(r.text, 6)); if (win) console.log(end(ps("Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'unins|setup|msiexec|winget|^Un_|^Au_' } | ForEach-Object { $_.Name + ' | ' + ([string]$_.CommandLine).Substring(0, [Math]::Min(300, ([string]$_.CommandLine).Length)); if ($_.Name -ne 'msiexec.exe') { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue } }").text, 8));
}
const after = have();
for (const s of undo({ ...p, steps })) { if (s.stays || !noted.has(s.id)) continue; const good = lines.includes(`${s.name} is gone.`) || (!installed.has(s.id) && lines.includes(`${s.name} is not here`)); if (!good) { kept++; bad(`way back on ${system}`, `${s.id} is still there`); const pkg = win && /--id (\S+)/.exec(s.commands.join(' '))?.[1]; if (pkg) console.log(end(ps(`winget list --source winget --exact --id ${pkg}; "gave $LASTEXITCODE"; winget list ${pkg.split('.').pop()}`, { timeout: 12e4 }).text, 10)); } console.log(`${good ? 'gone' : 'FAIL'} ${s.id}${after?.have.has(s.id) ? `, and ${after.have.get(s.id).version} still answers` : ''}`); }
console.log(`The way back took ${Math.round((Date.now() - from) / 1000)} s, ${kept} of ${noted.size} noted tools did not go.`); if (kept) console.log(lines.filter(l => /still here|not here|error|fail|refus|exception|cannot/i.test(l)).slice(-60).join('\n'));
for (const [id] of before.have) if (!after?.have.has(id)) bad(`way back on ${system}`, `${id} was here before and has to stay`);
if (win && installed.has('cpp')) console.log(`The compiler: ${end(cl, 2) || 'none found'}`);
console.log(`${steps.length} tools tried on ${system}, ${failed} failed, ${terms.length} ask for their terms.`); if (failed) process.exit(1);
