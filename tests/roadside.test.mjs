import test from 'node:test';
import assert from 'node:assert/strict';
import { roadside } from '../tsearch/roadside.js';
import { instant } from '../tsearch/instant.js';

const is = l => { for (const [q, ask] of l) assert.equal(roadside(q)?.ask ?? null, ask, q); };

test('changing a wheel and starting with jump leads, in both languages', () => {
  is([['how to change a tyre', 'Changing a wheel'], ['How do I change a flat tire?', 'Changing a wheel'], ['flat tire', 'Changing a wheel'], ['πώς αλλάζω λάστιχο;', 'Αλλαγή λάστιχου'], ['έσκασε το λάστιχο τι κάνω', 'Αλλαγή λάστιχου']]);
  is([['how to jump start a car', 'Starting a car with jump leads'], ['jumper cables order', 'Starting a car with jump leads'], ['πώς βάζω μπρος με καλώδια', 'Εκκίνηση με καλώδια'], ['σύνδεση καλωδίων μπαταρίας', 'Εκκίνηση με καλώδια'], ['έμεινα από μπαταρία', 'Εκκίνηση με καλώδια']]);
});

test('the order of the cables is the safe one: red, red, black, and the last one never on the empty battery', () => {
  const v = roadside('jump leads order'), all = [v.answer, ...v.lines], at = re => all.findIndex(l => re.test(l));
  assert.ok(at(/Red to the \+ of the empty/) < at(/other red to the \+ of the good/)); assert.ok(at(/other red/) < at(/Black to the − of the good/)); assert.ok(at(/Black to the − of the good/) < at(/last black to bare metal/)); assert.match(all[at(/last black/)], /Not to its −/);
});

test('the nuts are loosened before the car goes up', () => {
  const v = roadside('how to change a wheel'), at = re => v.lines.findIndex(l => re.test(l)); assert.ok(at(/Loosen the nuts/) < at(/Set the jack/)); assert.match(v.answer, /motorway/);
});

test('nothing for a bicycle, a price or a jump', () => {
  is([['wheel', null], ['λάστιχο', null], ['how to change a bike tyre', null], ['how to jump higher', null], ['car battery', null], ['tyre price', null], ['when to change winter tires', null], ['ferris wheel', null]]);
  assert.equal(instant('how to jump start a car', '2026-12-24').kind, 'basic');
});
