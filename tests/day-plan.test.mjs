import assert from 'node:assert/strict'; import test from 'node:test';
import { MOST, STAY, WAYS, ahead, calendar, chances, clock, leg, legLink, meals, pick, plan, route, sun } from '../argus/places/plan.js'; import { CATS, cleanDay, packList, unpackList } from '../argus/places/logic.js'; import { W, asSent, sky } from '../argus/places/plan-box.js';

// Made-up places around the middle of Athens.
const S = (id, cat, lat, lon, hours = '', x = {}) => ({ id, name: `Sample ${id}`, cat, lat, lon, hours, vibes: [], address: '', notes: '', url: '', ...x }), ids = r => r.stops.map(x => x.s.id).join(''), whys = r => Object.fromEntries(r.out.map(x => [x.s.id, x.why])), ON = { date: '2026-12-28', from: 600, to: 1260, country: 'GR', offset: 120 };

test('a way is estimated from the straight line: near on foot, far by bus, metro or car', () => {
  const a = { lat: 38, lon: 23.7 }, near = { lat: 38.005, lon: 23.7 }, far = { lat: 38.05, lon: 23.7 };
  assert.deepEqual(leg(a, near), { by: 'foot', m: 723, min: 10 }); assert.equal(leg(a, far).by, 'transit'); assert.equal(leg(a, far, 'foot').by, 'foot'); assert.equal(leg(a, far, 'car').by, 'car'); assert.equal(leg(a, near, 'car').by, 'car'); assert.equal(leg(a, a).min, 0);
  for (const way of WAYS) assert.equal(leg(a, far, way).min % 5, 0); assert.ok(leg(a, far, 'foot').min > leg(a, far).min && leg(a, far).min > leg(a, far, 'car').min);
  for (const c of CATS) assert.ok(STAY[c] >= 15, c);
});

test('sunrise and sunset agree with the almanac to a few minutes, and there is none in the polar night', () => {
  const near = (got, want) => assert.ok(Math.abs(got - want) <= 3, `${clock(got)} and ${clock(want)}`), a = sun('2026-12-21', 37.98, 23.73, 120), n = sun('2026-06-21', 40.71, -74.01, -240);
  near(a.rise, 7 * 60 + 37); near(a.set, 17 * 60 + 9); near(n.rise, 5 * 60 + 25); near(n.set, 20 * 60 + 31); assert.equal(sun('2026-12-21', 69.65, 18.96, 60), null);
});

test('the clock of a city is ahead of world time by its own rule, on the day the clocks change too', () => {
  assert.equal(ahead('2026-12-28', 720, 'Europe/Athens'), 120); assert.equal(ahead('2026-07-28', 720, 'America/New_York'), -240); assert.equal(ahead('2026-03-29', 60, 'Europe/Athens'), 120); assert.equal(ahead('2026-03-29', 600, 'Europe/Athens'), 180);
});

test('each place has its hours, and says why it has none', () => {
  const o = { date: '2026-12-28', from: 600, to: 1260, country: 'GR', light: { rise: 460, set: 1032 } }, why = (s, x) => chances(s, { ...o, ...x }).why; // a Monday
  assert.equal(why(S('a', 'culture', 38, 23.7, 'Tu-Su 09:00-16:00')), 'closed'); assert.equal(why(S('a', 'coffee', 38, 23.7, 'Mo-Su 06:00-09:30')), 'hours'); assert.equal(why(S('a', 'outdoors', 38, 23.7), { from: 1080 }), 'dark'); assert.equal(why(S('a', 'outdoors', 38, 23.7, '', { vibes: ['late'] }), { from: 1080 }), ''); assert.equal(why(S('a', 'eat', 38, 23.7), { to: 720 }), 'meal'); assert.equal(why(S('a', 'drink', 38, 23.7), { to: 1000 }), 'evening'); assert.equal(why({ ...S('a', 'eat'), lat: null, lon: null }), 'point');
  const known = chances(S('a', 'culture', 38, 23.7, 'Mo-Su 08:00-15:00'), o); assert.equal(known.sure, true); assert.deepEqual(known.slots.map(x => x.slice(0, 2)), [[600, 900]]); assert.equal(chances(S('a', 'culture', 38, 23.7), o).sure, false);
  assert.equal(chances(S('a', 'eat', 38, 23.7, 'Mo-Su 12:00-16:00'), { ...o, booked: 1200 }).off, true); assert.equal(chances(S('a', 'eat', 38, 23.7, 'Mo-Su 12:00-23:00'), { ...o, booked: 1200 }).off, false);
  assert.equal(why(S('a', 'culture', 38, 23.7, 'Mo-Su 09:00-17:00; PH off'), { date: '2026-12-25' }), 'closed');
});

test('a day holds what is open, two meals apart from each other, and leaves out the rest with the reason', () => {
  const l = [S('m', 'culture', 37.968, 23.728, 'Mo-Su 09:00-20:00'), S('r', 'culture', 37.971, 23.726, 'Mo-Su 08:00-17:00'), S('e', 'eat', 37.977, 23.724, 'Mo-Su 12:00-23:00'), S('f', 'eat', 37.979, 23.726, 'Mo-Su 12:00-23:30'), S('t', 'culture', 37.989, 23.732, 'Tu-Su 09:00-16:00'), S('p', 'outdoors', 37.981, 23.743)], r = plan(l, { ...ON, to: 1380 });
  assert.equal(r.stops.length, 5); assert.deepEqual(whys(r), { t: 'closed' }); const eat = r.stops.filter(x => x.s.cat === 'eat'), [lunch, dinner] = meals('GR'); assert.ok(eat[0].at >= lunch[0] && eat[0].at <= lunch[1] && eat[1].at >= dinner[0] && eat[1].at <= dinner[1], eat.map(x => clock(x.at)).join());
  for (const [i, x] of r.stops.entries()) { assert.ok(x.until - x.at >= 20 && x.at >= ON.from && x.until <= 1380); if (i) assert.ok(x.at >= r.stops[i - 1].until + x.leg.min); if (x.close != null) assert.ok(x.until <= x.close, x.s.id); if (x.s.id === 'p') assert.ok(x.until <= r.light.set + 20); }
  assert.equal(ids(plan(l.slice(2, 4), { ...ON, to: 1080 })).length, 1); // Two places to eat do not share one lunch.
});

test('what has a set time stands at that time, and what cannot stand there is said', () => {
  const l = [S('a', 'culture', 37.968, 23.728), S('b', 'eat', 37.977, 23.724, 'Mo-Su 12:00-23:00'), S('c', 'culture', 37.971, 23.726)], r = plan(l, { ...ON, booked: { b: 870 } }), b = r.stops.find(x => x.s.id === 'b'); assert.equal(b.at, 870); assert.equal(b.booked, true); assert.equal(r.stops.length, 3);
  const two = plan(l, { ...ON, booked: { a: 700, c: 720 } }); assert.equal(two.stops.length, 2); assert.deepEqual(Object.values(whys(two)), ['clash']);
  const over = plan([S('b', 'drink', 37.977, 23.724, 'Mo-Su 18:00-02:00')], { ...ON, from: 1200, to: 60 }); assert.equal(over.stops.length, 1); assert.equal(clock(over.stops[0].at), '20:00');
});

test('the order is the one with the least way, as counting every order shows', () => {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, every = l => (l.length < 2 ? [l] : l.flatMap((x, i) => every([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r])));
  for (let round = 0; round < 6; round++) {
    const l = Array.from({ length: 6 }, (_, i) => S('abcdef'[i], 'other', 37.96 + rnd() * 0.05, 23.7 + rnd() * 0.06)), start = S('h', 'other', 37.98, 23.73), stay = Object.fromEntries(l.map(s => [s.id, 15])), o = { ...ON, way: 'foot', start, home: true, stay }, total = a => leg(start, a[0], 'foot').min + a.slice(1).reduce((n, s, i) => n + leg(a[i], s, 'foot').min, 0) + leg(a.at(-1), start, 'foot').min, r = plan(l, o);
    assert.equal(r.stops.length, 6); assert.equal(total(r.stops.map(x => x.s)), Math.min(...every(l).map(total))); assert.equal(r.back.at, r.stops.at(-1).until + leg(r.stops.at(-1).s, start, 'foot').min); assert.equal(r.leave, ON.from);
  }
});

test('easy means time to spare on every way, and more than ten places are said to be too many', () => {
  const l = Array.from({ length: 12 }, (_, i) => S(String.fromCharCode(97 + i), 'other', 37.97 + i * 0.002, 23.73)), o = { ...ON, stay: Object.fromEntries(l.map(s => [s.id, 30])) }, r = plan(l, o), slow = plan(l.slice(0, 5), { ...o, pause: 15 }), t = performance.now();
  assert.equal(r.stops.length, MOST); assert.deepEqual(Object.values(whys(r)), ['many', 'many']); for (const [i, x] of slow.stops.entries()) if (i) assert.equal(x.at, slow.stops[i - 1].until + x.leg.min + 15);
  plan(l, o); assert.ok(performance.now() - t < 2000); assert.deepEqual(plan([], ON).stops, []); assert.equal(plan(l, { ...o, to: 610 }).stops.length, 0);
});

test('a long list begins with the newest place and those around it', () => {
  const l = [S('a', 'other', 38.2, 23.9, '', { added: '2026-01-01' }), S('b', 'other', 37.97, 23.73, '', { added: '2026-02-01' }), S('c', 'other', 37.98, 23.73, '', { added: '2026-01-05' }), S('d', 'other', 37.971, 23.73, '', { added: '2026-01-05', status: 'been' }), { ...S('e', 'other'), lat: null }];
  assert.deepEqual(pick(l, 2).map(s => s.id), ['b', 'c']); assert.deepEqual(pick([]), []);
});

test('links to Google Maps meet, stay short and carry no name', () => {
  const l = Array.from({ length: 11 }, (_, i) => S(String(i), 'other', 37.9 + i / 100, 23.7)), phone = route(l, 'foot', 3), desk = route(l, 'car'); assert.equal(phone.length, 3); assert.equal(desk.length, 1); assert.deepEqual(route(l.slice(0, 1), 'foot'), []);
  const q = phone.map(u => new URL(u).searchParams); for (let i = 1; i < q.length; i++) assert.equal(q[i].get('origin'), q[i - 1].get('destination')); assert.equal(q[0].get('origin'), '37.9,23.7'); assert.equal(q.at(-1).get('destination'), '38,23.7'); assert.equal(q[0].get('waypoints').split('|').length, 3); assert.equal(new URL(desk[0]).searchParams.get('travelmode'), 'driving');
  for (const u of [...phone, ...desk]) { assert.ok(u.length < 2048); assert.doesNotMatch(u, /Sample/); } assert.equal(new URL(legLink(l[0], l[1], 'transit')).searchParams.get('travelmode'), 'transit');
});

test('the calendar file has the right hour in world time, escapes what it must and folds long lines', () => {
  const stops = [{ s: S('a', 'eat', 38, 23.7, '', { name: 'Ταβέρνα, δείγμα; με πολύ μακρύ όνομα για να διπλωθεί η γραμμή', address: '1 Sample Street' }), at: 600, until: 675 }, { s: S('b', 'drink', 38, 23.7), at: 1470, until: 1500 }], text = calendar(stops, { date: '2026-03-28', tz: 'Europe/Athens', city: 'Athens', stamp: '2026-01-01T00:00:00.000Z' }), lines = text.split('\r\n');
  for (const l of lines) assert.ok(new TextEncoder().encode(l).length <= 75, l); const flat = text.replace(/\r\n /g, ''); assert.match(flat, /DTSTART:20260328T080000Z\r\nDTEND:20260328T091500Z/); assert.match(flat, /DTSTART:20260328T223000Z/); assert.match(flat, /SUMMARY:Ταβέρνα\\, δείγμα\\; με/); assert.equal(flat.match(/BEGIN:VEVENT/g).length, 2);
  const summer = calendar(stops.slice(0, 1), { date: '2026-03-29', tz: 'Europe/Athens', city: 'Athens' }); assert.match(summer, /DTSTART:20260329T070000Z/);
});

test('a day travels in a link with its hours, and a bad one is no day', async () => {
  const city = { name: 'Athens', country: 'Greece', lat: 37.9756, lon: 23.7348, tz: 'Europe/Athens' }, l = [S('a', 'eat', 37.97, 23.72, '', { notes: 'private' }), S('b', 'drink', 37.98, 23.73)], day = { date: '2026-12-28', way: 'car', stops: [[800, 875], [1100, 1175]] }, back = await unpackList(await packList(city, l, { day }));
  assert.deepEqual(back.day, day); assert.deepEqual(back.spots.map(s => s.name), ['Sample a', 'Sample b']); assert.doesNotMatch(JSON.stringify(back), /private/); assert.equal((await unpackList(await packList(city, l))).day, undefined);
  assert.equal(cleanDay({ ...day, stops: [[800, 875]] }, 2), null); assert.equal(cleanDay({ ...day, stops: [[800, 875], [860, 900]] }, 2), null); assert.equal(cleanDay({ ...day, date: '2026-13-45' }, 2), null); assert.equal(cleanDay({ ...day, stops: [[800, 'x'], [900, 950]] }, 2), null); assert.equal(cleanDay({ ...day, way: 'rocket' }, 2).way, 'mixed'); assert.equal(cleanDay(null, 0), null);
  assert.deepEqual(asSent(day, ['x', undefined]), { date: '2026-12-28', way: 'car', from: '13:20', to: '19:35', pause: 0, on: ['x'], stay: { x: 75 }, booked: { x: '13:20' } });
});

test('the forecast speaks only of the hours of the day out', () => {
  const j = { hourly: { time: Array.from({ length: 24 }, (_, i) => `2026-12-28T${String(i).padStart(2, '0')}:00`), temperature_2m: Array.from({ length: 24 }, (_, i) => i), precipitation_probability: Array.from({ length: 24 }, (_, i) => ([3, 14, 15, 18].includes(i) ? 80 : 10)) } }, k = sky(j, 600, 1260);
  assert.deepEqual([k.low, k.high, k.rain], [10, 20, [[840, 960], [1080, 1140]]]); assert.equal(k.wet(900, 930), true); assert.equal(k.wet(960, 1080), false); assert.equal(sky(null, 0, 60), null); assert.equal(sky({ hourly: { time: ['2026-12-28T10:00'], temperature_2m: [null] } }, 600, 660), null);
});

test('both languages say the same things, and no reason is without words', () => {
  assert.deepEqual(Object.keys(W.el).filter(k => !(k in W.en)), []); assert.deepEqual(Object.keys(W.en).filter(k => !(k in W.el) && k !== 'am'), []); assert.deepEqual(Object.keys(W.el.why), Object.keys(W.en.why));
  for (const k of ['point', 'closed', 'hours', 'dark', 'meal', 'evening', 'many', 'clash', 'time']) assert.ok(W.en.why[k], k); for (const [k, v] of Object.entries(W.el)) if (typeof v === 'string') assert.doesNotMatch(v.replace(/Google Maps|Open-Meteo\.com/g, ''), /[a-z]{3}/, k);
  assert.equal(W.en.sky(4, 4, ''), '4 °C, rain unlikely.'); assert.equal(W.el.sky(4, 9, '14:00 έως 15:00'), '4 έως 9 °C, πιθανή βροχή 14:00 έως 15:00.'); assert.equal(clock(610), '10:10'); assert.equal(clock(1470, true), '12:30 AM'); assert.equal(clock(0, true), '12:00 AM'); assert.equal(clock(720, true), '12:00 PM');
});
