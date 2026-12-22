import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { editorFiles, putInto } from '../dev-env-ai/tasks.js'; import { readProject } from '../dev-env-ai/planner.js'; import { STACKS, TOOLS } from '../dev-env-ai/registry.js';
const project = files => ({ ...readProject(files), real: true }), read = x => JSON.parse(editorFiles(x)[0].text), task = (j, label) => j.tasks.find(t => t.label === label), SYSTEMS = ['osx', 'windows', 'linux'];
const web = [{ path: 'requirements.txt', text: 'django\npytest\n' }, { path: 'web/package.json', text: '{"scripts":{"test":"vitest","dev":"vite"}}' }];

test('the plan as tasks: every step on every system, in the order in which they need each other', () => {
  const j = read({ tools: ['typescript', 'postgres'] }), all = task(j, 'Set up this computer'); assert.equal(j.version, '2.0.0'); assert.equal(all.dependsOrder, 'sequence'); assert.deepEqual(all.dependsOn, ['Check the package manager', 'Install Node.js LTS', 'Install TypeScript', 'Install PostgreSQL', 'Look for every tool']);
  for (const n of all.dependsOn) for (const s of SYSTEMS) assert.ok(task(j, n)[s].command, `${n} on ${s}`); const node = task(j, 'Install Node.js LTS'); assert.match(node.osx.command, /brew install node; fi$/); assert.match(node.windows.command, /winget install --source winget --exact --id OpenJS\.NodeJS\.LTS/); assert.match(node.linux.command, /^if command -v apt-get [^;]+; then .*sudo apt-get install -y nodejs npm curl && sudo npm install -g n && sudo n lts; fi; elif command -v dnf /);
  assert.ok(!j.tasks.some(t => /the project/.test(t.label))); assert.deepEqual(editorFiles({ tools: [] }), []);
});
test('no command holds what VS Code or its PowerShell line would read in another way', () => {
  for (const x of [{ tools: TOOLS.map(t => t.id) }, ...STACKS.map(s => ({ tools: s.tools, project: s.project })), project(web)]) { const text = editorFiles(x)[0].text; assert.ok(!text.includes('${'), 'VS Code replaces ${…} itself'); for (const t of JSON.parse(text).tasks) if (t.windows) assert.ok(!t.windows.command.includes('"'), `${t.label}: ${t.windows.command}`); }
});
test('a project adds its packages, its checks and its start, each in the right folder', () => {
  const x = project(web), [f, ext] = editorFiles(x), j = JSON.parse(f.text); assert.deepEqual(f.main, ['Set up this computer', 'Install the project', 'Check the project', 'Start the project']); assert.deepEqual(JSON.parse(ext.text), { recommendations: ['ms-python.python'] });
  assert.equal(task(j, 'Install the project').linux.command, 'python3 -m venv .venv && source .venv/bin/activate && (cd "web" && npm install) && pip install -r requirements.txt'); assert.match(task(j, 'Install the project').windows.command, /python -m venv \.venv; & \.\\\.venv\\Scripts\\Activate\.ps1; Push-Location 'web'; npm install; if \(\$LASTEXITCODE\) \{ exit \$LASTEXITCODE \}; Pop-Location; pip install/);
  assert.equal(task(j, 'Check: python -m pytest').osx.command, 'source .venv/bin/activate && python -m pytest'); assert.equal(task(j, 'Check: npm run test (web)').osx.command, 'cd "web" && npm run test'); assert.deepEqual(task(j, 'Check the project').group, { kind: 'test', isDefault: true }); assert.equal(j.tasks.filter(t => t.group?.kind === 'test').length, 1);
  const start = task(j, 'Start the project'); assert.deepEqual(start.dependsOn, ['Start: python manage.py runserver', 'Start: npm run dev (web)']); assert.equal(start.dependsOrder, undefined, 'side by side'); assert.ok(start.dependsOn.every(n => task(j, n).isBackground));
  assert.match(task(read({ tools: ['python'], project: ['VENV', 'pip install "fastapi[standard]"'] }), 'Create the project').windows.command, /pip install 'fastapi\[standard\]'; /);
  assert.deepEqual(editorFiles(project([{ path: 'package.json', text: '{"scripts":{"start":"node .","test":"node --test"}}' }]))[0].main, ['Set up this computer', 'Install the project', 'Check: npm run test', 'Start: npm run start']);
});
test('a folder with unusual signs in its name gives no command', () => { const t = editorFiles(project([{ path: '$(touch x)/package.json', text: '{"scripts":{"test":"x","dev":"y"}}' }]))[0].text; assert.ok(!t.includes('touch')); assert.ok(t.includes('Install Node.js LTS')); });
test('the commands work in a real shell: what is there is skipped, what is missing is installed, and a failure is passed on', { skip: process.platform === 'win32' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tasks-')), bin = path.join(dir, 'bin'), log = path.join(dir, 'log'); fs.mkdirSync(bin); const put = (n, s) => fs.writeFileSync(path.join(bin, n), '#!/bin/bash\n' + s + '\n', { mode: 0o755 });
  try {
    put('node', 'echo v24.1.0'); put('brew', `echo "$@" >> ${log}; [ "$2" != redis ]`); const j = read({ tools: ['node', 'sqlite', 'redis'] }), run = n => spawnSync('/bin/bash', ['-c', task(j, n).osx.command], { env: { PATH: bin, HOME: dir }, encoding: 'utf8' });
    let r = run('Check the package manager'); assert.equal(r.status, 0, r.stderr); r = run('Install Node.js LTS'); assert.deepEqual([r.status, r.stdout], [0, 'Node.js LTS is already here\nv24.1.0\n']); assert.ok(!fs.existsSync(log));
    r = run('Install SQLite'); assert.equal(r.status, 0, r.stderr); assert.equal(fs.readFileSync(log, 'utf8'), 'install sqlite\n'); r = run('Install Redis'); assert.notEqual(r.status, 0); assert.ok(!fs.readFileSync(log, 'utf8').includes('services'), 'a failed install starts nothing');
    r = run('Look for every tool'); assert.equal(r.status, 1); assert.equal(r.stdout, 'here: Node.js LTS\nMISSING: SQLite\nMISSING: Redis\n'); fs.rmSync(path.join(bin, 'brew')); r = run('Check the package manager'); assert.equal(r.status, 1); assert.match(r.stdout, /https:\/\/brew\.sh/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('saving into a folder never replaces a file that is there', async () => {
  const gone = () => Object.assign(new Error('no'), { name: 'NotFoundError' }), folder = (o = {}) => ({ o, async getDirectoryHandle(n, x) { if (!o[n]) { if (!x?.create) throw gone(); o[n] = folder(); } return o[n]; }, async getFileHandle(n, x) { if (!(n in o)) { if (!x?.create) throw gone(); o[n] = ''; } return { createWritable: async () => ({ write: async t => { o[n] = t; }, close: async () => {} }) }; } });
  const dir = folder({ '.vscode': folder({ 'tasks.json': 'mine' }) }), r = await putInto(dir, [{ path: '.vscode/tasks.json', text: 'a' }, { path: '.vscode/extensions.json', text: 'b' }, { path: 'compose.yaml', text: 'c' }]);
  assert.deepEqual(r, { put: ['.vscode/extensions.json', 'compose.yaml'], kept: ['.vscode/tasks.json'] }); assert.equal(dir.o['.vscode'].o['tasks.json'], 'mine'); assert.equal(dir.o['.vscode'].o['extensions.json'], 'b'); assert.equal(dir.o['compose.yaml'], 'c');
  await assert.rejects(putInto({ getFileHandle: async () => { throw Object.assign(new Error('blocked'), { name: 'NotAllowedError' }); } }, [{ path: 'a', text: '' }]), /blocked/);
});
