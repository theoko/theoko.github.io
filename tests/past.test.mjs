import test from 'node:test'; import assert from 'node:assert/strict'; import { ago, dated, deaf, forget, recall, remember, stale } from '../argus/past.js';
const NOW = Date.parse('2026-12-22T12:00:00Z'), back = h => new Date(NOW - h * 3600e3).toISOString();
test('argus past: a result keeps the day it was first found, and the first run of a subject has no such days', () => {
  const run = (at, ...l) => ({ at, lanes: [], results: l.map(([key, fresh]) => ({ key, fresh })) }), days = r => Object.fromEntries(r.results.map(x => [x.key, x.first]));
  const one = dated(run('2026-12-20T08:00:00Z', ['a', false], ['b', false]), undefined); assert.deepEqual(days(one), { a: undefined, b: undefined });
  const two = dated(run('2026-12-21T08:00:00Z', ['a', false], ['c', true]), one); assert.deepEqual(days(two), { a: undefined, c: '2026-12-21' });
  const three = dated(run('2026-12-22T08:00:00Z', ['a', false], ['c', false], ['d', true]), two); assert.deepEqual(days(three), { a: undefined, c: '2026-12-21', d: '2026-12-22' });
});
test('argus past: a run counts as deaf only when every source failed', () => {
  const lane = (found, ...errors) => ({ found, errors }); assert.equal(deaf({ lanes: [lane(0, 'timeout'), lane(0, 'unreachable')] }), true); assert.equal(deaf({ lanes: [lane(0, 'timeout'), lane(0)] }), false); assert.equal(deaf({ lanes: [lane(3, 'timeout')] }), false); assert.equal(deaf({ lanes: [] }), false);
});
test('argus past: results are searched again after half a day', () => { assert.equal(stale(back(11), NOW), false); assert.equal(stale(back(13), NOW), true); assert.equal(stale(undefined, NOW), true); assert.equal(stale('never', NOW), true); });
test('argus past: the age of a run in words', () => {
  assert.deepEqual([0, 0.5, 1.2, 5, 30, 24 * 6].map(h => ago(back(h), NOW)), ['just now', '30 minutes ago', 'an hour ago', '5 hours ago', 'yesterday', '6 days ago']); assert.equal(ago('2026-10-01T10:00:00Z', NOW), 'on 2026-10-01'); assert.equal(ago(undefined, NOW), '');
});
test('argus past: a browser that keeps nothing does not stop the page', async () => { assert.equal((await recall()).size, 0); assert.equal(await remember('A', { last: { at: back(1), results: [] } }), false); assert.equal(await forget('A'), false); });
