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
  for (const system of ['linux', 'fedora', 'arch']) { const text = undoScript(on(system)); assert.match(text, /Python 3 stays, because the system needs it/); assert.match(text, /Perl stays/); for (const l of text.split('\n').filter(l => /apt-get remove|dnf remove|pacman -Rs/.test(l))) assert.doesNotMatch(l.replace(/^\s*sudo/, ''), / (python3?|perl|curl|sudo|base-devel|bash|pipx|python-pipx)( |$)/, l); }
  assert.match(undoScript(on('arch')), /C and C\+\+ compiler stays/); assert.match(undoScript(on('mac')), /C and C\+\+ compiler stays, because Homebrew needs it/);
});
test('undo: the only folder it deletes is the one of n, and it asks before each tool', () => {
  for (const system of Object.keys(OS)) { const t = undoScript(on(system)); assert.deepEqual([...new Set([...t.matchAll(/\brm -\S+ \S+/g)].map(m => m[0]))].sort(), { linux: ['rm -rf /usr/local/n'], arch: ['rm -f /etc/php/conf.d/databases.ini'] }[system] || []); assert.equal((t.match(system === 'win' ? /\(Wanted '/g : /^(?:el)?if wanted /gm) || []).length, undo(on(system)).filter(s => !s.stays).length); }
  for (const system of ['mac', 'linux', 'fedora', 'arch']) { const r = spawnSync('bash', ['-n'], { input: undoScript(on(system)) }); assert.equal(r.status, 0, r.stderr.toString()); }
});

// The two scripts against a make-believe Ubuntu: programs that only write down that they were called. The path holds nothing else but these small helpers, so that a Go of the real computer does not count.
const HELP = ['bash', 'cat', 'chmod', 'dirname', 'grep', 'mkdir', 'mv', 'rm', 'sed', 'tee', 'touch', 'uname'];
const fake = (here = []) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'undo-')), bin = path.join(home, 'bin'), put = (n, text) => fs.writeFileSync(path.join(bin, n), '#!/bin/bash\n' + text, { mode: 0o755 }); fs.mkdirSync(bin); fs.mkdirSync(path.join(home, 'pkg')); for (const [p, b] of here) { fs.writeFileSync(path.join(home, 'pkg', p), ''); put(b, 'true'); }
  for (const n of HELP) fs.symlinkSync(['/usr/bin', '/bin'].map(d => path.join(d, n)).find(f => fs.existsSync(f)), path.join(bin, n));
  put('sudo', '"$@"'); put('apt-get', `echo "apt-get $*" >> "$HOME/log"; mode=$1; shift; for p in "$@"; do case $p in -*) ;; *) case $mode in install) touch "$HOME/pkg/$p"; [ $p = golang-go ] && p=go; printf '#!/bin/bash\\n' > "$HOME/bin/$p"; chmod +x "$HOME/bin/$p";; remove) rm -f "$HOME/pkg/$p"; [ $p = golang-go ] && p=go; rm -f "$HOME/bin/$p";; esac;; esac; done; true`); put('dpkg-query', 'for p; do :; done; [ -e "$HOME/pkg/$p" ] && echo "ii "');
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
test('undo: the setup script for Homebrew does not note what was in its list before', () => { const t = script(on('mac', ['postgres'])); assert.match(t, /^ {2}brew list postgresql@17 >\/dev\/null 2>&1 \|\| note postgres\n {2}brew install postgresql@17$/m); assert.match(script(on('win', ['git'])), /if \(-not \$LASTEXITCODE\) \{ Note 'git' \}/); });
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
