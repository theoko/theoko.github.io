import test from 'node:test';
import assert from 'node:assert/strict';
import { dole, grossFor, net, pay, rates, severance, tax } from '../tsearch/pay.js';
import { instant } from '../tsearch/instant.js';
import { services } from '../tsearch/services.js';

const DAY = '2026-12-24', near = (a, b, text) => assert.ok(Math.abs(a - b) < .006, `${text}: ${a} is not ${b}`), ans = (q, day = DAY) => pay(q, day)?.answer;

test('the net salary is the one of the published tables of 2026', () => {
  for (const [gross, want] of [[920, 771.67], [1000, 826.93], [1200, 962.07], [1500, 1164.79], [2000, 1484.4], [2500, 1794.44], [3000, 2071.65], [5000, 3118.5]]) near(net(gross).net, want, `${gross} gross`);
  near(net(1500, { age: 24 }).net, 1299.45, 'under 25'); near(net(2000, { age: 24 }).net, 1691.54, 'under 25'); near(net(1200).insurance, 160.44, 'insurance'); near(net(1200).tax, 77.49, 'tax');
  // Above the ceiling the insurance stays the same.
  assert.equal(net(9000).insurance, net(12000).insurance); assert.ok(net(12000).net > net(9000).net);
  for (const v of [600, 1000, 1800, 4000]) for (const kids of [0, 2, 5]) near(net(grossFor(v, { kids }), { kids }).net, v, 'there and back');
});

test('the tax of a year, with children and by age', () => {
  assert.equal(tax(20000), 2283); assert.equal(tax(20000, { kids: 2 }), 1540); assert.equal(tax(8000), 0); assert.equal(tax(20000, { age: 23 }), 0); assert.equal(tax(20000, { kids: 4 }), 0);
  assert.deepEqual(rates(), [9, 20, 26, 34, 39, 44]); assert.deepEqual(rates(1), [9, 18, 24, 34, 39, 44]); assert.deepEqual(rates(3), [9, 9, 20, 34, 39, 44]); assert.deepEqual(rates(0, 28), [9, 9, 26, 34, 39, 44]); assert.deepEqual(rates(7), [0, 0, 14, 34, 39, 44]);
  for (let v = 9000, last = 0; v < 90000; v += 500) { const x = tax(v); assert.ok(x >= last, `more income, more tax at ${v}`); last = x; }
});

test('gross to net and back, in the words of the question', () => {
  for (const q of ['1500 μικτά σε καθαρά', '1.500€ μικτά πόσα καθαρά;', 'καθαρά από μικτά 1500', 'καθαρός μισθός 1500', 'πόσα καθαρά είναι 1500 μεικτά', '21000 ετήσια μικτά σε καθαρά']) assert.equal(ans(q), '1.164,79 € καθαρά', q);
  assert.equal(ans('net salary greece 1500'), '€1,164.79 net'); assert.equal(ans('1.250,50 μικτά σε καθαρά'), `${net(1250.5).net.toFixed(2).replace('.', ',')} € καθαρά`);
  for (const q of ['1000 καθαρά πόσα μικτά', '1000 καθαρά', 'καθαρά 1000', '1000 ευρώ καθαρά σε μικτά']) assert.equal(ans(q), '1.256,13 € μικτά', q);
  assert.equal(ans('κατώτατος μισθός καθαρά'), '771,67 € καθαρά'); assert.equal(ans('καθαρός μισθός 1500 με 2 παιδιά'), '1.212,69 € καθαρά'); assert.equal(ans('1500 μικτά σε καθαρά κάτω των 25'), '1.299,45 € καθαρά');
  assert.match(pay('μικτά σε καθαρά', DAY).lines.join(' '), /1\.000 € μικτά: 826,93 € καθαρά/); assert.match(pay('1500 μικτά σε καθαρά', DAY).lines.join(' '), /Εκτίμηση/); assert.match(pay('1500 μικτά σε καθαρά', '2027-05-01').lines.join(' '), /νεότερα/);
  for (const q of ['καθαρά δευτέρα', 'καθαρά δευτέρα 2027', 'καθαρά 3', 'μικτά', 'net worth of elon musk', '1500 net', 'gross domestic product greece', 'net income of greece railways', 'μισθός βουλευτή', 'κατώτατος μισθός', 'minimum wage greece', '1500 ευρώ σε δολάρια', 'καθαρά ρούχα 1500']) assert.equal(pay(q, DAY), null, q);
});

test('the tax scale and the tax on an income', () => {
  for (const q of ['φορολογική κλίμακα 2026', 'κλίμακα φορολογίας', 'φορολογικοί συντελεστές', 'φόρος εισοδήματος']) assert.equal(ans(q), '9% έως 44%', q);
  assert.equal(ans('tax rates greece'), '9% to 44%'); assert.equal(ans('φόρος για εισόδημα 20000'), '2.283 €'); assert.equal(ans('πόσο φόρο πληρώνω για 20000 με 2 παιδιά'), '1.540 €'); assert.equal(ans('tax on 20000 greece'), '€2,283');
  assert.equal(ans('tax rates'), undefined); assert.equal(ans('φόρος'), undefined);
});

test('the bonuses, and when they are due', () => {
  assert.equal(ans('δώρο χριστουγέννων'), 'Ένας μισθός'); assert.equal(ans('δώρο χριστουγέννων 1200'), '1.250 € μικτά'); assert.equal(ans('δώρο πάσχα 1200'), '625 € μικτά'); assert.equal(ans('επίδομα αδείας 1200'), '600 € μικτά'); assert.equal(ans('christmas bonus greece'), 'One salary');
  assert.match(pay('πότε μπαίνει το δώρο χριστουγέννων', '2026-12-10').lines[0], /^Πρέπει .*21 Δεκεμβρίου 2026/); assert.match(pay('δώρο χριστουγέννων', DAY).lines[0], /^Έπρεπε .*21 Δεκεμβρίου 2026/); assert.match(pay('δώρο χριστουγέννων', '2027-01-02').lines[0], /^Πρέπει .*21 Δεκεμβρίου 2027/);
  // Orthodox Easter is 2 May 2027 and 16 April 2028.
  assert.match(pay('δώρο πάσχα', DAY).lines[0], /28 Απριλίου 2027/); assert.match(pay('δώρο πάσχα', '2027-04-29').lines[0], /12 Απριλίου 2028/);
  for (const q of ['δώρα για τα χριστούγεννα', 'δώρο', 'christmas bonus', 'πότε είναι τα χριστούγεννα']) assert.equal(pay(q, DAY), null, q);
});

test('days of leave and what a dismissal costs', () => {
  assert.equal(ans('πόσες μέρες άδεια δικαιούμαι'), '20 έως 26 εργάσιμες'); assert.equal(ans('πόσες μέρες άδεια δικαιούμαι με 5 χρόνια'), '22 εργάσιμες, ή 26 σε εξαήμερο'); assert.equal(ans('πόσες μέρες άδεια δικαιούμαι με 12 χρόνια'), '25 εργάσιμες, ή 30 σε εξαήμερο'); assert.equal(ans('vacation days in greece'), '20 to 26 working days');
  assert.deepEqual([0, 1, 3, 4, 6, 8, 10, 11, 15, 16, 30].map(severance), [0, 2, 2, 3, 4, 5, 6, 7, 11, 12, 12]); assert.equal(ans('αποζημίωση απόλυσης με 8 χρόνια'), '5 μισθοί'); assert.match(pay('αποζημίωση απόλυσης με 8 χρόνια', DAY).lines[0], /3 μηνών είναι η μισή: 2,5 μισθοί/);
  for (const q of ['άδεια οδήγησης', 'άδεια', 'απόλυση', 'άδεια κυνηγιού', 'άδεια μητρότητας']) assert.equal(pay(q, DAY), null, q);
});

test('overtime, Sundays, nights, and the minimum for a day or an hour', () => {
  assert.equal(ans('ωρομίσθιο 1250'), '7,50 € μικτά'); assert.equal(ans('κατώτατο ωρομίσθιο'), '5,52 € μικτά'); assert.equal(ans('κατώτατο ημερομίσθιο'), '41,09 € μικτά'); assert.equal(ans('υπερωρίες με μισθό 1200'), '10,08 € την ώρα'); assert.equal(ans('overtime pay greece'), '€7.73 an hour');
  assert.equal(ans('πώς πληρώνεται η Κυριακή'), '75% παραπάνω'); assert.equal(ans('προσαύξηση αργίας'), '75% παραπάνω'); assert.equal(ans('νυχτερινή εργασία προσαύξηση'), '25% παραπάνω');
  for (const q of ['κυριακή', 'αργία', 'αργίες 2027', 'νυχτερινά φαρμακεία', 'νυχτερινά', 'ημερομίσθιο', 'public holidays greece', 'overtime', 'κυριακή των βαΐων']) assert.equal(pay(q, DAY), null, q);
  assert.equal(pay('κατώτατο ωρομίσθιο', '2027-04-01'), null);
});

test('the unemployment benefit by the days of insurance', () => {
  assert.equal(ans('επίδομα ανεργίας'), '565 € τον μήνα'); assert.equal(ans('επίδομα ανεργίας με 200 ένσημα'), '565 € τον μήνα για 8 μήνες'); assert.equal(ans('επίδομα ανεργίας με 100 ένσημα'), 'Δεν φτάνουν, χρειάζονται 125'); assert.equal(ans('unemployment benefit greece'), '€565 a month');
  assert.deepEqual([100, 125, 149, 150, 180, 220, 249, 250, 400].map(dole), [0, 5, 5, 6, 8, 10, 10, 12, 12]); assert.equal(pay('επίδομα ανεργίας', '2027-04-01'), null); assert.equal(pay('ανεργία στην ελλάδα', DAY), null); assert.equal(pay('unemployment benefit', DAY), null);
});

test('everyday matters with the state lead to the official page', () => {
  const host = q => { const r = services(q); return r && new URL(r.links[0][0]).hostname; };
  for (const [q, want] of [['επίδομα θέρμανσης', 'www1.aade.gr'], ['πότε μπαίνει το επίδομα θέρμανσης', 'www1.aade.gr'], ['επίδομα ενοικίου', 'opeka.gov.gr'], ['υπεύθυνη δήλωση', 'www.gov.gr'], ['εξουσιοδότηση gov.gr', 'www.gov.gr'], ['πιστοποιητικό γέννησης', 'reg.services.gov.gr'], ['κτηματολόγιο', 'www.ktimatologio.gr'], ['μεταβίβαση αυτοκινήτου', 'www.gov.gr'], ['πρόγραμμα τηλεόρασης σήμερα', 'www.ert.gr'], ['δρομολόγια πλοίων Πειραιάς Πάρος', 'www.ferryhopper.com'], ['ferries greece', 'www.ferryhopper.com'], ['συμπτώματα κορονοϊού', 'www.eody.gov.gr']]) assert.equal(host(q), want, q);
  for (const q of ['πλοία', 'κορωνοϊός', 'πρόγραμμα', 'τηλεόραση', 'θέρμανση', 'δήλωση', 'γέννηση', 'ferry', 'land registry', 'housing allowance']) assert.equal(services(q), null, q);
});

test('tSearch answers them, and says where the numbers are from', () => {
  for (const q of ['1500 μικτά σε καθαρά', 'φορολογική κλίμακα 2026', 'δώρο πάσχα', 'πόσες μέρες άδεια δικαιούμαι', 'αποζημίωση απόλυσης', 'υπερωρίες', 'επίδομα ανεργίας', 'net salary greece 1500']) { const r = instant(q, DAY); assert.equal(r?.kind, 'basic', q); assert.ok([r.source, ...r.also].every(([name, url]) => name && /^https:\/\//.test(url)), q); assert.ok(r.lines.every(Boolean), q); }
  assert.equal(instant('κατώτατος μισθός', DAY).kind, 'wage'); assert.equal(instant('πότε είναι τα χριστούγεννα', DAY).kind, 'days'); assert.equal(instant('καθαρά δευτέρα 2027', DAY).kind, 'days');
});
