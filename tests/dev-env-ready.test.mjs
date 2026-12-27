// The check of a project folder before somebody else gets it. All projects here are made up, and the keys belong to nobody.
import test from 'node:test'; import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process'; import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { dirname, join } from 'node:path';
import { asText, bare, envExample, ignorer, importsJs, importsPy, kept, listedPy, ready, secretsIn, settings, toRead } from '../dev-env-ai/ready.js';
import { readProject } from '../dev-env-ai/planner.js'; import { kind, sharing } from '../dev-env-ai/sentence.js'; import { example } from '../dev-env-ai/ready-example.js';
const KEY = ['sk', 'live', 'MadeUpKeyOfNobody42x'].join('_'), look = (files, more = {}) => ready({ files: Object.entries(files).map(([path, t]) => ({ path, size: t.length })), texts: new Map(Object.entries(files)), read: readProject(Object.entries(files).map(([path, text]) => ({ path, text }))), ...more }), ids = l => l.map(x => x.id), of = (r, id) => [...r.stop, ...r.look].find(x => x.id === id);

test('a project in order has nothing to put right', () => {
  const r = look({ 'package.json': '{"name":"lamp","engines":{"node":">=22"},"scripts":{"start":"node index.js"},"dependencies":{"express":"^5.0.0"}}', 'package-lock.json': '{}', 'index.js': "import express from 'express';\nimport { on } from './lib/on.js';\n", 'lib/on.js': 'export const on = 1;', '.gitignore': 'node_modules\n.env\n.DS_Store\n', 'README.md': '# Lamp\n\n```sh\nnpm install\nnpm start\n```\n', LICENSE: 'MIT' });
  assert.deepEqual([ids(r.stop), ids(r.look), r.make], [[], [], []]); assert.ok(r.fine.length >= 6);
});
test('the made-up folder of the page shows each kind of slip, and never the whole key', () => {
  const l = example(); assert.ok(l.every(f => f.webkitRelativePath.startsWith('lantern-shop/')));
  return Promise.all(l.map(async f => [f.webkitRelativePath.replace(/^[^/]+\//, ''), await f.text()])).then(x => {
    for (const el of [false, true]) { const r = look(Object.fromEntries(x), { name: 'lantern-shop', el }), text = JSON.stringify(r) + asText(r, 'lantern-shop', el); assert.deepEqual(ids(r.stop), ['secret', 'env', 'case', 'gone', 'npm', 'home', 'script']); assert.deepEqual(ids(r.look), ['lock', 'settings', 'version', 'windows', 'ignore', 'readme', 'licence']); assert.ok(!text.includes(KEY) && text.includes('sk_l…')); assert.ok(!text.includes('/ann/')); assert.deepEqual(of(r, 'npm').fix, ['npm install express']); assert.match(of(r, 'case').items[0].text, /src\/components\/Card\.jsx/); }
  });
});
test('secrets: real ones are found and hidden, names and examples are left alone', () => {
  const found = (t, path = 'a.js') => secretsIn(path, t).length;
  for (const t of [`const k = '${KEY}'`, "password: 'Tr0ub4dor&3xyz'", 'api_key = "9f8e7d6c5b4a3f2e1d0c9b8a"', "url = 'postgres://shop:Tr0ub4dor3xyz@db.lantern.internal/shop'", '-----BEGIN ' + 'PRIVATE KEY-----']) assert.equal(found(t), 1, t);
  for (const t of ["const KEY = '0dte:forward'", "key: 'fallbc-ticks-v1'", "password: 'your-password-here'", "apiKey: process.env.API_KEY", "token = 'loading the page'", "url = 'postgres://postgres:postgres@localhost/shop'", "secret: '${{ secrets.TOKEN }}'", "placeholder: 'password'"]) assert.equal(found(t), 0, t);
  const [x] = secretsIn('.env', 'SESSION_SECRET=q8Zk2LmX0vR7\n'); assert.deepEqual([x.line, x.what, x.value], [1, 'SESSION_SECRET', 'q8Zk…']);
});
test('imports: only what the code itself asks for', () => {
  const t = "import a from 'one';\n// import b from 'two';\n/* require('three') */\nconst s = `\nimport c from 'four';\n${require('five')}\n`;\nconst r = /['\"`]/g; const q = 'say import(\"six\") here';\nimport type { T } from 'seven';\nexport * from \"eight\";\nawait import('nine/sub');\n";
  assert.deepEqual(importsJs(t).filter(x => !x.type).map(x => x.name).sort(), ['eight', 'five', 'nine/sub', 'one']); assert.equal(importsJs(t).find(x => x.name === 'eight').line, 10); assert.equal(bare(t).length, t.length);
  assert.deepEqual(importsJs("<p>don't</p>\n<script setup>\nimport a from 'one';\n</script>\n<p>import b from 'two'</p>", 'a.vue').map(x => [x.name, x.line]), [['one', 3]]);
  const py = importsPy('"""import this\nfrom nowhere import nothing\n"""\nimport os, sys\nimport cv2 as c\nfrom flask import Flask\nfrom . import mine\ntry:\n    import ujson\nexcept ImportError:\n    ujson = None\n').map(x => x.name); assert.ok(py.includes('cv2') && py.includes('flask') && !py.includes('this') && !py.includes('nowhere') && !py.includes('ujson') && !py.includes('mine'));
});
test('Python: the name in the code and the name of the package may differ', () => {
  const r = look({ 'main.py': 'import cv2\nimport yaml\nimport flask\nimport zzunknown\nimport json\nfrom shop import x\n', 'shop/__init__.py': 'x = 1\n' }); assert.deepEqual(ids(r.stop), ['list']); const f = r.make.find(x => x.path === 'requirements.txt').text; assert.match(f, /^flask$/m); assert.match(f, /^opencv-python$/m); assert.match(f, /^PyYAML$/im); assert.match(f, /^# zzunknown:/m); assert.doesNotMatch(f, /json|shop/);
  const s = look({ 'main.py': 'import cv2\nimport yaml\nimport requests\n', 'requirements.txt': 'opencv-python-headless>=4\npyyaml\n' }); assert.deepEqual(of(s, 'pip').items.map(x => x.text), ['requests']); assert.deepEqual(of(s, 'pip').fix, ['python -m pip install requests']);
  assert.ok(listedPy(new Map([['pyproject.toml', '[project]\ndependencies = [\n  "uvicorn[standard]>=0.30",\n  "httpx",\n]\n']])).has('httpx')); const only = look({ 'main.py': 'import os\n', 'tests/test_main.py': 'import pytest\n', 'requirements.txt': 'flask\n' }); assert.ok(!ids(only.stop).includes('pip') && ids(only.look).includes('pip'));
});
test('notebooks, names that a framework answers itself, aliases and projects inside a project', () => {
  const nb = look({ 'a.ipynb': JSON.stringify({ cells: [{ cell_type: 'markdown', source: ['import nothing'] }, { cell_type: 'code', source: ['%pip install x\n', 'import pandas as pd\n', "print('import that')"] }] }) }); assert.deepEqual(of(nb, 'list').items.map(x => [x.text, x.line]), [['pandas', 0]]);
  const next = look({ 'package.json': '{"dependencies":{"next":"15","react":"19"}}', 'tsconfig.json': '{ // c\n"compilerOptions":{"paths":{"@/*":["./src/*"]}} }', 'src/a.tsx': "import x from '@/b';\nimport 'server-only';\nimport Link from 'next/link';\nexport default () => <p>Don't import a from 'b'</p>;\n", 'src/b.ts': '1' }); assert.ok(!of(next, 'npm'));
  const mono = look({ 'package.json': '{"private":true,"workspaces":["packages/*"],"devDependencies":{"vitest":"3"}}', 'pnpm-lock.yaml': '', 'packages/a/package.json': '{"name":"@shop/a"}', 'packages/a/i.ts': "import '@shop/b';\nimport 'vitest';\nimport axios from 'axios';", 'packages/b/package.json': '{"name":"@shop/b"}' }); assert.deepEqual(of(mono, 'npm').fix, ['cd packages/a && pnpm add axios']);
});
test('settings: what the code cannot do without comes first, and a secret default is not copied', () => {
  const l = settings(new Map([['a.js', "const u = process.env.DB_URL;\nconst p = process.env.PORT || 3000;\nif (process.env.DEBUG_SHOP) x();\nconst { MAIL, FROM_NAME = 'Ann' } = process.env;\nconst n = process.env.NODE_ENV;\nconst t = `\nprocess.env.IN_A_TEXT to fill in\n`;"], ['b.py', 'import os\nT = os.environ["BOT_TOKEN"]\nL = os.getenv("LEVEL", "info")\n'], ['config/mail.php', "'url' => env('MAIL_URL'),"]]));
  assert.deepEqual(l.map(x => [x.name, x.free, x.value]), [['BOT_TOKEN', false, ''], ['DB_URL', false, ''], ['MAIL', false, ''], ['DEBUG_SHOP', true, ''], ['FROM_NAME', true, 'Ann'], ['LEVEL', true, 'info'], ['MAIL_URL', true, ''], ['PORT', true, '3000']]); const t = envExample(l); assert.match(t, /^DB_URL=$/m); assert.match(t, /^# PORT=3000$/m);
  const r = look({ 'a.js': 'f(process.env.DB_URL, process.env.MAIL)', '.env.example': 'DB_URL=\n' }); assert.deepEqual(of(r, 'settings').items.map(x => x.text), ['MAIL']); assert.ok(r.make.find(x => x.path === '.env.example').add);
});
test('.gitignore, compared with Git itself, and the list of files that Git keeps', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ready-')), git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' } });
  try {
    const files = ['a.log', 'keep.log', 'src/a.log', 'dist/x.js', 'src/dist/y.js', 'out/deep/z.txt', 'docs/a.md', 'docs/b/c.md', 'node_modules/p/i.js', 'app/one.tmp', 'app/two.txt', 'app/sub/two.txt', 'file with space.txt', 'Ελλάδα.txt', '.env', '.env.example', 'a/very/long/path/that/goes/on/and/on/for/a/while/so/that/the/entry/has/another/length/of/padding.txt'], put = (p, t = 'x\n') => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), t); };
    const rules = '# a comment\n*.log\n!keep.log\n/dist\nout/\ndocs/**/c.md\nnode_modules\n.env\n', inner = '*.tmp\n/two.txt\n'; for (const f of files) put(f); put('.gitignore', rules); put('app/.gitignore', inner); git('init', '-q'); git('add', '-A');
    const real = new Set(git('-c', 'core.quotepath=off', 'ls-files').trim().split('\n')), out = ignorer([{ path: '.gitignore', text: rules }, { path: 'app/.gitignore', text: inner }]); for (const f of files) assert.equal(out(f), !real.has(f), f);
    for (const v of ['2', '4']) { git('update-index', '--index-version', v); assert.deepEqual([...kept(new Uint8Array(readFileSync(join(dir, '.git/index'))))].sort(), [...real].sort(), `index version ${v}`); }
  } finally { rmSync(dir, { recursive: true, force: true }); }
  assert.equal(kept(new Uint8Array(20)), null); assert.equal(kept(new Uint8Array(0)), null);
});
test('what git keeps is judged by its own list: folders of packages, the .env file and very large files', () => {
  const files = { 'index.html': '<link rel="stylesheet" href="Style.css"><a href="https://a.example/B.css">', 'style.css': 'p{}', '.gitignore': 'node_modules\n.env\n', '.env': 'A=1', 'node_modules/p/index.js': '1' }, r = look(files, { git: new Set(['index.html', 'style.css', '.env', 'node_modules/p/index.js']) });
  assert.deepEqual(ids(r.stop), ['env', 'heavy', 'case']); assert.deepEqual(of(r, 'heavy').fix, ['git rm -r --cached node_modules']); assert.deepEqual(of(r, 'env').fix, ['git rm --cached .env']); assert.ok(!ids(look(files, { git: new Set(['index.html', 'style.css']) }).stop).some(x => /env|heavy/.test(x)));
  const big = n => ready({ files: [{ path: 'film.mp4', size: n * 1048576 }], texts: new Map() }); assert.ok(ids(big(101).stop).includes('large')); assert.ok(ids(big(60).look).includes('large')); assert.ok(!of(big(49), 'large'));
});
test('a README and a .gitignore are drafted from the project', () => {
  const r = look({ 'package.json': '{"name":"lamp","description":"Lights up.","scripts":{"dev":"vite","test":"node --test"},"dependencies":{"vite":"^7.0.0"}}', 'pnpm-lock.yaml': 'lockfileVersion: 9', 'a.js': 'f(process.env.SHOP_URL)' }), f = r.make.find(x => x.path === 'README.md'); assert.match(f.text, /^# lamp\n\nLights up\./); assert.match(f.text, /pnpm install\npnpm dev/); assert.match(f.text, /cp \.env\.example \.env/); assert.match(r.make.find(x => x.path === '.gitignore').text, /^node_modules\/$/m);
  const g = look({ 'README.md': '# lamp\nNice.', 'a.py': 'print(1)' }).make.find(x => x.path === 'README.md'); assert.ok(g.add && !g.text.startsWith('# lamp')); assert.match(look({ 'index.html': '<p>hi' }).make.find(x => x.path === 'README.md').text, /Open `index\.html` in a browser/); assert.match(look({ 'app/run.py': 'import flask\nif __name__ == "__main__":\n    x()' }).make.find(x => x.path === 'README.md').text, /- Python[^]*\npython app\/run\.py\n/);
});
test('folders of others are not read, and a very long list has an end', () => {
  const l = toRead([{ path: 'a.js', size: 5 }, { path: 'node_modules/p/i.js', size: 5 }, { path: 'photo.jpg', size: 5 }, { path: '.gitignore', size: 5 }]); assert.deepEqual(l.read.sort(), ['.gitignore', 'a.js']); const many = toRead(Array.from({ length: 50 }, (_, i) => ({ path: `f${i}.js`, size: 10 })), { most: 20 }); assert.deepEqual([many.read.length, many.left], [20, 30]);
});
test('the question whether a project is fit for others has its own answer', () => {
  for (const q of ['is my project ready to share', 'does my project run on another computer', 'works on my machine', 'are there any passwords in my code', 'what should I check before pushing to github', 'τι να ελέγξω πριν ανεβάσω το project', 'θα τρέξει το project μου σε άλλον υπολογιστή;', 'έχει κωδικούς μέσα ο κώδικάς μου', 'how do i write a readme']) assert.equal(kind(q), 'share', q);
  for (const [q, k] of [['push my project to github', 'job'], ['undo my last commit', 'job'], ['i committed a password', 'job'], ['A Django app that runs on another port', 'wish'], ['React and Node', 'wish']]) { assert.equal(kind(q), k, q); assert.ok(!sharing(q), q); }
});
