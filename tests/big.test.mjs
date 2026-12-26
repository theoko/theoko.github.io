import test from 'node:test'; import assert from 'node:assert/strict';
import { TOPIC, TYPES, ahead, around, count, everywhere, isTopic, tally, topics, typeOf, withoutTwins } from '../greek-events/big.js'; import { feastLine, tripWords, wait } from '../greek-events/trip.js'; import { festivalDays, festivalPages } from '../greek-events/readers.js'; import { toIcs } from '../greek-events/extract.js';
// The parishes, addresses and events in this file are made up.
const ev = (title, start = '2027-03-21T13:00', o = {}) => ({ title, start, end: null, allDay: start.length === 10, place: '', url: 'https://parish.example/x', about: '', kind: 'event', source: 'Saint Example', ...o });
test('all cities: festivals, parades, dances, music and shows are picked, what is for the members is not', () => {
  for (const [t, k] of [['Greek Independence Day Parade', 'march'], ['Παρέλαση 25ης Μαρτίου', 'march'], ['Epiphany Cross Dive', 'cross'], ['Glendi Night', 'dance'], ['2027 NYE PARTY', 'dance'], ['Τσικνοπέμπτη', 'dance'], ['Annual Greek Fest', 'festival'], ['Rebetiko evening', 'music'], ['Film screening', 'stage'], ['A Festive Night of Greek Music, Dancing and Giving', 'music'], ["New Year's Party", 'dance'], ['New Year’s Party', 'dance'], ['Blessing of the Fleet', 'cross'], ['Blessing of Spring Bayou', 'cross'], ['Blessing of the Example River', 'cross']]) assert.equal(typeOf(ev(t)), k, t);
  for (const t of ['Festival Committee Meeting', 'Baking for the Festival', 'GOYA Dance Night', 'Cutting of the Vasilopita', 'Festival of the Oratorical Finalists: Oratorical Festival', 'Dance practice', 'Divine Liturgy', 'Greek School Glendi', 'CANCELLED: Glendi', 'Greek music lessons', 'Blessing of the Vasilopita', 'Christmas Party', 'PreK Field Trip to the Example Theater']) assert.equal(typeOf(ev(t)), '', t);
  assert.equal(typeOf(ev('Festival')), '', 'an evening called Festival is the committee'); assert.equal(typeOf(ev('Festival', '2027-06-04', { end: '2027-06-07' })), 'festival'); assert.equal(typeOf(ev('Glendi Liturgy', undefined, { kind: 'service' })), '');
});
test('city pills: the number beside a city is what the list shows for the chosen kind', () => {
  assert.deepEqual(tally([]), { event: 0, service: 0, regular: 0, big: 0 });
  const l = [ev('Glendi Night'), ev('Bible study'), ev('Divine Liturgy', undefined, { kind: 'service' }), ev('Greek dance class', undefined, { kind: 'regular' }), ev('Name day of the parish', undefined, { fixed: true, type: 'festival' })];
  assert.deepEqual(tally(l), { event: 3, service: 1, regular: 1, big: 2 });
});
test('all cities: a parade that several parishes announce is one event that names the others', () => {
  const list = everywhere([{ id: 'aa', tz: 'America/New_York', events: [ev('Parade', '2027-04-04', { source: 'B' }), ev('Greek Parade on Example Avenue', '2027-04-04T13:00', { source: 'A', place: 'Example Avenue' }), ev('Bible study')] }, { id: 'bb', tz: 'America/Chicago', events: [ev('Greek Parade', '2027-04-04T14:00', { source: 'C' })] }]);
  assert.deepEqual(list.map(e => [e.city, e.source, e.also, e.tz]), [['aa', 'A', ['B'], 'America/New_York'], ['bb', 'C', undefined, 'America/Chicago']]); assert.deepEqual(count(list), { ...Object.fromEntries(TYPES.map(t => [t, 0])), march: 2 });
});
test('all cities: a festival that one parish wrote twice for the same days is one event, and two festivals stay two', () => {
  const at = l => everywhere([{ id: 'aa', tz: 'America/New_York', events: l }]).map(e => e.title), long = ev('Greek Festival', '2027-02-05', { end: '2027-02-08' });
  assert.deepEqual(at([long, ev('Super Greek Fest', '2027-02-05T11:00', { end: '2027-02-07T20:00', place: '1 Example Road' })]), ['Super Greek Fest'], 'the entry that says where'); const [both] = everywhere([{ id: 'aa', tz: 'America/New_York', events: [ev('Super Greek Fest', '2027-02-05', { end: '2027-02-07', place: '1 Example Road' }), long] }]); assert.deepEqual([both.title, both.start, both.end, both.place], ['Super Greek Fest', '2027-02-05', '2027-02-08', '1 Example Road'], 'the days of both'); assert.equal(at([long, ev('Gyro Fest', '2027-05-08', { end: '2027-05-10' })]).length, 2); assert.equal(at([long, { ...long, source: 'Other parish' }]).length, 2);
  assert.equal(typeOf(ev('Examplefest Dancing')), '', 'a practice for the festival'); assert.equal(typeOf(ev('Folk Dance Festival')), 'festival');
});
test('all cities: in the calendar file every event keeps the time of its own city', () => {
  const s = toIcs([{ ...ev('Parade'), tz: 'America/New_York' }, { ...ev('Parade'), tz: 'America/Los_Angeles', source: 'Other' }], { tz: 'UTC', name: 'x' }); assert.match(s, /DTSTART:20270321T170000Z/); assert.match(s, /DTSTART:20270321T200000Z/);
});
const win = { from: '2026-12-22', to: '2028-01-20', source: 'Saint Example', page: 'https://parish.example/festival', place: '1 Example Road' }, days = (s, o) => festivalDays(s, { ...win, ...o }).map(e => [e.title, e.start, e.end]);
test('festival pages: the days are read as people write them, and end the day after the last one', () => {
  for (const [s, a, b] of [['<h1>Greek Festival</h1>Save the date September 17, 18 &amp; 19, 2027', '2027-09-17', '2027-09-20'], ['Greek Fest, September 24th-26th, 2027', '2027-09-24', '2027-09-27'], ['Friday, May 14 to Sunday, May 16, 2027 from 11 am to 10 pm', '2027-05-14', '2027-05-17'], ['28 February - 1 March 2027', '2027-02-28', '2027-03-02'], ['May 30, 31 and June 1, 2027', '2027-05-30', '2027-06-02'], ['<h1>2027 Greek Festival</h1><p>June 4-6</p>', '2027-06-04', '2027-06-07'], ['Festival: June 4, 2027, 5 PM', '2027-06-04', '2027-06-05']]) assert.deepEqual(days(s).map(x => x.slice(1)), [[a, b]], s);
  const [e] = festivalDays('<title>Example City Greek Festival | Saint Example</title><h1>Greek Festival</h1>October 7-9, 2027, 1 Example Rd.', win); assert.equal(e.title, 'Example City Greek Festival'); assert.equal(e.place, '1 Example Road'); assert.ok(e.allDay);
  assert.equal(festivalDays('Festival, October 7-9, 2027, on Main Street', win)[0].place, '', 'the address of the organizer is not the place of the festival');
  for (const [s, x] of [['<h1>& Join us at the Belmont Greek Festival!</h1>', 'Belmont Greek Festival'], ['<h2>The 39th Annual Antipodes Festival</h2>', 'Antipodes Festival'], ['<h1>Fun for everyone at the festival</h1>', 'Greek Festival']]) assert.equal(festivalDays(s + 'October 7-9, 2027', win)[0].title, x);
});
test('festival pages: two festivals on one page keep their own names', () => {
  assert.deepEqual(days('<h1>Gyro Fest 2027</h1><p>Saturday, May 8th &amp; Sunday, May 9th</p><h1>Greek Festival 2027</h1><p>Friday, Sept 10th - Sunday Sept. 12th</p>'), [['Gyro Fest', '2027-05-08', '2027-05-10'], ['Greek Festival', '2027-09-10', '2027-09-13']]);
});
test('festival pages: no year, a past year, an impossible date and a date about something else are not a festival', () => {
  for (const s of ['Festival June 20 - 22', 'The festival took place September 18-20, 2026. Thank you!', 'Festival February 30-31, 2027', 'Posted January 5, 2027 by admin', 'Festival vendors register by May 1-3, 2027', 'Folk Dance Festival February 11-14, 2027']) assert.deepEqual(days(s), [], s);
  assert.deepEqual(days('Our office is closed July 1-5, 2027. ' + 'x '.repeat(200) + 'The festival is fun.', { own: false }), [], 'on a home page the word stands next to the days');
  assert.equal(days('The Greek Festival is on July 9-11, 2027.', { own: false }).length, 1);
  for (const own of [true, false]) assert.deepEqual(days('December 22, 2026 | Greek Festival | Contact', { own }), [], 'sites print the date of today');
});
test('festival pages: only links to the festival itself are followed', () => {
  const html = '<a href="/festival">Festival</a><a href="https://www.examplegreekfest.example/">Greek Fest</a><a href="/oratorical-festival">Oratorical Festival</a><a href="/festival-sponsors">Sponsors</a><a href="https://facebook.com/examplefest">Fest</a><a href="/festive-season">Festive</a><a href="/festival-2024">Festival 2024</a><!-- <a href="/old-festival">Festival</a> -->';
  assert.deepEqual(festivalPages(html, 'https://parish.example/').sort(), ['https://parish.example/festival', 'https://www.examplegreekfest.example/']);
});
test('festival pages: when the calendar has the festival, its entry stays', () => {
  const fair = { ...ev('Greek Festival', '2027-06-04', { end: '2027-06-07' }), fair: 1 }, cal = ev('Greek Festival', '2027-06-05T11:00'); assert.deepEqual(withoutTwins([fair, cal]), [cal]);
  const alone = withoutTwins([fair, ev('Greek Festival', '2027-06-05T11:00', { source: 'Other' })]); assert.equal(alone.length, 2);
  assert.equal(withoutTwins([{ ...fair, title: 'Example Bay Greek Festival' }, ev('Example Bay Festival', '2027-06-04', { end: '2027-06-07', source: 'Other' })]).length, 1, 'the same festival from two organizers'); assert.ok(!('fair' in everywhere([{ id: 'aa', tz: 'UTC', events: [fair] }])[0]));
});
test('worth going out for: a city shows its next big events, soonest first, and judges a corrected one by its new title', () => {
  const l = [ev('Glendi', '2027-03-01T19:00'), ev('Bible study', '2027-01-05T19:00'), ev('Greek Fest', '2026-12-20', { end: '2026-12-24' }), ev('Concert', '2026-12-21T19:00'), ev('Parish evening with a concert', '2027-02-01T19:00', { fixed: true, type: 'dance' }), ev('Vespers', '2027-01-06T19:00', { kind: 'service' })];
  assert.deepEqual(ahead(l, '2026-12-22').map(e => [e.title, e.type]), [['Greek Fest', 'festival'], ['Parish evening with a concert', 'music'], ['Glendi', 'dance']]); assert.equal(l[0].type, undefined, 'the list itself stays as it was');
});
test('worth going out for: the cities around, at most two events from each, and the nearest one when none is close', () => {
  const at = (id, lat, lon) => ({ id, lat, lon }), home = at('home', 40, -74), cities = [home, at('close', 41, -74), at('next', 42.5, -74), at('far', 45.5, -74), at('farther', 46, -74), at('sea', 10, -20)], e = (city, title, day) => ({ ...ev(title, day + 'T19:00'), city, type: 'dance' });
  const list = [e('close', 'A1', '2027-01-01'), e('close', 'A2', '2027-01-02'), e('close', 'A3', '2027-01-03'), e('next', 'B1', '2027-01-04'), e('far', 'C1', '2027-01-01'), e('farther', 'D1', '2027-01-01'), e('sea', 'S1', '2027-01-01'), e('home', 'H1', '2027-01-01'), e('close', 'A0', '2026-12-01')];
  const names = (l, n) => around(home, cities, l, '2026-12-22', n).map(x => x.event.title); assert.deepEqual(names(list), ['A1', 'A2', 'B1']); assert.deepEqual(names(list, 2), ['A1', 'A2']);
  assert.deepEqual(names([{ ...e('next', 'B0', '2027-01-01'), start: '2027-01-01', allDay: true }, e('close', 'A1', '2027-01-01')], 1), ['A1'], 'on one day the nearer city comes first');
  assert.deepEqual(names(list.filter(x => /[CDSH]/.test(x.title))), ['C1'], 'the nearest one only'); assert.deepEqual(names(list.filter(x => /[SH]/.test(x.title))), []); assert.equal(Math.round(around(home, cities, list, '2026-12-22')[0].meters / 1000), 111);
});
test('a feast of today or tomorrow has a line of its own, and no other day', () => {
  const f = { id: 'christmas', date: '2026-12-25', title: { en: 'Christmas', el: 'Χριστούγεννα' } }, l = (today, lang, s) => feastLine(f, today, lang, s); assert.deepEqual([l('2026-12-25', 'en', 'Services in 9 churches'), l('2026-12-24', 'en'), l('2026-12-25', 'el'), l('2026-12-24', 'el', 'Ακολουθίες σε 14 εκκλησίες'), l('2026-12-23', 'en')], ['Today: Christmas. Services in 9 churches', 'Tomorrow: Christmas', 'Σήμερα: Χριστούγεννα', 'Αύριο: Χριστούγεννα. Ακολουθίες σε 14 εκκλησίες', '']);
});
test('worth going out for: how long until then, in both languages', () => {
  const w = (day, l = 'en-US') => wait('2026-12-22', day, l); assert.deepEqual(['2026-12-22', '2026-12-23', '2026-12-31T21:00', '2027-01-10', '2027-04-18'].map(d => w(d)), ['today', 'tomorrow', 'in 9 days', 'in 3 weeks', 'in 4 months']); assert.equal(w('2026-12-23', 'el-GR'), 'αύριο');
  assert.deepEqual(Object.keys(tripWords('el')), Object.keys(tripWords('en')));
});
test('one city: the vasilopita and the food sales of a parish have a choice of their own, beside the big events', () => {
  const kinds = t => TOPIC.filter(k => isTopic(k, ev(t))).join(' ');
  for (const t of ['Cutting of the Vasilopita', 'Vasiloptia Sunday', 'Vassilopita Luncheon', 'Κοπή βασιλόπιτας', 'Κοπή της Βασιλόπιτας']) assert.equal(kinds(t), 'pita', t); assert.equal(kinds('Philoptochos Vasilopita Sale'), 'pita food'); assert.equal(kinds('Philoptochos Vasilopita Baking'), '', 'the day on which the members bake');
  for (const t of ['GOYA Bake Sale', 'BAKE SALE', "Mother's Day Bake/Rose Sale", 'Baked Goods Fundraiser', 'Loukoumades', 'Last Fish Fry', 'Spanakopita/Tiropita Sale', "Yiayia's Soup Sale", 'Tsoureki Sale', 'Pancake Breakfast', 'Chili Cook Off', 'Greek to Go', 'Λουκουμάδες']) assert.equal(kinds(t), 'food', t);
  for (const t of ['Garage Sale', 'Philoptochos Rummage Sale', 'Plant sale', 'Glendi Night', 'Food pantry', 'Young Adults Dinner', 'Epitaphio Decorating', 'Hospitality Hour']) assert.equal(kinds(t), '', t);
  assert.ok(!isTopic('pita', ev('Greek School Vasilopita', undefined, { kind: 'regular' })), 'a class of the week is in its own list'); assert.ok(!isTopic('march', ev('Parade'))); assert.deepEqual(topics([ev('Vasilopita Sale'), ev('Bake Sale'), ev('Bible study')]), { pita: 1, food: 2 });
});
