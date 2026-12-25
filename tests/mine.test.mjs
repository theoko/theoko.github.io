import test from 'node:test'; import assert from 'node:assert/strict';
import { keyOf, idOf, lastDay, read, apply, toForm, fromForm, span, within, nextDays, ended, still, EMPTY } from '../greek-events/mine.js';
import { toIcs, icsEvents } from '../greek-events/extract.js';
const ev = (title, start, end = null, x = {}) => ({ title, start, end, allDay: start.length === 10, place: '', about: '', url: '', source: 'Sample Parish', kind: 'event', ...x });

test('a correction shows, and the event keeps the key of what was published', () => {
  const e = ev('Festval', '2027-01-09T18:00', '2027-01-09T21:00'), key = keyOf(e), mine = { ...EMPTY, fix: { [key]: { over: '2027-01-10', to: fromForm({ ...toForm(e), title: ' Festival ', first: '2027-01-10', last: '2027-01-10' }) } } };
  const [x] = apply([e], mine).list; assert.deepEqual([x.title, x.start, x.end, x.fixed, keyOf(x), x.source], ['Festival', '2027-01-10T18:00', '2027-01-10T21:00', true, key, 'Sample Parish']); assert.equal(e.title, 'Festval');
  assert.deepEqual(apply([e, ev('Dance', '2027-01-09T19:00')], mine).list.map(y => y.title), ['Dance', 'Festival']);
});
test('hidden events and organizers leave the list and can be found again', () => {
  const l = [ev('A', '2027-01-09'), ev('B', '2027-01-10'), ev('C', '2027-01-11', null, { source: 'Other Club' })], r = apply(l, { ...EMPTY, hide: { [keyOf(l[0])]: { over: '2027-01-09' } }, src: ['Other Club'] });
  assert.deepEqual(r.list.map(x => x.title), ['B']); assert.deepEqual(r.hidden.map(x => x.title), ['A', 'C']);
});
test('what was saved is read whatever its state, and old entries go', () => {
  for (const x of [null, 5, 'x', [], { fix: [], hide: 7, src: {} }, { hide: { k: null, j: { over: 3 } }, src: [1, null] }]) assert.deepEqual(read(x, '2027-01-01'), EMPTY);
  assert.deepEqual(Object.keys(read({ hide: { old: { over: '2026-12-31' }, now: { over: '2027-01-01' } } }, '2027-01-01').hide), ['now']);
});
test('form: an unchanged event comes back the same', () => {
  for (const e of [ev('A', '2027-01-09T18:00', '2027-01-09T21:00'), ev('B', '2027-01-09T18:00'), ev('C', '2027-01-09', '2027-01-12'), ev('D', '2027-01-09T22:00', '2027-01-10T02:00'), ev('E', '2027-01-08T17:00', '2027-01-10T20:00')]) { const x = fromForm(toForm(e)); assert.deepEqual([x.title, x.start, x.end, x.allDay], [e.title, e.start, e.end, e.allDay]); }
  assert.equal(fromForm(toForm(ev('F', '2027-01-09'))).end, '2027-01-10');
});
test('form: says which field is wrong', () => {
  const ok = { title: 'A', place: '', first: '2027-01-09', last: '2027-01-09', from: '18:00', to: '21:00' };
  for (const [x, field] of [[{ title: '  ' }, 'title'], [{ first: '2027-02-30' }, 'first'], [{ first: '' }, 'first'], [{ last: '2027-01-08' }, 'last'], [{ from: '25:00' }, 'from'], [{ from: '', to: '21:00' }, 'to']]) assert.deepEqual(fromForm({ ...ok, ...x }), { error: field });
  assert.equal(fromForm({ ...ok, from: '22:00', to: '02:00' }).end, '2027-01-10T02:00'); assert.deepEqual([fromForm({ ...ok, from: '', to: '' }).allDay, fromForm({ ...ok, last: '' }).end], [true, '2027-01-09T21:00']);
});
test('days: week, weekend and month include events that run over them', () => {
  assert.deepEqual(span('weekend', '2027-01-06'), ['2027-01-09', '2027-01-10']); assert.deepEqual(span('weekend', '2027-01-09'), ['2027-01-09', '2027-01-10']); assert.deepEqual(span('weekend', '2027-01-10'), ['2027-01-10', '2027-01-10']); assert.deepEqual(span('week', '2026-12-29'), ['2026-12-29', '2027-01-04']); assert.equal(span('', '2027-01-06'), null);
  const s = span('weekend', '2027-01-06'), is = e => within(e, s); assert.ok(is(ev('A', '2027-01-08T17:00', '2027-01-10T20:00'))); assert.ok(is(ev('B', '2027-01-07', '2027-01-10'))); assert.ok(!is(ev('C', '2027-01-07', '2027-01-09')), 'an all-day end is the day after'); assert.ok(!is(ev('D', '2027-01-11T10:00'))); assert.equal(lastDay(ev('E', '2027-01-07', '2027-01-07')), '2027-01-07');
});
test('links: short, the same for everyone, different for each event', () => { const ids = new Set(); for (let i = 0; i < 5000; i++) ids.add(idOf(`2027-01-09|Sample Parish|Event ${i}`)); assert.equal(ids.size, 5000); assert.match(idOf('Χορός|Σύλλογος'), /^[a-z0-9]{6,14}$/); assert.equal(idOf('a'), idOf('a')); });
test('a corrected event goes to the calendar file as corrected', () => { const x = { ...ev('A', '2027-01-09'), ...fromForm({ title: 'Χορός', place: 'Hall', first: '2027-01-09', last: '2027-01-10', from: '', to: '' }) }, [r] = icsEvents(toIcs([x], { name: 'n', tz: 'America/New_York' }), { tz: 'America/New_York', from: '2027-01-01', to: '2027-02-01', source: 'S', page: '' }); assert.deepEqual([r.title, r.start, r.end, r.place], ['Χορός', '2027-01-09', '2027-01-11', 'Hall']); });
test('mine: one day can be chosen, and the strip counts what is on each of the next days', () => {
  assert.deepEqual(span('2026-12-25', '2026-12-22'), ['2026-12-25', '2026-12-25']); assert.equal(span('2026-13-45', '2026-12-22'), null);
  const l = [ev('A', '2026-12-22T19:00'), ev('B', '2026-12-31T21:00', '2027-01-01T03:00'), ev('C', '2026-12-30', '2027-01-02'), ev('D', '2027-01-20T10:00')], d = nextDays(l, '2026-12-22', [{ date: '2026-12-25', id: 'x' }, { date: '2027-03-25', id: 'y' }]);
  assert.equal(d.length, 14); assert.deepEqual(d.map(x => x.n), [1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0], 'a festival counts on each of its days, a dance after midnight on one'); assert.equal(d.at(-1).day, '2027-01-04');
  assert.deepEqual(d.filter(x => x.feasts.length).map(x => [x.day, x.feasts[0].id]), [['2026-12-25', 'x']]);
});
test('an event goes from the list when it is over, and what was on today stays until midnight', () => {
  const dance = ev('Dance', '2026-12-31T21:00', '2027-01-01T03:00'), concert = ev('Concert', '2027-01-01T10:00', '2027-01-01T11:30'), fair = ev('Fair', '2026-12-30', '2027-01-02'), talk = ev('Talk', '2026-12-31T19:00'), at = now => [dance, concert, fair, talk].filter(e => still(e, now)).map(e => e.title).join(' ');
  assert.equal(at('2026-12-31T23:30'), 'Dance Concert Fair Talk'); assert.equal(at('2027-01-01T01:30'), 'Dance Concert Fair', 'the dance goes on after midnight'); assert.equal(at('2027-01-01T12:00'), 'Concert Fair', 'and is over at noon'); assert.equal(at('2027-01-02T00:10'), '');
  assert.deepEqual([concert, fair, talk].map(e => ended(e, '2027-01-01T12:00')), [true, false, true]); assert.equal(ended(ev('Tonight', '2027-01-01T09:00'), '2027-01-01T23:00'), false, 'without an end it lasts for the day');
});
