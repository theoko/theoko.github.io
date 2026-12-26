// The end of the night at GetMyCoat: the closing time, whose coat is still here, and the message that says so.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as C from '../getmycoat/store.js'; import * as D from '../getmycoat/pair.js'; import { G, LANGS, forgotText, soonText, ticketText } from '../getmycoat/guest.js';
import { bell, closing, hour, tone, waiting } from '../getmycoat/last.js'; import { onPaper } from '../getmycoat/slip.js'; import { start } from '../getmycoat/plan-page.js';

const at = (day, h, m = 0) => +new Date(2026, 0, day, h, m), MIN = 6e4;
/** A night that began on the 10th at 21:00, with the coats [hanger, moment, more]. */
const night = (until, coats, began = at(10, 21)) => coats.reduce((st, [hanger, t, more]) => { const r = C.checkIn(st, { hanger, ...more }, t); assert.ok(r.ok, r.error); return r.state; }, { ...C.fresh(), settings: { ...C.fresh().settings, until }, night: { started: began } });

test('the closing time is the next time the clock shows it after the first coat', () => {
  assert.equal(closing(night('05:00', [[1, at(10, 22)]])), at(11, 5)); assert.equal(closing(night('23:30', [[1, at(10, 22)]])), at(10, 23, 30)); assert.equal(closing(night('18:00', [[1, at(10, 10)]], at(10, 9))), at(10, 18), 'a museum closes on the same day');
  assert.equal(closing(night('02:00', [[1, at(11, 0, 30)]])), at(11, 2), 'the first coat came after midnight'); assert.equal(closing(night('', [[1, at(10, 22)]])), null); assert.equal(closing(night('05:00', [])), null);
  for (const [s, want] of [['05:00', '05:00'], ['24:00', ''], ['5:00', ''], ['05:60', ''], ['', ''], [undefined, ''], [null, ''], ['05:00 ', '']]) assert.equal(hour(s), want, String(s));
});
test('the desk hears of it from 45 minutes before until three hours after, while a coat of tonight is still here', () => {
  let st = night('05:00', [[1, at(10, 22)], [2, at(10, 23)]]); const [a, b] = st.items; assert.equal(bell(st, at(11, 4, 14)), null); assert.deepEqual(bell(st, at(11, 4, 15)), { until: '05:00', over: false, n: 2 }); assert.deepEqual(bell(st, at(11, 5)), { until: '05:00', over: true, n: 2 }); assert.equal(bell(st, at(11, 8, 1)), null);
  st = C.giveBack(st, a.id, at(11, 4)).state; assert.equal(bell(st, at(11, 4, 30)).n, 1); st = C.giveBack(st, b.id, at(11, 4, 31)).state; assert.equal(bell(st, at(11, 4, 32)), null, 'all have gone');
  const left = C.closeNight(night('05:00', [[1, at(10, 22)]]), at(11, 5, 30)), next = C.checkIn(left, { hanger: 2 }, at(11, 22)).state; assert.equal(bell(next, at(12, 4, 30)).n, 1, 'a coat from an earlier night is not one of those to wait for');
});
test('a coat of tonight gets the message about closing, and one that was left the other one', () => {
  const st = night('05:00', [[1, at(10, 22)]]), [i] = st.items; assert.equal(tone(st, i, at(11, 4)), 'soon'); assert.equal(tone(st, i, at(11, 5, 29)), 'soon', 'the last guests are still on their way out'); assert.equal(tone(st, i, at(11, 5, 30)), 'forgot');
  const shut = C.closeNight(st, at(11, 5, 10)); assert.equal(tone(shut, shut.items[0], at(11, 5, 11)), 'forgot'); const plain = night('', [[1, at(10, 22)]]); assert.equal(tone(plain, plain.items[0], at(11, 4)), 'forgot'); assert.equal(tone(plain, plain.items[0], at(11, 4), 'soon'), 'soon');
});
test('one line for each ticket, and who was not written to stands first', () => {
  let st = night('05:00', [[7, at(10, 22), { phone: '6900000001' }], [3, at(10, 22, 5), { phone: '6900000002' }], [9, at(10, 22, 9)]]); const [a, b, c] = st.items; st = C.checkIn(st, { hanger: 2, phone: '6900000001', party: a.id }, at(10, 22, 1)).state;
  assert.deepEqual(waiting(st).map(g => [g.coats.map(i => i.hanger), !!g.to, g.done]), [[[2, 7], true, false], [[3], true, false], [[9], false, false]]);
  st = C.tell(st, waiting(st)[0].coats.map(i => i.id), at(11, 4, 20)).state; assert.deepEqual(waiting(st).map(g => [g.coats[0].hanger, g.done, g.told]), [[3, false, 0], [9, false, 0], [2, true, at(11, 4, 20)]]);
  st = C.giveBack(st, b.id, at(11, 4, 40)).state; assert.deepEqual(waiting(st).map(g => g.coats[0].hanger), [9, 2]); assert.equal(C.tell(st, [b.id]).ok && C.tell(st, [b.id]).state.items.find(i => i.id === b.id).told, false, 'nobody writes to a guest who has gone');
  st = C.closeNight(st, at(11, 5, 30)); const again = () => waiting(st).find(g => g.coats[0].hanger === 2); assert.equal(again().old, true); assert.equal(again().done, false, 'they heard that the desk closes, and not that their coat stayed');
  st = C.tell(st, again().coats.map(i => i.id), at(11, 12)).state; assert.equal(again().done, true); st = C.checkIn(st, { hanger: 1 }, at(11, 22)).state; assert.deepEqual(waiting(st).map(g => g.coats[0].hanger), [1, 9, 2], 'tonight before earlier nights'); st = C.closeNight(st, at(12, 5)); assert.equal(again().done, true, 'one more night does not make it new'); assert.ok(c);
});
test('the messages and the ticket name the hour in every language, and say nothing about it when there is none', () => {
  const bare = night('', []), st = night('05:00', []); st.settings.venue = bare.settings.venue = 'Bar';
  for (const l of LANGS) {
    assert.match(G[l].by, /\{h\}/, l); assert.ok(l === 'en' || G[l].soon !== G.en.soon); for (const s of [soonText({ hanger: '3, 4' }, st, l), ticketText({ hanger: 3 }, st, 'https://x.example/', l)]) { assert.match(s, /05:00/, l); assert.doesNotMatch(s, /[{}]|undefined/); }
    for (const s of [soonText({ hanger: 3 }, bare, l), ticketText({ hanger: 3 }, bare, 'u', l), forgotText({ hanger: 3 }, st, l)]) assert.doesNotMatch(s, /\d\d:\d\d|[{}]|undefined/, l); const coat = [{ hanger: 3, in: at(10, 22) }]; assert.match(onPaper(coat, 'Bar', G[l], '05:00').by, /05:00/); assert.equal(onPaper(coat, 'Bar', G[l]).by, '');
  }
  assert.equal(soonText({ hanger: '3, 4' }, st, 'en'), 'Bar: The cloakroom closes soon. Please come and pick up your things.\nPick up by 05:00\nCloakroom number: 3, 4');
});
test('the link of a ticket carries the hour, with and without other coats, and a wrong one is nothing', () => {
  const st = night('05:00', [[4, at(10, 22), { phone: '6900000001', name: 'Test Guest' }]]), [i] = st.items, read = (it, s) => C.readLink(C.ticketLink('https://x.example/', it, s)); assert.equal(read(i, st).until, '05:00'); assert.equal('also' in read(i, st), false); assert.deepEqual([read({ ...i, also: [5, 6] }, st).also, read({ ...i, also: [5, 6] }, st).until], [[5, 6], '05:00']);
  assert.equal('until' in read(i, night('', [])), false); assert.equal(C.ticketLink('', i, night('', [])), C.ticketLink('', i, { settings: { venue: '' } }), 'without an hour the link is the one of before'); for (const bad of ['99:99', '<b>', 5]) assert.equal('until' in read(i, { settings: { venue: '', until: bad } }), false);
  assert.doesNotMatch(Buffer.from(C.ticketLink('', i, st).slice(3), 'base64url').toString(), /690|Guest/);
});
test('the second device gets the closing time, and who was written to stays on the first', () => {
  const st = night('05:00', [[4, at(10, 22), { phone: '6900000001' }]]), [i] = st.items, told = D.stamp(st, C.tell(st, [i.id], at(11, 4)).state, at(11, 4)); assert.equal('told' in D.outward(told.items[0]), false); assert.equal(D.settingsOf(st).until, '05:00');
  const far = D.hear(C.fresh(), { t: 'settings', settings: D.settingsOf(st) }); assert.equal(far.settings.until, '05:00'); assert.equal(D.hear(far, { t: 'settings', settings: { until: '' } }).settings.until, ''); for (const s of [{}, { until: '25:00' }, { until: 5 }]) assert.equal(D.hear(far, { t: 'settings', settings: s }).settings.until, '05:00');
  const moved = { ...D.outward(told.items[0]), hanger: 8, was: 4, u: at(11, 4, 5), at: [i.in, i.in, at(11, 4, 5), i.in, i.in] }, back = D.merge(told, [moved]).items[0]; assert.deepEqual([back.hanger, back.told], [8, at(11, 4)]);
  assert.equal(waiting(D.merge(C.fresh(), [D.outward(i)]))[0].far, true);
});
test('a backup keeps the hour, the planner starts with it, and the copy without internet has the file', () => {
  const st = night('05:00', []); assert.equal(C.readBackup(JSON.stringify(st)).settings.until, '05:00'); assert.equal(C.readBackup(JSON.stringify({ ...st, settings: { until: 'x' } })).settings.until, ''); assert.equal(start([], undefined, '03:30').end, '03:30'); assert.equal(start([]).end, '04:00');
  assert.match(readFileSync(new URL('../getmycoat/sw.js', import.meta.url), 'utf8'), /'last\.js'/);
});
