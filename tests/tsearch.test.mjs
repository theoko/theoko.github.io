import test from 'node:test'; import assert from 'node:assert/strict';
import { build, pagerank, louvain, svd, wikiLinks, choose, groupNames, NAMING } from '../tsearch/build.js'; import { Engine, sentences, mark } from '../tsearch/engine.js'; import { tokens, tidy, words, fold, RULES } from '../tsearch/text.js'; import { root, sameNoun } from '../tsearch/greek.js'; import { pack, belongs } from '../tsearch/pack.js'; import { otherNames, Names, SHORT } from '../tsearch/names.js'; import { CASES, check, fits } from '../tsearch/cases.js';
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
test('a group is named by the page that its own words describe, not by the one with the most links', () => {
  const d = (t, b, n) => ({ t, b, n }), docs = [d('Techno', 'Techno is electronic music from Detroit.'), d('Music (art)', 'Music is the art of sound.'), d('House music', 'House music is made for a dance.'), d('Opera', 'Opera is music with a play.'), d('Violin', 'A violin makes music with strings.'), d('Music theory at length', 'A note on music.', 'note-1'), d('Physics', 'Physics studies matter.'), d('Atom', 'An atom is matter, says physics.'), d('Light', 'Light is a wave in physics.')], com = [0, 0, 0, 0, 0, 0, 1, 1, 1], pr = [1, 0.6, 0.3, 0.2, 0.2, 0.1, 0.5, 0.9, 0.2], edges = [0, 1, 0, 2, 0, 3, 0, 4, 0, 5, 1, 2, 1, 3, 6, 7, 7, 8, 6, 8], g = groupNames(docs, com, pr, edges);
  assert.deepEqual(g.map(x => docs[x.top[0]].t), ['Music (art)', 'Physics']); assert.deepEqual(g.map(x => x.size), [6, 3]); assert.equal(g[0].terms[0], 'music'); assert.ok(!g[0].top.includes(5), 'a note names no group'); assert.deepEqual(groupNames([d('Only note', 'x y', 'n')], [0], [1], []).map(x => x.top), [[0]], 'unless there is nothing else'); assert.equal(ix.names.reduce((s, x) => s + x.size, 0), 24); assert.equal(ix.naming, NAMING); assert.match(docs[g[1].top[0]].t, /Physics/);
});
test('maths: PageRank adds up to one, SVD finds the axes, Louvain splits two cliques', () => {
  const p = pagerank([[1], [2], [0], [0]]); assert.ok(Math.abs([...p].reduce((a, b) => a + b, 0) - 1) < 1e-9); assert.equal([...p].indexOf(Math.max(...p)), 0);
  const { S } = svd([[[0, 3]], [[1, 2]], [[2, 1]]], 3, 2); assert.ok(Math.abs(S[0] - 3) < 1e-6 && Math.abs(S[1] - 2) < 1e-6, [...S].join());
  const adj = Array.from({ length: 8 }, (_, i) => new Map(Array.from({ length: 8 }, (_, j) => [j, 1]).filter(([j]) => j !== i && j >> 2 === i >> 2))); adj[0].set(4, 1); adj[4].set(0, 1); const c = louvain(adj); assert.equal(new Set(c.slice(0, 4)).size, 1); assert.equal(new Set(c.slice(4)).size, 1); assert.notEqual(c[0], c[4]);
});
test('text: abbreviations do not end a sentence, marks keep the text', () => { assert.equal(sentences('He met Dr. Smith in the U.S. Army camp near here. Then the whole group left for home.').length, 2); assert.equal(mark('Planets and planet.', tokens('planet')).map(x => x[0]).join(''), 'Planets and planet.'); assert.deepEqual(mark('Planets', tokens('planet')), [['Planets', true]]); });

test('links of a page: article names only, tidy, once, none from notes or comments', () => {
  const w = "'''A''' is [[light|bright]] and [[Light]], see [[tf–idf#Uses|uses]], [[2001: A Space Odyssey]], [[machine_learning ]].<ref>[[Hidden note]]</ref><ref name=x /> <!-- [[Old]] --> [[File:X.png|thumb|a [[River]] view]] [[Category:Things]] [[:de:Licht]] [[#Here]] {{Infobox|x=[[Alan Turing]]}}";
  assert.deepEqual(wikiLinks(w), ['Light', 'Tf–idf', '2001: A Space Odyssey', 'Machine learning', 'River', 'Alan Turing']); assert.deepEqual(wikiLinks(''), []);
});

test('the crawl gives every seed its share, best voted pages first', () => {
  const v = new Map([['Ring', { Algebra: 3 }], ['Field', { Algebra: 2 }], ['Group', { Algebra: 5 }], ['Bean', { Coffee: 0.1 }], ['Cup', { Coffee: 0.2, Algebra: 0.1 }]].map(([t, m]) => [t, new Map(Object.entries(m))]));
  assert.deepEqual(choose(v, new Map([['Algebra', 2], ['Coffee', 1]]), 4), [['Cup', 'Coffee'], ['Group', 'Algebra'], ['Bean', 'Coffee'], ['Ring', 'Algebra']]); v.set('Earth', new Map([['Algebra', 4], ['Coffee', 3]])); assert.deepEqual(choose(v, new Map([['Algebra', 900], ['Coffee', 1]]), 3).map(x => x[0]), ['Cup', 'Earth', 'Bean'], 'a page that everyone points to does not wait for its seed'); assert.equal(choose(v, new Map(), 99).length, 6); assert.deepEqual(choose(new Map(), new Map(), 3), []);
});

test('holes left by pronunciations are closed, real parentheses stay', () => {
  for (const [a, b] of [['Crete ( KREET) is an island.', 'Crete is an island.'], ['Plato ( PLAY-toh; Ancient Greek: Πλάτων) was', 'Plato (Ancient Greek: Πλάτων) was'], ['Unix ( , YOO-niks; trademarked as UNIX) is', 'Unix (trademarked as UNIX) is'], ['It ( ) is', 'It is'], ['The Odyssey (, ODD-iss-ee; Ancient Greek: Ὀδύσσεια, romanized: Odýsseia [odyˈsːeːˌja]) is', 'The Odyssey (Ancient Greek: Ὀδύσσεια, romanized: Odýsseia) is'], ['An array [1, 2] stays', 'An array [1, 2] stays'], ['A set (of ABC things) has ( many small) parts', 'A set (of ABC things) has (many small) parts']]) assert.equal(tidy(a), b);
  assert.deepEqual(sentences('Aristotle (Ancient Greek: Ἀριστοτέλης; 384–322 BC) was an ancient Greek philosopher. He wrote a great deal about nature.'), ['Aristotle (Ancient Greek: Ἀριστοτέλης; 384–322 BC) was an ancient Greek philosopher.', 'He wrote a great deal about nature.']);
});

import { topics, withNotes } from '../tsearch/build.js'; import { CODE, PROJECTS, chain, relation, findProjects, followUp, rankCompanies, named } from '../tsearch/answers.js'; import fs from 'node:fs';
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
  assert.deepEqual(findProjects('teddyOS').map(p => p.repo), ['os']); assert.deepEqual(findProjects('messenger'), [], 'a common word alone brings no card on the web tab'); assert.deepEqual(findProjects('messenger', true).map(p => p.repo), ['messenger']); assert.equal(findProjects('linux desktop', true)[0].repo, 'os'); assert.equal(findProjects('', true).length, PROJECTS.length + CODE.length); assert.equal(new Set(CODE.map(p => p.repo)).size, CODE.length);
  assert.equal(followUp('and when was it built?', 'Parthenon'), 'Parthenon and when was it built?'); assert.equal(followUp('history of Rome', 'Parthenon'), 'history of Rome'); assert.equal(followUp('where is it', undefined), 'where is it');
});
test('rankings: people count once, buying weighs more than selling, holders match by company name', () => {
  const r = rankCompanies({ insiders: [{ t: 'AA', c: 'Alpha Inc', o: 'P', b: 1, v: 5, f: '2026-01-02' }, { t: 'AA', c: 'Alpha Inc', o: 'P', b: 1, v: 5, f: '2026-01-03' }, { t: 'BB', c: 'Beta Corp', o: 'Q', b: 0, v: 9, f: '2026-01-02' }], congress: [{ ticker: 'BB', asset: 'Beta', name: 'R', filed: '2026-01-04' }], holders: [{ company: 'ALPHA, INC.', holder: 'H', f: '2026-01-05' }] });
  assert.deepEqual(r.map(x => [x.t, x.score, x.last]), [['AA', 5, '2026-01-05'], ['BB', 3, '2026-01-04']]); assert.equal(r[0].bought, 10); assert.equal(r[0].share, 1);
});

const small = (pages, also) => { const l = pages.map(([t, b, e]) => ({ t, b: `${t}. ${b}`, e: e || 0, links: [] })), ix = build(l, { k: 4 }); ix.also = also; return new Engine(l.map(d => [d.t, d.b, d.e]), ix); };
const PAGES = [['World War II', 'A global conflict of the last century.', 'Βʹ Παγκόσμιος Πόλεμος'], ['Influenza', 'An illness of the airways that comes every winter.', 'Γρίπη'], ['Machine learning', 'Programs that learn from data.'], ['ML (programming language)', 'ML is a language. ML has types, and ML came from a lab.'], ['United States', 'A country in North America.'], ['World Health Organization', 'An agency for health.'], ['Black hole', 'A star that fell in.'], ['Flute', 'A flu flu sound comes from this instrument.'], ['UK garage', 'A kind of dance music.'], ['United Kingdom', 'A country in Europe.']], ALSO = ['WW2|WWII|Second World War', 'Flu|The flu', 0, 0, 'USA', 'WHO', 0, 0, 0, 'UK|Britain'];
test('other names: short forms lead to the page, the words as typed stay one click away', () => {
  const e = small(PAGES, ALSO), first = (q, o) => e.search(q, o).hits[0]?.d.t;
  for (const [q, t] of [['ww2', 'World War II'], ['WWII', 'World War II'], ['what was the second world war', 'World War II'], ['flu', 'Influenza'], ['ml', 'Machine learning'], ['usa', 'United States'], ['ΗΠΑ', 'United States'], ['γριπη', 'Influenza'], ['uk', 'United Kingdom'], ['who', 'World Health Organization']]) assert.equal(first(q), t, q);
  assert.equal(first('ml', { plain: true }), 'ML (programming language)'); assert.equal(first('flu', { plain: true }), 'Flute'); assert.deepEqual(e.search('ww2').found.map(f => [f.name, e.docs[f.i].t]), [['ww2', 'World War II']]); assert.equal(e.suggest('wwii'), null); assert.equal(e.complete('ww2')[0], 'World War II');
  assert.deepEqual(named(e, 'how are ww2 and the uk connected').map(i => e.docs[i].t), ['World War II', 'United Kingdom']);
});
test('other names: a title is never rewritten, and small words stay words', () => {
  const e = small(PAGES, ALSO), read = q => e.read(q).text; assert.equal(read('uk garage'), 'uk garage'); assert.equal(read('who is tired'), 'who is tired'); assert.equal(read('tell us more'), 'tell us more'); assert.match(read('WHO health report'), /^World Health Organization/); assert.match(read('us health'), /^United States/); assert.equal(read('the flute'), 'the flute'); assert.equal(read(''), '');
  assert.equal(e.search('what is a black hole').hits[0].d.t, 'Black hole'); assert.equal(e.search('black holes').hits[0].d.t, 'Black hole'); assert.equal(e.search('black holes').exact, true);
});
test('other names: only spellings that add something are kept', () => {
  assert.deepEqual(otherNames('World War II', ['World war ii', 'WW2', 'World War 2', 'Second World War', 'WWII', 'Causes of World War II', 'The World War II', 'WW2 (film)', 'A very long name that nobody would ever type here', '1939']).sort(), ['Second World War', 'WW2', 'WWII', 'World War 2']);
  assert.ok(otherNames('X', Array.from({ length: 40 }, (_, i) => 'Name ' + String.fromCharCode(97 + i % 26) + i)).length <= 8);
  const all = Object.values(SHORT).flatMap(s => s.split('|')); assert.ok(all.every(s => words(s).length && words(s).length <= 5)); assert.equal(new Names([], new Map()).find('ww2').length, 0);
});
test('self-test: knows a hit, a near miss and a page that is not there', () => {
  const e = small(PAGES, ALSO); assert.deepEqual([check(e, { q: 'ww2', want: 'World War II' }).ok, check(e, { q: 'machine learnin', want: 'Machine *' }).ok], [true, true]); const miss = check(e, { q: 'ml', want: 'ML (programming language)' }); assert.equal(miss.ok, false); assert.equal(miss.known, true); assert.equal(check(e, { q: 'flu', want: 'Opera' }).known, false);
  assert.ok(fits('Python *', 'Python (programming language)') && fits('* Commission', 'Trade Commission') && !fits('Film', 'Film editing')); assert.ok(CASES.length > 50); assert.equal(new Set(CASES.map(c => c.q)).size, CASES.length);
});

test('built in small steps, the engine is the same and lets the page breathe', async () => {
  const pages = docs.map(d => [d.t, d.b, d.e]), whole = new Engine(pages, ix); let rests = 0; const slow = await Engine.build(pages, ix, { slice: -1, rest: async () => { rests++; } }); assert.ok(rests > 2, `${rests} breaks`);
  for (const q of ['galaxies orbits', 'cooking basics', 'αστρονομια', 'recipes telescopes', 'the of']) assert.deepEqual(slow.search(q), whole.search(q), q); assert.deepEqual([...slow.stemIds], [...whole.stemIds]); assert.deepEqual(slow.dl, whole.dl);
  assert.ok((await Engine.build(pages, ix)).search('cooking basics').hits.length > 0, 'with the breaks of a real page');
  let early = 0; const e = await Engine.build(pages, ix, { linked: x => { early++; assert.equal(x.base, pages.length); assert.deepEqual(x.nb, whole.nb); assert.deepEqual([...x.titles], [...whole.titles]); assert.equal(x.names, undefined, 'before the text is read'); } }); assert.equal(early, 1); assert.ok(e.names);
});
test('Greek: a word is found in every case and number, and two titles with one root stay apart', () => {
  const same = l => new Set(l.split(' ').map(w => root(words(w)[0]))).size; for (const l of ['νεφρός νεφρού νεφρό νεφροί νεφρών νεφρούς', 'μέλισσα μέλισσας μέλισσες μελισσών', 'πόλη πόλης πόλεις πόλεων πόλεως', 'παιδί παιδιού παιδιά παιδιών', 'όνομα ονόματος ονόματα ονομάτων', 'πλανήτης πλανήτη πλανήτες πλανητών']) assert.equal(same(l), 1, l);
  assert.notEqual(root('γατα'), root('γραμμα')); assert.equal(root('παν'), 'παν'); assert.equal(root('planets'), 'planets', 'other alphabets are left alone');
  const e = small([['Sun', 'The star in the middle.', 'Ήλιος'], ['Helium', 'A light gas.', 'Ήλιο'], ['Lung', 'An organ for the air.', 'Πνεύμονας'], ['Pneumonia', 'An illness of the lung.', 'Πνευμονία'], ['Athens', 'A city.', 'Αθήνα'], ['Athens Biennale', 'An art show.', 'Μπιενάλε Αθήνας'], ['World War II', 'A war of the last century.', 'Βʹ Παγκόσμιος Πόλεμος'], ['Kidney', 'An organ that cleans the blood.', 0]]);
  for (const [q, t] of [['ήλιο', 'Helium'], ['ήλιος', 'Sun'], ['πνευμόνων', 'Lung'], ['πνευμονίας', 'Pneumonia'], ['της Αθήνας', 'Athens'], ['τη μπιενάλε της Αθήνας', 'Athens Biennale'], ['δευτέρου παγκοσμίου πολέμου', 'World War II'], ['νεφρού', 'Kidney'], ['νεφροί', 'Kidney']]) assert.equal(top(e, q), t, q);
  assert.deepEqual(e.search('αθηνας').hits.map(h => h.d.t).sort(), ['Athens', 'Athens Biennale'], 'also inside other titles'); assert.equal(e.suggest('αθηνας'), null, 'nothing to correct'); assert.equal(e.suggest('πνευμωνας'), 'πνεύμονας', 'a correction keeps its accent');
  const w = small([['Sugar', 'It is sweet.', 'Ζάχαρη'], ['Diabetes', 'An illness.', 'Σακχαρώδης διαβήτης'], ['Slavery', 'People owned by people.', 'Δουλεία'], ['Employment', 'Work for pay.', 'Απασχόληση'], ['Water polo', 'A game in the water.', 'Υδατοσφαίριση'], ['Wolf', 'An animal.', 'Γκρίζος λύκος'], ['Lycia', 'A land of old.', 'Λυκία'], ['Moon', 'It goes around the Earth.', 'Σελήνη']]);
  for (const [q, t] of [['ζάχαρης', 'Sugar'], ['ζάχαρο', 'Diabetes'], ['δουλεία', 'Slavery'], ['δουλειά', 'Employment'], ['Δουλειά', 'Employment'], ['δουλείας', 'Slavery'], ['πόλο', 'Water polo'], ['πόλης', undefined], ['λύκοι', 'Wolf'], ['Λυκίας', 'Lycia'], ['το φεγγάρι', 'Moon']]) assert.equal(top(w, q), t, q);
  assert.equal(w.suggest('σεληνης'), null, 'known in another case'); assert.equal(w.suggest('σεληνι'), 'σελήνη', 'no case of it, but it sounds the same'); assert.equal(w.suggest('διαβετης'), 'διαβήτης'); assert.equal(w.suggest('Κόστος διαβετης'), null, 'Greek words are corrected one at a time'); assert.equal(w.suggest('emploiment Κόστος'), 'employment κόστος', 'the other word stays as typed');
  const b = small([['Saturn', 'A planet with rings.', 'Κρόνος (πλανήτης)'], ['Table (furniture)', 'Four legs and a top.', 'Τραπέζι'], ['Periodic table', 'A table of the elements in a table.', 0], ['Table (database)', 'Rows and columns.', 0]]); b.ix.pr[1] = 1; const again = new Engine(b.docs.map(d => [d.t, d.b, d.e]), b.ix); assert.equal(top(again, 'κρόνος'), 'Saturn'); assert.equal(top(again, 'table'), 'Table (furniture)', 'the best known of the two'); assert.equal(top(again, 'periodic table'), 'Periodic table');
  e.addFiles([{ name: 'diary.txt', text: 'μέλισσες στον κήπο' }]); assert.equal(top(e, 'μέλισσα'), 'diary.txt', 'words of a file that came later');
});
test('Greek inside a question: each name stands for its page, and the verbs that no English text has are left out', () => {
  const e = small([['Paris', 'Paris is the capital and largest city of France.', 'Παρίσι'], ['France', 'France is a country with many towns and rivers.', 'Γαλλία'], ['Capital city', 'The city of a government.', 'Πρωτεύουσα'], ['Penicillin', 'A medicine from mould.', 'Πενικιλίνη'], ['Mars', 'A red planet. Nobody found life there.', 'Άρης (πλανήτης)'], ['Life', 'What living things have.', 'Ζωή'], ['Atom', 'The smallest piece of an element.', 'Άτομο'], ['City', 'A large town.', 'Πόλη'], ['Monastery', 'A house of monks.', 'Μονή']]), read = q => e.read(q).text;
  assert.equal(read('πρωτεύουσα της Γαλλίας'), 'Capital city France'); assert.ok(e.search('πρωτεύουσα της Γαλλίας').hits.slice(0, 2).some(h => h.d.t === 'Paris')); assert.equal(top(e, 'capital of france'), 'Paris', 'the page whose first sentence has both');
  assert.equal(read('ποιος ανακάλυψε την πενικιλίνη'), 'Penicillin'); assert.equal(top(e, 'ποιος ανακάλυψε την πενικιλίνη'), 'Penicillin'); assert.ok(e.search('ποιος ανακάλυψε την πενικιλίνη').exact); assert.equal(top(e, 'ζωή στον Άρη'), 'Mars');
  assert.deepEqual(e.names.find('10 άτομα').map(f => f.name), [], '"10 people" are not atoms'); assert.equal(e.names.find('άτομα').length, 1); for (const q of ['πολύ ωραίο φως', 'μόνο ένα δέντρο']) assert.deepEqual(e.names.find(q), [], q);
  for (const [a, b, yes] of [['ελιεσ', 'ελια', 1], ['αρη', 'αρησ', 1], ['πολεισ', 'πολη', 1], ['παιδιων', 'παιδι', 1], ['πολυ', 'πολη', 0], ['μονο', 'μονη', 0], ['ποδηλατο', 'ποδι', 0]]) assert.equal(sameNoun(a, b), !!yes, a + ' ' + b);
  e.addFiles([{ name: 'taxidi.txt', text: 'Σημειώσεις για το ταξίδι στη Γαλλία, με όλα τα τρένα και τα ξενοδοχεία.' }]); const r = e.search('Γαλλία'), mine = r.hits.find(h => h.d.own); assert.equal(r.hits[0].d.t, 'France'); assert.ok(mine, 'own files are searched in the words as typed'); assert.ok(mark(mine.d.b, r.marks).some(([w, on]) => on && w === 'Γαλλία')); assert.ok(e.overview({ ...r, hits: [mine] }).some(p => p.d.own));
});
test('two subjects in one question: the page named in it comes before those that only mention it, and the summary stays with its subject', () => {
  const l = [['Bread', 'Bread is a food from flour and water.', 0, ['Flour', 'Oven']], ['Kvass', 'Kvass is a drink that people make from old bread. They wet the bread and wait.', 0, ['Oven']], ['Flour', 'Flour is ground grain.', 0, ['Bread']], ['Oven', 'An oven makes heat for bread and other food.', 0, ['Bread']], ['Bread (band)', 'Bread was a rock band whose songs about bread were rare, and the band Bread sold many records.', 0, ['Kvass']], ...['Ship', 'Violin', 'Glacier', 'Copper', 'Pigeon', 'Lawyer'].map(n => [n, `${n} is a word with a story, and people make much of it.`, 0, ['Kvass']])], at = new Map(l.map((d, i) => [d[0], i])), D = l.map(([t, b, e, links]) => ({ t, b, e, links: links.map(x => at.get(x)) })), e = new Engine(D.map(d => [d.t, d.b, d.e]), build(D, { k: 4 }));
  assert.equal(top(e, 'how to make bread'), 'Bread'); const o = e.overview(e.search('bread'), 8); assert.equal(o[0].s, 'Bread is a food from flour and water.', 'what it is comes first, also when that is short'); assert.ok(o.some(p => p.d.t === 'Oven')); assert.ok(!o.some(p => p.d.t === 'Bread (band)'), 'not linked, so about something else');
  assert.deepEqual(sentences('Greece shares borders with Albania to the north; Bulgaria and Turkey are further to the east of it.').length, 1, 'an English semicolon goes on'); assert.equal(sentences('Πού είναι το μεγάλο πράσινο σπίτι; Είναι κοντά στη θάλασσα του νησιού.').length, 2, 'a Greek one asks');
});
test('the ready-made word index gives the same engine, and one that belongs to other pages is not used', async () => {
  const pages = docs.map(d => [d.t, d.b, d.e]), whole = new Engine(pages, ix), box = JSON.parse(JSON.stringify(pack(whole))), e = new Engine(pages, ix, box), later = await Engine.build(pages, ix, { ready: Promise.resolve(box) });
  for (const x of [e, later]) {
    assert.ok(x.box, 'used'); assert.deepEqual([...x.stemIds.keys()].sort(), [...whole.stemIds.keys()].sort()); assert.deepEqual(x.dl, whole.dl); for (const s of whole.stemIds.keys()) { assert.deepEqual(x.pages(s), whole.pages(s), s); assert.equal(x.spread(x.stemIds.get(s)), whole.spread(whole.stemIds.get(s))); }
    for (const q of ['galaxies orbits', 'cooking basics', 'αστρονομια', 'recipes telescopes', 'the of', 'telescpes']) { assert.deepEqual(x.search(q), whole.search(q), q); assert.equal(x.suggest(q), whole.suggest(q), q); }
    x.addFiles([{ name: 'my trip.txt', text: 'telescopes in Patagonia' }]); assert.equal(top(x, 'patagonia'), 'my trip.txt'); assert.ok(x.search('telescopes').hits.some(h => h.d.own));
  }
  const raw = pages.map(([t, b, g]) => ({ t, b, e: g || '' })); assert.ok(belongs(box, raw)); for (const [i, k] of [[3, 't'], [5, 'b']]) assert.ok(!belongs(box, raw.map((d, j) => (j === i ? { ...d, [k]: 'x' + d[k] } : d)))); assert.ok(!belongs(box, raw.slice(1))); assert.ok(!belongs(null, raw)); assert.ok(!belongs({ ...box, mark: box.mark.replace(/^\d+/, 0) }, raw), 'other rules');
  const other = new Engine(pages.slice(1), build(docs.slice(1), { k: 8 }), box); assert.equal(other.box, null); assert.ok(other.search('cooking basics').hits.length, 'it reads the pages itself'); for (const ready of [null, Promise.resolve(null)]) assert.deepEqual((await Engine.build(pages, ix, { ready })).search('galaxies'), whole.search('galaxies'));
  // Steps and weights that need more than one byte.
  const far = Array.from({ length: 400 }, (_, i) => [`Page ${i}`, i === 1 || i === 399 ? 'zebra '.repeat(i) : 'grass', 0]), fx = build(far.map(([t, b]) => ({ t, b, e: 0, links: [] })), { k: 2 }), f = new Engine(far, fx); assert.deepEqual(new Engine(far, fx, pack(f)).pages('zebra'), [1, 1, 399, 399]);
});
test('RULES goes up with every change to the words, so that no page uses an index made by the old ones', () => {
  const text = 'The Greeks were reading about black holes, C++ and boxes; stories running, passed, classes. Οι Έλληνες διάβαζαν για τις μαύρες τρύπες στο 2ο βιβλίο. Ærø, naïve café, 19th'; let h = 7; for (const c of [...words(text), '|', ...tokens(text)].join(' ')) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0;
  assert.deepEqual([RULES, h], [1, 2350315297], 'words() or tokens() answers differently. Raise RULES in text.js, then write the new pair here.');
});
test('the short way through a text without accents gives what the long way gives', () => {
  const long = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ'); for (let c = 0; c < 0xd800; c++) { const s = 'A' + String.fromCharCode(c) + 'b'; assert.equal(fold(s), long(s), c.toString(16)); }
});
test('map: colors for the graphics card, and no card at all is no error', async () => {
  const { byProcessor, tints, lights, OUT, SHOWN } = await import('../tsearch/gl.js'); assert.deepEqual([...tints(2, i => [['#4fc3f7', '#5b7486'][i], [SHOWN, OUT][i]])], [79, 195, 247, 255, 91, 116, 134, 0]);
  const had = globalThis.document, asked = [], page = gl => ({ createElement: () => ({ getContext: (...a) => { asked.push(a); return gl; } }) }); try {
    globalThis.document = page(null); assert.equal(lights([0, 1], 2), null); assert.equal(asked[0][0], 'webgl2'); assert.equal(asked[0][1].failIfMajorPerformanceCaveat, true);
    let lost = 0, drawn = 0; const slow = { RENDERER: 1, getParameter: x => (x === 1 ? 'WebKit WebGL' : 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'), getExtension: x => (x === 'WEBGL_lose_context' ? { loseContext: () => { lost++; } } : { UNMASKED_RENDERER_WEBGL: 2 }), createProgram: () => { drawn++; } }; globalThis.document = page(slow); assert.equal(lights([0, 1], 2), null); assert.deepEqual([lost, drawn], [1, 0]);   // the processor would have to draw it
  } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; }
  assert.ok(['llvmpipe (LLVM 15)', 'Microsoft Basic Render Driver', 'Apple Software Renderer'].every(byProcessor)); assert.ok(!['Apple GPU', 'Adreno (TM) 740', 'Mali-G715', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)', 'Intel Iris OpenGL Engine'].some(byProcessor));
});
test('search: an everyday word that no page has is no slip of another word, and a real slip is still corrected', () => {
  const e = small([['Coffee', 'A drink from roasted beans.', 0], ['Lumber', 'Wood that is cut into boards.', 0], ['Culture', 'What people share.', 0], ['Coffee house', 'A place that serves coffee.', 0]]);
  for (const q of ['toffee', 'plumber', 'plumbers', 'vulture', 'best toffee']) assert.equal(e.suggest(q), null, q); assert.equal(e.suggest('cofee'), 'coffee'); assert.equal(e.suggest('lumbar'), 'lumber'); assert.equal(e.search('toffee').hits.length, 0);
});
