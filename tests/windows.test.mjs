// Dev Env AI on Windows: what winget installs has to answer afterwards, and the way back has to leave the Path as it was. scripts/try-desktop.mjs runs the same scripts for real.
import test from 'node:test'; import assert from 'node:assert/strict';
import { PATH, STACKS, TOOLS } from '../dev-env-ai/registry.js'; import { plan, script } from '../dev-env-ai/planner.js'; import { undo, undoScript } from '../dev-env-ai/undo.js'; import { probe, readProbe } from '../dev-env-ai/doctor.js'; import { editorFiles } from '../dev-env-ai/tasks.js'; import { begin, typing } from '../dev-env-ai/start.js';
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
test('windows: a program outside the Path is seen, and put there without installing it again', () => {
  const ask = probe('win'); for (const t of TOOLS.filter(t => t.folder)) for (const f of t.folder) assert.ok(ask.includes(`"${f}"`), f); assert.match(ask, /; t git git @\('--version'\);/);
  const said = ['devenv: Windows', 'git: 2.51.0', 'postgres: 17.2 outside the Path', 'r: 4.1.0 outside the Path'], { have } = readProbe(said.join('\r\n')); assert.deepEqual([have.get('git').out, have.get('postgres').out, have.get('postgres').version], [undefined, true, '17.2']);
  assert.equal(readProbe('devenv: Linux ID=debian\ngit: 2.51.0 outside the Path').have.get('git').out, undefined);
  const p = plan({ tools: ['postgres', 'r'], asks: new Map([['r', { range: '>=4.4', from: 'DESCRIPTION' }]]) }, 'win', have), [pg, r] = p.steps; assert.equal(pg.state, 'out'); assert.equal(pg.commands.length, 1); assert.match(pg.commands[0], /^\$d = .*PostgreSQL\\\*\\bin/); assert.match(pg.why, /outside the Path/);
  assert.equal(r.state, 'old'); assert.match(r.commands[0], /^winget install /); assert.match(r.commands.at(-1), /^\$d = /);
  const alone = script({ ...p, steps: [pg] }); assert.doesNotMatch(alone, /winget install|Note |Has 'psql'/); assert.match(alone, /SetEnvironmentVariable\('Path'/);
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
  { const t = undoScript(on('elixir')); for (const [id, name] of [['Elixir\\.Elixir', 'Elixir'], ['Erlang\\.ErlangOTP', 'Erlang OTP']]) assert.match(t, new RegExp(`if \\(\\$Sure\\) \\{ .*-like '${name}\\*'.*-Wait -Verb RunAs -FilePath \\$at -ArgumentList '/S' \\} else \\{ Away '${id}' \\} \\} else \\{ Away '${id}' \\}`)); }
  assert.match(undoScript(on('latex')), /if \(\$Sure\) \{ .*miktexsetup\.exe'; if \(Test-Path \$at\) \{ & \$at --verbose --shared=no uninstall \} else \{ Away 'MiKTeX\.MiKTeX' \} \} else \{ Away 'MiKTeX\.MiKTeX' \}/);
});
test('windows: Julia is found in the folder of its installer, which does not put it on the Path', () => {
  assert.ok(of('julia').some(c => c.includes('Programs\\Julia*\\bin') && c.includes("SetEnvironmentVariable('Path'")));
});
test('windows: PHP gets the usual parts turned on, and Composer a folder of its own', () => {
  const ini = of('php').at(-1), l = of('composer'); assert.equal(l[0], ini, 'also for a PHP that was there before'); assert.match(ini, /-not \(Test-Path \(\$p \+ '\\php\.ini'\)\)/, 'settings that are there stay as they are');
  // The same replacement on lines as PHP brings them.
  const [a, b] = [...ini.matchAll(/-replace '([^']+)', '\$1'/g)].map(m => new RegExp(m[1])), turn = s => s.replace(a, '$1').replace(b, '$1'); assert.deepEqual([';extension=openssl', ';extension=pdo_sqlite', ';extension=oci8_19  ; Use with Oracle', ';extension_dir = "ext"', ';extension_dir = "./"', ';extension=mbstring', 'memory_limit = 128M'].map(turn), ['extension=openssl', 'extension=pdo_sqlite', ';extension=oci8_19  ; Use with Oracle', 'extension_dir = "ext"', ';extension_dir = "./"', 'extension=mbstring', 'memory_limit = 128M']);
  assert.match(l[1], /https:\/\/getcomposer\.org\/download\/latest-stable\/composer\.phar/); assert.match(l[2], /SetEnvironmentVariable\('Path'/); assert.doesNotMatch(l.join('\n'), /"|\$\{/, 'VS Code could not run it');
  const away = undo(on('composer')), c = away.find(s => s.id === 'composer'); assert.match(c.commands[0], /-notlike/); assert.equal(c.commands[1], "Remove-Item -Recurse -Force ($env:LOCALAPPDATA + '\\Programs\\Composer')"); assert.match(undoScript(on('composer')), /if \(-not \(Test-Path \(\$env:LOCALAPPDATA \+ '\\Programs\\Composer\\composer\.phar'\)\)\)/); assert.equal(away.find(s => s.id === 'php').commands.length, 1);
});
test('windows: Elixir comes after the Erlang that it runs on, and both folders are in the Path before mix is asked', () => {
  const c = of('elixir'); assert.deepEqual(c.filter(x => x.startsWith('winget')).map(x => x.split(' ').at(-1)), ['Erlang.ErlangOTP', 'Elixir.Elixir']); assert.match(c[1], /^\$d = \(Get-Item \$env:ProgramFiles\\erl\*\\bin /); assert.match(c[3], /^\$d = \(Get-Item \$env:ProgramFiles\\Elixir\\bin /); assert.deepEqual(c.slice(4), [PATH, 'mix local.hex --force']);
  assert.match(on('elixir').steps[0].why, /after each one puts them there$/); const away = undo(on('elixir'))[0].commands; assert.deepEqual(away.map(x => x.split(' ')[0]), ['$u', 'winget', '$u', 'winget']); assert.match(away[1], /Elixir\.Elixir$/); assert.match(away[3], /ErlangOTP$/);
});
test('Ruby on Windows gets its compiler set up, which only a window does otherwise', () => {
  const l = plan({ tools: ['ruby'] }, 'win').steps[0].commands, i = l.indexOf('ridk.cmd install 1 3'); assert.match(l[0], /RubyWithDevKit/); assert.ok(i > 0 && l.slice(0, i).some(c => c.startsWith('$env:Path = ')), 'the Path is read again first'); for (const os of ['mac', 'linux', 'fedora', 'arch']) assert.ok(!plan({ tools: ['ruby'] }, os).steps[0].commands.some(c => /ridk/.test(c)), os);
});
test('git comes before the projects that ask for it while they are made', () => { for (const [name, first] of [['Ruby on Rails', 'ruby'], ['Phoenix', 'elixir'], ['Angular', 'node'], ['Electron', 'node']]) { const { tools } = STACKS.find(s => s.name === name); assert.ok(tools.includes('git'), name); assert.equal(tools[0], first, 'its language comes first'); } });
test('start: a new Astro project gets its packages even when its own installation gave up', () => { assert.deepEqual(typing(begin([STACKS.find(s => s.name === 'Astro')], ['node']).starts[0], 'win'), ['cd my-app', 'npm install', 'npm run dev']); });
test('windows: a task goes on when winget only says that a tool is there already', () => {
  const run = editorFiles({ tools: ['postgres', 'composer'] })[0].text, of = n => JSON.parse(run).tasks.find(t => t.label.startsWith('Install ' + n)).windows.command; for (const n of ['PostgreSQL', 'PHP', 'Composer']) assert.doesNotMatch(of(n), /'User'\) \}; if \(\$LASTEXITCODE\)|php\.ini'\) \} \}; if \(\$LASTEXITCODE\)/, n); assert.match(of('Composer'), /' %\*'\) \}; if \(\$LASTEXITCODE\) \{ exit \$LASTEXITCODE \}/);
});
test('Spring Boot runs with the Maven that its project brings along', () => {
  const s = STACKS.find(x => x.name === 'Spring Boot'), { starts } = begin([s], s.tools); assert.deepEqual(s.tools, ['java']); assert.deepEqual(typing(starts[0], 'win'), ['cd my-app', '.\\mvnw.cmd spring-boot:run']); assert.deepEqual(typing(starts[0], 'mac'), ['cd my-app', 'sh ./mvnw spring-boot:run']);
  const t = JSON.parse(editorFiles({ tools: s.tools, begin: starts, project: s.project })[0].text).tasks.find(x => /^Start/.test(x.label)); assert.match(t.windows.command, /\.\\mvnw\.cmd spring-boot:run/); assert.match(t.linux.command, /sh \.\/mvnw spring-boot:run/);
});
