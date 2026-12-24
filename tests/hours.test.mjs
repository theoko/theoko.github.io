import test from 'node:test'; import assert from 'node:assert/strict'; import { churchOf, hasTwin, hoursOf, isLiturgy, liturgies } from '../greek-events/hours.js';
// Made-up churches. Two of them share a name.
const places = [{ id: 'a', name: 'Saint Nicholas Church', web: 'https://www.north.example/', address: '30 Example Road, Northtown' }, { id: 'b', name: 'Saint Nicholas Church', web: 'https://south.example/home', address: '12-14 South Sample Street, Southtown' }, { id: 'c', name: 'Annunciation Church', web: 'https://ann.example/', address: '5 Model Avenue, Northtown' }], ev = (start, title, source, url, kind = 'service') => ({ start, title, source, url, kind });
const events = [ev('2026-12-24', 'Christmas Eve', 'Saint Nicholas Church', 'https://north.example/cal'), ev('2026-12-24T17:00', 'Vesperal Divine Liturgy', 'Saint Nicholas Church', 'https://north.example/cal'), ev('2026-12-24T09:00', 'Royal Hours', 'Saint Nicholas Church', 'https://north.example/cal'), ev('2026-12-25T09:00', 'Θεία Λειτουργία', 'Saint Nicholas Church', 'https://south.example/x'),
  ev('2026-12-24T09:30', 'Divine Liturgy', 'Annunciation Church', 'https://ann.example/'), ev('2026-12-24T09:30', 'Divine Liturgy', 'Annunciation Church', 'https://ann.example/2'), ev('2026-12-25', 'Nativity', 'Annunciation Church', ''), ev('2026-12-24T12:00', 'Office closed', 'Annunciation Church', '', 'regular'), ev('2026-12-26T09:00', 'Divine Liturgy', 'Annunciation Church', '')], xmas = { id: 'christmas', date: '2026-12-25' };

test('hours of a feast: the day and the day before, church by church, in the order of the clock', () => {
  const r = hoursOf(xmas, events, places); assert.equal(r.eve, '2026-12-24'); assert.deepEqual(r.list.map(c => [c.place.id, c.items.map(x => `${x.day.slice(8)} ${x.time} ${x.title}`)]), [['c', ['24 09:30 Divine Liturgy', '25  Nativity']], ['a', ['24 09:00 Royal Hours', '24 17:00 Vesperal Divine Liturgy']], ['b', ['25 09:00 Θεία Λειτουργία']]]);
  assert.equal(r.evening, 1); assert.equal(r.morning, 1);   // the Liturgy at 9:30 on the eve is not in the evening
});
test('two churches with one name are told apart by their site, then by the street or the town in the place of the event, and never by chance', () => {
  const who = (place, url = 'https://calendar.example/x', l = places) => churchOf({ source: 'Saint Nicholas Church', place, url }, l)?.id; assert.equal(churchOf(events[3], places).id, 'b'); assert.equal(who('Hall, Northtown', 'https://south.example/x'), 'b', 'the site comes first');
  assert.deepEqual(['St. Nicholas Church, 30 E Example Rd, Northtown, ZZ 00000', 'St. Nicholas Church, 12 S. Sample St', 'Parish hall in Southtown'].map(p => who(p)), ['a', 'b', 'b']); for (const p of [undefined, '', 'Church hall', '30 Other Road, Westtown', 'From Northtown to Southtown']) assert.equal(who(p), undefined, p);
  const near = [places[0], { ...places[1], web: '', address: '12 South Sample Street, Northtown' }]; assert.equal(who('Northtown', '', near), undefined, 'both are in this town, and no site is not the same site'); assert.equal(who('12 Sample Street, Northtown', '', near), 'b');
});
test('two names that look the same are twins, also with a no-break space in one of them', () => {
  const l = [{ name: 'Saint Sample Church' }, { name: 'Saint\u00a0Sample Church' }, { name: 'Saint Other Church' }]; assert.deepEqual(l.map(p => hasTwin(p, l)), [true, true, false]);
});
test('a service that a parish has in another church says where, and one that is not in the list still shows', () => {
  const at = (title, place) => ({ ...ev('2027-01-06T08:00', title, 'Annunciation Church', 'https://ann.example/'), place }), [c] = hoursOf({ id: 'theophany', date: '2027-01-06' }, [at('Feast of Epiphany', 'Cathedral, 36 N Harbor Ave, Porttown'), at('Orthros', 'Annunciation Church, 5 Model Ave, Northtown'), at('Vespers')], places).list; assert.deepEqual(c.items.map(x => [x.title, x.place]).sort(), [['Feast of Epiphany', 'Cathedral, 36 N Harbor Ave, Porttown'], ['Orthros', ''], ['Vespers', '']]);
  // The collector writes the church's own address behind each service of a printed program. It stands under the name already, also where the map calls the town by another name.
  const home = (address, place, name = 'Parish of All Saints') => hoursOf(xmas, [{ ...ev('2026-12-25T09:00', 'Divine Liturgy', name, ''), place }], address ? [{ id: 'p', name, address }] : []).list[0], says = (...x) => home(...x).items[0].place;
  assert.deepEqual([says('Sampleton', 'Sampleton'), says('Example Lane, Bigtown', 'Example Lane, Sampleton'), says('Sampleton', 'All Saints Parish'), says('Example Lane, Bigtown', 'Main Church')], ['', '', '', 'Main Church']); assert.equal(says('Sampleton', 'All Saints, 38-05 98th Street, Sampleton'), 'All Saints, 38-05 98th Street, Sampleton', 'the list has no street'); assert.ok(says('Example Lane, Bigtown', 'Other Church, 12 Example Lane, Bigtown'), 'another church on the same street');
  const lone = home('', '66 Example Avenue, Bigtown'); assert.deepEqual([lone.place, lone.address, lone.items[0].place], [undefined, '66 Example Avenue, Bigtown', ''], 'a church that is not in the list');
  assert.equal(churchOf({ source: 'Unknown', url: '' }, places), undefined); assert.equal(hoursOf(xmas, [ev('2026-12-25T10:00', 'Liturgy', 'Unknown', '')], places).list[0].name, 'Unknown');
});
test('only the Liturgy', () => {
  assert.ok(isLiturgy('Vesperal Divine Liturgy') && isLiturgy('ΘΕΙΑ ΛΕΙΤΟΥΡΓΙΑ')); assert.ok(!isLiturgy('Royal Hours')); assert.deepEqual(liturgies(hoursOf(xmas, events, places).list).map(c => [c.place.id, c.items.length]), [['c', 1], ['a', 1], ['b', 1]]);
});
test('nothing to show: no services, or a national day', () => { assert.equal(hoursOf({ id: 'basil', date: '2027-01-01' }, events, places), null); assert.equal(hoursOf({ id: 'language', date: '2026-12-25' }, events, places), null); });
