// Greek Events: the services of a month that a church prints as a PDF. The programs here are made up, in the shapes that churches use.
import test from 'node:test'; import assert from 'node:assert/strict';
import { monthOf, pageEvents, programEvents, programLinks } from '../greek-events/programs.js'; import { readPdf } from '../tsearch/pdf.js'; import { SITES, withSites } from '../greek-events/sites.js'; import { classify, dedupe } from '../greek-events/extract.js';

const o = { month: '2026-12', from: '2026-12-10', to: '2027-02-28', source: 'Saint Example', place: '1 Example Street', page: 'https://church.example/' }, rows = (text, more) => programEvents(text, { ...o, ...more }).map(e => [e.start.slice(5), e.end?.slice(11) ?? null, e.title]);

test('the day before its name, a feast in capitals and one line that belongs to nobody', () => {
  assert.deepEqual(rows(`PROGRAM SERVICES DECEMBER 2026
4 FRIDAY SAINT BARBARA Divine Liturgy 8:45 – 10:30 a.m.
13 SUNDAY 11th SUNDAY Matins & Divine Liturgy 8:45 – 11:30 a.m.
20 SUNDAY BEFORE THE NATIVITY OF CHRIST Matins & Divine Liturgy 8:45 – 11:30 a.m.
24 THURSDAY CHRISTMAS EVE VESPERAL DIVINE LITURGY 6:30 – 8:30 p.m.
25 FRIDAY THE NATIVITY OF OUR LORD 8:30-11:30 a.m.
HIERARCHICAL DIVINE LITURGY`), [['12-13T08:45', '11:30', '11th SUNDAY, Matins & Divine Liturgy'], ['12-20T08:45', '11:30', 'Sunday Before the Nativity of Christ, Matins & Divine Liturgy'], ['12-24T18:30', '20:30', 'Christmas Eve, Vesperal Divine Liturgy'], ['12-25T08:30', '11:30', 'The Nativity of Our Lord']]);
});
test('several services on one day, the month in every line, and the Greek part before it', () => {
  assert.deepEqual(rows('ΚΥΡΙΑΚΗ 20 ΔΕΚΕΜΒΡΙΟΥ ΟΡΘΡΟΣ 8:45 π.μ. SUNDAY, DECEMBER 20th BEFORE THE NATIVITY— O. & D. L. 8:45 a.m. – 11:30 a.m. THURSDAY, DECEMBER 24th — Service of the Great Hours — 9:00 a.m. – 11:00 a.m. —Evening — DIVINE LITURGY OF CHRISTMAS — 7:00 p.m. – 10:30 p.m. FRIDAY, DECEMBER 25th Christmas Orthros 8:45 a.m. ΚΥΡΙΑΚΗ 27 ΟΡΘΡΟΣ 9:00 a.m.'),
    [['12-20T08:45', '11:30', 'Sunday Before the Nativity, Orthros & Divine Liturgy'], ['12-24T09:00', '11:00', 'Service of the Great Hours'], ['12-24T19:00', '22:30', 'Divine Liturgy of Christmas'], ['12-25T08:45', null, 'Christmas, Orthros']]);
});
test('dots in the hours, noon, and an hour that takes its half of the day from the next one', () => {
  assert.deepEqual(rows('Saturday 12: Saint Spyridon Orthos and Divine Liturgy, 9.00 a.m. — 11.30 a.m. Sunday 13: Orthros 8.30 a.m. Divine Liturgy 10:00 – 1:00 p.m. Sunday 20: Divine Liturgy 10.00 a.m. – 12 noon'),
    [['12-12T09:00', '11:30', 'Saint Spyridon, Orthros and Divine Liturgy'], ['12-13T08:30', null, 'Orthros'], ['12-13T10:00', '13:00', 'Divine Liturgy'], ['12-20T10:00', '12:00', 'Divine Liturgy']]);
});
test('the full date in every line, the half of the day left out, and a second service under quotation marks', () => {
  assert.deepEqual(rows('Day Date Service Time Saturday 12.12.26 Divine Liturgy (English) 10.00 " " Vespers 4.30 SUNDAY OF THE FOREFATHERS Sunday 13.12.26 Matins – Divine Liturgy 9.15 Thursday 24.12.26 Royal Hours 9.00 " " Vespers 7.30 Friday 25.12.26 Matins – Divine Liturgy 8.30'),
    [['12-12T10:00', null, 'Divine Liturgy (English)'], ['12-12T16:30', null, 'Vespers'], ['12-13T09:15', null, 'Sunday of the Forefathers, Matins, Divine Liturgy'], ['12-24T09:00', null, 'Royal Hours'], ['12-24T19:30', null, 'Vespers'], ['12-25T08:30', null, 'Matins, Divine Liturgy']]);
});
test('the feast between the day and its date belongs to that date', () => {
  assert.deepEqual(rows('Saturday 19.12.26 Divine Liturgy (English) 10.00 Coffee and fellowship Vespers 4.30 Sunday Sunday before the Nativity 20.12.26 Matins – Divine Liturgy 9.15 Thursday 24.12.26 Royal Hours, Great Vespers of the Nativity with the Divine Liturgy 9.00 Friday The Nativity of Christ 25.12.26 Matins – Divine Liturgy 9.00 Saturday 26.12.26 Matins – Divine Liturgy 9.15 Vespers 4.30 Sunday Sunday after the Nativity 27.12.26 Matins – Divine Liturgy 9.15'),
    [['12-19T10:00', null, 'Divine Liturgy (English)'], ['12-19T16:30', null, 'Coffee and fellowship, Vespers'], ['12-20T09:15', null, 'Sunday before the Nativity, Matins, Divine Liturgy'], ['12-24T09:00', null, 'Royal Hours, Great Vespers of the Nativity with the Divine Liturgy'], ['12-25T09:00', null, 'The Nativity of Christ, Matins, Divine Liturgy'], ['12-26T09:15', null, 'Matins, Divine Liturgy'], ['12-26T16:30', null, 'Vespers'], ['12-27T09:15', null, 'Sunday after the Nativity, Matins, Divine Liturgy']]);
});
test('an hour that could be of the morning or of the evening is left out, and the day stays', () => {
  const l = programEvents('Saturday 12.12.26 Vespers 7.30 Sunday 13.12.26 Matins 6.30 Friday 18.12.26 Vespers with the Divine Liturgy 7.00 Saturday 19.12.26 Vespers 9.00 Sunday 20.12.26 Matins 8.30', o); assert.deepEqual(l.map(e => [e.start.slice(5), e.allDay, e.noHour]), [['12-12T19:30', false, undefined], ['12-13', true, true], ['12-18', true, true], ['12-19', true, true], ['12-20T08:30', false, undefined]]);
});
test('a line with a wrong day of the week gives nothing, and its service does not go to the day before', () => {
  assert.deepEqual(rows('Friday 18 Divine Liturgy 8:00 am Saturday 19 Vespers 6:00 pm Sunday 20 Matins 8:00 am Wednesday 24 Royal Hours 9:00 am Vespers 6:00 pm Friday 25 Nativity of Christ Matins 7:00 am Saturday 26 Divine Liturgy 9:00 am'), [['12-18T08:00', null, 'Divine Liturgy'], ['12-19T18:00', null, 'Vespers'], ['12-20T08:00', null, 'Matins'], ['12-25T07:00', null, 'Nativity of Christ, Matins'], ['12-26T09:00', null, 'Divine Liturgy']]);
  assert.deepEqual(rows('Friday 18 Divine Liturgy 8:00 am Saturday 19 Vespers 6:00 pm Sunday 20 Matins 8:00 am 25 FRIDAY Christmas Matins 7:00 am').map(x => x[0]), ['12-18T08:00', '12-19T18:00', '12-20T08:00'], 'a line in another shape is not guessed');
});
test('the day set apart letter by letter, a mark in front of every line, and the year before the month in the name of the file', () => {
  assert.equal(monthOf('2026-December-Program.pdf'), '2026-12'); assert.equal(monthOf('Program 2026 January 2027'), '2027-01'); assert.equal(monthOf('2026 Marathon'), null);
  assert.deepEqual(rows('◆ Σ ΑΒ 1 9 η ΔΕ Κ: Εσπερινός, 5:00μμ – 5:45μμ ◆ S A T 1 9 T H D E C: Resurrectional Vespers, 5:00pm – 5:45pm ◆ T U E 2 2 N D D E C: St Example, Matins and Divine Liturgy, 7:30am – 10:00am ◆ HOLY UNCTION, 6:00pm – 8:00pm ◆ T H U 2 4 T H D E C: Christmas Eve, Vesperal Divine Liturgy of St Basil the Great, 7:00am – 10:00am ◆ T H U 2 4 T H D E C: THE NATIVITY OF OUR LORD, Matins and Divine Liturgy, 9:30pm – 12:30am ◆ S A T 2 6 T H D E C: Divine Liturgy at the parish of Elsewhere ◆ S U N 2 7 T H D E C: Sunday after the Nativity, Resurrectional Matins and Divine Liturgy, 7:15am – 11:00am ◆ Κ ΥΡ 2 7 η ΔΕ Κ: Όρθρος, 7:15πμ – 11:00πμ'),
    [['12-19T17:00', '17:45', 'Resurrectional Vespers'], ['12-22T07:30', '10:00', 'St Example, Matins and Divine Liturgy'], ['12-22T18:00', '20:00', 'Holy Unction'], ['12-24T07:00', '10:00', 'Christmas Eve, Vesperal Divine Liturgy of St Basil the Great'], ['12-24T21:30', '00:30', 'The Nativity of Our Lord, Matins and Divine Liturgy'], ['12-27T07:15', '11:00', 'Sunday after the Nativity, Resurrectional Matins and Divine Liturgy']], 'a service without an hour is left out');
});
const page = (html, more) => pageEvents(html, { from: '2026-12-10', to: '2027-02-28', source: 'Saint Example', place: '1 Example Street', page: 'https://church.example/', ...more }).map(e => [e.start.slice(5), e.end?.slice(11) ?? null, e.title]);
test('a program that counts the hours to 24, with the hour in front and a second language behind', () => {
  assert.equal(monthOf('12-DECEMBER_PROGRAMME_2026.pdf'), '2026-12'); assert.equal(monthOf('December and January 2027 2026'), '2027-01'); assert.equal(monthOf('Minutes of December, May and 2026'), null);
  assert.deepEqual(rows('Saturday 19 18:00-19:00 Great Vespers Σάββατο Μέγας Εσπερινός Sunday 20 09:00-12:00 Sunday before the Nativity, Matins & Divine Liturgy Κυριακή Κυριακή προ της Χριστού Γεννήσεως Thursday 24 09:00-12:00 Christmas Eve, Royal Hours Πέμπτη Μεγάλες Ώρες Thursday 24 21:00-00:30 Christmas Vigil Αγρυπνία Χριστουγέννων Saturday 26 09:00-11:00 Synaxis of the Holy Theotokos Σύναξις της Θεοτόκου'),
    [['12-19T18:00', '19:00', 'Great Vespers'], ['12-20T09:00', '12:00', 'Sunday before the Nativity, Matins & Divine Liturgy'], ['12-24T09:00', '12:00', 'Christmas Eve, Royal Hours'], ['12-24T21:00', '00:30', 'Christmas Vigil'], ['12-26T09:00', '11:00', 'Synaxis of the Holy Theotokos']]);
});
test('Greek and English in one line, for the day, the service and the hours', () => {
  assert.equal(monthOf('D5-newEdition-A3-January27.pdf'), '2027-01'); assert.equal(monthOf('DEC2026.pdf'), '2026-12'); assert.equal(monthOf('Friday December 25'), null);
  assert.deepEqual(rows('12 Σάββατο-Sat Σπυρίδωνος. Όρθρος και Θεία Λειτουργία - Matins & Divine Liturgy. 8.00 – 11.00πμ am 20 Κυριακή-Sun ΠΡΟ ΤΗΣ ΧΡΙΣΤΟΥ ΓΕΝΝΗΣΕΩΣ. Ιγνατίου Θεοφόρου. BEFORE THE NATIVITY OF CHRIST Όρθρος και Θεία Λειτουργία - Matins & Divine Liturgy. 8.00 – 11.30πμ am 24 Πέμπτη-Thu Προεόρτια της Χριστού Γεννήσεως. Όρθρος, Μέγας Εσπερινός - Matins, Royal Hours of Christmas, Great Vespers & Divine Liturgy of Basil the Great. 8.00πμ am-12.30μμ pm 25 Παρασκευή-Fri Η ΚΑΤΑ ΣΑΡΚΑ ΓΕΝΝΗΣΙΣ ΤΟΥ ΚΥΡΙΟΥ THE NATIVITY OF OUR LORD Όρθρος - Matins & Divine Liturgy. 8.00 – 11.30πμ am'),
    [['12-12T08:00', '11:00', 'Matins & Divine Liturgy'], ['12-20T08:00', '11:30', 'Sunday Before the Nativity of Christ, Matins & Divine Liturgy'], ['12-24T08:00', '12:30', 'Matins, Royal Hours of Christmas, Great Vespers & Divine Liturgy of Basil the Great'], ['12-25T08:00', '11:30', 'The Nativity of Our Lord, Matins & Divine Liturgy']]);
});
test('a page with 24 hours that says 10am somewhere, readings that are no hours, cells, and what follows a service', () => {
  const day = (d, t, h) => `<div><p><strong>${d}</strong></p><p>† ${t}</p><p>🕐 ${h}</p></div>`;
  assert.deepEqual(page(`<p>The office is open 10am to 2pm.</p>${day('Sunday, December 20', 'Matins &amp; Divine Liturgy', '09:15 – 12:30')}${day('Thursday, December 24', 'Eve of the Nativity of Christ<br>Matins &amp; Divine Liturgy', '18:00 – 20:00')}${day('Saturday, December 26', 'Great Vespers', '18:00 – 18:30')}`),
    [['12-20T09:15', '12:30', 'Matins & Divine Liturgy'], ['12-24T18:00', '20:00', 'Eve of the Nativity of Christ, Matins & Divine Liturgy'], ['12-26T18:00', '18:30', 'Great Vespers']]);
  const row = (...c) => `<tr>${c.map(x => `<td>${x}</td>`).join('')}</tr>`;
  assert.deepEqual(page(`<h4>December 2026</h4><table>${row('Sunday', '13', '09:30', '12:30', 'Matins &amp; Divine Liturgy', 'Luke 14:16-24')}${row('Sunday', '20', '09:30', '12:30', 'Matins &amp; Divine Liturgy', 'Matthew 1:1-25')}${row('Friday', '25', '09:30', '12:30', 'Divine Liturgy – The Holy Nativity', 'Synaxis of the Theotokos', 'Matthew 2:1-12')}${row('Tuesday', '29', '17:00', '18:00', 'Vespers of St John', '')}</table>`),
    [['12-13T09:30', '12:30', 'Matins & Divine Liturgy'], ['12-20T09:30', '12:30', 'Matins & Divine Liturgy'], ['12-25T09:30', '12:30', 'Divine Liturgy, The Holy Nativity, Synaxis of the Theotokos'], ['12-29T17:00', '18:00', 'Vespers of St John']]);
  const l = programEvents(`Sunday 20 09:00-12:00 Sunday before the Nativity Thursday 24 19:00-22:00 Christmas Vigil Friday 25 09:00-12:00 CHRISTMAS: NATIVITY OF OUR LORD To be followed by a lunch for everyone Sunday 27 09:00-12:00 Sunday after the Nativity`, o); assert.deepEqual(l.map(e => [e.start.slice(5), e.title, e.about])[2], ['12-25T09:00', 'Christmas: Nativity of Our Lord', 'Followed by a lunch for everyone']); assert.equal(l.length, 4);
  assert.deepEqual(rows(`Sunday 13: St John 7:30 – 9:00 am Sunday 20: 14 LUKE Matins 7:30 am Friday 25: Nativity Matins 7:30 am Sunday 27: SUNDAY AFTER THE NATIVITY, of the holy ancestors ${'and of many others whose names fill the line '.repeat(4)}(Acts 6:8-15, Matthew 2:13-23), Resurrectional Matins and Divine Liturgy, 7:15am – 11:00am`).map(x => x[2]), ['St John', '14th Sunday of Luke, Matins', 'Nativity, Matins', 'Sunday After the Nativity, Resurrectional Matins and Divine Liturgy']);
});
test('titles of two languages, brackets, readings of several parts and a service that is named twice', () => {
  assert.deepEqual(rows('12 Σάββατο-Sat Άγιος (Saint Example) Όρθρος, Μέγας Εσπερινός - Matins, Great Vespers & Divine Liturgy. 8.00 – 11.00πμ am 13 Κυριακή-Sun ΙΑ΄ ΛΟΥΚΑ. 11TH OF LUKE Όρθρος - Matins & Divine Liturgy. 8.00 – 11.30πμ am 20 Κυριακή-Sun Σύναξις (Assembly of the Saints Αγίων) Όρθρος - Matins & Hierarchal Divine Liturgy. 8.00 – 11.30πμ am').map(x => x[2]),
    ['Saint Example, Matins, Great Vespers & Divine Liturgy', '11th Sunday of Luke, Matins & Divine Liturgy', 'Assembly of the Saints, Matins & Hierarchal Divine Liturgy']);
  assert.deepEqual(rows('Saturday 19 18:00-18:30 Great Vespers Vespers Sunday 20 09:30-12:30 Matins & Divine Liturgy – Sunday before Nativity Acts 6:8-15; 7:1-5,47-60 Sunday 27 09:30-12:30 Matins of St Basil the Great').map(x => x[2]), ['Great Vespers', 'Matins & Divine Liturgy, Sunday before Nativity', 'Matins of St Basil the Great']);
});
test('a program in a table of the page, with the month in every line, and nothing from the rest of the page', () => {
  assert.deepEqual(page('<title>December 2026 Church Services</title><ul><li><a href="/x">January 2027 Church Services</a></li></ul><table><tr><td><b>SATURDAY </b>19 December</td><td>Cleaning of our Church</td><td>8am – 11am</td></tr><tr><td>SUNDAY 20 December</td><td>SUNDAY BEFORE NATIVITY<br>Matins – Divine Liturgy</td><td>7.30 – 11am</td></tr><tr><td>THURSDAY 24 December</td><td>EVE OF NATIVITY Hours, Vespers, Divine Liturgy of St Example</td><td>6.30 – 10am</td></tr><tr><td>FRIDAY 25 December</td><td>NATIVITY OF OUR LORD Matins – Divine Liturgy</td><td>6 – 9.30am</td></tr></table><p>Every week: Saturday Vespers 5pm, Sunday Matins 8am</p>'),
    [['12-20T07:30', '11:00', 'Sunday Before Nativity, Matins, Divine Liturgy'], ['12-24T06:30', '10:00', 'Eve of Nativity Hours, Vespers, Divine Liturgy of St Example'], ['12-25T06:00', '09:30', 'Nativity of Our Lord, Matins, Divine Liturgy']]);
});
test('a program under the name of its month, with two hours in cells of their own', () => {
  const table = (m, r) => `<h4>${m}</h4><table>${r.map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`, l = 'Matins &amp; Divine Liturgy';
  assert.deepEqual(page(table('December 2026', [['Sunday', '6', '09:30', '12:30', l], ['Sunday', '20', '09:30', '12:30', l + ' – Sunday before Nativity'], ['Friday', '25', '09:30', '12:30', 'Divine Liturgy – The Holy Nativity'], ['Sunday', '27', '09:30', '12:30', l]]) + table('January 2027', [['Friday', '1', '09:30', '12:30', l], ['Sunday', '3', '09:30', '12:30', l], ['Tuesday', '5', '17:00', '18:30', 'Great Vespers']])),
    [['12-20T09:30', '12:30', 'Matins & Divine Liturgy, Sunday before Nativity'], ['12-25T09:30', '12:30', 'Divine Liturgy, The Holy Nativity'], ['12-27T09:30', '12:30', 'Matins & Divine Liturgy'], ['01-01T09:30', '12:30', 'Matins & Divine Liturgy'], ['01-03T09:30', '12:30', 'Matins & Divine Liturgy'], ['01-05T17:00', '18:30', 'Great Vespers']]);
});
test('the services of the next month do not go to the last day of this one, and an old page gives nothing', () => {
  const day = (d, s) => `<div><p>${d}</p>${s.map(([a, b]) => `<h5>${a}</h5><p>${b}</p>`).join('')}</div>`;
  assert.deepEqual(page(day('Saturday, December 26', [['Matins &amp; Divine Liturgy', '09:15–11:00'], ['Vespers', '18:00–18:30']]) + day('Thursday, December 31', [['Great Vespers', '17:00–18:00']]) + day('Friday, January 1', [['Matins &amp; Divine Liturgy', '09:15–12:30']]) + day('Sunday, January 3', [['Matins &amp; Divine Liturgy', '09:15–12:30']]) + '<footer>Greek School 10:00–13:00</footer>'),
    [['12-26T09:15', '11:00', 'Matins & Divine Liturgy'], ['12-26T18:00', '18:30', 'Vespers'], ['12-31T17:00', '18:00', 'Great Vespers'], ['01-01T09:15', '12:30', 'Matins & Divine Liturgy'], ['01-03T09:15', '12:30', 'Matins & Divine Liturgy']]);
  // February 2027 and March 2027 begin on the same day of the week.
  assert.deepEqual(page('<p>Sunday 7 February Matins 9:00 am</p><p>Sunday 14 February Matins 9:00 am</p><p>Sunday 21 February Matins 9:00 am</p>', { from: '2027-03-01', to: '2027-03-31' }), []); assert.deepEqual(page('<p>Wednesday 23 December Matins 9:00 am</p><p>Thursday 24 December Matins 9:00 am</p><p>Friday 25 December Matins 9:00 am</p>', { from: '2027-12-01', to: '2027-12-31' }), []);
});
test('a vigil that ends after midnight ends on the next day', () => {
  const l = programEvents('Tuesday 22 St Anastasia Divine Liturgy 8:00 am - 10:00 am Thursday 24 Royal Hours 6:00 am - 9:30 am Evening NATIVITY OF CHRIST Holy Vigil Matins and Divine Liturgy 9:00 pm - 12:30 am Saturday 26 Divine Liturgy 8:00 am - 10:00 am', o); assert.deepEqual(l.filter(e => /Vigil/.test(e.title)).map(e => [e.start, e.end, e.title]), [['2026-12-24T21:00', '2026-12-25T00:30', 'Nativity of Christ Holy Vigil, Matins and Divine Liturgy']]);
});
test('the month of the link counts, not a wrong year in the heading', () => {
  assert.deepEqual(rows('JANUARY 2026 Friday 1 Circumcision of Our Lord, St Basil the Great Matins and Divine Liturgy 7:30 am – 10:30 am Tuesday 5 Great Royal Hours and Vespers of St Basil the Great. 8:00 am Vespers 6:00 pm Wednesday 6 Theophany Great Vespers 7:00pm', { month: '2027-01' }),
    [['01-01T07:30', '10:30', 'Circumcision of Our Lord, St Basil the Great, Matins and Divine Liturgy'], ['01-05T08:00', null, 'Great Royal Hours and Vespers of St Basil the Great'], ['01-05T18:00', null, 'Vespers'], ['01-06T19:00', null, 'Theophany, Great Vespers']]);
});
test('rounds of house blessings are no service, and neither is a text in the wrong order', () => {
  assert.deepEqual(rows('MONDAY 14- 8:30am - 5:00pm Fr Example: Some Street (1 – 20) SUNDAY 20 Matins, Divine Liturgy 7:30am – 10:30am FRIDAY 25 Matins & Divine Liturgy 6:00am – 9:00am').map(x => x[0]), ['12-20T07:30', '12-25T06:00']);
  assert.deepEqual(rows('11 12 13 FRIDAY SATURDAY SUNDAY Divine Liturgy 9:00 a.m. Divine Liturgy 9:30 a.m. 10:00 a.m.'), []); assert.deepEqual(rows('13 FRIDAY Divine Liturgy 9:00 a.m. 20 FRIDAY Divine Liturgy 9:00 a.m. 25 FRIDAY Divine Liturgy 9:00 a.m. 27 SUNDAY Orthros 9:00 a.m.'), []);   // the days of another month
  assert.deepEqual(rows('Please call us. Office hours: Friday 9:00 a.m. to 5:00 p.m.'), []);
});
test('the month of a link and the links worth opening', () => {
  assert.deepEqual(['program for December 2026', '6b0_St.%20John_January%202027.pdf', 'Dates-Jan2027.pdf', 'Church-Dec.2026.pdf', 'St_X_November_2026_A4.pdf', '202701 January.pdf', '20270106-flyer.pdf', 'Marathon 2026', 'Summary 2026', '2026'].map(monthOf), ['2026-12', '2027-01', '2027-01', '2026-12', '2026-11', '2027-01', null, null, null, null]);
  const l = programLinks('<a href="/a.pdf"><b>January 2027</b></a><a href="https://files.example/x_December%202026.pdf">here</a><a href="/old_May%202026.pdf">old</a><a href="/news/december/">What’s on in December 2026</a><a href="https://other.example/">December 2026</a><a href="mailto:a@b.example">December 2026</a>', 'https://www.church.example/p', { from: '2026-12-23', to: '2027-05-20' });
  assert.deepEqual(l, { pdfs: [['https://files.example/x_December%202026.pdf', '2026-12'], ['https://www.church.example/a.pdf', '2027-01']], pages: [['https://www.church.example/news/december/', '2026-12']] });
});
test('from the bytes of a PDF to the calendar', async () => {
  const lines = ['PROGRAM DECEMBER 2026', '13 SUNDAY Divine Liturgy 9:00 - 11:30 a.m.', '20 SUNDAY Divine Liturgy 9:00 - 11:30 a.m.', '24 THURSDAY CHRISTMAS EVE Great Vespers 6:30 p.m.'], text = `BT /F1 11 Tf 50 700 Td ${lines.map(l => `(${l}) Tj 0 -20 Td`).join(' ')} ET`;
  const parts = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Count 1 /Kids [ 3 0 R ] >>', '<< /Type /Page /Parent 2 0 R /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${text.length} >>\nstream\n${text}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  const r = await readPdf(new TextEncoder().encode(`%PDF-1.4\n${parts.map((p, i) => `${i + 1} 0 obj\n${p}\nendobj\n`).join('')}trailer << /Root 1 0 R >>\n%%EOF`)), got = dedupe(classify(programEvents(r.pages.flat().map(p => p.text).join('\n'), o)));
  assert.deepEqual(got.map(e => [e.start, e.title, e.kind]), [['2026-12-13T09:00', 'Divine Liturgy', 'service'], ['2026-12-20T09:00', 'Divine Liturgy', 'service'], ['2026-12-24T18:30', 'Christmas Eve, Great Vespers', 'service']]);
});
test('every church with a program has a name of its own, an address and a page', () => { const l = Object.values(SITES).flat().flatMap(s => s.programs || []); assert.ok(l.length > 3); assert.equal(new Set(l.map(p => p.name)).size, l.length); for (const p of l) assert.ok(p.address && /^https:\/\//.test(p.page), p.name); });
test('an old address on the map gives way to the one that works, and only where that is said', () => {
  const map = [{ id: 'way/1', name: 'Saint Sophia', web: 'http://www.stsophia.org.uk/Welcome.html' }, { id: 'way/2', name: 'Centre', web: 'https://helleniccentre.org/old' }], l = withSites(map, 'london');
  assert.equal(l.find(p => p.id === 'way/1').web, 'https://www.stsophia.org.uk/'); assert.equal(l.find(p => p.id === 'way/2').web, 'https://helleniccentre.org/old'); assert.equal(map[0].web, 'http://www.stsophia.org.uk/Welcome.html');
});
