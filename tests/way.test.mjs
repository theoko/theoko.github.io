// tSearch: "distance Athens London", "διάρκεια πτήσης Αθήνα Νέα Υόρκη", and two subjects side by side in Greek. The places of the finder and the facts are made up; the coordinates of the cities are rounded.
import test from 'node:test'; import assert from 'node:assert/strict';
import { about, aloft, between, way } from '../tsearch/way.js'; import { ends } from '../tsearch/way-card.js'; import { instant } from '../tsearch/instant.js'; import { FACTS } from '../tsearch/compare.js'; import { greekRows, greekTimes, labelOf } from '../tsearch/side-words.js';

const read = q => { const w = way(q); return w && [w.ask, ...w.cuts.map(c => c.join(' + '))].join(' | '); };
test('way: two names with nothing between them, in both languages', () => {
  for (const [q, s] of [['distance Athens London', 'far | Athens + London'], ['Athens London distance', 'far | Athens + London'], ['km from Athens to Patras', 'far | Athens + Patras'], ['Athens to Patras km', 'far | Athens + Patras'], ['distance Athens New York', 'far | Athens + New York | Athens New + York'], ['απόσταση Αθήνα Λονδίνο', 'far | Αθήνα + Λονδίνο'], ['Αθήνα Λονδίνο απόσταση', 'far | Αθήνα + Λονδίνο'], ['πόσα χιλιόμετρα Αθήνα Θεσσαλονίκη;', 'far | Αθήνα + Θεσσαλονίκη'], ['Αθήνα Πάτρα χιλιόμετρα', 'far | Αθήνα + Πάτρα']]) assert.equal(read(q), s, q);
});
test('way: how long a flight or a drive is', () => {
  for (const [q, s] of [['flight time Athens London', 'fly | Athens + London'], ['Athens to London flight time', 'fly | Athens + London'], ['how long is the flight from Athens to London?', 'fly | Athens + London'], ['how long does it take to fly from Athens to London', 'fly | Athens + London'], ['πόσες ώρες πτήση Αθήνα Λονδίνο', 'fly | Αθήνα + Λονδίνο'], ['πόση ώρα είναι η πτήση από την Αθήνα για το Λονδίνο;', 'fly | Αθήνα + Λονδίνο'], ['διάρκεια πτήσης Αθήνα Λονδίνο', 'fly | Αθήνα + Λονδίνο'], ['πόσες ώρες είναι Αθήνα Λονδίνο με αεροπλάνο', 'fly | Αθήνα + Λονδίνο'], ['how long is the drive from Athens to Patras', 'drive | Athens + Patras'], ['driving distance Athens Patras', 'drive | Athens + Patras'], ['πόση ώρα είναι με το αυτοκίνητο Αθήνα Πάτρα', 'drive | Αθήνα + Πάτρα']]) assert.equal(read(q), s, q);
});
test('way: other questions are left alone', () => {
  for (const q of ['', 'distance', 'απόσταση', 'distance learning', 'long distance running', 'social distance rules', 'flight time', 'flight duration calculator', '5 miles to km', 'how far is Ena from Dyo', 'απόσταση Αθήνα - Σπάρτη', 'πόσο απέχει η Αθήνα', 'cheap flights Athens London']) assert.equal(way(q), null, q);
  assert.equal(instant('distance to the moon', '2026-12-24').kind, 'planet'); assert.equal(instant('απόσταση από τον ήλιο', '2026-12-24').kind, 'planet'); assert.equal(instant('5 miles to km', '2026-12-24').kind, 'unit'); assert.equal(instant('distance Athens London', '2026-12-24').guess, true); assert.equal(instant('απόσταση Αθήνα Λονδίνο', '2026-12-24').guess, undefined);
});
const city = (name, country_code, population, latitude = 0, longitude = 0, more = {}) => ({ name, country_code, population, latitude, longitude, ...more });
test('way: a town that nobody knows needs the other place in the same country', async () => {
  const all = { ena: city('Ena', 'GR', 5e5), dyo: city('Dyo', 'GB', 9e5), small: city('Small', 'GR', 3000), tiny: city('Tiny', 'GR', 40), far: city('Far', 'US', 3000), isle: city('Isle', 'GR', 0, 0, 0, { feature_code: 'PAGE' }), 'new ena': city('New Ena', 'US', 8e6) }, find = async ({ place, loose }) => { const p = all[place]; return p && (!loose || p.population > 20000) ? p : null; }, l = async cuts => (await ends(cuts, find))?.map(p => p.name).join() || null;
  assert.equal(await l([['ena', 'dyo']]), 'Ena,Dyo'); assert.equal(await l([['ena', 'small']]), 'Ena,Small'); assert.equal(await l([['ena', 'tiny']]), 'Ena,Tiny'); assert.equal(await l([['small', 'isle']]), 'Small,Isle'); assert.equal(await l([['ena', 'far']]), null, 'a village of that name in another country'); assert.equal(await l([['small', 'tiny']]), null); assert.equal(await l([['dyo new', 'ena'], ['dyo', 'new ena']]), 'Dyo,New Ena'); assert.equal(await l([['x', 'y']]), null);
  await assert.rejects(ends([['ena', 'dyo']], async () => { throw new Error('offline'); }));
});
test('way: the numbers', () => {
  const athens = { latitude: 37.98, longitude: 23.73 }, w = between(athens, { latitude: 51.51, longitude: -0.13 }); assert.equal(w.km, 2390); assert.equal(w.miles, 1490); assert.equal(w.toward, 7); assert.equal(w.minutes, 205); assert.match(w.road, /^https:\/\/www\.openstreetmap\.org\/directions\?engine=fossgis_osrm_car&route=37\.9800%2C23\.7300%3B51\.5100%2C-0\.1300$/); assert.equal(between(athens, athens), null); assert.equal(between(athens, {}), null);
  assert.deepEqual([3.14159, 45.6, 999.4, 7928].map(about), [3.1, 46, 999, 7930]); assert.equal(aloft(100), 0); assert.equal(aloft(300), 50); assert.equal(aloft(7930), 600);
});
test('side by side in Greek: every fact has a name, numbers and dates are written as Greek does', () => {
  for (const [p, label] of FACTS) assert.match(labelOf(p), /^[Α-ΩΆ-Ώ][^a-z]*$/u, `${p} ${label}`);
  const row = (p, a, b, more) => ({ p, label: 'x', a: { text: a }, b: { text: b }, ...more }), l = greekRows([row('P1082', '1,234,567', '2.5 million', { ratio: 0.5 }), row('P2131', '$1.25 trillion', '$9 billion'), row('P569', 'March 3, 1847', '428 BC'), row('P37', 'ελληνικά', 'ελληνικά, αγγλικά, γαλλικά and 3 more'), row('P246', 'Au', 'Fe')]);
  assert.deepEqual(l.map(r => [r.label, r.a.text, r.b.text]), [['Κάτοικοι', '1.234.567', '2,5 εκατ.'], ['ΑΕΠ', '1,25 τρισ. δολάρια', '9 δισ. δολάρια'], ['Γέννηση', '3 Μαρτίου 1847', '428 π.Χ.'], ['Επίσημη γλώσσα', 'ελληνικά', 'ελληνικά, αγγλικά, γαλλικά και άλλα 3'], ['Σύμβολο', 'Au', 'Fe']]); assert.equal(l[0].ratio, 0.5); assert.equal(greekTimes(2.5), '2,5×'); assert.equal(greekTimes(1.01), 'σχεδόν το ίδιο');
});
