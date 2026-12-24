import test from 'node:test';
import assert from 'node:assert/strict';
import { BAGS, THINGS, dimensions, ring, screen, sheet } from '../tsearch/dimensions.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', answer = q => dimensions(q)?.answer, all = q => { const a = dimensions(q); return a && [a.answer, ...a.lines].join(' '); };

test('paper: each sheet is half of the one before it, in cm, inches, pixels and grams', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => sheet('a', n).join('x')), ['841x1189', '594x841', '420x594', '297x420', '210x297', '148x210', '105x148', '74x105', '52x74', '37x52', '26x37']); assert.deepEqual(sheet('b', 5), [176, 250]); assert.deepEqual(sheet('c', 4), [229, 324]);
  assert.equal(answer('a4 size'), '21 × 29.7 cm'); assert.equal(answer('διαστάσεις α4'), '21 × 29,7 εκ.'); assert.equal(answer('a4 in pixels'), '2,480 × 3,508 pixels'); assert.equal(answer('a4 in inches'), '8.27 × 11.69 inches'); assert.equal(answer('πόσο ζυγίζει ένα α4'), '5 γρ.'); assert.equal(answer('us letter paper size'), '21.59 × 27.94 cm');
});

test('fields, balls, cards, batteries, beds and screens', () => {
  for (const [q, want] of [['διαστάσεις γηπέδου ποδοσφαίρου', /^100–110 × 64–75 μ/], ['football goal size', /^7\.32 × 2\.44 m/], ['how high is a basketball hoop', /^3\.05 m/], ['ύψος μπασκέτας', /^3,05 μ/], ['basketball court size', /^28 × 15 m/], ['size of an olympic pool', /^50 × 25 m/], ['volleyball net height', /^2\.43 m men/], ['size 5 football', /^68–70 cm/], ['tennis ball diameter', /^6\.54/], ['credit card size in mm', /^85\.6 × 53\.98 mm/], ['φωτογραφία διαβατηρίου διαστάσεις', /^4 × 6 εκ/], ['passport size', /^125 × 88 mm/], ['aa battery size', /^14\.5 mm across, 50\.5 mm long 1\.5 V/], ['cr2032 battery voltage', /^3 V/], ['king size bed dimensions', /^193 × 202 cm .*United Kingdom a king bed is 152 × 198 cm/], ['uk king size bed', /^152 × 198 cm/]]) assert.match(all(q) ?? 'nothing', want, q);
  const { w, h } = screen(55); assert.ok(Math.abs(Math.hypot(w, h) - 55 * 2.54) < 1e-9 && Math.abs(w / h - 16 / 9) < 1e-9); assert.equal(answer('55 inch tv dimensions'), '122 × 68 cm'); assert.equal(answer('how far to sit from a 65 inch tv'), '2–2.7 m'); assert.doesNotMatch(all('27 inch monitor width'), /sit/);
});

test('hand luggage: each airline with its own page, its extra bag and the day of reading', () => {
  assert.equal(answer('ryanair hand luggage size'), '40 × 30 × 20 cm'); assert.match(all('διαστάσεις χειραποσκευής aegean'), /^56 × 45 × 25 εκ\. .*ελικοφόρα 55 × 40 × 23/); assert.match(all('sky express χειραποσκευή κιλά'), /8 κιλά/);
  const list = dimensions('cabin bag size'); assert.match(list.answer, /^40 × 30 × 20 cm/); for (const [, name, size, , source] of BAGS) { assert.ok(list.lines[0].includes(`${name}: ${size.join(' × ')}`)); assert.ok(source[1].startsWith('https://')); assert.match(all(`${name} hand luggage size`), /Read on 24 December 2026/); assert.ok(size.every((v, i) => v >= [40, 30, 15][i])); }
});

test('rings: the European number is the way around in mm', () => {
  // The table of sizes of Wikipedia: US, inner circumference, inner diameter, letter of the United Kingdom.
  for (const [us, around, across, uk] of [[5, 49.3, 15.7, 'J½'], [6, 51.9, 16.5, 'L½'], [7, 54.4, 17.3, 'N½'], [8, 57, 18.1, 'P½'], [9, 59.5, 19, 'R½'], [10, 62.1, 19.8, 'T½']]) { const r = ring(around); assert.equal(r.us, us); assert.equal(r.uk, uk); assert.ok(Math.abs(r.mm - across) < .11); assert.ok(Math.abs(r.eu - around) <= .25); assert.match(all(`ring size ${us} in uk`), new RegExp(`^UK ${uk}`)); }
  assert.equal(answer('ring size 54'), 'US 6.75'); assert.equal(answer('δαχτυλίδι νούμερο 54 σε us'), 'US 6,75'); assert.equal(answer('ring size n in us'), 'US 6.75');
});

test('clothes: one row of numbers, and both meanings of EU', () => {
  assert.equal(answer('dress size 38 eu to us'), 'US 6–8'); assert.match(all('dress size 38 eu to us'), /German scale: DE 38, FR 40, IT 44, UK 12, US 8.*French one: DE 36, FR 38, IT 42, UK 10, US 6/); assert.equal(answer('uk 12 dress in eu'), 'EU 38–40'); assert.equal(answer('size 10 dress uk to us'), 'US 6'); assert.equal(answer('νούμερο 38 φόρεμα σε uk'), 'UK 10–12'); assert.equal(answer('suit size 50 eu to us'), 'UK / US 40'); assert.equal(answer('40 suit in eu'), 'EU 50'); assert.equal(answer("women's size m in eu"), 'EU 40–42');
  assert.notEqual(instant('eu size 38 in uk', DAY).ask, 'Women’s size EU 38'); // shoes, as before
});

test('names without a question about their size stay a search', () => {
  for (const q of ['a4', 'audi a4', 'α4', 'king size', 'ring', 'the ring', 'nba', 'basketball', 'table tennis', 'credit card', 'passport', '55 inch tv', 'best 55 inch tv', '55 inch tv price', 'ryanair', 'ryanair baggage fees', 'size', 'size 10', 'font size', 'sim card', 'how high is everest', 'size of greece', 'king', 'queen size', 'battery', 'c', 'vitamin d', 'e4 chess', 'group a4']) assert.equal(dimensions(q), null, q);
  assert.equal(instant('a4 size', DAY).kind, 'basic'); assert.equal(instant('55 inch in cm', DAY).kind, 'unit');
});

test('every thing has both languages, and a page to read', () => {
  for (const [words, name, short, lines, source] of THINGS) { new RegExp(words, 'u'); for (const pair of [name, short, ...lines]) { assert.equal(pair.length, 2, name[0]); assert.ok(pair.every(Boolean)); assert.match(pair[1], /[α-ωΑ-Ω]/u, name[0]); } assert.ok(source[1].startsWith('https://')); }
});

test('all sizes of paper and of beds at once, and the penalty mark', () => {
  const v = dimensions('paper sizes'); assert.match(v.lines[0], /A3 297 × 420, A4 210 × 297/); assert.equal(dimensions('διαστάσεις χαρτιού').answer, 'A4: 21 × 29,7 εκ.'); assert.ok(!/\.\./.test(dimensions('διαστάσεις χαρτιού').lines[0]));
  assert.match(dimensions('bed sizes').lines[0], /double 137 × 191/); assert.match(dimensions('διαστάσεις διπλού στρώματος').answer, /160, 180 ή 200/); assert.equal(dimensions('what is the distance of the penalty spot')?.answer ?? dimensions('distance of the penalty spot').answer, '11 m from the goal'); assert.equal(dimensions('απόσταση πέναλτι').answer, '11 μέτρα από το τέρμα');
  assert.equal(dimensions('penalty area size').answer, '40.3 × 16.5 m'); for (const q of ['paper', 'bed', 'penalty', 'πέναλτι', 'death penalty', 'penalty kick', 'bed bugs']) assert.equal(dimensions(q), null, q);
});

test('pictures for the social networks, cards and postcards', () => {
  for (const [q, a] of [['instagram post size', '1080 × 1350 pixels'], ['instagram story dimensions', '1080 × 1920 pixels'], ['instagram profile picture size', '320 × 320 pixels'], ['μέγεθος φωτογραφίας instagram', '1080 × 1350 πίξελ'], ['διαστάσεις story instagram', '1080 × 1920 πίξελ'], ['facebook cover size', '851 × 315 pixels'], ['youtube thumbnail size', '1280 × 720 pixels'], ['youtube banner size', '2560 × 1440 pixels'], ['linkedin banner size', '1584 × 396 pixels'], ['linkedin post image size', '1200 × 627 pixels'], ['twitter header size', '1500 × 500 pixels'], ['business card size', '85 × 55 mm'], ['διαστάσεις επαγγελματικής κάρτας', '85 × 55 χιλ.'], ['postcard size', '148 × 105 mm']]) assert.equal(dimensions(q)?.answer, a, q);
  for (const q of ['instagram', 'instagram post', 'youtube thumbnail', 'x post', 'business card', 'facebook', 'story']) assert.equal(dimensions(q), null, q);
});
