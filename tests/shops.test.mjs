import test from 'node:test'; import assert from 'node:assert/strict';
import { quiet, sales, shops, sundays, trade } from '../tsearch/shops.js'; import { bankHours } from '../tsearch/bank-hours.js'; import { dayoff } from '../tsearch/dayoff.js'; import { instant } from '../tsearch/instant.js'; import { services } from '../tsearch/services.js';
const EVE = '2026-12-24', a = (q, day = EVE) => trade(q, day)?.answer, all = r => [r.answer, ...r.lines].join(' ');

test('the Sundays with open shops: the ones that were published for 2026, and none that is a public holiday', () => {
  assert.deepEqual(sundays(2026).map(r => r[0]), ['2026-01-18', '2026-01-25', '2026-04-05', '2026-07-19', '2026-11-29', '2026-12-13', '2026-12-20', '2026-12-27']);
  // 26 December 2027 is the last Sunday of the year and a public holiday. In 2028 the last Sunday before Christmas is Christmas Eve.
  assert.deepEqual(sundays(2027).map(r => r[0]), ['2027-01-17', '2027-01-24', '2027-04-25', '2027-07-18', '2027-11-28', '2027-12-12', '2027-12-19']); assert.deepEqual(sundays(2028).slice(-3).map(r => r[0]), ['2028-12-17', '2028-12-24', '2028-12-31']);
  const next = shops('ποιες Κυριακές είναι ανοιχτά τα μαγαζιά;', EVE); assert.equal(next.answer, 'Κυριακή 27 Δεκεμβρίου'); assert.match(next.lines[1], /17 Ιανουαρίου 2027/); assert.equal(shops('ποιες Κυριακές ανοίγουν τα καταστήματα το 2027', EVE).lines.length, 8); assert.equal(a('which Sundays are shops open in Greece'), 'Sunday 27 December');
});
test('one day: closed, open, or open for those who want to', () => {
  assert.equal(a('τι ώρα κλείνουν τα μαγαζιά σήμερα;'), '9:00 έως 18:00'); assert.match(all(shops('τι ώρα κλείνουν τα μαγαζιά σήμερα', EVE)), /προτείνει ο Εμπορικός Σύλλογος Αθηνών/); assert.equal(a('είναι ανοιχτά τα μαγαζιά αύριο'), 'Κλειστά'); assert.equal(a('ανοιχτά μαγαζιά σήμερα Πάτρα'), '9:00 έως 18:00');
  // The proposal of the traders is not about supermarkets.
  const eve = shops('τι ώρα κλείνουν τα σούπερ μάρκετ σήμερα', EVE); assert.equal(eve.answer, 'Ανοιχτά, έως τις 21:00 το αργότερο'); assert.match(eve.lines[0], /κλείνουν νωρίτερα/); assert.equal(a('σούπερ μάρκετ ανοιχτά στις 2 Ιανουαρίου'), 'Ανοιχτά, έως τις 20:00 το αργότερο'); assert.match(a('είναι ανοιχτά τα μαγαζιά στις 2 Ιανουαρίου'), /κατά πρόταση/);
  const second = shops('are supermarkets open in Greece on December 26', EVE); assert.equal(second.answer, 'Closed'); assert.match(all(second), /On Sunday 27 December the shops that want to may open, and all of them on Monday 28 December/);
  assert.match(a('ανοιχτά μαγαζιά την Κυριακή'), /^Μπορούν να ανοίξουν/); assert.match(a('ανοιχτά μαγαζιά την Κυριακή των Βαΐων'), /^Μπορούν/); assert.equal(a('ανοιχτά μαγαζιά στις 14 Μαρτίου'), 'Κλειστά'); assert.equal(a('είναι ανοιχτά τα μαγαζιά Καθαρά Δευτέρα'), 'Κάθε κατάστημα αποφασίζει');
  // In summer some areas may open on Sundays, but not on the second one of August.
  assert.equal(a('ανοιχτά μαγαζιά στις 9 Μαΐου'), 'Κλειστά στην περισσότερη Ελλάδα'); assert.equal(a('ανοιχτά μαγαζιά στις 8 Αυγούστου'), 'Κλειστά');
});
test('the festive hours are given only in their season', () => {
  assert.equal(a('εορταστικό ωράριο'), 'Σήμερα 9:00 έως 18:00'); assert.equal(shops('εορταστικό ωράριο καταστημάτων 2026', '2026-12-30').lines.length, 5); assert.equal(a('εορταστικό ωράριο', '2027-03-01'), undefined); assert.equal(a('τι ώρα κλείνουν τα μαγαζιά σήμερα', '2027-02-10'), 'Ανοιχτά, έως τις 21:00 το αργότερο');
});
test('the sales and the hours of quiet', () => {
  const s = sales('πότε αρχίζουν οι εκπτώσεις', EVE); assert.equal(s.answer, 'Δευτέρα 11 Ιανουαρίου 2027'); assert.match(all(s), /17 Ιανουαρίου και Κυριακή 24 Ιανουαρίου/); assert.equal(a('θερινές εκπτώσεις 2026'), 'Δευτέρα 13 Ιουλίου 2026'); assert.match(a('μέχρι πότε είναι οι εκπτώσεις', '2027-02-01'), /^Τώρα, έως Κυριακή 28 Φεβρουαρίου/); assert.equal(a('when do winter sales start in Greece'), 'Monday 11 January 2027');
  assert.equal(quiet('ώρες κοινής ησυχίας', EVE).answer, '15:30 έως 17:30 και 22:00 έως 7:30'); assert.equal(a('ώρες κοινής ησυχίας', '2027-04-01'), '15:00 έως 17:30 και 23:00 έως 7:00'); assert.equal(a('κοινή ησυχία καλοκαίρι'), '15:00 έως 17:30 και 23:00 έως 7:00');
});
test('banks and holidays for one day, and what is not a question about shops', () => {
  assert.equal(bankHours('τράπεζες 24 Δεκεμβρίου', EVE).answer, '8:00 έως 14:00'); assert.equal(bankHours('τράπεζες Πρωτοχρονιά', EVE).answer, 'Κλειστές'); assert.equal(dayoff('αργία 26 Δεκεμβρίου', EVE).date, '2026-12-26'); assert.equal(instant('ανοιχτά μαγαζιά σήμερα', EVE).kind, 'basic');
  for (const q of ['how to open a shop in Greece', 'are shops open on Sunday', 'ανοίγω μαγαζί', 'μαγαζιά με ρούχα', 'ανοιχτά μαγαζιά Λονδίνο', 'κλειστά μαγαζιά λόγω απεργίας', 'εκπτώσεις', 'black friday sales', 'ησυχία', 'ωράριο εργασίας', 'shops in Athens']) assert.equal(a(q), undefined, q); assert.equal(bankHours('τράπεζα αίματος', EVE), null);
});
test('the official site for what changes every month', () => {
  const at = q => new URL(services(q)?.links[0][0] || 'https://none/').hostname; for (const [q, host] of [['τέλη κυκλοφορίας 2027', 'www1.aade.gr'], ['πότε λήγουν τα τέλη κυκλοφορίας', 'www1.aade.gr'], ['πότε πληρώνεται ο ΕΝΦΙΑ', 'myaade.gov.gr'], ['enfia 2027', 'myaade.gov.gr'], ['road tax Greece', 'www1.aade.gr'], ['πότε μπαίνουν οι συντάξεις Ιανουαρίου', 'www.e-efka.gov.gr'], ['πότε μπαίνει το επίδομα παιδιού', 'opeka.gov.gr'], ['πόσο κάνει το εισιτήριο του μετρό', 'www.oasa.gr'], ['ραντεβού για ταυτότητα', 'www.gov.gr'], ['διακοπή ρεύματος', 'my.deddie.gr'], ['δρομολόγια τρένων Αθήνα Θεσσαλονίκη', 'www.hellenictrain.gr']]) assert.equal(at(q), host, q);
  for (const q of ['road tax', 'A21', 'συντάξεις', 'ταυτότητα', 'μετρό', 'power outage', 'εισιτήρια για συναυλία', 'train']) assert.equal(services(q), null, q);
});
