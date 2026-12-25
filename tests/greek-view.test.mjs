import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CITIES } from '../greek-events/cities.js'; import { THE, alsoSaid, byDay, daysTo, front, risen, titleOf } from '../greek-events/view.js'; import { finder } from '../greek-events/find.js'; import { begun } from '../greek-events/mine.js';

const say = (page, c, lang) => { const { lead, name } = titleOf(page, c, lang); return `${lead} ${name}`; };
test('the title is a sentence with the city in it, and in Greek each city has its article', () => {
  assert.deepEqual(CITIES.map(c => say('events', c, 'el').replace('Τι γίνεται ', '')).sort(), ['στη Νέα Υόρκη', 'στη Βοστώνη', 'στο Γούστερ', 'στο Σικάγο', 'στη Φιλαδέλφεια', 'στη Βαλτιμόρη και την Ουάσιγκτον', 'στην Τάμπα και το Τάρπον Σπρινγκς', 'στην Ατλάντα', 'στο Ντιτρόιτ', 'στο Χιούστον', 'στο Λος Άντζελες', 'στο Σαν Φρανσίσκο', 'στο Τορόντο', 'στο Μόντρεαλ', 'στο Λονδίνο', 'στη Μελβούρνη', 'στο Σίδνεϊ',
    'στο Κλίβελαντ', 'στο Πίτσμπουργκ', 'στο Χάρτφορντ και το Νιου Χέιβεν', 'στη Σάρλοτ', 'στο Μαϊάμι και το Φορτ Λόντερντεϊλ', 'στο Σεντ Λούις', 'στο Ντάλας και το Φορτ Γουόρθ', 'στο Ντένβερ', 'στο Σολτ Λέικ Σίτι', 'στο Φοίνιξ', 'στο Σαν Ντιέγκο', 'στο Σιάτλ'].sort());
  assert.deepEqual(CITIES.filter(c => !Object.hasOwn(THE, c.id)).map(c => c.id), [], 'a new city needs its article');
  // The final ν stays before a vowel and before κ, π, τ, ξ, ψ, μπ, ντ, γκ, τσ, τζ.
  for (const c of CITIES) if (/^την?$/.test(THE[c.id])) assert.equal(THE[c.id] === 'την', /^([αεηιουωάέήίόύώκπτξψ]|μπ|ντ|γκ)/i.test(c.el), c.el);
});
test('the title of all cities, of a place outside the list, and of the calendar', () => {
  const all = { id: 'all', every: true }, far = { id: 'custom', custom: true, name: 'Reykjavik' }, ny = CITIES[0];
  assert.deepEqual([say('events', ny, 'en'), say('events', all, 'en'), say('places', far, 'en'), say('calendar', ny, 'en')], ['What’s on in New York', 'What’s on in all cities', 'Greek places near Reykjavik', 'Your calendar for New York']);
  assert.deepEqual([say('events', all, 'el'), say('places', far, 'el'), say('calendar', ny, 'el'), say('calendar', all, 'el'), say('calendar', far, 'el')], ['Τι γίνεται σε όλες τις πόλεις', 'Ελληνικοί χώροι στην περιοχή Reykjavik', 'Το ημερολόγιό σας για τη Νέα Υόρκη', 'Το ημερολόγιό σας για όλες τις πόλεις', 'Το ημερολόγιό σας για την περιοχή Reykjavik']);
});

const e = (start, title = start) => ({ start, title }), feast = { id: 'christmas', date: '2026-12-25' }, near = [1, 2, 3].map(n => ({ event: e('2027-01-0' + n) }));
test('the next big event stands on the poster, and a city without one shows the next feast', () => {
  const l = front({ own: ['2026-12-31T20:00', '2027-01-10', '2027-02-20', '2027-03-04', '2027-03-19'].map(s => e(s)), near, feast });
  assert.equal(l.poster.event.start, '2026-12-31T20:00'); assert.deepEqual(l.coming.map(x => x.day), ['2026-12-25', '2027-01-10', '2027-02-20', '2027-03-04'], 'the feast stands among them, by date'); assert.equal(l.far.length, 2);
  const none = front({ own: [], near, feast }); assert.deepEqual([none.poster, none.coming, none.far.length], [{ day: '2026-12-25', feast }, [], 3]);
  const one = front({ own: [e('2027-02-28')], near, feast }); assert.deepEqual([one.poster.day, one.coming.map(x => x.day), one.far.length], ['2027-02-28', ['2026-12-25'], 3]);
  const many = front({ own: Array.from({ length: 12 }, (_, i) => e(`2026-12-${23 + (i % 2)}`)), near: [], feast }); assert.equal(many.coming.length, 6); assert.equal(many.coming.at(-1).feast, feast, 'a full column still has the feast');
});
test('a great feast of today or tomorrow has the poster until an event comes first', () => {
  const at = (today, own, f = feast) => front({ own: own.map(s => e(s)), near: [], feast: f, today }), l = at('2026-12-24', ['2026-12-31T20:00', '2027-01-10']);
  assert.deepEqual([l.poster, l.coming.map(x => x.day)], [{ day: '2026-12-25', feast }, ['2026-12-31', '2027-01-10']]); assert.equal(at('2026-12-25', ['2026-12-31T20:00']).poster.feast, feast);
  assert.equal(at('2026-12-23', ['2026-12-31T20:00']).poster.day, '2026-12-31', 'two days before, the event has it'); assert.equal(at('2026-12-24', ['2026-12-24T19:00']).poster.day, '2026-12-24'); assert.equal(at('2026-12-25', ['2026-12-25T19:00']).poster.event.start, '2026-12-25T19:00', 'a party on the day itself has it');
  assert.equal(at('2026-12-26', ['2026-12-31T20:00'], { id: 'stephen', date: '2026-12-27' }).poster.day, '2026-12-31', 'a name day does not take it');
});
test('the sun is up on the day, and only a cap shows from two months on', () => {
  assert.deepEqual([0, 30, 60, 300, -3].map(risen), [1, 0.65, 0.3, 0.3, 1]); assert.equal(daysTo('2026-12-22', '2026-12-31T20:00'), 9); assert.equal(daysTo('2027-03-13', '2027-03-15'), 2);
});
test('the list goes by month and day, and what is still on stands under today', () => {
  const l = byDay([e('2026-11-30', 'Exhibition'), e('2026-12-22T19:00', 'Tonight'), e('2026-12-24'), e('2027-01-06'), e('2027-01-06T10:00')], '2026-12-22');
  assert.deepEqual(l.map(m => [m.month, m.n, m.days.map(d => [d.day, d.events.length])]), [['2026-12', 3, [['2026-12-22', 2], ['2026-12-24', 1]]], ['2027-01', 2, [['2027-01-06', 2]]]]); assert.equal(l[0].days[0].events[0].title, 'Exhibition');
});
test('what is on now stands under today, and an open exhibition leaves the poster to what is still to begin', () => {
  const x = (start, type) => ({ start, title: start, type }), l = own => front({ own, near: [], feast, today: '2026-12-22' });
  assert.deepEqual(l([x('2026-12-20', 'festival'), x('2026-12-31T20:00', 'dance')]).poster.day, '2026-12-22'); assert.equal(l([x('2026-12-20', 'festival')]).poster.event.start, '2026-12-20');
  assert.equal(l([x('2026-12-01', 'stage'), x('2026-12-31T20:00', 'dance')]).poster.day, '2026-12-31'); assert.equal(l([x('2026-12-01', 'stage')]).poster.day, '2026-12-22', 'alone it has the poster');
});
test('in another city it can still be the evening before: an event is on only when it has begun there', () => {
  const party = { start: '2026-12-31T20:00', type: 'dance', tz: 'America/New_York' }, open = { start: '2026-12-31', type: 'dance', tz: 'America/New_York' }, at = (e, now) => { const { poster: p, far } = front({ own: [e], near: [{ event: e }], feast, today: '2027-01-01', begun: x => begun(x, now) }); assert.deepEqual([far[0].day, far[0].on], [p.day, p.on]); return [p.day, p.on]; };
  assert.deepEqual([at(party, '2026-12-31T17:30'), at(open, '2026-12-31T17:30')], [['2026-12-31', false], ['2026-12-31', false]], 'in Athens it is New Year already'); assert.deepEqual([at(party, '2026-12-31T20:00'), at(open, '2027-01-01T00:10')], [['2027-01-01', true], ['2027-01-01', true]]);
});
test('a chosen day has the festival that began the day before', () => { assert.deepEqual(byDay([e('2027-06-04T17:00', 'Festival'), e('2027-06-05T10:00', 'Talk')], '2027-06-05').map(m => m.days.map(d => [d.day, d.events.length])), [[['2027-06-05', 2]]]); });
test('a search finds English titles in Greek by their kind, and forgives an apostrophe that is left out', () => {
  const has = (q, title, type = '') => finder(q)(`${title} St. Nicholas Greek Orthodox Church ${alsoSaid(title, type, q)}`), eve = 'HOPE & JOY New Year’s Eve Celebration';
  for (const q of ['new years eve', "new year's eve", 'NEW YEAR’S', 'celebration eve', 'hope and joy', 'hope & joy', 'saint nicholas', 'st nicholas', 'γλέντια', 'Χορός', 'ΧΟΡΟΣ', 'παραμονή Πρωτοχρονιάς', 'πρωτοχρονιά']) assert.ok(has(q, eve, 'dance'), q);
  for (const q of ['new years day', 'πανηγύρι', 'gala']) assert.ok(!has(q, eve, 'dance'), q);
  for (const [q, title, type] of [['Θεία Λειτουργία', 'Divine Liturgy'], ['Εσπερινος', 'Great Vespers'], ['παράκληση', 'Paraklesis Service'], ['Παρακλήσεις', 'Supplication to the Theotokos'], ['παραμονή Χριστουγέννων', 'Eve of the Nativity'], ['βασιλόπιτα', 'Vasilopita Luncheon'], ['Απόκριες', '13th Annual APOKRIES Dinner'], ['τσικνοπέμπτη', 'Tsiknopempti'], ['κάλαντα', 'Kalanda at the Parish'], ['κάλαντα', 'Christmas Carols'], ['Μεγάλος Αγιασμός', 'Liturgy and Great Blessing of the Waters'], ['Μπουζούκι', 'Bouzouki Night'],
    ['παρέλαση', 'Greek Independence Day Celebration', 'march'], ['25η Μαρτίου', 'Greek Independence Day Celebration', 'march'], ['κατάδυση', 'Dive for the Cross', 'cross'], ['πανηγύρι', 'Taste of Greece', 'festival'], ['σινεμά', 'Film Screening', 'stage'], ['συναυλία', 'Rebetiko Night', 'music']]) assert.ok(has(q, title, type), q);
  assert.ok(!has('λειτουργία', 'Bake sale')); assert.ok(!has('βασιλόπιτα', 'Bake sale')); assert.ok(!has('αγιασμός', 'Divine Liturgy'), 'the blessing of the waters begins like a saint, and is none'); assert.ok(has('agiasmos', 'Vespers and Agiasmos')); assert.ok(!has('dance', 'New Year’s Party', 'dance'), 'in English a search finds what the page says, and nothing by its kind');
});
