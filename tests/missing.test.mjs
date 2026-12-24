// A program that is not there answers with a message of the shell, and that message can hold the number that a script looks for.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { plan, script } from '../dev-env-ai/planner.js'; import { everyLine } from '../dev-env-ai/lines.js'; import { editorFiles } from '../dev-env-ai/tasks.js';

/** An empty computer with only these programs, made up. Each one writes what it was called with into a list. */
function computer(programs = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'missing-')), bin = path.join(home, 'bin'), log = path.join(home, 'log'); fs.mkdirSync(bin); const put = (n, text) => fs.writeFileSync(path.join(bin, n), `#!/bin/bash\n${text}\n`, { mode: 0o755 });
  for (const n of ['bash', 'mkdir', 'grep', 'head']) fs.symlinkSync(spawnSync('/bin/bash', ['-c', `command -v ${n}`], { encoding: 'utf8' }).stdout.trim(), path.join(bin, n));
  put('brew', `[ "$1" = list ] && exit 1; echo "$* ask:\${HOMEBREW_NO_ASK:-yes}" >> '${log}'`); for (const [n, text] of Object.entries(programs)) put(n, text);
  return text => { const f = path.join(home, 'setup.sh'); fs.writeFileSync(f, text); const r = spawnSync(path.join(bin, 'bash'), [f], { env: { PATH: bin, HOME: home }, encoding: 'utf8' }); return { ...r, asked: fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : [] }; };
}
const on = (os, asks) => plan({ tools: Object.keys(asks), asks: new Map(Object.entries(asks).map(([id, range]) => [id, { range, from: 'your request' }])) }, os);

test('no line of a tool counts as installed on an empty computer, wherever in the script the question stands', () => {
  const run = computer(); let n = 0;
  for (const os of ['mac', 'linux', 'fedora', 'arch']) {
    const all = everyLine().filter(l => l.os === os).map(l => ({ ...l, here: on(os, { [l.id]: l.line }).steps.find(s => s.id === l.id).here })).filter(l => l.here && !l.here.includes('java_home')); if (!all.length) continue;
    // Each question once on every line up to 60, because the shell names the line in its message.
    const r = run(Array.from({ length: 60 }, (x, i) => all.map(l => { n++; return `if ${l.here}; then echo "${os} ${l.id} ${l.line}, line ${i + 1}"; fi`; }).join('; ')).join('\n') + '\n'); assert.equal(r.stdout, '');
  }
  assert.ok(n > 1000, `${n} questions`);
});
test('a Python whose program has the number in its name is installed when it is missing, and left alone when it is there', () => {
  const sh = script(on('mac', { python: '3.14' })); assert.deepEqual(computer()(sh).asked, ['install python@3.14 ask:1']);
  const there = computer({ 'python3.14': 'echo Python 3.14.2' })(sh); assert.deepEqual(there.asked, []); assert.match(there.stdout, /Python 3\.14 is already installed/);
});
test('Java writes its version where others write their errors', () => {
  const sh = on('linux', { java: '17' }).steps.at(-1).here, ask = programs => computer(programs)(`${'\n'.repeat(16)}if ${sh}; then echo here; else echo missing; fi`).stdout.trim();
  assert.equal(ask({ java: 'echo \'openjdk version "17.0.12" 2024-07-16\' >&2', javac: 'true' }), 'here'); assert.equal(ask({}), 'missing');
});
test('Homebrew does not stop at every tool to ask, neither in the script nor in the tasks of VS Code', () => {
  const r = computer()(script(plan({ tools: ['go', 'redis'] }, 'mac'))); assert.equal(r.status, 0, r.stderr); assert.ok(r.asked.length >= 3 && r.asked.every(l => l.endsWith('ask:1')), r.asked.join('\n'));
  const task = JSON.parse(editorFiles({ tools: ['go'] })[0].text).tasks.find(t => t.label === 'Install Go'); assert.match(task.osx.command, /^export HOMEBREW_NO_ASK=1; /); assert.doesNotMatch(task.linux.command, /HOMEBREW/);
  assert.doesNotMatch(script(plan({ tools: ['go'] }, 'linux')), /HOMEBREW/);
});
test('Windows: what cmd says about a program that it does not know is no version', () => {
  const win = script(on('win', { node: '22', java: '21', python: '3.12' })); assert.match(win, /cmd \/c 'node --version 2>nul'/); assert.match(win, /cmd \/c 'java -version 2>&1'/); assert.match(win, /cmd \/c 'py -3\.12 --version 2>nul'/);
});
