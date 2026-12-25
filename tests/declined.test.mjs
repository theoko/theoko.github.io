// Greek names in a text and in a question, and the Greek answer to "how are these two connected". The pages are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { afterHim, declined, surname, titles } from '../tsearch/declined.js'; import { claim, evidence, namer, worth } from '../tsearch/ties.js'; import { gather } from '../tsearch/ties-card.js';

const has = (name, s, text = '') => new RegExp(`(?<![\\p{L}])(?:${declined(name, text)})(?![\\p{L}])`, 'u').test(s);
test('a Greek name is found in every case and with any accent, and nothing else is', () => {
  for (const [name, ...l] of [['Σωκράτης', 'του Σωκράτη', 'του Σωκράτους', 'Ο Σωκράτης'], ['Πλάτων', 'τον Πλάτωνα', 'του Πλάτωνος'], ['Καφές', 'του καφέ', 'οι καφέδες', 'τον καφέ'], ['Β΄ Παγκόσμιος Πόλεμος', "του Β' Παγκοσμίου Πολέμου", 'τον Β΄ Παγκόσμιο Πόλεμο'], ['Ελιά', 'της ελιάς', 'οι ελιές'], ['Λονδίνο', 'του Λονδίνου'], ['Πρόβλημα', 'του προβλήματος', 'τα προβλήματα'], ['Χίτλερ', 'τον Χίτλερ']]) for (const s of l) assert.ok(has(name, s), `${name}: ${s}`);
  for (const [name, s] of [['Σωκράτης', 'ο σωκρατικός διάλογος'], ['Πλάτων', 'η Πλατεία'], ['Β΄ Παγκόσμιος Πόλεμος', "του Α' Παγκοσμίου Πολέμου"], ['Ελιά', 'το ελιξίριο']]) assert.ok(!has(name, s), `${name}: ${s}`);
  assert.ok(!has('Πλάτων', 'η πλάτη της καρέκλας', 'Ο Πλάτων ζούσε στην Αθήνα.')); assert.ok(has('Καφές', 'ένας καφές', 'Ο καφές είναι ποτό.'), 'a word that the page writes small is no proper name');
  assert.ok(namer('Μαρία Αλατά', [], true).test('Το έγραψε η Αλατά.')); assert.ok(namer('Αλάτι', ['Salt']).test('the salt of the sea'));
});
test('a person is called by the surname, and a battle or a war has none', () => {
  assert.equal(surname('Μαρία Αλατά', 'Η Μαρία Αλατά (Σύρος, 3 Μαΐου 1901 – Αθήνα, 9 Ιουνίου 1970) ήταν συγγραφέας. Η Αλατά έγραψε για τη θάλασσα.'), 'Αλατά'); assert.equal(surname('Νίκος Αλατάς', 'Ο Νίκος Αλατάς γεννήθηκε στο νησί.'), 'Αλατάς');
  assert.equal(surname('Μεγάλος Πόλεμος', 'Ο Μεγάλος Πόλεμος (1 Μαΐου 1401 – 2 Μαΐου 1402) έγινε στο νησί. Ο πόλεμος κράτησε έναν χρόνο.'), ''); assert.equal(surname('Μάχη της Σύρου', 'Η Μάχη της Σύρου (1 Μαΐου 1401 – 2 Μαΐου 1401) έγινε στο νησί.'), ''); assert.equal(surname('Παλιά Πόλη', 'Η Παλιά Πόλη είναι στο νησί.'), '');
});
test('the page about a name that was typed in another case', () => {
  assert.deepEqual(titles('Πλάτωνα', true), ['Πλάτωνας', 'Πλάτωνα', 'Πλάτων']); assert.equal(titles('καφέ', true)[0], 'Καφές'); assert.equal(titles('καφέ')[0], 'Καφέ'); assert.ok(titles('Σωκράτους').includes('Σωκράτης')); assert.ok(titles('Ελβετίας').includes('Ελβετία')); assert.ok(titles('Λονδίνου', true).includes('Λονδίνο')); assert.equal(titles('Β΄ Παγκόσμιο Πόλεμο', true)[0], 'Β΄ Παγκόσμιος Πόλεμος'); assert.ok(!titles('Καποδίστριας', true).includes('Καποδίστρια'));
  assert.ok(afterHim('τι σχέση έχει το νερό με τον καφέ;', 'καφέ')); assert.ok(afterHim('ποια η σχέση του καφέ με το νερό', 'καφέ')); assert.ok(!afterHim('τι σχέση έχει το καφέ με το μαύρο', 'καφέ')); assert.ok(!afterHim('καφέ και νερό', 'καφέ'));
});
test('Greek words say too whether a sentence passes on a claim and whether it stands alone', () => {
  for (const s of ['Η εταιρεία ανακοίνωσε ένα νέο κουτί.', 'Σύμφωνα με τον συγγραφέα το νησί ήταν μεγάλο.', 'Λέγεται ότι το έφτιαξε ένας ναύτης.', 'Ο καθηγητής ανεκοίνωσε την απόδειξη.']) assert.ok(claim(s), s);
  for (const s of ['Το αλάτι βγαίνει από τη θάλασσα.', 'Έζησε κατά τον Μεσαίωνα στο νησί.']) assert.ok(!claim(s), s);
  const at = s => worth({ s, part: '', n: 0 }); assert.ok(at('Η παλίρροια οδήγησε στην ίδρυση του λιμανιού της πόλης.') > at('Η παλίρροια και το λιμάνι της πόλης είναι στον νότο.')); assert.ok(at('Αυτός ο κόλπος έχει μια πολύ μικρή παλίρροια κάθε μέρα.') < at('Ο μεγάλος κόλπος έχει μια πολύ μικρή παλίρροια κάθε μέρα.'));
});

/** Two small Wikipedias with made-up pages: { title, to: the title in the other language, text, read: how often, list: a page that only lists others }. */
const wiki = (el, en, away = {}) => { const calls = [], ask = async (host, o) => {
  calls.push([host, o]); const here = host.startsWith('el') ? el : en, full = p => ({ title: p.title, fullurl: `https://${host}/${p.title}`, extract: p.text, langlinks: p.to ? [{ title: p.to }] : [], ...(p.list && { pageprops: { disambiguation: '' } }) });
  if (o.action === 'parse') return { parse: { links: [] } };
  if (o.generator === 'search') { const w = o.gsrsearch.slice(0, 4), l = here.filter(p => p.title.includes(w) || p.text.includes(w)); return { query: { pages: l.map((p, i) => ({ index: i + 1, ...full(p), pageviews: { a: p.read ?? null } })) } }; }
  if (o.list === 'search') return { query: { search: [] } };
  const redirects = [], l = o.titles.split('|').map(t => { if (away[t]) redirects.push({ from: t, to: away[t] }); return here.find(p => p.title === (away[t] || t)) || { title: t, missing: true }; }); return { query: { redirects, pages: l.map(p => (p.missing ? p : full(p))) } };
}; return { ask, calls }; };
const EL = [{ title: 'Φάρος', to: 'Lighthouse', text: 'Ο Φάρος είναι ένας πύργος με φως. Ο φάρος βοήθησε τους ναύτες, επειδή το λιμάνι ήταν σκοτεινό.' }, { title: 'Λιμάνι', to: 'Harbour', text: 'Το λιμάνι είναι ένα μέρος για πλοία. Το πρώτο λιμάνι της πόλης ιδρύθηκε δίπλα στον παλιό φάρο της.' }, { title: 'Ψάρι', to: 'Fish', text: 'Το ψάρι είναι ένα ζώο που ζει μέσα στο νερό. Το λιμάνι έχει κάθε πρωί φρέσκο ψάρι για την αγορά.' }, { title: 'Σύννεφο', to: 'Cloud', text: 'Το σύννεφο είναι νερό που στέκεται ψηλά στον αέρα.' }];
const EN = [{ title: 'Lighthouse', to: 'Φάρος', text: 'A lighthouse is a tower with a light in it. A cloud often hides the lighthouse from the ships at sea.' }, { title: 'Harbour', to: 'Λιμάνι', text: 'A harbour is a place for ships to stay in. The harbour sells fish every morning, because the market is near.' }, { title: 'Fish', to: 'Ψάρι', text: 'A fish is an animal that lives in water. Fish was first sold in the harbour by the sailors.' }, { title: 'Cloud', to: 'Σύννεφο', text: 'A cloud is water that stands high in the air.' }];
test('a Greek question gets Greek sentences when the Greek pages speak of each other', async () => {
  const { ask, calls } = wiki(EL, EN), t = await gather({ name: 'φάρος' }, { name: 'λιμάνι' }, { ask, el: true }); assert.equal(t.el, true); assert.deepEqual(new Set(t.direct.map(s => s.page.title)), new Set(['Φάρος', 'Λιμάνι'])); assert.equal(t.a.en, 'Lighthouse'); assert.ok(calls.every(([h]) => h === 'el.wikipedia.org'), 'the English pages are not needed');
  const known = await gather({ title: 'Lighthouse', name: 'φάρο' }, { name: 'λιμάνι' }, { ask, el: true }); assert.equal(known.a.title, 'Φάρος', 'a page of the index is known by its English name');
  assert.equal((await gather({ name: 'φάρος' }, { name: 'λιμάνι' }, { ask })).el, undefined, 'an English question reads the English pages');
});
test('one Greek sentence is followed by what the English pages add, and none leaves the answer to them', async () => {
  const { ask } = wiki(EL, EN), t = await gather({ name: 'ψάρι' }, { name: 'λιμάνι' }, { ask, el: true }); assert.equal(t.direct.length, 1); assert.equal(t.direct[0].page.title, 'Ψάρι'); assert.equal(t.more.length, 2); assert.ok(t.more.every(s => /harbour/i.test(s.s))); assert.deepEqual(evidence(t).slice(0, 3).map(s => s.s), [...t.direct, ...t.more].map(s => s.s), 'they have numbers too');
  const none = await gather({ name: 'φάρος' }, { name: 'σύννεφο' }, { ask, el: true }); assert.ok(!none.el); assert.deepEqual(none.direct.map(s => s.page.title), ['Lighthouse']);
});
test('of several people with one name the one that is read most counts, and a name leads to its own page before a search', async () => {
  const el = [{ title: 'Αλατάς', to: 'Alatas', text: 'Λίστα με το όνομα.', list: true }, { title: 'Νίκος Αλατάς', to: 'Nikos Alatas', text: 'Ο Νίκος Αλατάς ήταν ψαράς στο νησί.', read: 3 }, { title: 'Μάρκος Αλατάς', to: 'Markos Alatas', text: 'Ο Μάρκος Αλατάς ήταν ο πρώτος που έφτιαξε έναν φάρο στο νησί.', read: 90 }, { title: 'Οικογένεια Αλατά', to: 'Alatas family', text: 'Η οικογένεια Αλατά ζούσε στο νησί.', read: 1 }, ...EL];
  const a = await gather({ name: 'Αλατά', man: true }, { name: 'φάρο', man: true }, { ask: wiki(el, EN).ask, el: true }); assert.equal(a.a.title, 'Μάρκος Αλατάς');
  const b = await gather({ name: 'Αλατάς', man: true }, { name: 'φάρο', man: true }, { ask: wiki(el.slice(1), EN, { Αλατάς: 'Οικογένεια Αλατά' }).ask, el: true }); assert.equal(b.a.title, 'Μάρκος Αλατάς', 'the family page is only where the name leads');
});
