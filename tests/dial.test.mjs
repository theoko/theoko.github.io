import { test } from 'node:test'; import assert from 'node:assert/strict';
import { CODES, TOWNS, dialled } from '../tsearch/dial.js'; import { CLUBS, nameOf } from '../tsearch/clubs.js'; import { bankHours } from '../tsearch/bank-hours.js'; import { instant } from '../tsearch/instant.js';
const each = l => { for (const [q, answer, more] of l) { const v = dialled(q); assert.ok(v, q); assert.equal(v.answer, answer, q); if (more) assert.match(`${v.ask} ${v.lines.join(' ')}`, more, q); assert.match(v.source[1], /^https:\/\//, q); } };

test('every member of the United Nations has a code, and no code begins another one', () => {
  const lands = new Set([...CODES.values()].flat()); for (const c of CLUBS.un.all || CLUBS.world.all) assert.ok(lands.has(c), c); for (const c of lands) { assert.match(c, /^[A-Z]{2}$/); assert.notEqual(nameOf(c), c, c + ' has a name'); }
  const all = [...CODES.keys()]; for (const a of all) for (const b of all) if (a !== b && a !== '1') assert.ok(!b.startsWith(a), `${a} and ${b}`);
  assert.equal(new Set(TOWNS.map(t => t.code)).size, TOWNS.length); for (const t of TOWNS) { assert.match(t.code, /^2\d{1,3}0$/); assert.match(t.el, /^[Α-ΩΆ-Ώ]/); assert.match(t.en, /^[A-Z]/); }
});
test('from a code to a country and back', () => {
  each([['+30', 'Greece'], ['0030', 'Greece'], ['+1', 'United States and Canada'], ['+1 876', 'Jamaica'], ['+7', 'Russia and Kazakhstan'], ['+44', 'United Kingdom', /Jersey/], ['which country is +357', 'Cyprus'], ['country code 49', 'Germany'], ['τι χώρα είναι το +357', 'Κύπρος'], ['από πού είναι το 0044', 'Ηνωμένο Βασίλειο'], ['+39 χώρα', 'Ιταλία και Βατικανό']]);
  each([['country code of Greece', '+30', /GR/], ['uk country code', '+44', /leave that 0 out.*\.uk/], ['calling code for the US', '+1'], ['κωδικός Ελλάδας', '+30'], ['διεθνής κωδικός Γερμανίας', '+49', /αυτό το 0 δεν το πατάς/], ['italy country code', '+39', /stays/], ['τηλεφωνικός κωδικός Κύπρου', '+357'], ['country code gibraltar', '+350']]);
  each([['how to call Greece from the US', '011 30', /all ten digits/], ['how do I call Germany from Greece', '00 49'], ['πώς παίρνω τηλέφωνο στη Γερμανία', '00 49'], ['πώς καλώ Ελλάδα από Αγγλία', '00 30'], ['how do i call thessaloniki from germany', '00 30 2310']]);
});
test('Greek area codes', () => {
  each([['2310', 'Θεσσαλονίκη'], ['κωδικός 2810', 'Ηράκλειο'], ['από πού είναι το 22860', 'Σαντορίνη'], ['210 τι περιοχή είναι', 'Αθήνα', /211 ως 216/], ['κωδικός Θεσσαλονίκης', '2310'], ['τηλεφωνικός κωδικός Πάτρας', '2610'], ['κωδικός Ιωαννίνων', '26510'], ['κωδικός Αγίου Νικολάου', '28410'], ['κωδικός Χανίων', '28210'], ['area code for Heraklion', '2810'], ['area code athens greece', '210'], ['κωδικός Σίφνου', '22840'], ['κωδικός Ύδρας', '22980']]);
});
test('a whole number names its area, never a person', () => {
  each([['2310 555 000', 'Θεσσαλονίκη', /δεν μπορεί να το ξέρει/], ['210-5550000', 'Αθήνα'], ['+30 2310 555000', 'Thessaloniki', /cannot tell/], ['6900000000', 'Κινητό τηλέφωνο'], ['+44 20 7946 0958', 'United Kingdom', /cannot tell/], ['00 357 22 000000', 'Cyprus'], ['8015550000', 'Αστική χρέωση από σταθερό'], ['χρέωση 801', 'Αστική χρέωση από σταθερό'], ['είναι δωρεάν το 800', 'Χωρίς χρέωση']]);
  for (const q of ['2310 555 000', '+44 20 7946 0958', '6900000000']) { const v = dialled(q); assert.equal(v.number, true); assert.doesNotMatch([v.ask, v.answer, ...v.lines].join(' '), /555|7946|0{4}/, 'the number itself is not repeated'); }
});
test('endings of web addresses', () => {
  each([['.gr', 'Greece', /\.ελ/], ['.io', 'British Indian Ocean Territory'], ['what country is .tv', 'Tuvalu'], ['τι χώρα είναι το .de', 'Γερμανία'], ['.uk domain', 'United Kingdom'], ['domain of Germany', '.de'], ['domain Ελλάδας', '.gr'], ['κατάληξη .com', 'Εμπορικό'], ['.eu', 'European Union'], ['uk domain extension', '.uk']]);
  for (const q of ['.py', '.js', '.md', '.net', '.gb', '.zz', '.exe']) assert.equal(dialled(q), null, q);
});
test('the hours of the banks of Greece', () => {
  const at = (q, day = '2026-12-24') => bankHours(q, day)?.answer; assert.equal(at('τι ώρα κλείνουν οι τράπεζες'), '8:00 έως 14:00, Δευτέρα με Παρασκευή'); assert.equal(at('ωράριο τραπεζών'), '8:00 έως 14:00, Δευτέρα με Παρασκευή'); assert.equal(at('είναι ανοιχτές οι τράπεζες σήμερα'), '8:00 έως 14:00');
  assert.equal(at('είναι ανοιχτές οι τράπεζες αύριο'), 'Κλειστές'); assert.match(bankHours('είναι ανοιχτές οι τράπεζες αύριο', '2026-12-24').lines[0], /Χριστούγεννα/); assert.equal(at('είναι ανοιχτές οι τράπεζες σήμερα', '2026-12-27'), 'Κλειστές'); assert.equal(at('are banks open today in Greece', '2026-12-28'), '8:00 to 14:00');
  for (const q of ['what time do banks close', 'τράπεζες', 'Τράπεζα Πειραιώς ωράριο', 'open a bank account in Greece', 'ανοιχτή τραπεζική']) assert.equal(at(q), undefined, q);
});
test('other searches are left alone', () => {
  for (const q of ['210', '2010', '2020', '2500', '2147483647', '007', '+5', '+999', '210 area code', 'area code 212', 'area code 210', 'code of conduct', 'κωδικός', 'κωδικός wifi', 'ταχυδρομικός κωδικός Θεσσαλονίκης', 'postal code athens', 'source code', 'call me maybe', 'call greece', 'how to call an ambulance', 'phone greece', 'domain', 'domain driven design', 'public domain', '1,234,567,890', '12/24/2026', '2026-12-24', '3.14159265358']) assert.equal(dialled(q), null, q);
  assert.equal(instant('2310', '2026-12-24').answer, 'Θεσσαλονίκη'); assert.equal(instant('+30 days', '2026-12-24')?.label === 'TELEPHONE', false);
});
