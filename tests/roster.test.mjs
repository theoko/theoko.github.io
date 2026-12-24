import test from 'node:test'; import assert from 'node:assert/strict'; import { classify, kindOf } from '../greek-events/extract.js'; import { sortDays } from '../greek-events/daynames.js'; import { festivalDays } from '../greek-events/readers.js'; import { byNameOnly } from '../greek-events/cities.js';
// Every name here is made up.
const PARISH = 'Saint Example Greek Orthodox Church', e = (title, o = {}) => ({ title, start: '2027-02-06T10:00', end: null, allDay: false, place: '', url: 'https://parish.example/', about: '', kind: kindOf(title), source: PARISH, ...o }), left = (...l) => classify(l.map(x => (typeof x === 'string' ? e(x) : x))).map(x => x.title);
test('roster: who serves, who hosts and who is away stay out', () => {
  assert.deepEqual(left('Readers: Ann Sample, Ben Sample', 'PC Sunday Duty Team 1 Ann, Ben, Cy', 'Parish Council Duty: Ann & Ben', 'Fr. Example departs for Greece', 'Special Prayer for Fr. Example'), []);
  assert.deepEqual(left('Meals on Wheels: Ann Sample', 'Meals on Wheels- Dr. Sample', 'Meals on Wheels. Ben Sample'), Array(3).fill('Meals on Wheels')); assert.equal(kindOf('Meals on Wheels'), 'regular');
  assert.deepEqual(left('Coffee Hour – Samplides & Testafanas', 'Coffee Hour: Team Sample/Example', 'Coffee Hour: Hellenic Dancers', 'Fellowship Hour: Vasilopita'), ['Coffee Hour', 'Coffee Hour', 'Coffee Hour: Hellenic Dancers', 'Fellowship Hour: Vasilopita']);
  assert.deepEqual(left('Office Closed (Ann off)', 'Office Closed (MLK Day)'), ['Office Closed', 'Office Closed (MLK Day)']); assert.deepEqual(left('Prosphoro- Ann Bakotest and Deacon Ben'), []); assert.deepEqual(left('Prosphoro - Baking class'), ['Prosphoro - Baking class']);
});
test('roster: a booked hall and a name alone are nobody else\'s business', () => {
  assert.deepEqual(left('Client Event - PM', 'Catered event', 'Catered Even', 'Reception', 'Niko Sample', 'Ann May memorial 7 years', 'Ann 1 yr, Ben 10 yr memorial'), []);
  assert.deepEqual(left('Christmas Eve Reception', 'Scholarship Reception', 'George the Wonderworker', 'Niko Sample Concert'), ['Christmas Eve Reception', 'Scholarship Reception', 'George the Wonderworker', 'Niko Sample Concert']);
  assert.deepEqual(left(e('George Sample', { source: 'Hellenic Example Hall' })), ['George Sample'], 'a hall announces a singer by the name alone');
});
test('roster: the readings and the saints of a whole calendar are days, not events', () => {
  assert.equal(kindOf('Epistle: Acts 6:8-7:5'), 'service'); assert.equal(kindOf('Gospel: Mark 1:1-8'), 'service'); assert.equal(kindOf('PE - St. George'), 'service'); assert.equal(kindOf('Life Giving Spring'), 'service'); assert.equal(kindOf('Annoucements'), 'regular');
  const whole = (title, i) => e(title, { allDay: true, start: `2027-03-${String(i + 1).padStart(2, '0')}`, end: null }), many = Array.from({ length: 24 }, (_, i) => whole(`St. Example ${'abcdefghijklmnopqrstuvwxyz'[i]}lpha the Martyr`, i)), some = ['Brigid of Ireland', 'Bessarion the Great', 'Terence, Pompius & Macarius', 'Trip to the Museum of Athens', 'Winter Retreat'].map(whole);
  const kinds = l => new Map(sortDays(classify(l)).map(x => [x.title, x.kind])), full = kinds([...many, ...some]), few = kinds(some); assert.deepEqual(some.map(x => full.get(x.title)), ['day', 'day', 'day', 'event', 'event']); assert.equal(few.get('Brigid of Ireland'), 'event', 'one line alone may be a play');
});
test('roster: one day alone on the page of a festival counts only when it is not the next Sunday', () => {
  const win = { from: '2026-12-24', to: '2028-01-20', source: PARISH, page: 'https://parish.example/festival', place: '' }, days = s => festivalDays(s, win).map(x => x.start);
  assert.deepEqual(days('<h1>Greek Festival</h1>Sunday, December 27, 2026'), []); assert.deepEqual(days('<h1>Greek Festival</h1>Saturday, June 5, 2027'), ['2027-06-05']); assert.equal(festivalDays('<h1>About Example Festival</h1>July 15-18, 2027', win)[0].title, 'Example Festival');
});
test('roster: a cross before a name is a memorial and stays out, a cross before a feast does not', () => {
  assert.deepEqual(left('+ Sample', '+ Ann Sample', '+ 40th day Ann Sample', '+ Sample - Example/Other', '+ Sample (Sunday)', '+ Ben Sample by Ann Sample', '† Sample Children'), []);
  const kept = ['+Christmas Eve Vesperal Liturgy', '+ Orthros & Divine Liturgy', '+ Holy Epiphany (Blessing of Waters)', '+St. John the Baptist Orthros/Divine Liturgy', '+ Three Hierarchs', '+ Presentation of Our Lord', '☦️ Eve of the Nativity of Christ', '+ Greek Festival']; assert.equal(left(...kept).length, kept.length);
});
test('roster: a church of another people that follows the Greek rite is no Greek community', () => {
  for (const n of ['Saint Sample Carpatho-Russian Orthodox Church', 'Saint Sample Melkite Greek Catholic Church', 'Saint Sample Greek Catholic Church', 'Saint Sample Ukrainian Greek Catholic Church', 'Greek Theatre']) assert.ok(byNameOnly(n), n); for (const n of ['Saint Sample Greek Orthodox Church', 'Hellenic Center', 'Byzantine Museum', 'Greek Community of Sampleton']) assert.ok(!byNameOnly(n), n);
});
test('roster: a vigil, the royal hours and the infants of Bethlehem are no outings', () => {
  for (const t of ['Vigil', 'Festal Vigil / Holy Ascension', 'Artoklasia', 'Royals Hours of the Nativity 9–10 AM']) assert.equal(kindOf(t), 'service', t); assert.notEqual(kindOf('14,000 Infants Slain by Herod'), 'event'); for (const t of ['Greek Festival', 'Vasilopita Luncheon', 'Christmas Concert']) assert.equal(kindOf(t), 'event', t);
});
