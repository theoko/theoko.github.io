// How long something boils and in how much water, what stands in for an egg or for buttermilk, how much salt, sugar or vitamin D a day takes, and exercises.
import test from 'node:test'; import assert from 'node:assert/strict';
import { GRAIN, PULSE, SKILLS, stove } from '../tsearch/stove.js'; import { SWAPS, swap } from '../tsearch/swap.js'; import { LIMITS, VITAMINS, daily } from '../tsearch/daily.js'; import { body } from '../tsearch/body.js'; import { house } from '../tsearch/house.js'; import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-26', whole = a => { assert.ok(a.source[0] && a.source[1].startsWith('https://') && (a.also || []).every(p => p[0] && p[1].startsWith('https://')), a.ask); assert.ok(a.answer && a.lines.every(l => typeof l === 'string' && l && !/undefined|NaN|null|\s{2}/.test(l)), a.ask); return a; };
const says = (f, q) => { const a = f(q); assert.ok(a, q); return `${whole(a).ask}: ${a.answer}`; }, none = (f, l) => { for (const q of l) assert.equal(f(q), null, q); };

test('how long it boils, and in how much water', () => {
  assert.equal(says(stove, 'quinoa water ratio'), 'Quinoa: 2 cups of water for 1, 12 to 15 minutes'); assert.equal(says(stove, 'how to cook quinoa'), says(stove, 'how long to cook quinoa')); assert.match(says(stove, 'how much water for couscous'), /^Couscous: 1 cup of water for 1, 10 minutes off the heat/);
  assert.equal(says(stove, 'pasta cooking time'), 'Dry pasta, boiled: 8 to 12 minutes'); assert.match(says(stove, 'how much water for pasta'), /1 litre of water and 10 g of salt for every 100 g/); assert.equal(says(stove, 'πόση ώρα βράζουν οι φακές'), 'Φακές, στο νερό: 15 έως 60 λεπτά, χωρίς μούλιασμα'); assert.equal(says(stove, 'πόση ώρα βράζουν τα ρεβίθια'), 'Ρεβίθια, στο νερό: 1½ έως 2 ώρες, μετά από μία νύχτα στο νερό');
  assert.equal(says(stove, 'how to make porridge'), 'Porridge from rolled oats: 1 cup of water for ½ cup of oats, 3 to 5 minutes'); assert.equal(says(stove, 'how to bake chicken breast'), 'Chicken breast: 20 to 30 minutes in the oven at 180 °C (350 °F)');
  // Red kidney beans are poisonous raw: whoever asks how to cook them reads it.
  assert.match(whole(stove('how long to cook kidney beans')).lines.join(' '), /poisonous raw/); assert.match(whole(stove('πόση ώρα βράζουν τα κόκκινα φασόλια')).lines.join(' '), /τοξικά ωμά/);
  none(stove, ['pasta', 'quinoa', 'lentils', 'coffee', 'tea', 'oats', 'porridge', 'porridge recipe', 'pasta recipe', 'chicken', 'chicken recipe', 'μακαρόνια', 'φακές', 'κοτόπουλο', 'coffee shop', 'coffee price', 'green tea benefits', 'how to grow lentils', 'chicken nuggets', 'how to draw a chicken']);
});

test('coffee by the cup', () => {
  // 60 g for a litre: four cups of 180 ml are 720 ml and 43 g.
  assert.equal(says(stove, 'coffee to water ratio'), 'Coffee and water: 60 g of coffee for a litre of water'); assert.match(says(stove, 'how much coffee for 4 cups'), /4 cups of 180 ml: 8 level tablespoons, about 43 g/); none(stove, ['how much coffee per day', 'how much is a coffee in athens', 'how much caffeine in coffee']);
});

test('what stands in for something that is missing', () => {
  for (const q of ['egg substitute', 'what can i use instead of eggs', 'replacement for eggs in baking']) assert.equal(says(swap, q), 'Instead of an egg: 1 tablespoon of ground flax or chia with 3 of water', q); for (const q of ['υποκατάστατο αυγού', 'τι βάζω αντί για αυγό στο κέικ']) assert.equal(swap(q)?.ask, 'Αντί για αυγό', q);
  assert.equal(says(swap, 'buttermilk substitute'), 'Instead of buttermilk, 1 cup: Milk with a tablespoon of lemon or vinegar'); assert.match(says(swap, 'substitute for baking powder'), /¼ teaspoon of baking soda and ½ of cream of tartar/);
  // What follows "instead of" is missing, the other thing is there.
  assert.match(swap('butter instead of oil').ask, /^Instead of oil/); assert.match(swap('oil instead of butter').ask, /^Instead of butter/); assert.match(swap('κορν φλάουρ αντί για αλεύρι').ask, /^Αντί για αλεύρι/);
  none(swap, ['egg', 'butter', 'milk', 'sugar substitute', 'milk alternatives', 'substitute teacher', 'instead', 'alternative to google', 'alternatives to netflix', 'αυγό', 'αντί', 'instead of you', 'meat substitute']);
});

test('how much of it in a day', () => {
  assert.equal(says(daily, 'how much salt per day'), 'Salt in a day: Less than 5 to 6 g, one teaspoon'); assert.equal(says(daily, 'πόση ζάχαρη την ημέρα'), 'Ζάχαρη την ημέρα: Το πολύ 30 γρ., περίπου 7 κύβοι'); assert.equal(says(daily, 'how much fiber do i need'), 'Fibre in a day: 30 g'); assert.equal(says(daily, 'five a day'), 'Fruit and vegetables in a day: 5 portions of 80 g, 400 g in all'); assert.equal(says(daily, 'how many eggs a day'), 'Eggs in a day: One a day is fine for healthy adults');
  for (const q of ['how much alcohol is safe', 'is one glass of wine a day ok', 'πόσο αλκοόλ είναι ασφαλές', 'πόσα ποτήρια κρασί την ημέρα']) assert.match(says(daily, q), /No amount is known to be safe|Δεν υπάρχει ποσότητα/, q); assert.equal(instant('how much alcohol is safe', DAY).ask, 'Alcohol and health');
  assert.equal(says(daily, 'how much vitamin d per day'), 'Vitamin D in a day: 10 micrograms (400 IU)'); assert.equal(says(daily, 'πόση βιταμίνη C την ημέρα'), 'Βιταμίνη C την ημέρα: 40 mg'); assert.equal(says(daily, 'how much iron do women need per day'), 'Iron in a day: 14.8 mg women up to 49, 8.7 mg everybody else'); assert.equal(says(daily, 'vitamin b12 daily dose'), 'Vitamin B12 in a day: 1.5 micrograms');
  // Water stands in health.js, and is asked for in the same words.
  assert.equal(instant('how much water per day', DAY).ask, instant('how much water should i drink', DAY).ask); assert.equal(instant('πόσο νερό την ημέρα', DAY).ask, 'Νερό την ημέρα για έναν ενήλικα');
  none(daily, ['salt', 'sugar', 'iron', 'iron man', 'vitamin d', 'vitamin c', 'alcohol', 'wine', 'how much wine', 'eggs', 'potassium', 'how much sugar in coke', 'how many beers can i drink and drive', 'how much is a beer', 'vitamin d in pregnancy', 'how much salt for my dog per day', 'how much iron for a baby', 'alcohol limit greece', 'daily mail', 'sugar daddy', 'αλάτι', 'σίδηρος', 'ζάχαρη']);
});

test('exercises, and how much of them', () => {
  for (const [q, want] of [['how to do a push up', 'How to do a push-up'], ['how to do a squat', 'How to do a squat'], ['how to stretch', 'How to stretch'], ['box breathing', 'Box breathing'], ['how to relax', 'A breathing exercise that calms'], ['couch to 5k', 'From the couch to 5 km'], ['how to run 5k', 'From the couch to 5 km'], ['how much exercise per week', 'Exercise in a week for an adult'], ['πόση άσκηση την εβδομάδα', 'Άσκηση την εβδομάδα για έναν ενήλικα'], ['πώς κάνω καθίσματα', 'Πώς γίνονται τα καθίσματα (squat)'], ['πώς ξεκινάω τρέξιμο', 'Από τον καναπέ στα 5 χιλιόμετρα']]) assert.equal(whole(body(q)).ask, want, q);
  none(body, ['squat', 'push', 'stretch', 'exercise', '5k', '5 km in miles', 'box', 'running', 'relax', 'exercise bike', 'stretch marks', 'καθίσματα']);
});

test('no text is missing, and none stands in the wrong language', () => {
  const greek = /[α-ωά-ώ]/i, pair = (p, at) => { assert.equal(p.length, 2, at); assert.ok(p[0] && p[1] && !greek.test(p[0]), `${at}: ${p[0]}`); assert.ok(greek.test(p[1]) || /^[^\p{Ll}]*$|^\d+(?:[.,]\d+)? mg$|^Σε |spice/u.test(p[1]), `${at}: ${p[1]}`); };
  for (const [name, set] of Object.entries({ SKILLS, LIMITS })) for (const [key, x] of Object.entries(set)) { pair(x.ask, `${name}.${key}`); if (x.answer) pair(x.answer, key); for (const p of [...(x.steps || []), ...(x.lines || [])]) pair(p, `${name}.${key}`); for (const p of x.from) assert.ok(p[1].startsWith('https://'), p[1]); }
  for (const [, ask, answer, lines, from] of SWAPS) { pair(ask, ask[0]); pair(answer, ask[0]); lines.forEach(p => pair(p, ask[0])); assert.ok(from.length && from.every(p => p[1].startsWith('https://')), ask[0]); } for (const [, name, amount, food, most, page] of VITAMINS) { pair(name, name[0]); pair(amount, name[0]); assert.ok(food || most, name[0]); for (const p of [food, most]) if (p) pair(p, name[0]); assert.match(page, /^[a-z-]+$/); }
  assert.ok(GRAIN.length > 8 && PULSE.length > 5); assert.equal(house('how to cook rice').ask, 'White rice'); assert.equal(instant('how to make rice pudding', DAY)?.kind, 'recipe');
});
