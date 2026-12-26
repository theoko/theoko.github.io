// How much paint, how many tiles, how many litres: the measures of a search and the sums, worked out by hand here.
import test from 'node:test'; import assert from 'node:assert/strict';
import { room } from '../tsearch/room.js'; import { instant } from '../tsearch/instant.js';

const says = (q, answer, ask) => { const v = room(q); assert.ok(v, q); assert.equal(v.kind, 'handy'); assert.equal(v.answer, answer, q); if (ask) assert.match(v.ask, ask, q); return v; };
test('paint', () => {
  // A litre for 12 m², two coats, in steps of half a litre: 40 m² are 3.3 litres, 90 m² are 7.5.
  says('paint for 20 m2 wall', 'about 3.5 litres'); const four = says('how much paint for a 4x5 room', 'about 7.5 litres', /4 × 5 m, 2\.5 m high: 45 m²/); assert.match(four.lines[1], /ceiling is 20 m² and takes 3.5 litres more/); says('paint for a room 4 x 5 x 3 m', 'about 9 litres', /3 m high: 54 m²/);
  says('how much paint for a 12x14 ft room', 'about 2.5 gallons'); says('πόσο χρώμα για σπίτι 80 τετραγωνικά', 'περίπου 33,5 λίτρα', /περίπου 200 τ\.μ\. τοίχοι/); says('πόσο χρώμα για 80 τετραγωνικά', 'περίπου 13,5 λίτρα');
  // A size with a decimal is kept as it was written.
  says('how much paint for 12.5 m2', 'about 2.5 litres', /^12\.5 m²/); says('μπογιά για δωμάτιο 3,5 x 4', 'περίπου 6,5 λίτρα', /3,5 × 4 μ\./); says('paint for 40 m²', 'about 7 litres');
});
test('tiles, a floor, wallpaper and bricks', () => {
  const v = says('πόσα πλακάκια 60x60 για 20 τετραγωνικά', '62 πλακάκια', /60 × 60 εκ\./); assert.match(v.lines[0], /θέλει 56/); says('how many tiles for 15 m² 30x30', '184 tiles'); says('12x12 inch tiles for 100 sq ft', '110 tiles', /12 × 12 inches for 100 sq ft/); says('tiles for 4x5 m floor 60x60', '62 tiles'); says('πλακάκια 30x60 μπάνιο 6 τ.μ.', '37 πλακάκια');
  // In a surface told in square feet the tile is told in inches. How many fit in one m². And pieces of the usual sizes when none is told.
  says('how many 12x24 tiles for 100 sq ft', '55 tiles', /12 × 24 inches/); says('how many 30x60 tiles per square metre', '5.6 in one m²', /30 × 60 cm/); says('πόσα πλακάκια 20x20 στο τετραγωνικό', '25 σε ένα τ.μ.'); assert.match(says('how many tiles for 12 m2', '13.2 m²').lines[1], /74 tiles, of 60 × 60 cm 37/);
  says('laminate for 20 m2', '22 m²'); says('how much wallpaper for 4x3 room', '9 rolls'); says('how many bricks for 10 m2 wall', 'about 600 bricks');
});
test('what fills a hole', () => {
  says('how much water does a 100x40x50 aquarium hold', '200 litres'); for (const q of ['air conditioner size for 25 m2', 'ac size for 25 sqm']) says(q, 'about 12,000 BTU an hour'); says('κλιματιστικό για 25 τμ', 'περίπου 12.000 BTU'); assert.equal(room('ac milan 2 0'), null); assert.equal(room('air conditioner 1200 watts'), null); assert.match(says('concrete for slab 5m x 3m x 10cm', '1.5 m³').lines[0], /125 bags/); says('πόσο μπετόν για πλάκα 5x3x0.15', '2,25 κυβικά'); assert.match(says('how much gravel for 10 m2 5 cm deep', '0.5 m³').lines.join(' '), /0\.8 tonnes.*: 32\./); assert.match(says('how much soil for raised bed 2x1x0.3', '0.6 m³').lines[0], /50 litres: 12\./); says('aquarium 60x30x30 litres', '54 litres'); says('πισίνα 8x4x1.5 πόσα λίτρα', '48.000 λίτρα');
});
test('the size of an air conditioner', () => {
  const v = says('πόσα btu για 20 τετραγωνικά', 'περίπου 12.000 BTU'); assert.match(v.lines.join(' '), /ENERGY STAR ζητάει λιγότερα: 6\.000/); says('btu for 25 m2 room', 'about 12,000 BTU an hour'); says('πόσα btu για 13 τμ', 'περίπου 7.000 BTU'); says('how many btu for 300 sq ft', 'about 7,000 BTU an hour'); says('πόσα btu για 100 τετραγωνικά', 'Πάνω από ένα μηχάνημα');
});
test('what is something else', () => {
  for (const q of ['paint 2024', 'tile 5x5', 'gta 5 paint 3x', 'windows 11 paint', 'concrete jungle 3000', 'sand 4x4', '12000 btu', 'btu to kwh 9000', 'tiles 30x30', 'pool 8 ball', 'paint', 'carbon tax 20 m2', '4x5', '']) assert.equal(room(q), null, q);
  assert.equal(instant('πόσα πλακάκια 60x60 για 20 τετραγωνικά', '2026-12-24').kind, 'handy');
});
