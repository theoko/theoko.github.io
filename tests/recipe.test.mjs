import test from 'node:test';
import assert from 'node:assert/strict';
import { match, metric, nominative, others, read, recipe, sameDish, spelled } from '../tsearch/recipe.js';
import { cook, english } from '../tsearch/recipe-card.js';
import { instant } from '../tsearch/instant.js';

const TODAY = '2026-12-24', dish = q => recipe(q)?.dish ?? null;

test('a question for a recipe names the dish, in both languages', () => {
  for (const [q, d] of [['recipe for moussaka', 'moussaka'], ['easy pancake recipe', 'pancake'], ['how to make tzatziki', 'tzatziki'], ['How do I make the perfect Omelette?', 'Omelette'], ['ingredients for baklava', 'baklava'], ['συνταγή για μουσακά', 'μουσακά'], ['εύκολη συνταγή για κέικ σοκολάτας', 'κέικ σοκολάτας'], ['πώς φτιάχνω το τζατζίκι;', 'τζατζίκι'], ['πώς φτιάχνεται ο μπακλαβάς', 'μπακλαβάς'], ['υλικά για παστίτσιο', 'παστίτσιο']]) assert.equal(dish(q), d, q);
  assert.equal(recipe('recipe for hummus').sure, true); assert.equal(recipe('how to make hummus').sure, false);
  for (const q of ['moussaka', 'how to make it', 'recipe', 'συνταγή', 'why do onions make you cry', 'how to boil eggs']) assert.equal(recipe(q), null, q);
});

test('the search box hands a dish to the cookbook and leaves what it knows itself alone', () => {
  assert.deepEqual(instant('συνταγή για μουσακά', TODAY), { kind: 'recipe', dish: 'μουσακά', el: true, sure: true });
  assert.equal(instant('how to make pancakes', TODAY).kind, 'recipe');
  assert.notEqual(instant('how to boil eggs', TODAY)?.kind, 'recipe');
});

test('a page fits a dish by the words of its title', () => {
  assert.equal(match('moussaka', 'Cookbook:Moussaka'), 1); assert.ok(match('bread', 'White Bread') > match('bread', 'Bread Pudding')); assert.equal(match('bread', 'Pancakes'), 0);
  assert.ok(match('pancake', 'Pancakes (Vegan)') > 0.9); assert.ok(match('pastitsio', 'Pasta Casserole (Pastitsio)') >= 0.9); assert.ok(match('baklava', 'Baklava II') > 0.95); assert.ok(match('lasagna', 'Basic Lasagna') > match('lasagna', 'Spinach Lasagna'));
});

test('a Greek dish is found in whatever case it is asked for', () => {
  assert.ok(sameDish('μουσακά', 'Μουσακάς')); assert.ok(sameDish('τηγανίτες', 'Τηγανίτα')); assert.ok(!sameDish('μουσακά', 'Παστίτσιο')); assert.ok(nominative('σοκολάτας').includes('Σοκολάτα')); assert.equal(spelled('Σπανακόπιτα'), 'spanakopita');
});

const PAGE = `{{Recipe summary
| Category = Pie recipes
| Yield = 12–14 [[Cookbook:Pie|pies]]
| Time = prep: 20 minutes<br/>baking: 30 minutes
| Difficulty = 3
| Image = [[File:Made up.jpg|300px|A | pie]]
}}
{{recipe}} | [[Cookbook:Recipes|Recipes]]

This is a pie that nobody has ever baked, written for a test.

== Ingredients ==
=== Dough ===
* 2 [[Cookbook:Cup|cups]] [[Cookbook:Flour|flour]]
* {{frac|1|1|2}} ounces butter<ref>Cold.</ref>
=== Filling ===
* 1/2 pound cheese
== Procedure ==
# Heat the [[Cookbook:Oven|oven]] to 350°F.
# Roll the dough 1/2 inch thick.
#* Flour the table first.
# Fill and bake.
== Notes ==
* Eat it warm.
[[Category:Pies]]`;

test('a page of the cookbook is read as what goes in and what to do', () => {
  const r = read(PAGE); assert.equal(r.yields, '12–14 pies'); assert.equal(r.time, 'prep: 20 minutes, baking: 30 minutes'); assert.equal(r.hard, 3); assert.equal(r.about, 'This is a pie that nobody has ever baked, written for a test.');
  assert.deepEqual(r.needs, [{ name: 'Dough', items: ['2 cups flour', '1 ½ ounces butter'.replace('1 ½', '1½')] }, { name: 'Filling', items: ['½ pound cheese'] }]);
  assert.deepEqual(r.steps, [{ name: '', items: ['Heat the oven to 350°F.', 'Roll the dough ½ inch thick. Flour the table first.', 'Fill and bake.'] }]);
  assert.equal(read('{{recipesummary|category=Pies|servings=16|time=1 hour|difficulty=2|}}\n==Ingredients==\n* egg\n==Method==\n# Boil.').servings, '16'); assert.equal(read('A pan is a flat thing.\n== Use ==\n* Fry in it.'), null);
  assert.deepEqual(others('There are several recipes:\n* [[Cookbook:Pie I|Pie I]]\n* [[Cookbook:Pie_II]]\n[[Cookbook:Cuisines]]'), ['Cookbook:Pie I', 'Cookbook:Pie II']);
});

test('American measures get the ones of a European kitchen behind them', () => {
  assert.equal(metric('2 cups flour'), '2 cups [475 ml] flour'); assert.equal(metric('½ pound cheese'), '½ pound [225 g] cheese'); assert.equal(metric('Heat to 350°F.'), 'Heat to 350°F [175 °C].'); assert.equal(metric('2 cups (480 ml) milk'), '2 cups (480 ml) milk'); assert.equal(metric('3 eggs'), '3 eggs');
});

// A cookbook of made-up pages that answers like the real one.
const book = (pages, greek = []) => async (host, p) => {
  if (host.startsWith('el.')) { if (p.titles) { const l = p.titles.split('|'); return { query: { pages: greek.filter(g => l.includes(g.title)) } }; } return { query: { pages: greek.map((g, i) => ({ ...g, index: i + 1 })) } }; }
  if (p.list === 'search') return { query: { search: Object.keys(pages).filter(t => t.toLowerCase().includes(p.srsearch.toLowerCase().split(' ')[0].replace(/s$/, ''))).map(title => ({ title })) } };
  return { query: { pages: p.titles.split('|').map(title => (pages[title] ? { title, revisions: [{ slots: { main: { content: pages[title] } } }] } : { title, missing: true })) } };
}, simple = (more = '') => `== Ingredients ==\n* 1 egg\n== Procedure ==\n# Boil it. ${more}`;

test('the recipe with the name of the dish wins, and only recipes that exist are offered', async () => {
  const ask = book({ 'Cookbook:Zoupa': simple(), 'Cookbook:Green Zoupa': simple('Slowly.'), 'Cookbook:Zoupa Pan': 'A pan.' }), r = await cook({ dish: 'zoupa', sure: true }, ask); assert.equal(r.best.title, 'Cookbook:Zoupa'); assert.deepEqual(r.more, ['Cookbook:Green Zoupa']);
  assert.equal(await cook({ dish: 'glass', sure: false }, ask), null);
});

test('a page that lists recipes leads to the one that says the most', async () => {
  const ask = book({ 'Cookbook:Zoupa': 'There are several recipes for it.\n* [[Cookbook:Zoupa (Northern)]]\n* [[Cookbook:Southern Zoupa]]', 'Cookbook:Zoupa (Northern)': simple(), 'Cookbook:Southern Zoupa': simple('Slowly, for an hour, with a lid on the pot, and then serve it hot.') });
  assert.equal((await cook({ dish: 'zoupa', sure: true }, ask)).best.title, 'Cookbook:Southern Zoupa');
});

test('many recipes and none that is just the dish are a list, and one that only sounds like it is no answer to "how to make"', async () => {
  const many = book(Object.fromEntries(['Rye', 'White', 'Garlic', 'Banana'].map(x => [`Cookbook:${x} Psomi`, simple()]))); const r = await cook({ dish: 'psomi', sure: false }, async (h, p) => many(h, p.srsearch ? { ...p, srsearch: 'psomi' } : p).then(j => j)); assert.equal(r.best, null); assert.equal(r.more.length, 4);
  const snow = book({ 'Cookbook:Potato Snow': simple() }); assert.equal(await cook({ dish: 'snow', sure: false }, snow), null); assert.equal((await cook({ dish: 'snow', sure: true }, snow)).best.title, 'Cookbook:Potato Snow');
});

test('a Greek dish goes by its English name, by its own name in Latin letters, or word by word', async () => {
  const page = (title, en) => ({ title, langlinks: [{ lang: 'en', title: en }] }), ask = book({}, [page('Ζούπα', 'Zoupa (food)'), page('Κέικ', 'Cake'), page('Σοκολάτα', 'Chocolate')]);
  assert.deepEqual(await english('ζούπας', ask), ['Zoupa', 'zoupa']); assert.deepEqual(await english('κέικ σοκολάτας', ask), ['chocolate cake']); assert.deepEqual(await english('μπόμπα', ask), ['boba']);
});
