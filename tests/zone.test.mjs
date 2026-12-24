// The clock of a place. Nobody is asked here: the answers are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { isZone, zoneAt } from '../assets/lib/zone.js'; import { START, addSpots, cleanCity, unpackList, packList } from '../argus/places/logic.js';

test('a place is asked for once, with coordinates that say no more than the city', async () => {
  const asked = [], get = async u => { asked.push(new URL(u)); return { timezone: 'Europe/Berlin' }; }; assert.equal(await zoneAt(52.5170365, 13.3888599, get), 'Europe/Berlin'); assert.equal(await zoneAt(52.52, 13.41, get), 'Europe/Berlin'); assert.equal(asked.length, 1);
  assert.deepEqual([asked[0].host, asked[0].searchParams.get('latitude'), asked[0].searchParams.get('longitude'), asked[0].searchParams.get('timezone')], ['api.open-meteo.com', '52.5', '13.4', 'auto']);
});
test('no answer, or a strange one, is no clock, and a failure is not kept', async () => {
  assert.equal(await zoneAt(1, 1, async () => ({ timezone: 'Nowhere/Town' })), ''); assert.equal(await zoneAt(2, 2, async () => { throw new Error('away'); }), ''); assert.equal(await zoneAt(2, 2, async () => ({ timezone: 'Africa/Lagos' })), 'Africa/Lagos'); assert.equal(await zoneAt('x', 2, async () => assert.fail('asked')), '');
  assert.ok(isZone('America/New_York')); for (const z of ['', null, 5, 'Mars/Base']) assert.ok(!isZone(z), String(z));
});
test('a city keeps its clock and its country, and an older one gets them', async () => {
  assert.ok(START.every(c => isZone(c.tz) && c.country)); assert.deepEqual(cleanCity({ name: 'Made Up', country: 'Greece', lat: 38, lon: 23, tz: 'Europe/Athens' }), { name: 'Made Up', country: 'Greece', lat: 38, lon: 23, tz: 'Europe/Athens' }); assert.ok(!('tz' in cleanCity({ name: 'Made Up', lat: 38, lon: 23, tz: 'x' })));
  const data = { cities: [{ id: 'a', name: 'Made Up', country: '', lat: 38, lon: 23 }], spots: [] }, spot = { name: 'Some Cafe', cat: 'coffee' }, city = cleanCity({ name: 'Made Up', country: 'Greece', lat: 38.01, lon: 23, tz: 'Europe/Athens' }); let n = 0; const r = addSpots(data, city, [spot], { uid: () => 'u' + n++ });
  assert.equal(data.cities.length, 1); assert.deepEqual([r.city.id, r.city.country, r.city.tz], ['a', 'Greece', 'Europe/Athens']); const back = await unpackList(await packList(city, data.spots)); assert.equal(back.city.tz, 'Europe/Athens');
});
