import test from 'node:test';
import assert from 'node:assert/strict';
import { FOODS, ML, measures, said } from '../tsearch/measures.js';
import { BIRD, GAS, kitchen, span } from '../tsearch/kitchen.js';
import { instant } from '../tsearch/instant.js';

const big = q => measures(q)?.answer ?? null, cook = q => kitchen(q)?.answer ?? null;

test('a cup, a spoon and a stick in grams, and back', () => {
  for (const [q, a] of [['how many grams in a cup of flour', '120 g'], ['1 cup of sugar in grams', '198 g'], ['2 cups flour to grams', '240 g'], ['cups to grams flour', '120 g'], ['stick of butter', '113 g'], ['how many tablespoons in a stick of butter', '8 tablespoons'], ['tablespoon of salt in grams', '18 g'], ['3/4 cup honey in grams', '252 g'], ['500 g flour in cups', 'about 4¼ cups'], ['5 g of salt in teaspoons', 'about ¾ teaspoon'], ['3 eggs in grams', '150 g'],
    ['ένα φλιτζάνι αλεύρι πόσα γραμμάρια', '120 γρ.'], ['κούπα ζάχαρη γραμμάρια', '198 γρ.'], ['2 κουταλιές της σούπας μέλι σε γραμμάρια', '42 γρ.'], ['μισό φλιτζάνι λάδι σε γραμμάρια', '109 γρ.'], ['1 κιλό αλεύρι πόσα φλιτζάνια', 'περίπου 8¼ φλιτζάνια'], ['πόσο ζυγίζει ένα αυγό', '50 γρ.']]) assert.equal(big(q), a, q);
});
test('liquids go by their density, so a litre of water is a kilo and oil is lighter', () => {
  assert.equal(big('1 litre of water in kg'), '1 kg'); assert.equal(big('1 λίτρο λάδι πόσα κιλά'), '0,92 κιλά'); assert.equal(big('250 ml milk in grams'), '258 g'); assert.equal(big('1 cup of milk in ml'), '237 ml');
  for (const f of FOODS) { const cup = f.per * ML.cup; assert.ok(cup > 80 && cup < 345, `${f.en}: ${cup}`); }
});
test('other questions about food are left to others', () => {
  for (const q of ['how many grams of protein in an egg', 'calories in a cup of rice', 'cup of tea', 'a cup of milk', 'world cup sugar', 'olive oil', 'price of sugar per kg', 'τιμή ζάχαρη κιλό', 'gold gram', '2 cups in ml', '1 φλιτζάνι ελληνικού καφέ ζάχαρη']) assert.equal(measures(q), null, q);
  assert.equal(said(1.5), '1½'); assert.equal(said(.25), '¼'); assert.equal(said(2), '2'); assert.equal(said(2.9999999), '3'); assert.equal(said(1.4, true), '1,4');
});
test('the dial of an oven in every kind of number', () => {
  for (const [q, a] of [['gas mark 4', '180 °C'], ['oven 180 celsius to fahrenheit', '350 °F'], ['350 f oven in celsius', '175 °C'], ['oven 400', '205 °C'], ['180 fan oven to conventional', '200 °C without a fan'], ['φούρνος 180 αέρα', '200 °C χωρίς αέρα'], ['φούρνος 200 σε αέρα', '180 °C με αέρα']]) assert.equal(cook(q), a, q);
  for (const [, c, f] of GAS) assert.ok(Math.abs(c * 1.8 + 32 - f) <= 11, `${c} °C and ${f} °F`);
  for (const q of ['oven', 'φούρνος μικροκυμάτων', 'gas mark 12', 'oven cleaner 500 ml', '180 c to f']) assert.equal(kitchen(q), null, q);
});
test('a turkey: how long, how big, and how long it thaws', () => {
  for (const [q, a] of [['how long to cook a turkey 5 kg', '2¾ to 3 hours'], ['how long to cook a 12 lb turkey', '3 to 3¾ hours'], ['πόση ώρα θέλει γαλοπούλα γεμιστή 6 κιλά', '3½ έως 4 ώρες'], ['how many people does a 5kg turkey feed', 'enough for 11 people'], ['γαλοπούλα για 8 άτομα', 'περίπου 3,6 κιλά'], ['πόσες ώρες ξεπαγώνει γαλοπούλα 5 κιλά', '1 έως 3 ημέρες'], ['how long to roast a chicken', '1¼ to 1½ hours']]) assert.equal(cook(q), a, q);
  assert.match(kitchen('how long to cook a turkey 5 kg').lines.join(' '), /74 °C/); for (let i = 1; i < BIRD.length; i++) assert.ok(BIRD[i][0] > BIRD[i - 1][0] && BIRD[i][1][1] >= BIRD[i - 1][1][1] && BIRD[i][2][1] >= BIRD[i - 1][2][1]); for (const [, plain, full] of BIRD) assert.ok(full[0] >= plain[0] && full[1] >= plain[1]);
  for (const q of ['turkey', 'capital of turkey', 'how many people live in turkey', 'how many people in turkey', 'how long is the flight to turkey', 'how long can i stay in turkey', 'πόσα άτομα ζουν στην τουρκία', 'calories in turkey', 'how long to cook a turkey 90 kg']) assert.equal(kitchen(q), null, q);
  assert.equal(span([110, 140]), '1 h 50 min to 2 h 20 min'); assert.equal(span([90, 90], true), 'περίπου 1 ώρα και 30 λεπτά');
});
test('how hot inside, and how long in the fridge', () => {
  for (const [q, a] of [['internal temperature chicken', '165 °F (74 °C)'], ['εσωτερική θερμοκρασία κοτόπουλο', '74 °C'], ['safe internal temperature for pork', '145 °F (63 °C)'], ['internal temperature of ground beef', '160 °F (71 °C)'], ['how long does cooked chicken last in the fridge', '3 to 4 days'], ['πόσες μέρες κρατάει το κοτόπουλο στο ψυγείο', '1 έως 2 ημέρες'], ['how long can you freeze ground beef', '3 to 4 months'], ['how long do hard boiled eggs last', '1 week'], ['πόσο κρατάνε τα αυγά στο ψυγείο', '3 έως 5 εβδομάδες']]) assert.equal(cook(q), a, q);
  for (const q of ['how long does a football match last', 'how long did the war last', 'body temperature', 'how long does it take to cook rice', 'freeze', 'πόσο κρατάνε οι μπαταρίες', 'is it safe to eat eggs']) assert.equal(kitchen(q), null, q);
});
test('caffeine in a cup and in a day, by EFSA', () => {
  assert.equal(cook('caffeine in coffee'), 'about 90 mg'); assert.equal(cook('πόση καφεΐνη έχει ο εσπρέσο'), 'περίπου 80 mg'); assert.equal(cook('how much caffeine per day'), 'up to 400 mg'); assert.equal(cook('καφεΐνη εγκυμοσύνη'), 'έως 200 mg'); assert.equal(kitchen('coffee'), null);
});
test('every answer names its page, and the search takes it', () => {
  for (const q of ['gas mark 4', 'how many grams in a cup of sugar', 'πόση ώρα ψήνεται η γαλοπούλα', 'caffeine in tea', 'εσωτερική θερμοκρασία γαλοπούλας']) { const a = instant(q, '2026-12-24'); assert.equal(a?.kind, 'basic', q); assert.match(a.source[1], /^https:\/\//); assert.ok(a.lines.length && a.lines.every(l => typeof l === 'string' && l && !/undefined|NaN|\.\./.test(l)), q); }
});

test('what the freezer is good for, how long milk and cheese keep, and how cold the fridge should be', () => {
  for (const [q, a] of [['can you freeze milk', 'Yes, for 3 months'], ['can you freeze eggs', 'Better not'], ['can you freeze yogurt', 'Better not'], ['μπορώ να βάλω το γάλα στην κατάψυξη', 'Ναι, για 3 μήνες'], ['καταψύχεται το τυρί', 'Ναι, αλλά μετά θρυμματίζεται'], ['how long does milk last in the fridge', '1 week'], ['πόσο κρατάει το βούτυρο', '2 εβδομάδες'], ['fridge temperature', '4 °C (40 °F) or colder'], ['what temperature should a freezer be', '−18 °C (0 °F) or colder'], ['θερμοκρασία ψυγείου', '4 °C ή πιο κρύο']]) assert.equal(cook(q), a, q);
  assert.match(kitchen('can you freeze eggs').lines.join(' '), /Out of the shell.*12 months/); assert.match(kitchen('can you freeze milk').source[1], /uconn\.edu/, 'the dairy numbers name their own source');
  for (const q of ['can you freeze time', 'freezer', 'milk', 'room temperature', 'fridge price', 'can i freeze my credit']) assert.equal(kitchen(q), null, q);
});
test('what may be eaten raw', () => {
  const ask = q => { const a = kitchen(q); return a && [a.ask, a.answer]; };
  for (const [q, name, answer] of [['can you eat raw chicken', /^Raw chicken/, /^No$/], ['Is raw milk safe to drink?', /^Raw milk/, /^No$/], ['can you eat steak rare', /^Raw beef/, /^Pink in the middle/], ['is raw salmon safe', /^Raw fish/, /risk/], ['can I eat raw cookie dough', /^Raw dough/, /^No$/], ['τρώγεται ο κιμάς ωμός', /^Ωμός κιμάς/, /^Όχι$/], ['κάνει να φάω ωμά αυγά;', /^Ωμά αυγά/, /^Καλύτερα όχι$/], ['μπορώ να πιω ωμό γάλα', /^Ωμό γάλα/, /^Όχι$/], ['τρώγεται ωμός ο σολομός', /^Ωμό ψάρι/, /ρίσκο/]]) { const a = ask(q); assert.ok(a, q); assert.match(a[0], name, q); assert.match(a[1], answer, q); }
  for (const q of ['can you eat raw potatoes', 'raw honey benefits', 'raw milk', 'ωμό', 'raw data safe', 'can dogs eat raw chicken']) assert.equal(kitchen(q), null, q); // no source that was read, or another question
  assert.match(kitchen('how long does raw chicken last in the fridge').ask, /fridge/);
});
