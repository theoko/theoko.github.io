// Dates that the collector of Greek Events used to miss or to read wrong. All names and pages are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { clock, onlyDays, spanOf } from '../greek-events/clock.js'; import { linkEvents } from '../greek-events/links.js'; import { dayEvents, textEvents, timeEvents } from '../greek-events/readers.js'; import { classify, discover, kindOf } from '../greek-events/extract.js'; import { programLinks } from '../greek-events/programs.js'; import { SITES, withSites } from '../greek-events/sites.js';
const opt = { tz: 'Europe/London', from: '2026-12-23', to: '2027-06-30', source: 'Sample Society', page: 'https://sample.example/events/' };
const hm = s => { const s2 = spanOf(s); return s2 && [s2.start, s2.end].map(m => (m == null ? '' : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`)).join('-'); };

test('the first hour of a span takes the half of the day that puts it before the second', () => {
  for (const [text, is] of [['6-8pm', '18:00-20:00'], ['7.30-9.30pm', '19:30-21:30'], ['10-1pm', '10:00-13:00'], ['11am-12pm', '11:00-12:00'], ['12-3 pm', '12:00-15:00'], ['9:00 am – 5:00 pm', '9:00-17:00'], ['19:00 - 21:30', '19:00-21:30'], ['noon to 4pm', '12:00-16:00'], ['10:00 π.μ. έως 1:00 μ.μ.', '10:00-13:00'], ['7 pm till midnight', '19:00-24:00'], ['9pm-1am', '21:00-25:00']]) assert.equal(hm(text), is, text);
});
test('one hour alone, with a colon, a dot or in Greek', () => {
  for (const [text, is] of [['6.15pm', '18:15-'], ['7:30 μ.μ.', '19:30-'], ['12 noon', '12:00-'], ['at 17:00', '17:00-'], ['7-8pm (doors open 6.45pm)', '19:00-20:00']]) assert.equal(hm(text), is, text);
  for (const text of ['Room G22/26', '30am', '3 to 5', 'at 13pm', '2027']) assert.equal(clock(text), null, text);
});
test('a list with "6-8pm" begins at six and says when it ends', () => {
  const html = '<h2>Ancient Games</h2><p>Tuesday 16 March, 2027, 6-8pm</p><p>Room G22/26, Sample House</p><h2>Colloquium</h2><p>Saturday 19 June, 2027, 2pm</p>';
  for (const read of [dayEvents, textEvents]) assert.deepEqual(read(html, opt).map(e => [e.title, e.start, e.end]), [['Ancient Games', '2027-03-16T18:00', '2027-03-16T20:00'], ['Colloquium', '2027-06-19T14:00', null]]);
  assert.deepEqual(timeEvents('<h2>Sample Night</h2><time datetime="2027-01-09">9 January 2027, 7.30 – 9.30 pm</time>', opt).map(e => [e.start, e.end]), [['2027-01-09T19:30', '2027-01-09T21:30']]);
});
test('names of days are no title', () => {
  for (const t of ['4, Friday 5 & Saturday', 'Sat 5 – Sun 6 Dec', 'Friday 5 and Saturday 6 March 2027']) assert.ok(onlyDays(t), t);
  for (const t of ['May Fair', 'Saturday School', 'March for Greece']) assert.ok(!onlyDays(t), t);
  assert.deepEqual(dayEvents('<h3>Thursday 4, Friday 5 &amp; Saturday</h3><p>Saturday, March 6, 2027</p>', opt), []);
});

const card = (id, title, day, hours = '', more = '') => `<li><a href="/calendar/event/${id}" title="View ${title}  Event Details"><span><b>${day.split(' ')[0]}</b> <b>${day.split(' ')[1]}</b></span><strong>${title}</strong>${hours && `<em>${hours}</em>`}${more && `<p>${more}</p>`}</a></li>`;
test('a calendar where every event is one link', () => {
  const l = linkEvents(card(1, 'Turkey Giveaway', 'Nov 24', '10:00 AM-2:00 PM') + card(2, 'Sample Ball', 'Jan 2') + card(2, 'Sample Ball', 'Jan 2', '7:00 PM-3:00 AM') + card(3, 'Forefeast of Epiphany Begins', 'Jan 2', '', 'Gospel Reading: Luke 2:13-23'), opt);
  assert.deepEqual(l.map(e => [e.title, e.start, e.end, e.kind, e.url]), [['Sample Ball', '2027-01-02T19:00', '2027-01-03T03:00', 'event', 'https://sample.example/calendar/event/2'], ['Forefeast of Epiphany Begins', '2027-01-02', null, 'service', 'https://sample.example/calendar/event/3']]);
});
test('a list of links that ended in spring does not come back a year later', () => {
  const old = card(1, 'Sample Gala', 'Mar 9', '7:00 PM') + card(2, 'Sample Picnic', 'Apr 4');
  assert.deepEqual(linkEvents(old, opt), []); assert.equal(linkEvents(old + card(3, 'Sample Carols', 'Dec 20'), opt).length, 2); assert.equal(linkEvents('<a href="/events/x">9 March 2027<br>Sample Gala<br>19:00</a>', opt)[0].start, '2027-03-09T19:00');
  assert.deepEqual(linkEvents('<a href="/news/x">Jan 4 Sample News</a><a href="/events/">January 2027</a><a href="javascript:/events/1">Jan 4 Sample</a>', opt), []);
});

test('calendars that Teamup and Outlook show under their other addresses', () => {
  const l = discover('<iframe src="//teamup.com/kssample1234567890?view=l"></iframe><a href="https://outlook.cloud.microsoft/calendar/published/abc123@CHURCH.EXAMPLE/7e110d60/calendar.html">open</a>', 'https://church.example/').feeds;
  assert.deepEqual([...l].sort(), ['https://ics.teamup.com/feed/kssample1234567890/0.ics', 'https://outlook.office365.com/owa/calendar/abc123@CHURCH.EXAMPLE/7e110d60/calendar.ics']);
});
test('a program that opens in a viewer', () => {
  const data = o => Buffer.from(JSON.stringify(o)).toString('base64'), win = { from: '2026-12-23', to: '2027-05-20' }, a = u => programLinks(`<a href="https://church.example/?pdfemb-data=${u}">open</a>`, 'https://church.example/program/', win);
  assert.deepEqual(a(data({ url: 'https://church.example/up/Sample.pdf', title: 'Sample – December 2026 Program' })).pdfs, [['https://church.example/up/Sample.pdf', '2026-12']]);
  for (const bad of ['%%%', data({ title: 'December 2026' }), data({ url: 'javascript:alert(1)', title: 'December 2026' })]) assert.deepEqual(a(bad).pdfs, []);
});
test('a parish that moved to another site keeps its place on the map', () => {
  const s = Object.entries(SITES).flatMap(([city, l]) => l.map(x => [city, x])).find(([, x]) => x.was), [city, site] = s, map = [{ id: 'way/1', name: 'Somebody else', web: '', address: '' }, { id: 'way/2', name: 'Any name', web: `https://www.${site.was}/`, address: 'Sample Road' }];
  const l = withSites(map, city); assert.equal(l.find(p => p.id === 'way/2').web, site.web); assert.equal(l.filter(p => p.web === site.web).length, 1); assert.deepEqual(withSites(l, city), l);
});
test('a ball is an evening out, and the great services stay services', () => {
  for (const t of ['Epiphany Ball', 'Christmas Ball']) assert.equal(kindOf(t), 'event', t); for (const t of ['Basketball', 'Boys Basket Ball Practice', 'The Holy Passion of Christ (12 Gospels) & All-Night Vigil', 'Resurrection Vigil Service / Reception to follow']) assert.notEqual(kindOf(t), 'event', t);
  const day = (title, more = {}) => ({ title, start: '2027-03-11', end: '2027-03-12', allDay: true, place: '', about: '', source: 'Sample', kind: kindOf(title), ...more });
  assert.deepEqual(classify([day('Sample, Pat. Of Jerusalem'), day('The Descent from the Cross3:00 p.m.', { start: '2027-04-30T15:00', end: null, allDay: false })]).map(e => e.kind), ['service', 'service']);
});
