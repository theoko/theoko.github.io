import test from 'node:test'; import assert from 'node:assert/strict';
import { build, pagerank, louvain, svd, wikiLinks, choose } from '../tsearch/build.js'; import { Engine, sentences, mark, dist } from '../tsearch/engine.js'; import { tokens, tidy } from '../tsearch/text.js';
const topic = (name, titles, words, el) => Array.from({ length: 12 }, (_, i) => ({ t: `${name} ${titles.split(' ')[i]}`, b: `${name} is about ${words[i % words.length]} and ${words[(i + 1) % words.length]}. It also covers ${words[(i + 2) % words.length]} in some detail. Nobody agrees on ${words[(i + 3) % words.length]}.`, e: i ? 0 : el }));
const docs = [...topic('Astronomy', 'basics history theory observatory catalog missions clubs debates records methods sites future', ['planets', 'telescopes', 'galaxies', 'orbits', 'comets'], 'Αστρονομία'), ...topic('Cooking', 'basics recipes hygiene schools restaurants tools books regions markets menus festivals careers', ['bread', 'soup', 'ovens', 'spices', 'knives'], 'Μαγειρική')].map((d, i, a) => ({ ...d, links: a.map((_, j) => j).filter(j => j !== i && (j < 12) === (i < 12) && (j % 12 === 0 || (i + j) % 5 === 0)) }));
const ix = build(docs, { k: 8 }), E = () => new Engine(docs.map(d => [d.t, d.b, d.e]), ix), top = (e, q) => e.search(q).hits[0]?.d.t;
test('index: parts have the right size and two subjects become two groups', () => { assert.equal(ix.pr.length, 24); assert.equal(Buffer.from(ix.vec, 'base64').length, 24 * ix.k); const groups = i => new Set(ix.com.slice(i, i + 12)); assert.ok([...groups(0)].every(c => !groups(12).has(c))); assert.ok(ix.edges.every(x => x >= 0 && x < 24)); });
test('search: exact titles first, Greek with or without accents, misspellings', () => { const e = E(); assert.equal(top(e, 'cooking basics'), 'Cooking basics'); assert.equal(top(e, 'αστρονομια'), 'Astronomy basics'); assert.equal(top(e, 'Μαγειρική'), 'Cooking basics'); assert.match(e.suggest('telescpoes'), /^telescope/); assert.equal(e.suggest('planets'), null); assert.deepEqual(e.search('the of and').hits, []); assert.deepEqual(e.search('zzzzqqq').hits, []); });
test('search: pages near in meaning belong to the same subject', () => { const e = E(); for (const d of e.related(3, 5)) assert.match(d.t, /^Astronomy/); assert.match(e.complete('coo')[0], /^Cooking/); });
test('search: the summary quotes the pages word for word', () => { const e = E(), r = e.search('galaxies orbits'), o = e.overview(r); assert.ok(o.length); for (const x of o) assert.ok(x.d.b.includes(x.s)); });
test('search: a page with only the common half of the question is left out', () => {
  const b = (t, x) => ({ t, b: `${t}. ${x}`, e: 0, links: [] }), l = [b('Black hole', 'A black hole is a star that fell in, and nothing leaves the hole.'), ...['Sea', 'Tea', 'Coat', 'Market', 'Forest', 'Pepper'].map(n => b(`Black ${n}`, `The black ${n.toLowerCase()} has its own story, its own places and its own people.`))].map((d, i, a) => ({ ...d, links: [(i + 1) % a.length] })), e = new Engine(l.map(d => [d.t, d.b, d.e]), build(l, { k: 6 }));
  assert.deepEqual(e.search('black hole').hits.map(h => h.d.t), ['Black hole']); assert.equal(e.search('black').hits.length, 7); assert.ok(e.search('black tea forest').hits.length >= 2);
});
test('search: own files are found and never sent to a page address', () => { const e = E(); e.addFiles([{ name: 'notes.txt', text: 'My zucchini diary' }]); const h = e.search('zucchini').hits[0]; assert.equal(h.d.t, 'notes.txt'); assert.equal(h.d.url, ''); assert.equal(top(e, 'cooking basics'), 'Cooking basics'); });
test('maths: PageRank adds up to one, SVD finds the axes, Louvain splits two cliques', () => {
  const p = pagerank([[1], [2], [0], [0]]); assert.ok(Math.abs([...p].reduce((a, b) => a + b, 0) - 1) < 1e-9); assert.equal([...p].indexOf(Math.max(...p)), 0);
  const { S } = svd([[[0, 3]], [[1, 2]], [[2, 1]]], 3, 2); assert.ok(Math.abs(S[0] - 3) < 1e-6 && Math.abs(S[1] - 2) < 1e-6, [...S].join());
  const adj = Array.from({ length: 8 }, (_, i) => new Map(Array.from({ length: 8 }, (_, j) => [j, 1]).filter(([j]) => j !== i && j >> 2 === i >> 2))); adj[0].set(4, 1); adj[4].set(0, 1); const c = louvain(adj); assert.equal(new Set(c.slice(0, 4)).size, 1); assert.equal(new Set(c.slice(4)).size, 1); assert.notEqual(c[0], c[4]);
});
test('text: abbreviations do not end a sentence, marks keep the text, edit distance counts swaps', () => { assert.equal(sentences('He met Dr. Smith in the U.S. Army camp near here. Then the whole group left for home.').length, 2); assert.equal(mark('Planets and planet.', tokens('planet')).map(x => x[0]).join(''), 'Planets and planet.'); assert.deepEqual(mark('Planets', tokens('planet')), [['Planets', true]]); assert.equal(dist('telescpoe', 'telescope', 2), 1); assert.equal(dist('abc', 'xyz', 1), 2); });

test('links of a page: article names only, tidy, once, none from notes or comments', () => {
  const w = "'''A''' is [[light|bright]] and [[Light]], see [[tf–idf#Uses|uses]], [[2001: A Space Odyssey]], [[machine_learning ]].<ref>[[Hidden note]]</ref><ref name=x /> <!-- [[Old]] --> [[File:X.png|thumb|a [[River]] view]] [[Category:Things]] [[:de:Licht]] [[#Here]] {{Infobox|x=[[Alan Turing]]}}";
  assert.deepEqual(wikiLinks(w), ['Light', 'Tf–idf', '2001: A Space Odyssey', 'Machine learning', 'River', 'Alan Turing']); assert.deepEqual(wikiLinks(''), []);
});

test('the crawl gives every seed its share, best voted pages first', () => {
  const v = new Map([['Ring', { Algebra: 3 }], ['Field', { Algebra: 2 }], ['Group', { Algebra: 5 }], ['Bean', { Coffee: 0.1 }], ['Cup', { Coffee: 0.2, Algebra: 0.1 }]].map(([t, m]) => [t, new Map(Object.entries(m))]));
  assert.deepEqual(choose(v, new Map([['Algebra', 2], ['Coffee', 1]]), 4), [['Cup', 'Coffee'], ['Group', 'Algebra'], ['Bean', 'Coffee'], ['Ring', 'Algebra']]); assert.equal(choose(v, new Map(), 99).length, 5); assert.deepEqual(choose(new Map(), new Map(), 3), []);
});

test('holes left by pronunciations are closed, real parentheses stay', () => {
  for (const [a, b] of [['Crete ( KREET) is an island.', 'Crete is an island.'], ['Plato ( PLAY-toh; Ancient Greek: Πλάτων) was', 'Plato (Ancient Greek: Πλάτων) was'], ['Unix ( , YOO-niks; trademarked as UNIX) is', 'Unix (trademarked as UNIX) is'], ['It ( ) is', 'It is'], ['The Odyssey (, ODD-iss-ee; Ancient Greek: Ὀδύσσεια, romanized: Odýsseia [odyˈsːeːˌja]) is', 'The Odyssey (Ancient Greek: Ὀδύσσεια, romanized: Odýsseia) is'], ['An array [1, 2] stays', 'An array [1, 2] stays'], ['A set (of ABC things) has ( many small) parts', 'A set (of ABC things) has (many small) parts']]) assert.equal(tidy(a), b);
  assert.deepEqual(sentences('Aristotle (Ancient Greek: Ἀριστοτέλης; 384–322 BC) was an ancient Greek philosopher. He wrote a great deal about nature.'), ['Aristotle (Ancient Greek: Ἀριστοτέλης; 384–322 BC) was an ancient Greek philosopher.', 'He wrote a great deal about nature.']);
});

import { topics, withNotes } from '../tsearch/build.js'; import { chain, relation, findProjects, followUp, rankCompanies, named } from '../tsearch/answers.js'; import fs from 'node:fs';
test('notes: what they point to is read first, and their links find articles and other notes', () => {
  const notes = [['Tea', 'About tea.', 'tea', ['green leaf', 'Cup']], ['Cups — a guide', 'About cups.', 'cups', ['cup', 'tea', 'Nowhere']]];
  assert.deepEqual(topics(notes), ['Cup', 'Green leaf', 'Tea', 'Nowhere']); const at = new Map([['Green leaf', 0], ['Cup', 1]]), all = withNotes([{ t: 'Green leaf', links: [] }, { t: 'Cup', links: [] }], notes, t => at.get(t));
  assert.deepEqual(all.slice(2).map(d => [d.n, d.links]), [['tea', [0, 1]], ['cups', [1, 2]]]);
});
test('notes: every one has a title, a text and its own address, and none carries contact details', () => {
  const N = JSON.parse(fs.readFileSync(new URL('../tsearch/notes.json', import.meta.url), 'utf8')); assert.ok(N.length > 1000); assert.equal(new Set(N.map(n => n[2])).size, N.length);
  for (const [t, b, slug, links] of N) { assert.ok(t && b.length > 80 && /^[\w.-]+$/.test(slug) && Array.isArray(links), t); assert.doesNotMatch(b, /[\w.+-]+@[\w-]+\.\w{2,}|\b\d{3}-\d{3}-\d{4}\b/, t); }
});
test('links: a note opens in teddy, an article on Wikipedia, and an article keeps its name when a note shares it', () => {
  const e = new Engine([...docs.map(d => [d.t, d.b, d.e]).slice(0, 23), ['Cooking basics', 'A note about cooking basics.', 0, 'cook']], ix); assert.equal(e.docs[23].url, '?note=cook'); assert.match(e.docs[0].url, /^https:\/\/en\.wikipedia\.org\//); assert.equal(e.docs[e.titles.get('cooking basics')].note, '');
});
test('connections: the shortest chain is found, it avoids the page everyone links to, and an unlinked page has none', () => {
  const nb = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], []]; assert.deepEqual(chain(nb, [0, 1, 0.1, 0, 0, 0], 0, 4), [0, 2, 3, 4]); assert.equal(chain(nb, [0, 0, 0, 0, 0, 0], 0, 5), null); assert.deepEqual(chain(nb, [], 2, 2), [2]);
  const e = E(); assert.deepEqual(named(e, 'how are cooking basics and astronomy history connected').map(i => e.docs[i].t), ['Cooking basics', 'Astronomy history']); assert.equal(relation(e, 'cooking basics', sentences), null); assert.ok(relation(e, 'cooking basics vs astronomy history', sentences));
  const say = (...b) => relation({ nb: [[1, 2, 3], [0, 2, 3], [0, 1], [0, 1]], ix: { pr: [1, 1, 3, 2] }, docs: ['Ada', 'Bob', 'Cy', 'Dee'].map((t, i) => ({ t, b: b[i], i })), titles: new Map([['ada', 0], ['bob', 1], ['cy', 2], ['dee', 3]]) }, 'how are Ada and Bob connected', x => [x]).quote?.d.t;
  assert.equal(say('A page.', 'A page.', 'His work is known from Ada and Bob.', 'Ada and Bob built the bridge.'), 'Dee'); assert.equal(say('She met Bob and Ada stayed.', '', '', 'Ada and Bob built the bridge.'), 'Ada'); assert.equal(say('', '', 'His work is known from Ada and Bob.', ''), undefined);
});
test('answers: projects by name only, follow-ups keep their subject', () => {
  assert.deepEqual(findProjects('Stock Trends').map(p => p.id), ['stock-trends']); assert.deepEqual(findProjects('get my coat').map(p => p.id), ['getmycoat']); assert.deepEqual(findProjects('stock'), []); assert.equal(findProjects('coat check', true)[0].id, 'getmycoat');
  assert.equal(followUp('and when was it built?', 'Parthenon'), 'Parthenon and when was it built?'); assert.equal(followUp('history of Rome', 'Parthenon'), 'history of Rome'); assert.equal(followUp('where is it', undefined), 'where is it');
});
test('rankings: people count once, buying weighs more than selling, holders match by company name', () => {
  const r = rankCompanies({ insiders: [{ t: 'AA', c: 'Alpha Inc', o: 'P', b: 1, v: 5, f: '2026-01-02' }, { t: 'AA', c: 'Alpha Inc', o: 'P', b: 1, v: 5, f: '2026-01-03' }, { t: 'BB', c: 'Beta Corp', o: 'Q', b: 0, v: 9, f: '2026-01-02' }], congress: [{ ticker: 'BB', asset: 'Beta', name: 'R', filed: '2026-01-04' }], holders: [{ company: 'ALPHA, INC.', holder: 'H', f: '2026-01-05' }] });
  assert.deepEqual(r.map(x => [x.t, x.score, x.last]), [['AA', 5, '2026-01-05'], ['BB', 3, '2026-01-04']]); assert.equal(r[0].bought, 10); assert.equal(r[0].share, 1);
});
