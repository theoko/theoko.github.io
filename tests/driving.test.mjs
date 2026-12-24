import test from 'node:test';
import assert from 'node:assert/strict';
import { DRINK, SPEED, driving } from '../tsearch/driving.js';
import { instant } from '../tsearch/instant.js';

const says = q => driving(q)?.answer ?? null;

test('speed limits by country and by road', () => {
  for (const [q, a] of [['speed limit germany', 'No general limit'], ['autobahn speed limit', 'No general limit'], ['speed limit in italy motorway', '130 km/h'], ['speed limit uk', '70 mph'], ['speed limit in towns in spain', '30 or 50 km/h'], ['speed limit switzerland expressway', '100 km/h'], ['speed limit malta motorway', 'There are no motorways'],
    ['όριο ταχύτητας εθνική οδός', '130 χλμ./ώρα'], ['όριο ταχύτητας στην πόλη', '30 ή 50 χλμ./ώρα'], ['όρια ταχύτητας στην Κύπρο', '100 χλμ./ώρα'], ['όριο ταχύτητας επαρχιακός δρόμος', '90 χλμ./ώρα'], ['όριο ταχύτητας εκτός πόλης', '90 χλμ./ώρα']]) assert.equal(says(q), a, q);
  assert.match(driving('όριο ταχύτητας').lines.join(' '), /1 Ιανουαρίου 2026/); assert.match(driving('speed limit france').lines.join(' '), /rain 110/);
  for (const q of ['speed limit', 'speed limit usa', 'maximum speed of a cheetah', 'speed of light', 'wind speed', 'όριο ταχύτητας αττική οδός', 'top speed bugatti']) assert.equal(driving(q), null, q);
});
test('the numbers of every country are in order', () => {
  for (const [code, [town, rural, express, motor]] of Object.entries(SPEED)) { assert.ok(town >= 30 && town <= 50 && rural > town && rural <= 100, code); if (express) assert.ok(express >= rural, code); if (motor > 0) assert.ok(motor >= rural && motor <= 140 && motor >= express, code); assert.ok(DRINK[code], code); }
  assert.deepEqual(Object.keys(SPEED).sort(), Object.keys(DRINK).sort()); for (const [code, l] of Object.entries(DRINK)) assert.ok(l.every(v => v >= 0 && v <= .8) && l[1] <= l[0] && l[2] <= l[0], code);
});
test('alcohol: the limit of the law, and never a number of glasses', () => {
  for (const [q, a] of [['drink driving limit greece', '0.5 g per litre of blood'], ['όριο αλκοόλ οδήγηση', '0,5 γρ. ανά λίτρο αίματος'], ['blood alcohol limit czech republic', 'None at all'], ['drink driving limit uk', '0.8 g per litre of blood'], ['can I drive after 2 beers', 'Better none'], ['πόσες μπύρες μπορώ να πιω για να οδηγήσω', 'Καλύτερα κανένα']]) assert.equal(says(q), a, q);
  assert.match(driving('drink driving limit sweden').lines.join(' '), /The safe answer is none/); assert.match(driving('drink driving limit uk').lines.join(' '), /Scotland/); assert.equal(driving('alcohol'), null); assert.equal(driving('drink driving limit japan'), null);
});
test('fines of the Greek Highway Code', () => {
  for (const [q, a] of [['πρόστιμο κόκκινο φανάρι', '700 € και 60 ημέρες χωρίς δίπλωμα'], ['πρόστιμο για κινητό', '350 € και 30 ημέρες χωρίς δίπλωμα'], ['πρόστιμο χωρίς ζώνη', '350 € και 30 ημέρες χωρίς δίπλωμα'], ['πρόστιμο υπερβολική ταχύτητα', '150 έως 2.000 €'], ['πρόστιμο αλκοόλ', '350 έως 1.200 €'], ['fine for speeding in greece', '€150 to €2,000'], ['red light fine greece', '€700 and 60 days without the licence']]) assert.equal(says(q), a, q);
  for (const q of ['πρόστιμο', 'πρόστιμο ΚΤΕΟ', 'ποινή φυλάκισης', 'fine art greece', 'red light fine', 'fine', 'red light district']) assert.equal(driving(q), null, q);
});
test('every answer names its page, and the search takes it', () => {
  for (const code of Object.keys(SPEED)) { const a = driving(`speed limit ${new Intl.DisplayNames(['en'], { type: 'region' }).of(code)}`); assert.ok(a, code); assert.match(a.source[1], /^https:\/\//); assert.ok(a.lines.every(l => l && !/undefined|NaN|\.\./.test(l)), code); }
  assert.equal(instant('όριο ταχύτητας', '2026-12-24').kind, 'basic');
});
