// The news sites of Greece in tSearch: the questions, the places in both languages, the answer from the list, and the tool. The list here is made up, only the addresses of three places are read by the rules of the page.
import test from 'node:test'; import assert from 'node:assert/strict';
import { SUBJECTS, WHERE, answerPress, placeNamed, press } from '../tsearch/press.js';
import { placeOf } from '../greece-news-sites/logic.js';
import { instant } from '../tsearch/instant.js'; import { TOOLS, asker } from '../tsearch/ask.js';

const site = (domain, codes, name = domain, world = 0) => [domain, name, 0, 's', codes, world];
const DATA = { updated: '2026-12-24T04:40Z', rules: 3, month: '2026-11', months: Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2025, 11 + i, 1)).toISOString().slice(0, 7)), sites: [
  site('alphatest.gr', '111111111111', 'Alpha Test', 1), site('betatest.gr', '111111111111', 'Beta Test', 1), site('gammatest.gr', '111111111111', 'Gamma Test', 2), site('sportsmade.gr', '222222222222', 'Sports Made'), site('chanianewsmade.gr', '222222222222'), site('kritimade.gr', '333333333333', 'Kriti Made'), site('ierapetramade.gr', '333333333334'), site('prevezamade.gr', '444444444444'), site('syrosmade.gr', '444444444443'), site('agromade.gr', '333333333330', 'Agro Made'), site('volosmade.gr', '555555555555'),
] };
const ask = q => { const v = press(q); return v && answerPress(v, DATA); }, names = a => a.rows.map(r => r.name).join(', ');

test('the whole country', () => {
  for (const q of ['most visited news sites in Greece', 'top greek news sites', 'What are the most popular news websites in Greece?', 'τα πιο δημοφιλή ειδησεογραφικά site', 'ποια είναι τα μεγαλύτερα site ειδήσεων στην Ελλάδα;']) { const a = ask(q); assert.equal(names(a), 'Alpha Test, Beta Test, Gamma Test, chanianewsmade.gr, Sports Made, kritimade.gr'.replace('kritimade.gr', 'Kriti Made') + ', ierapetramade.gr, syrosmade.gr', q); assert.match(a.answer, /^Alpha Test (?:and|και) Beta Test$/); assert.equal(a.more, 2); assert.deepEqual(a.rows.slice(0, 4).map(r => r.rank), [1, 1, 3, 4]); }
  const five = ask('top 5 news sites in Greece'); assert.equal(five.rows.length, 5); assert.equal(five.month, 'November 2026'); assert.match(five.rows[0].group, /^in the top 1,000 of Greece$/); assert.equal(ask('greek news sites').answer, '');
  assert.match(ask('biggest greek newspaper').lines.join(' '), /not how many papers are sold/); assert.match(ask('μεγαλύτερες εφημερίδες').lines.join(' '), /όχι πόσα φύλλα πουλάει/); assert.doesNotMatch(five.lines.join(' '), /papers/);
  assert.match(ask('news in Greece').lines[0], /does not collect the news of the day/); assert.match(ask('ειδήσεις σήμερα').lines[0], /δεν μαζεύει τις ειδήσεις/);
});
test('a place, its region, and the region for a place without a site', () => {
  const c = ask('τοπικά νέα Χανιά'); assert.equal(names(c), 'chanianewsmade.gr'); assert.match(c.ask, /στα Χανιά/); assert.deepEqual(c.region, { name: 'Crete', n: 3 }); assert.deepEqual(c.lines, ['Στα πρώτα 5.000 της Ελλάδας.']);
  for (const q of ['local news Crete', 'Crete newspapers', 'news sites in Crete', 'εφημερίδες Κρήτης', 'νέα Κρήτης']) { const a = ask(q); assert.equal(names(a), 'chanianewsmade.gr, Kriti Made, ierapetramade.gr', q); assert.equal(a.region, null); }
  const i = ask('Ioannina news'); assert.equal(i.place, 'Epirus'); assert.equal(names(i), 'prevezamade.gr'); assert.ok(i.lines.includes('This is the whole region.')); const y = ask('Cyclades news'); assert.match(y.ask, /in the South Aegean/); assert.equal(names(y), 'syrosmade.gr');
  assert.equal(ask('news sites in Volos').place, 'Volos and Magnesia'); assert.equal(ask('νέα Φλώρινας'), null);
});
test('every place has its own words, and its name is one that the list knows', () => {
  const known = new Set(['thessaloniki', 'pella', 'pieria', 'veria', 'kilkis', 'serres', 'chalkidiki', 'larissa', 'volos', 'trikala', 'karditsa', 'thessalia', 'chania', 'rethymno', 'iraklio', 'ierapetra', 'crete', 'patras', 'agrinio', 'ilia', 'argolida', 'korinthos', 'arkadia', 'lakonia', 'kalamata', 'ioannina', 'preveza', 'artanews', 'thesprotia', 'epirus', 'kavala', 'dramanews', 'xanthi', 'komotini', 'evros', 'kozani', 'kastoria', 'florina', 'grevena', 'evia', 'viotia', 'lamia', 'fokida', 'karpenisi', 'corfu', 'kefalonia', 'zakynthos', 'lefkada', 'lesvos', 'chios', 'samos', 'limnos', 'rodos', 'kosnews', 'kalymnos', 'leros', 'karpathos', 'syros', 'naxos', 'paros', 'santorini', 'mykonos', 'milos', 'tinos', 'cyclades', 'dodecanese', 'attica'].flatMap(n => { const p = placeOf(`${n}.gr`); assert.ok(p, n); return [p.place, p.region]; }));
  for (const [name, en, gr, at] of WHERE) { assert.ok(known.has(name), name); assert.match(at, /^στ(?:ην?|ον?|α|ις) \p{Lu}/u, name); for (const word of en.split('|')) if (/^[a-z ]+$/.test(word)) assert.equal(press(`news sites in ${word}`)?.place, name, word); }
  for (const [q, place] of [['νέα Πάτρας', 'Achaea'], ['ειδήσεις Βόλου', 'Volos and Magnesia'], ['εφημερίδες Ηρακλείου', 'Heraklion'], ['τοπικά νέα Σέρρες', 'Serres'], ['νέα Κεντρικής Μακεδονίας', 'Central Macedonia'], ['νέα Δυτικής Μακεδονίας', 'Western Macedonia'], ['ειδήσεις στη Ρόδο', 'Rhodes'], ['νέα από την Κέρκυρα', 'Corfu'], ['Western Greece news', 'Western Greece']]) assert.equal(press(q)?.place, place, q);
});
test('a subject, and one site', () => {
  for (const [q, about] of [['greek health news sites', 'Health'], ['εκπαιδευτικά site', 'Education'], ['εκκλησιαστικά νέα', 'Church'], ['ειδήσεις για την αυτοδιοίκηση', 'Local government']]) assert.equal(press(q)?.about, about, q);
  assert.equal(names(ask('greek sports sites')), 'Sports Made'); assert.equal(names(ask('αθλητικά site')), 'Sports Made'); assert.match(ask('αθλητικά νέα').ask, /^Αθλητικά sites στην Ελλάδα/); assert.equal(ask('αγροτικά site'), null, 'the newest month does not have it'); assert.equal(ask('αθλητικά site Χανιά'), null);
  const a = ask('how popular is alphatest.gr'); assert.equal(a.answer, 'In the top 1,000 of Greece'); assert.match(a.lines.join(' '), /^Number 1 of the 11 news sites on the list, together with one other, by the average of twelve months\. In the top 1,000 worldwide\.$/); assert.match(ask('πόσο δημοφιλές είναι το www.gammatest.gr').lines[0], /^Νούμερο 3 από τα 11 ειδησεογραφικά sites της λίστας, με τον μέσο όρο/); assert.equal(ask('agromade.gr ranking').answer, 'Not in the report'); assert.equal(ask('how popular is example.com'), null);
});
test('a question about something else stays a search', () => {
  for (const q of ['news', 'νέα', 'τι νέα', 'local news', 'newspapers', 'εφημερίδα', 'news sites', 'Νέα Υόρκη', 'Νέα Ζηλανδία', 'New York newspapers', 'most visited sites in Greece', 'Crete', 'crete weather', 'Chania hotels', 'fake news', 'sports news', 'drama news', 'history of newspapers', 'νέα Φιλαδέλφεια', 'Greek mythology', 'greek islands', 'how popular is Messi', 'best beaches in Crete', 'Sparta', 'Rhodes']) assert.equal(press(q), null, q);
  assert.equal(instant('τοπικά νέα Χανιά', '2026-12-24').kind, 'press'); assert.equal(instant('weather Chania', '2026-12-24').kind, 'weather');
});
test('the assistant tool', async () => {
  const at = asker(async p => { assert.equal(p, 'greek-news/index.json'); return DATA; }), run = args => at.run('greek_news_sites', args); assert.ok(TOOLS.some(t => t.name === 'greek_news_sites')); assert.ok(SUBJECTS.includes('Sport'));
  assert.match(await run({ place: 'Crete' }), /^Local news sites in Crete, those that are opened most first:\n- chanianewsmade\.gr, number 4, in the top 5,000 of Greece\n- Kriti Made \(kritimade\.gr\), number \d+/); assert.match(await run({ limit: 2 }), /- Beta Test \(betatest\.gr\), number 1\nAll of these are in the top 1,000 of Greece\.\n8 more\./); assert.match(await run({ site: 'https://www.betatest.gr/a' }), /^Beta Test, betatest\.gr: In the top 1,000 of Greece\./); assert.match(await run({ about: 'Sport' }), /Sports Made/);
  await assert.rejects(run({ place: 'Paris' }), /not a place known here/); await assert.rejects(run({ site: 'example.com' }), /not among the 11 sites/); await assert.rejects(run({ place: 'Volos', about: 'Sport' }), /no site about Sport for Volos/);
});
test('the names of places for the tool', () => { for (const [q, name] of [['Patras', 'Achaea'], ['Κρήτη', 'Crete'], ['Volos and Magnesia', 'Volos and Magnesia'], ['the moon', ''], ['', '']]) assert.equal(placeNamed(q), name, q); });
