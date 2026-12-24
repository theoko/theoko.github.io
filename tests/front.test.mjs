// GetMyCoat before and around the desk: the ticket of the front page, the steps of the practice night and the look a visitor gets.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import * as C from '../getmycoat/store.js'; import * as N from '../getmycoat/practice.js'; import { T } from '../getmycoat/i18n.js';
const page = fs.readFileSync(new URL('../getmycoat/index.html', import.meta.url), 'utf8');

test('front page: the ticket opens its own coat, says nothing about a guest, and three presses take the coat, give it back and bring the next one', () => {
  const now = Date.UTC(2026, 0, 10, 23, 30), night = N.sampleNight(now, 'en'), as = JSON.stringify(night), hang = C.active(night).length, a = N.turn({ st: night }, now); assert.equal(a.at, 'ready'); assert.equal(a.st, night, 'a ticket that nobody has pressed changes nothing'); assert.equal(a.item.hanger, C.nextHanger(night));
  const link = C.ticketLink('https://x.example/', a.item, a.hung); assert.deepEqual(C.readLink(link), { kind: 'ticket', id: a.item.id, hanger: a.item.hanger, venue: 'Practice venue', at: now, pieces: 1 });
  const b = N.turn(a, now); assert.equal(b.at, 'out'); assert.equal(C.active(b.st).length, hang + 1); assert.equal(b.st.items.at(-1).id, C.readLink(link).id); assert.deepEqual(b.st.practice.done, ['take']);
  const c = N.turn(b, now + 1000), it = c.st.items.at(-1); assert.deepEqual([c.at, it.status, it.out, C.active(c.st).length], ['home', 'collected', now + 1000, hang]); assert.deepEqual([it.shown, it.bare], [true, undefined], 'its code brought it'); assert.deepEqual(c.st.practice.done, ['take', 'scan']);
  const d = N.turn(c, now + 2000); assert.equal(d.at, 'ready'); assert.notEqual(d.item.id, a.item.id); assert.equal(d.item.hanger, a.item.hanger, 'its hanger is free again'); assert.equal(JSON.stringify(night), as, 'the night it began with is untouched');
  assert.deepEqual(C.readBackup(JSON.stringify(d.st)), d.st, 'and the practice can go on with it'); assert.equal(N.step(d.st), 'find');
});
test('practice night: one step at a time, and each one has its guest or its page', () => {
  let s = N.sampleNight(Date.now(), 'el'); assert.deepEqual(Object.keys(N.GUIDE), N.TASKS); for (const l of ['en', 'el']) assert.deepEqual(Object.keys(T[l].pGo), N.TASKS);
  for (const k of N.TASKS) { assert.equal(N.step(s), k); const to = N.GUIDE[k]; if (to === 'rush') assert.ok(N.rush(s).length >= 4); else if (to[0] !== '#') assert.equal(N.guest(s, to).kind, to); s = N.tick(s, k); } assert.equal(N.step(s), undefined);
  assert.equal(N.step(N.tick(N.sampleNight(Date.now(), 'en'), 'scan')), 'take', 'a step that was left out comes first');
});
test('front page: both languages say the same things', () => {
  for (const k of ['heroT', 's1', 's2', 's3', 'p1l', 'p2l', 'qs']) assert.equal(T.el[k].length, T.en[k].length, k); for (const l of ['en', 'el']) { assert.ok(T[l].qs.every(([q, a]) => /[?;]$/.test(q) && a.endsWith('.'))); assert.deepEqual(Object.keys(T[l].say), ['ready', 'out', 'home']); for (const k of ['out', 'home']) assert.match(T[l].say[k], /\{n\}/); }
});
test('a visitor gets the dark look, and who chose the light one keeps it', () => {
  assert.match(page, /<html lang="el" data-theme="dark">/); const code = /<script>(try\{.*?getmycoat:theme.*?)<\/script>/.exec(page)[1];
  for (const [kept, theme] of [['light', undefined], ['dark', 'dark'], [null, 'dark']]) { const dataset = { theme: 'dark' }, bar = {}; vm.runInNewContext(code, { localStorage: { getItem: k => (k === 'getmycoat:theme' ? kept : null) }, document: { documentElement: { dataset }, querySelector: () => bar } }); assert.equal(dataset.theme, theme, String(kept)); assert.equal(bar.content, theme ? undefined : '#f1e8d8'); }
});
