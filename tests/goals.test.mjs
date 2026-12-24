import test from 'node:test'; import assert from 'node:assert/strict'; import { GOALS, goalsIn, having, inEnglish } from '../dev-env-ai/goals.js'; import { wish } from '../dev-env-ai/wish.js'; import { TOOLS } from '../dev-env-ai/registry.js'; import { plan } from '../dev-env-ai/planner.js';
const tools = q => wish(inEnglish(q)).tools.sort(), goals = q => { const said = inEnglish(q), w = wish(said); return goalsIn(said, w.tools, w.others.length).map(g => g.name); };
test('goals: a request in Greek asks for the same tools as one in English', () => {
  for (const [greek, english] of [['Θέλω περιβάλλον για Python με Django και PostgreSQL', 'Python with Django and PostgreSQL'], ['περιβάλλον για μηχανική μάθηση', 'machine learning'], ['ανάλυση δεδομένων', 'data analysis'], ['πάιθον 3.12 και ντόκερ', 'python 3.12 and docker'], ['στατιστική με R', 'statistics with R'], ['API σε Go', 'an API in Go'], ['C και C++', 'C and C++'], ['ΤΖΑΒΑ με spring', 'java with spring'], ['διπλωματική σε latex', 'latex']]) { assert.deepEqual(tools(greek), tools(english), greek); assert.ok(tools(greek).length, greek); }
  assert.equal(wish(inEnglish('πάιθον 3.12 και ντόκερ')).asks.get('python').range, '3.12'); assert.equal(inEnglish('Node.js 22, with C# and .NET'), 'Node.js 22, with C# and .NET');
});
test('goals: a request without a tool gives the choices for its goal', () => {
  for (const [q, want] of [['build a website', ['a website']], ['θέλω να φτιάξω ιστοσελίδα', ['a website']], ['ηλεκτρονικό κατάστημα', ['a website']], ['εφαρμογή για κινητό', ['a mobile app']], ['an app for my phone', ['a mobile app']], ['θέλω να φτιάξω ένα παιχνίδι', ['a game']], ['web scraping', ['web scraping']], ['θέλω να μάθω προγραμματισμό', ['learning to program']], ['κάτι για αρχάριους', ['learning to program']], ['telegram bot', ['a bot']], ['a website with a database', ['a website', 'a database']], ['I need a database', ['a database']], ['devops', ['running programs on servers']]]) assert.deepEqual(goals(q), want, q);
  for (const q of ['hello', 'asdf', '', 'xylophone']) assert.deepEqual(goals(q), [], q);
});
test('goals: a request that names its tools is not asked again, except for a database that it leaves open', () => {
  for (const q of ['a website with React', 'discord bot in python', 'an API in Go', 'React and a database, MySQL', 'node with sql server', 'a game with godot']) assert.deepEqual(goals(q), [], q);
  assert.deepEqual(goals('node and a database'), ['a database']); assert.deepEqual(goals('μια βάση δεδομένων και node'), ['a database']);
});
test('goals: every way is one that this page can set up, and pressing it answers the question', () => {
  for (const g of GOALS) for (const { way, why } of g.ways) { assert.ok(why, way); for (const q of ['I want something', 'θέλω κάτι']) { const all = having(q, way), d = wish(inEnglish(all)); assert.ok(d.tools.length, all); assert.ok(plan({ tools: d.tools }, 'mac').steps.length, all); } }
  assert.equal(having('A website. ', 'Astro'), 'A website with Astro'); assert.equal(having('θέλω ιστοσελίδα!', 'Astro'), 'θέλω ιστοσελίδα με Astro');
});
test('goals: a single letter at the end is a language', () => { assert.deepEqual(wish('statistics in R').tools, ['r']); assert.deepEqual(wish('write a program in C.').tools, ['cpp']); assert.deepEqual(wish('vitamin C').tools, []); });
test('Fedora: what its newest release no longer has is not promised', () => { const t = id => TOOLS.find(x => x.id === id); assert.equal(t('rstudio').dnf, undefined); const p = plan({ tools: ['rstudio', 'dotnet'], asks: new Map([['dotnet', { range: '8', from: 'Your request' }]]) }, 'fedora'); assert.equal(p.steps.find(s => s.id === 'rstudio').commands, null); assert.equal(p.steps.find(s => s.id === 'dotnet').loose, true); assert.ok(p.steps.find(s => s.id === 'dotnet').commands.join().includes('dotnet-sdk-10.0')); });
