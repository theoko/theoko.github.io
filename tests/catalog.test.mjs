import test from 'node:test'; import assert from 'node:assert/strict';
import { TOOLS, STACKS } from '../dev-env-ai/registry.js'; import { FEW, asked, catalog, owner, short } from '../dev-env-ai/catalog.js'; import { OS, detect, plan } from '../dev-env-ai/planner.js'; import { begin } from '../dev-env-ai/start.js'; import { adding, without } from '../dev-env-ai/sentence.js';
test('catalog: every tool and framework of the list stands in one group, once', () => {
  const all = catalog().flatMap(g => g.items), have = [...TOOLS, ...STACKS].map(x => x.name); assert.deepEqual([...all].sort(), [...have].sort()); assert.equal(new Set(all).size, all.length); assert.ok(catalog().every(g => g.items.length > 1));
});
const names = catalog().flatMap(g => g.items), of = q => detect(q, true), pressed = d => names.filter(n => asked(n, d));
test('catalog: a name that is pressed stands in the sentence under its short form, and the page knows it there', () => {
  for (const n of names) { const d = of(adding('', short(n))), t = TOOLS.find(x => x.name === n), k = STACKS.find(x => x.name === n); assert.deepEqual(pressed(d), [n], n); assert.deepEqual([...d.tools].sort(), t ? [t.id] : [...k.tools].sort(), n); assert.deepEqual(d.stacks, k ? [k] : [], n); assert.deepEqual(d.at.map(x => x[2]), [owner(n)], n); }
  assert.deepEqual(['Java 21 (Temurin)', 'Python 3', 'Node.js LTS', 'C and C++ compiler', 'Rust (rustup)', 'R'].map(short), ['Java', 'Python', 'Node.js', 'C++', 'Rust', 'R']); assert.ok(FEW.every(n => names.includes(n))); assert.equal(new Set(FEW).size, FEW.length);
});
test('catalog: all names pressed one after the other, and out again', () => {
  let q = ''; for (const n of names) q = adding(q, short(n)); const d = of(q); assert.deepEqual(pressed(d), names);
  for (const os of Object.keys(OS)) { const p = plan({ tools: d.tools, project: begin(d.stacks, d.tools).project, why: d.why }, os); assert.equal(new Set(p.steps.map(s => s.id)).size, p.steps.length); assert.ok(p.steps.length >= TOOLS.length - 1, os); }
  let left = [...names]; for (const n of names) { q = without(q, owner(n)); left = left.slice(1); assert.deepEqual(pressed(of(q)), left, `without ${n}`); } assert.equal(q, '');
});
test('catalog: a tool that a framework brings is not one that was asked for', () => {
  const d = of('Django, Redis'); assert.deepEqual([...d.tools].sort(), ['python', 'redis']); assert.deepEqual(pressed(d), ['Django', 'Redis']); assert.equal(asked('Python 3', d), false); assert.equal(asked('Python 3', of('Django in Python')), true); assert.equal(asked('No such name', d), false);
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
