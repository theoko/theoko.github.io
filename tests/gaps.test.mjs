// Greek Events: services of the great feasts that a parish writes on its front page and not in its calendar. The parishes are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { gaps } from '../greek-events/gaps.js'; import { pageEvents } from '../greek-events/programs.js'; import { discover } from '../greek-events/extract.js';
const o = { from: '2026-12-23', to: '2027-05-01', source: 'Saint Example', place: '1 Example Street', page: 'https://church.example/' }, on = html => pageEvents(html, o), short = l => l.map(e => `${e.start.slice(5)} ${e.title}`);
const FRONT = '<h3>This week</h3><p>Thursday, December 24: Christmas Eve Service – 7:30 pm</p><p>Friday, December 25: The Holy Nativity</p><p>Orthros – 8:30 am</p><p>Divine Liturgy – 9:30 am</p><p>Sunday, December 27: Orthros 8:45 am, Divine Liturgy 10:00 am</p>', cal = (start, title, kind = 'service') => ({ start, title, kind, allDay: start.length === 10 });

test('the front page fills the days that the calendar leaves empty, and no others', () => {
  assert.deepEqual(short(gaps([cal('2026-12-23T16:45', 'Greek School', 'regular'), cal('2026-12-27T09:00', 'Orthros and Divine Liturgy')], on(FRONT))), ['12-24T19:30 Christmas Eve Service', '12-25T08:30 The Holy Nativity, Orthros', '12-25T09:30 Divine Liturgy']);
  // A name of the day without an hour says nothing about when to come.
  assert.equal(gaps([cal('2026-12-24', 'Eve of the Nativity of Christ')], on(FRONT)).filter(e => e.start.startsWith('2026-12-24')).length, 1);
});
test('what the calendar says about a day counts more', () => {
  assert.deepEqual(gaps([cal('2026-12-24T18:00', 'Christmas Eve', 'event'), cal('2026-12-25T10:00', 'Divine Liturgy'), cal('2026-12-27', 'No Divine Liturgy today')], on(FRONT)), []);
  assert.deepEqual(gaps([cal('2026-12-24', 'Services cancelled'), cal('2026-12-25', 'No services'), cal('2026-12-27T10:00', 'Liturgy')], on(FRONT)), []);
});
test('two pages of one parish give an hour once', () => assert.equal(gaps([], [...on(FRONT), ...on(FRONT)]).length, 5));
test('lines of another year are not of this one', () => {
  // 24 December was a Thursday in 2020 as well.
  assert.deepEqual(on('<p>Thursday, December 24, 2020 Royal Hours 9:00 am</p><p>Friday, December 25, 2020 Divine Liturgy 9:00 am</p><p>Sunday, December 27, 2020 Divine Liturgy 9:00 am</p>'), []);
  assert.deepEqual(short(on('<p>Thursday, December 24th, 2026 | Royal Hours 9:00 am</p><p>Friday, December 25th, 2026 | Divine Liturgy 9:00 am</p>')), ['12-24T09:00 Royal Hours', '12-25T09:00 Divine Liturgy']);
});
test('small words around the hour do not stay in the title', () => assert.deepEqual(short(on('<p>Dec. 24, Thursday - Royal Hours at 9am &amp; Vesperal Liturgy at 6pm</p><p>Dec. 25, Friday - Divine Liturgy at 10am</p>')), ['12-24T09:00 Royal Hours', '12-24T18:00 Vesperal Liturgy', '12-25T10:00 Divine Liturgy']));
test('the page with the schedule of services is read too, after the calendar', () => {
  const l = discover('<a href="/service-schedule">Service Schedule</a><a href="/sacraments">Sacraments</a><a href="/christmas-2026">Christmas and Theophany services</a><a href="/calendar">Calendar</a><a href="/about">About</a>', 'https://church.example/').pages; assert.equal(l[0], 'https://church.example/calendar'); assert.deepEqual(new Set(l.slice(1)), new Set(['https://church.example/service-schedule', 'https://church.example/christmas-2026']));
});
