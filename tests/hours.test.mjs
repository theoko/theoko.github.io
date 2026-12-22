import test from 'node:test'; import assert from 'node:assert/strict'; import { churchOf, hoursOf, isLiturgy, liturgies } from '../greek-events/hours.js';
// Made-up churches. Two of them share a name.
const places = [{ id: 'a', name: 'Saint Nicholas Church', web: 'https://www.north.example/' }, { id: 'b', name: 'Saint Nicholas Church', web: 'https://south.example/home' }, { id: 'c', name: 'Annunciation Church', web: 'https://ann.example/' }], ev = (start, title, source, url, kind = 'service') => ({ start, title, source, url, kind });
const events = [ev('2026-12-24', 'Christmas Eve', 'Saint Nicholas Church', 'https://north.example/cal'), ev('2026-12-24T17:00', 'Vesperal Divine Liturgy', 'Saint Nicholas Church', 'https://north.example/cal'), ev('2026-12-24T09:00', 'Royal Hours', 'Saint Nicholas Church', 'https://north.example/cal'), ev('2026-12-25T09:00', 'Θεία Λειτουργία', 'Saint Nicholas Church', 'https://south.example/x'),
  ev('2026-12-24T09:30', 'Divine Liturgy', 'Annunciation Church', 'https://ann.example/'), ev('2026-12-24T09:30', 'Divine Liturgy', 'Annunciation Church', 'https://ann.example/2'), ev('2026-12-25', 'Nativity', 'Annunciation Church', ''), ev('2026-12-24T12:00', 'Office closed', 'Annunciation Church', '', 'regular'), ev('2026-12-26T09:00', 'Divine Liturgy', 'Annunciation Church', '')], xmas = { id: 'christmas', date: '2026-12-25' };

test('hours of a feast: the day and the day before, church by church, in the order of the clock', () => {
  const r = hoursOf(xmas, events, places); assert.equal(r.eve, '2026-12-24'); assert.deepEqual(r.list.map(c => [c.place.id, c.items.map(x => `${x.day.slice(8)} ${x.time} ${x.title}`)]), [['c', ['24 09:30 Divine Liturgy', '25  Nativity']], ['a', ['24 09:00 Royal Hours', '24 17:00 Vesperal Divine Liturgy']], ['b', ['25 09:00 Θεία Λειτουργία']]]);
  assert.equal(r.evening, 1); assert.equal(r.morning, 1);   // the Liturgy at 9:30 on the eve is not in the evening
});
test('two churches with one name are told apart by their site; one that is not in the list still shows', () => {
  assert.equal(churchOf(events[3], places).id, 'b'); assert.equal(churchOf({ source: 'Saint Nicholas Church', url: 'no address' }, places).id, 'a'); assert.equal(churchOf({ source: 'Unknown', url: '' }, places), undefined); assert.equal(hoursOf(xmas, [ev('2026-12-25T10:00', 'Liturgy', 'Unknown', '')], places).list[0].name, 'Unknown');
});
test('only the Liturgy', () => {
  assert.ok(isLiturgy('Vesperal Divine Liturgy') && isLiturgy('ΘΕΙΑ ΛΕΙΤΟΥΡΓΙΑ')); assert.ok(!isLiturgy('Royal Hours')); assert.deepEqual(liturgies(hoursOf(xmas, events, places).list).map(c => [c.place.id, c.items.length]), [['c', 1], ['a', 1], ['b', 1]]);
});
test('nothing to show: no services, or a national day', () => { assert.equal(hoursOf({ id: 'basil', date: '2027-01-01' }, events, places), null); assert.equal(hoursOf({ id: 'language', date: '2026-12-25' }, events, places), null); });
