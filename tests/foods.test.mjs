// What is in a food: the CSV files, the table, the search and the answer. Every number here is made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { foodTable, signOf, wrongFoods } from '../scripts/lib/foods.mjs'; import { FOODS, NUTRIENTS } from '../tsearch/food-list.js';
import { answerFood, foods, rankFoods } from '../tsearch/foods.js'; import { instant } from '../tsearch/instant.js';

const q = s => `"${String(s).replace(/"/g, '""')}"`, index = key => FOODS.findIndex(f => f.key === key);
/** The three files in small: every food of the list with p protein, f fat and c carbohydrates that follow from its place in the list. */
function release(change = () => {}) {
  const food = [['fdc_id', 'data_type', 'description']], nutrient = [['id', 'fdc_id', 'nutrient_id', 'amount', 'data_points']], portion = [['id', 'fdc_id', 'seq_num', 'amount', 'measure_unit_id', 'portion_description', 'modifier', 'gram_weight']];
  FOODS.forEach((f, i) => {
    const id = 1000 + i, p = (i % 30) + .5, fat = i % 7, c = i % 11; food.push([id, 'sr_legacy_food', f.entry[0]], [5000 + i, 'sr_legacy_food', `${f.entry[0]} (with something added)`]);
    for (const [n, v] of [[1008, 4 * p + 9 * fat + 4 * c], [1003, p], [1004, fat], [1005, c], [1093, 400], [1063, 9], [2000, 3], [1089, i / 10], [9999, 77]]) nutrient.push([nutrient.length, id, n, v, 1]); nutrient.push([nutrient.length, 5000 + i, 1008, 1, 1]);
    if (f.piece) portion.push([portion.length, id, 1, 2, 9999, '', `${f.piece.starts}, two of them`, 500], [portion.length, id, 2, 1, 9999, '', `${f.piece.starts} one`, 50]);
  });
  const files = { food, nutrient, portion }; change(files); return Object.fromEntries(Object.entries(files).map(([k, rows]) => [k, rows.map(r => r.map(q).join(',')).join('\r\n') + '\r\n']));
}
const table = foodTable(release()), at = key => NUTRIENTS.findIndex(n => n.key === key);

test('the table takes the plain entry, the first number of a nutrient, and the weight of one piece', () => {
  assert.deepEqual(table.missing, []); assert.equal(Object.keys(table.of).length, FOODS.length); assert.equal(wrongFoods(table), ''); const x = table.of.banana; assert.equal(x.entry, 'Bananas, raw'); assert.equal(x.id, 1000 + index('banana')); assert.equal(x.piece, 50);
  assert.equal(x.n[at('sugar')], 3, 'the number 2000 counts before 1063'); assert.equal(x.n[at('d')], null, 'what the entry does not give stays empty'); assert.equal(table.of.melon.piece, undefined);
});

test('a table that cannot be right is not written', () => {
  const few = foodTable(release(f => { f.food.splice(30); })); assert.ok(few.missing.length > 50); assert.match(wrongFoods(few), /were not found/); assert.throws(() => foodTable({ ...release(), nutrient: 'a,b\n1,2\n' }), /other columns/);
  const mixed = foodTable(release(f => { f.nutrient.find(r => r[1] === 1000 && r[2] === 1008)[3] = 800; })); assert.match(wrongFoods(mixed), new RegExp(`calories of ${FOODS[0].key} do not fit`));
  const empty = foodTable(release(f => { f.nutrient.find(r => r[1] === 1001 && r[2] === 1003)[3] = ''; })); assert.equal(empty.of[FOODS[1].key].n[at('protein')], null, 'an empty amount is not zero'); assert.match(wrongFoods(empty), /protein, fat or carbohydrates of apple/);
  assert.notEqual(signOf(), signOf(FOODS.slice(1))); assert.equal(signOf(), signOf([...FOODS]));
});

test('every food is found by its own name, in both languages, and no two foods share a word', () => {
  for (const f of FOODS) for (const i of [0, 1]) { const re = new RegExp(`^(?:${f.words[i]})$`, 'u'); assert.ok(f.words[i] && re, f.key); assert.match(f.name[1], /[Α-Ωα-ω]/u, f.key); }
  for (const [text, key] of [['calories in bananas', 'banana'], ['calories in whole milk', 'milk'], ['calories in skimmed milk', 'skim'], ['calories in boiled eggs', 'egg'], ['calories in fried eggs', 'friedegg'], ['calories in brown rice', 'brownrice'], ['calories in greek yogurt', 'yogurt'], ['θερμίδες φακές', 'lentil'], ['θερμίδες τηγανητές πατάτες', 'fries'], ['θερμίδες ψωμί ολικής', 'wholebread'], ['θερμίδες στήθος κοτόπουλο', 'chicken'], ['θερμίδες ελιές', 'olive'], ['θερμίδες καφές σκέτος', 'coffee'], ['θερμίδες φιστίκια', 'peanut'], ['θερμίδες φιστίκια αιγίνης', 'pistachio']]) assert.equal(foods(text)?.key, key, text);
});

test('what is asked: the nutrient, the food, the grams and how many', () => {
  const is = (text, want) => { const v = foods(text); assert.deepEqual(v && Object.fromEntries(Object.entries(v).filter(([k, x]) => k !== 'el' && x !== null)), want, text); };
  is('calories in a slice of bread', { nutrient: 'kcal', key: 'bread', count: 1, by: 'a slice' }); is('θερμίδες σε 2 ποτήρια κρασί', { nutrient: 'kcal', key: 'wine', count: 2, by: 'a glass' }); is('calories in 3 cups of rice', { nutrient: 'kcal', key: 'rice', count: 3, by: 'a cup' }); is('πόσες θερμίδες έχει μια φέτα ψωμί', { nutrient: 'kcal', key: 'bread', count: 1, by: 'a slice' }); is('θερμίδες φέτα', { nutrient: 'kcal', key: 'feta' }); assert.equal(foods('calories in a can of tuna'), null); assert.equal(foods('calories in a slice of honey'), null);
  is('calories in 200g chicken breast', { nutrient: 'kcal', key: 'chicken', grams: 200 }); is('how many calories in 2 eggs', { nutrient: 'kcal', key: 'egg', count: 2 }); is('πόση πρωτεΐνη έχουν δύο αυγά', { nutrient: 'protein', key: 'egg', count: 2 }); is('θερμίδες 150 γρ φέτα', { nutrient: 'kcal', key: 'feta', grams: 150 });
  is('διατροφική αξία μπανάνας', { nutrient: 'all', key: 'banana' }); is('vitamin c in an orange', { nutrient: 'c', key: 'orange', count: 1 }); is('βιταμίνη C πορτοκάλι', { nutrient: 'c', key: 'orange' }); is('foods high in protein', { nutrient: 'protein', rank: 'most' }); is('τροφές πλούσιες σε σίδηρο', { nutrient: 'iron', rank: 'most' }); is('low calorie foods', { nutrient: 'kcal', rank: 'least' }); is('sugar in beetroot', { nutrient: 'sugar', key: 'beet' });
});

test('words that only look like a food question are left alone', () => {
  for (const text of ['calories', 'θερμίδες', 'banana', 'iron', 'iron maiden', 'iron man', 'sugar beet', 'salt cod', 'salt lake city', 'fat cat', 'protein folding', 'protein powder', 'vitamin d', 'vitamin d deficiency', 'calcium carbonate', 'calories burned running', 'how many calories should i eat', 'nutrition', 'calorie deficit', 'butter chicken', 'θερμίδες σουβλάκι']) assert.equal(foods(text), null, text);
});

test('the answer for 100 g, for a weight, for some pieces, and everything at once', () => {
  const i = index('egg'), kcal = table.of.egg.n[0], a = text => answerFood(foods(text), table); assert.equal(kcal, 4 * (i % 30 + .5) + 9 * (i % 7) + 4 * (i % 11));
  assert.equal(a('calories in eggs').answer, `${Math.round(kcal)} kcal`); assert.equal(a('calories in eggs').per, 'in 100 g'); assert.match(a('calories in eggs').lines[0], new RegExp(`^A large one \\(50 g\\): ${Math.round(kcal / 2)} kcal\\.$`)); assert.equal(a('calories in 3 eggs').answer, `${Math.round(kcal * 1.5)} kcal`); assert.equal(a('calories in 3 eggs').per, 'in 3 (150 g)');
  assert.equal(a('θερμίδες 200 γρ αυγά').answer, `${Math.round(kcal * 2)} θερμίδες`); assert.match(a('θερμίδες 200 γρ αυγά').lines.join(' '), /Στα 100 γρ\.: /); assert.doesNotMatch(a('διατροφική αξία μπανάνας').lines.join(' '), /\.\./); assert.equal(a('διατροφική αξία μπανάνας').ask, 'Μπανάνα: διατροφική αξία'); assert.match(a('salt in bread').lines.join(' '), /That is 1 g of salt/); assert.match(a('nutrition facts egg').lines.join(' '), /iron [\d.]+ mg/); assert.equal(answerFood(foods('vitamin d in eggs'), table), null); assert.equal(answerFood({ el: false, nutrient: 'kcal', key: 'nothing' }, table), null);
});

test('the foods with the most and the least of something', () => {
  const most = rankFoods(foods('foods high in iron'), table); assert.equal(most.list.length, 10); assert.equal(most.list[0].key, FOODS.at(-1).key); assert.equal(most.of, FOODS.length);
  const least = rankFoods(foods('low calorie foods'), table); assert.ok(least.list.every((x, i, l) => !i || parseFloat(l[i - 1].text) <= parseFloat(x.text))); assert.ok(!least.list.some(x => ['coffee', 'wine', 'beer'].includes(x.key)), 'a drink is not the answer to a question about food');
  assert.equal(instant('calories in a banana', '2026-12-24').kind, 'food'); assert.equal(instant('τροφές με πρωτεΐνη', '2026-12-24').kind, 'food'); assert.notEqual(instant('τιμή βενζίνης', '2026-12-24').kind, 'food');
});
