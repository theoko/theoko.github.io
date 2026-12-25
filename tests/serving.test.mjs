import test from 'node:test';
import assert from 'node:assert/strict';
import { serving, units } from '../tsearch/serving.js';
import { instant } from '../tsearch/instant.js';

const a = q => serving(q)?.answer ?? null;
test('how long a vegetable boils or steams, in both languages', () => {
  assert.equal(a('how long to boil potatoes'), '10 to 12 minutes'); assert.equal(a('How long do you boil carrots?'), '8 to 10 minutes'); assert.equal(a('how long to steam broccoli'), '5 minutes'); assert.equal(a('steaming time for asparagus'), '4 minutes');
  assert.equal(a('πόση ώρα βράζουν οι πατάτες;'), '10 έως 12 λεπτά'); assert.equal(a('μπρόκολο στον ατμό πόση ώρα'), '5 λεπτά'); assert.equal(a('πόση ώρα θέλουν τα παντζάρια να βράσουν'), '30 έως 45 λεπτά');
  assert.match(serving('how long to boil potatoes').lines.join(' '), /15 to 20 minutes.*cold salted water/s); assert.match(serving('how long to boil corn on the cob').lines.join(' '), /already boiling/);
  for (const q of ['πόση ώρα ψήνονται οι πατάτες', 'how long to steam potatoes', 'how long to boil water', 'how long to boil a frog', 'how long do carrots last']) assert.equal(a(q), null, q);
});
test('how much food for how many people, and what it is based on', () => {
  assert.equal(a('how much meat per person'), '225 g (½ lb)'); assert.equal(a('how much meat for 10 people'), '2.25 kg'); assert.equal(a('πόσο κρέας για 10 άτομα'), '2,25 κιλά'); assert.equal(a('how much pasta per person'), '75 g'); assert.equal(a('πόσα μακαρόνια για 4 άτομα'), '300 γρ.'); assert.equal(a('how much cheese for 8 people'), '440 to 920 g'); assert.equal(a('how much cheese for 10 people'), '550 g to 1.15 kg');
  assert.match(serving('how much pasta for 4 people').lines.join(' '), /460 g in all/); assert.deepEqual(['how much pasta per person', 'how much meat per person'].map(q => serving(q).source[0].split(',')[0]), ['British Dietetic Association', 'The Old Farmer’s Almanac']);
  assert.equal(a('how many people does 500g of pasta feed'), '6 portions'); assert.equal(a('μισό κιλό μακαρόνια πόσα άτομα'), '6 μερίδες'); assert.equal(a('1 κιλό πατάτες για πόσα άτομα'), '5 μερίδες');
  for (const q of ['how much meat for 0 people', 'how much meat for 9999 people', 'how much is meat', 'meat', 'πόσο κάνει το κρέας']) assert.equal(a(q), null, q);
});
test('bottles for guests are rounded up', () => {
  assert.equal(a('how much champagne for 20 people'), '4 bottles'); assert.equal(a('how much champagne for 6 people'), '1 bottle'); assert.equal(a('how much wine for 10 people'), '8 bottles'); assert.equal(a('πόσα μπουκάλια κρασί για 20 άτομα'), '15 μπουκάλια'); assert.equal(a('πόσο κρασί ανά άτομο'), '¾ του μπουκαλιού');
});
test('units of alcohol are those of the NHS, standard drinks those of the NIAAA', () => {
  // The table of the NHS: drinks as they are poured and their units.
  for (const [ml, p, n] of [[25, 40, 1], [35, 40, 1.4], [275, 4.6, 1.3], [125, 12, 1.5], [175, 12, 2.1], [250, 12, 3], [330, 5, 1.7], [440, 5.5, 2.4], [568, 3.6, 2], [568, 5.2, 3], [750, 13.5, 10]]) assert.ok(Math.abs(units(ml, p).uk - n) <= 0.13, `${ml} ml ${p}%`);
  // Its American examples are one drink each, and a bottle of wine with 12% has five.
  for (const [oz, p] of [[12, 5], [5, 12], [1.5, 40]]) assert.equal(Math.round(units(oz * 29.5735, p).us * 10) / 10, 1); assert.equal(Math.round(units(750, 12).us), 5);
  assert.equal(a('units of alcohol in a bottle of wine'), '10.1 units'); assert.equal(a('how many units in a pint'), '3 units'); assert.equal(a('how many standard drinks in a bottle of wine'), '5.7 standard drinks'); assert.equal(a('how many units in 330ml 5%'), '1.7 units'); assert.equal(a('πόσες μονάδες αλκοόλ έχει ένα μπουκάλι κρασί'), '10,1 μονάδες'); assert.equal(a('how many units a week'), '14 units'); assert.equal(a('standard drink'), '14 g of pure alcohol'); assert.equal(a('alcohol in beer'), '3.5 to 5.5%');
  for (const q of ['how many units in a mole', 'how much is a pint', 'units', 'how many units in 330ml 500%']) assert.equal(a(q), null, q);
});
test('the search page shows them as a card', () => { for (const q of ['how long to boil potatoes', 'how much meat for 10 people', 'πόσο κρασί για 12 άτομα', 'units in a beer']) assert.equal(instant(q, '2026-12-24')?.kind, 'basic', q); });
