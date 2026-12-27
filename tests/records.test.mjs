import { test } from 'node:test'; import assert from 'node:assert/strict';
import { records } from '../tsearch/records.js'; import { TOPS } from '../tsearch/records-more.js'; import { basics } from '../tsearch/basics.js'; import { instant } from '../tsearch/instant.js';
const each = l => { for (const [q, answer, more] of l) { const v = records(q); assert.ok(v, q); assert.equal(v.answer, answer, q); if (more) assert.match(v.lines.join(' '), more, q); assert.match(v.source[1], /^https:\/\//, q); } };

test('records of the world, in English', () => each([['largest country in the world', 'Russia', /17\.1 million/], ['smallest country', 'Vatican City'], ['most populous country', 'India'], ['which country has the most people', 'India'], ['which country has the longest coastline', 'Canada'], ['largest city in the world', 'Jakarta', /Tokyo/], ['largest ocean', 'The Pacific'], ['what is the deepest lake in the world?', 'Lake Baikal'], ['longest river', 'The Nile', /Amazon/], ['highest mountain', 'Mount Everest'], ['largest desert', 'Antarctica', /Sahara/], ['largest hot desert', 'The Sahara'], ['tallest building in the world', 'Burj Khalifa'], ['highest temperature ever recorded', '56.7 °C'], ['coldest place on earth', 'Antarctica'], ['most spoken language', 'English'], ['fastest animal', 'The peregrine falcon'], ['fastest land animal', 'The cheetah'], ['fastest animal on land', 'The cheetah'], ['largest animal', 'The blue whale'], ['largest land animal', 'The African elephant'], ['tallest animal', 'The giraffe'], ['largest bird', 'The ostrich'], ['longest living animal', 'The Greenland shark']]));
test('records of the world, in Greek', () => each([['ποια είναι η μεγαλύτερη χώρα του κόσμου;', 'Ρωσία'], ['μικρότερη χώρα στον κόσμο', 'Βατικανό'], ['ποια χώρα έχει τον μεγαλύτερο πληθυσμό', 'Ινδία'], ['μεγαλύτερη πόλη στον κόσμο', 'Τζακάρτα'], ['το πιο ψηλό κτίριο στον κόσμο', 'Μπουρτζ Χαλίφα'], ['ψηλότερο βουνό του κόσμου', 'Έβερεστ'], ['βαθύτερη λίμνη', 'Βαϊκάλη'], ['βαθύτερο σημείο της θάλασσας', 'Τσάλεντζερ Ντιπ'], ['ποιο είναι το πιο γρήγορο ζώο', 'Πετρίτης (γεράκι)'], ['μεγαλύτερο ζώο', 'Γαλάζια φάλαινα'], ['υψηλότερη θερμοκρασία που έχει καταγραφεί', '56,7 °C'], ['ποια γλώσσα ομιλείται περισσότερο στον κόσμο', 'Αγγλικά']]));
test('records of Greece', () => each([['largest island in Greece', 'Crete'], ['μεγαλύτερο νησί της Ελλάδας', 'Κρήτη'], ['ψηλότερο βουνό της Ελλάδας', 'Όλυμπος'], ['μεγαλύτερος ποταμός της Ελλάδας', 'Αλιάκμονας'], ['μεγαλύτερη λίμνη στην Ελλάδα', 'Τριχωνίδα'], ['largest city in Greece', 'Athens']]));
test('a narrower question is left to the pages', () => {
  for (const q of ['largest state', 'largest cities in Europe', 'μεγαλύτερες πόλεις της Ευρώπης', 'deepest lake in Europe', 'largest ship in the world', 'largest company in the world', 'largest bank', 'smallest city', 'largest dog', 'tallest horse', 'tallest man in Greece', 'fastest car in Greece', 'longest day', 'longest word', 'largest planet', 'highest score', 'fastest way to learn Greek', 'lowest temperature in Athens', 'largest city in Greece by the sea', 'big city life', 'tallest building in Patras', 'μεγαλύτερη ομάδα', 'μεγαλύτερες τράπεζες', 'largest', 'country']) assert.equal(records(q), null, q);
  assert.equal(instant('largest planet', '2026-12-24').kind, 'planet');
});
test('small facts of this round', () => {
  for (const [q, a] of [['how many chromosomes do humans have', '46'], ['πόσα χρωμοσώματα έχει ο άνθρωπος', '46'], ['how many chambers does the heart have', '4'], ['πόσες κοιλότητες έχει η καρδιά', '4'], ['how to boil an egg', '3 to 4 minutes soft, 5 medium, 8 hard'], ['πόση ώρα βράζει το αυγό', '3 με 4 λεπτά μελάτο, 5 μέτριο, 8 σφιχτό']]) assert.equal(basics(q)?.answer, a, q);
  for (const q of ['boiling eggs', 'βραστά αυγά', 'heart', 'chromosomes', 'egg']) assert.equal(basics(q), null, q);
});
test('records of a part of the world, and what stands second or third', () => {
  each([['largest country in Africa', 'Algeria', /2,381,741\u00a0km².*DR Congo/], ['smallest country in Europe', 'Vatican City'], ['highest mountain in Europe', 'Mount Elbrus'], ['longest river in Europe', 'The Volga'], ['highest mountain in Africa', 'Kilimanjaro'], ['second largest country in the world', 'Canada'], ['what is the second highest mountain in the world', 'K2']]);
  each([['μεγαλύτερη χώρα της Αφρικής', 'Αλγερία'], ['ψηλότερο βουνό της Ευρώπης', 'Ελμπρούς'], ['μεγαλύτερος ποταμός της Ευρώπης', 'Βόλγας'], ['δεύτερο ψηλότερο βουνό της Ελλάδας', 'Σμόλικας']]);
  for (const q of ['fastest car', 'tallest building in Greece', 'oldest tree', 'παλιότερο πανεπιστήμιο στην Ελλάδα', 'μεγαλύτερη γέφυρα στην Ελλάδα']) assert.ok(records(q), q);
  assert.equal(records('3 largest countries in the world').answer, 'Russia, Canada, China');
});
test('the rows of the parts of the world stand in order and are said in both languages', () => {
  const size = v => { const m = /([\d.,]+)(?: (million|billion|trillion))?/.exec(v); return m ? Number(m[1].replace(/,/g, '')) * ({ million: 1e6, billion: 1e9, trillion: 1e12 }[m[2]] || 1) : null; }, names = [];
  for (const [places, by, kind, , list, source] of TOPS) {
    assert.match(source[1], /^https:\/\//); names.push(...list.filter(x => x[0] !== x[1]).map(x => x[1]));
    const n = list.map(x => size(x[2])), right = [...n].sort((a, b) => (/small|few/.test(by) ? a - b : b - a)); if (n.every(x => x != null) && by !== 'old') assert.deepEqual(n, right, `${places} ${by} ${kind}`);
  }
  for (const x of names) assert.match(x, /[Α-ΩΆ-Ώα-ωά-ώ]/, x);
});
