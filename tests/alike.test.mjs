// Names as they sound, for the searches of GetMyCoat, Places and Argus. The guests are made up.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { fits, has, sound } from '../assets/lib/alike.js'; import { search, fresh } from '../getmycoat/store.js';
test('one name in two alphabets and in several spellings has one sound', () => {
  for (const l of [['Γιώργος', 'Giorgos', 'Yiorgos', 'γιωργος'], ['Γιάννης', 'Giannis', 'Yannis', 'Yiannis'], ['Χρήστος', 'Christos', 'Hristos', 'Xristos'], ['Αλέξανδρος', 'Alexandros', 'Aleksandros'], ['Ευαγγελία', 'Evangelia', 'Evaggelia'], ['Άγγελος', 'Angelos', 'Aggelos'], ['Κωνσταντίνος', 'Konstantinos', 'Constantinos'], ['Σοφία', 'Sofia', 'Sophia'], ['Ευτυχία', 'Eftychia', 'Eftichia'], ['Αικατερίνη', 'Aikaterini', 'Ekaterini'], ['Θάνος', 'Thanos'], ['Ευγενία', 'Eugenia', 'Evgenia'], ['Μπάμπης', 'Babis', 'Mpampis'], ['Βασίλης', 'Vasilis', 'Vassilis'], ['Λουκάς', 'Loukas']]) assert.equal(new Set(l.map(sound)).size, 1, l.map(x => `${x} ${sound(x)}`).join(', '));
  assert.equal(new Set(['Νίκος', 'Νίκη', 'Γιώργος', 'Γιάννης', 'Μαρία', 'Μάριος', 'Άννα', 'Ιωάννα'].map(sound)).size, 8);
});
test('the beginning of a word is enough, and all words have to fit', () => {
  assert.ok(fits('Γιώργος Παράδειγμα', 'gio')); assert.ok(fits('Giorgos P.', 'Γιώ')); assert.ok(fits('Maria Sample', 'Σαμπλ')); assert.ok(fits('Maria Sample', 'sam mar')); assert.ok(fits('Giannis', 'ann')); assert.ok(!fits('Giannis', 'Αννα')); assert.ok(!fits('Maria Sample', 'Μαρία Νίκου')); assert.ok(!fits('Maria', 'Νίκος')); assert.ok(!fits('Maria', ' ')); assert.ok(!fits('', 'Maria'));
});
test('all the typed words, in any order and with or without accents', () => {
  assert.ok(has('Πυρκαγιά στην Αττική', 'αττικη πυρκαγια')); assert.ok(has('Café in Montréal', 'montreal cafe')); assert.ok(!has('Πυρκαγιά στην Αττική', 'αττικη πλημμυρα')); assert.ok(has('anything', ''));
});
test('the desk finds the guest', () => {
  const coat = (id, hanger, name, note = '') => ({ id, hanger, name, note, phone: '306900000000', status: 'active', in: hanger }), st = { ...fresh(), items: [coat('a', 1, 'Giorgos'), coat('b', 2, 'Γιάννης', 'Μαύρο, μακρύ'), coat('c', 12, 'Anna')] }, ids = q => search(st, q).map(i => i.id);
  assert.deepEqual(ids('Γιώργος'), ['a']); assert.deepEqual(ids('yannis'), ['b']); assert.deepEqual(ids('μαυρο'), ['b']); assert.deepEqual(ids('Άννα'), ['c']); assert.deepEqual(ids('12'), ['c']); assert.deepEqual(ids('zz'), []); assert.deepEqual(ids('0000').length, 3);
});
