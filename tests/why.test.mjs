// "Why did X fall" and "how does X work": the question, the passages of whole pages, and where they are looked for. The pages are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { apart, asks, core, fits, meant, other, pick, promptFor, terms, work } from '../tsearch/deep.js'; import { dig } from '../tsearch/deep-card.js'; import { backed, sound } from '../tsearch/ties.js'; import { sentences } from '../tsearch/engine.js';

test('a question for a number gets a sentence that has the number and the thing that is counted', () => {
  const page = { title: 'Blonk island', url: 'u', sure: true, text: 'Blonk island lies in the sea. In 1830 it became a state with rivers.\n\n== Geography ==\nThe island has about 206 rivers, of which twelve are deep. A visitor counted 40 birds there.\n\n== Water ==\nThe greatest depth of the lake is nearly 300 metres.' }, ask = q => pick(q, asks(q).kind, [page]).map(x => x.s);
  assert.match(ask('how many rivers does Blonk island have')[0], /206 rivers/); assert.ok(!ask('how many rivers does Blonk island have').some(s => /^In 1830/.test(s)), 'a year is no count'); assert.match(ask('how deep is the lake of Blonk island')[0], /300 metres/, 'deep is read as depth'); assert.deepEqual(ask('how many trains does Blonk island have'), []);
});
test('questions that want an explanation are told apart from the others', () => {
  for (const [q, kind] of [['why did the roman empire fall', 'why'], ['What caused the Great Depression?', 'why'], ['causes of world war 1', 'why'], ['how does photosynthesis work', 'how'], ['how was the parthenon built?', 'how'], ['explain relativity', 'how'], ['what happened at chernobyl', 'what'], ['what do pandas eat', 'what'], ['what is a black hole made of', 'what'], ['effects of climate change', 'effect'], ['what are the symptoms of flu', 'effect']]) assert.deepEqual(asks(q), { kind, el: false }, q);
  for (const [q, kind] of [['γιατί έπεσε η Κωνσταντινούπολη;', 'why'], ['ποιες ήταν οι αιτίες του πολέμου', 'why'], ['πώς λειτουργεί ένας αντιδραστήρας', 'how'], ['τι έγινε στη Σμύρνη το 1922', 'what'], ['επιπτώσεις της κλιματικής αλλαγής', 'effect']]) assert.deepEqual(asks(q), { kind, el: true }, q);
  for (const [q, el] of [['how many moons has mars', false], ['how deep is the ocean', false], ['πόσα νησιά έχει η Ελλάδα', true]]) assert.deepEqual(asks(q), { kind: 'many', el }, q);
  for (const q of ['how old are you', 'how much does it cost', 'how many days until easter', 'πόσο κοστίζει ένα εισιτήριο', 'πόσες μέρες μέχρι το Πάσχα', 'how do i cook rice', 'how to make bread', 'what is a black hole', 'why', 'why not', 'roman empire', 'πώς σε λένε', 'τι ώρα είναι', 'πώς να μαγειρέψω ρύζι', '', 'why '.repeat(80)]) assert.equal(asks(q), null, q);
});
test('the search goes without the asking words and with other words for the same thing', () => {
  assert.equal(core('why did the salt empire fall'), 'salt empire (fall OR fell OR collapse OR decline OR downfall OR dissolution OR breakup)'); assert.equal(core('how does photosynthesis work'), 'photosynthesis'); assert.equal(core('τι έγινε στη Σμύρνη το 1922'), 'σμυρνη 1922'); assert.match(core('πώς λειτουργεί ένας πυρηνικός αντιδραστήρας'), /^πυρηνικος αντιδραστηρας$/); assert.deepEqual(terms('how do bees make honey'), ['bee', 'honey']);
  assert.ok(fits('why did the salt empire fall', 'Fall of the Salt Empire') > fits('why did the salt empire fall', 'The History of the Decline and Fall of the Salt Empire in Books')); assert.ok(fits('how do bees make honey', 'Honey') > fits('how do bees make honey', 'Bees Make Honey (film)')); assert.equal(fits('how do bees make honey', 'Honey (2003 film)'), -1);
});

const SALT = `The Salt Empire was a state on the northern shore. It lasted three hundred years.
Its collapse is much discussed. The empire fell because its wells ran dry and its ships were lost. A drought contributed to the collapse as well.

== Sports ==
The salt empire fall race is run every year in the empire town because people like it.

== Causes of the decline ==
Taxes on salt led to a revolt in the north. The army of the empire had not been paid, which resulted in a mutiny.

== See also ==
The fall of the empire because of a list that nobody should quote.`, page = (title, text, sure) => ({ title, url: 'https://en.wikipedia.org/wiki/' + title.replace(/ /g, '_'), text, sure });
test('passages come word for word from the opening and from headings that explain', () => {
  const l = pick('why did the salt empire fall', 'why', [page('Salt Empire', SALT)]), flat = SALT.replace(/\n+/g, ' '); assert.ok(l.length >= 2); for (const x of l) assert.ok(flat.includes(x.s), x.s); assert.match(l[0].s, /because its wells ran dry/); assert.ok(l.some(x => x.part === 'Causes of the decline')); assert.ok(!l.some(x => /Sports/.test(x.part) || /nobody/.test(x.s)));
  assert.equal(new Set(l.map(x => x.s)).size, l.length); assert.deepEqual(pick('why did the moon fall', 'why', [page('Salt Empire', SALT)]), [], 'a page about something else answers nothing'); assert.deepEqual(pick('why did the salt empire fall', 'why', []), []); assert.deepEqual(pick('why did it', 'why', [page('Salt Empire', SALT)]), []);
  const el = pick('γιατί έπεσε η Αλατούπολη', 'why', [page('Αλατούπολη', 'Η Αλατούπολη ήταν πόλη στη βόρεια ακτή. Η πτώση της Αλατούπολης οφείλεται στην ξηρασία, επειδή στέρεψαν τα πηγάδια της.\n\n== Παραπομπές ==\nΗ Αλατούπολη έπεσε επειδή το γράφει μια παραπομπή.')]); assert.match(el[0].s, /οφείλεται στην ξηρασία/); assert.ok(!el.some(x => /παραπομπή/.test(x.s)));
});
test('a claim is shown and kept from the model', () => {
  const l = pick('why did the salt empire fall', 'why', [page('Salt Empire', 'The Salt Empire fell because its wells ran dry in the north.\nOne writer claimed that the Salt Empire fell because of a curse on the wells.')]); assert.deepEqual(l.map(x => x.told), [false, true]); const p = promptFor('why?', l); assert.ok(p.includes('[1]') && !p.includes('curse')); assert.ok(sound('The Salt Empire fell because its wells in the north ran dry one after the other [1].', l)); assert.ok(!sound('The Salt Empire fell because of a curse, which one writer has claimed to know [2].', l));
});
test('the pages are found by the whole question, its own words and the index', async () => {
  const calls = [], ask = async (host, o) => { calls.push([host, o]); if (o.list) return { query: { search: (/fell/.test(o.srsearch) ? ['Salt Empire', 'Salt (film)'] : ['Gone', 'Mixed', 'Salt Empire']).map(title => ({ title })) } }; if (o.titles === 'Gone') return { query: { pages: [{ title: 'Gone', missing: true }] } }; if (o.titles === 'Mixed') throw new Error('busy'); return { query: { pages: [{ title: o.titles, fullurl: 'https://en.wikipedia.org/wiki/Salt_Empire', extract: SALT }] } }; };
  const q = 'why did the salt empire fall', l = await dig(q, asks(q), ['Salt Empire'], ask); assert.ok(l.length >= 2 && l.every(x => x.page.title === 'Salt Empire')); assert.ok(!calls.some(([, o]) => /film/.test(o.titles || ''))); assert.ok(calls.every(([h]) => h === 'en.wikipedia.org')); calls.length = 0; await dig('γιατί έπεσε η Αλατούπολη', { kind: 'why', el: true }, [], ask); assert.ok(calls.every(([h]) => h === 'el.wikipedia.org')); assert.deepEqual(await dig(q, asks(q), [], async () => ({})), []); await assert.rejects(dig(q, asks(q), [], async () => { throw new Error('offline'); }));
});
test('another war, a film and a club of the same name are told apart from the thing', () => {
  const no = other('why did salt war 1 start'); assert.equal(no('Causes of Salt War I'), false); assert.equal(no('The Salt War II began in the north.'), true); assert.equal(no('Salt War I led to Salt War II.'), false, 'it names the right one too'); assert.equal(no('The salt was cheap.'), false); assert.equal(other('why did the salt war start'), null); assert.equal(other('why did 2 ships sink'), null);
  assert.equal(fits('why did salt war 1 start', 'Causes of Salt War II'), -1); assert.ok(fits('why did salt war 1 start', 'Causes of Salt War I') > 0.4);
  assert.ok(work('Sea of Salt is the fifth album by the band Sand.')); assert.ok(work('Η Αλατούπολη είναι ένα ιστορικό ντοκιμαντέρ του 2012.')); assert.ok(!work('Salt is a mineral that is found in the sea. A film was made about it.')); assert.ok(!work('The Salt Empire was a state on the shore.'));
  assert.ok(apart('why did the salt empire leave the union', 'Saltexit')); assert.ok(!apart('τι έγινε στην Αλατούπολη', 'Α.Σ. Αλατούπολης'));
  assert.ok(fits('τι έγινε στην Αλατούπολη το 1900', 'Καταστροφή της Αλατούπολης') > fits('τι έγινε στην Αλατούπολη το 1900', 'Αλατούπολη'));
});
test('a page about the causes speaks first, and myths and talk about the debate step back', () => {
  const causes = page('Causes of the Salt War', 'The Salt War is much discussed. It began because the wells of the north were closed, which led to a siege of the harbour.'), war = page('Salt War', 'The Salt War was fought on the shore. The last battle of the Salt War was caused by a storm.\n\n== Mythology ==\nThe Salt War began because a giant drank the wells of the shore.', true);
  const l = pick('why did the salt war start', 'why', [war, causes]); assert.equal(l[0].page.title, 'Causes of the Salt War'); assert.match(l[0].s, /wells of the north were closed/); assert.ok(!l.some(x => !x.more && /giant/.test(x.s)));
  const h = pick('why did the salt war start', 'why', [page('Salt War', 'Historians disagree about the cause of the Salt War and its start.\nThe Salt War started because the wells of the north were closed.')]); assert.match(h[0].s, /wells/);
});
test('an accident is an event in both languages', () => {
  for (const [q, thing, event] of [['τι έγινε στην Αλατούπολη', 'Αλατούπολη', 'Σιδηροδρομικό δυστύχημα της Αλατούπολης'], ['what happened at salt harbour', 'Salt Harbour', 'Salt Harbour explosion']]) assert.ok(fits(q, event) > fits(q, thing), event);
});
test('of two events of the same name the plainer one comes first', () => {
  const at = (title, year) => page(title, `Η σφαγή έγινε το ${year}, όταν στρατιώτες μπήκαν νύχτα στην αυλή της σχολής.`), l = pick('τι έγινε στην Αλατούπολη', 'what', [at('Σφαγή της Αλατούπολης της Αμμουδιάς', 1989), at('Εξέγερση της Αλατούπολης', 1973)]); assert.match(l[0].s, /1973/);
});
test('what happened begins with what it was, and not with a sentence that hangs on another', () => {
  const l = pick('τι έγινε στην Αλατούπολη το 1900', 'what', [page('Καταστροφή της Αλατούπολης', 'Η Καταστροφή της Αλατούπολης αφορά την πλημμύρα που σκέπασε την πόλη και τα πηγάδια της. Η τελευταία διήρκεσε από τις 3 έως τις 9 Μαΐου του 1900.\n\n== Ιστορικό ==\nΚατά την πλημμύρα του 1900 η Αλατούπολη άδειασε μέσα σε μία νύχτα.')]); assert.match(l[0].s, /^Η Καταστροφή της Αλατούπολης αφορά/); assert.ok(l.some(x => !x.more && /άδειασε μέσα σε μία νύχτα/.test(x.s)), 'more than the first sentence'); assert.ok(!l.some(x => /^Η τελευταία/.test(x.s)));
  assert.deepEqual(sentences('Η έκρηξη έγινε στον αντιδραστήρα αρ. 4 του σταθμού. Ο κ. Αλατάς ζούσε κοντά στην οδό του λιμανιού, δηλ. Β του χάρτη.'), ['Η έκρηξη έγινε στον αντιδραστήρα αρ. 4 του σταθμού.', 'Ο κ. Αλατάς ζούσε κοντά στην οδό του λιμανιού, δηλ. Β του χάρτη.']);
  assert.deepEqual(sentences('Το πλοίο έφυγε με τον πλοίαρχο Γ. Αλατά για το νησί. Η μάχη στην ακτή του νησιού έγινε το 480 π.Χ. Η πόλη χάθηκε μετά από αυτήν.'), ['Το πλοίο έφυγε με τον πλοίαρχο Γ. Αλατά για το νησί.', 'Η μάχη στην ακτή του νησιού έγινε το 480 π.Χ.', 'Η πόλη χάθηκε μετά από αυτήν.']);
});
test('weaker passages follow the answer and are marked', () => {
  const l = pick('why did the salt empire fall', 'why', [page('Salt Empire', SALT + '\n\n== Background ==\n' + ['wells', 'ships', 'roads', 'mills', 'boats', 'carts', 'farms', 'walls'].map(x => `The salt empire fell because its ${x} were lost in the north.`).join('\n'))]), at = l.findIndex(x => x.more); assert.equal(at, 4); assert.ok(l.slice(at).every(x => x.more)); assert.equal(l.length, 8);
});
test('a follow-up carries the thing it is about', () => {
  assert.equal(meant('and why did it fall?', 'Salt Empire'), 'why did Salt Empire fall?'); assert.equal(meant('και γιατί έπεσε αυτή', 'Αλατούπολη'), 'γιατί έπεσε Αλατούπολη'); assert.equal(meant('why did the wells dry', 'Salt $& Empire'), 'why did the wells dry'); assert.equal(meant('why did it fall', 'A $& B'), 'why did A $& B fall'); assert.equal(meant('why did it fall'), 'why did it fall');
});
test('each statement has its words in the sentence that it cites', () => {
  const l = [{ s: 'Tides happen because the gravity of the Moon pulls on the sea.', page: { title: 'Tide' } }, { s: 'The tides of a bay are larger, as a result of the shape of its coast.', page: { title: 'Tide' } }], q = 'why do tides happen';
  const ok = 'The gravity of the Moon pulls the sea and makes the tides [1]. In a bay they are larger because of the shape of the coast [2].'; assert.ok(backed(ok, l, q) > 0.6); assert.ok(sound(ok, l, q));
  const swapped = 'The gravity of the Moon pulls the sea and makes the tides [1]. The wind of the desert carries hot dust over many towns [2].'; assert.ok(backed(swapped, l, q) < 0.2); assert.ok(!sound(swapped, l, q)); assert.ok(!sound('The gravity of the Moon pulls the sea and makes the tides [1]. Because of that farmers plant potatoes every autumn.', l, q), 'what follows the last source');
  assert.deepEqual(sentences('Then reactor No. 4 of the plant exploded at night. The town was left empty after that.'), ['Then reactor No. 4 of the plant exploded at night.', 'The town was left empty after that.']);
});
