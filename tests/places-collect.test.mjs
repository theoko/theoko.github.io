// The collector of the places. The towns, islands and answers are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { execFile } from 'node:child_process';
import { detailsQuery, ids, islands, landQuery, once, peopleQuery, towns } from '../scripts/lib/places.mjs';

const v = o => Object.fromEntries(Object.entries(o).filter(([, x]) => x !== undefined).map(([k, x]) => [k, { value: String(x) }])), Q = n => `http://www.wikidata.org/entity/Q${n}`, J = l => ({ results: { bindings: l.map(v) } });
const TOWNS = J([{ i: Q(1), c: 'Point(23.728055555 37.984166666)', pop: 643452, cc: 'GR', en: 'Samplopolis', el: 'Σαμπλόπολη' }, { i: Q(2), c: 'Point(-0.1275 51.5072)', cc: 'GB', en: 'Sampleton (England)' }, { i: Q(3), c: 'Point(500 1)', en: 'Nowhere' }, { i: Q(4), c: 'Point(1 1)' }, { i: Q(5), c: 'Point(25.1 35.1)', cc: 'GR', en: '', el: 'Χωριό' }]);
const ISLES = J([{ i: Q(7), c: 'Point(25.48 37.05)', area: 429.785, en: 'Samplos Island', el: 'Σάμπλος' }, { i: Q(8), c: 'Point(25.4 37.1)', area: 0.4, en: 'Rock' }, { i: Q(9), c: 'Point(25.27 37.39)', area: 351, en: 'Delos', el: 'Δήλος' }]);

test('places: a town has a name, a country, a point and a rough number of people', () => {
  assert.deepEqual(towns(TOWNS), [['Samplopolis', 'Σαμπλόπολη', 'GR', 37.984, 23.728, 640000], ['Sampleton', '', 'GB', 51.507, -0.127, 0], ['Χωριό', '', 'GR', 35.1, 25.1, 0]]);
  assert.deepEqual(ids(J([{ i: Q(1) }, { i: Q(1) }, { i: 'nothing' }])), ['Q1']); assert.deepEqual(towns({}), []);
  assert.deepEqual(once([['A', '', 'GR', 1, 1, 5], ['A', '', 'GR', 1.01, 1, 900], ['A', '', 'US', 9, 9, 7]]).map(r => r[5]), [900, 7], 'a municipality and its town are one, two towns of one name are two');
});
test('places: a county or a region is no town, and a municipality is called like its town', () => {
  const at = { c: 'Point(10 50)', cc: 'NO' }; assert.deepEqual(towns(J([{ i: Q(1), ...at, en: 'Sample County' }, { i: Q(2), ...at, en: 'County Sample' }, { i: Q(3), ...at, en: 'Sample Bay Area' }, { i: Q(4), ...at, en: 'Sampleton Municipality', el: 'Δήμος Σάμπλετον' }, { i: Q(6), ...at, en: 'Sample metropolitan area' }, { i: Q(7), ...at, en: 'Sample Province' }, { i: Q(5), ...at, en: 'Countyville', el: 'Δήμος της Πόλης' }])).map(r => r.slice(0, 2)), [['Sampleton', 'Σάμπλετον'], ['Countyville', 'Δήμος της Πόλης']]); assert.equal(towns(J([{ i: Q(1), c: 'Point(21.6 37.6)', cc: 'GR', en: 'Pisa', pop: 99000 }]))[0][5], 0);
  assert.match(detailsQuery(['Q1'], 'towns'), /NOT EXISTS/); assert.doesNotMatch(detailsQuery(['Q1'], ''), /EXISTS \{ \?i wdt:P31/); assert.match(peopleQuery(60), /\?s > 60/); assert.match(landQuery('Q43', 25), /wd:Q43/);
});
test('places: small rocks are left out, and the area of Delos is put right', () => { assert.deepEqual(islands(ISLES), [['Samplos', 'Σάμπλος', 37.05, 25.48, 430], ['Delos', 'Δήλος', 37.39, 25.27, 3]]); });
test('places: the collector writes the list, waits while it is fresh, and keeps the old one when a part fails', async () => {
  let mode = ''; const server = http.createServer((q, r) => { const s = new URL(q.url, 'http://x').searchParams.get('query'); if (mode === 'down' && /VALUES/.test(s)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(/VALUES/.test(s) ? TOWNS : /Q23442/.test(s) ? ISLES : J([{ i: Q(1) }, { i: Q(2) }]))); }); await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'places-')), file = path.join(out, 'index.json'), run = (...more) => new Promise(ok => execFile(process.execPath, ['scripts/places.mjs', '--out', out, '--pace', '1000', ...more], { env: { ...process.env, WIKIDATA: `http://127.0.0.1:${server.address().port}/` } }, (e, o) => ok({ code: e?.code || 0, out: o })));
  try {
    const one = await run(); assert.equal(one.code, 0, one.out); const j = JSON.parse(fs.readFileSync(file, 'utf8')); assert.equal(j.towns.length, 3); assert.equal(j.towns[0][0], 'Samplopolis'); assert.equal(j.islands.length, 2); assert.match(j.source, /Wikidata/); assert.match((await run()).out, /still fresh/);
    mode = 'down'; const was = fs.readFileSync(file, 'utf8'), two = await run('--days', '0'); assert.equal(two.code, 1); assert.match(two.out, /not written/); assert.equal(fs.readFileSync(file, 'utf8'), was);
  } finally { server.close(); fs.rmSync(out, { recursive: true, force: true }); }
});
