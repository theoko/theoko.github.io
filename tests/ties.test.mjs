// "How does X link to Y": the question, the sentences, the pages between the two and the check of what a model writes. The pages are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { asked, cited, claim, cut, evidence, namer, promptFor, sound, surer, tie, tied, whole, worth } from '../tsearch/ties.js';
import { gather } from '../tsearch/ties-card.js';

test('questions about how two things are related are read, in English and in Greek', () => {
  for (const [q, a, b] of [
    ['how does Gaza war link to world war 2', 'Gaza war', 'world war 2'], ['How is the Moon connected to the tides?', 'Moon', 'tides'], ['how are cats and dogs related?', 'cats', 'dogs'], ['what is the connection between Alan Turing and the computer', 'Alan Turing', 'computer'], ['relationship between Greece and Italy', 'Greece', 'Italy'],
    ['What does Tesla have to do with Edison?', 'Tesla', 'Edison'], ['role of coffee in the French Revolution', 'coffee', 'French Revolution'], ['effect of inflation on gold', 'inflation', 'gold'], ['how did World War I lead to World War II?', 'World War I', 'World War II'], ['how did the printing press influence the Reformation', 'printing press', 'Reformation'], ['is rust related to c++', 'rust', 'c++'], ['did the plague cause the Renaissance?', 'plague', 'Renaissance'],
    ['Πώς συνδέεται ο πόλεμος της Γάζας με τον Β΄ Παγκόσμιο Πόλεμο;', 'πόλεμος της Γάζας', 'Β΄ Παγκόσμιο Πόλεμο'], ['τι σχέση έχει η Σμύρνη με την Αθήνα', 'Σμύρνη', 'Αθήνα'], ['ποια η σχέση μεταξύ του Αριστοτέλη και του Μεγάλου Αλεξάνδρου', 'Αριστοτέλη', 'Μεγάλου Αλεξάνδρου'], ['πώς επηρέασε η Αναγέννηση την Ευρώπη;', 'Αναγέννηση', 'Ευρώπη'],
  ]) assert.deepEqual(asked(q), [a, b], q);
});
test('other questions are left alone', () => {
  for (const q of ['how to connect wifi', 'how do i link css to html', 'how do you change a tire', 'how does it affect my health', 'what is photosynthesis', 'history of rock and roll', 'greek war of independence', 'crime and punishment', 'how did the war end', 'how is Greece related to Greece', 'πώς φτιάχνω καφέ με γάλα', 'πώς με λένε', '', 'x'.repeat(400)]) assert.equal(asked(q), null, q);
});

const doc = (t, more) => ({ t, ...more });
const engine = { nb: [[1], [0], []], ix: { pr: [1, 1, 1], com: [] }, docs: [doc('Gaza war', { b: '' }), doc('World War II', { b: '' }), doc('Graphs', { b: '', note: 1 })], titles: new Map([['gaza war', 0], ['world war ii', 1], ['graphs', 2], ['link between seas and moons', 2]]), names: { find: q => (/\bworld war 2\b/i.test(q) ? [{ from: q.toLowerCase().split(' ').indexOf('world'), to: q.toLowerCase().split(' ').indexOf('world') + 3, i: 1, name: 'world war 2' }] : []) } };
test('the index gives the titles it knows and the names go along', () => {
  const r = tied(engine, 'how does Gaza war link to world war 2'); assert.deepEqual([r.x, r.y], [{ name: 'Gaza war', title: 'Gaza war' }, { name: 'world war 2', title: 'World War II' }]); assert.deepEqual(r.rel.path, [0, 1]);
  const led = tied(engine, 'did the Gaza war influence world war 2'); assert.deepEqual([led.x.title, led.y.title, led.rel.path.length], ['Gaza war', 'World War II', 2], 'a question without the word "link" finds the chain too');
  const loose = { ...engine, docs: [...engine.docs, doc('War', { b: '' })], nb: [...engine.nb, []], titles: new Map([...engine.titles, ['war', 3]]), names: { find: () => [] } }; assert.deepEqual(tied(loose, 'how does Gaza war link to world war 2').y, { name: 'world war 2', title: 'World War II' }, 'a Roman number'); assert.deepEqual(tied(loose, 'how does Gaza war link to the great war').y, { name: 'great war' }, 'the page War is not the Great War'); assert.equal(whole(loose, 'war'), 3); assert.equal(whole(loose, 'the war 2 of'), null);
  assert.deepEqual(tied(engine, 'Gaza war world war 2 connection').y, { name: 'World War II', title: 'World War II' }, 'keywords alone are enough');
  const far = tied(engine, 'how is Atlantis related to Mars'); assert.deepEqual([far.x, far.y, far.rel], [{ name: 'Atlantis' }, { name: 'Mars' }, null]);
  assert.deepEqual(tied(engine, 'how is Gaza war related to graphs').y, { name: 'graphs' }, 'a note is no page of Wikipedia'); assert.equal(tied(engine, 'Gaza war'), null); assert.equal(tied(engine, 'link between seas and moons'), null, 'the title of a page is that page');
});

const LONG = `The Moon is the only natural satellite of Earth. It was visited by six crews.

== Tides ==
The gravity of the Moon causes the tides of the sea. They rise twice a day, says Dr. Low of the harbour office.

=== Books ===
A shelf of old books stands in the harbour.

== See also ==
The tides of the sea are listed here as well.
=== Lists ===
A list of tides that nobody should quote here.

== Later work ==
The tides slow the Earth down, because energy is lost.`;
test('a page is cut into sentences with their headings, without its lists of links', () => {
  const l = cut(LONG); assert.deepEqual(l.map(x => x.part), ['', '', 'Tides', 'Tides', 'Books', 'Later work']); assert.equal(l[3].s, 'They rise twice a day, says Dr. Low of the harbour office.'); assert.ok(!l.some(x => /listed|nobody/.test(x.s)));
});
test('names are whole words, with their other names and without what is no name', () => {
  const w = namer('World War II', ['WWII', 'Second World War', 'WW2', 'war', 'the war', 'War']); for (const s of ['in World War II.', 'the Second World War was', 'WWII-era', 'after WW2']) assert.ok(w.test(s), s); for (const s of ['the war went on', 'World War III', 'War is hell', 'World War I']) assert.ok(!w.test(s), s);
  const g = namer('Gaza war', ['Israel–Hamas war']); assert.ok(!g.test('the Battle of Gazala')); assert.ok(g.test('the Israel-Hamas war')); assert.ok(namer('United States', ['US', 'U.S.', 'us']).test('the U.S. Navy')); assert.ok(!namer('United States', ['US', 'us']).test('for us all')); assert.ok(namer('Computer').test('early computers were')); assert.ok(!namer('Computer').test('computerised'));
  assert.ok(namer('Ada Stone (writer)', [], true).test('Later Stone wrote')); assert.ok(!namer('Ada Stone (writer)').test('Later Stone wrote'));
});
test('a sentence that stands alone and gives a reason counts more', () => {
  const v = s => worth({ s, part: 'x', n: 5 }); assert.ok(v('The tides rise because the Moon pulls the sea towards itself.') > v('They rise because the Moon pulls the sea towards itself now.')); assert.ok(v('The tides rise because the Moon pulls the sea towards itself.') > v('The tides rise and the Moon stands above the wide sea.')); assert.ok(v('The harbour office wrote about the tides and the Moon.') > v('Nobody has any authority over the tides and the Moon."'));
});

const P = (title, text, others = []) => ({ title, url: 'https://en.wikipedia.org/wiki/' + title.replace(/ /g, '_'), text, others, names: namer(title, others) });
const moon = P('Moon', LONG), tide = P('Tide', 'A tide is the rise and fall of the sea. The harbour office measures it.'), sea = P('Salt', 'Salt is a mineral. Salt was carried by ship in summer.'), harbour = P('Harbour office', 'The harbour office keeps records. Since 1900 the harbour office has weighed salt as well as sand.');
test('sentences come from both sides, and a page between joins two that say nothing', () => {
  const t = tie(moon, tide); assert.deepEqual(t.direct.map(x => [x.page.title, x.part]), [['Moon', 'Tides'], ['Moon', 'Later work']]); assert.deepEqual(t.through, []); for (const x of t.direct) assert.ok(LONG.includes(x.s), 'word for word');
  const none = tie(moon, sea); assert.deepEqual([none.direct, none.through], [[], []]); const via = tie(tide, sea, [{ ...harbour, from: 'a' }]); assert.equal(via.direct.length, 0); assert.deepEqual(via.through.map(m => [m.page.title, m.first.s, m.then.s]), [['Harbour office', 'The harbour office measures it.', 'Since 1900 the harbour office has weighed salt as well as sand.']]);
  const back = tie(sea, tide, [{ ...harbour, from: 'b' }]); assert.equal(back.through[0].first.page.title, 'Tide'); assert.equal(tie(tide, sea, [{ ...P('Sand', 'Sand is made of grains of rock.'), from: 'a' }]).through.length, 0);
  const l = evidence(via); assert.deepEqual(l.map(x => x.page.title), ['Tide', 'Harbour office', 'Tide', 'Salt']); assert.equal(new Set(l.map(x => x.s)).size, l.length); assert.match(promptFor('how?', 'Tide', 'Salt', l), /\[2\] \(from the page “Harbour office”\) Since 1900/);
});

test('a claim is quoted, but the model neither gets it nor may cite it', () => {
  const l = evidence({ a: { title: 'Salt', url: 'u', lead: 'Salt is a mineral of the sea.' }, b: { title: 'Sand', url: 'u', lead: 'Sand is made of small grains.' }, direct: [{ s: 'A magazine wrote that Zeus made the salt.', page: { title: 'Salt' } }, { s: 'Salt and sand lie at the same shore.', page: { title: 'Salt' } }], through: [] });
  assert.deepEqual(l.map(x => x.told), [true, false, false, false]); const p = promptFor('how?', 'Salt', 'Sand', l); assert.ok(!p.includes('Zeus')); assert.match(p, /\n\[2\] .*same shore/, 'the numbers stay those of the card');
  const say = 'Salt and sand are linked because they lie at the same shore, and both are found there'; assert.ok(sound(say + ' [2].', l)); assert.ok(!sound(say + ' [1].', l)); assert.ok(!sound(say + ' by Zeus [2].', l));
});

test('what a model writes is shown only when its names and numbers stand in the sentences', () => {
  const l = [{ s: 'The harbour of Greece has weighed salt since 1900.', page: { title: 'Harbour office' } }, { s: 'Salt is a mineral.', page: { title: 'Salt' } }], ok = 'The two are linked by the harbour office, a Greek one, which has weighed salt since 1900 [1].';
  assert.deepEqual(cited('It began [1, 2]. **Bold** [9].', 2), ['It began ', 1, 2, '. Bold ', '.']); assert.deepEqual(cited('One [1]. Two [2]. [1], [2]', 2), ['One ', 1, '. Two ', 2, '.']); assert.deepEqual(cited('One. [1] [2]', 2), ['One. ', 1, ' ', 2]); assert.deepEqual(cited('One [1, 2]. [1, 2]', 2), ['One ', 1, 2, '.']); assert.ok(sound(ok, l)); assert.ok(!sound(ok.replace('1900', '1800'), l), 'another year'); assert.ok(!sound(ok.replace('Greek', 'Turkish'), l), 'another people'); assert.ok(!sound(ok.replace('[1]', ''), l), 'no source'); assert.ok(!sound(ok.replace('[1]', '[7]'), l), 'a source that is not there'); assert.ok(!sound('Yes [1].', l)); assert.ok(sound(ok.replace('Greek', 'Turkish'), l, 'is Turkey linked to salt'), 'the question may name it');
});

/** A small Wikipedia with made-up pages. */
const wiki = pages => { const calls = []; const ask = async (host, o) => { calls.push([host, o]); const by = t => pages[t] || Object.values(pages).find(p => p.others?.includes(t));
  if (o.action === 'parse') return { parse: { links: (by(o.page).links || []).map(title => ({ ns: 0, title, exists: true })) } };
  if (o.generator === 'search') return { query: { pages: [{ index: 1, title: 'Αλάτι', langlinks: [{ title: 'Salt' }] }] } };
  if (o.list === 'search') return { query: { search: [{ title: 'Salt' }] } };
  if (o.prop === 'links') return { query: { pages: o.titles.split('|').map(t => { const p = by(t); return { title: p?.title || t, links: (p?.links || []).filter(x => o.pltitles.split('|').includes(x)).map(title => ({ title })) }; }) } };
  const p = by(o.titles); return { query: { pages: [p ? { title: p.title, fullurl: p.url, extract: p.text, redirects: (p.others || []).map(title => ({ title })) } : { title: o.titles, missing: true }] } }; }; return { ask, calls }; };
test('both pages are read, then the ones between them that lead to the other side', async () => {
  const pages = { Tide: { ...tide, links: ['Harbour office', 'Sand', 'Salt mine'] }, Salt: { ...sea, links: ['Summer'] }, 'Harbour office': { ...harbour, links: ['Salt'] }, Sand: { ...P('Sand', 'Sand is made of rock.'), links: [] } }, { ask, calls } = wiki(pages); let early = null;
  const t = await gather({ name: 'tide' }, { name: 'salt' }, { ask, early: e => { early = e; } }); assert.equal(early.direct.length, 0); assert.deepEqual(t.through.map(m => m.page.title), ['Harbour office']); assert.ok(calls.every(([h]) => h === 'en.wikipedia.org')); assert.ok(calls.length < 9);
  assert.equal((await gather({ title: 'Gone', name: 'white stuff' }, { name: 'Tide' }, { ask })).a.title, 'Salt', 'a name without a page is searched'); assert.equal((await gather({ name: 'αλάτι' }, { name: 'Tide' }, { ask })).a.title, 'Salt', 'a Greek name goes through the Greek Wikipedia'); assert.equal(await gather({ name: 'Salt' }, { name: 'white stuff' }, { ask }), null, 'both names are one page');
  await assert.rejects(gather({ name: 'Tide' }, { name: 'Salt' }, { ask: async () => { throw new Error('offline'); } })); const half = wiki(pages), only = await gather({ name: 'Tide' }, { name: 'Salt' }, { ask: async (h, o) => { if (o.action === 'parse') throw new Error('busy'); return half.ask(h, o); } }); assert.deepEqual([only.direct, only.through], [[], []]);
});
// What a connection is, by rules and not by names: "how is the Vault theorem connected with Zed" once ended with the customers of Zed.
const direct1 = 'The Vault theorem was announced false in May by a baker who had it checked by Acme\'s calculating machine Zed.';
const theorem = P('Vault theorem', `The Vault theorem is about round roofs. ${direct1}\n\n== History ==\nThe baker lives near the sea.`), zed = P('Zed', 'Zed is a calculating machine built by Acme.'), acme = P('Acme', 'Acme makes machines in a small town. Since June the navy has used Zed for its maps.');
test('a page between joins two only when it is a step of the way', () => {
  assert.deepEqual(tie(theorem, zed, [{ ...acme, own: acme.names, from: 'a' }]).through, [], 'the maker is a word about Zed there, not a step');
  const loose = P('Vault theorem', theorem.text + ' The baker once wrote a long letter to Acme about it.'), t = tie(loose, zed, [{ ...acme, own: acme.names, from: 'a' }]); assert.equal(t.direct.length, 1); assert.deepEqual(t.through, [], 'news of Zed alone says nothing about the theorem');
  const joined = tie(loose, zed, [{ ...P('Acme', 'Acme makes machines in a small town. Acme built Zed in order to test theorems.'), from: 'a' }]); assert.deepEqual(joined.through.map(m => m.then.s), ['Acme built Zed in order to test theorems.']);
  const both = P('Zed', zed.text + ' Zed was used to check the Vault theorem in May.'); assert.equal(tie(loose, both, [{ ...P('Acme', 'Acme built Zed in order to test theorems.'), from: 'a' }]).through.length, 0, 'two pages that speak of each other need no way round');
});
test('the pages between are not even read when the two speak of each other', async () => {
  const pages = { Moon: { ...moon, links: ['Harbour office'] }, Tide: { ...tide, links: ['Harbour office'] }, 'Harbour office': { ...harbour, links: ['Moon', 'Tide'] } }, { ask, calls } = wiki(pages), t = await gather({ name: 'Moon' }, { name: 'Tide' }, { ask }); assert.equal(t.direct.length, 2); assert.equal(calls.length, 2);
});
test('what somebody announced stays an announcement, and a model may not be surer than its source', () => {
  for (const s of [direct1, 'The baker credited Zed with checking the sums.', 'In a preprint the two propose another roof.', 'It is reportedly the oldest.', 'The result is disputed.']) assert.ok(claim(s), s); for (const s of ['Zed is a calculating machine built by Acme.', 'The gravity of the Moon causes the tides of the sea.', 'After the war the town was rebuilt.']) assert.ok(!claim(s), s);
  const l = [{ s: 'The roof may have been built by sailors of the harbour.', page: { title: 'Roof' } }, { s: 'Sailors of the harbour built the roof in 1900.', page: { title: 'Harbour' } }];
  assert.ok(surer('The roof was built by sailors of the harbour [1].', l)); assert.ok(!surer('The roof was perhaps built by sailors of the harbour [1].', l)); assert.ok(!surer('The roof was built by sailors of the harbour [1, 2].', l)); assert.ok(!sound('The roof was built by sailors of the harbour, and it stands there [1].', l)); assert.ok(sound('The roof was built by sailors of the harbour in 1900, and it stands there [2].', l));
});
test('a film in which both come up is told after what they did, unless a page is about films', () => {
  const page = (title, text, names) => ({ title, url: `https://en.wikipedia.org/wiki/${title}`, text, names });
  const film = 'The film Relative Harbour, with Ann Sample as the physicist, is also set in Milltown and was made in 1994.', work = 'Ada Sample taught at the institute of Milltown from 1933 and kept an office there until her last year.';
  const town = page('Milltown', `Milltown is a town on the river with an old institute.\n== Culture ==\n${film}\n== People ==\n${work}`, /Milltown/u), one = lead => page('Ada Sample', lead, /Sample/u);
  assert.deepEqual(tie(town, one('Ada Sample was a physicist who was born in 1879 in a small place.')).direct.map(x => x.s), [work, film]);
  assert.equal(tie(town, one('Ada Sample was an actress who was born in 1879 in a small place.')).direct[0].s, film);
});
