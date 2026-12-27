// teddyOS: what bills, invoices and receipts say, and the questions about them. Every paper, company and sum here is made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { amount, bill, days, sums } from '../teddyos/bills.js'; import { ahead, wantsBills } from '../teddyos/bills-ask.js'; import { adding, dueDays, meanOf, meant, moment, money, once, spans } from '../teddyos/bills-view.js'; import { frame } from './teddyos-frame.mjs';

const NOW = new Date(2026, 11, 27, 15).getTime(), START = new Date(2026, 11, 27).getTime(), DIRS = new Map([['invoices', 'Invoices'], ['home', 'Home']]), ask = q => wantsBills(q, NOW, DIRS), short = t => { const b = bill(t); return [b.sum?.value ?? null, b.sum?.unit ?? null, b.sum?.line ?? null, b.due?.day ?? null, b.day]; };
const INVOICE = 'ACME Example Ltd\n\nInvoice no. 1042\nInvoice date: 12 March 2025\nDue date: 11 April 2025\n\nWidgets\nSubtotal 500.00\nVAT 24% 120.00\nTotal due €620.00\n';
const POWER = 'ΠΑΡΑΔΕΙΓΜΑ ΕΝΕΡΓΕΙΑΣ Α.Ε.\nΛογαριασμός ηλεκτρικής ενέργειας\nΗμερομηνία έκδοσης 05/02/2025\nΚατανάλωση 312 kWh\nΠροηγούμενο ανεξόφλητο 0,00 €\nΣύνολο ΦΠΑ 4,87 €\nΠοσό πληρωμής 86,30 €\nΛήξη πληρωμής 28/02/2025\n';

test('a number is read the way it is written', () => {
  assert.deepEqual(['1.234,56', '1,234.56', '1 234,56', '1.234', '1,234', '0.500', '12.5', '86', '1.234.567', "1'234.50"].map(amount), [1234.56, 1234.56, 1234.56, 1234, 1234, 0.5, 12.5, 86, 1234567, 1234.5]);
  assert.deepEqual(sums('total $1,080.00 or 12 eur, 24%, 312 kwh').filter(x => x.sure).map(x => [x.value, x.unit]), [[1080, '$'], [12, '€']]);
  assert.deepEqual(days('3/4/2025 2025-03-04 march 4, 2025 4 μαρτιου 2025 31/12/26 13.14.2025 03mar2026', true).map(x => x.day), ['2025-03-04', '2025-03-04', '2025-03-04', '2025-03-04', '2026-12-31', '2026-03-03']);
});
test('the total of a paper is what is paid, and not a part of it', () => {
  assert.deepEqual(short(INVOICE), [620, '€', 10, '2025-04-11', '2025-03-12']); assert.deepEqual(short(POWER), [86.3, '€', 7, '2025-02-28', '2025-02-05']);
  assert.deepEqual(short('Invoice\nDate\n03/14/2025\nSubtotal\n$1,000.00\nTotal\n$1,080.00\nPayment due\n04/13/2025'), [1080, '$', 7, '2025-04-13', '2025-03-14'], 'a table that was taken apart');
  assert.deepEqual(short('Invoice no. Date Due date\n1042 12 March 2025 11 April 2025\nSubtotal VAT Total\n100.00 24.00 124.00 EUR'), [124, '€', 4, '2025-04-11', '2025-03-12'], 'names above and numbers below');
  assert.deepEqual(short('ΑΠΟΔΕΙΞΗ ΛΙΑΝΙΚΗΣ\n14-06-2025 18:22\nΚΑΦΕΣ 3,50\nΣΥΝΟΛΟ 6,30\nΜΕΤΡΗΤΑ 10,00\nΡΕΣΤΑ 3,70').slice(0, 3), [6.3, '', 4]); assert.deepEqual(short('Invoice\nTotal excl. VAT 200,00\nVAT 48,00\nTotal incl. VAT 248,00 EUR').slice(0, 2), [248, '€']);
  assert.deepEqual(short('Invoice\nDue date: 11 April 2025\nInvoice date: 12 March 2025\nTotal 124.00 EUR including 24% VAT of 24.00 EUR'), [124, '€', 4, '2025-04-11', '2025-03-12'], 'the VAT after the total is no total');
  for (const [t, want] of [['Your bill\nPrevious balance $40.10\nTotal amount due 01/15/2027 $45.20\nAfter 01/15/2027 pay $47.46', [45.2, '$']], ['Order\nItem(s) Subtotal: $30.00\nTotal before tax: $35.99\nGrand Total: $38.87', [38.87, '$']], ['New balance $512.33\nMinimum payment due $35.00', [512.33, '$']], ['ΛΟΓΑΡΙΑΣΜΟΣ ΥΔΡΕΥΣΗΣ\nΤελικό πληρωτέο ποσό (€): 45,12', [45.12, '€']], ['Απόδειξη ενοικίου\nΕλήφθη το ποσό των 450 ευρώ', [450, '€']], ['Rechnung\nZwischensumme 100,00 €\nGesamtbetrag 119,00 €', [119, '€']], ['Facture\nTotal HT 100,00 €\nTotal TTC 120,00 €', [120, '€']]]) assert.deepEqual(short(t).slice(0, 2), want, t);
  for (const t of ['The total number of people is 45. In total 3 cats. Total pages 12.', 'Total 1,234 items', 'Total -12.00 €', 'Opening balance 100.00']) assert.equal(bill(t).sum, null, t);
});
test('a PDF may have the whole bill on one line', () => {
  const flat = t => t.split('\n').filter(Boolean).join(' '); assert.deepEqual(short(flat(INVOICE)), [620, '€', 1, '2025-04-11', '2025-03-12']); assert.deepEqual(short(flat(POWER)), [86.3, '€', 1, '2025-02-28', '2025-02-05']); assert.equal(bill(flat(INVOICE)).sum.said, 'Total due');
});
test('which number of a date is the month', () => {
  const day = (t, first) => bill(t, first).day; assert.equal(day('Invoice 03/04/2025\nTotal $20.00', true), '2025-03-04'); assert.equal(day('Invoice 03/04/2025\nTotal $20.00', false), '2025-04-03'); assert.equal(day('Τιμολόγιο\nΗμερομηνία 03/04/2025\nΣύνολο 20,00', true), '2025-04-03'); assert.equal(day('Invoice\nDate 03/04/2025\nTotal £20.00', true), '2025-04-03');
  assert.equal(day('Invoice date 03/04/2025\nDelivered 03/25/2025\nTotal $20.00', false), '2025-03-04', 'another date of the paper shows it');
});
test('the end of a policy is not a day to pay, and a paper can say that it was paid', () => {
  const policy = bill('Car insurance policy\nPremium: £312.40\nValid until 30 June 2027'); assert.deepEqual([policy.due.day, policy.due.ends, policy.sum.value], ['2027-06-30', true, 312.4]); assert.equal(bill(INVOICE).due.ends, false); assert.equal(bill('Receipt\nDate paid January 5, 2026\nAmount paid $20.00\nPaid on January 5, 2026').paid, true); assert.equal(bill(INVOICE).paid, false); assert.equal(bill('Invoice\nTotal $20.00\nAmount paid $20.00\nAmount due $0.00').paid, true);
});

const is = (q, want) => { const w = ask(q); assert.ok(w, `${q}: nothing`); for (const [k, v] of Object.entries(want)) assert.deepEqual(k === 'words' ? w.typed : w[k], v, `${q}: ${k}`); }, year = (w, y) => [w.from, w.to].map(t => new Date(t).getFullYear()).join() === `${y},${y + 1}`;
test('questions about sums', () => {
  is('invoices over 500', { mode: 'list', paper: 'invoice', least: 500, most: Infinity, loose: false }); is('τιμολόγια πάνω από 500 ευρώ', { mode: 'list', paper: 'invoice', least: 500, el: true }); is('receipts between 20 and 50 euros', { paper: 'receipt', least: 20, most: 50 }); is('bills under $1,000.50', { least: 0, most: 1000.5 });
  is('how much did I pay for electricity in 2025', { mode: 'sum', paper: '', words: ['electricity'] }); is('πόσα πλήρωσα για ρεύμα το 2025', { mode: 'sum', words: ['ρεύμα'], saidEl: 'το 2025' }); assert.ok(year(ask('how much did I pay for electricity in 2025'), 2025));
  is('total of my invoices', { mode: 'sum', paper: 'invoice', dir: '' }); is('total in my invoices folder', { mode: 'sum', dir: 'Invoices' }); is('biggest invoice of 2025', { mode: 'list', sort: 'high', top: true }); is('the 3 cheapest receipts', { sort: 'low', few: 3, top: false }); is('top 5 expenses', { sort: 'high', few: 5, paper: 'any' });
  is('how much is the electricity bill', { mode: 'one', paper: 'bill', words: ['electricity'], loose: true }); is('how much is my car insurance', { mode: 'one', paper: '', loose: true }); is('receipts from december', { mode: 'list', paper: 'receipt', loose: true });
  is('expenses by month', { mode: 'sum', by: 'month' }); is('έξοδα ανά μήνα', { mode: 'sum', by: 'month' }); is('πόσα πλήρωσα κάθε μήνα το 2025', { by: 'month', saidEl: 'το 2025', words: [] }); is('invoices by year', { by: 'year' }); is('average electricity bill', { mean: true, words: ['electricity'] }); is('how much do I pay for electricity on average', { mode: 'sum', mean: true, words: ['electricity'] });
});
test('questions about days', () => {
  is('what do I have to pay', { mode: 'due', from: START, to: Infinity, loose: false }); is('τι πρέπει να πληρώσω', { mode: 'due', from: START, el: true }); is('overdue bills', { mode: 'due', paper: 'bill', to: START, late: true }); is('bills due this month', { mode: 'due', from: new Date(2026, 11, 1).getTime(), to: new Date(2027, 0, 1).getTime() });
  is('when is my electricity bill due', { mode: 'when', paper: 'bill', words: ['electricity'] }); is('πότε λήγει η ασφάλεια του αυτοκινήτου', { mode: 'when', loose: true }); assert.equal(ahead('in march', NOW).said, 'in March 2027', 'what is due lies ahead'); assert.equal(ahead('next 10 days', NOW).to, new Date(2027, 0, 7).getTime());
});
test('what is no question about bills', () => {
  for (const q of ['invoices over 500 kb', 'how much is bitcoin', 'invoices', 'what is a bill', 'when is easter', 'πόσο κάνει ο χρυσός', 'average temperature in athens', 'how much is 5 euros in dollars', 'biggest files', 'photos from 2025', 'expired documents', 'invoice template', 'reply to my messages', 'bill gates']) assert.equal(ask(q), null, q);
});

const paper = (path, value, unit, day, more = {}) => ({ path, key: path, sum: { value, unit, line: 1, said: 'Total' }, due: null, day, time: START, paper: true, ...more });
test('sums are added for each money apart, and a copy counts once', () => {
  const l = [paper('a.pdf', 0.1, '€', '2025-03-12'), paper('b.pdf', 0.2, '€', '2025-06-01'), paper('c.pdf', 1080, '$', '2025-03-14'), paper('d.txt', 6.3, '', '')]; assert.deepEqual(adding(l), [['$', 1080], ['€', 0.3], ['', 6.3]]); assert.deepEqual(meanOf(l)[1], ['€', 0.15]);
  const one = once([paper('a copy.pdf', 5, '€', '', { key: 'x' }), paper('a.pdf', 5, '€', '', { key: 'x' })]); assert.deepEqual([one.length, one[0].path, one[0].twins], [1, 'a.pdf', ['a copy.pdf']]);
  assert.deepEqual([money(1234.5, '€', false), money(1234.5, '€', true), money(20, '$', true), money(9, 'CHF', false), money(6.3, '', true)], ['€1,234.50', '1.234,50 €', '20,00 $', 'CHF 9.00', '6,30']);
  const got = meant(ask('expenses by month'), l, START).list; assert.deepEqual(spans(got, 'month').map(g => [g.year, g.month, g.list.length]), [[2026, 11, 1], [2025, 5, 1], [2025, 2, 2]], 'without a day in it a paper counts on the day of its file');
  const more = [paper('hotel.pdf', 183, '€', '2027-05-03'), paper('offer.pdf', 1200, '€', '2026-12-01', { paper: false, due: { day: '2027-01-31', line: 3, ends: true } })]; assert.deepEqual(meant(ask('how much did I pay this month'), more, START).list.map(x => [x.path, x.own]), [['hotel.pdf', false]], 'a day that lies ahead is not the day of a paper, and an offer was not paid');
  assert.deepEqual(meant(ask('invoices over 500'), l, START).list.map(x => x.path), ['c.pdf']); assert.deepEqual(meant(ask('expenses in march 2025'), l, START).list.map(x => x.path), ['c.pdf', 'a.pdf']);
});
test('deadlines: the next one first, without what says that it was paid', () => {
  const due = (path, day, more) => paper(path, 1, '€', '', { due: { day, line: 2, ends: false }, ...more }), l = [due('late', '2026-12-01'), due('far', '2027-02-01'), due('near', '2026-12-27'), due('paid', '2027-01-05', { paid: true }), paper('none', 1, '€', '')];
  const now = meant(ask('what do I have to pay'), l, START); assert.deepEqual([now.list.map(x => x.path), now.paid], [['near', 'far'], 1]); assert.deepEqual(meant(ask('overdue bills'), l, START).list.map(x => x.path), ['late']); assert.deepEqual(meant(ask('when is my bill due'), l, START).list.map(x => x.path), ['near', 'paid', 'far', 'late']); assert.equal(moment('2026-12-27'), START);
  const ics = dueDays(now.list, x => `Due: ${x.path}`, '2026-12-27', 'Deadlines'); assert.equal(ics.match(/BEGIN:VEVENT/g).length, 2); assert.match(ics, /DTSTART;VALUE=DATE:20270201\r\nDTEND;VALUE=DATE:20270202\r\nSUMMARY:Due: far\r\n/); assert.doesNotMatch(ics, /supportbot/);
});
test('the frame reads the papers and says what it could not use', async () => {
  const f = await frame(), put = (path, text) => ({ name: path.split('/').pop(), path, file: new Blob([text]) }); try {
    const l = [put('in/acme.txt', INVOICE), put('in/copy.txt', INVOICE), put('home/power.txt', POWER), put('in/invoice painter.txt', 'Invoice from the painter'), put('notes.txt', 'Total 5.00'), put('invoice.js', 'const s = "Invoice total €5.00"')]; await f.ask('take', l); const all = l.map(x => x.path), get = (kinds, words) => f.ask('bills', all, kinds, words, false, 5000);
    const inv = await get(['invoice'], []); assert.deepEqual([inv.list.map(x => [x.path, x.sum.value]), inv.none, inv.read, inv.late], [[['in/acme.txt', 620], ['in/copy.txt', 620]], ['in/invoice painter.txt'], 6, 0]); assert.equal(inv.list[0].key, inv.list[1].key);
    assert.deepEqual((await get([], ['electricity'])).list.map(x => x.path), ['home/power.txt'], 'a Greek bill for an English word'); assert.deepEqual((await get([], [])).list.map(x => x.path).sort(), ['home/power.txt', 'in/acme.txt', 'in/copy.txt'], 'a note and a program are no bills');
  } finally { f.close(); }
});
