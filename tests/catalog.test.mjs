import test from 'node:test'; import assert from 'node:assert/strict';
import { TOOLS, STACKS } from '../dev-env-ai/registry.js'; import { catalog, gather } from '../dev-env-ai/catalog.js'; import { OS, detect, plan } from '../dev-env-ai/planner.js'; import { begin } from '../dev-env-ai/start.js';
test('catalog: every tool and framework of the list stands in one group, once', () => {
  const all = catalog().flatMap(g => g.items), have = [...TOOLS, ...STACKS].map(x => x.name); assert.deepEqual([...all].sort(), [...have].sort()); assert.equal(new Set(all).size, all.length); assert.ok(catalog().every(g => g.items.length > 1));
});
test('catalog: a name that is pressed gives the same plan as the name typed', () => {
  for (const n of catalog().flatMap(g => g.items)) { const a = gather([n]), b = detect(n, true); assert.deepEqual([...a.tools].sort(), [...b.tools].sort(), n); assert.deepEqual(a.stacks, b.stacks, n); }
  const all = catalog().flatMap(g => g.items), some = ['Django', 'PostgreSQL', 'R', 'Go', 'Docker']; assert.deepEqual([...gather(some).tools].sort(), [...detect(some.join(', '), true).tools].sort());
  for (const os of Object.keys(OS)) { const d = gather(all), p = plan({ tools: d.tools, project: begin(d.stacks, d.tools).project, why: d.why }, os); assert.equal(new Set(p.steps.map(s => s.id)).size, p.steps.length); assert.ok(p.steps.length >= TOOLS.length - 1, os); }
});
test('catalog: a tool that a framework brings is not one that was asked for', () => {
  const d = gather(['Django', 'Redis', 'Nothing like that']); assert.deepEqual([...d.tools], ['python', 'redis']); assert.deepEqual([...d.asked], ['redis']); assert.equal(d.why.get('python'), 'Django'); assert.deepEqual(gather([]).tools, []);
});
test('wishes: Go, R and C count where they stand alone in the list, and nowhere else', () => {
  const ids = (s, wish = true) => [...detect(s, wish).tools].sort().join();
  for (const [s, x] of [['Go', 'go'], ['install go', 'go'], ['I want to learn Go!', 'go'], ['R', 'r'], ['install R', 'r'], ['C', 'cpp'], ['Docker, R and C', 'cpp,docker,r'], ['React with Go', 'go,node'], ['C#', 'dotnet'], ['C++', 'cpp']]) assert.equal(ids(s), x, s);
  for (const s of ['let us go', 'ready to go', 'go home', 'vitamin C', 'plan B or plan C', 'r u there']) assert.equal(ids(s), '', s);
  assert.equal(ids('steps a, b and c', false), '', 'a guide is no wish');
});
test('catalog: the README says how many frameworks there are, and every one is in the list', async () => {
  const { STACKS } = await import('../dev-env-ai/registry.js'), fs = await import('node:fs'), all = catalog().flatMap(g => g.items); assert.deepEqual(STACKS.map(s => s.name).filter(n => !all.includes(n)), []); assert.match(fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8'), new RegExp(`any of ${STACKS.length} frameworks and stacks`));
});
