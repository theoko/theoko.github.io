import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
import { OLD, due, failed, folders, plan } from '../scripts/due.mjs';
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
test('due: what failed is collected again on the same day, and nothing else with it', () => {
  const of = folders(file), job = (name, conclusion, collect = 'success') => ({ name, conclusion, steps: [{ name: 'Set up job', conclusion: 'success' }, { name: 'Collect', conclusion: collect }] }); assert.ok(Object.keys(of).length >= 19); assert.equal(of['Interest rates'], 'rates'); assert.equal(of['Public filings'], 'stock-trends');
  assert.deepEqual(failed([], [job('Interest rates', 'failure', 'failure'), job('Prizes', 'success'), { name: 'Home page', conclusion: 'failure' }], of), ['rates']);
  assert.deepEqual(failed(['fuel', 'rates', 'gone'], [job('Interest rates', 'success'), job('Fuel prices', 'success', 'skipped'), job('Foods', 'timed_out'), job('Prizes', 'cancelled', 'skipped')], of), ['foods', 'fuel'], 'one that was skipped is still open, one that no longer exists is not');
  assert.deepEqual(failed([], [job('Prizes', 'cancelled', 'cancelled'), { name: 'Foods', conclusion: 'cancelled', steps: [] }], of), ['prizes'], 'GitHub cancels a job that takes too long, and one that waited in line never began');
  // Red for a page that is only odd: the data is saved, so there is nothing to collect again. Red for a collector that failed in part: there is.
  const after = (name, save, report) => ({ name, conclusion: 'failure', steps: [{ name: 'Collect', conclusion: 'success' }, { name: 'Save what changed', conclusion: save }, { name: 'Report a failed collector', conclusion: report }] }); assert.deepEqual(failed([], [after('Prizes', 'success', 'skipped'), after('Foods', 'success', 'failure'), after('Fuel prices', 'failure', 'skipped')], of), ['foods', 'fuel']);
  for (const s of ['Collect', 'Save what changed', 'Report a failed collector', 'Report a broken page']) assert.match(file, new RegExp(`- name: ${s}\\n`), `the workflow has a step called ${s}`);
  const now = at('2026-12-23T13:41Z'), fresh = '2026-12-23T10:23Z'; assert.deepEqual(plan('schedule', fresh, ['rates', 'fuel'], now), { go: true, only: 'rates fuel' }); assert.deepEqual(plan('schedule', fresh, [], now), { go: false, only: '' }); assert.deepEqual(plan('schedule', '2026-12-22T10:23Z', ['rates'], now), { go: true, only: '' }, 'a new day collects everything'); assert.deepEqual(plan('push', fresh, ['rates'], now), { go: true, only: '' });
  assert.match(file, /contains\(format\(' \{0\} ', needs\.due\.outputs\.only\), format\(' \{0\} ', matrix\.folder\)\)/); const r = spawnSync(process.execPath, ['--input-type=module', '-e', `import fs from 'node:fs'; process.chdir(fs.mkdtempSync((await import('node:os')).tmpdir() + '/due-')); for (const d of ['data/home', '.github/workflows']) fs.mkdirSync(d, { recursive: true }); fs.copyFileSync(${JSON.stringify(new URL('../.github/workflows/refresh-data.yml', import.meta.url).pathname)}, '.github/workflows/refresh-data.yml'); fs.writeFileSync('data/home/failed.json', '{"folders":["fuel"]}'); const { spawnSync } = await import('node:child_process'), due = ${JSON.stringify(new URL('../scripts/due.mjs', import.meta.url).pathname)}; const p = spawnSync(process.execPath, [due, '--after'], { input: ${JSON.stringify(JSON.stringify({ jobs: [job('Interest rates', 'failure', 'failure')] }))}, encoding: 'utf8' }); console.log(p.stderr + fs.readFileSync('data/home/failed.json', 'utf8'));`], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), '{"folders":["fuel","rates"]}', r.stderr);
});
