import test from 'node:test'; import assert from 'node:assert/strict';
import { moonAt, moonNow, moonsAfter, nextMoon, sunDay } from '../tsearch/almanac.js';
const near = (ms, said, min = 4) => assert.ok(Math.abs(ms - Date.parse(said)) < min * 6e4, `${new Date(ms).toISOString()} is not ${said}`);

test('the sun of known days', () => {
  // The two solstices in London and in New York, as almanacs print them.
  const l = sunDay('2026-06-21', 51.5074, -0.1278), n = sunDay('2026-12-21', 40.7128, -74.006); near(l.rise, '2026-06-21T03:43Z', 3); near(l.set, '2026-06-21T20:21Z', 3); near(n.rise, '2026-12-21T12:17Z', 3); near(n.set, '2026-12-21T21:32Z', 3); assert.ok(l.light > 16.5 * 36e5 && n.light < 9.4 * 36e5);
  // On the other side of the date line it is still the day that was asked for.
  assert.equal(new Date(sunDay('2026-12-24', -36.85, 174.76).noon).toLocaleDateString('sv', { timeZone: 'Pacific/Auckland' }), '2026-12-24'); assert.equal(new Date(sunDay('2026-12-24', 21.31, -157.86).set).toLocaleDateString('sv', { timeZone: 'Pacific/Honolulu' }), '2026-12-24');
});
test('days without a sunrise', () => {
  const winter = sunDay('2026-12-24', 69.65, 18.96), summer = sunDay('2026-06-21', 69.65, 18.96); assert.deepEqual([winter.always, winter.rise, winter.light], ['night', null, 0]); assert.deepEqual([summer.always, summer.set, summer.light], ['day', null, 864e5]); assert.ok(sunDay('2026-12-24', 69.65, 18.96, 6).rise); // a few hours of dusk are left
});
test('light grows from one solstice to the other, and an equinox has half a day', () => {
  let before = 0; for (let d = Date.parse('2026-12-23'); d < Date.parse('2027-06-20'); d += 7 * 864e5) { const { light } = sunDay(new Date(d).toISOString().slice(0, 10), 37.98, 23.73); assert.ok(light > before); before = light; }
  for (const lat of [-45, 0, 37.98, 60]) assert.ok(Math.abs(sunDay('2027-03-20', lat, 0).light - 12.15 * 36e5) < 12 * 6e4, String(lat)); near(sunDay('2026-12-24', 37.98376, 23.72784).set, '2026-12-24T15:11Z', 1);
});
test('the moon of known nights', () => {
  near(nextMoon('new', Date.parse('2024-04-01'))[0].at, '2024-04-08T18:21Z'); // the eclipse over North America
  near(nextMoon('new', Date.parse('2026-08-01'))[0].at, '2026-08-12T17:37Z'); // the eclipse over Spain
  near(nextMoon('full', Date.parse('2026-12-01'))[0].at, '2026-12-24T01:28Z'); near(moonAt(0), '2000-01-06T18:14Z');
  // The two examples in the book of Meeus, in even time: a new moon of February 1977 and a last quarter of January 2044.
  near(moonAt(-283) + 69e3, '1977-02-18T03:37:42Z', 1); near(moonAt(544.75) + 69e3, '2044-01-21T23:48:17Z', 1);
});
test('phases follow each other a week apart', () => {
  const l = moonsAfter(Date.parse('2026-12-23'), 60), names = ['new', 'first', 'full', 'last']; l.forEach((x, i) => { if (!i) return; assert.equal(x.phase, names[(names.indexOf(l[i - 1].phase) + 1) % 4]); const days = (x.at - l[i - 1].at) / 864e5; assert.ok(days > 6.4 && days < 8.4, String(days)); });
  const full = nextMoon('full', Date.parse('2026-12-23'))[0].at; assert.ok(moonNow(full - 6e4).lit > 0.999 && moonNow(full - 6e4).name === 'full'); assert.deepEqual([moonNow(full - 3 * 864e5).grows, moonNow(full + 3 * 864e5).grows], [true, false]); assert.ok(moonNow(nextMoon('new', full)[0].at).lit < 0.01);
});
