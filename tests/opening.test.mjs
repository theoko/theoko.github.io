import test from 'node:test'; import assert from 'node:assert/strict';
import { closed, costco, opening } from '../tsearch/opening.js'; import { bankHours } from '../tsearch/bank-hours.js'; import { shops } from '../tsearch/shops.js'; import { instant } from '../tsearch/instant.js';
const DAY = '2026-12-24', a = (q, home = '', day = DAY) => opening(q, day, home)?.answer, all = r => [r.ask, r.answer, ...r.lines].join(' ');

test('the metro of Athens and Thessaloniki, in general, on one day and to the airport', () => {
  assert.equal(a('τι ώρα κλείνει το μετρό;'), '5:30 έως 00:20 περίπου, Παρασκευή έως 2:00, Σάββατο όλη νύχτα'); assert.equal(a('μέχρι τι ώρα έχει μετρό σήμερα'), '5:30 έως 00:20 περίπου');
  assert.equal(a('ωράριο μετρό', '', '2026-12-24'), a('what time does the metro close in Athens').replace('to about 00:20, Fridays to 2:00, Saturdays all night', 'έως 00:20 περίπου, Παρασκευή έως 2:00, Σάββατο όλη νύχτα'));
  assert.equal(a('μέχρι τι ώρα έχει μετρό το Σάββατο', '', '2027-02-02'), 'από τις 5:30, όλη νύχτα'); assert.equal(a('μετρό παρασκευή ωράριο', '', '2027-02-02'), '5:30 έως 2:00 περίπου'); assert.equal(a('τελευταίο μετρό για αεροδρόμιο'), 'Προς αεροδρόμιο έως 22:54, από εκεί έως 23:34');
  // The last trains of New Year's Eve and of Holy Saturday leave earlier, and on a public holiday the timetable is another one.
  const eve = opening('μετρό παραμονή Πρωτοχρονιάς', DAY); assert.equal(eve.answer, 'Τελειώνει νωρίτερα'); assert.match(all(eve), /23:03.*22:20/); assert.equal(a('ωράριο μετρό μεγάλο Σάββατο', '', '2027-04-20'), 'Τελειώνει νωρίτερα'); assert.match(all(opening('μετρό Πρωτοχρονιά', DAY)), /Συνήθως 5:30 έως 2:00 περίπου Πρωτοχρονιά: τα δρομολόγια είναι αραιότερα/);
  assert.doesNotMatch(all(opening('ωράριο μετρό', '2027-02-02')), /νωρίτερα/); assert.match(all(opening('ωράριο μετρό', DAY)), /Πέμπτη 31 Δεκεμβρίου: τα τελευταία/); assert.doesNotMatch(all(opening('μέχρι τι ώρα έχει μετρό το Σάββατο', DAY)), /31 Δεκεμβρίου/);
  assert.equal(a('ωράριο μετρό Θεσσαλονίκης'), '5:15 έως 23:00, Παρασκευή και Σάββατο έως 2:00, Κυριακή έως 00:30'); assert.equal(a('μετρό Θεσσαλονίκη 31 Δεκεμβρίου'), 'από τις 5:15, όλη νύχτα'); assert.equal(a('μετρό Θεσσαλονίκη ωράριο Κυριακή'), '5:15 έως 00:30');
  assert.equal(a('τι ώρα κλείνει ο ηλεκτρικός'), '5:00 έως 00:15 από τα τέρματα'); assert.match(a('τραμ ωράριο'), /Παρασκευή έως 1:40/);
});
test('post offices, KEP, public services and pharmacies of Greece', () => {
  assert.equal(a('ΕΛΤΑ ωράριο'), 'Τα περισσότερα: Δευτέρα έως Παρασκευή, 7:30 έως 14:45'); assert.equal(a('ταχυδρομείο Σάββατο'), 'Κλειστά'); assert.equal(a('ανοιχτά ΕΛΤΑ 25 Μαρτίου'), 'Κλειστά'); assert.equal(a('post office hours Greece'), 'Most: Monday to Friday, 7:30 to 14:45');
  assert.equal(a('είναι ανοιχτά τα ΚΕΠ το Σάββατο', '', '2027-02-02'), 'Μόνο τα μεγάλα, 8:00 έως 13:30'); assert.equal(a('ΚΕΠ Κυριακή', '', '2027-02-02'), 'Κλειστά'); assert.match(all(opening('ωράριο ΚΕΠ', DAY)), /7:45 έως 15:00/);
  assert.equal(a('ωράριο δημοσίων υπηρεσιών'), 'Κάθε εργάσιμη, 9:00 έως 15:00'); assert.equal(a('δημόσιες υπηρεσίες 31 Δεκεμβρίου'), 'Έως τις 13:00');
  assert.equal(a('φαρμακεία Δευτέρα ωράριο', '', '2027-02-02'), '8:00 έως 14:30'); assert.equal(a('φαρμακεία Πέμπτη ωράριο', '', '2027-02-02'), '8:00 έως 14:00 και απόγευμα'); assert.equal(a('φαρμακεία Πρωτοχρονιά'), 'Μόνο όσα εφημερεύουν'); assert.ok(opening('ωράριο φαρμακείων', DAY).also.some(x => /fsa-efimeries/.test(x[1])));
});
test('banks and post offices of the United States: a holiday on a Saturday does not move to the Friday', () => {
  assert.deepEqual(closed(2027).map(h => h.date), ['2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31', '2027-06-19', '2027-07-05', '2027-09-06', '2027-10-11', '2027-11-11', '2027-11-25', '2027-12-25']);
  assert.equal(closed(2028)[0].date, '2028-01-01'); assert.equal(closed(2028).length, 11); assert.equal(closed(2026).length, 11); assert.equal(closed(2026).find(h => /Independence/.test(h.en)).date, '2026-07-04');
  assert.equal(a('are banks open on June 18 2027', 'US'), 'Open'); assert.equal(a('are banks open on June 19 2027', 'US'), 'Closed'); assert.equal(a('is the post office open on July 5', 'US'), 'Closed'); assert.equal(a('is there mail today', 'US'), 'Open, and mail is delivered'); assert.equal(a('is the bank open on December 26', 'US'), 'Each branch decides');
  assert.equal(a('are banks open tomorrow in the US'), 'Closed'); assert.equal(opening('usps holidays 2027', DAY).lines.length, 12); assert.equal(a('usps holidays', 'GR'), '11 days');
});
test('parcels and shops only for the days that were published', () => {
  assert.equal(a('does UPS deliver on New Year’s Eve'), 'Only air parcels'); assert.equal(a('does fedex deliver on new years day'), 'No'); assert.equal(a('does ups deliver on July 5'), undefined); assert.equal(a('ups holidays 2027'), 'Closed on eight holidays');
  assert.equal(a('is Costco open on New Year’s Day'), 'Closed'); assert.equal(a('is walmart open on new year’s day'), 'Open, 6 am to 11 pm'); assert.equal(a('is target open on new years day'), 'Open, hours vary by store'); assert.match(a('stores open on new year’s day', 'US'), /not Costco, Sam’s Club, Aldi or Trader Joe’s/); assert.match(a('shops open on new year’s day UK'), /not Lidl, Aldi, M&S or Home Bargains/); assert.equal(opening('is aldi open on new years day uk', DAY).ask, 'Aldi on New Year’s Day 2027 in the United Kingdom');
  // Costco keeps the same seven days every year. Nothing is said about the others after New Year's Day of 2027.
  assert.deepEqual(costco(2027), ['2027-01-01', '2027-03-28', '2027-05-31', '2027-07-04', '2027-09-06', '2027-11-25', '2027-12-25']); assert.equal(a('is costco open on easter', '', '2027-03-01'), 'Closed'); assert.equal(a('is costco open tomorrow', '', '2027-03-01'), 'Open'); assert.equal(a('is walmart open on new year’s day', '', '2027-03-01'), undefined); assert.equal(a('is walmart open today'), undefined);
});
test('a visitor in Greece need not name the country, and other questions are left alone', () => {
  assert.equal(bankHours('are banks open today', DAY, 'GR').answer, '8:00 to 14:00'); assert.equal(bankHours('are banks open today', DAY, ''), null); assert.equal(shops('are shops open today', DAY, 'GR').answer, '9:00 to 18:00'); assert.equal(bankHours('are banks open today usa', DAY, 'GR'), null); assert.equal(a('are banks open today in the usa', 'GR'), 'Open');
  for (const q of ['μετρό', 'μετρό Αθήνας', 'χάρτης μετρό', 'εισιτήριο μετρό', 'απεργία μετρό αύριο', 'ΕΛΤΑ', 'τηλέφωνο ΕΛΤΑ', 'φαρμακείο', 'δημόσιο', 'ωράριο μετρό Παρίσι', 'ωράριο ΕΛΤΑ Θεσσαλονίκη', 'paris metro hours', 'ups tracking', 'banks near me', 'target price today', 'mail', 'is target a good stock today', 'walmart hours', 'how banks work', 'daily mail today', 'are banks safe', 'boots', 'post office near me'])
    for (const home of ['', 'US', 'GB', 'GR']) assert.equal(opening(q, DAY, home), null, `${q} ${home}`);
  assert.equal(instant('ωράριο μετρό', DAY).kind, 'basic'); assert.equal(instant('εφημερεύοντα φαρμακεία', DAY).kind, 'service');
});
test('"what is open on New Year’s Day" in the United States, with what is closed first', () => {
  const v = opening("what is open on new year's day", '2026-12-26', 'US'); assert.match(v.answer, /^Most big ones open/); assert.match(v.lines[0], /^Banks, post offices and the stock market are closed\.$/); assert.ok(!/Banks/.test(opening('stores open new years day', '2026-12-26', 'US').lines[0]));
  assert.equal(opening('usps new years day', '2026-12-26', 'US').answer, 'Closed'); assert.match(opening('banks new years eve', '2026-12-26', 'US').answer, /^Open/); assert.equal(opening('what is open tomorrow', '2026-12-26', 'US'), null); assert.equal(opening("what is open on new year's day", '2026-12-26', 'GR'), null);
});
