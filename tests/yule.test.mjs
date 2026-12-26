import test from 'node:test';
import assert from 'node:assert/strict';
import { yule } from '../tsearch/yule.js';
import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-24', of = (q, zone = 'Europe/Athens') => yule(q, NOW, zone), a = (q, zone) => of(q, zone)?.answer ?? null;
test('the vasilopita: what it is, when it is cut and for whom', () => {
  for (const q of ['με ποια σειρά κόβουμε τη βασιλόπιτα', 'πώς κόβεται η βασιλόπιτα;', 'σειρά βασιλόπιτας', 'βασιλόπιτα σειρά']) assert.match(a(q), /^Χριστός, Παναγία, Άγιος Βασίλης, σπίτι/, q);
  assert.match(a('in what order do you cut the vasilopita'), /^For Christ, the Virgin Mary/); assert.match(a('πότε κόβουμε τη βασιλόπιτα'), /αλλαγή του χρόνου/); assert.match(a('what is vasilopita'), /coin inside/); assert.match(a('βασιλόπιτα'), /φλουρί/);
});
test('the wise men have names from tradition, and the Gospel gives no number', () => {
  for (const q of ['three wise men names', 'names of the 3 wise men', 'who were the three kings']) assert.equal(a(q), 'Melchior, Caspar and Balthazar', q); assert.equal(a('πώς λέγονταν οι τρεις μάγοι'), 'Μελχιόρ, Γκασπάρ και Βαλτάσαρ');
  assert.match(of('three wise men names').lines.join(' '), /no names and no number/); assert.equal(a('what did the wise men bring'), 'Gold, frankincense and myrrh'); assert.equal(a('τα δώρα των μάγων'), 'Χρυσός, λιβάνι και σμύρνα'); assert.equal(a('how many wise men were there'), 'The Gospel gives no number');
});
test('when the tree comes down, the twelve days and Epiphany', () => {
  for (const q of ['when do you take down the christmas tree', 'when to take down christmas decorations', 'when should i take my tree down']) assert.equal(a(q), 'After Epiphany, January 6', q); for (const q of ['πότε ξεστολίζουμε το δέντρο', 'μέχρι πότε κρατάμε το χριστουγεννιάτικο δέντρο']) assert.equal(a(q), 'Μετά τα Θεοφάνια, στις 6 Ιανουαρίου', q);
  assert.equal(a('twelve days of christmas'), 'December 25 to January 5'); assert.match(a('what is epiphany'), /baptism of Christ.*wise men/); assert.match(a('τι γιορτάζουμε τα φώτα'), /βάπτιση/);
});
test('the customs of Greece, one by one and together', () => {
  assert.match(a('ποδαρικό'), /πρώτος στο σπίτι/); assert.match(a('γιατί σπάμε το ρόδι'), /τύχη/); assert.match(a('καλικάντζαροι'), /Φώτων/); assert.match(a('τι είναι το χριστόψωμο'), /σταυρό/); assert.match(a('κρεμμύδα πρωτοχρονιά'), /γούρι/);
  for (const q of ['έθιμα πρωτοχρονιάς', 'πρωτοχρονιάτικα έθιμα', 'παραδόσεις πρωτοχρονιάς στην Ελλάδα']) assert.match(a(q), /^Βασιλόπιτα, ποδαρικό/, q); for (const q of ['έθιμα χριστουγέννων', 'χριστουγεννιάτικα έθιμα']) assert.match(a(q), /^Χριστόψωμο/, q);
  assert.match(a('greek new year traditions'), /^Vasilopita/); assert.match(a('how do greeks celebrate christmas'), /^Christopsomo/); assert.match(a('who brings presents in greece'), /January 1/);
});
test('the ball in Times Square on the clock of the visitor', () => {
  const l = (q, zone) => of(q, zone).lines[0]; assert.equal(a('what time does the ball drop'), '11:59 PM in New York'); assert.match(l('what time does the ball drop'), /On your clock: Friday, January 1 at 6:59 AM\.$/); assert.match(l('new years eve ball drop', 'America/Los_Angeles'), /Thursday, December 31 at 8:59 PM\.$/); assert.match(l('τι ώρα πέφτει η μπάλα στην Times Square'), /1 Ιανουαρίου στις 6:59 π\.μ\.$/);
  assert.ok(!/your clock/.test(of('ball drop time', 'America/New_York').lines.join(' ')));
});
test('nothing else is taken for a custom', () => { for (const q of ['christmas', 'vasilopita recipe', 'συνταγή βασιλόπιτα', 'christmas traditions', 'three kings', 'φώτα αυτοκινήτου', 'ball', 'names', 'δέντρο', 'gifts', 'christmas in greece']) assert.equal(of(q), null, q); });
test('every answer names a page it comes from, and both languages say the same number of lines', () => {
  for (const [en, el] of [['what is vasilopita', 'βασιλόπιτα'], ['podariko', 'ποδαρικό'], ['what is boxing day', 'τι είναι η boxing day'], ['why is christmas on december 25', 'γιατί γιορτάζουμε τα χριστούγεννα στις 25 δεκεμβρίου'], ['greek new year customs', 'έθιμα πρωτοχρονιάς'], ['greek christmas customs', 'έθιμα χριστουγέννων']]) { const x = of(en), y = of(el); assert.ok(x && y, en); assert.equal(x.lines.length, y.lines.length); assert.deepEqual(x.source, y.source); assert.match(x.source[1], /^https:/); assert.ok(!/[Α-ωά-ώ]/.test(x.answer + x.lines.join(''))); }
});
test('the search page shows them as a card', () => { for (const q of ['με ποια σειρά κόβουμε τη βασιλόπιτα', 'three wise men names', 'what time does the ball drop', 'έθιμα πρωτοχρονιάς']) assert.equal(instant(q, NOW)?.kind, 'basic', q); assert.match(instant('reindeer names', NOW).answer, /^8/); assert.equal(instant('reindeer', NOW), null); });
test('the coin, Christmas in January and what is done for luck elsewhere', () => {
  for (const q of ['who gets the coin in the vasilopita', 'what happens if you find the coin']) assert.match(of(q).answer, /luck for the year/, q); for (const q of ['πού πάει το φλουρί της βασιλόπιτας', 'ποιος παίρνει το φλουρί', 'τι σημαίνει το φλουρί στη βασιλόπιτα']) assert.match(of(q).answer, /τύχη/, q);
  for (const q of ['orthodox christmas', 'when is orthodox christmas', 'why do orthodox celebrate christmas january 7']) assert.match(of(q).answer, /^January 7 by the old calendar, December 25 in Greece/, q); assert.match(of('γιατί οι ρώσοι γιορτάζουν χριστούγεννα στις 7 ιανουαρίου').answer, /^7 Ιανουαρίου/);
  for (const q of ['new year superstitions', 'new year traditions around the world']) assert.match(of(q).answer, /^Grapes/, q); assert.match(of('έθιμα πρωτοχρονιάς σε άλλες χώρες').answer, /^Σταφύλια/); assert.match(of('new year traditions greece').answer, /^Vasilopita/);
  for (const q of ['coin', 'φλουρί', 'orthodox', 'superstitions']) assert.equal(yule(q, '2026-12-26'), null, q);
});
