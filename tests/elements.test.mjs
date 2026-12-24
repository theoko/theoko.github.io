import { test } from 'node:test'; import assert from 'node:assert/strict';
import { ELEMENTS, atoms, chemistry, electrons, familyOf, groupOf, molar, periodOf, shells } from '../tsearch/elements.js';
import { instant } from '../tsearch/instant.js';
const each = l => { for (const [q, answer, more] of l) { const v = chemistry(q); assert.ok(v, q); assert.equal(v.answer, answer, q); if (more) assert.match(`${v.ask} ${v.lines.join(' ')}`, more, q); assert.match(v.source[1], /^https:\/\//, q); } };
const e = sym => ELEMENTS.find(x => x.sym === sym);

test('the table has 118 elements in order, and each has a name of its own', () => {
  assert.equal(ELEMENTS.length, 118); for (const k of ['sym', 'en', 'el']) assert.equal(new Set(ELEMENTS.map(x => x[k])).size, 118, k);
  assert.deepEqual(ELEMENTS.map(x => x.z), Array.from({ length: 118 }, (_, i) => i + 1)); assert.deepEqual([1, 6, 26, 47, 79, 92, 118].map(z => ELEMENTS[z - 1].sym), ['H', 'C', 'Fe', 'Ag', 'Au', 'U', 'Og']);
  // Heavier with every step, but for the pairs that are known for it.
  const n = x => +x.shown.replace(/[[\]]/g, ''), back = ELEMENTS.filter((x, i) => i && n(x) < n(ELEMENTS[i - 1])).map(x => x.sym); assert.deepEqual(back, ['K', 'Ni', 'I', 'Pa', 'Np', 'Am', 'Hs']);
  for (const x of ELEMENTS) { assert.ok(!x.melt || !x.boil || x.boil > x.melt || x.sym === 'As', x.sym + ' boils above its melting point'); assert.ok(x.dense < 23, x.sym); }
});
test('groups, periods, families and electrons follow from the number', () => {
  assert.deepEqual(['H', 'He', 'Na', 'Al', 'Fe', 'Zn', 'Br', 'La', 'Hf', 'Au', 'Rn', 'U', 'Rf', 'Og'].map(s => [groupOf(e(s).z), periodOf(e(s).z)].join('/')), ['1/1', '18/1', '1/3', '13/3', '8/4', '12/4', '17/4', '0/6', '4/6', '11/6', '18/6', '0/7', '4/7', '18/7']);
  assert.deepEqual(['H', 'Na', 'Ca', 'Fe', 'Al', 'Si', 'O', 'Cl', 'Ar', 'Nd', 'U'].map(s => familyOf(e(s).z)), ['nonmetal', 'alkali', 'earth', 'transition', 'post', 'metalloid', 'nonmetal', 'halogen', 'noble', 'lanthanide', 'actinide']);
  for (const x of ELEMENTS) assert.equal(electrons(x.z).reduce((s, [, n]) => s + n, 0), x.z, x.sym); const tail = sym => electrons(e(sym).z).slice(-2).map(([o, n]) => o + n).join(' ');
  assert.deepEqual([tail('Fe'), tail('Cr'), tail('Cu'), tail('Pt')], ['3d6 4s2', '3d5 4s1', '3d10 4s1', '5d9 6s1']); assert.deepEqual(shells(e('Pd').z), [2, 8, 18, 18]); assert.deepEqual(shells(e('Au').z), [2, 8, 18, 32, 18, 1]); assert.deepEqual(shells(e('U').z), [2, 8, 18, 32, 21, 9, 2]);
});
test('formulas are read as chemists write them', () => {
  const read = f => { const a = atoms(f); return a && [...a].map(x => x.join('')).join(' '); };
  assert.equal(read('H2SO4'), 'H2 S1 O4'); assert.equal(read('Ca(OH)2'), 'Ca1 O2 H2'); assert.equal(read('CuSO4·5H2O'), 'Cu1 S1 O9 H10'); assert.equal(read('C₆H₁₂O₆'), 'C6 H12 O6'); assert.equal(read('Al2(SO4)3'), 'Al2 S3 O12'); assert.equal(read('CO'), 'C1 O1'); assert.equal(read('Co'), 'Co1');
  for (const bad of ['Xx2', 'h2o', 'H2(O', 'H)2', '', '()2', 'Hello', 'H0']) assert.equal(read(bad), null, bad);
  assert.equal(molar('H2O').toFixed(3), '18.015'); assert.equal(molar('NaCl').toFixed(2), '58.44'); assert.equal(molar('C6H12O6').toFixed(2), '180.16'); assert.equal(molar('TcO2'), 0, 'technetium has no weight');
});
test('questions about elements', () => {
  each([['atomic number of gold', '79', /79 protons/], ['symbol of iron', 'Fe', /ferrum/], ['what is the chemical symbol for silver?', 'Ag'], ['what element is Au', 'Gold', /number 79/], ['element 26', 'Iron'], ['atomic number 8', 'Oxygen'], ['melting point of iron', '1,538 °C', /2,800 °F/], ['at what temperature does gold melt', '1,064.2 °C'], ['boiling point of nitrogen', '−195.8 °C'], ['density of lead', '11.34 g/cm³'], ['density of oxygen', '1.43 g a litre', /gas/], ['density of mercury', '13.53 g/cm³'], ['atomic weight of oxygen', '15.999'], ['how many protons does carbon have', '6'], ['how many neutrons in carbon', '6', /carbon-12/], ['electron configuration of sodium', '1s² 2s² 2p⁶ 3s¹', /2, 8, 1/], ['valence electrons of oxygen', '6'], ['tungsten melting point', '3,422 °C'], ['symbol of As', 'Arsenic'], ['aluminum atomic number', '13'], ['group of iron in the periodic table', 'Group 8, period 4'], ['atomic weight of technetium', '[97]', /radioactive/], ['boiling point of flerovium', 'Not known']]);
  each([['χημικό σύμβολο χρυσού', 'Au'], ['ποιο είναι το σύμβολο του σιδήρου;', 'Fe'], ['ατομικός αριθμός άνθρακα', '6'], ['σημείο τήξης χαλκού', '1.084,6 °C'], ['σε ποια θερμοκρασία λιώνει ο σίδηρος', '1.538 °C'], ['πόσα πρωτόνια έχει το οξυγόνο', '8'], ['πυκνότητα μολύβδου', '11,34 g/cm³'], ['ηλεκτρονιακή δομή νατρίου', '1s² 2s² 2p⁶ 3s¹', /K, L, M/], ['ατομικό βάρος χλωρίου', '35,45'], ['στοιχείο 79', 'Χρυσός'], ['τι είναι το Hg στη χημεία', 'Υδράργυρος'], ['σύμβολο ασημιού', 'Ag']]);
  each([['noble gases', '7', /helium \(He\), neon/], ['ευγενή αέρια', '7', /ήλιο \(He\)/], ['halogens', '6'], ['how many elements are there', '118'], ['πόσα χημικά στοιχεία υπάρχουν', '118'], ['periodic table', '118']]);
  assert.match(chemistry('melting point of carbon').lines.join(' '), /does not melt/); assert.doesNotMatch(chemistry('melting point of carbon').lines.join(' '), /It boils/);
});
test('questions about compounds, molar mass and moles', () => {
  each([['what is H2O', 'Water'], ['τι είναι το NaCl', 'Χλωριούχο νάτριο', /αλάτι/], ['chemical formula of baking soda', 'NaHCO₃'], ['χημικός τύπος νερού', 'H₂O'], ['τύπος αλατιού', 'NaCl'], ['molar mass of water', '18.02 g/mol', /oxygen 88\.8%/], ['molar mass of h2so4', '98.07 g/mol'], ['molecular weight of glucose', '180.16 g/mol'], ['μοριακό βάρος νερού', '18,02 g/mol'], ['molar mass of Fe2(SO4)3', '399.86 g/mol'], ['how many moles in 36 g of water', '1.998 mol'], ['πόσα mol είναι 18 g νερού', '0,9992 mol'], ['mass of 2 moles of NaCl', '116.88 g'], ['density of water', '1.00 g/cm³']]);
  assert.equal(chemistry('h2o').loose, true, 'a bare formula does not push the pages aside'); assert.equal(chemistry('what is H2O').loose, undefined);
});
test('other searches are left alone', () => {
  for (const q of ['gold', 'gold price', 'iron man', 'lead singer', 'symbol of peace', 'water symbol', 'formula 1', 'formula of happiness', 'fifth element', '5 elements', 'elements', 'melting point of chocolate', 'boiling water', 'h1b', 'b2b', 'g8', 'f16', 'b12', 'o2', 'co', 'no', 'what is k', 'what is dna', 'atomic number', 'atomic bomb', 'carbon footprint', 'CO2 emissions', 'baby formula', 'element 200', 'molar mass', 'molar mass of my life', 'density of greece', 'χρυσός', 'τιμή χρυσού', 'στοιχεία', 'πόση ώρα βράζει το αυγό', 'τύπος αίματος', 'πυκνότητα πληθυσμού', 'neutron star']) assert.equal(chemistry(q), null, q);
  assert.equal(instant('symbol of gold', '2026-12-24').kind, 'basic'); assert.equal(instant('boiling point of water', '2026-12-24').answer, '100 °C'); assert.equal(instant('density of the earth', '2026-12-24')?.label === 'CHEMISTRY', false);
});
