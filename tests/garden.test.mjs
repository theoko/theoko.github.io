// When what is planted in Greece and when it is in season: which question gets which answer, spans over the end of the year, and lists that say the same as the single answers.
import test from 'node:test'; import assert from 'node:assert/strict';
import { GARDEN, garden, inside, spans } from '../tsearch/garden.js'; import { instant } from '../tsearch/instant.js';

const D = '2026-12-24', asks = l => { for (const [q, ask, answer] of l) { const v = garden(q, D); assert.equal(v?.ask ?? null, ask, q); if (answer) assert.equal(v.answer, answer, q); } };
test('a span may run over the end of the year', () => { assert.ok(inside('10-2', 1) && inside('10-2', 10) && inside('10-2', 2)); assert.ok(!inside('10-2', 3) && !inside('10-2', 9)); assert.ok(inside('2 10-11', 2) && !inside('2 10-11', 3)); assert.deepEqual(spans('6'), [[6, 6]]); });
test('every row has a name in both languages, months that exist, and something to say', () => {
  for (const r of GARDEN) { assert.equal(r.length, 8, r[0]); assert.ok(r[4] || r[5], r[0]); for (const s of [r[4], r[5]]) for (const [a, b] of spans(s)) assert.ok(a >= 1 && a <= 12 && b >= 1 && b <= 12, r[0]); assert.match(r[0], /^[A-Z]/); assert.match(r[1], /^[Α-ΩΆ-Ώ]/u); }
  assert.equal(new Set(GARDEN.map(r => r[0])).size, GARDEN.length); assert.equal(new Set(GARDEN.map(r => r[1])).size, GARDEN.length);
});
test('when to plant one of them', () => {
  asks([['πότε φυτεύουμε ντομάτες', 'Πότε φυτεύουμε: ντομάτες', 'Απρίλιο έως Ιούνιο'], ['Πότε φυτεύονται οι πατάτες;', 'Πότε φυτεύουμε: πατάτες', 'Μάρτιο έως Απρίλιο και Αύγουστο'], ['πότε βάζουμε σκόρδα', 'Πότε φυτεύουμε: σκόρδα', 'Οκτώβριο έως Νοέμβριο'], ['σπορά καρότων', 'Πότε φυτεύουμε: καρότα'], ['when to plant tomatoes', 'When to plant tomatoes', 'In Greece: April to June'], ['best time to plant garlic', 'When to plant garlic'],
    ['tomatoes', null], ['when to plant a bomb', null], ['πότε φυτεύουμε δέντρα', null], ['πότε βάζουμε χειμερινά λάστιχα', null]]);
  assert.match(garden('when to plant peppers', D).lines.join(' '), /after the last frost/); assert.match(garden('when to plant spinach', D).lines.join(' '), /before the last frost/); assert.doesNotMatch(garden('when to plant okra', D).lines.join(' '), /frost/);
});
test('what to plant in a month: the list and the single answers agree', () => {
  assert.equal(garden('τι φυτεύουμε τον Ιανουάριο', D).answer, 'Μαρούλια, αγκινάρες'); assert.equal(garden('τι φυτεύουμε τώρα', '2027-01-03').ask, 'Τι φυτεύουμε τον Ιανουάριο'); assert.equal(garden('τι φυτεύουμε τώρα', D).answer, 'Σχεδόν τίποτα από τα συνηθισμένα');
  const may = garden('what to plant in may', D).answer.toLowerCase(); for (const r of GARDEN) assert.equal(may.split(', ').includes(r[0].toLowerCase()), Boolean(r[4]) && inside(r[4], 5), r[0]);
});
test('what is in season', () => {
  asks([['φρούτα εποχής', 'Φρούτα εποχής τον Δεκέμβριο'], ['λαχανικά εποχής Μάρτιος', 'Λαχανικά εποχής τον Μάρτιο'], ['τι φρούτα έχει τον Μάιο', 'Φρούτα εποχής τον Μάιο'], ['what fruit is in season in july', 'Fruit in season in July, in Greece'], ['καλοκαιρινά φρούτα', 'Φρούτα εποχής το καλοκαίρι'], ['πότε βγαίνουν τα κεράσια', 'Εποχή: κεράσια', 'Μάιο έως Ιούνιο'], ['strawberry season', 'Strawberries in season', 'In Greece: April to June'], ['when are oranges in season', 'Oranges in season', 'In Greece: November to May'],
    ['φρούτα', null], ['season', null], ['summer', null], ['πότε βγαίνουν οι βαθμοί', null], ['εποχή των παγετώνων', null], ['apple season 2', null]]);
  const both = garden('φρούτα και λαχανικά εποχής', D); assert.match(both.answer, /^Πορτοκάλια/); assert.match(both.lines[0], /^Λαχανικά: /); assert.match(garden('πότε έχει μανταρίνια', D).lines[0], /^Τώρα είναι/); assert.match(garden('πότε έχει καρπούζια', D).lines[0], /^Τώρα δεν είναι/);
  assert.doesNotMatch(garden('summer fruits', D).answer, /oranges/i);
});
test('olives', () => asks([['πότε κλαδεύουμε τις ελιές', 'Πότε κλαδεύουμε τις ελιές'], ['πότε μαζεύουμε τις ελιές', 'Πότε μαζεύουμε τις ελιές', 'Συνήθως Οκτώβριο έως Δεκέμβριο'], ['when to prune olive trees', 'When to prune olive trees'], ['olive oil', null]]));
test('it reaches the search, before the travel guide', () => { for (const q of ['πότε φυτεύουμε ντομάτες', 'φρούτα εποχής', 'what fruit is in season', 'πέφτει η ασφάλεια']) assert.equal(instant(q, D)?.kind, 'basic', q); assert.equal(instant('αθήνα ασφάλεια', D)?.kind, 'voyage'); });
