import test from 'node:test'; import assert from 'node:assert/strict';
import { state } from '../tsearch/bell-card.js'; import { lasting } from '../tsearch/handy-card.js'; import { instant } from '../tsearch/instant.js'; import { closures } from '../tsearch/bell.js';
import { commas, dayName, oneDot, tongue } from '../tsearch/tongue.js'; import { convert } from '../tsearch/units.js';
const T = '2026-12-24';
/** Words with Latin letters in an answer, but for names and signs that Greek writes the same way. */
const latin = text => (text.normalize('NFKD').match(/[A-Za-z]{2,}/g) || []).filter(w => !/^(?:ISO|cm|EUR|[IVXLCDM]+|Black|Friday|Cyber|Monday|Juneteenth|Memorial|Day)$/.test(w));
const words = r => [r.label, r.ask, r.answer, ...(r.lines || []), r.note, r.from, r.to, r.text, r.shown].filter(x => typeof x === 'string').join(' ');

test('a question in Greek gets no English words back', () => {
  for (const q of ['5 μίλια σε χιλιόμετρα', '1.500 μέτρα σε πόδια', '20 βαθμοί κελσίου σε φαρενάιτ', '7 μποφόρ σε κόμβους', '3 ώρες σε λεπτά', '2 λίτρα σε γαλόνια', '10 στρέμματα σε τετραγωνικά μέτρα', '100 γραμμάρια σε ουγγιές', '50000 δραχμές σε ευρώ', '15% του 80', '3 επί 4', 'δάνειο 100000 20 χρόνια 3%', '1000 ευρώ με 5% για 10 χρόνια', '100 συν φπα', '124 ευρώ χωρίς φπα', 'βενζίνη 500 χλμ 7 λίτρα 1,80', 'δείκτης μάζας σώματος 80 κιλά 1,80', 'ηλικία αν γεννήθηκα 14 μαΐου 1990', '2026 σε ρωμαϊκούς αριθμούς', 'μέσος όρος των 3,5 και 4,5', 'εμβαδόν κύκλου ακτίνα 5', 'ποια εβδομάδα είμαστε', 'πόσες μέρες έχει ο Φεβρουάριος', 'πόσες ώρες έχει ο χρόνος']) { const r = instant(q, T); assert.ok(r, q); assert.ok(words(r), q); assert.deepEqual(latin(words(r)), [], `${q}: ${words(r)}`); }
  for (const q of ['5 miles in km', 'loan 100000 20 years 3%', '100 plus vat 24%', 'age if born 14 may 1990', 'week number', 'area of circle with diameter 10 cm', 'days in february']) assert.ok(!/[α-ωά-ώ]/i.test(words(instant(q, T)).replace(/[πμ]/g, '')), q);
});
test('units: a Greek name in an answer is one that can be asked with', () => {
  for (const [a, b] of [['μίλια', 'χιλιόμετρα'], ['πόδια', 'μέτρα'], ['ίντσες', 'εκατοστά'], ['χιλιοστά', 'μέτρα'], ['ναυτικά μίλια', 'χιλιόμετρα'], ['λίβρες', 'κιλά'], ['ουγγιές', 'γραμμάρια'], ['τόνοι', 'κιλά'], ['λίτρα', 'γαλόνια'], ['στρέμματα', 'τετραγωνικά μέτρα'], ['εκτάρια', 'στρέμματα'], ['ώρες', 'λεπτά'], ['ημέρες', 'εβδομάδες'], ['χρόνια', 'μήνες'], ['κόμβοι', 'χλμ/ώρα'], ['κελσίου', 'φαρενάιτ'], ['θερμίδες', 'κιλοτζάουλ'], ['θερμίδες', 'τζάουλ'], ['πίντες', 'λίτρα'], ['πασκάλ', 'εκτοπασκάλ'], ['κυβικά πόδια', 'λίτρα'], ['ίπποι', 'βατ'], ['κόμβοι', 'μίλια την ώρα']]) { const r = convert(`3 ${a} σε ${b}`); assert.ok(r, `${a} σε ${b}`); const back = convert(r.back); assert.ok(back, r.back); assert.ok(Math.abs(back.value - 3) < 3e-3, `${r.back} = ${back.to}`); assert.deepEqual(latin(`${r.from} ${r.to}`), [], r.to); }
});
test('days: every feast that can be asked for in Greek is named in Greek', () => {
  for (const q of ['Χριστούγεννα', 'παραμονή Χριστουγέννων', 'Πρωτοχρονιά', 'παραμονή Πρωτοχρονιάς', 'Δεκαπενταύγουστος', '28η Οκτωβρίου', '25η Μαρτίου', 'Θεοφάνια', 'Πρωτομαγιά', 'Καθαρά Δευτέρα', 'Τσικνοπέμπτη', 'Αποκριές', 'Μεγάλη Πέμπτη', 'Μεγάλο Σάββατο', 'Πεντηκοστή', 'Αγίου Πνεύματος', 'γιορτή της μητέρας', 'γιορτή του πατέρα', 'θερινό ηλιοστάσιο', 'εαρινή ισημερία', 'άνοιξη', 'χειμώνας', 'Ραμαζάνι', 'Γιομ Κιπούρ', 'εβραϊκό Πάσχα', 'κινεζική Πρωτοχρονιά', 'black friday']) { const r = instant(`πόσες μέρες μέχρι ${q}`, T) || instant(`πότε είναι ${q}`, T); assert.ok(r, q); if (r.name) assert.deepEqual(latin(dayName(r.name) + ' ' + (r.note || '')), [], `${q}: ${r.name}`); }
  assert.equal(dayName('Good Friday in the Orthodox Church'), 'Μεγάλη Παρασκευή των Ορθοδόξων'); assert.equal(dayName('Labor Day in the United States'), 'Labor Day in the United States', 'without a Greek name it stays');
});
test('a stretch that ends today ends today, whatever day it starts', () => {
  for (const q of ['πόσες μέρες είναι από 1/1/2026 μέχρι σήμερα', 'days from january 1 2026 to today']) { const r = instant(q, T); assert.equal(r?.to, T, q); assert.equal(r.days, 357, q); }
});
test('Greek counts, clocks and numbers', () => {
  const el = tongue(true), en = tongue(false); assert.deepEqual([el.count(1, 'month'), el.count(1, 'month', true), el.count(2, 'day'), en.count(1, 'month'), en.count(1200, 'day')], ['1 μήνας', '1 μήνα', '2 ημέρες', '1 month', '1,200 days']);
  assert.deepEqual([el.away(0), el.away(1), el.away(-1), el.away(5), el.away(-1200)], ['Σήμερα', 'Αύριο', 'Χθες', 'Σε 5 ημέρες', 'Πριν από 1.200 ημέρες']); assert.deepEqual([en.away(5), en.away(-5)], ['5 days from today', '5 days ago']);
  assert.equal(commas('1,234.5 + 0.25'), '1.234,5 + 0,25'); assert.deepEqual([el.at('1:20 μ.μ.'), el.at('11:20 μ.μ.'), en.at('1:20 PM')], ['στη 1:20 μ.μ.', 'στις 11:20 μ.μ.', 'at 1:20 PM']);
  assert.equal(oneDot('Στις 5:40 μ.μ..'), 'Στις 5:40 μ.μ.'); assert.equal(el.t('', 'Έως τις 5:40 μ.μ.. Μετά όχι.'), 'Έως τις 5:40 μ.μ. Μετά όχι.');
  assert.deepEqual([lasting(34320000, true), lasting(60000, true), lasting(7200000, true)], ['9 ώρες και 32 λεπτά', '1 λεπτό', '2 ώρες']);
});
test('the stock market in Greek: open, closed, and for which day', () => {
  const at = t => state(Date.parse(t), true), all = s => `${s.big} ${s.text} ${s.why}`; let s = at('2026-12-24T14:00Z'); assert.match(s.text, /^Ανοίγει σήμερα στις 9:30\sπ\.μ\. ώρα Νέας Υόρκης.*, σε 30 λεπτά\.$/); s = at('2026-12-24T17:00Z'); assert.equal(s.big, 'Ανοιχτό τώρα'); assert.match(s.text, /^Κλείνει στη 1:00\sμ\.μ\. ώρα Νέας Υόρκης/); assert.match(s.why, /παραμονή Χριστουγέννων/); s = at('2026-12-25T15:00Z'); assert.equal(s.why, 'Κλειστό σήμερα για τα Χριστούγεννα.');
  for (const y of [2026, 2027]) for (const x of closures(y)) assert.deepEqual(latin(all(at(`${x.date}T15:00Z`))), [], `${x.date} ${x.why}`);
});
