import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { lobbyYears, mayLack, yearsAhead } from '../scripts/lib/years.mjs'; import { houseRows, yearsOf } from '../stock-trends/year.js';

test('lobbying: in January and February the reports of the year before are asked for too, and first', () => {
  assert.deepEqual(lobbyYears('2026-12-31'), [2026]); assert.deepEqual(lobbyYears('2027-01-01'), [2026, 2027]); assert.deepEqual(lobbyYears('2027-01-20'), [2026, 2027]);
  assert.deepEqual(lobbyYears('2027-02-28'), [2026, 2027]); assert.deepEqual(lobbyYears('2027-03-01'), [2027]);
});

test('House index: only the file of the new year may be missing, only in January, and only when the server says that there is none', () => {
  assert.equal(mayLack(2027, '2027-01-01', 404), true); assert.equal(mayLack(2027, '2027-01-31', 404), true);
  assert.equal(mayLack(2026, '2027-01-01', 404), false); assert.equal(mayLack(2027, '2027-02-01', 404), false); assert.equal(mayLack(2027, '2027-01-01', 503), false); assert.equal(mayLack(2027, '2027-01-01', undefined), false);
});

test('company pages: the chart asks for every year it touches, also in the first days of January, when 52 weeks touch three', () => {
  assert.deepEqual(yearsOf(['2025-12-24', '2026-06-30', '2027-01-04']), [2025, 2026, 2027]); assert.deepEqual(yearsOf(['2026-01-08', '2027-01-15']), [2026, 2027]); assert.deepEqual(yearsOf(['2026-01-08', '2026-12-29']), [2026]);
});

test('House: the file of the next year is there before the year begins, and one that is there is never touched', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'years-')), name = y => `filings-${y}.json`, empty = { version: 2, names: {}, filings: {} }; t.after(() => fs.rmSync(dir, { recursive: true }));
  fs.writeFileSync(path.join(dir, name(2026)), 'kept'); assert.deepEqual(yearsAhead(dir, '2026-12-30', name, empty), [2027]); assert.deepEqual(yearsAhead(dir, '2027-01-04', name, empty), [2028]);
  assert.equal(fs.readFileSync(path.join(dir, name(2026)), 'utf8'), 'kept'); assert.deepEqual(houseRows([JSON.parse(fs.readFileSync(path.join(dir, name(2027)), 'utf8'))], null), []);
  const run = fs.readFileSync(new URL('../scripts/house.mjs', import.meta.url), 'utf8'); assert.ok(run.indexOf('yearsAhead(') > 0 && run.indexOf('yearsAhead(OUT') < run.indexOf('sec.links('), 'before the first question to the SEC, because a run without a new price file ends there');
});
