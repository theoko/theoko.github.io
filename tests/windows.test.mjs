// Dev Env AI on Windows: what winget installs has to answer afterwards, and the way back has to leave the Path as it was. scripts/try-desktop.mjs runs the same scripts for real.
import test from 'node:test'; import assert from 'node:assert/strict';
import { PATH, TOOLS } from '../dev-env-ai/registry.js'; import { plan, script } from '../dev-env-ai/planner.js'; import { undo, undoScript } from '../dev-env-ai/undo.js'; import { probe } from '../dev-env-ai/doctor.js';
const on = (...tools) => plan({ tools }, 'win'), of = (...tools) => on(...tools).steps.at(-1).commands;

test('windows: a program that winget has just installed is found by the next command', () => {
  assert.deepEqual(of('rust'), ['winget install --source winget --exact --id Rustlang.Rustup', PATH, 'rustup default stable']); assert.deepEqual(of('git'), ['winget install --source winget --exact --id Git.Git']);
  const old = plan({ tools: ['node'], asks: new Map([['node', { range: '20', from: '.nvmrc' }]]) }, 'win', new Map([['node', { version: '26.1.0', line: '' }]])).steps[0]; assert.deepEqual(old.beside.slice(0, 3), ['winget install --source winget --exact --id Schniz.fnm', PATH, 'fnm install 20']);
  assert.ok(!plan({ tools: ['rust'] }, 'mac').steps[0].commands.includes(PATH));
});
test('windows: a program that its installer leaves out of the Path is put there, and taken out again', () => {
  for (const id of ['conda', 'r', 'postgres', 'mysql', 'mongodb']) {
    const t = TOOLS.find(t => t.id === id), c = of(id); assert.equal(c.length, 2, id); assert.match(c[1], /SetEnvironmentVariable\('Path', \(\(\$u \+ \$d\) -join ';'\), 'User'\)/); for (const f of t.folder) assert.ok(c[1].includes(f), f); assert.doesNotMatch(c.join('\n'), /"|\$\{/, 'VS Code could not run it'); assert.ok(t.folder.every(f => /^\$env:[A-Za-z]+\\\S+$/.test(f)), 'a space would end the name of the folder');
    assert.match(on(id).steps.at(-1).why, /the second command puts it there$/); assert.doesNotMatch(plan({ tools: [id] }, 'mac').steps.at(-1).why, /Path/);
    const away = undo(on(id)).find(s => s.id === id).commands; assert.equal(away.length, 2); assert.match(away[1], /^winget uninstall /); for (const f of t.folder) { const [root, ...rest] = f.split('\\'); assert.ok(away[0].includes(`-notlike (${root} + '\\${rest.join('\\')}')`), f); }
  }
});
test('windows: a name that PowerShell uses for something else is no program', () => {
  for (const t of [script(on('r')), undoScript(on('r'))]) { assert.match(t, /Get-Command \$name -CommandType Application/); assert.match(t, /Has 'Rscript'|There 'RProject.R'/); } assert.match(probe('win'), /t r Rscript @\('--version'\)/); assert.doesNotMatch(script(on('r')), /Has 'R'/);
});
test('windows: the compiler comes with the part that compiles', () => {
  assert.match(of('cpp')[0], /BuildTools --custom '--add Microsoft\.VisualStudio\.Workload\.VCTools --includeRecommended'$/); assert.deepEqual(undo(on('cpp'))[0].commands, ['winget uninstall --source winget --exact --id Microsoft.VisualStudio.2022.BuildTools']);
});
test('windows: with --yes no uninstaller waits for a click or a yes', () => {
  const t = undoScript(on('cpp', 'git', 'rust')); assert.match(t, /\$Quiet = @\(if \(\$Sure\) \{ '--silent' \}\)/); assert.match(t, /^ {2}Away 'Git\.Git'\r?\n {2}Settle 'Git\.Git' 'Git'\r?\n {2}Gone 'git' 'Git' \(There 'Git\.Git'\)\r?$/m); assert.match(t, /winget uninstall --source winget --exact --id \$id @Quiet/); assert.match(t, /^ {2}& \$HOME\\\.cargo\\bin\\rustup\.exe self uninstall @Yes\r?$/m);
  assert.match(t, /^ {2}if \(\$Sure\) \{ .*-ArgumentList \('uninstall --installPath "' \+ \$at \+ '" --passive --norestart'\) \} \} else \{ Away 'Microsoft\.VisualStudio\.2022\.BuildTools' \}\r?$/m); assert.match(undoScript(on('postgres')), /if \(\$Sure\) \{ .*uninstall-postgresql\.exe.*'--mode', 'unattended' \} \} else \{ Away 'PostgreSQL\.PostgreSQL\.17' \}/);
});
