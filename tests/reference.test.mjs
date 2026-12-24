import test from 'node:test';
import assert from 'node:assert/strict';
import { ACIDS, reference } from '../tsearch/reference.js';
import { instant } from '../tsearch/instant.js';

const a = q => reference(q)?.answer, all = q => { const x = reference(q); return x ? [x.ask, x.answer, ...x.lines].join(' ') : ''; };

test('pH: the scale and the value of a thing, in both languages', () => {
  assert.equal(a('ph of lemon juice'), 'pH 2.2'); assert.equal(a('pH λεμονιού'), 'pH 2,2'); assert.equal(a('what is the ph of blood'), 'pH 7.4'); assert.equal(a('ph νερού'), 'pH 7'); assert.match(all('ph of rain'), /5\.6.*acid/);
  assert.match(all('ph scale'), /0 to 14.*ten times.*Stomach acid 1\.7.*Seawater 8\.5/s); assert.match(all('κλίμακα ph'), /Από 0 έως 14.*δεκαπλάσιος/s); assert.match(all('ph of milk of magnesia'), /10\.5.*alkaline/); assert.match(all('ph of water'), /neutral/);
  assert.ok(ACIDS.every((x, i) => x.v >= 0 && x.v <= 14 && (!i || x.v > ACIDS[i - 1].v)), 'from the most acid to the most alkaline');
  for (const q of ['ph', 'phd', 'ph of unobtainium', 'ph meter price', 'philadelphia']) assert.equal(reference(q), null, q);
});

test('the IBAN of Greece: its parts, and never a look at somebody’s number', () => {
  for (const q of ['iban greece format', 'greek iban', 'what is iban', 'how many digits in a greek iban']) assert.match(all(q), /27 characters.*3 of the bank, 4 of the branch and 16 of the account/s, q);
  assert.match(all('πόσα ψηφία έχει το iban'), /27 χαρακτήρες/); assert.equal(2 + 2 + 3 + 4 + 16, 27);
  for (const q of ['iban', 'GR00 0000 0000 0000 0000 0000 000', 'iban GR0000000000000000000000000']) assert.equal(reference(q), null, q);
});

test('Roman numerals: every pair of the table is right', () => {
  const n = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, value = r => [...r].reduce((s, c, i) => s + (n[c] < (n[r[i + 1]] || 0) ? -n[c] : n[c]), 0);
  for (const q of ['roman numerals', 'λατινικοί αριθμοί', 'roman numerals 1-100']) { const pairs = [...reference(q).lines.slice(0, 2).join(' ').matchAll(/([IVXLCDM]+) (\d+)/g)]; assert.equal(pairs.length, 23, q); for (const [, r, v] of pairs) assert.equal(value(r), Number(v), r); }
  assert.equal(instant('2027 in roman numerals', '2026-12-24').kind, 'handy', 'one number is worked out as before');
});

test('the offside rule and the oven, and nothing for a word that only looks like them', () => {
  assert.match(all('offside rule'), /second-last opponent.*level is not offside.*throw-in/s); assert.match(all('τι είναι το οφσάιντ'), /προτελευταίο αντίπαλο/); assert.match(all('oven temperature conversion'), /180 °C = 350 °F.*gas mark 4/s); assert.match(all('θερμοκρασίες φούρνου'), /180 °C = 350 °F/);
  assert.match(instant('oven 180 c to f', '2026-12-24').ask, /180/); for (const q of ['offside', 'oven', 'oven cleaner', 'offside magazine', 'roman empire', 'roman numeral tattoo']) assert.equal(reference(q), null, q);
});
