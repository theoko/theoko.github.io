import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { NEW_YORK, dayOf, marketDay } from '../assets/lib/day.js';

test('day: an evening in New York is still that day, and the first hours in Athens are the new one', () => {
  const eve = Date.parse('2027-01-01T01:30Z'), night = Date.parse('2026-12-31T22:30Z'), summer = Date.parse('2026-07-04T03:30Z');
  assert.equal(marketDay(eve), '2026-12-31'); assert.equal(marketDay(summer), '2026-07-03'); assert.equal(dayOf(night, 'Europe/Athens'), '2027-01-01'); assert.equal(dayOf(night, NEW_YORK), '2026-12-31'); assert.match(marketDay(), /^\d{4}-\d\d-\d\d$/);
  const own = zone => spawnSync(process.execPath, ['--input-type=module', '-e', `import { dayOf } from ${JSON.stringify(new URL('../assets/lib/day.js', import.meta.url).href)}; process.stdout.write(dayOf(${night}));`], { env: { ...process.env, TZ: zone }, encoding: 'utf8' }).stdout; assert.equal(own('Europe/Athens'), '2027-01-01'); assert.equal(own('America/New_York'), '2026-12-31');
});
test('day: no page takes the day in London for today', () => {
  const ROOT = path.join(import.meta.dirname, '..'), APPS = ['0dte', 'argus', 'assets/lib', 'dev-env-ai', 'filing-search', 'getmycoat', 'greece-news-sites', 'greek-events', 'stock-trends', 'supportbot', 'teddyos', 'tsearch'], walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []));
  // These two compare with the days on which the support of a program ends, and a script on GitHub uses them as well.
  const fine = new Set(['dev-env-ai/doctor.js', 'dev-env-ai/files.js']), found = APPS.flatMap(walk).filter(f => !fine.has(f) && /new Date\((?:Date\.now\(\))?\)\.toISOString\(\)\.slice\(0, 10\)/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))); assert.deepEqual(found, []);
});
