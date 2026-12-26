import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, clean, jsonLdEvents, kindOf, sortAgain, withoutContacts } from '../greek-events/extract.js';
import { atItsHour, isSaintsDay, unglued, withoutHelpers } from '../greek-events/kinds.js';
import { oneParade } from '../greek-events/parades.js';
import { byNameOnly, places } from '../greek-events/cities.js';

const e = (title, o = {}) => ({ title, start: '2027-03-13T12:00', end: null, allDay: false, place: '', url: '', about: '', kind: kindOf(title), source: 'S', ...o }), day = (title, o) => e(title, { start: '2027-03-13', allDay: true, ...o }), titles = l => classify(l).map(x => x.title);

test('services in the words that parishes use are services', () => {
  for (const t of ['3rd Salutation', '12 Passion Gospels', 'Pre-Sanctified', 'Εvening Prayers - Απόδειπνον', 'Festive Vespers: St Sample | Πανηγυρικός Εσπερινός', 'Festive Liturgy of St Sample | Πανήγυρις', 'Canon of St. Andrew', 'The Canon of Pascha', '9th Hour', 'Hours', 'Lamentations', 'Descent from the Cross', 'Grand Sanctification of the Waters', 'Doxology for Greek Independence', 'Cannon of the Resurrection', 'Come Receive the Light', 'Feastday of the Annunciation', 'Cheese Fare Sunday', 'Renewal Monday', '2nd Friday after Pascha', 'Sunday 14th of Luke', 'Wednesday of the 2nd week of Lent.', 'Great Lent 2027', 'Triodian Begins', 'Orthodox Easter', 'Great Vesper - Annunciation', 'Solemn Vespers (Book Week Celebration)', 'The Meeting (i.e. the Presentation) of our Lord',
    'Μεγάλη Δευτέρα', 'Δευτέρα Α΄ τῶν Νηστειῶν', 'ΙΣΤ΄ Λουκᾶ (Τελώνου καί Φαρισαίου)', "Ἡ 'Υπαπαντή τοῦ Κυρίου", 'Σάββατον τοῦ Λαζάρου', 'Ψυχοσάββατον', 'Κυριακή Γ΄ τῶν Νηστειών']) assert.equal(kindOf(t), 'service', t);
});
test('the days after a feast and before it are days of the church year, a dinner on them is not', () => {
  for (const t of ['Leave of Epiphany', 'Leavetaking of Pascha', 'Apodosis of the Dormition', 'Before Theophany', 'Removal to Relics for St. Sample - Livestream', "1st & 2nd Finding St. Sample's Head"]) assert.equal(kindOf(t), 'service', t);
  for (const t of ['Before Theophany Dinner', 'Leave of Absence Party', 'Luncheon before Christmas']) assert.equal(kindOf(t), 'event', t);
});
test('a dinner, a retreat or a sale on such a day is still an event', () => {
  for (const t of ['Clean Monday (Koulouma) Dinner', 'Lazarus Saturday Youth Retreat', 'Palm Sunday Bake Sale', 'Pascha Picnic', 'Cheesefare Dinner Dance', 'Presanctified Dinner', 'Feastday Luncheon', 'Taste of Greece', 'Blessing of the Fleet', 'Daughters of Penelope Bake Sale', 'Greek Independence Day presentation', '24 Hours of Giving', 'Clean Monday | Excursion & Evening Prayers - Απόδειπνον', 'Δείπνο αγάπης', 'Πανηγύρι του Αγίου Δείγματος']) assert.equal(kindOf(t), 'event', t);
});
test('what one word hid from the events comes back', () => {
  for (const t of ['GOYA Christmas Dance, Sampleton', 'PTA Valentines Dance', "PTA New Year's Eve Dance", 'Three Hierarchs Fundraiser Glendi (no classes)', 'Fundraiser for the House of Blessings', 'Philoptochos Speaker', 'Saint Sample Players Presents A Winter Play', 'St. Patrick Banquet', 'Summer School Short Course: The Odyssey', 'GOYA Scavenger Hunt']) assert.equal(kindOf(t), 'event', t);
  for (const t of ['Christmas Dance Practice', 'Dance Class', 'No classes', 'Glendi Committee (no classes)', 'Glendi Set Up']) assert.equal(kindOf(t), 'regular', t);
});
test('games, groups and business with the name of a saint are the weekly program', () => {
  for (const t of ['St. Sample B1 vs St. Other B1', 'St. Sample G1vs Holy Example G1', 'St. Sample Support Group', "St. Sample Men's Group", 'St. Sample Fellowship', 'St. Sample Kitchen', 'Orthodoxy Study Group | Martyrs', 'YAL Bible Study (after service)', 'SS: Youth Sunday', 'AHEPA Mtg', 'Spring General Assembly', 'Municipal Elections', 'Garage Sale Drop Off', 'Baking Koulourakia for Festival', 'Coffee Hour', 'Sampleville (North of Example Rd) | House Blessings', 'SAMPLEVILLE (East of Example Rd) & Other Bay (West of the Golf Course)', 'Feed the Hungry', 'JOY - hall', 'TGIS: HALL', 'Happy New Year!', 'Western Easter', 'Orthodoxy 101 Course']) assert.equal(kindOf(t), 'regular', t);
  for (const t of ['Divine Liturgy & Fellowship', 'Akathist & Bible Study', 'Blessing of the Waters & Bible Study']) assert.equal(kindOf(t), 'service', t);
});
test('a whole day with the name of a saint is no outing', () => {
  for (const t of ['Conon the Gardener', 'Leo, Bp. Of Catania', 'Gregory Palamas', 'Mary of Egypt', 'Philemon & Archippus, of the 70', 'Xenophon & his Companions', 'Evangelist Mark', 'Our Holy Father Nicholas Planas', '🧀 Whatever stands here', '☦️ John Climacus', 'Constantine and Helen, Equal-to-the Apostles']) assert.ok(isSaintsDay(day(t)), t);
  for (const t of ['George Sampleton', 'Daughters of Penelope', 'Taste of Greece', 'Basil the Great Festival', 'Paul and Friends Concert']) assert.ok(!isSaintsDay(day(t)), t);
  // The calendar of the archdiocese in Greek: the text of the day says what it is, and the title may be any name.
  for (const [t, about] of [['Μακάριος ὁ Αἰγύπτιος', 'Ἅγιοι, ἑορταί, καὶ Ἀναγνώσεις - Τρίτη, 19 Ιανουαρίου 2027'], ['Τῃ Τρίτῃ της Β΄ Εβδομάδος', 'Ἅγιοι, ἑορταί, καὶ Ἀναγνώσεις - Τρίτη'], ['Afterfeast of Whatever', 'Saints, Feasts, and Readings for 1/19/2027']]) { assert.ok(isSaintsDay(day(t, { about })), t); assert.equal(classify([day(t, { about })])[0].kind, 'service'); }
  assert.ok(!isSaintsDay(day('Μακάριος ὁ Αἰγύπτιος', { about: 'Θεατρική παράσταση' })));
  assert.ok(!isSaintsDay(e('Conon the Gardener'))); assert.ok(!isSaintsDay(day('Gregory Palamas', { place: 'Town Hall' })));
});
test('a group that meets with another name each time is one group, and what an earlier night wrote down follows the rules of today', () => {
  const l = ['Ann', 'Ben', 'Cleo', 'Dan'].map((n, i) => e(`Sample Circle - contact ${n} Sample`, { start: `2027-0${i + 1}-08T10:00` })); assert.ok(l.every(x => x.kind === 'event')); assert.deepEqual([...new Set(classify(l).map(x => x.kind + ' ' + x.title))], ['regular Sample Circle']); assert.equal(classify(l.slice(1))[0].kind, 'event');
  assert.deepEqual(sortAgain([e('The Descent from the Cross', { kind: 'event' }), e('Sample Gala', { kind: 'event' }), e('Sample Gala', { kind: 'regular' })]).map(x => x.kind), ['service', 'event', 'regular']);
});
test('the heading of a program is no event', () => { assert.deepEqual(titles([e('2026-2027 Events Programme'), e('Events Program'), e('March 25th Program')]), ['March 25th Program']); });
test('days kept for somebody, and family occasions, are left out with the name in them', () => {
  assert.deepEqual(titles([e('Save for Samantha'), day('Samantha'), day('Samantha - KT'), day('Samantha', { source: 'Other' })]), ['Samantha']); assert.deepEqual(titles([e('Save for Festival'), day('Festival')]).at(-1), 'Festival');
  assert.deepEqual(titles([e('Samplakis (F.Hall/Kitchen) TBD'), e('Glendi (Hall)'), e('CC Booking: #123456 On Court'), e('Sample Sampleakis')]), ['Glendi (Hall)']);
  assert.deepEqual(titles([e('Churching: Baby Sam, son of Pat & Alex Sample'), e('Graveside prayers'), e('The Graveside Lamentations')]), ['The Graveside Lamentations']);
  assert.deepEqual(titles(['06', '13', '20'].map(d => e('Kyklos Agapis', { start: `2027-03-${d}T16:30` }))).length, 3);   // a group, not a person: it comes every week
  assert.deepEqual(titles([e('Sample Sampleakis', { about: 'Stand-up in two languages, tickets at the door.' })]), ['Sample Sampleakis']);
});
test('volunteers are not named, and a meeting keeps its password', () => {
  assert.equal(withoutHelpers('Prayer Shawl Ministry-Contact Sam Sample'), 'Prayer Shawl Ministry'); assert.equal(withoutHelpers('Please contact Sam S. Sample at the office.'), 'Please contact … at the office.'); assert.equal(withoutHelpers('Questions? Contact Sam Sample or Pat Example, 5 to 7 pm.'), 'Questions? Contact …, 5 to 7 pm.');
  for (const t of ['Contact Father Sam for details', 'Contact the office', 'RSVP By January 5', 'See Our Flyer', 'Call Saint Sample Church']) assert.equal(withoutHelpers(t), t);
  const t = withoutContacts('Zoom p/w: Sample0917, mailto:office@ parish.example or'); assert.ok(!/Sample0917|parish|mailto/.test(t), t);
});
test('a text that was escaped twice is read twice', () => { assert.equal(clean('&amp;lt;p&amp;gt;RSVP Here&amp;lt;/p&amp;gt;\\n'), 'RSVP Here'); assert.equal(clean('Ages 5 &lt; 12 &amp; up'), 'Ages 5 < 12 & up'); assert.equal(clean('C:\\new'), 'C:\\new'); });
test('dates with 00:00 behind them are whole days, the last one included', () => {
  const read = (name, startDate, endDate) => { const [x] = jsonLdEvents(`<script type="application/ld+json">${JSON.stringify({ '@type': 'Event', name, startDate, endDate })}</script>`, { tz: 'America/New_York', from: '2027-01-01', to: '2027-12-31', source: 'S', page: 'https://parish.example/' }); return [x.start, x.end, x.allDay]; };
  assert.deepEqual(read('Sample Fest', '2027-02-05T00:00:00', '2027-02-07T00:00:00'), ['2027-02-05', '2027-02-08', true]); assert.deepEqual(read('Sample Fest', '2027-02-06T00:00:00', '2027-02-07T00:00:00'), ['2027-02-06', '2027-02-08', true]);
  assert.deepEqual(read('Concert', '2027-02-06T00:00:00', '2027-02-07T00:00:00'), ['2027-02-06T00:00', '2027-02-07T00:00', false]); assert.deepEqual(read('Dance', '2027-02-06T19:00:00', '2027-02-07T00:00:00'), ['2027-02-06T19:00', '2027-02-07T00:00', false]); assert.deepEqual(read('Sample Fest', '2027-02-05', '2027-02-07'), ['2027-02-05', '2027-02-08', true]);
});
test('the hour in a title is the hour of the day', () => {
  const at = (t, o) => { const x = atItsHour(day(t, o)); return [x.start, x.allDay]; };
  assert.deepEqual(at('Orthros 9am Divine Liturgy 10am', { end: '2027-03-14' }), ['2027-03-13T09:00', false]); assert.deepEqual(at('Council 6:30 p.m.'), ['2027-03-13T18:30', false]); assert.deepEqual(at('Resurrection 12am'), ['2027-03-13T00:00', false]);
  for (const t of ['Church Office Hours 10am-2pm', 'Office closes at 12pm', 'Festival', '5 a side']) assert.deepEqual(at(t), ['2027-03-13', true], t); assert.deepEqual(at('Fair 9am', { end: '2027-03-16' }), ['2027-03-13', true]);
  assert.equal(unglued('The Descent from the Cross3:00 p.m.'), 'The Descent from the Cross, 3:00 p.m.'); assert.equal(unglued('Dinner 3:00 p.m.'), 'Dinner 3:00 p.m.');
});
test('one parade in the calendars of many parishes is one entry, and other hours are said', () => {
  const p = (title, start, source, o) => e(title, { start, allDay: start.length === 10, source, ...o }), l = [p('Greek Parade', '2027-04-11T14:00', 'C'), p('Greek Independence Day Parade', '2027-04-11T12:00', 'A'), p('Parade', '2027-04-11', 'D'), p('Greek Independence Day Parade of Sampleton', '2027-04-11T12:00', 'B', { place: 'Main Street' }), p('Post Parade dinner', '2027-04-11T18:00', 'A'), p('Greek Independence Day Parade', '2027-04-18T12:00', 'A')], got = oneParade(l);
  assert.deepEqual(got.map(x => [x.title, x.start.slice(5), x.place, x.about]), [['Greek Independence Day Parade of Sampleton', '04-11T12:00', 'Main Street', 'Other calendars say 14:00 (C).'], ['Post Parade dinner', '04-11T18:00', '', ''], ['Greek Independence Day Parade', '04-18T12:00', '', '']]);
  assert.equal(oneParade([p('Our City Parade', '2027-04-11', 'A'), p('Greek Independence Day Parade', '2027-04-11T15:00', 'B')])[0].start, '2027-04-11T15:00'); assert.equal(l.length, 6);
});
test('a theater that is Greek by name only is not an organizer', () => {
  for (const n of ['Greek Theatre', 'The Greek Theater', 'Hearst Greek Theatre', 'Greek Ampitheater']) assert.ok(byNameOnly(n), n); for (const n of ['Greek Theatre Company of Sampleton', 'Theatro Sample', 'Greek Community Theatre']) assert.ok(!byNameOnly(n), n);
  assert.deepEqual(places({ elements: [{ type: 'node', id: 1, lat: 1, lon: 2, tags: { name: 'Greek Theatre', amenity: 'theatre' } }, { type: 'node', id: 2, lat: 1, lon: 3, tags: { name: 'Theatro Sample', amenity: 'theatre' } }] }).map(x => x.name), ['Theatro Sample']);
});
test('a feast that is celebrated on a day and the removal of relics are services, and a party for the feast is not', () => {
  for (const t of ['Feast of the Nativity Celebrated on Christmas Eve (Cathedral)', 'Removal of the Relic of St. John Chrysostom', 'Translation of the Holy Relics of St. Sample']) assert.equal(kindOf(t), 'service', t);
  for (const t of ['Feast of the Annunciation and the Celebration of the Greek Revolution of 1821', 'Feast of St. Sample celebrated with music and food', 'Feast of the Dormition celebrated on Sunday with a dinner', 'Removal of the old carpet, party after']) assert.equal(kindOf(t), 'event', t);
});
