import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
import { OLD, due } from '../scripts/due.mjs';
const at = s => Date.parse(s), file = fs.readFileSync(new URL('../.github/workflows/refresh-data.yml', import.meta.url), 'utf8');
/** The hours of the day, in UTC, at which the workflow asks. */
const tries = [...file.matchAll(/- cron: "(\d+) (\d+) \* \* \*"/g)].map(m => +m[2] + +m[1] / 60);

test('due: the schedule waits while the data is fresh, and anything else always collects', () => {
  assert.equal(due('schedule', '2026-12-22T23:06Z', at('2026-12-23T10:23Z')), false); assert.equal(due('schedule', '2026-12-22T23:06Z', at('2026-12-23T13:41Z')), true);
  assert.equal(due('schedule', '2026-12-22T10:31Z', at('2026-12-23T10:23Z')), true, 'a normal day'); for (const e of ['push', 'workflow_dispatch', undefined]) assert.equal(due(e, '2026-12-23T10:00Z', at('2026-12-23T10:23Z')), true);
  for (const x of ['', undefined, 'yesterday', '2027-01-01T00:00Z']) assert.equal(due('schedule', x, at('2026-12-23T10:23Z')), true, String(x));
});
test('due: with the hours of the workflow there is one run a day, also after a late one or a missed one', () => {
  assert.ok(tries.length >= 3); const run = (from, days, late) => { let last = from, l = []; for (let d = 0; d < days; d++) for (const [n, h] of tries.entries()) { const wait = late(d, n); if (wait === null) continue; const now = from + d * 864e5 + (h + wait) * 36e5; if (due('schedule', new Date(last).toISOString(), now)) { last = now; l.push(now); } } return l; }, day = at('2026-12-01T00:00Z');
  assert.equal(run(day, 10, () => 0).length, 10); assert.equal(run(day, 10, (d, n) => (n === 0 ? null : 0)).length, 10, 'the first one never comes');
  const gaps = l => l.slice(1).map((x, i) => (x - l[i]) / 36e5); assert.ok(Math.max(...gaps(run(day, 10, d => (d === 4 ? 7 : 0)))) < 36, 'seven hours late on one day'); assert.ok(Math.min(...gaps(run(day, 10, d => (d % 2 ? 2 : 0)))) >= OLD);
});
test('due: every job of the refresh waits for the answer, and two scheduled runs do not collect side by side', () => {
  const jobs = file.slice(file.indexOf('\njobs:')).split(/\n {2}(?=[a-z]+:\n)/).slice(1), of = n => jobs.find(j => j.startsWith(n + ':')); for (const n of ['collect', 'home', 'publish']) { assert.match(of(n), /needs: .*\bdue\b/, n); assert.match(of(n), /if: .*needs\.due\.outputs\.go == 'true'/, n); } assert.match(of('due'), /node scripts\/due\.mjs/); assert.match(file, /concurrency:\n {2}group: .*github\.event_name == 'schedule'/);
  const r = spawnSync(process.execPath, ['scripts/due.mjs', 'push'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }); assert.equal(r.stdout, 'go=true\n');
});
