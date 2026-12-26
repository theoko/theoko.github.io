import test from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, READ, RING, acropolis, carByEngine, carByGrams, citizen, coinTax, firstHome, freeDays, giftTax, heirTax, museum, payDay, rentTax, ring, taxi, transferTax } from '../tsearch/citizen.js';
import { instant } from '../tsearch/instant.js';
import { holidays, weekday } from '../tsearch/lands.js';
import { services } from '../tsearch/services.js';

const DAY = '2026-12-25', near = (a, b, text) => assert.ok(Math.abs(a - b) < .006, `${text}: ${a} is not ${b}`), ans = (q, day = DAY) => citizen(q, day)?.answer;

test('the taxes are the ones of the published examples', () => {
  for (const [rent, tax] of [[7200, 1026], [11000, 1567.5], [20000, 3550], [30000, 6375], [40000, 9900]]) near(rentTax(rent), tax, `rents of ${rent}`);
  near(heirTax(150000), 0, 'a child, 150,000'); near(heirTax(200000), 500, 'a child'); near(heirTax(200000, 'B'), 13500, 'a brother or sister'); near(heirTax(72000, 'C'), 13200, 'a friend');
  near(giftTax(800000), 0, 'money for a child'); near(giftTax(900000), 10000, 'above the limit'); near(giftTax(10000, 'B'), 2000, 'for a brother or sister'); near(giftTax(10000, 'C'), 4000, 'for a friend');
  near(transferTax(100000), 3090, 'no first home'); assert.equal(firstHome(), 200000); assert.equal(firstHome({ married: true, kids: 3 }), 330000); near(transferTax(150000, {}), 0, 'a first home'); near(transferTax(320000, { married: true, kids: 2 }), 618, 'a first home of a family');
  near(coinTax(500), 0, 'crypto up to 500'); near(coinTax(501), 50.1, 'crypto above 500');
  assert.equal(carByGrams(100), 2000); assert.equal(carByGrams(150), 3005); assert.equal(carByGrams(190), 5165); assert.equal(carByEngine(1200), 2000); assert.ok(carByEngine(1600) > carByEngine(1400));
  near(taxi(10), 10.8, 'ten kilometres'); near(taxi(10, true), 14.3, 'at night'); near(taxi(1), 4, 'the least there is to pay');
  for (const f of [rentTax, heirTax, v => heirTax(v, 'B'), v => heirTax(v, 'C'), giftTax, transferTax]) for (let v = 0, last = 0; v < 1e6; v += 7919) { assert.ok(f(v) >= last && f(v) <= v); last = f(v); }
});

test('the traffic ring counts on working days of its season only', () => {
  assert.equal(ring('2026-10-11').why, 'season'); assert.equal(ring('2026-10-12').on, true); assert.equal(ring('2027-07-23').on, true); assert.equal(ring('2027-07-24').why, 'season');
  assert.equal(ring('2026-12-25').why, 'holiday'); assert.equal(ring('2026-12-26').why, 'weekend'); assert.equal(ring('2027-03-25').why, 'holiday'); assert.equal(ring('2027-01-08').till, '15:00'); assert.equal(ring('2027-01-07').till, '20:00'); assert.equal(ring('2027-01-07').odd, true); assert.equal(ring('2027-01-04').odd, false);
  for (let d = RING.from; d <= RING.to; d = new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10)) if (ring(d).on) assert.ok(weekday(d) > 0 && weekday(d) < 6 && !holidays('GR', +d.slice(0, 4)).some(r => r.date === d), d);
  assert.equal(ans('ισχύει ο δακτύλιος σήμερα'), 'Όχι σήμερα'); assert.equal(ans('δακτύλιος Δευτέρα'), 'Ναι Δευτέρα 28 Δεκεμβρίου, 7:00 έως 20:00'); assert.equal(ans('is the athens daktylios on today', '2027-08-10'), 'Not today');
});

test('opening hours and days without a ticket', () => {
  for (const d of ['2026-12-25', '2027-01-01', '2027-03-25', '2027-05-01', '2027-05-02']) assert.equal(acropolis(d).closed, true, d);
  assert.equal(acropolis('2027-08-31').to, '20:00'); assert.equal(acropolis('2027-09-01').to, '19:30'); assert.equal(acropolis('2027-11-01').to, '17:00');
  assert.equal(museum('2026-12-24').to, '15:00'); assert.equal(museum('2026-12-28').to, '17:00'); assert.equal(museum('2027-01-08').to, '22:00'); assert.equal(museum('2027-05-02').closed, true);
  const l = freeDays('2026-12-25', 30); assert.equal(l[0], '2027-01-03'); for (const d of ['2027-01-17', '2027-03-06', '2027-04-18', '2027-05-18', '2027-10-28']) assert.ok(l.includes(d), d); assert.deepEqual(l, [...l].sort()); assert.ok(l.filter(d => /-(?:01|02|03|11|12)-/.test(d) && !d.endsWith('03-06')).every(d => weekday(d) === 0));
});

test('OPEKA pays on the last working day', () => {
  assert.equal(payDay(2027, 1), '2027-01-29'); assert.equal(payDay(2027, 4), '2027-04-29', 'the 30th is Good Friday'); assert.equal(payDay(2027, 3), '2027-03-31'); assert.equal(payDay(2027, 10), '2027-10-29');
  for (let m = 1; m <= 12; m++) { const d = payDay(2027, m); assert.ok(weekday(d) > 0 && weekday(d) < 6 && !holidays('GR', 2027).some(r => r.date === d), d); }
});

test('questions as people put them, in both languages', () => {
  for (const [q, want] of [['φόρος ενοικίων 600 ευρώ τον μήνα', '1.026 € τον χρόνο'], ['φόρος κληρονομιάς 200000 αδελφός', '13.500 €'], ['δωρεά χρημάτων 50000 σε παιδί', 'Χωρίς φόρο'], ['ταξί 10 χιλιόμετρα', 'Περίπου 10,80 €'], ['πόσα χρόνια ισχύει το διαβατήριο', '10 χρόνια'], ['εισιτήριο αεροδρόμιο μετρό', '9 €'], ['πρόστιμο για παρκάρισμα σε πεζοδρόμιο', '150 € και 20 ημέρες χωρίς δίπλωμα'], ['σε πόσες μέρες πληρώνω κλήση με έκπτωση', 'Δεν υπάρχει πια'], ['tax on dividends in greece', '5%'], ['φόρος υπεραξίας ακινήτων 2027', 'Κανένας έως 31 Δεκεμβρίου 2027'], ['ΕΝΦΙΑ οικισμοί 2000 κατοίκων', 'Κύρια κατοικία σε οικισμό έως 2.000 κατοίκους'], ['ΦΠΑ νεόδμητα', 'Σε αναστολή έως 31 Δεκεμβρίου 2027'], ['capital gains tax on selling a house in greece', 'None until 31 December 2027'], ['taxi from athens airport to city center', '€50, at night €65']]) assert.equal(ans(q), want, q);
  // An answer in Greek has no English line, and the other way round.
  for (const q of ['φορολογία ενοικίων', 'δακτύλιος αθήνα', 'πρόστιμο παράνομο παρκάρισμα', 'άδεια πατρότητας']) { const v = citizen(q, DAY); assert.equal(v.el, true); for (const l of [v.ask, v.answer, ...v.lines]) assert.ok(!/\b(?:the|and|with|of)\b/.test(l), l); }
  for (const q of ['greece rental income tax', 'fine for illegal parking in greece', 'greek passport cost']) { const v = citizen(q, DAY); assert.equal(v.el, false); for (const l of [v.ask, v.answer]) assert.ok(!/[α-ω]/i.test(l), l); }
});

test('every answer names where it is written, and other questions stay with others', () => {
  for (const q of ['φορολογία ενοικίων', 'φόρος κρυπτονομίσματα 2027', 'κόστος ταυτότητας', 'πρόστιμο παράνομο παρκάρισμα', 'όρια συνταξιοδότησης', 'πόντοι διπλώματος']) { const v = citizen(q, DAY); assert.match(v.source[1], /^https:\/\//); for (const [name, url] of v.also) { assert.ok(name); assert.match(url, /^https:\/\//); } }
  for (const q of ['δωρεά αίματος', 'δωρεά οργάνων', 'ταξί', 'παρκάρισμα', 'έκπτωση 50%', 'διαβατήριο', 'taxi driver', 'inheritance tax', 'passport cost', 'taxi 10 km', 'φόρος', 'ακρόπολη', 'πρόστιμο παρκάρισμα σε θέση αναπήρων', 'εισιτήριο κινηματογράφου', 'φόρος ενοικίων 2019']) assert.equal(citizen(q, DAY), null, q);
  assert.equal(citizen('φορολογία ενοικίων', '2028-01-02'), null); assert.ok(FACTS.length > 25); assert.equal(READ, DAY);
});

test('they come before the cards that would misread them', () => {
  assert.equal(instant('πόσο κοστίζει το διαβατήριο', DAY).kind, 'basic'); assert.equal(instant('πρόστιμο παρκάρισμα σε θέση αναπήρων', DAY).ask, 'Στάθμευση σε θέση ΑμεΑ');
  // "Μπαίνουν" with a year at the end is not a place that enters the new year.
  assert.equal(instant('πότε μπαίνουν οι συντάξεις Φεβρουαρίου 2027', DAY).kind, 'service'); assert.equal(instant('τι ώρα μπαίνει η Αυστραλία στο 2027', DAY).kind, 'turn'); assert.equal(instant('πότε μπαίνει το 2027 στην Ιαπωνία', DAY).kind, 'turn');
  assert.ok(services('μέχρι πότε πληρώνουμε τέλη κυκλοφορίας')); assert.equal(instant('πόσα ένσημα για επίδομα ανεργίας', DAY).answer, '125 στους 14 μήνες πριν'); assert.equal(instant('επίδομα ανεργίας 2027', DAY).answer, '565 € τον μήνα');
});
test('number plates, the New Year lottery and the rent that is given back', () => {
  const D = '2026-12-26'; for (const q of ['ψηφιακή ακινησία', 'κατάθεση πινακίδων', 'κατάθεση πινακίδων online', 'μέχρι πότε μπορώ να καταθέσω πινακίδες']) assert.match(instant(q, D)?.answer ?? '', /^Στο myCAR, έως τις 31 Δεκεμβρίου/, q);
  assert.match(instant('πρωτοχρονιάτικο λαχείο', D)?.answer ?? '', /31 Δεκεμβρίου 2026, 16:00/); assert.ok(!/31 Δεκεμβρίου 2026/.test(instant('πρωτοχρονιάτικο λαχείο', '2027-01-02')?.answer ?? ''), 'not after the draw'); assert.match(instant('επιστροφή ενοικίου', D)?.answer ?? '', /^Έως 800 €/);
});
