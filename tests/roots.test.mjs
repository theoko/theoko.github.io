import test from 'node:test'; import assert from 'node:assert/strict';
import { kin, own, roots, shared, telling } from '../argus/roots.js';
// Made-up papers. An answer of OpenAlex has this shape.
const W = n => 'https://openalex.org/W' + n, cites = (...l) => ({ id: W(Math.random()), referenced_works: l.map(W) }), info = (n, more = {}) => ({ id: W(n), doi: 'https://doi.org/10.1/' + n, display_name: 'Work ' + n, publication_year: 2000 + n, cited_by_count: 100, counts_by_year: [{ year: 2026, cited_by_count: 10 }, { year: 2015, cited_by_count: 90 }], ...more });
test('roots: a work counts once per paper, papers without references say nothing, and two citations are chance', () => {
  assert.deepEqual(shared([cites(1, 1, 2), cites(1, 2), cites(1, 3), { id: W(9), referenced_works: [] }, {}]), { lists: 3, works: [{ id: 'W1', n: 3 }] }); assert.deepEqual(shared(null), { lists: 0, works: [] });
});
test('roots: the share of a work that belongs to the subject', () => {
  assert.equal(own(10, 100, 1000, 200), 0.5); assert.equal(own(10, 100, 1000, 20), 1); assert.equal(own(3, 10, 40, 34048) < 0.001, true); assert.equal(own(3, 10, 40, 0), 1);
  assert.deepEqual(telling([{ id: 'tool', n: 5, cited: 160000 }, { id: 'special', n: 4, cited: 50 }]), ['special', 'tool']);
});
test('roots: papers on the same ground cite three of the works, and short lists of references go first', () => {
  const p = (n, ...l) => ({ ...info(n), referenced_works: l.map(W) }), l = kin([p(20, 1, 2, 3, 50, 51, 52), p(21, 1, 2, 3), p(22, 1, 2, 60), p(23, 1, 2, 3, 4)], ['W1', 'W2', 'W3', 'W4']); assert.deepEqual(l.map(x => [x.title, x.n]), [['Work 23', 4], ['Work 21', 3], ['Work 20', 3]]);
});
const answers = (...l) => { const asked = []; return { asked, fetcher: async u => { asked.push(new URL(u).searchParams.get('filter')); const x = l[asked.length - 1]; return typeof x === 'number' ? { ok: false, status: x, url: u } : { ok: true, status: 200, url: u, json: async () => x }; } }; };
const now = new Date('2026-12-22T12:00Z'), sample = { meta: { count: 50 }, results: [cites(1, 2, 3), cites(1, 2, 3), cites(1, 2, 3), cites(1)] };
test('roots: asks for the papers, the works and the newer papers without the phrase', async () => {
  const a = answers(sample, { results: [info(1), info(2, { counts_by_year: [{ year: 2026, cited_by_count: 9000 }] }), info(3, { display_name: '' })] }, { results: [] }), r = await roots('range "break", out', { now, fetcher: a.fetcher });
  assert.deepEqual([r.of, r.lists, r.from], [50, 4, '2025-01-01']); assert.deepEqual(r.rows.map(x => [x.id, x.n, x.own > 0.1]), [['W1', 4, true], ['W2', 3, false]]); assert.equal(a.asked[0], 'title_and_abstract.search:"range break out",from_publication_date:2022-01-01'); assert.equal(a.asked.length, 2, 'two works are too few to look for relatives');
  const b = answers(sample, { results: [info(1), info(2), info(3)] }, { results: [{ ...info(30), referenced_works: [1, 2, 3].map(W) }] }), s = await roots('breakout', { now, fetcher: b.fetcher }); assert.equal(b.asked[2], 'cites:W1|W2|W3,from_publication_date:2025-01-01,title_and_abstract.search:!"breakout"'); assert.deepEqual(s.missed.map(x => x.title), ['Work 30']);
});
test('roots: a source that fails is named, and the first list stays when only the second fails', async () => {
  assert.deepEqual(await roots('x', { now, fetcher: answers(429).fetcher }), { error: 'rate_limited' }); const r = await roots('x', { now, fetcher: answers(sample, { results: [info(1), info(2), info(3)] }, 500).fetcher }); assert.equal(r.rows.length, 3); assert.deepEqual(r.missed, { error: 'server_error' });
  assert.deepEqual((await roots('x', { now, fetcher: answers({ meta: { count: 1 }, results: [] }).fetcher })).rows, []); assert.equal((await roots('  ', { now })).of, 0);
});
