import test from 'node:test'; import assert from 'node:assert/strict'; import { alike, clause, says, superlative } from '../tsearch/told.js'; import { Engine } from '../tsearch/engine.js'; import { build } from '../tsearch/build.js';
const v = (q, s) => says(s, clause(q));
test('told: which questions a page can answer by saying so', () => {
  assert.deepEqual(clause('capital of Italy').seq, ['capital', 'italy']); assert.deepEqual(clause('the first roman emperor').seq, ['first', 'roman', 'emperor']); assert.equal(clause('machine learning'), null); assert.equal(clause('of'), null); assert.equal(clause('tallest'), null);
  assert.equal(clause('Capital city Turkey'), null); assert.deepEqual(clause('Capital city Turkey', true).seq, ['capital', 'city', 'turkey']); assert.deepEqual(clause('first president of the united states').nth, ['first']);
});
test('told: the words must be one statement about the page', () => {
  const q = 'capital of italy'; assert.equal(v(q, 'Rome is the capital and largest city of Italy.'), 1);
  assert.equal(v(q, 'Milan is the capital and largest city of the region of Lombardy, in northern Italy, and the seat of a metropolitan city.'), 0);
  assert.equal(v(q, 'It is the second-largest city in Italy after the capital, Rome.'), 0); assert.equal(v(q, 'The capital of Italy'), 0, 'a sentence without a verb says nothing');
  assert.ok(v(q, 'Turin is the first industrial capital of Italy.') < 1);
});
test('told: superlatives keep to their circle', () => {
  assert.equal(v('tallest mountain', 'It is the highest mountain in the world.'), 1); assert.equal(v('highest mountain', 'It is the third-highest mountain in the world.'), 0);
  assert.ok(v('longest river', 'It is the longest river in Asia.') < 0.5); assert.ok(v('highest mountain', 'It is the highest mountain range system there is.') < 1); assert.equal(v('largest island', 'It is the largest and most populous island.'), 1);
  assert.equal(v('largest island', 'It is the largest city and administrative capital of the island.'), 0); assert.ok(v('largest island', 'It is one of the largest islands.') < 0.5); assert.ok(v('highest mountain', 'It was assumed to be the highest mountain in the world.') < 0.5);
});
test('told: the first one, and not somebody near', () => {
  const q = 'first roman emperor'; assert.equal(v(q, 'He was the founder of the empire and the first Roman emperor from 27 BC until his death.'), 1); assert.ok(v(q, 'She was the elder sister of the first Roman emperor.') < 0.5); assert.ok(v(q, 'She was a sister of Augustus, the first Roman emperor.') < 0.5); assert.ok(v(q, 'He was the first Roman emperor to be born outside Italy.') < 0.5);
  assert.equal(v('first man on the moon', 'He became the first person to walk on the Moon.'), 1);
});
test('told: other words for the same thing, and Greek superlatives', () => {
  assert.deepEqual(alike('tallest'), ['highest']); assert.deepEqual(alike('moon'), []); assert.equal(superlative('ψηλοτερο'), 'highest'); assert.equal(superlative('πρωτοσ'), 'first'); assert.equal(superlative('πρωτευουσα'), 'πρωτευουσα'); assert.equal(superlative('mountain'), 'mountain');
});
test('told: the page that says it comes before the pages that have the same words more often', () => {
  const docs = [['Rome', 'Rome is the capital and largest city of Italy. It has many churches and a long history of its own that goes back a long way.', 'Ρώμη'], ['Milan', 'Milan is the capital of the region of Lombardy, in Italy. Milan is a capital of fashion in Italy. Italy has its stock exchange there.', 'Μιλάνο'], ['Italy', 'Italy is a country in Europe. Its people speak Italian and cook well.', 'Ιταλία'], ['Lombardy', 'Lombardy is a region in the north. It has lakes and mountains.', 0], ['Tall Peak', 'Tall Peak is the highest mountain in the world. Climbers love it.', 0], ['Second Peak', 'Second Peak is a mountain. This mountain is the second-highest mountain in the world, a mountain for climbers.', 0], ['Mountain', 'A mountain is an elevated part of the crust.', 'Βουνό']];
  const e = new Engine(docs, build(docs.map(([t, b, g]) => ({ t, b, e: g || 0, links: [] })), { k: 4 })); const first = q => e.search(q).hits[0].d.t;
  assert.equal(first('capital of italy'), 'Rome'); assert.equal(first('tallest mountain'), 'Tall Peak'); assert.equal(first('το ψηλότερο βουνό'), 'Tall Peak'); assert.ok(e.search('tallest mountain').marks.includes('highest'), 'the word that was found is marked');
});
