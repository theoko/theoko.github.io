import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { TOOLS } from '../dev-env-ai/registry.js'; import { known } from '../dev-env-ai/guide.js'; import { OS, plan, script } from '../dev-env-ai/planner.js'; import { NOTES, back, undo, undoScript } from '../dev-env-ai/undo.js';
const all = TOOLS.map(t => t.id), on = (system, tools = all, more = {}) => plan({ tools, ...more }, system);

test('undo: every command of every plan has a way back, or is known to need none', () => {
  for (const system of Object.keys(OS)) for (const s of on(system).steps) for (const c of s.commands || []) assert.ok(back(c, system), `${s.id} on ${system}: ${c}`);
  for (const asks of [{ range: '>=3.10,<3.13', from: 'x' }]) for (const c of on('fedora', ['python'], { asks: new Map([['python', asks]]) }).steps[0].commands) assert.ok(back(c, 'fedora'), c); assert.equal(back('make install', 'linux'), null);
});
test('undo: the last tool goes first, and its last command is undone first', () => {
  assert.deepEqual(undo(on('linux', ['typescript'])).map(s => s.id), ['typescript', 'node']); assert.deepEqual(undo(on('mac', ['postgres']))[0].commands, ['brew services stop postgresql@17', 'brew uninstall postgresql@17']);
  assert.deepEqual(undo(on('linux', ['node']))[0].commands, ["printf 'y\\n' | sudo n uninstall", 'sudo rm -rf /usr/local/n', 'sudo npm uninstall -g n', 'sudo apt-get remove --auto-remove $yes nodejs npm']);
  assert.equal(undo(on('linux', ['node']))[0].here, 'there nodejs'); assert.match(undo(on('linux', ['poetry']))[0].commands[0], /^pipx uninstall poetry$/);
});
test('undo: what the system needs stays', () => {
  for (const system of ['linux', 'fedora', 'arch']) { const text = undoScript(on(system)); assert.match(text, /Python 3 stays, because the system needs it/); assert.match(text, /Perl stays/); for (const l of text.split('\n').filter(l => /apt-get remove|dnf remove|pacman -Rs/.test(l))) assert.doesNotMatch(l.replace(/\bsudo /g, ''), / (python3?|perl|curl|sudo|base-devel|bash|pipx|python-pipx)( |$)/, l); }
  assert.match(undoScript(on('arch')), /C and C\+\+ compiler stays/); assert.match(undoScript(on('mac')), /C and C\+\+ compiler stays, because Homebrew needs it/);
});
test('undo: the only folder it deletes is the one of n, and it asks before each tool', () => {
  for (const system of Object.keys(OS)) { const t = undoScript(on(system)); assert.deepEqual([...new Set([...t.matchAll(/\brm -\S+ \S+/g)].map(m => m[0]))].sort(), { linux: ['rm -rf /usr/local/n'], arch: ['rm -f /etc/php/conf.d/databases.ini'] }[system] || []); assert.equal((t.match(system === 'win' ? /\(Wanted '/g : /^(?:el)?if wanted /gm) || []).length, undo(on(system)).filter(s => !s.stays).length); }
  for (const system of ['mac', 'linux', 'fedora', 'arch']) { const r = spawnSync('bash', ['-n'], { input: undoScript(on(system)) }); assert.equal(r.status, 0, r.stderr.toString()); }
});

// The two scripts against a make-believe Ubuntu: programs that only write down that they were called. The path holds nothing else but these small helpers, so that a Go of the real computer does not count.
const HELP = ['bash', 'cat', 'chmod', 'dirname', 'grep', 'ln', 'mkdir', 'mv', 'rm', 'sed', 'tee', 'touch', 'uname'];
const fake = (here = [], lacks = '') => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'undo-')), bin = path.join(home, 'bin'), put = (n, text) => fs.writeFileSync(path.join(bin, n), '#!/bin/bash\n' + text, { mode: 0o755 }); fs.mkdirSync(bin); fs.mkdirSync(path.join(home, 'pkg')); for (const [p, b, text = 'true'] of here) { fs.writeFileSync(path.join(home, 'pkg', p), ''); put(b, text); }
  for (const n of HELP) fs.symlinkSync(['/usr/bin', '/bin'].map(d => path.join(d, n)).find(f => fs.existsSync(f)), path.join(bin, n));
  put('sudo', '"$@"'); put('apt-get', `echo "apt-get $*" >> "$HOME/log"; dry=; [ "$1" = -s ] && { dry=yes; shift; }; mode=$1; shift; for p in "$@"; do case " ${lacks} " in *" $p "*) echo "E: Unable to locate package $p"; exit 100;; esac; done; [ -z "$dry" ] || exit 0; for p in "$@"; do case $p in -*) ;; *) case $mode in install) touch "$HOME/pkg/$p"; [ $p = golang-go ] && p=go; printf '#!/bin/bash\\n' > "$HOME/bin/$p"; chmod +x "$HOME/bin/$p";; remove) rm -f "$HOME/pkg/$p"; [ $p = golang-go ] && p=go; rm -f "$HOME/bin/$p";; esac;; esac; done; true`); put('dpkg-query', 'for p; do :; done; [ -e "$HOME/pkg/$p" ] && echo "ii "');
  const run = (text, args = [], input = '') => { const f = path.join(home, 'x.sh'); fs.writeFileSync(f, text); const r = spawnSync('/bin/bash', [f, ...args], { input, encoding: 'utf8', env: { HOME: home, PATH: bin } }); return r.stdout + r.stderr; };
  return { home, run, there: () => fs.readdirSync(path.join(home, 'pkg')).sort(), notes: () => fs.readFileSync(path.join(home, NOTES), 'utf8').split('\n').filter(Boolean), log: () => fs.readFileSync(path.join(home, 'log'), 'utf8') };
};
const P = on('linux', ['go', 'ffmpeg']), Q = on('linux', ['go', 'ffmpeg', 'nginx']);
test('undo: only what the setup script installed goes, and a tool that was here before stays', () => {
  const c = fake([['ffmpeg', 'ffmpeg']]); c.run(script(P)); assert.deepEqual(c.there(), ['ffmpeg', 'golang-go']); assert.deepEqual(c.notes(), ['go']);
  const said = c.run(undoScript(Q), ['--yes']); assert.match(said, /nginx is not here/); assert.match(said, /FFmpeg stays, because the setup script has no note that it installed it/); assert.match(said, /Go is gone/); assert.deepEqual(c.there(), ['ffmpeg']); assert.deepEqual(c.notes(), []); assert.match(c.log(), /remove --auto-remove -y golang-go/);
});
test('undo: without --yes it asks, says what was here before, and a no changes nothing', () => {
  const c = fake([['ffmpeg', 'ffmpeg']]); c.run(script(P)); const no = c.run(undoScript(P), [], 'n\n\n'); assert.match(no, /no note that it installed FFmpeg, so it may have been here before/); assert.match(no, /Remove Go\?/); assert.deepEqual(c.there(), ['ffmpeg', 'golang-go']); c.run(undoScript(P)); assert.deepEqual(c.there(), ['ffmpeg', 'golang-go'], 'nobody answers');
  c.run(undoScript(P), [], 'y\ny\n'); assert.deepEqual(c.there(), []); assert.doesNotMatch(c.log(), /remove --auto-remove -y/, 'apt-get shows its own list and asks');
});
test('setup: Ubuntu begins with a Python that cannot make an environment, so that one does not count', () => { const c = fake([['python3', 'python3', '[ "$1" != -c ]']]); c.run(script(on('linux', ['python']))); assert.deepEqual(c.there(), ['python3', 'python3-pip', 'python3-venv']); });
test('setup and undo: Debian has other names, and .NET comes from somewhere else', () => {
  const c = fake([], 'docker-compose-v2 mysql-server dotnet-sdk-10.0'), D = on('linux', ['docker', 'mysql']); assert.match(c.run(script(D)), /Done\./); assert.deepEqual(c.there(), ['docker-compose', 'docker.io', 'mariadb-server']); assert.deepEqual(c.notes(), ['docker', 'mysql']);
  const said = c.run(undoScript(D), ['--yes']); for (const n of ['Docker', 'MySQL']) assert.match(said, new RegExp(`${n} is gone`)); assert.deepEqual(c.there(), []);
  const net = c.run(script(on('linux', ['dotnet', 'go']))); assert.match(net, /This system has no package for the \.NET SDK\. How to get it: https:\/\/learn\.microsoft\.com/); assert.doesNotMatch(net, /Done/); assert.deepEqual(c.there(), []); assert.deepEqual(c.notes(), []);
  const u = fake(); u.run(script(D)); assert.deepEqual(u.there(), ['docker-compose-v2', 'docker.io', 'mysql-server'], 'Ubuntu gets what it got before'); u.run(undoScript(D), ['--yes']); assert.deepEqual(u.there(), []); assert.match(u.log(), /remove --auto-remove -y mysql-server\n/, 'nothing that is not there is named, and nobody is asked twice'); assert.match(script(on('linux', ['kubectl'])), /^command -v snap .*'Install snap first: sudo apt-get install -y snapd'/m);
});

// A make-believe Mac: the Python, Ruby and Java of Apple in one folder, and a Homebrew that links some programs only when it is told to.
const mac = (own = []) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'mac-')), log = path.join(home, 'log'), put = (f, text) => { const p = path.join(home, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, '#!/bin/bash\n' + text, { mode: 0o755 }); };
  for (const n of ['python3', 'ruby', 'java', 'javac']) put(`apple/${n}`, 'exit 1'); put('java_home', '[ -e "$HOME/cellar/temurin@21" ]'); fs.mkdirSync(path.join(home, 'cellar')); for (const n of own) put(`bin/${n}`, 'true');
  put('bin/brew', `[ "$1" = list ] && { [ -e "$HOME/cellar/$2" ]; exit; }; echo "brew $*" >> "$HOME/log"; mode=$1; for f; do :; done; new() { printf '#!/bin/bash\\necho "%s $*" >> "$HOME/log"\\n' $1 > "$HOME/bin/$1"; chmod +x "$HOME/bin/$1"; echo $1 >> "$HOME/cellar/$f"; }
case "$mode $f" in uninstall*) while read -r p; do rm "$HOME/bin/$p"; done < "$HOME/cellar/$f"; rm "$HOME/cellar/$f"; exit;; install*) touch "$HOME/cellar/$f";; esac; case "$mode $f" in 'install rustup') new rustup;; 'link rustup') new cargo;; 'install postgresql@17') new psql;; 'install python3') new python3;; 'link ruby@3.4') new ruby;; esac`);
  for (const n of HELP) fs.symlinkSync(['/usr/bin', '/bin'].map(d => path.join(d, n)).find(f => fs.existsSync(f)), path.join(home, 'bin', n));
  return (text, ...args) => { fs.writeFileSync(log, ''); const f = path.join(home, 'x.sh'); fs.writeFileSync(f, text.replaceAll('/usr/bin/', `${home}/apple/`).replaceAll('/usr/libexec/java_home', `${home}/java_home`)); const r = spawnSync('/bin/bash', [f, ...args], { encoding: 'utf8', env: { HOME: home, PATH: `${home}/bin:${home}/apple` } }); return { said: r.stdout + r.stderr, did: fs.readFileSync(log, 'utf8').split('\n').filter(Boolean) }; };
};
test('setup and undo on a Mac: what macOS brings does not count, the second run finds the new programs, and all of it goes again', () => {
  const run = mac(), M = on('mac', ['rust', 'postgres', 'python', 'java', 'ruby']); let r = run(script(M)); assert.doesNotMatch(r.said, /already installed/); assert.deepEqual(r.did, ['brew install rustup', 'rustup default stable', 'brew link --overwrite --force rustup', 'brew install postgresql@17', 'brew services start postgresql@17', 'brew install python3', 'brew install --cask temurin@21', 'brew install ruby@3.4', 'brew link --overwrite --force ruby@3.4'], r.said);
  assert.equal(r.said, 'Done.\n'); r = run(script(M)); assert.deepEqual(r.did, [], 'the second run installs nothing'); assert.equal(r.said.match(/is already installed/g).length, 5);
  r = run(undoScript(M), '--yes'); assert.equal(r.said.match(/ is gone\./g)?.length, 5, r.said); assert.doesNotMatch(r.said, /Another copy|not found/, 'the Python of macOS is no other copy'); assert.ok(r.did.includes('rustup toolchain uninstall stable') && r.did.indexOf('rustup toolchain uninstall stable') < r.did.indexOf('brew uninstall rustup')); assert.doesNotMatch(run(script(M)).said, /already installed/); assert.match(mac(['ruby'])(script(on('mac', ['ruby']))).said, /Ruby is already installed/, 'a Ruby of their own counts');
});
test('setup and undo: Ubuntu looks into the folder of pipx only after the next login, so the script says which line keeps it', () => {
  const T = script(on('linux', ['poetry', 'uv'])), says = /Add this to ~\/\.bashrc if it is not there yet, then open a new window: export PATH="\$HOME\/\.local\/bin:\$PATH"/; assert.match(fake().run(T), says); const c = fake([['poetry', 'poetry'], ['uv', 'uv']]); assert.doesNotMatch(c.run(T), says, 'whoever finds them without the line needs none'); for (const [os, id] of [['fedora', 'rust'], ['arch', 'jupyter'], ['linux', 'go'], ['mac', 'poetry']]) assert.doesNotMatch(script(on(os, [id])), /Add this to|before=/, `${id} on ${os}`);
});
test('setup: on Windows the next tool finds the one before it, and the last line says to open a new window when there is something new', () => {
  const l = script(on('win', ['typescript'])).split(/\r?\n/).map(x => x.trim()), at = (s, from = 0) => l.findIndex((x, i) => i >= from && x.startsWith(s)), node = at('winget install'), again = at('$env:Path = ', node); assert.ok(node > 0 && node < again && again < at('npm install'), 'npm comes with Node.js'); assert.ok(at('$env:Path = ') < at('if (Has'), 'a second run in the same window finds what the first one installed'); assert.match(undoScript(on('win', ['typescript'])), /^\$env:Path = [^]*^if \(-not \(Has 'tsc'\)\)/m, 'and so does the way back');
  assert.match(script(on('win', ['rust', 'conda'])).split(/\r?\n/).at(-2), /Done\. Open a new PowerShell window before you go on/); for (const p of [on('win', ['maven']), plan({ tools: ['git'] }, 'win', new Map([['git', { version: '2.51.0' }]]))]) assert.match(script({ ...p, steps: p.steps.filter(s => s.id !== 'java') }), /Write-Host 'Done\.'/, 'nothing new, no new window'); assert.match(script(plan({ tools: ['r'] }, 'win', new Map([['r', { version: '4.6.0', out: true }]]))), /Open a new PowerShell window/, 'a new place in the Path counts as well');
});
test('undo: the setup script for Homebrew does not note what was in its list before', () => { const t = script(on('mac', ['postgres'])); assert.match(t, /^ {2}brew list postgresql@17 >\/dev\/null 2>&1 \|\| note postgres\n {2}brew install postgresql@17$/m); assert.match(script(on('win', ['git'])), /if \(-not \$LASTEXITCODE\) \{ Note 'git' \}/);
  // Its own installer leaves psql outside the Path, so the script does not see it. winget would put a newer one in its place, so it is asked first.
  assert.match(script(on('win', ['postgres'])), /Has 'psql'[^]*\{\r\n {2}winget list --source winget --exact --id PostgreSQL\.PostgreSQL\.17 \| Out-Null; \$new = \$LASTEXITCODE; if \(\$new\) \{ winget install --source winget --exact --id PostgreSQL\.PostgreSQL\.17 \}\r\n[^]*did not install' \}\r\n {2}if \(\$new\) \{ Note 'postgres' \}/); assert.equal(script(on('win', ['postgres'])).match(/ Note '/g).length, 1);
  assert.match(script(plan({ tools: ['r'], asks: new Map([['r', { range: '>=4.4', from: 'DESCRIPTION' }]]) }, 'win', new Map([['r', { version: '4.1.0', out: true }]]))), /^& \{\r\n {2}winget install --source winget --exact --id RProject\.R\r\n/m, 'one that is too old is renewed'); assert.match(script(on('win', ['composer'])), /did not install' \}\r\n {2}if \(-not \$LASTEXITCODE\) \{ Note 'composer' \}/, 'winget does not know Composer');
});
test('undo: what goes with a tool is said before the question, and never that it stays', () => {
  const goes = Object.keys(OS).flatMap(os => undo(on(os)).filter(s => s.goes).map(s => `${s.id} ${os}`)).sort(); assert.deepEqual(goes, ['conda mac', 'conda win', 'docker win', 'mysql win', 'ollama win', 'rust fedora', 'rust win']);
  const win = undoScript(on('win', ['docker', 'git'])), l = win.split('\r\n'), said = l.findIndex(x => x.startsWith("Write-Host 'Removing Docker also takes away all its containers, images and volumes")); assert.ok(said > 0 && l.findIndex(x => /Wanted 'docker'/.test(x)) === said + 1); assert.doesNotMatch(win, /What stays on the disk/); assert.match(win, /except where a line says what goes with a tool/);
  const my = undoScript(on('win', ['mysql'])); assert.match(my, /Write-Host 'Removing MySQL may also take away your databases\. Copy them first\.'\r\nif/); assert.doesNotMatch(my, /What stays|settings and data stay\./); assert.match(undoScript(on('linux', ['mysql'])), /What stays on the disk: your databases/);
  const sh = undoScript(on('fedora', ['rust'])); assert.match(sh, /\necho 'Removing Rust \(rustup\) also takes away the folder \.cargo, [^\n]*'\nif ! \{/); assert.equal(spawnSync('bash', ['-n'], { input: sh }).status, 0); for (const os of ['mac', 'linux', 'fedora', 'arch']) assert.match(undoScript(on(os, ['docker'])), /What stays on the disk: images, containers and volumes\./, os);
});
test('undo: the Python that uv fetched goes before uv, and apt-get says what else it takes', () => {
  const asks = new Map([['python', { range: '>=3.10,<3.15', from: 'TensorFlow' }]]); for (const os of ['fedora', 'arch']) { assert.deepEqual(undo(on(os, ['uv', 'jupyter'], { asks })).map(s => s.id), ['jupyter', 'python', 'uv']); assert.deepEqual(undo(on(os, ['uv', 'jupyter'])).map(s => s.id), ['jupyter', 'uv', 'python']); }
  assert.match(undoScript(on('linux', ['go'])), /^# apt-get also removes packages that came with others and that nothing needs any more/m); for (const os of ['mac', 'fedora', 'arch']) assert.doesNotMatch(undoScript(on(os, ['go'])), /apt-get/); assert.match(undoScript(on('linux', ['uv', 'poetry'])), /\n\[ -d "\$HOME\/\.local\/bin" \] \|\| echo 'If ~\/\.bashrc has this line, you can delete it: [^\n]+\necho 'Done\.'\n$/, 'other programs may stand in that folder');
});
test('undo: what a list of its maker needs from the same list is named too, and goes with it', () => {
  const p = on('mac', ['mongodb']), t = script(p); assert.match(t, /\|\| note mongodb\n {2}brew install mongodb\/brew\/mongodb-community mongodb\/brew\/mongodb-database-tools\n/); assert.match(t, /# A name with slashes comes from the list of its maker/); assert.doesNotMatch(script(on('mac', ['redis'])), /name with slashes/);
  assert.deepEqual([undo(p)[0].commands, undo(p)[0].here], [['brew services stop mongodb-community', 'brew uninstall mongodb/brew/mongodb-community mongodb/brew/mongodb-database-tools'], 'there mongodb/brew/mongodb-community']); assert.equal(known('mongodb-community'), 'mongodb');
});
test('undo: a tool that did not come in leaves no note behind', () => {
  const c = fake(); c.run(script(P)); fs.appendFileSync(path.join(c.home, NOTES), 'nginx\n'); assert.deepEqual(c.notes(), ['go', 'ffmpeg', 'nginx']); assert.match(c.run(undoScript(on('linux', ['nginx'])), ['--yes']), /nginx is not here/); assert.deepEqual(c.notes(), ['go', 'ffmpeg']);
});
test('undo: Fedora takes a package away by the name it was installed under', () => {
  const text = undoScript(on('fedora', ['kubectl'])), line = text.split('\n').find(l => l.startsWith('names()')); assert.match(text, /sudo dnf remove \$yes \$\(names kubernetes-client\)/); assert.doesNotMatch(undoScript(on('arch', ['kubectl'])), /names/);
  const rpm = 'rpm() { case "$*" in "-q git") return 0;; *kubernetes-client*) [ "$2" = --qf ] && { printf "kubernetes1.35-client\\n"; return 0; }; return 1;; *) echo "no package provides it"; return 1;; esac; }';
  const r = spawnSync('bash', ['-c', `${rpm}\n${line}\necho $(names git kubernetes-client nothing)`]); assert.equal(r.stdout.toString().trim(), 'git kubernetes1.35-client', r.stderr.toString());
});
