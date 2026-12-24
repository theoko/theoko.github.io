import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOWERS, meteors } from '../tsearch/meteors.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', is = (l, day = DAY) => { for (const [q, ask, answer] of l) { const v = meteors(q, day); assert.equal(v?.ask ?? null, ask, q); if (answer) assert.equal(v.answer, answer, q); } };

test('the next one, one by its name and those of a month', () => {
  is([['next meteor shower', 'The next ones: Quadrantids', 'The night of 3 to 4 January 2027'], ['Geminids 2027', 'Geminids', 'The night of 13 to 14 December 2027'], ['meteor shower october', 'Orionids'], ['πότε πέφτουν οι Περσείδες;', 'Περσείδες', 'Τη νύχτα 12 προς 13 Αυγούστου 2027'], ['πεφταστέρια αυγούστου', 'Περσείδες'], ['διάττοντες αστέρες 2027', 'Οι επόμενοι: Τεταρτοντίδες']]);
  is([['next meteor shower', 'The next ones: Lyrids']], '2027-01-05'); is([['next meteor shower', 'The next ones: Quadrantids']], '2027-01-04');
});

test('tonight is said only on the night itself', () => {
  assert.ok(meteors('meteor shower tonight', '2027-08-12').lines.includes('That is tonight.')); assert.ok(!meteors('meteor shower tonight', DAY).lines.includes('That is tonight.'));
});

test('the moon is told as it is', () => {
  assert.ok(meteors('geminids', DAY).lines.some(l => /full/.test(l))); assert.ok(meteors('quadrantids', DAY).lines.some(l => /only 18%/.test(l))); assert.ok(meteors('perseids', DAY).lines.some(l => /79%/.test(l)));
});

test('no answer after the list ends, for other years and for other things', () => {
  is([['next meteor shower', null], ['geminids', null]], '2027-12-20'); is([['perseids 2026', null], ['shooting stars', null], ['meteor', null], ['geminids lyrics', null], ['falling stars movie', null], ['πεφταστέρι', null], ['june gloom', null]]);
  for (const x of SHOWERS) assert.ok(x.from <= x.night && x.night <= x.to, x.name[0]);
  assert.equal(instant('next meteor shower', DAY).kind, 'basic');
});
