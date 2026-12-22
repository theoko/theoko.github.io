import test from 'node:test'; import assert from 'node:assert/strict';
import { pascha, feasts, feastsOf, agenda } from '../greek-events/feasts.js';
const church = (name, el = '') => ({ kind: 'church', name, el }), dates = (id, from, to) => feasts(from, to).filter(f => f.id === id).map(f => f.date), year = (id, y) => dates(id, `${y}-01-01`, `${y}-12-31`);

test('Orthodox Easter falls on the published dates', () => {
  assert.deepEqual([2021, 2024, 2025, 2026, 2027, 2028, 2029, 2030].map(pascha), ['2021-05-02', '2024-05-05', '2025-04-20', '2026-04-12', '2027-05-02', '2028-04-16', '2029-04-08', '2030-04-28']);
});
test('moving feasts follow Easter, and Saint George waits for it', () => {
  assert.deepEqual(['clean', 'theodore', 'lazarus', 'friday', 'fountain', 'ascension', 'spirit', 'allsaints'].map(id => year(id, 2026)[0]), ['2026-02-23', '2026-02-28', '2026-04-04', '2026-04-10', '2026-04-17', '2026-05-21', '2026-06-01', '2026-06-07']);
  assert.deepEqual([year('george', 2026), year('george', 2027), year('george', 2006)], [['2026-04-23'], ['2027-05-03'], ['2006-04-24']]);
  assert.deepEqual([year('mark', 2026), year('mark', 2027)], [['2026-04-25'], ['2027-05-04']]);
});
test('a range over New Year holds each feast once, in order', () => {
  const l = feasts('2026-12-22', '2027-12-21'); assert.equal(new Set(l.map(f => f.id)).size, l.length); assert.deepEqual(l.map(f => f.date), l.map(f => f.date).sort()); assert.equal(l[0].id, 'christmas'); assert.equal(l.at(-1).id, 'dionysios');
  for (const f of l) { assert.ok(f.title.en && f.title.el); assert.equal(f.names.en.split(', ').length, f.names.el.split(', ').length, f.id); }
});
test('a church gets the feast of its name, in either language', () => {
  const is = (name, want, el) => assert.deepEqual(feastsOf(church(name, el)), want, name);
  is('Saint Demetrios Greek Orthodox Church', ['demetrios']); is('St. George Greek Orthodox Church', ['george']); is('All Saints Greek Orthodox Church', ['allsaints']); is('St Anthony Greek Orthodox Church', ['anthony']); is('Saints Peter & Paul Greek Orthodox Church', ['peterpaul']);
  is('Annunciation of the Virgin Mary Greek Orthodox Church', ['annunciation']); is('Nativity-Assumption of the Virgin Mary Greek Orthodox Church', ['nativitymary', 'dormition']); is('Nativity of Christ Greek Orthodox Church', ['christmas']); is("St Mary's Greek Orthodox Church", ['dormition']);
  is('Ιερός Ναός Αγίων Κωνσταντίνου και Ελένης', ['constantine']); is('Κοίμησις της Θεοτόκου', ['dormition']); is('Εισόδια της Θεοτόκου', ['entry']); is('Τρεις Ιεράρχες', ['hierarchs']); is('Greek Orthodox Church', ['barnabas'], 'Άγιος Βαρνάβας');
});
test('names with several saints do not run into each other', () => {
  assert.deepEqual(feastsOf(church('Saints Raphael, Nicholas & Irene Greek Orthodox Church')), ['raphael']); assert.deepEqual(feastsOf(church('Saint Irene Chrysovalantou Greek Orthodox Church')), ['chrysovalantou']); assert.deepEqual(feastsOf(church('St Kosmas Aitolos Greek Orthodox Church')), ['aitolos']);
  assert.deepEqual(feastsOf(church('Saint Nektarios & Saint George Greek Orthodox Church')).sort(), ['george', 'nektarios']);
});
test('a name that does not say which saint, or another church, has no feast', () => {
  for (const n of ['Saint John Greek Orthodox Church', "St John's Greek Orthodox Church", 'Greek Orthodox Church', 'Greek Evangelical Church of Saint Paul', 'Saint Nicholas Greek Catholic Church']) assert.deepEqual(feastsOf(church(n)), [], n);
  assert.deepEqual(feastsOf({ kind: 'association', name: 'Saint Demetrios Society' }), []);
});
test('the agenda puts churches next to their feast', () => {
  const a = church('Saint Nicholas Greek Orthodox Church'), b = church('Saint Spyridon Cathedral'), l = agenda('2027-12-01', '2027-12-31', [a, b]);
  assert.deepEqual(l.filter(f => f.churches.length).map(f => [f.date, f.churches[0].name]), [['2027-12-06', a.name], ['2027-12-12', b.name]]);
});
