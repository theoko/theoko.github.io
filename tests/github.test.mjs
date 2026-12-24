import test from 'node:test'; import assert from 'node:assert/strict';
import { address, clone, readRepo, wanted } from '../dev-env-ai/github.js'; import { readProject } from '../dev-env-ai/planner.js';
// The projects and files in this file are made up.
const tree = (l, o = {}) => ({ tree: l.map(([path, size = 10]) => ({ path, size, type: 'blob' })).concat({ path: 'web', type: 'tree' }), truncated: false, ...o });
const site = (files, { status = 200, extra = {} } = {}) => { const asked = []; return { asked, get: async url => { asked.push(url); if (url.startsWith('https://api.github.com/')) return { ok: status === 200, status, json: async () => tree(Object.entries(files).map(([p, t]) => [p, t.length]), extra) }; const p = decodeURIComponent(url.split('/').slice(6).join('/')); return p in files ? { ok: true, status: 200, text: async () => files[p] } : { ok: false, status: 404 }; } }; };
test('github: an address in any of its forms, and nothing that is not one', () => {
  for (const t of ['github.com/example/shop', 'https://github.com/example/shop.git', 'git@github.com:example/shop.git', 'git clone https://github.com/example/shop', 'https://www.github.com/example/shop/issues/3', 'example/shop']) assert.deepEqual(address(t), { owner: 'example', repo: 'shop', ref: '' }, t);
  for (const t of ['https://github.com/example/shop/tree/dev/src', 'example/shop/tree/dev']) assert.equal(address(t).ref, 'dev'); assert.equal(address('github.com/a/b/tree/100%').ref, '100%', 'a % that is no code is a sign like any other'); for (const t of ['hello world', 'https://gitlab.example/a/b', 'https://github.com/example', '../shop', 'a/..', 'github.com/a/b/tree/x;rm', 'github.com/a$(x)/b', '']) assert.equal(address(t), null, t);
  assert.deepEqual(clone({ owner: 'example', repo: 'shop', ref: 'dev' }), ['git clone --branch dev https://github.com/example/shop.git', 'cd shop']);
});
test('github: files near the top come first, and samples count only when there is nothing else', () => {
  const w = wanted([['web/package.json'], ['package.json'], ['examples/a/package.json'], ['node_modules/x/package.json'], ['src/index.js'], ['README.md'], ['docs/setup.md'], ['CONTRIBUTING.md']].map(([path]) => ({ path, size: 5 })));
  assert.deepEqual(w.files.map(x => x.path), ['package.json', 'web/package.json']); assert.equal(w.aside, 1); assert.deepEqual(w.guides, ['docs/setup.md', 'CONTRIBUTING.md', 'README.md']);
  assert.equal(wanted([{ path: 'examples/a/package.json', size: 5 }]).files.length, 1); const many = wanted(Array.from({ length: 60 }, (_, i) => ({ path: `p${i}/package.json`, size: 5 }))); assert.equal(many.files.length, 40); assert.equal(many.left, 20);
});
test('github: a project becomes the same plan as its folder, with one question to GitHub and only the files it needs', async () => {
  const files = { 'package.json': '{"engines":{"node":">=22"},"scripts":{"test":"node --test","dev":"vite"},"dependencies":{"pg":"8"}}', 'pnpm-lock.yaml': 'lock', 'api/requirements.txt': 'django\n', 'README.md': '# Shop', 'src/secret.txt': 'x' }, s = site(files), r = await readRepo({ owner: 'example', repo: 'shop', ref: '' }, s.get);
  assert.equal(s.asked.filter(u => u.includes('api.github.com')).length, 1); assert.equal(s.asked.length, 3, 'the lock file is known by its name'); assert.ok(!s.asked.some(u => /secret|README/.test(u))); assert.ok(r.there.has('src/secret.txt'));
  const p = readProject(r.files), folder = readProject(Object.entries(files).filter(([k]) => /json|lock|require/.test(k)).map(([path, text]) => ({ path, text }))); assert.deepEqual(p.tools.sort(), folder.tools.sort()); assert.ok(p.tools.includes('pnpm') && p.tools.includes('postgres')); assert.equal(await r.text('README.md'), '# Shop');
});
test('github: a private project, a used up limit and a broken line each say what to do', async () => {
  const a = { owner: 'example', repo: 'shop', ref: '' }; for (const [status, re] of [[404, /no public project at example\/shop/], [403, /60 questions an hour/], [429, /60 questions/], [409, /empty/], [500, /error \(500\)/]]) await assert.rejects(readRepo(a, site({}, { status }).get), re);
  await assert.rejects(readRepo(a, async () => { throw TypeError('Failed to fetch'); }), /did not answer/); assert.equal((await readRepo(a, site({ 'go.mod': 'module x' }, { extra: { truncated: true } }).get)).cut, true);
});
