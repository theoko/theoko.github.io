import test from 'node:test'; import assert from 'node:assert/strict'; import { ago, brought, cut, dated, day, deaf, forget, noted, recall, remember, silent, since, stale, when } from '../argus/past.js';
const NOW = Date.parse('2026-12-22T12:00:00Z'), back = h => new Date(NOW - h * 3600e3).toISOString();
test('argus past: a result keeps the day it was first found, and the first run of a subject has no such days', () => {
  const run = (at, ...l) => ({ at, lanes: [], results: l.map(([key, fresh]) => ({ key, fresh })) }), days = r => Object.fromEntries(r.results.map(x => [x.key, x.first]));
  const one = dated(run('2026-12-20T08:00:00Z', ['a', false], ['b', false]), undefined); assert.deepEqual(days(one), { a: undefined, b: undefined });
  const two = dated(run('2026-12-21T08:00:00Z', ['a', false], ['c', true]), one); assert.deepEqual(days(two), { a: undefined, c: '2026-12-21' });
  const three = dated(run('2026-12-22T08:00:00Z', ['a', false], ['c', false], ['d', true]), two); assert.deepEqual(days(three), { a: undefined, c: '2026-12-21', d: '2026-12-22' });
});
test('argus past: reading on forgets no page that was seen', () => {
  const l = (n, w) => Array.from({ length: n }, (_, i) => `${w}/${i}`), had = l(2400, 'old'), more = l(500, 'new'), all = noted(more, had); assert.equal(all.length, 2900); assert.ok([...had, ...more].every(k => all.includes(k)));
  const full = noted(l(500, 'later'), all); assert.equal(full.length, 3000); assert.deepEqual(full.slice(0, 500), l(500, 'later'), 'a full list lets go of the oldest'); assert.deepEqual(noted(['a', 'b'], ['b', 'c']), ['a', 'b', 'c']); assert.deepEqual(noted(['a'], undefined), ['a']);
});
test('argus past: a run counts as deaf only when every source failed', () => {
  const lane = (found, ...errors) => ({ found, errors }); assert.equal(deaf({ lanes: [lane(0, 'timeout'), lane(0, 'unreachable')] }), true); assert.equal(deaf({ lanes: [lane(0, 'timeout'), lane(0)] }), false); assert.equal(deaf({ lanes: [lane(3, 'timeout')] }), false); assert.equal(deaf({ lanes: [] }), false);
  assert.equal(cut({ lanes: [lane(0, 'timeout'), lane(0, 'unreachable')] }), true); assert.equal(cut({ lanes: [lane(0, 'unreachable'), lane(0, 'used_up')] }), false, 'a source that says why was reached');
});
test('argus past: results are searched again after half a day', () => { assert.equal(stale(back(11), NOW), false); assert.equal(stale(back(13), NOW), true); assert.equal(stale(undefined, NOW), true); assert.equal(stale('never', NOW), true); });
test('argus past: the age of a run in words', () => {
  assert.deepEqual([0, 0.5, 1.2, 5, 30, 24 * 6].map(h => ago(back(h), NOW)), ['just now', '30 minutes ago', 'an hour ago', '5 hours ago', 'yesterday', '6 days ago']); assert.equal(ago('2026-10-01T10:00:00Z', NOW), 'on Oct 1, 2026'); assert.equal(ago(undefined, NOW), '');
});
test('argus past: a browser that keeps nothing does not stop the page', async () => { assert.equal((await recall()).size, 0); assert.equal(await remember('A', { last: { at: back(1), results: [] } }), false); assert.equal(await forget('A'), false); });
test('argus past: a day is written out, and is the same day everywhere', () => { assert.deepEqual(['2026-11-18', '2026-01-01', 'soon', null].map(day), ['Nov 18, 2026', 'Jan 1, 2026', '', '']); assert.deepEqual(['2026', '2026-03', '2026-13'].map(day), ['2026', 'Mar 2026', ''], 'no day is made up'); });
test('argus past: how a run went, in sentences', () => {
  const run = (n, fresh, seen = 5000) => ({ seen, results: Array.from({ length: n }, (_, i) => ({ fresh: i < fresh })) }), said = (...a) => brought(...a).flat().join('');
  assert.equal(said(run(222, 0, 268), 1), '222 results fit your words, out of 268 found. '); assert.equal(said(run(1200, 14), 3), '1,200 results fit your words, out of 5,000 found. 14 are new since the search before. '); assert.equal(said(run(1, 1, 3), 2), '1 result fits your words, out of 3 found. 1 is new since the search before. '); assert.equal(said(run(0, 0, 0), 2), '0 results fit your words, out of 0 found. Nothing is new since the search before. ');
  const lane = (name, found, ...errors) => ({ name, found, errors }), of = (...lanes) => silent({ lanes }); assert.equal(of(lane('GitHub', 5), lane('Bluesky', 0)), ''); assert.equal(of(lane('GitHub', 5), lane('Wikipedia', 0, 'rate_limited')), 'Wikipedia did not answer: too many requests, try later.');
  assert.equal(of(lane('GitHub', 0, 'timeout'), lane('Wikipedia', 0, 'rate_limited'), lane('Crossref', 3, 'timeout')), 'GitHub (no answer in time) and Wikipedia (too many requests, try later) did not answer. Crossref did not answer everything: no answer in time.'); assert.equal(of(lane('GitHub', 5, 'rate_limited'), lane('Bluesky', 2, 'timeout')), 'GitHub (too many requests, try later) and Bluesky (no answer in time) did not answer everything.');
});
test('argus past: a run that still waits for a source says so, and does not call anything old yet', () => {
  const run = part => ({ at: new Date().toISOString(), results: [], seen: 0, ...(part && { part }) }); assert.equal(since(run()), 'Searched just now. '); assert.equal(since(run(['Crossref'])), 'Still asking Crossref. '); assert.equal(since(run(['OpenAlex papers', 'Bluesky'])), 'Still asking OpenAlex and Bluesky. '); assert.equal(since(run(['A', 'B', 'C', 'D'])), 'Still asking 4 sources. '); assert.equal(since(run([])), '', 'the note over the list says the rest');
  assert.equal(brought(run(['Crossref']), 3)[1][1], ''); assert.match(brought(run(), 3)[1][1], /^Nothing is new/); assert.equal(silent({ lanes: [{ name: 'OpenAlex papers', found: 0, errors: ['timeout'] }] }), 'OpenAlex did not answer: no answer in time.');
});
test('argus past: a date says what it is the date of', () => {
  const of = (date, ...sources) => when({ date, sources }); assert.equal(of('2026-10-02', 'github', 'hackernews'), 'updated Oct 2, 2026'); assert.equal(of('2026-02-01', 'archive'), 'added Feb 1, 2026', 'the film can be from 1932'); assert.equal(of('2026-10-02', 'hackernews', 'github'), 'Oct 2, 2026');
  assert.equal(of('2026-01-01', 'crossref'), '2026', 'only the year is known'); assert.equal(of('2026-01-01', 'openalex', 'crossref'), '2026'); assert.equal(of('2026-01-01', 'bluesky'), 'Jan 1, 2026'); assert.equal(of('2026-03-04', 'openalex'), 'Mar 4, 2026'); assert.equal(of(null, 'wikipedia'), ''); assert.equal(of('2026', 'crossref'), '2026'); assert.equal(of('2026-03', 'crossref'), 'Mar 2026');
  assert.equal(when({ date: '2026-10-02', source: 'github', sources: ['hackernews', 'github'] }), 'updated Oct 2, 2026', 'the date is of the source that has the page'); assert.equal(of('2026-01-01', 'hackernews', 'openalex'), '2026');
});
