import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { gist } from '../scripts/lib/gist.mjs'; import { lines } from '../assets/now.js';
const NOW = Date.parse('2027-01-10T12:00Z'), CITIES = [{ id: 'boston', en: 'Boston' }, { id: 'london', en: 'London' }], e = (title, start, more = {}) => ({ title, start, kind: 'event', allDay: start.length === 10, ...more });
const DATA = {
  'tsearch/docs.json': { updated: '2027-01-09T10:23Z', docs: Array(1234).fill(['A', 'b', 0]) }, 'tsearch/index.json': { edges: Array(5000).fill(0) }, 'stock-trends/days.json': [{ day: '2027-01-08', title: 'Insiders bought $5.0M in 9 companies' }, { day: '2027-01-07', title: 'Older' }],
  'gamma/index.json': { days: { BTC: [['2027-01-08', 1, 1, 1, 1, 1], ['2027-01-09', 40000.4, -12345678, 1, 1, 1]] } }, 'versions/index.json': { updated: '2027-01-09T10:23Z', tools: { node: [['27', null, null], ['26', null, '26.1.0']], python: [['3.15', null, '3.15.1']], java: [['27', null, '27.0.1+4']] } },
  'greek-food/boston.json': { spots: [{ name: 'Sample Taverna', food: 'greek' }, { name: 'Sample Diner', food: 'american, greek' }, { name: 'Sample Souvlaki' }, { name: 'The Halal Sample', food: 'chicken, falafel, gyros' }] },
  'greek-events/boston.json': { tz: 'America/New_York', events: [e('Winter Glendi', '2027-01-16T19:00'), e('Winter Glendi, again', '2027-01-16T19:00'), e('Nursery School Party', '2027-01-11T10:00'), e('YAL Party', '2027-01-11T10:00'), e('Bake Sale', '2027-01-11T10:00'), e('Dance Group Practice', '2027-01-11T10:00'), e('Festival', '2027-01-12'), e('Old Concert', '2027-01-10T06:00'), e('Vespers and Reception', '2027-01-11T10:00', { kind: 'service' })] },
  'greek-events/london.json': { tz: 'Europe/London', events: [e('Lecture on Rhodes', '2027-01-16T19:00'), e('Συναυλία', '2027-01-20T20:00')] },
};
test('the home file holds a few facts and the next open events, by the clock of each city', () => {
  const g = gist(f => DATA[f] || null, CITIES, NOW); assert.deepEqual(g.search, { pages: 1234, links: 2500, updated: '2027-01-09T10:23Z' }); assert.deepEqual(g.places, { spots: 3, cities: 1 }); assert.deepEqual(g.tools, { updated: '2027-01-09T10:23Z', node: '26.1.0', python: '3.15.1', java: '27.0.1' });
  assert.deepEqual(g.events.map(x => [x.title, x.at, x.city]), [['Lecture on Rhodes', '2027-01-16T19:00Z', 'London'], ['Winter Glendi', '2027-01-17T00:00Z', 'Boston'], ['Συναυλία', '2027-01-20T20:00Z', 'London']]); assert.deepEqual(gist(() => null, CITIES, NOW), {}, 'nothing is made up');
});
test('every line says what it is about and when, and a passed event makes room for the next', () => {
  const g = gist(f => DATA[f] || null, CITIES, NOW), l = lines(g, NOW), at = id => l.find(x => x[0] === id); assert.equal(l.length, 5); assert.ok(!l.some(x => /bitcoin/i.test(x[1])), 'the owner wants none on his front page');
  assert.equal(at('tsearch')[1], 'On the map: 1,234 pages and 2,500 links between them, read on January 9'); assert.equal(at('stock-trends')[1], 'Friday, January 8: Insiders bought $5.0M in 9 companies'); assert.equal(at('stock-trends')[2], 'stock-trends/#brief=2027-01-08');
  assert.equal(at('greek-community-events')[1], 'Next: Lecture on Rhodes, Saturday, January 16, 7:00 PM in London'); assert.equal(lines(g, Date.parse('2027-01-16T20:00Z')).find(x => x[0] === 'greek-community-events')[1], 'Next: Winter Glendi, Saturday, January 16, 7:00 PM in Boston', 'the hour is the one of the city');
  assert.ok(!lines(g, Date.parse('2027-03-01T00:00Z')).some(x => /^Next/.test(x[1]))); assert.deepEqual(l.filter(x => x[0] === 'greek-community-events')[1].slice(1), ['3 places to eat and shop in 1 city', 'greek-events/#food']); assert.deepEqual(lines({}), []);
});
test('each line belongs to a project of the home page and opens a page that exists', () => {
  const root = new URL('../', import.meta.url), home = fs.readFileSync(new URL('index.html', root), 'utf8'), l = lines(gist(f => DATA[f] || null, CITIES, NOW), NOW);
  for (const [id, , href] of l) { assert.ok(home.includes(`id="${id}"`), id); const [p, hash] = href.split(/[?#]/); assert.ok(fs.existsSync(new URL(p.endsWith('/') ? p + 'index.html' : p, root)), href); if (href.includes('0dte/#')) assert.ok(fs.readFileSync(new URL('0dte/index.html', root), 'utf8').includes(`data-tab="${hash}"`)); }
  assert.match(home, /<script type="module" src="assets\/now\.js\?v=[0-9a-f]{8}">/);
});
