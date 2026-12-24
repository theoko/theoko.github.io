import test from 'node:test';
import assert from 'node:assert/strict';
import { LETTERS, charts, inchesFor } from '../tsearch/charts.js';
import { instant } from '../tsearch/instant.js';

const a = q => charts(q)?.answer, all = q => { const x = instant(q, '2026-12-24'); return x?.kind === 'basic' ? [x.ask, x.answer, ...x.lines].filter(Boolean).join(' ') : ''; };

test('clothes: the letters follow each other without a gap, and a chest finds its own', () => {
  LETTERS.forEach((x, i) => { assert.ok(x[1] < x[2] && x[3] < x[4], x[0]); if (i) { assert.equal(x[1], LETTERS[i - 1][2]); assert.equal(x[3], LETTERS[i - 1][4]); } });
  assert.equal(a('chest 100 cm what size'), 'men M, women L'); assert.equal(a('chest 100 cm size men'), 'M'); assert.equal(a('στήθος 96 εκατοστά τι μέγεθος'), 'M'); assert.match(all('clothing size chart'), /M 94–102.*Women: .*M 90–98/); assert.match(all('μεγέθη ρούχων σε εκατοστά'), /Γυναικεία/); assert.doesNotMatch(all("women's clothing size chart"), /94–102/);
  for (const q of ['size m in cm', 'clothing store', 'chest pain', 'chest 300 cm size', 'size chart']) assert.equal(charts(q), null, q);
});
test('jeans, rings', () => {
  assert.equal(a('w32 l34'), '81 cm around the waist, 86 cm leg'); assert.equal(a('jeans size 32 in eu'), '81 cm around the waist'); assert.equal(a('τζιν νούμερο 30'), '76 εκ. μέση'); assert.match(all('jeans size 32'), /40 at Primark and 46 at Hugo Boss/); assert.doesNotMatch(all('jeans size 34'), /Primark and/);
  assert.match(all('ring size chart'), /US 7 = EU 55 = UK N½, 17\.3 mm/); assert.match(all('μεγέθη δαχτυλιδιών'), /17,3 χιλ\./); for (const q of ['best jeans', 'levis 501', 'w16', 'lord of the rings', 'olympic rings size', 'ring size 7 in eu']) assert.equal(charts(q), null, q);
});
test('a television by distance: 30 degrees, 40 for films', () => {
  assert.equal(Math.round(inchesFor(3, 30)), 73); assert.equal(Math.round(inchesFor(3, 40)), 99); const wide = inchesFor(2, 30) * 0.0254 * 16 / Math.sqrt(337); assert.ok(Math.abs(2 * Math.atan(wide / 2 / 2) * 180 / Math.PI - 30) < 1e-9);
  assert.equal(a('tv size for 3 meters'), 'About 73 inches'); assert.equal(a('what size tv for 10 feet'), 'About 74 inches'); assert.equal(a('πόσες ίντσες τηλεόραση για 2,5 μέτρα'), 'Περίπου 61 ίντσες'); assert.match(all('what size tv should i buy'), /3 m: 73″/); for (const q of ['tv for 3 people', 'τηλεόραση για σήμερα', '55 inch tv size', 'tv', 'tv shows']) assert.equal(charts(q), null, q);
});
test('body mass index and tyres: what to know without a number', () => {
  assert.match(all('how to calculate bmi'), /70 ÷ 1\.75 ÷ 1\.75 = 22\.9/); assert.equal((70 / 1.75 / 1.75).toFixed(1), '22.9'); assert.equal(a('normal bmi'), '18.5 to 25'); assert.match(all('δείκτης μάζας σώματος'), /18,5 έως 25 υγιές/); assert.match(instant('bmi 70 kg 175 cm', '2026-12-24').answer, /22\.9/, 'with numbers it is worked out as before');
  for (const q of ['tyre pressure', 'tire pressure for honda civic', 'what should my tire pressure be']) assert.match(a(q), /driver’s door/, q); assert.match(a('πίεση ελαστικών για toyota yaris'), /πόρτας του οδηγού/); for (const q of ['tire pressure light', 'bike tyre pressure', 'πίεση', 'πίεση 13 8', '32 psi in bar']) assert.equal(charts(q), null, q);
  for (const [bar, psi] of [[2.2, 32], [2.4, 35], [2.6, 38]]) assert.equal(Math.round(bar * 14.5038), psi);
});
