// GetMyCoat: a guest without a ticket says what the coat looks like and about when it came. All coats and names here are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../getmycoat/store.js'; import { QUICK, heard, look, noted, only, recall, tap, wish } from '../getmycoat/ask.js'; import { guest, sampleNight } from '../getmycoat/practice.js'; import { T } from '../getmycoat/i18n.js';

const at = (d, h, m = 0) => +new Date(2026, 11, d, h, m), now = at(27, 1, 30);
const COATS = [[1, at(26, 21, 5), 'Μαρία', 'Μαύρο, μακρύ', { phone: '+306900001234' }], [2, at(26, 21, 20), 'Alex', 'Black, long, red lining'], [3, at(26, 22, 10), 'Νίκος', 'Γκρι παρκά', { paid: false }], [4, at(26, 22, 35), '', 'Red scarf inside'], [5, at(26, 22, 50), 'Ελένη', 'Μαύρη δερμάτινη ζακέτα'], [6, at(26, 23), '', ''], [7, at(26, 23, 5), 'Sam', 'Beige trench', { shot: true }], [8, at(26, 23, 45), '', 'Jacket', { kind: 'Κράνος', paid: false }], [9, at(27, 0, 10), 'Rita', 'Πράσινο, μάλλινο', { pieces: 2 }], [10, at(27, 1, 20), 'Chris', 'μαύρο μπουφάν με κουκούλα'], [11, at(26, 22), 'Leo', 'White puffer', { status: 'collected', out: at(27, 1), bare: true }], [90, at(24, 23), 'Ivy', 'Κόκκινο παλτό']];
const st = { ...C.fresh(), night: { started: at(26, 20, 30) }, items: COATS.map(([hanger, time, name, note, more]) => ({ id: 'c' + hanger, hanger, in: time, out: null, name, note, phone: '', price: 3, paid: true, pieces: 1, status: 'active', ...more })) };
const finds = q => C.search(st, q, now).map(i => i.hanger), set = q => finds(q).sort((a, b) => a - b), say = (q, lang = 'en') => heard(recall(q, st, now), k => T[lang][k], lang, now);

test('a colour is found in a note of the other language, in every form and in Latin letters', () => {
  for (const q of ['black', 'μαύρο', 'μαύρη', 'ΜΑΥΡΟ', 'mavro', 'a black coat', 'έχασα το εισιτήριό μου, είναι μαύρο']) assert.deepEqual(set(q), [1, 2, 5, 10], q);
  for (const [q, l] of [['scarf', [4]], ['κόκκινο κασκόλ', [4]], ['green wool', [9]], ['λευκό', [11]], ['hooded', [10]], ['helmet', [8]], ['δερμάτινο', [5]], ['black long', [1, 2]], ['grey', [3]]]) assert.deepEqual(set(q), l, q);
  assert.equal(finds('a red coat')[0], 90, 'a coat before a scarf, when the guest says coat'); assert.equal(look('χρύσα'), null, 'Chrysa is a guest'); assert.equal(look('chris'), null);
});
test('a time is the one of this night, and is read as people say it', () => {
  const eleven = [4, 5, 6, 7]; for (const q of ['at 11', 'around 11pm', 'around eleven', '23:00', '11 μμ', 'γύρω στις 11', 'στις έντεκα', 'ήρθε κατά τις 11 το βράδυ', '22:30-23:30', 'between 10:30 and 11:30', 'από τις 10 και μισή ως τις 11 και μισή']) assert.deepEqual(set(q), eleven, q);
  for (const [q, l] of [['after midnight', [9, 10]], ['μετά τα μεσάνυχτα', [9, 10]], ['πριν τις 10', [1, 2, 11]], ['before 10', [1, 2, 11]], ['last hour', [10]], ['πριν από 10 λεπτά', [10]], ['στις 12 παρά 20', [8]], ['quarter to twelve', [8]], ['στις εντεκάμισι', [6, 7, 8]], ['from 11 to 1', [6, 7, 8, 9]], ['given back at 1', [11]]]) assert.deepEqual(set(q), l, q);
  assert.deepEqual(finds('11'), [11], 'a bare number is a hanger'); assert.deepEqual(finds('κρεμάστρα 9'), [9]); assert.deepEqual(finds('hanger 9'), [9]); assert.deepEqual(finds('1234'), [1], 'four digits are a phone');
  assert.equal(finds('γύρω στις 11')[0], 6, 'the nearest in time comes first'); assert.equal(recall('around 2', st, now).w.t.at, at(27, 2), 'a time that is almost here is not the one of yesterday');
});
test('what is said together has to be true together, and the page says when nothing is', () => {
  assert.deepEqual(finds('μαύρο, γύρω στις 11'), [5]); assert.deepEqual(finds('Maria black coat'), [1]); assert.deepEqual(finds('unpaid helmet'), [8]); assert.deepEqual(finds('black hat').length, 4); assert.equal(recall('black hat', st, now).whole, false); assert.deepEqual(finds('yellow'), []);
  const r = recall('black, around 11', st, now); assert.equal(r.whole, true); assert.deepEqual(r.blank.map(i => i.hanger), [6], 'a coat of that time with nothing noted is not ruled out'); for (const k of ['en', 'el']) assert.deepEqual(finds(only(r, st, T[k].askNoNote, now)), [6]);
});
test('"not", "or", an hour next to a colour, and Greek in Latin letters', () => {
  assert.deepEqual(set('black without a hood'), [1, 2, 5]); assert.ok(!finds('όχι μαύρο').includes(1) && finds('not black').includes(3)); assert.deepEqual(set('grey or beige'), [3, 7]); assert.deepEqual(set('γκρι ή μπεζ'), [3, 7]); assert.deepEqual(finds('μαύρο 11'), [5], 'a guest without a ticket does not know the number of the hanger');
  assert.deepEqual(finds('gyro stis 11 mavro'), [5]); assert.deepEqual(set('meta tis 12'), [9, 10]); assert.deepEqual(set('aplirota'), [3, 8]); assert.equal(say('χωρίς κουκούλα', 'el'), 'όχι κουκούλα'); assert.deepEqual(set('who left in the last hour'), [11]); assert.deepEqual(finds('a lady in grey'), [3], 'a lady is no colour');
});
test('questions about pay, photo, ticket and nights', () => {
  for (const [q, l] of [['unpaid', [3, 8]], ['who has not paid?', [3, 8]], ['ποιος δεν πλήρωσε;', [3, 8]], ['ποιοι δεν έχουν πληρώσει;', [3, 8]], ['απλήρωτα', [3, 8]], ['με φωτογραφία', [7]], ['without a ticket', [11]], ['χωρίς εισιτήριο', [11]], ['δύο κομμάτια', [9]], ['forgotten', [90]], ['ξεχασμένα', [90]]]) assert.deepEqual(set(q), l, q);
  assert.equal(finds('το πρώτο')[0], 1); assert.equal(finds('last coat')[0], 10);
});
test('a name stays a name, and a text that says nothing of a coat is not guessed at', () => {
  for (const q of ['Maria', 'Μαρία', 'Chris', 'Leo', 'hello', '6900001234', '', '7']) assert.equal(wish(q, st, now), null, q); assert.deepEqual(finds('maria'), [1]); assert.deepEqual(finds('hello'), []);
});
test('a note is written with one press for each word, and what was typed stays', () => {
  let n = ''; for (const w of ['black', 'long']) n = tap(n, w); assert.equal(n, 'Black, long'); assert.ok(noted(n, 'black')); assert.equal(tap(n, 'black'), 'Long'); assert.equal(tap('Fur collar', 'μαύρο'), 'Fur collar, μαύρο'); assert.equal(tap(tap('', 'red'), 'red'), ''); assert.equal(tap('x'.repeat(118), 'black'), 'x'.repeat(118));
  assert.ok(QUICK.every(Boolean)); for (const r of QUICK) for (const w of [r.en, r.el]) { assert.equal(look(w), r, w); const s = { ...st, items: [{ ...st.items[0], note: tap('', w) }] }; assert.equal(C.search(s, r.en, now).length, 1); assert.equal(C.search(s, r.el, now).length, 1); }
});
test('the page says how it read the words, in the language of the desk', () => {
  assert.equal(say('μαύρο γύρω στις 11'), 'black, came between 22:30 and 23:30'); assert.equal(say('black around 11', 'el'), 'μαύρο, ήρθε από 22:30 έως 23:30'); assert.equal(say('unpaid', 'el'), 'απλήρωτα'); assert.equal(say('after midnight'), 'came after 00:00'); assert.equal(say('given back around 00:30'), 'left between 00:00 and 01:00'); assert.equal(say('before 10'), 'came before 22:00');
  assert.deepEqual(Object.keys(T.en.askFlag), Object.keys(T.el.askFlag));
});
test('the guest of the practice night who lost the ticket is found by what they say', () => {
  let n = 0; for (let k = 0; k < 120; k++) { const lang = k % 2 ? 'el' : 'en', s = sampleNight(now, lang), g = guest(s, 'lost', lang); assert.ok(C.search(s, g.digits, now).some(i => i.id === g.id)); if (!g.note) continue; n++; const d = new Date(g.at), q = `${g.note}, ${lang === 'el' ? 'γύρω στις' : 'around'} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; assert.ok(C.search(s, q, now).some(i => i.id === g.id), q); }
  assert.ok(n > 10);
});
