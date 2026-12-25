import test from 'node:test';
import assert from 'node:assert/strict';
import { hosting, pizzas, pours } from '../tsearch/hosting.js';
import { behind, eras, inEra, nextYear } from '../tsearch/eras.js';
import { opening } from '../tsearch/opening.js';
import { rosh } from '../tsearch/moons.js';
import { instant } from '../tsearch/instant.js';

const day = '2026-12-25', check = (f, q, re) => { const v = f(q); assert.ok(v, `no answer: ${q}`); assert.match(`${v.ask} | ${v.answer} | ${v.lines.join(' ')}`, re, q); assert.equal(v.el, /[α-ω]/i.test(q), q); }, says = (q, re) => check(hosting, q, re);

test('glasses, shots and pizzas are counted', () => {
  assert.equal(pours(750, 150), 5); assert.equal(pours(750, 125), 6); assert.equal(pours(700, 25), 28); assert.equal(pours(1000, 25), 40); assert.equal(pizzas(8), 3); assert.equal(pizzas(10), 4); assert.equal(pizzas(16), 6); assert.equal(pizzas(8, 2), 2);
  says('how many glasses in a bottle of wine', /\| 5 glasses \|.*125 ml: 6/); says('how many glasses of champagne in a bottle', /\| 6 glasses \|/); says('πόσα ποτήρια βγάζει ένα μπουκάλι κρασί', /\| 5 ποτήρια \|/); says('how many shots in a fifth', /\| 17 shots \|/); says('how many shots in a handle', /\| 39 shots \|/); says('how many beers in a keg', /\| 165 beers \|/);
  says('how many pizzas for 10 people', /\| 4 large pizzas \|/); says('how many pizzas for 12 kids', /\| 3 large pizzas \|/); says('πόσες πίτσες για 10 άτομα', /\| 4 μεγάλες πίτσες \|/); says('pizza for 2', /\| 1 large pizza \|/);
  says('how many appetizers per person', /\| 8 to 12 pieces \|/); says('how many appetizers for 20 people', /\| 160 to 240 pieces \|.*so 120/); says('how much ice for 50 people', /50 to 100 lb \(23 to 45 kg\)/);
});

test('warming up food, and food of some days ago', () => {
  says('how to reheat turkey', /74 °C \(165 °F\)/); says('how to reheat gravy', /Until it boils/); says('how to reheat rice', /once only, within a day/); says('can you reheat food twice', /only once/); says('πώς ζεσταίνω τη γαλοπούλα', /74 °C/); says('πόσες φορές ζεσταίνεται το φαγητό', /μία μόνο φορά/);
  says('can you eat turkey after 5 days', /\| No, throw it out/); says('is 4 day old chicken safe to eat', /\| Yes, if it was cooled in time/); says('can i eat 3 day old rice', /\| No, throw it out/);
});

test('alcohol: time only, and no sum for driving', () => {
  says('how to sober up fast', /Only time helps.*112/); says('does coffee sober you up', /Only time helps/); says('πώς ξεμεθάω γρήγορα', /Μόνο με τον χρόνο.*166/); says('how long does alcohol stay in your system', /About an hour for each drink.*does not drive/); says('how long does wine stay in your system', /About an hour/); says('σε πόση ώρα φεύγει το αλκοόλ', /δεν οδηγεί/);
});

test('names and other searches are no such questions', () => {
  for (const q of ['wine', 'pizza', 'pizza hut', 'ice age', 'turkey', 'champagne', 'keg', 'shots fired', 'bottle', 'appetizers', 'alcohol', 'sober', 'how to reheat', 'pizza for everyone', 'how many people in greece', 'ice hockey', 'κρασί', 'πίτσα', 'αλκοόλ', 'how many pizzas', 'how long does wine last', 'how long does beer last']) assert.equal(hosting(q), null, q);
});

test('a day in the calendars of others', () => {
  // New years that are printed everywhere: Rosh Hashanah 5787 on 12 September 2026, Nowruz 1405 on 21 March 2026, the Ethiopian 2019 on 11 September 2026, 1 Muharram 1448 on 16 June 2026.
  const v = (id, d) => { const x = inEra(id, d); return `${x.day} ${x.year}`; };
  assert.equal(v('hebrew', '2026-09-12'), '1 5787'); assert.equal(v('persian', '2026-03-21'), '1 1405'); assert.equal(v('ethiopic', '2026-09-11'), '1 2019'); assert.equal(v('islamic-umalqura', '2026-06-16'), '1 1448'); assert.equal(v('buddhist', day), '25 2569'); assert.equal(inEra('japanese', day).year, 8);
  for (let y = 2025; y < 2040; y++) assert.equal(nextYear('hebrew', `${y}-01-01`).date, rosh(y), `${y}`);
  assert.equal(behind('2026-12-25'), 13); assert.equal(behind('1900-02-28'), 12); assert.equal(behind('1900-03-01'), 13); assert.equal(behind('2100-02-28'), 13); assert.equal(behind('2100-03-01'), 14); assert.equal(behind('1582-10-15'), 10);
  assert.deepEqual(inEra('julian', '2027-01-07'), { day: 25, month: 'December', year: 2026 }); assert.deepEqual(inEra('julian', '1923-03-01', true), { day: 16, month: 'Φεβρουαρίου', year: 1923 });
});

test('questions about other calendars', () => {
  const ask = (q, re) => check(x => eras(x, day), q, re); ask('what year is it in the hebrew calendar', /\| 5787 \|.*5788 begins on October 2, 2027/); ask('hijri date today', /\| 16 Rajab 1448 \|/); ask('what year is it in ethiopia', /\| 2019 \|/); ask('what year is it in japan', /\| Reiwa 8 \|/); ask('january 7 2027 in the julian calendar', /\| 25 December 2026 \|/);
  ask('what year is it in other calendars', /5787.*1448.*2019.*1405.*2569/); ask('σήμερα με το παλιό ημερολόγιο', /\| 12 Δεκεμβρίου 2026 \|/); ask('τι έτος έχουν στην Αιθιοπία', /\| 2019 \|/); ask('ισλαμική ημερομηνία σήμερα', /16 Ρατζάμπ 1448/);
  for (const q of ['hebrew calendar', 'julian calendar', 'julian date', 'old year', 'jewish holidays', 'thai food', 'japanese era', 'christmas in the julian calendar', 'παλιό ημερολόγιο', 'εβραϊκό ημερολόγιο', 'arabic', 'islamic art']) assert.equal(eras(q, day), null, q);
});

test('Christmas Day in the shops of the United States', () => {
  const ask = (q, re, home = 'US', today = day) => check(x => opening(x, today, home), q, re), no = (q, home = 'US') => assert.equal(opening(q, day, home), null, `${q} ${home}`);
  ask('is walmart open on christmas', /^Walmart on Christmas Day 2026.*\| Closed/); ask('is cvs open on christmas day', /\| Open, about 10 am to 5 pm/); ask("is mcdonald's open on christmas day", /\| Some are open/); ask('what stores are open on christmas day', /Closed: Walmart, Target/); ask('is target open on christmas 2027', /going by 2026/); ask('is costco open on christmas', /\| Closed/);
  ask("is walmart open on new year's day", /6 am to 11 pm/); no('what stores are open on christmas day', 'GR'); no('is starbucks open on christmas day', 'GB'); no('is walmart open'); no('apple');
});

test('the animal of a year, asked in other words', () => { for (const q of ['2027 zodiac animal', 'year of the goat 2027', 'what animal year is 2027', 'τι ζώο είναι το 2027']) { const v = instant(q, day); assert.equal(v?.kind, 'sign', q); assert.equal(v.y, 2027, q); } });

test('the search box shows them', () => { assert.equal(instant('how many glasses in a bottle of wine', day)?.answer, '5 glasses'); assert.equal(instant('what is the hebrew year', day)?.answer, '5787'); assert.match(instant('can you freeze mashed potatoes', day)?.answer, /up to 1 year/); assert.equal(instant('how long does wine last', day)?.answer, '3 to 5 days'); });
