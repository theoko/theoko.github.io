import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { BRINGS, WITH, inside } from '../dev-env-ai/tailwind.js'; import { START, begin, forSystem, typing } from '../dev-env-ai/start.js'; import { STACKS } from '../dev-env-ai/registry.js'; import { OS } from '../dev-env-ai/planner.js'; import { wish } from '../dev-env-ai/wish.js'; import { settle } from '../dev-env-ai/frameworks.js'; import { editorFiles } from '../dev-env-ai/tasks.js';
import { PAIRS, building, paired } from '../scripts/lib/pairs.mjs';
const go = text => { const d = wish(text), a = inside({ ...d, stacks: settle(d.stacks, d.named).stacks }); return { ...a, ...begin(a.stacks, a.tools) }; }, names = r => r.stacks.map(s => s.name).join(), all = r => r.project.map(c => forSystem(c, 'mac')).join('\n');

test('tailwind: alone it is a project of its own, and next to a framework it goes into that one', () => {
  const alone = go('tailwind'); assert.equal(names(alone), 'Tailwind CSS'); assert.match(all(alone), /npm install vite tailwindcss @tailwindcss\/vite/); assert.deepEqual(alone.starts[0].files.map(f => f.path), ['vite.config.mjs', 'style.css', 'index.html']); assert.deepEqual(alone.notes, []);
  const r = go('React with Tailwind CSS'); assert.equal(names(r), 'React'); assert.doesNotMatch(all(r), /npm init/); assert.deepEqual(typing(r.starts[0], 'mac'), ['cd my-app', 'npm install', 'npm install tailwindcss @tailwindcss/vite', 'npm run dev']); assert.deepEqual(r.starts[0].files.map(f => f.path), ['my-app/vite.config.ts', 'my-app/src/index.css']); assert.match(r.starts[0].says, /className="/);
  assert.match(go('vue tailwind').starts[0].says, / class="/); assert.match(all(go('svelte and tailwind')), /--add tailwindcss=plugins:none/); assert.doesNotMatch(all(go('svelte and tailwind')), /--no-add-ons/); assert.match(all(go('svelte')), /--no-add-ons/);
  assert.deepEqual(START.React[0].files, undefined, 'the start without Tailwind stays as it was');
});
test('tailwind: a framework that has it already is only told so, and one that it has no way into here leaves it a project of its own', () => {
  for (const n of BRINGS) { const r = go(`${n} with tailwind`); assert.equal(names(r), n); assert.match(r.notes[0], new RegExp(`^A new project of ${n.replace('.', '\\.')} has Tailwind CSS in it already\\.`)); }
  assert.ok(!go('phoenix with tailwind').tools.includes('node'), 'nothing needs Node.js then'); assert.equal(go('react with tailwind').why.get('node'), 'React'); assert.equal(go('tailwind').why.get('node'), 'Tailwind CSS'); assert.ok(go('laravel with tailwind').tools.includes('node')); assert.ok(go('phoenix with tailwind and node').tools.includes('node'), 'somebody asked for it');
  const d = go('Django and tailwind'); assert.equal(names(d), 'Tailwind CSS,Django'); assert.match(d.notes[0], /project of its own here.*Django/);
});
test('tailwind: an old version of a framework does not get what only the new one can do', () => {
  assert.equal(names(go('Angular 19 with tailwind')), 'Tailwind CSS,Angular'); assert.equal(names(go('Angular 21 with tailwind')), 'Angular'); assert.equal(names(go('vue 2 with tailwind')), 'Tailwind CSS,Vue'); assert.equal(names(go('vue 3 with tailwind')), 'Vue');
});
test('tailwind: with several frameworks each file goes into the folder that its project has', () => {
  const r = go('React, Laravel and tailwind'), s = r.starts.find(x => x.name === 'React'); assert.equal(s.in, 'react-app'); assert.ok(s.files.every(f => f.path.startsWith('react-app/'))); assert.match(all(r), /laravel-app/);
  const m = go('mern with tailwind'); assert.deepEqual(m.starts.map(x => x.files.map(f => f.path).join()), ['client/vite.config.ts,client/src/index.css', 'server.js']);
  assert.match(go('three.js with tailwind').starts[0].files.at(-1).text, /<\/title>\n<link rel="stylesheet" href="\/style\.css">\n/);
});
test('tailwind: each pair is one project, its files lie where its commands made a folder, and the installs try every one', () => {
  assert.deepEqual([...PAIRS].sort(), [...Object.keys(WITH), ...BRINGS].sort()); assert.equal(new Set(PAIRS).size, PAIRS.length);
  for (const n of PAIRS) { const s = STACKS.find(x => x.name === n), p = paired(s, s.tools); assert.equal(p.name, n); assert.ok(building(n).length); for (const x of begin([p]).starts) for (const f of x.files) if (x.in) assert.ok(f.path.startsWith(`${x.in}/`), `${n}: ${f.path}`); for (const sys of Object.keys(OS)) for (const c of typing(begin([p]).starts[0], sys)) assert.ok(c); }
});
const tasks = r => editorFiles({ tools: r.tools, project: r.project, begin: r.starts });
test('tailwind: the tasks of VS Code keep a file for a folder that is not there yet, and only the one that is run is said to be run', () => {
  const l = tasks(go('React with tailwind')); assert.match(l.find(f => f.path === '.vscode/new/my-app/vite.config.ts').about, /puts it at my-app\/vite\.config\.ts\.$/); assert.ok(!l.some(f => f.path.startsWith('my-app/')), 'npm create wants an empty folder');
  assert.deepEqual(tasks(go('axum')).map(f => f.path).filter(p => /main/.test(p)), ['src/main.rs']); assert.match(tasks(go('tailwind')).find(f => f.path === 'style.css').about, /needs it/); assert.ok(tasks(go('hugo')).some(f => f.path === '.vscode/new/my-app/layouts/index.html'));
  const p = go('pygame'); assert.match(editorFiles({ tools: p.tools, project: p.project, begin: p.starts }).find(f => f.path === 'game.py').about, /runs this file/);
});
test('tailwind: “Create the project” makes the project first, then puts the files over its own, then installs', { skip: process.platform === 'win32' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tasks-')), l = tasks(go('astro with tailwind')); for (const f of l) { fs.mkdirSync(path.dirname(path.join(dir, f.path)), { recursive: true }); fs.writeFileSync(path.join(dir, f.path), f.text); }
  // A stand-in for npm that refuses a folder with something in it, as the real one does.
  fs.mkdirSync(path.join(dir, 'bin')); fs.writeFileSync(path.join(dir, 'bin/npm'), '#!/bin/sh\necho "$1 in $(basename "$PWD")" >> "$SAID"\nif [ "$1" = create ]; then [ -e my-app ] && exit 9; mkdir -p my-app/src/pages && echo old > my-app/src/pages/index.astro && echo old > my-app/astro.config.mjs; fi\nexit 0\n', { mode: 0o755 });
  const t = JSON.parse(l[0].text).tasks.find(x => x.label === 'Create the project'), r = spawnSync('bash', ['-c', t.linux.command], { cwd: dir, encoding: 'utf8', env: { ...process.env, SAID: path.join(dir, 'said'), PATH: `${path.join(dir, 'bin')}:${process.env.PATH}` } }); assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(path.join(dir, 'my-app/astro.config.mjs'), 'utf8'), /tailwindcss\(\)/); assert.match(fs.readFileSync(path.join(dir, 'my-app/src/pages/index.astro'), 'utf8'), /global\.css/); assert.equal(fs.readFileSync(path.join(dir, 'my-app/src/styles/global.css'), 'utf8'), '@import "tailwindcss";\n');
  assert.equal(fs.readFileSync(path.join(dir, 'said'), 'utf8'), 'create in ' + path.basename(dir) + '\ninstall in my-app\ninstall in my-app\n'); assert.match(t.windows.command, /Copy-Item '\.vscode\\new\\my-app\\astro\.config\.mjs' 'my-app\\astro\.config\.mjs'/); fs.rmSync(dir, { recursive: true });
});
