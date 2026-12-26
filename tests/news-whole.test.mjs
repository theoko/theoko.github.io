// Questions about the whole list of Greece News Sites and about one site over two years. The list here is made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { ranked } from '../greece-news-sites/logic.js';
import { fits, say } from '../greece-news-sites/ask.js';

const M = 24, same = c => c.repeat(M), site = (domain, name, codes, { year = 0, world = 0, from = 's' } = {}) => [domain, name, year, from, codes, world];
const DATA = { updated: '2026-12-24T04:40Z', rules: 3, month: '2026-11', months: Array.from({ length: M }, (_, i) => new Date(Date.UTC(2024, 11 + i, 1)).toISOString().slice(0, 7)), sites: [
  site('protomade.gr', 'Proto Fyllo', same('1'), { world: 1 }), site('imerologio.gr', 'Imerologio', same('1'), { year: 1921, world: 2 }), site('foniton.gr', 'Foni Ton', '1'.repeat(23) + '2', { world: 2 }), site('neakritimade.gr', 'Nea Kriti Made', same('2')), site('chanianewsmade.gr', 'chanianewsmade.gr', same('3')), site('epirusmade.gr', 'Epirus Made', '3'.repeat(23) + '2'),
  site('sportmade.gr', 'Sport Made', same('2'), { world: 3 }), site('goalmade.gr', 'Goal Made', '2'.repeat(12) + '3'.repeat(12)), site('moneymade.gr', 'Money Made', '3'.repeat(12) + '1'.repeat(12)), site('goneby.gr', 'Gone By', '4'.repeat(10) + '0'.repeat(14)), site('skai.gr', 'SKAI', same('1'), { world: 2 }), site('ert.gr', 'ERT', same('2')), site('radiomade.gr', 'Radio Made', same('4')), site('ekathimerini.com', 'Kathimerini English', same('4')),
] };
const ALL = ranked(DATA), look = (text, o = {}) => fits(ALL, { ...o, text }), names = (text, o) => look(text, o).rows.map(r => r.name), full = text => say(ALL, DATA, look(text)), told = text => full(text)?.lines.join(' ') ?? null;

test('which place has the most sites, the fewest, or none', () => {
  const r = full('which region has the most news sites?'); assert.match(r.lines[0], /^Crete has the most: 2 of 3 local sites\.$/); assert.deepEqual(r.table.list, [['Crete', 2, 0, 'Nea Kriti Made'], ['Epirus', 1, 0, 'Epirus Made']]); assert.equal(full('sites by region').table.list.length, 2);
  assert.match(told('which region has the fewest?'), /^Epirus has the fewest: 1 of 3/); assert.match(told('ποια περιφέρεια έχει τα περισσότερα;'), /^Τα περισσότερα: Κρήτη, 2 από τα 3 τοπικά sites\./); assert.equal(full('ποια περιφέρεια έχει τα λιγότερα;').table.list[0][0], 'Ήπειρος', 'the name on its own, not as it follows "στην"');
  assert.match(told('ποιος νομός δεν έχει site;'), /^Η λίστα δεν έχει κανένα site για: .*Μύκονο/); assert.match(told('which island has the most sites?'), /^Crete has the most: 2/); assert.match(told('which town has the most papers?'), /^Chania has the most: 1 of 3/);
});
test('two places or two subjects next to each other', () => {
  for (const s of ['Crete vs Epirus', 'Κρήτη ή Ήπειρος']) assert.deepEqual(names(s), ['Epirus Made', 'Nea Kriti Made', 'chanianewsmade.gr'].sort((a, b) => ALL.findIndex(r => r.name === a) - ALL.findIndex(r => r.name === b)), s); assert.match(told('Crete vs Epirus'), /^Crete has more: 2 sites, and Epirus 1\.$/); assert.match(told('Κρήτη ή Ήπειρος'), /^Περισσότερα: Κρήτη, με 2 sites\. Ήπειρος: 1\.$/);
  assert.match(told('is sport more popular than business?'), /^Sport has more: 2 sites, and Business 1\./); assert.match(told('Thessaloniki vs Crete') ?? '', /^Crete has more: 2 sites, and Thessaloniki 0\./); assert.equal(full('imerologio or proto fyllo').picks.length, 2, 'two names are still two names');
});
test('what is read most, by subject, and which subject moved', () => {
  const r = full('what do Greeks read most?'); assert.match(r.lines[0], /^News of every kind: 3 of its 8 sites .* Of the subjects, Business comes first with 1 of 1\.$/); assert.deepEqual(r.table.list.map(x => x[0]), ['News of every kind', 'Business', 'Local news', 'Sport']); assert.match(told('τι διαβάζουν οι Έλληνες;'), /^Κάθε είδους ειδήσεις: 3 από τα 8/);
  assert.match(told('which subject grew the most?'), /^Business went up the most: 1 site in a higher group/); assert.match(told('ποιο θέμα έπεσε περισσότερο;'), /^Μεγαλύτερη πτώση: (?:Αθλητικά|Κάθε είδους ειδήσεις), με 0 sites σε υψηλότερη ομάδα από πέρσι και 1 σε χαμηλότερη/);
});
test('sites like one, and why one stands where it does', () => {
  const l = full('παρόμοια με το Ημερολόγιο'); assert.match(l.lines[0], /^Πιο κοντά στη σειρά με Imerologio, για όλη τη χώρα/); assert.equal(l.picks[0].name, 'Imerologio'); assert.ok(!look('alternatives to imerologio').rows.some(r => r.name === 'Imerologio'));
  assert.match(told('why is proto fyllo first?'), /^Proto Fyllo is number 1\. .*every time\. No other site has better numbers\.$/); assert.match(told('why is Goal Made so low?'), /^Goal Made is number \d+\. .*not once\. Proto Fyllo, which comes first, stood higher/); for (const s of ['γιατί είναι πρώτο το Πρώτο Φύλλο;', 'γιατί το Πρώτο Φύλλο είναι πρώτο;']) assert.match(told(s), /^Proto Fyllo: θέση 1\./, s); assert.match(told('why is imerologio not first?'), /worldwide report\.$/);
});
test('the two years of one site in words', () => {
  assert.match(told('imerologio history'), /^Imerologio: in the top 1,000 in all 24 months, from December 2024 to November 2026\.$/); assert.match(told('πώς πήγε το Ημερολόγιο πέρσι;'), /στα πρώτα 1\.000 και στους 24 μήνες, από τον Δεκέμβριο του 2024 ως τον Νοέμβριο του 2026/);
  assert.equal(told('history of Goal Made'), 'Goal Made: at its best in the top 5,000, in 12 of 24 months, the last time in November 2025. At its lowest in the top 10,000, in 12 months. Now in the top 10,000, and a year ago in the top 5,000.'); assert.match(told('ιστορικό του goneby.gr'), /Τώρα έξω από την έκθεση, και πριν από έναν χρόνο έξω από την έκθεση|Τώρα έξω από την έκθεση, όπως/);
});
test('what is gone, what never moved, what came into a group and left it', () => {
  const g = full('which sites closed?'); assert.deepEqual(names('ποια έκλεισαν;'), ['Gone By']); assert.match(g.lines.join(' '), /^1 site of the list is not in the report of November 2026\. The report does not say why/); assert.deepEqual(g.table.list, [['Gone By', 'September 2025']]); assert.match(told('closed sites in Crete'), /^All sites in Crete are in the report/);
  assert.deepEqual(names('always in the top 1,000').sort(), ['Imerologio', 'Proto Fyllo', 'SKAI']); assert.deepEqual(names('ποια είναι πάντα στα πρώτα 1000;'), names('always in the top 1000')); assert.ok(!names('which sites never changed?').includes('Goal Made')); assert.match(told('most stable sites'), /never left their group in 24 months: 3 in the top 1,000/);
  assert.deepEqual(names('new in the top 1000'), ['Money Made']); assert.deepEqual(names('what left the top 1,000'), ['Foni Ton']); assert.match(told('what left the top 1,000'), /^1 site was in the top 1,000 a year ago and is not now: Foni Ton\.$/); assert.match(told('new in the top 1000 in Crete'), /^No site in Crete came into the top 1,000 in a year\.$/);
});
test('the last month, and who moved the most in a year', () => {
  assert.deepEqual(names('what changed last month?').sort(), ['Epirus Made', 'Foni Ton']); assert.match(told('τι άλλαξε τον τελευταίο μήνα;'), /^Τον Νοέμβριο του 2026: 1 site σε υψηλότερη ομάδα από ό,τι τον Οκτώβριο του 2026, και 1 σε χαμηλότερη\. Πάνω: Epirus Made\. Κάτω: Foni Ton\./); assert.deepEqual(names('what fell last month'), ['Foni Ton']);
  assert.match(told('who went up the most?'), /^Money Made went up the most in a year: from the top 10,000 to the top 1,000\.$/); assert.match(told('η μεγαλύτερη πτώση'), /σε έναν χρόνο: Gone By, από τα πρώτα 1\.000\.000 έξω από την έκθεση\. Μετά: Goal Made\.$/); assert.match(told('which sport site fell the most'), /^Sport: Goal Made went down/); assert.equal(full('who went up the most?').changed, true);
});
test('a number in the order, with those that share it, and the last', () => {
  assert.match(told('what is number 1?'), /^Number 1: Proto Fyllo\.$/); for (const s of ['second most popular site', 'ποιο είναι δεύτερο;', 'number 3']) assert.deepEqual(names(s).sort(), ['Imerologio', 'SKAI'], s); assert.match(told('number 3'), /^Places 2 and 3 are shared by 2 sites: Imerologio and SKAI\./); assert.match(told('number 99'), /^The list has only 14 sites\.$/); assert.match(told('second in Crete'), /^Number 2 in Crete: chanianewsmade\.gr\.$/); assert.match(told('the smallest news site'), /^Last by the average of twelve months: .*not in the report at all\.$/);
});
test('channels, stations, English, and what the list does not know', () => {
  assert.deepEqual(names('tv channels').sort(), ['ERT', 'SKAI']); assert.deepEqual(names('public tv'), ['ERT']); assert.deepEqual(names('ραδιόφωνα'), ['Radio Made']); assert.deepEqual(names('news in english'), ['Kathimerini English']); assert.deepEqual(names('skai tv'), ['SKAI']); assert.equal(told('skai tv'), null); assert.match(told('women magazines'), /does not know which sites have a printed paper/); assert.match(told('πολιτικά νέα'), /^Η λίστα δεν έχει ξεχωριστό θέμα για τα πολιτικά ή τα διεθνή\. Αυτά τα \d+ είναι για όλη τη χώρα/);
  assert.match(told('which sites are read abroad?'), /^Highest in the worldwide report, in the top 1,000: Proto Fyllo\. That report counts everybody/); assert.match(told('imerologio worldwide'), /^Imerologio: in the top 5,000 worldwide, and in the top 1,000 in Greece\./); assert.match(told('when was it last updated?'), /^The newest month here is November 2026\. It was collected on December 24, 2026\./); assert.match(told('κάθε πότε ανανεώνεται;'), /Νοέμβριος του 2026\. Μαζεύτηκε στις 24 Δεκεμβρίου 2026\./); assert.equal(full('download the list').saved, true); assert.match(told('is it exact?'), /in groups and without visitor counts/);
});
test('a number with a comma, and a choice of place that was made before', () => {
  assert.deepEqual(names('top 1,000'), names('top 1000')); assert.deepEqual(names('which sites never changed?', { place: 'Crete' }), ['Nea Kriti Made', 'chanianewsmade.gr']);
});
test('every name and every address of the real list is still found as itself, and a place and a subject too', () => {
  const real = JSON.parse(readFileSync(new URL('../data/greek-news/index.json', import.meta.url), 'utf8')), all = ranked(real); for (const r of all) for (const s of [r.name, r.domain]) { const f = fits(all, { text: s }); assert.ok(f.rows.includes(r) && !f.q.big, s); }
  for (const s of ['Κρήτη', 'Volos and Magnesia', 'αθλητικά', 'local', 'news', 'press', 'nea', 'thess']) assert.ok(!fits(all, { text: s }).q.big, s);
});
test('an answer in Greek has no English sentence', () => { for (const s of ['ποια περιφέρεια έχει τα περισσότερα;', 'τι διαβάζουν οι Έλληνες;', 'ποια έκλεισαν;', 'ποια δεν άλλαξαν;', 'παρόμοια με το Ημερολόγιο', 'γιατί είναι πρώτο το Πρώτο Φύλλο;', 'ιστορικό του goalmade.gr', 'κανάλια', 'ραδιόφωνα', 'νέα στα αγγλικά', 'περιοδικά', 'δεύτερο στην Κρήτη', 'ποια διαβάζονται στο εξωτερικό;', 'ποιο ανέβηκε περισσότερο;', 'το πιο μικρό', 'νέα στα πρώτα 1000']) { const f = full(s); assert.ok(f, s); assert.doesNotMatch(f.lines.join(' ') + JSON.stringify(f.table?.head || ''), /\b(?:the|and|of|is|are|with|not|more|in)\b/, s); } });
