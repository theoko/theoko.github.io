import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js'; import * as F from '../getmycoat/finds.js'; import * as D from '../getmycoat/pair.js'; import { gone } from '../getmycoat/photos.js'; import { asked } from '../getmycoat/finds-page.js';
import { G, LANGS, maybeText } from '../getmycoat/guest.js'; import { T } from '../getmycoat/i18n.js'; import { sampleNight } from '../getmycoat/practice.js';

const DAY = 864e5, now = +new Date('2026-12-27T12:30:00'), ok = r => { assert.ok(r.ok, r.error); return r.state; };
/** A state with these things. Each is [what, day, more]. */
const shelf = (...l) => l.reduce((st, [what, day = '2026-12-26', more]) => ok(F.keep(st, { what, day, ...more }, now)), C.fresh()), names = (st, what, day) => F.seek(st, what, day).finds.map(x => x.find.what);

test('a thing gets the next number, keeps it when it is changed, and needs a description', () => {
  let st = shelf(['Scarf, black'], ['Keys']); assert.deepEqual(F.here(st).map(f => F.tag(st, f)), ['F1', 'F2']); assert.equal(F.keep(st, { what: '  ' }).error, 'fdNoWhat');
  const id = F.here(st)[0].id, r = F.keep(st, { id, what: 'Scarf, navy', where: ' Bar ', kept: 'Box 2', day: '2026-12-25' }, now); st = ok(r); assert.deepEqual([r.item.n, r.item.what, r.item.where, r.item.day], [1, 'Scarf, navy', 'Bar', '2026-12-25']); assert.equal(F.here(st).length, 2);
  assert.equal(F.keep(C.fresh(), { what: 'Hat' }, +new Date('2026-12-27T03:00:00')).item.day, '2026-12-26', 'three in the morning belongs to the evening before'); assert.equal(F.next(st), 3);
});
test('a description finds the thing in either language, the likeliest first', () => {
  const st = shelf(['Μαύρο κασκόλ, μάλλινο'], ['Scarf, red'], ['iPhone, blue case'], ['Samsung phone'], ['Βέρα χρυσή'], ['Keys, Toyota'], ['Δερμάτινο πορτοφόλι καφέ'], ['Earring, silver']);
  assert.deepEqual(names(st, 'black scarf'), ['Μαύρο κασκόλ, μάλλινο', 'Scarf, red']); assert.deepEqual(names(st, 'κόκκινο κασκόλ'), ['Scarf, red', 'Μαύρο κασκόλ, μάλλινο']); assert.deepEqual(names(st, 'gold ring'), ['Βέρα χρυσή']); assert.deepEqual(names(st, 'δαχτυλίδι'), ['Βέρα χρυσή']);
  assert.equal(names(st, 'my iphone')[0], 'iPhone, blue case'); assert.equal(names(st, 'a samsung')[0], 'Samsung phone'); assert.deepEqual(names(st, 'τα κλειδιά μου'), ['Keys, Toyota']); assert.deepEqual(names(st, 'brown wallet'), ['Δερμάτινο πορτοφόλι καφέ']); assert.deepEqual(names(st, 'σκουλαρίκι'), ['Earring, silver']); assert.deepEqual(names(st, 'umbrella'), []); assert.deepEqual(names(st, ''), []);
});
test('another colour or another make is shown, but it is not named as the thing', () => {
  const st = shelf(['Scarf, red'], ['iPhone, black']), red = F.seek(st, 'green scarf').finds[0], phone = F.seek(st, 'samsung phone').finds[0]; assert.equal(red.fit.sure, false); assert.deepEqual(red.fit.off.map(x => x.en), ['red']); assert.equal(phone.fit.sure, false); assert.deepEqual(phone.fit.off, ['iphone']);
  assert.equal(F.seek(st, 'burgundy scarf').finds[0].fit.sure, true, 'people mix these two up'); assert.equal(F.seek(st, 'scarf').finds[0].fit.sure, true);
});
test('the colour of a case or a keyring is not the colour of the thing', () => {
  for (const [thing, want] of [['iPhone, blue case', 'black iPhone'], ['Black scarf with white stripes', 'white scarf'], ['Black umbrella, red handle', 'black umbrella'], ['Keys, red keyring', 'keys with a blue keyring'], ['Μαύρη ομπρέλα με κόκκινη λαβή', 'μαύρη ομπρέλα']]) assert.equal(F.seek(shelf([thing]), want).finds[0].fit.sure, true, thing);
  assert.equal(F.seek(shelf(['Black umbrella, red handle']), 'green umbrella').finds[0].fit.sure, false);
  for (const [thing, want] of [['Power bank, white', 'powerbank'], ['Key ring with a bear', 'keys'], ['Μια βεντάλια', 'fan'], ['Cuff links', 'μανικετόκουμπα'], ['Σταυρουδάκι χρυσό', 'gold necklace']]) assert.equal(names(shelf([thing]), want).length, 1, thing);
});
test('what was found long before it was lost is not it', () => {
  const st = shelf(['Hat', '2026-12-19'], ['Hat, wool', '2026-12-25'], ['Hat, grey', '2026-12-26']); assert.deepEqual(names(st, 'hat', '2026-12-26'), ['Hat, grey', 'Hat, wool'], 'a day out is possible'); assert.equal(names(st, 'hat').length, 3);
  assert.deepEqual(names(st, '', '2026-12-25').sort(), ['Hat, grey', 'Hat, wool'], 'a night alone brings all that turned up then or right after');
});
test('the number on the label finds the thing', () => { const st = shelf(['Scarf'], ['Hat']); for (const q of ['F2', 'f2', 'f 2', '2']) assert.equal(F.seek(st, q).find?.what, 'Hat', q); assert.equal(F.seek(st, 'F9').find ?? null, null); });
test('a coat that stayed here is found as well, and a person who asks by the name', () => {
  let st = ok(C.checkIn(C.fresh(), { hanger: 7, note: 'Black, long' }, +new Date('2026-12-26T23:00:00'))); st = ok(C.checkIn(st, { hanger: 8, note: 'Red scarf' }, +new Date('2026-12-26T23:10:00')));
  assert.deepEqual(F.seek(st, 'black coat', '2026-12-26').coats.map(x => x.coat.hanger), [7]); assert.deepEqual(F.seek(st, 'black coat', '2026-12-12').coats, []); assert.deepEqual(F.seek(st, 'scarf').coats.map(x => x.coat.hanger), [8]);
  st = ok(F.seekFor(st, { what: 'Hat', name: 'Γιώργος', phone: '6900000001' }, now)); assert.equal(F.seek(st, 'giorgos').asks.length, 1); assert.equal(F.seek(st, '0001').asks.length, 1); assert.equal(F.seek(st, 'maria').asks.length, 0);
});
test('who asks is written down with a name or a number, and hears of it when something fits', () => {
  assert.equal(F.seekFor(C.fresh(), { what: 'Scarf' }).error, 'fdNoWho'); assert.equal(F.seekFor(C.fresh(), { what: 'Scarf', phone: '123' }).error, 'badPhone'); assert.equal(F.seekFor(C.fresh(), { what: '', name: 'Test' }).error, 'fdNoWhat');
  let st = ok(F.seekFor(C.fresh(), { what: 'Black scarf', phone: '6900000001', day: '2026-12-26', lang: 'de' }, now)); assert.deepEqual(F.pairs(st), []); st = ok(F.keep(st, { what: 'Red scarf' }, now)); assert.deepEqual(F.pairs(st), [], 'another colour is not told'); st = ok(F.keep(st, { what: 'Κασκόλ μαύρο' }, now + 1));
  let [p] = F.pairs(st); assert.equal(p.finds.length, 1); assert.equal(p.told, false); st = ok(F.wrote(st, p.ask.id, now + 2)); assert.equal(F.pairs(st)[0].told, true); st = ok(F.keep(st, { what: 'Scarf, black, silk' }, now + 3)); assert.equal(F.pairs(st)[0].told, false, 'a second one is news again');
  for (const x of F.pairs(st)[0].finds) st = ok(F.part(st, p.ask.id, x.find.id, now + 4)); assert.deepEqual(F.pairs(st), []);
});
test('a thing that is given back ends the search, and the name and the number go', () => {
  let st = ok(F.seekFor(shelf(['Scarf, black']), { what: 'black scarf', name: 'Test Guest', phone: '6900000001' }, now)); const f = F.here(st)[0], a = F.open(st)[0], kept = st; st = ok(F.leave(st, f.id, 'back', a.id, now)); assert.equal(F.here(st).length, 0); assert.equal(F.open(st).length, 0); assert.ok(!/Test Guest|6900000001/.test(JSON.stringify(st)));
  assert.equal(F.leave(st, f.id, 'back').ok, false); st = ok(F.again(st, 'finds', { ...f, with: a }, now)); st = ok(F.again(st, 'asks', a, now)); assert.equal(F.open(st)[0].name, 'Test Guest'); assert.equal(F.here(st).length, 1); assert.ok(!('with' in st.finds[0]), 'nothing of the search stays on the thing'); assert.equal(ok(F.leave(kept, f.id, 'away', '', now)).asks[0].name, 'Test Guest');
});
test('what is over leaves the list after a month, a search after two', () => {
  let st = shelf(['Scarf'], ['Hat']); st = ok(F.leave(st, F.here(st)[0].id, 'back', '', now)); st = ok(F.seekFor(st, { what: 'Keys', name: 'Test' }, now)); assert.equal(F.prune(st, now + 29 * DAY), st); const month = F.prune(st, now + 31 * DAY); assert.deepEqual(F.finds(month).map(f => f.what), ['Hat']); assert.equal(F.asks(month).length, 1); assert.equal(F.asks(F.prune(st, now + 61 * DAY)).length, 0); const none = C.fresh(); assert.equal(F.prune(none), none);
  assert.equal(F.age(F.here(st)[0], now + 40 * DAY), 41);
});
test('the photo goes with the thing', () => { let st = shelf(['Scarf']); st = ok(F.mark(st, F.here(st)[0].id, true, now)); const id = F.here(st)[0].id; assert.deepEqual(gone(st, ok(F.keep(st, { id, what: 'Hat' }, now))), []); assert.deepEqual(gone(st, C.fresh()), [id]); });
test('a backup keeps the lists, and only what can be true is read from them', () => {
  const st = ok(F.seekFor(shelf(['Scarf, black']), { what: 'Hat', name: 'Test' }, now)), back = C.readBackup(JSON.stringify(st)); assert.deepEqual(F.finds(back), F.finds(st)); assert.deepEqual(F.asks(back), F.asks(st)); assert.deepEqual(C.closeNight(back, now).finds, st.finds, 'closing a night leaves them alone');
  for (const finds of ['x', [null], [{ id: 'a' }], [{ id: '<b>', what: 'x', n: 1, at: 1 }], [{ id: 'a', what: 'x', n: 0, at: 1 }], [{ id: 'a', what: {}, n: 1, at: 1 }]]) assert.deepEqual(F.finds({ finds }), []); assert.deepEqual(F.finds({}), []);
});
test('two devices keep one list, and names and numbers stay where they were typed', () => {
  let a = ok(F.seekFor(shelf(['Scarf, black']), { what: 'black scarf', name: 'Test Guest', phone: '6900000001' }, now)), b = C.fresh(); const sent = D.coats(a); assert.ok(!/Test Guest|6900000001/.test(JSON.stringify(sent))); b = D.hear(b, JSON.parse(JSON.stringify(sent))); assert.equal(F.pairs(b).length, 1); assert.equal(F.open(b)[0].far, true); assert.equal(D.hear(b, sent), b, 'the second time nothing is new');
  // The second device gives it back: the first one forgets who it was.
  const old = b; b = ok(F.leave(b, F.here(b)[0].id, 'back', F.open(b)[0].id, now + 5)); const news = D.news(old, b); assert.equal(news.length, 1); assert.deepEqual(news[0].items, []); a = D.hear(a, news[0]); assert.equal(F.here(a).length, 0); assert.equal(F.open(a).length, 0); assert.ok(!/Test Guest|6900000001/.test(JSON.stringify(a)));
  // An older change does not come back.
  assert.equal(F.here(D.hear(a, sent)).length, 0); assert.deepEqual(D.news(a, a), []);
});
test('a change on the other device leaves the name here in peace', () => { let a = ok(F.seekFor(shelf(['Hat']), { what: 'Cap', name: 'Test Guest' }, now)), b = D.hear(C.fresh(), D.coats(a)); b = ok(F.part(b, F.open(b)[0].id, F.here(b)[0].id, now + 9)); a = D.hear(a, D.coats(b)); assert.equal(F.open(a)[0].name, 'Test Guest'); assert.equal(F.open(a)[0].no.length, 1); assert.ok(!F.open(a)[0].far); });
test('two things with one number from two devices are told apart in the same way on both', () => {
  let a = ok(F.keep(C.fresh(), { what: 'Scarf' }, now)), b = ok(F.keep(C.fresh(), { what: 'Hat' }, now + 1)); const x = D.coats(a), y = D.coats(b); a = D.hear(a, y); b = D.hear(b, x); const tags = st => F.here(st).map(f => `${F.tag(st, f)} ${f.what}`).sort(); assert.deepEqual(tags(a), ['F1 Scarf', 'F1b Hat']); assert.deepEqual(tags(b), tags(a)); assert.equal(F.seek(a, 'f1b').find.what, 'Hat'); assert.equal(F.next(a), 2);
});
test('the night goes out of what somebody says, and the rest stays as it was typed', () => {
  const at = +new Date('2026-12-27T12:30:00'); for (const [s, what, day] of [['Black scarf, on Saturday', 'Black scarf', '2026-12-26'], ['Μαύρο κασκόλ, το Σάββατο', 'Μαύρο κασκόλ', '2026-12-26'], ['iPhone χθες', 'iPhone', '2026-12-26'], ['Keys on 20/12', 'Keys', '2026-12-20'], ['last Friday a hat', 'a hat', '2026-12-25'], ['Black scarf', 'Black scarf', ''], ['', '', ''], ['on Saturday', '', '2026-12-26']]) assert.deepEqual(asked(s, at), { what, day }, s);
  assert.equal(asked('hat 12/20', at, true).day, '2026-12-20'); assert.equal(asked('hat last week', at).day, '2026-12-14');
});
test('the message says that something is here and not what, in every language', () => { assert.equal(LANGS.length, 13); for (const l of LANGS) { const s = maybeText({ settings: { venue: 'Club', pickup: '11:00 - 15:00' } }, l); assert.ok(s.startsWith('Club: ') && s.includes('11:00 - 15:00') && G[l].maybe.length > 15, l); } assert.equal(new Set(LANGS.map(l => G[l].maybe)).size, 13); assert.ok(!maybeText({ settings: { venue: '', pickup: '' } }, 'en').includes('(')); });
test('the page has all its words in both languages, and the practice night has something to look for', () => {
  const keys = Object.keys(T.en).filter(k => k.startsWith('fd')); assert.ok(keys.length > 60); for (const k of keys) { assert.ok(T.el[k], k); assert.deepEqual([...T.en[k].matchAll(/\{\w\}/g)].map(String).sort(), [...T.el[k].matchAll(/\{\w\}/g)].map(String).sort(), k); }
  for (const l of ['en', 'el']) { const st = sampleNight(now, l); assert.equal(F.here(st).length, 3); assert.equal(F.open(st).length, 1); assert.deepEqual(F.pairs(st), []); assert.equal(F.seek(st, 'black scarf').finds.length, 1); }
});
