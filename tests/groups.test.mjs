import test from 'node:test'; import assert from 'node:assert/strict';
import { groups } from '../argus/groups.js'; import { readingList } from '../argus/manifest.js';
const M = { phrases: ['vector database'], prefer: ['Postgres'], require: [], exclude: [] }; let n = 0;
const r = (source, title, more = {}) => ({ key: 'k' + ++n, url: `https://example.org/${n}`, title, about: '', sources: [source].flat(), score: 90 - n, why: [], date: null, ...more }), repo = name => r('github', name, { url: 'https://github.com/' + name }), shape = (l, m = M) => groups(l, m).map(g => [g.head.title, ...g.more.map(x => x.r.title)]), apart = (...l) => assert.equal(groups(l, M).length, l.length, l.map(x => x.title).join(' / '));

test('a repository, the discussion of it and its article are one subject', () => {
  const l = [repo('sample/lumenvec'), r('hackernews', 'Show HN: LumenVec – a tiny vector database'), r('wikipedia', 'Lumenvec'), r('hackernews', 'Why we moved from LumenVec to files')], g = groups(l, M); assert.deepEqual(g.map(x => x.more.length), [2, 0]); assert.equal(g[0].more[0].why, 'both about lumenvec');
  apart(repo('one/lumenvec'), repo('two/lumenvec'), r('hackernews', 'Lumenvec 2.0')); // which of the two is meant?
  apart(repo('sample/vector-database'), r('hackernews', 'Vector database news')); apart(repo('sample/server'), r('hackernews', 'Server costs of 2026')); apart(repo('sample/kit'), r('hackernews', 'Kit for beginners')); apart(repo('sample/lumenvec'), r('bluesky', 'Lumenvec made my day'));
});
test('the same title from two places, whatever its case and punctuation', () => { assert.deepEqual(shape([r('hackernews', 'Replicas halved p99; shards didn’t'), r('crossref', 'Something else entirely here'), r('bluesky', 'Replicas halved P99 - shards didn’t')]).map(x => x.length), [2, 1]); assert.equal(shape([r('archive', 'Η αρχαία Νικόπολη της Ηπείρου'), r('openalex', 'Η ΑΡΧΑΙΑ ΝΙΚΟΠΟΛΗ ΤΗΣ ΗΠΕΙΡΟΥ')]).length, 1); });
test('the same news in other words needs three rare words and most of the shorter title', () => {
  assert.equal(shape([r('bluesky', 'Reef groups left scrambling after lawmakers cut the nursery budget'), r('hackernews', 'Lawmakers cut nursery budget, reef groups scrambling')]).length, 1); apart(r('hackernews', 'Lawmakers cut nursery budget for the coming winter season'), r('bluesky', 'A nursery teacher explains budget travel in autumn'));
  const many = ['Falcon', 'Heron', 'Osprey', 'Kestrel', 'Merlin', 'Harrier'].map(b => r('hackernews', `${b} adds hybrid filtering with quantized indexes`)); apart(...many); // six products with the same feature
  apart(r('hackernews', 'Vector database for Postgres users'), r('bluesky', 'A Postgres vector database')); // the words that were searched for say nothing
});
test('a story that everybody shares stays together although its words are no longer rare', () => { const l = Array.from({ length: 9 }, (_, i) => r(i ? 'bluesky' : 'hackernews', `Replicas halved p99 latency while shards failed${i ? ' via feed ' + i : ''}`)); assert.equal(groups(l, M).length, 1); });
test('two papers about one place or method are two papers, a preprint and its journal version are one', () => {
  // Also when one of them is on Hacker News: since a page is one result with all its sources, people who talk about a paper must not make it something else.
  apart(r(['hackernews', 'openalex'], 'Pile field and wooden structures from the Neolithic lakeside settlement of Samplia'), r('crossref', 'Chipped stone industries from the Neolithic lakeside settlement of Samplia')); apart(r(['hackernews', 'wikipedia'], 'List of glacier caves in northern Samplia'), r('wikipedia', 'List of glacier caves in southern Samplia'));
  apart(r('openalex', 'Pile field and wooden structures from the Neolithic lakeside settlement of Samplia'), r('crossref', 'Chipped stone industries from the Neolithic lakeside settlement of Samplia')); assert.equal(shape([r('openalex', 'Artificial reef restoration using nanoclays and hydrogel'), r('crossref', 'Decision letter for “Artificial reef restoration using nanoclays and hydrogel”')]).length, 1);
});
test('a security number decides alone, and two encyclopedia articles never join', () => {
  const g = groups([r('bluesky', 'CVE-2026-10001 critical flaw in Sample Gateway manager 4.2'), r('bluesky', 'CVE-2026-10002 critical flaw in Sample Gateway manager 4.2'), r('hackernews', 'Kritische Lücke, siehe CVE-2026-10001')], M); assert.deepEqual(g.map(x => x.more.length), [1, 0]); assert.equal(g[0].more[0].why, 'both about CVE-2026-10001');
  apart(r('wikipedia', 'Sample reef northern province history'), r('wikipedia', 'Sample reef northern province history (book)'));
});
test('nothing is lost, the order stays, and groups do not chain', () => {
  const a = r('hackernews', 'alpha bravo charlie delta'), b = r('bluesky', 'charlie delta bravo echo foxtrot golf'), c = r('archive', 'echo foxtrot golf hotel'), g = groups([a, b, c], M); assert.deepEqual(g.map(x => [x.head.title, x.more.length]), [[a.title, 1], [c.title, 0]]); assert.deepEqual(groups([], M), []);
});
test('the reading list says which result repeats the one above', () => { const a = r('hackernews', 'One'), t = readingList({ name: 'S', at: '2026-12-22T00:00:00Z', results: [] }, M, { only: [a, { ...r('bluesky', 'Two'), with: a.url }] }); assert.match(t, /2\. Two\n.*\n.*about the same thing as the one above/); assert.doesNotMatch(t.split('2. Two')[0], /same thing as/); });
