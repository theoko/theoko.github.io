import test from 'node:test'; import assert from 'node:assert/strict';
import { ADVICE, again, hints, mark, tally, view, worth } from '../argus/learn.js';
const r = (key, title, sources = ['wikipedia'], more = {}) => ({ key, url: 'https://example.org/' + key, title, about: '', sources, score: 50, why: [], date: null, ...more }), all = (l, v, m = {}) => l.reduce((a, x) => mark(a, x, v), m);
const M = { phrases: ['solar power'], prefer: ['Greece'], require: [], exclude: [], sources: ['wikipedia', 'hackernews'] };

test('a mark can be changed and taken away', () => {
  let m = mark({}, r('a', 'One'), 'keep'); assert.equal(m.a.v, 'keep'); m = mark(m, r('a', 'One'), 'drop'); assert.equal(m.a.v, 'drop'); assert.deepEqual(mark(m, r('a', 'One'), 'drop'), {});
});
test('a full list lets go of the oldest left-out results before any kept one', () => {
  let m = mark({}, r('first', 'Kept long ago'), 'keep'); for (let i = 0; i < 405; i++) m = mark(m, r('d' + i, 'x'), 'drop'); assert.equal(Object.keys(m).length, 400); assert.equal(m.first.v, 'keep'); assert.equal(m.d0, undefined); assert.equal(m.d404.v, 'drop');
});
test('left-out results leave the list, and kept ones stay after the source forgets them', () => {
  const now = [r('a', 'A', ['wikipedia'], { fresh: true }), r('b', 'B', ['wikipedia'], { fresh: true }), r('c', 'C')], m = all([r('b', 'B')], 'drop', all([r('c', 'C'), r('gone', 'Gone')], 'keep')), v = view(now, m);
  assert.deepEqual([v.all, v.fresh, v.kept, v.out].map(l => l.map(x => x.key)), [['a', 'c'], ['a'], ['gone', 'c'], ['b']]);
});
test('the ledger tells a silent source from an empty one', () => {
  const run = (found, errors) => ({ at: '2026-12-22T08:00:00Z', lanes: [{ id: 'wikipedia', found, errors }, { id: 'hackernews', found: 1, errors: [] }] }); let l = tally({}, run(5, [])); assert.deepEqual(l.wikipedia, { runs: 1, found: 5, silent: 0, empty: 0, last: '2026-12-22' });
  for (let i = 0; i < 3; i++) l = tally(l, run(0, ['timeout'])); assert.equal(l.wikipedia.silent, 3); assert.equal(worth(l, {}, ['wikipedia'])[0].advice, 'silent'); assert.match(ADVICE.silent(l.wikipedia), /3 searches/);
  l = tally(l, run(0, [])); assert.equal(l.wikipedia.silent, 0); l = tally(tally(l, run(0, [])), run(0, [])); assert.equal(worth(l, {}, ['wikipedia'])[0].advice, 'empty'); l = tally(l, run(2, ['timeout'])); assert.equal(worth(l, {}, ['wikipedia'])[0].advice, '');
});
test('a run in which no source answered counts against none of them', () => {
  const off = { at: '2026-12-22T08:00:00Z', lanes: [{ id: 'wikipedia', found: 0, errors: ['network'] }, { id: 'hackernews', found: 0, errors: ['network'] }] }; assert.deepEqual(tally(undefined, off), {}); const l = { wikipedia: { runs: 2, found: 3, silent: 2, empty: 0, last: null } }; assert.equal(tally(l, off), l);
});
test('a changed manifest scores the same results again, without a search', () => {
  const N = Date.parse('2026-12-22'), m = { ...M, days: 365, minScore: 1 }, rows = [r('a', 'Solar power stocks'), r('b', 'Solar power storage', ['wikipedia', 'hackernews']), r('c', 'Solar power news', ['hackernews'])];
  assert.deepEqual(again(rows, { ...m, prefer: ['storage'], exclude: ['stocks'] }, N).map(x => [x.key, x.score, x.why.length]), [['b', 43, 2], ['c', 30, 1]]); assert.deepEqual(again(rows, { ...m, sources: ['wikipedia'] }, N).map(x => x.key), ['b', 'a']);
});
test('a source is judged by what was kept from it, and only after enough marks', () => {
  const l = { wikipedia: { runs: 1, found: 9, silent: 0, empty: 0 }, hackernews: { runs: 1, found: 9, silent: 0, empty: 0 } }, k = all([r('a', 'A', ['wikipedia', 'hackernews']), r('b', 'B', ['wikipedia'])], 'keep');
  assert.deepEqual(worth(l, k, M.sources).map(x => [x.id, x.kept, x.only]), [['wikipedia', 2, 1], ['hackernews', 1, 0]]);
  const three = all([1, 2, 3].map(i => r('h' + i, 'H', ['hackernews'])), 'drop'); assert.equal(worth(l, three, M.sources).find(x => x.id === 'hackernews').advice, ''); assert.equal(worth(l, mark(three, r('h4', 'H', ['hackernews']), 'drop'), M.sources).find(x => x.id === 'hackernews').advice, 'unwanted');
});
test('words come from both sides, never from the subject itself', () => {
  const m = all([r('x1', 'Solar power stocks to buy'), r('x2', 'Best stocks: solar power'), r('x3', 'Stocks and Greece')], 'drop', all([r('k1', 'Solar power storage in Crete'), r('k2', 'Battery storage for islands'), r('k3', 'Storage and the grid in Greece')], 'keep'));
  assert.deepEqual(hints(m, M), { prefer: ['storage'], exclude: ['stocks'] }); assert.deepEqual(hints(m, { ...M, prefer: ['storage'], exclude: ['stock'] }), { prefer: [], exclude: [] });
});
test('too few marks give no advice', () => { assert.deepEqual(hints(all([r('a', 'Storage storage'), r('b', 'Storage')], 'keep'), M), { prefer: [], exclude: [] }); assert.deepEqual(hints(undefined, M), { prefer: [], exclude: [] }); });
