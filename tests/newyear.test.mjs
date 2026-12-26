// The night of 31 December 2026, resolutions, a tree after the holidays, returns and guarantees, moons that stand out, and what changes in Greece in 2027.
import test from 'node:test'; import assert from 'node:assert/strict';
import { newyear, NIGHT } from '../tsearch/newyear.js'; import { rights } from '../tsearch/rights.js'; import { blueMoon, close, fullMoons, supermoon, supermoons } from '../tsearch/supermoon.js';
import { citizen } from '../tsearch/citizen.js'; import { free, net, pay, rates, tax } from '../tsearch/pay.js'; import { uslimits } from '../tsearch/uslimits.js'; import { chores } from '../tsearch/chores.js'; import { yule } from '../tsearch/yule.js'; import { kitchen } from '../tsearch/kitchen.js'; import { turns } from '../tsearch/midnight.js'; import { signs } from '../tsearch/signs.js'; import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-26', whole = a => { assert.ok(a.source[1].startsWith('https://') && (a.also || []).every(p => p[1].startsWith('https://')), a.ask); assert.ok(a.lines.length && a.lines.every(l => typeof l === 'string' && l && !/undefined|NaN|\.\./.test(l)), a.ask); if (a.el) assert.ok(/[α-ωά-ώ]/i.test(a.answer) || /\d/.test(a.answer), a.ask); return a; };

test('the last night of the year, by place and only until it is over', () => {
  const at = (q, home = '', day = DAY) => { const a = newyear(q, day, home); return a && whole(a).ask.replace(/,? 31 .*$/, ''); };
  for (const q of ["new year's eve in athens", 'athens new years eve concert', 'where to celebrate new year in athens', 'fireworks athens new year']) assert.equal(at(q), 'New Year’s Eve in Athens', q);
  for (const q of ['παραμονή Πρωτοχρονιάς στην Αθήνα', 'συναυλία παραμονή πρωτοχρονιάς Σύνταγμα', 'ποιος τραγουδάει στο Σύνταγμα παραμονή πρωτοχρονιάς;']) assert.equal(at(q), 'Παραμονή Πρωτοχρονιάς στην Αθήνα', q);
  assert.equal(at('παραμονή πρωτοχρονιάς θεσσαλονίκη'), 'Παραμονή Πρωτοχρονιάς στη Θεσσαλονίκη'); assert.match(at('πρωτοχρονιά στο Νιάρχος'), /Νιάρχος$/); assert.match(at('πρωτοχρονιά στο πεδίον του άρεως'), /Άρεως$/);
  for (const q of ["times square new year's eve tickets", "do you need tickets for times square new year's eve", "new year's eve nyc"]) assert.equal(at(q), 'New Year’s Eve in Times Square', q);
  for (const q of ['london fireworks', "new year's eve london without a ticket", 'πυροτεχνήματα Λονδίνο']) assert.match(at(q), /London|Λονδίνο/, q);
  // Without a city it is about Greece only for somebody there, and then with both cities.
  assert.equal(at('πού να πάω παραμονή πρωτοχρονιάς'), null); assert.equal(at('πού να πάω παραμονή πρωτοχρονιάς', 'GR'), 'Παραμονή Πρωτοχρονιάς στην Αθήνα'); assert.match(newyear('εκδηλώσεις πρωτοχρονιάς', DAY, 'GR').lines.at(-1), /^Θεσσαλονίκη/);
  for (const q of ["new year's eve in athens", 'london fireworks', "new year's eve times square"]) { assert.ok(at(q, '', NIGHT)); assert.equal(at(q, '', '2027-01-01'), null, q); }
  for (const q of ['what time is new year in athens', "new year's eve weather athens", 'chinese new year london', 'greek new year athens', 'happy new year', 'τι ώρα αλλάζει ο χρόνος στη νέα υόρκη', 'new year in tokyo', 'athens']) assert.equal(at(q), null, q);
  assert.equal(instant('new year in tokyo', DAY).kind, 'turn'); assert.equal(instant("new year's eve in athens", DAY).kind, 'basic');
});

test('resolutions, and a tree after the holidays', () => {
  for (const q of ["new year's resolutions", 'new year resolution ideas', "how to keep new year's resolutions", 'good resolutions for 2027', '2027 goals']) assert.match(whole(newyear(q, DAY, '')).ask, /resolutions/, q);
  for (const q of ['στόχοι για το 2027', 'αποφάσεις για τη νέα χρονιά', 'στόχοι νέας χρονιάς']) assert.match(whole(newyear(q, DAY, '')).ask, /^Στόχοι/, q);
  for (const q of ['resolution', 'screen resolution', 'στόχοι', 'goals', 'un resolution 242']) assert.equal(newyear(q, DAY, ''), null, q);
  const tree = (q, home) => whole(newyear(q, DAY, home)).ask; assert.match(tree('how to recycle a christmas tree', 'US'), /United States$/); assert.match(tree('christmas tree disposal', 'GB'), /United Kingdom$/); assert.match(tree('christmas tree collection', 'GR'), /Greece$/); assert.match(tree('how to recycle a christmas tree in the uk', 'US'), /United Kingdom$/);
  for (const q of ['πού πετάω το χριστουγεννιάτικο δέντρο', 'ανακύκλωση χριστουγεννιάτικων δέντρων', 'τι κάνω το χριστουγεννιάτικο δέντρο μετά τις γιορτές']) assert.match(tree(q, ''), /^Το φυσικό/, q);
  for (const q of ['christmas tree', 'when to take down the christmas tree', 'πότε ξεστολίζουμε το χριστουγεννιάτικο δέντρο', 'how tall is the christmas tree']) assert.equal(newyear(q, DAY, 'US'), null, q);
});

test('what a buyer may ask for, by country', () => {
  const at = (q, home = '') => { const a = rights(q, home); return a && whole(a).ask; };
  for (const q of ['how to return a gift without a receipt', 'can i exchange a gift without a receipt', 'christmas returns', 'gift returns', 'how long do i have to return christmas gifts']) { assert.equal(at(q), 'Returning a gift', q); assert.equal(at(q, 'US'), 'Returning a gift, United States', q); assert.equal(at(q, 'DE'), 'Returning a gift, European Union', q); }
  for (const q of ['αλλαγή δώρου χωρίς απόδειξη', 'πώς αλλάζω ένα δώρο', 'μέχρι πότε αλλάζω δώρα;', 'επιστροφή δώρου']) { assert.equal(at(q, 'GR'), 'Αλλαγή δώρου, Ελλάδα και ΕΕ', q); assert.equal(at(q, 'GB'), 'Αλλαγή δώρου, Ηνωμένο Βασίλειο', q); }
  for (const q of ['return online order', 'right of withdrawal', '14 day return policy eu', 'δικαίωμα υπαναχώρησης', 'επιστροφή προϊόντος από eshop', 'επιστροφή αγοράς από internet', 'επιστροφή χρημάτων από αγορά στο internet', 'αγορά από ίντερνετ επιστροφή χρημάτων']) assert.match(at(q), /online|διαδίκτυο/, q);
  for (const q of ['legal guarantee eu', 'faulty goods', 'πόσα χρόνια εγγύηση έχουν τα κινητά', 'ελαττωματικό προϊόν τι κάνω']) assert.match(at(q), /faulty|ελαττωματικό/, q);
  assert.equal(rights('refund rights uk').ask, 'Returning something bought in a shop, United Kingdom'); assert.equal(rights('return online order', 'GB').answer, '14 days, without a reason'); assert.equal(rights('return online order', 'US').answer, 'The store decides');
  // America has no guarantee of its own here, so nothing is said for it.
  assert.equal(rights('legal guarantee usa'), null); assert.match(rights('faulty goods', 'US').lines[0], /^European Union: /);
  for (const q of ['return policy', 'amazon return policy', 'gift ideas', 'loan guarantee', 'εγγύηση ενοικίου', 'επιστροφή χρημάτων', 'επιστροφή φόρου', 'tax return', 'return of the king', 'δώρο χριστουγέννων', 'αλλαγή λαδιών', 'gift tax']) assert.equal(rights(q), null, q);
});

test('supermoons are the ones of the published lists, and a blue moon is the second of a month', () => {
  // EarthSky and Almanac.com, both after Fred Espenak, with the distances in km.
  const iso = x => new Date(x.at).toISOString().slice(0, 10); assert.deepEqual(supermoons(2026).map(iso), ['2026-01-03', '2026-11-24', '2026-12-24']); assert.deepEqual(supermoons(2027).map(iso), ['2027-01-22', '2027-02-20']);
  for (const [i, km] of [357644, 363306].entries()) assert.ok(Math.abs(supermoons(2027)[i].km - km) < 300);
  // The scores that icalendrier.fr gives for the two are 99.26% and 94.81%.
  assert.ok(Math.abs(close(supermoons(2027)[0].at).part - .9926) < .01); assert.equal(fullMoons(2027).length, 12); assert.equal(fullMoons(2026).length, 13);
  // Wikipedia: 31 May 2026 at 08:44, 31 December 2028 at 16:48, 30 September 2031 at 18:56, by the clock of Greenwich.
  let ms = Date.UTC(2026, 0, 1); for (const want of ['2026-05-31T08:4', '2028-12-31T16:4', '2031-09-30T18:5']) { ms = blueMoon(ms).at; assert.ok(new Date(ms).toISOString().startsWith(want), want); }
  const now = Date.UTC(2026, 11, 26), at = (q, zone = 'Europe/Athens') => supermoon(q, now, zone); assert.equal(whole(at('next supermoon')).answer, 'Friday 22 January 2027'); assert.equal(whole(at('πότε είναι η επόμενη υπερπανσέληνος;')).answer, 'Παρασκευή 22 Ιανουαρίου 2027'); assert.equal(whole(at('supermoon 2027')).answer, '2');
  assert.match(at('supermoon 2027').lines[1], /21 February/); assert.match(at('supermoon 2027', 'America/New_York').lines[1], /20 February/); assert.equal(whole(at('blue moon 2027')).answer, 'None'); assert.equal(whole(at('blue moon')).answer, 'Sunday 31 December 2028');
  assert.equal(whole(at('first full moon of 2027')).answer, 'Friday 22 January 2027'); assert.equal(whole(at('πρώτη πανσέληνος του 2027')).answer, 'Παρασκευή 22 Ιανουαρίου 2027'); assert.match(at('first full moon of the year').ask, /2027/); for (const q of ['once in a blue moon', 'full moon', 'blue moon lyrics', 'new moon 2027', 'moon']) assert.equal(at(q), null, q);
});

test('what 2027 brings in Greece', () => {
  const at = (q, day = DAY) => { const a = citizen(q, day); return a && whole(a).answer; };
  for (const q of ['αύξηση συντάξεων 2027', 'πόσο αυξάνονται οι συντάξεις', 'αυξήσεις συντάξεων από 1 ιανουαρίου 2027']) assert.equal(at(q), '+2,9%', q); assert.equal(at('αύξηση σύνταξης 800 ευρώ'), '823,20 €'); assert.equal(at('greek pensions increase 2027'), '2.9% more');
  for (const q of ['κατώτατος μισθός 2027', 'πότε αυξάνεται ο κατώτατος μισθός', 'κατώτατος μισθός από 1 απριλίου', 'minimum wage greece 2027']) { assert.match(at(q), /920.*960/, q); assert.equal(at(q, '2027-04-01'), null, q); } assert.equal(at('κατώτατος μισθός'), null);
  assert.match(at('παράταση τέλη κυκλοφορίας'), /24 Δεκεμβρίου/); assert.equal(at('παράταση τέλη κυκλοφορίας', '2027-01-01'), null);
  for (const q of ['τι αλλάζει το 2027', 'τι αλλάζει από 1 ιανουαρίου 2027', 'αλλαγές στη φορολογία 2027', 'what changes in greece in 2027']) assert.match(at(q), /Pensions|Συντάξεις/, q); for (const q of ['τι αλλάζει', 'αλλαγές 2026', 'αλλαγή ώρας 2027']) assert.equal(at(q), null, q);
  // Take-home pay in the text: 771.67 now, and with the insurance half a point lower about 803 and 836.
  assert.ok(Math.abs(net(920).net - 771.67) < .01); assert.equal(Math.round(960 * (1 - .1287)), 836); const taxable = 960 * (1 - .1287); assert.equal(Math.round(taxable - tax(taxable * 14) / 14), 803);
});

test('three children pay nothing on the first 20,000 euros of 2027', () => {
  assert.deepEqual(rates(3, 40, 2027), [0, 0, 20, 34, 39, 44]); assert.deepEqual(rates(3), [9, 9, 20, 34, 39, 44]); assert.deepEqual(rates(2, 40, 2027), rates(2));
  // ERT News: with 30,000 euros a year an employee with three children pays 1,020 instead of 2,820.
  assert.equal(Math.round(tax(30000, { kids: 3 })), 2820); assert.equal(Math.round(tax(30000, { kids: 3, year: 2027 })), 1020);
  assert.deepEqual([0, 1, 2].map(kids => free({ kids })), [8633, 10000, 11375]); for (const kids of [0, 1, 2, 3, 4, 5]) for (const year of [2026, 2027]) { const v = free({ kids, year }); assert.ok(tax(v - 2, { kids, year }) < .001 && tax(v + 2, { kids, year }) > 0, `${kids} ${year}`); }
  assert.match(pay('αφορολόγητο', DAY).answer, /8\.633/); assert.match(pay('αφορολόγητο με 3 παιδιά', DAY).answer, /2026.*2027/); assert.match(pay('νέο αφορολόγητο 2027 τριτέκνων', DAY).answer, /25\.36/); assert.equal(pay('αφορολόγητο γονικής παροχής', DAY), null); assert.match(pay('φορολογική κλίμακα 2027', DAY).ask, /2027/);
  const after = q => pay(q, '2027-01-10').answer, before = q => pay(q, DAY).answer; assert.notEqual(after('2000 μικτά σε καθαρά με 3 παιδιά'), before('2000 μικτά σε καθαρά με 3 παιδιά')); assert.equal(after('2000 μικτά σε καθαρά με 2 παιδιά'), before('2000 μικτά σε καθαρά με 2 παιδιά'));
});

test('older answers that now know more words', () => {
  assert.equal(uslimits('standard deduction 2027', DAY, 'GR').answer, '$16,600'); assert.equal(uslimits('tax brackets 2027', DAY, 'GR').answer, '10% to 37%'); assert.equal(uslimits('tax brackets', DAY, 'GR'), null);
  for (const q of ['how to open champagne', 'how to open a champagne bottle without spilling', 'πώς ανοίγω σαμπάνια']) whole(chores(q)); assert.equal(chores('how to open a bottle of water'), null);
  for (const q of ['why do spanish eat 12 grapes', '12 grapes new year', '12 grapes under the table', 'γιατί τρώνε 12 ρώγες σταφύλι', 'γιατί τρώνε σταφύλια την πρωτοχρονιά']) assert.match(yule(q, DAY).ask, /grapes|ρώγες/, q); for (const q of ['grapes', 'grapes calories', 'σταφύλια']) assert.equal(yule(q, DAY), null, q);
  assert.equal(turns('what time zone celebrates new year first', DAY).ask, 'first'); assert.equal(signs('what year is 2027 in chinese zodiac', DAY).y, 2027);
  for (const q of ['how to store leftover turkey', 'best way to store cooked chicken', 'how long do christmas leftovers last']) assert.equal(kitchen(q)?.answer, '3 to 4 days', q); assert.match(kitchen('πώς φυλάω το μαγειρεμένο φαγητό').answer, /3 έως 4/);
});
