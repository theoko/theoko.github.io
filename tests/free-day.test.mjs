// Which day is still free for something that somebody organizes. All events here are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { DRIVE, PLANS, asksDay, busy, edge, freeDays, knownBy, reach } from '../greek-events/free-day.js'; import { CITIES } from '../greek-events/cities.js'; import { meters } from '../argus/places/logic.js'; import { said } from '../greek-events/said.js'; import { howMany } from '../greek-events/free-box.js';

const boston = CITIES.find(c => c.id === 'boston'), ev = (title, start, more = {}) => ({ title, start, end: null, allDay: start.length === 10, kind: 'event', source: 'Saint Example', ...more });
const look = (from, to, more = {}) => freeDays({ from, to, city: boston, cities: CITIES, ...more }), level = (d, more) => look(d, d, { week: [new Date(d + 'T12:00Z').getUTCDay()], ...more })[0].level;

test('a dance on the same day in the same city speaks against it, something small only asks for a look', () => {
  const events = [ev('Dinner dance', '2027-01-23T19:00'), ev('Trivia Night', '2027-01-30T19:00'), ev('Divine Liturgy', '2027-02-20T09:00', { kind: 'service' }), ev('Greek school', '2027-02-20T10:00', { kind: 'regular' })], l = look('2027-01-22', '2027-02-21', { events });
  assert.deepEqual(l.map(d => [d.day, d.level]), [['2027-01-23', 2], ['2027-01-30', 1], ['2027-02-06', 0], ['2027-02-13', 1], ['2027-02-20', 0]]); assert.deepEqual(l[0].here.map(e => e.title), ['Dinner dance']); assert.match(l[3].why[0][0], /long weekend of Presidents’ Day/);
});
test('a dive for the cross at noon does not take the evening', () => { assert.equal(level('2027-01-09', { events: [ev('Dive for the Cross', '2027-01-09T12:00')] }), 1); });
test('a dance that ends after midnight takes only its own day, a festival takes all of its days', () => {
  assert.equal(level('2027-02-07', { events: [ev('Dinner dance', '2027-02-06T19:00', { end: '2027-02-07T01:00' })], plan: 'calm' }), 0); const events = [ev('Greek Festival', '2027-06-11', { end: '2027-06-13', allDay: true })], f = look('2027-06-01', '2027-06-30', { events, plan: 'fest' });
  assert.deepEqual(f.map(d => [d.day, d.last, d.level]), [['2027-06-04', '2027-06-06', 0], ['2027-06-11', '2027-06-13', 2], ['2027-06-18', '2027-06-20', 0], ['2027-06-25', '2027-06-27', 0]]);
});
test('the big events of the cities within a drive count, the ones farther away do not', () => {
  const near = CITIES.find(c => c.id === 'worcester'), far = CITIES.find(c => c.id === 'chicago'); assert.ok(meters(boston, near) < DRIVE && meters(boston, far) > DRIVE);
  const wide = [{ ...ev('Glendi', '2027-02-06T19:00'), city: 'worcester', type: 'dance' }, { ...ev('Glendi', '2027-02-20T19:00'), city: 'chicago', type: 'dance' }, { ...ev('Dinner dance', '2027-02-20T19:00'), city: 'boston', type: 'dance' }], l = look('2027-02-06', '2027-02-20', { wide });
  assert.deepEqual(l.map(d => [d.day, d.level, d.away.map(a => a.city.id)]), [['2027-02-06', 1, ['worcester']], ['2027-02-13', 1, []], ['2027-02-20', 0, []]]);
});
test('the seasons of the church: Easter 2027 is on May 2 and Lent begins on March 15', () => {
  const of = (d, plan) => { const x = look(d, d, { week: [0, 1, 2, 3, 4, 5, 6], plan })[0]; return [x.level, x.why.map(w => w[0]).join()]; }; assert.deepEqual(of('2027-03-14', 'party'), [0, '']); assert.match(of('2027-03-20', 'party').join(), /^2,.*Great Lent/); assert.deepEqual(of('2027-03-20', 'calm'), [0, '']);
  for (const p of ['party', 'calm']) { assert.match(of('2027-04-26', p).join(), /^2,.*Holy Week/); assert.match(of('2027-05-01', p).join(), /^2,.*Holy Week/); assert.match(of('2027-05-02', p).join(), /^2,.*Easter Sunday/); assert.deepEqual(of('2027-05-08', p), [0, '']); }
  assert.match(look('2027-04-30', '2027-04-30', { plan: 'fest' })[0].why[0][0], /weekend of Easter/); assert.equal(look('2027-04-23', '2027-04-23', { plan: 'fest' })[0].level, 2); assert.equal(look('2027-02-27', '2027-02-27')[0].hint[0], 'Apokries'); assert.equal(look('2027-02-20', '2027-02-20')[0].hint, null);
  assert.equal(look('2027-12-04', '2027-12-04')[0].hint[0], 'fast before Christmas'); assert.equal(level('2027-12-25'), 2);
});
test('the weekends on which many people are away, in each country its own', () => {
  const said = (d, c) => busy(d, c)?.[0] || ''; for (const [c, d, re] of [['US', '2027-01-16', /Luther King/], ['US', '2027-05-29', /Memorial/], ['US', '2027-09-04', /Labor/], ['CA', '2027-09-04', /Labor/], ['CA', '2027-05-22', /Victoria/], ['CA', '2027-10-09', /Thanksgiving/], ['US', '2027-11-27', /Thanksgiving/], ['GB', '2027-05-01', /May bank/], ['GB', '2027-05-29', /spring bank/], ['GB', '2027-08-28', /August bank/], ['GB', '2027-03-27', /Western Easter/], ['AU', '2027-06-12', /King’s Birthday/],
    ['US', '2027-02-14', /Super Bowl/], ['US', '2027-05-09', /Mother’s Day/], ['GB', '2027-03-07', /Mother’s Day/], ['US', '2027-03-28', /Easter for Catholics/], ['US', '2027-07-03', /Fourth of July/]]) assert.match(said(d, c), re, `${c} ${d}`);
  for (const [c, d] of [['US', '2027-01-23'], ['US', '2027-10-09'], ['CA', '2027-07-03'], ['GB', '2027-05-09'], ['GB', '2027-02-14'], ['US', '2027-06-05'], ['', '2027-05-29'], ['CA', '2027-05-29']]) assert.equal(said(d, c), '', `${c} ${d}`);
});
test('how far a calendar can be trusted', () => {
  const events = [...Array(8)].map((_, i) => ev('Lunch', `2027-01-${10 + i}`)).concat([ev('Lunch', '2027-02-10'), ev('Lunch', '2027-02-11'), ev('Festival', '2027-09-10'), ev('Liturgy', '2027-03-10', { kind: 'service' })]);
  assert.deepEqual(knownBy(events, '2026-12-20', '2027-04-02'), [['2026-12', 0], ['2027-01', 8], ['2027-02', 2], ['2027-03', 0], ['2027-04', 0]]); assert.equal(edge(knownBy(events, '2026-12-20', '2027-12-20')), '2027-02', 'one festival in September does not make the summer known'); assert.equal(edge([['2027-01', 0]]), ''); assert.equal(edge([]), '');
});
test('which days are looked through', () => {
  assert.deepEqual(reach('2026-12-27', 'party'), { from: '2027-01-10', to: '2027-06-28' }); assert.equal(reach('2026-12-27', 'fest').to, '2027-12-28'); assert.deepEqual(reach('2026-12-27', 'party', '2027-02'), { from: '2027-02-01', to: '2027-02-28' }); assert.deepEqual(reach('2026-12-27', 'party', '2026-12'), { from: '2026-12-28', to: '2026-12-31' });
  assert.deepEqual(PLANS.map(p => p[0]), ['party', 'fest', 'calm']);
});
test('questions of somebody who looks for a day', () => {
  const ask = q => { const w = asksDay(q); return w && [w.plan, w.week.join(''), w.sure]; };
  for (const [q, want] of [['which saturday is free for our dance', ['party', '6', false]], ['When should we hold our festival?', ['fest', '6', false]], ['find a free sunday for a bake sale', ['calm', '0', false]], ['is there a free weekend in may for a festival', ['fest', '560', false]], ['is February 6 free for our dance?', ['party', '6', true]], ['does our dance clash with anything on february 6', ['party', '6', true]], ['which friday can we have our glendi', ['party', '5', false]],
    ['Πότε να κάνουμε τον χορό μας;', ['party', '6', false]], ['ποιο Σάββατο είναι ελεύθερο για χορό στη Βοστώνη;', ['party', '6', false]], ['ποιες Κυριακές είναι ελεύθερες για παζάρι', ['calm', '0', false]], ['ποιο Σαββατοκύριακο είναι ελεύθερο για φεστιβάλ', ['fest', '560', false]], ['Είναι ελεύθερο το Σάββατο 6 Φεβρουαρίου για τον χορό μας;', ['party', '6', true]]]) assert.deepEqual(ask(q), want, q);
  for (const q of ['free concert this weekend', 'which festivals are free', 'free events on saturday', 'is there a dance on saturday', 'when is the greek festival', 'what is open on sunday for lunch', 'is the concert on saturday free for my kids', 'free parking for the festival', 'I am free on Saturday, what can I do?', 'when can we see a parade', 'πότε έχει χορό', 'είναι ελεύθερη η είσοδος για το φεστιβάλ', 'είμαι ελεύθερος το Σάββατο, τι έχει;', 'ποιο εστιατόριο είναι ανοιχτό την Κυριακή', '']) assert.equal(ask(q), null, q);
});
test('the month and the city of such a question, and no single Saturday when any of them will do', () => {
  const read = q => { const s = said(asksDay(q).text, { today: '2026-12-27', cities: CITIES }); return [s.days, s.city]; };
  assert.deepEqual(read('which saturday in february is free for a dance in boston'), [['2027-02-01', '2027-02-28'], 'boston']); assert.deepEqual(read('ποιο Σάββατο είναι ελεύθερο για χορό στη Βοστώνη;'), [null, 'boston']); assert.deepEqual(read('is there a free weekend in may for a festival'), [['2027-05-01', '2027-05-31'], '']); assert.deepEqual(read('is february 6 free for our dance'), [['2027-02-06', '2027-02-06'], '']);
});
test('how many days are free, in a sentence that names the calendar it comes from', () => {
  const o = { plan: 'party', week: [6], lang: 'en', name: 'Boston' }, el = { ...o, lang: 'el', name: 'Βοστώνη' }; assert.equal(howMany(5, 20, o), '5 of the next 20 Saturdays are still free, as far as the calendar of Boston knows.'); assert.equal(howMany(1, 20, { ...o, plan: 'fest' }), '1 of the next 20 weekends is still free, as far as the calendar of Boston knows.'); assert.equal(howMany(0, 4, { ...o, month: true }), 'None of the 4 Saturdays is still free, as far as the calendar of Boston knows.'); assert.equal(howMany(0, 1, { ...o, name: '' }), 'The only Saturday is not free.');
  assert.equal(howMany(5, 20, el), '5 από τα επόμενα 20 Σάββατα είναι ακόμη ελεύθερα, όσο ξέρει το ημερολόγιο (Βοστώνη).'); assert.equal(howMany(1, 20, { ...el, week: [0] }), '1 από τις επόμενες 20 Κυριακές είναι ακόμη ελεύθερη, όσο ξέρει το ημερολόγιο (Βοστώνη).'); assert.equal(howMany(0, 4, { ...el, month: true }), 'Κανένα από τα 4 Σάββατα δεν είναι ελεύθερο, όσο ξέρει το ημερολόγιο (Βοστώνη).'); assert.equal(howMany(1, 1, { ...el, week: [5], name: '' }), 'Η μόνη Παρασκευή είναι ακόμη ελεύθερη.');
});
test('every reason is there in both languages', () => {
  for (const d of ['2027-01-16', '2027-03-20', '2027-04-28', '2027-05-02', '2027-12-25', '2027-02-14', '2027-05-09']) for (const w of look(d, d, { week: [0, 1, 2, 3, 4, 5, 6] })[0].why) { assert.equal(w.length, 2); assert.match(w[1], /\p{Script=Greek}/u); assert.doesNotMatch(w[0], /\p{Script=Greek}|undefined|\.$/u); }
});
