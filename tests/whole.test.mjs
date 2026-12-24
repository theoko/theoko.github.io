// Tools of which a computer has only a part: a Python that cannot make an environment, a Node.js without npm.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { plan, script } from '../dev-env-ai/planner.js'; import { probe } from '../dev-env-ai/doctor.js'; import { editorFiles } from '../dev-env-ai/tasks.js'; import { whole } from '../dev-env-ai/whole.js'; import { explain } from '../dev-env-ai/errors.js';

/** A folder of made-up programs, the only ones that a script finds beside those of a bare shell. */
function computer(programs) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'whole-')), bin = path.join(home, 'bin'), log = path.join(home, 'log'); fs.mkdirSync(bin); const put = (n, text) => fs.writeFileSync(path.join(bin, n), `#!/bin/bash\n${text}\n`, { mode: 0o755 });
  for (const n of ['bash', 'mkdir', 'grep', 'head', 'uname', 'tr']) fs.symlinkSync(spawnSync('/bin/bash', ['-c', `command -v ${n}`], { encoding: 'utf8' }).stdout.trim(), path.join(bin, n));
  put('sudo', `echo "$*" >> '${log}'`); put('dpkg', `[ "$1" = -s ] && [ -e '${bin}/of-'"$2" ]`); for (const [n, text] of Object.entries(programs)) put(n, text);
  return { run: text => { const r = spawnSync(path.join(bin, 'bash'), ['-c', text], { env: { PATH: bin, HOME: home }, encoding: 'utf8' }); return { ...r, asked: fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : [], noted: fs.existsSync(path.join(home, '.dev-env-ai/installed')) }; } };
}
const HALF = { python3: '[ "$1" = --version ] && echo Python 3.12.3', 'of-python3': '' }, WHOLE = { python3: 'echo Python 3.12.3' }, APT = 'apt-get install -y python3 python3-venv python3-pip';

test('Ubuntu brings a Python that cannot make an environment: the script adds the missing part, and does not note a Python that was there', () => {
  const sh = script(plan({ tools: ['python'] }, 'linux')), half = computer(HALF).run(sh), full = computer(WHOLE).run(sh), none = computer({}).run(sh);
  assert.equal(half.status, 0, half.stderr); assert.ok(half.asked.includes(APT)); assert.equal(half.noted, false, 'the way back must not offer to take it away'); assert.doesNotMatch(half.stdout, /already installed/);
  assert.match(full.stdout, /Python 3 is already installed/); assert.ok(!full.asked.includes(APT)); assert.ok(none.asked.includes(APT)); assert.equal(none.noted, true);
});
test('the answer of the computer names a tool only when all of it is there', () => {
  const ask = programs => computer(programs).run(probe('linux', ['python', 'node'])).stdout; assert.match(ask({ ...WHOLE, node: 'echo v22.1.0', npm: 'echo 10' }), /python: 3\.12\.3\nnode: 22\.1\.0/); assert.doesNotMatch(ask({ ...HALF, node: 'echo v18.19.1' }), /python|node/);
});
test('the tasks of VS Code look for the parts too, and no condition has a sign that they or a pipe would trip over', () => {
  const { tasks } = JSON.parse(editorFiles({ tools: ['node'] })[0].text), t = tasks.find(x => /^Install Node/.test(x.label)); assert.match(JSON.stringify(t.linux || t), /command -v npm/);
  for (const id of ['python', 'node', 'java', 'cpp', 'perl', 'php', 'ruby', 'haskell', 'lua']) for (const s of ['mac', 'linux', 'fedora', 'arch']) { const c = whole(id, s); assert.doesNotMatch(c.replace(/'[^']*'/g, '').replaceAll(' || ', ' or '), /["$|`]/, `${id} ${s}`); if (c) assert.equal(spawnSync('/bin/bash', ['-n', '-c', `if ${c}; then :; fi`]).status, 0); } assert.equal(whole('python', 'win'), ''); assert.equal(whole('git', 'linux'), '');
});
test('a named Java counts only with its compiler, and a PHP of any version only with its extensions', () => {
  const of = (id, range, from) => plan({ tools: [id], asks: new Map([[id, { range, from }]]) }, 'linux').steps[0], s = of('java', '21', 'pom.xml'), php = of('php', '^8.2', 'Laravel 11'); assert.ok(php.loose); assert.equal(php.here, whole('php', 'linux')); assert.ok(php.parts); assert.equal(of('node', '22', '.nvmrc').parts, undefined);
  assert.match(s.here, /21.*java -version.* && command -v javac /);
});
test('the message of Python about its missing part is known', () => {
  const [x] = explain('The virtual environment was not created successfully because ensurepip is not\navailable.  On Debian/Ubuntu systems, you need to install the python3-venv\npackage using the following command.\n\n    apt install python3.12-venv\n', 'linux'); assert.equal(x.title, 'This Python cannot make an environment'); assert.deepEqual(x.steps.map(s => s.cmd), ['sudo apt-get install -y python3-venv python3-pip', 'python3 -m venv --clear .venv\nsource .venv/bin/activate']);
});
test('Arch keeps cpanm in a folder that an open terminal does not look into, so the script looks there itself', () => {
  assert.ok(whole('perl', 'arch').endsWith('{ command -v cpanm >/dev/null 2>&1 || [ -x /usr/bin/vendor_perl/cpanm ]; }')); assert.doesNotMatch(whole('perl', 'linux'), /vendor_perl/);
  const says = programs => computer({ pacman: 'exit 1', perl: 'echo v5.44.0', ...programs }).run(`if ${whole('perl', 'arch')}; then echo here; else echo missing; fi`).stdout.trim(); assert.equal(says({ cpanm: 'true' }), 'here'); if (!fs.existsSync('/usr/bin/vendor_perl/cpanm')) assert.equal(says({}), 'missing');
});
