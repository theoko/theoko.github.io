import test from 'node:test'; import assert from 'node:assert/strict';
import { KINDS, SPEED, pace, past, plan } from '../getmycoat/plan.js'; import { ask, asText, start } from '../getmycoat/plan-page.js'; import { T } from '../getmycoat/i18n.js';
// Every night in this file is made up.
const show = { ...KINDS.show, ...SPEED, coats: 300, limit: 5 }, MIN = 6e4, T0 = +new Date(2026, 10, 6, 22, 0), night = (n, d = 0, gap = 1) => ({ day: `2026-11-0${6 - d}`, coats: n, items: Array.from({ length: n }, (_, i) => ({ in: T0 - d * 864e5 + i * gap * MIN, out: T0 - d * 864e5 + (300 + i * gap / 2) * MIN })) });
test('plan: enough people for the wait that is accepted, and one fewer is too few', () => {
  const r = plan(show); assert.ok(r.enough && r.wait <= 5, String(r.wait)); assert.ok(r.fewer > 5, String(r.fewer)); assert.ok(r.one > r.fewer); assert.equal(r.people, Math.max(...r.shifts.map(s => s.people)));
  assert.equal(r.shifts[0].from, 0); for (let i = 1; i < r.shifts.length; i++) assert.equal(r.shifts[i].from, r.shifts[i - 1].to, 'no gap between two shifts'); assert.equal(r.hours, r.shifts.reduce((n, s) => n + s.people * (s.to - s.from) / 60, 0));
  const rush = r.shifts.find(s => s.from <= 180 && s.to > 180); assert.equal(rush.people, r.people, 'after a show the busiest time is the end'); assert.ok(r.hang > 270 && r.hang <= 300);
});
test('plan: more coats or less patience need more people, and the same question gets the same answer', () => {
  assert.deepEqual(plan(show), plan(show)); assert.ok(plan({ ...show, coats: 700 }).people > plan(show).people); assert.ok(plan({ ...show, limit: 2 }).people > plan({ ...show, limit: 15 }).people); assert.ok(plan({ ...show, out: 60 }).people > plan(show).people);
  const quiet = plan({ ...KINDS.club, ...SPEED, coats: 20, limit: 5 }); assert.equal(quiet.people, 1); assert.equal(quiet.fewer, null); assert.equal(quiet.short, null); assert.equal(quiet.shifts.length, 1);
});
test('plan: it says so when nobody could do it', () => { const r = plan({ ...show, coats: 3000, out: 60 }); assert.equal(r.enough, false); assert.equal(r.people, 12); assert.ok(r.wait > 5); });
test('plan: a short dip between two busy times is no reason to send somebody home', () => { for (const coats of [200, 400, 800]) { const s = plan({ ...KINDS.club, ...SPEED, coats, limit: 3 }).shifts; for (let i = 1; i < s.length - 1; i++) assert.ok(s[i].to - s[i].from >= 60 || s[i].people > Math.min(s[i - 1].people, s[i + 1].people), JSON.stringify(s)); } });
test('plan: earlier nights give their own times, and a coat that stayed is never fetched', () => {
  const l = [night(40), night(40, 1), night(40, 2)]; l[0].items[3].out = null; const p = past(l); assert.deepEqual(p[0][0], [0, 300]); assert.equal(p[0][3][1], null); assert.equal(past([night(5)]).length, 0);
  const r = plan({ ...SPEED, coats: 400, limit: 5, past: p }), end = r.shifts.at(-1).to; assert.ok(end >= 300 && end <= 390, String(end)); assert.ok(r.shifts[0].people > 2, 'ten coats a minute'); assert.equal(r.shifts.find(s => s.from <= 150 && s.to > 150).people, 1, 'the hours between coming and going are quiet');
});
test('plan: the speed comes from the fastest quarter of an hour', () => { assert.deepEqual(pace([night(40), night(40, 1)]), { in: 60, out: 30 }); assert.deepEqual(pace([night(12, 0, 10)]), { in: null, out: null }); assert.deepEqual(pace([]), { in: null, out: null }); });
test('plan: the form starts from the nights of this device, and keeps to a night of a sensible length', () => {
  const l = [night(40), night(50, 1), night(60, 2)], f = start(l); assert.equal(f.kind, 'own'); assert.equal(f.coats, 50); assert.equal(f.open, '22:00'); assert.ok(ask(f, l).past.length === 3); const g = start([]); assert.equal(g.kind, 'club'); assert.equal(ask(g, []).length, 360, 'from 22:00 to 04:00');
  assert.equal(ask({ ...g, open: '20:00', end: '20:10' }, []).length, KINDS.club.length); assert.equal(ask({ ...g, kind: 'show', open: '19:30', end: '23:00', come: 45 }, []).length, 210); assert.equal(ask({ ...g, kind: 'show', come: 45 }, []).come, 45);
  assert.equal(asText({ shifts: [{ from: 0, to: 60, people: 2 }, { from: 60, to: 390, people: 1 }] }, g, k => T.en[k]), 'Plan a night\n22:00–23:00: 2 people\n23:00–04:30: 1 person');
});
