import test from 'node:test'; import assert from 'node:assert/strict';
import { ahead, earlier, like } from '../getmycoat/ahead.js'; import { checkIn, closeNight, fresh } from '../getmycoat/store.js';
// Made-up nights. Each one takes 100 coats between 22:00 and 2:00, one every 2.4 minutes, and gives them back between 3:00 and 6:00.
const HOUR = 36e5, MIN = 6e4, at = (day, h, m = 0) => +new Date(2026, 10, day, h, m); let n = 0;
const night = (day, coats = 100, scale = 1) => Array.from({ length: coats }, (_, i) => ({ id: 'x' + n++, hanger: i + 1, pieces: 1, price: 3, paid: true, status: 'collected', in: at(day, 22) + i * (240 / coats) * MIN * scale, out: at(day + 1, 3) + i * (180 / coats) * MIN }));
const state = (now, came, past, o = {}) => ({ ...fresh(), settings: { ...fresh().settings, hangers: 300 }, night: { started: past[0]?.at(-1).out ?? 1 }, items: Array.from({ length: came }, (_, i) => ({ id: 't' + i, hanger: i + 1, pieces: 1, price: 3, paid: true, status: 'active', in: now - i * MIN, out: null })), past: past.map(items => ({ from: items[0].in, to: items.at(-1).out, total: items.length, returned: items.length, left: 0, paid: 0, items })), ...o });
test('ahead: the pace of the last half hour says when the hangers run out, and only when that is near', () => {
  const now = at(27, 23), s = state(now, 40, []), a = ahead({ ...s, settings: { ...s.settings, hangers: 70 } }, now); assert.equal(a.pace.minutes, 30); assert.equal(a.pace.in, 30); assert.equal(a.free, 30); assert.ok(Math.abs(a.full - (now + 30 * MIN)) < 2 * MIN); assert.equal(ahead(s, now).full, null, 'more than three hours away');
  const calm = state(now, 40, []); calm.settings.hangers = 70; for (const i of calm.items.slice(0, 35)) { i.status = 'collected'; i.out = now - MIN; } assert.equal(ahead(calm, now).full, null, 'more leave than come'); assert.equal(ahead(fresh(), now), null); assert.equal(ahead(s, now).usual, null, 'without earlier nights there is no guess');
});
test('ahead: a night that has just begun is not taken for a rush', () => { const now = at(27, 22, 3), s = state(now, 4, []); s.settings.hangers = 10; assert.equal(ahead(s, now).full, null); });
test('ahead: earlier nights of the same weekday tell how much is still to come and when people leave', () => {
  const now = at(27, 23, 59) + 59e3, s = state(now, 60, [night(20), night(13), night(6)]), a = ahead(s, now); assert.deepEqual([a.usual.same, a.usual.nights], [true, 3]); assert.ok(Math.abs(a.usual.share - 0.5) < 0.02); assert.ok(Math.abs(a.usual.total.mid - 120) < 5, String(a.usual.total.mid));
  const half = new Date(a.usual.half), most = new Date(a.usual.most); assert.deepEqual([half.getDate(), half.getHours(), half.getMinutes()], [28, 4, 28]); assert.equal(most.getHours(), 5);
  assert.ok(a.series.length > 20); const x = a.series.find(q => new Date(q.t).getHours() === 2 && new Date(q.t).getMinutes() === 30); assert.equal(x.usual, 100); assert.equal(x.now, null, 'the future is not drawn'); assert.ok(a.series.some(q => q.now === 60 || q.now > 40));
  const late = [night(20), night(13), night(6)]; for (const l of late) l[7].out = l[7].in + 16 * HOUR; const b = ahead(state(now, 60, late), now); assert.ok(new Date(b.series.at(-1).t).getHours() <= 6, 'a coat fetched the next afternoon does not stretch the night');
});
test('ahead: early in the evening there is no guess of the total, and other weekdays help when there are too few', () => {
  const now = at(27, 22, 20), a = ahead(state(now, 20, [night(20), night(13), night(6)]), now); assert.equal(a.usual.total, null); assert.ok(a.usual.half);
  const b = like(state(now, 5, [night(20), night(19), night(18)]), now); assert.equal(b.same, false); assert.equal(like(state(now, 5, [night(20), night(19)]), now), null); assert.equal(earlier(state(now, 5, [night(20, 9)]), now).length, 0, 'nine coats say nothing');
});
test('ahead: cancelled coats and coats left from another night do not count as tonight’s', () => { const now = at(27, 23), s = state(now, 40, []); s.items.push({ ...s.items[0], id: 'c', status: 'cancelled' }, { ...s.items[0], id: 'old', hanger: 200, in: at(20, 23) }); const a = ahead(s, now); assert.equal(a.came, 40); assert.equal(a.inside, 41); assert.equal(ahead({ ...s, past: [{ from: 1, to: now, total: 0, returned: 0, left: 0, paid: 0, items: [] }] }, now).came, 40, 'a device that joined tonight counts the night it joined, and not since it closed one of its own'); });
test('ahead: once the night is closed, the coats that stayed are not the beginning of another one', () => {
  const now = at(28, 5), s = state(now, 40, [night(20), night(13), night(6)]); assert.equal(ahead(s, now).came, 40); const shut = closeNight(s, now + MIN); assert.equal(ahead(shut, now + 2 * MIN), null);
  const next = ahead(checkIn(shut, { hanger: 99 }, now + 3 * MIN).state, now + 4 * MIN); assert.equal(next.came, 1); assert.equal(next.inside, 41);
});
test('coats: every module the desk loads is in its offline copy', async () => {
  const fs = await import('node:fs'), at = new URL('../getmycoat/', import.meta.url), list = new Set(fs.readFileSync(new URL('sw.js', at), 'utf8').match(/FILES = \[([^\]]*)\]/)[1].match(/'[^']+'/g).map(x => new URL(x.slice(1, -1), at).href)), seen = new Set(), missing = [];
  const walk = u => { if (seen.has(u.href)) return; seen.add(u.href); if (!list.has(u.href)) missing.push(u.pathname.split('/').slice(-2).join('/')); if (!u.pathname.includes('/vendor/')) for (const m of fs.readFileSync(u, 'utf8').matchAll(/(?:from |import\()'(\.[^']+)'/g)) walk(new URL(m[1], u)); };
  walk(new URL('app.js', at)); assert.ok(seen.size > 8); assert.deepEqual(missing, []);
});
