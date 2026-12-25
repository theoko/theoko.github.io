import test from 'node:test';
import assert from 'node:assert/strict';
import { CARRY, pets } from '../tsearch/pets.js';
import { instant } from '../tsearch/instant.js';

const is = l => { for (const [q, ask, answer] of l) { const v = pets(q); assert.equal(v?.ask ?? null, ask, q); if (answer) assert.equal(v.answer, answer, q); } }, none = l => is(l.map(q => [q, null]));

test('what a dog or a cat may eat, in both languages', () => {
  is([['can dogs eat chocolate', 'Chocolate, for a dog', 'No, it is dangerous'], ['Is garlic bad for dogs?', 'Onion, garlic and leek, for a dog', 'No, it is dangerous'], ['can my dog have cheese', 'Cheese, for a dog', 'Yes, a little'], ['are bananas safe for dogs', 'Banana, for a dog', 'Yes'], ['can cats drink milk', 'Milk, for a cat', 'Better not']]);
  is([['Μπορεί ο σκύλος να φάει σοκολάτα;', 'Σοκολάτα, για σκύλο', 'Όχι, είναι επικίνδυνο'], ['τρώνε οι σκύλοι καρπούζι', 'Καρπούζι και πεπόνι, για σκύλο', 'Ναι'], ['οι γάτες πίνουν γάλα', 'Γάλα, για γάτα', 'Καλύτερα όχι'], ['κάνει να τρώει ο σκύλος κόκαλα από κοτόπουλο', 'Κόκαλα, για σκύλο', 'Όχι, είναι επικίνδυνο']]);
});

test('in Greek the animal and a dangerous food are enough', () => { is([['σκύλος σοκολάτα', 'Σοκολάτα, για σκύλο', 'Όχι, είναι επικίνδυνο'], ['γάτα κρεμμύδι', 'Κρεμμύδι, σκόρδο και πράσο, για γάτα']]); none(['σκύλος καρπούζι', 'σκύλος', 'κέικ σοκολάτα']); });
test('for something dangerous the vet is named, for a treat not', () => {
  for (const q of ['dog ate grapes', 'my dog ate chocolate what do i do']) assert.ok(pets(q).lines.some(l => /call a vet at once/.test(l)), q);
  assert.ok(pets('έφαγε ο σκύλος μου σταφύλια τι κάνω').lines.some(l => /κτηνίατρο/.test(l)));
  assert.ok(!pets('are bananas safe for dogs').lines.some(l => /call a vet/.test(l)));
});

test('a food that the source does not name gets no answer, and neither does a dish or a brand', () => {
  none(['can cats eat bananas', 'can i eat chocolate', 'hot dog', 'hot dog onions', 'chocolate dog', 'dog bone', 'cat and mouse', 'milk', 'best dog food', 'cat food', 'why do dogs eat grass', 'dog days']);
});

test('how long they live and how long they carry', () => {
  is([['how long do dogs live', 'How long they live: Dog', 'About 11 years'], ['πόσο ζει μια γάτα', 'Πόσο ζει: Γάτα', 'Περίπου 12 χρόνια'], ['life expectancy of a labrador', 'Labrador: how long they live', 'About 11.8 years'], ['how long is an elephant pregnant', 'Elephant: how long it is pregnant', 'About 660 days'], ['πόσο κρατάει η εγκυμοσύνη της γάτας', 'Γάτα: πόσο κρατάει η εγκυμοσύνη', 'Περίπου 65 ημέρες']]);
  none(['how long is a pregnancy', 'teenage pregnancy', 'how long do people live', 'lifespan of a car battery']);
  assert.ok(Object.keys(CARRY).length >= 10);
});

test('the lists and the way to the page', () => {
  is([['foods toxic to dogs', 'Dangerous for dogs'], ['τι δεν πρέπει να τρώει ο σκύλος', 'Επικίνδυνα για σκύλους'], ['what can cats not eat', 'Dangerous for cats']]);
  const v = instant('can dogs eat chocolate', '2026-12-24'); assert.equal(v.kind, 'basic'); assert.equal(v.source[0], 'Dogs Trust');
});
