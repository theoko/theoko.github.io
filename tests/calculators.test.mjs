// A search that names a sum without its numbers gets the fields for them: which searches do, what the fields begin with, and the results.
import test from 'node:test'; import assert from 'node:assert/strict';
import { IDS, calculator, form, work } from '../tsearch/calculators.js'; import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-27', id = q => calculator(q)?.id ?? null;
test('which searches ask for a calculator', () => {
  const asks = { loan: ['mortgage calculator', 'loan calculator', 'car loan payment calculator', 'υπολογισμός δόσης δανείου', 'υπολογισμός δόσης στεγαστικού δανείου'], savings: ['compound interest calculator', 'savings calculator', 'υπολογισμός τόκων'], percent: ['percentage calculator', 'percent change calculator', 'υπολογισμός ποσοστού'], discount: ['discount calculator', 'υπολογισμός έκπτωσης'], tip: ['tip calculator', 'υπολογισμός φιλοδωρήματος'],
    vat: ['vat calculator', 'sales tax calculator', 'υπολογισμός ΦΠΑ', 'υπολογισμός Φ.Π.Α.', 'αποφορολόγηση'], bmi: ['bmi calculator', 'calculate my BMI', 'υπολογισμός Δ.Μ.Σ.'], age: ['age calculator', 'how old am I?', 'υπολογισμός ηλικίας'], between: ['days between two dates', 'date calculator', 'διαφορά ημερομηνιών', 'πόσες μέρες ανάμεσα σε δύο ημερομηνίες'], fuel: ['fuel cost calculator', 'υπολογισμός καυσίμων'], units: ['unit converter', 'μετατροπή μονάδων'], currency: ['currency converter', 'μετατροπή νομισμάτων'], sums: ['calculator', 'scientific calculator', 'αριθμομηχανή'] };
  assert.deepEqual(Object.keys(asks).sort(), [...IDS].sort()); for (const [want, l] of Object.entries(asks)) for (const q of l) { assert.equal(id(q), want, q); assert.equal(instant(q, DAY).kind, 'calc', q); assert.equal(instant(q, DAY).el, /[α-ω]/.test(q), q); }
  for (const q of ['tax calculator', 'what is a calculator', 'history of the calculator', 'mortgage', 'bmi', 'age', 'percent', 'excel days between dates', 'due date calculator', 'units', 'age of empires', 'interest', 'δάνειο', 'ηλικία', 'ποσοστό', 'graphing calculator texas instruments', 'windows calculator']) assert.equal(id(q), null, q);
  // With its numbers the same question is answered at once, as before.
  assert.equal(instant('200000 loan at 6% for 30 years', DAY).kind, 'handy'); assert.equal(instant('days between 1 january 2027 and 5 march 2027', DAY).kind, 'span'); assert.equal(instant('15% of 80', DAY).kind, 'sum'); assert.equal(instant('bmi 70 kg 175 cm', DAY).answer, '22.9');
});
test('each one begins with numbers that give a result, in both languages and in every country', () => {
  for (const c of IDS) for (const el of [false, true]) for (const home of ['', 'US', 'GB', 'GR']) {
    const f = form(c, el, DAY, home), v = Object.fromEntries(f.fields.map(x => [x.key, String(x.value)])), r = work(c, v, el, DAY), all = [f.name, f.note, ...f.fields.map(x => x.label), r?.answer, r?.note, ...(r?.lines || [])].filter(Boolean).join(' ');
    assert.ok(f.name && r && (r.answer || r.ask), `${c} ${home}`); assert.ok(!/undefined|NaN|null|Infinity/.test(all), all); assert.equal(/[α-ωά-ώ]{3}/.test(f.name + f.fields.map(x => x.label).join('') + r.lines.join('')), el, `${c} ${el}: ${all}`);
    for (const x of f.fields) assert.equal(work(c, { ...v, [x.key]: '' }, el, DAY), null, `${c}: ${x.key} is empty`);
  }
});
test('the results', () => {
  const at = (c, v, el = false) => work(c, v, el, DAY);
  assert.equal(at('loan', { sum: '250000', rate: '6.5', years: '30' }).answer, '1,580.17 a month'); assert.equal(at('loan', { sum: '100000.5', rate: '3.75', years: '20' }, true).answer, '592,89 τον μήνα'); assert.equal(at('loan', { sum: '1200', rate: '0', years: '1' }).answer, '100.00 a month'); assert.equal(at('loan', { sum: '0', rate: '5', years: '10' }), null);
  assert.equal(at('savings', { sum: '1000', each: '0', rate: '10', years: '2' }).answer, '1,210.00'); assert.equal(at('savings', { sum: '0', each: '100', rate: '0', years: '1' }).answer, '1,200.00'); assert.equal(at('savings', { sum: '0', each: '100', rate: '0', years: '1' }, true).answer, '1.200,00');
  assert.deepEqual(at('percent', { a: '20', b: '80' }).lines, ['20 is 25% of 80.', 'From 20 to 80: +300%.', '80 plus 20% is 96, and minus 20% it is 64.']); assert.equal(at('percent', { a: '80', b: '60' }).lines[1], 'From 80 to 60: -25%.'); assert.equal(at('percent', { a: '0', b: '0' }).lines.length, 1); assert.equal(at('percent', { a: '12.5', b: '40' }, true).answer, 'Το 12,5% του 40 είναι 5');
  assert.deepEqual(at('discount', { price: '50', rate: '20' }), { note: '', answer: '40.00', lines: ['You save 10.00.'] }); assert.equal(at('tip', { bill: '60', rate: '18', n: '3' }).answer, '23.60 each'); assert.equal(at('tip', { bill: '60', rate: '18', n: '1' }).answer, '70.80');
  const vat = at('vat', { price: '124', rate: '24' }); assert.equal(vat.answer, '153.76 with the tax'); assert.match(vat.lines[1], /100\.00 without the tax, and 24\.00 tax/);
  assert.equal(at('bmi', { kg: '70', cm: '175' }).answer, '22.9'); assert.equal(at('bmi', { lb: '160', ft: '5', inch: '9' }).answer, '23.6'); assert.match(at('bmi', { lb: '160', ft: '5', inch: '9' }).lines[0], /125 to 169 lb/); assert.equal(at('bmi', { lb: '160', ft: '5', inch: '9' }, true).answer, '23,6');
  assert.equal(at('age', { born: '1990-12-28' }).answer, '35 years'); assert.equal(at('age', { born: '1990-12-27' }, true).answer, '36 χρονών');
  const days = at('between', { from: '2027-03-01', to: '2027-04-05' }); assert.equal(days.answer, '35 days'); assert.equal(days.lines[0], 'That is 5 weeks.'); assert.match(days.lines[1], /^25 of them/); assert.equal(at('between', { from: '2027-01-04', to: '2027-01-01' }).lines[0], '1 of them is from Monday to Friday. Public holidays are not taken out.'); assert.equal(at('between', { from: '2027-01-01', to: '2027-01-01' }).answer, '0 days');
  assert.equal(at('fuel', { km: '300', use: '7', price: '1.8' }).answer, '37.80'); assert.equal(at('fuel', { miles: '300', mpg: '30', price: '3' }).answer, '30.00');
  assert.equal(at('units', { text: '5 miles in km' }).answer, '8.04672 kilometers'); assert.equal(at('units', { text: 'hello' }), null); assert.equal(at('sums', { text: '(3 + 4) * 2^3' }).answer, '56'); assert.equal(at('sums', { text: 'hello' }), null);
  assert.equal(at('currency', { sum: '100', from: 'EUR', to: 'USD' }).ask, '100 EUR to USD'); assert.equal(at('currency', { sum: '100', from: 'EUR', to: 'EUR' }), null); assert.equal(instant(at('currency', { sum: '12.5', from: 'GBP', to: 'EUR' }).ask, DAY).kind, 'money'); assert.equal(instant(at('currency', { sum: '12.5', from: 'GBP', to: 'EUR' }, true).ask, DAY).kind, 'money');
});
test('a mortgage without its years, and a price that holds the tax already', () => {
  const m = instant('monthly payment on $200,000 mortgage at 6.5%', DAY); assert.equal(m.answer, '$1,264.14 a month'); assert.match(m.lines[1], /30 years are our assumption.*\$1,742\.21/); assert.match(instant('στεγαστικό 100000 με 3,5%', DAY).lines[1], /δική μας υπόθεση/); assert.equal(instant('200000 mortgage at 6.5% for 15 years', DAY).lines.length, 1); assert.equal(instant('200000 loan at 6.5%', DAY), null);
  assert.equal(instant('124 including 24% VAT', DAY).answer, '100.00 without it'); assert.equal(instant('124 without 24% vat', DAY).answer, '100.00'); assert.equal(instant('add 24% vat to 100', DAY).answer, '124.00');
});
