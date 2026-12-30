import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { wait, step, TIMERS } from '../scripts/next-run.mjs';
const at = s => Date.parse(s), H = 3600;

test('a run waits 12 minutes in EDGAR hours and 45 late in the evening, in winter and in summer time', () => {
  assert.equal(wait(at('2026-12-24T11:00Z')), 720); assert.equal(wait(at('2026-12-25T02:59Z')), 720); assert.equal(wait(at('2026-12-25T03:00Z')), 2700); assert.equal(wait(at('2026-12-25T04:59Z')), 2700);
  assert.equal(wait(at('2026-07-15T10:00Z')), 720); assert.equal(wait(at('2026-07-15T09:59Z')), 60);
});
test('overnight it waits until six in the morning, never longer than five hours at once', () => {
  assert.equal(wait(at('2026-12-24T05:30Z')), 5 * H); assert.equal(wait(at('2026-12-24T10:30Z')), 1800);
});
test('over the weekend it waits until Monday at six, and from Sunday evening five hours at a time', () => {
  assert.equal(wait(at('2026-12-26T05:30Z')), 53.5 * H); assert.equal(wait(at('2026-12-27T15:00Z')), 20 * H); assert.equal(wait(at('2026-12-27T21:38Z')), 5 * H);
});
test('in two whole weeks a run follows within 15 minutes in EDGAR hours, within 48 late in the evening, and the first is at six', () => {
  const T = 5 * H * 1000, clock = x => new Date(x - T), day = x => clock(x).toISOString().slice(0, 10), work = x => clock(x).getUTCDay() % 6 > 0, hour = x => clock(x).getUTCHours(), first = {}; let n = 0;
  for (let t = at('2026-12-06T21:38Z'); t < at('2026-12-20T21:38Z'); n++) { const u = t + wait(t) * 1000 + 3 * 60e3; if (work(t) && hour(t) >= 6) assert.ok(u - t <= (hour(t) < 22 ? 15 : 48) * 60e3); if (work(u) && hour(u) >= 6) first[day(u)] ??= clock(u).toISOString().slice(11, 16); assert.ok(n < 1200); t = u; }
  assert.equal(Object.keys(first).length, 11, 'ten days and the Monday after'); assert.ok(Object.values(first).every(x => x <= '06:03'), JSON.stringify(first)); assert.ok(n > 600, String(n));
});

/** The whole wait of `left` seconds as GitHub would do it. `timers` says whether the environments have their timer; a job starts 20 seconds late. */
async function chain(left, timers = true) {
  let now = 1.8e9, awake = 0, held = null; const until = now + left, seen = [], calls = { time: () => now, sleep: async s => { assert.ok(s >= 0); now += s; awake += s; }, start: async (file, inputs) => { seen.push([file, inputs, now]); } };
  for (;;) { await step(until, held, calls); const [file, inputs] = seen.at(-1); if (file === 'refresh-filings.yml') return { late: now - until, awake, hops: seen.length, times: seen.map(x => x[2]) }; assert.equal(file, 'next-run.yml'); assert.ok(TIMERS.includes(inputs.timer)); assert.equal(inputs.until, until); held = inputs; now += 20 + (timers ? inputs.timer * 60 : 0); assert.ok(seen.length < 300); }
}
test('GitHub holds the wait, a machine is awake for minutes at most, and the run starts on time', async () => {
  for (const left of [12 * 60, 45 * 60, 60, 1800, 5 * H, 53.5 * H]) { const r = await chain(left); assert.ok(r.late >= 0 && r.late <= 60, `${left}: ${r.late}`); assert.ok(r.awake < 12 * 60, `${left}: ${r.awake}`); }
  assert.equal((await chain(12 * 60)).awake, 0); assert.equal((await chain(45 * 60)).awake, 0); assert.equal((await chain(5 * H)).awake, 0);
});
test('without the timers the machine sleeps instead, so that runs never follow each other without a pause', async t => {
  const said = []; t.mock.method(console, 'log', s => said.push(s));
  for (const left of [12 * 60, 45 * 60, 5 * H, 53.5 * H]) { const r = await chain(left, false); assert.ok(r.late >= 0 && r.late <= 60, `${left}: ${r.late}`); assert.ok(r.hops <= 2 + left / (5 * H), `${left}: ${r.hops}`); }
  assert.ok(said.every(s => /^::warning::/.test(s)) && said.length);
});
test('the filings run leaves the waiting to next-run.yml, on the default branch only', () => {
  const read = f => fs.readFileSync(new URL('../.github/workflows/' + f, import.meta.url), 'utf8'), yml = read('refresh-filings.yml'), next = yml.slice(yml.indexOf('\n  next:')), hold = read('next-run.yml');
  assert.match(next, /run: node scripts\/next-run\.mjs\n/); assert.match(next, /actions: write/); assert.match(next, /default_branch/); assert.match(yml, /workflow_run:\n    workflows: \[Refresh data\]/);
  assert.match(hold, /name: wait-\$\{\{ inputs\.timer \}\}\n      deployment: false/); assert.match(hold, /cancel-in-progress: true/); assert.match(hold, /actions: write/); assert.match(hold, /if: github\.ref_name == github\.event\.repository\.default_branch/); assert.match(hold, /run: node scripts\/next-run\.mjs\n/);
  assert.deepEqual(JSON.parse(hold.match(/options: (\[.*\])/)[1]).map(Number).sort((a, b) => b - a), TIMERS); assert.doesNotMatch(next, /\bsleep\b/);
});
/** The command itself, with a `gh` that writes down how it was called. */
const command = (env, code = 0) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'next-')), log = path.join(dir, 'log'); fs.writeFileSync(path.join(dir, 'gh'), `#!/bin/sh\necho "$@" >> ${log}\nexit ${code}\n`, { mode: 0o755 }); const r = spawnSync(process.execPath, ['scripts/next-run.mjs'], { encoding: 'utf8', timeout: 8000, env: { PATH: `${dir}:${process.env.PATH}`, GITHUB_REPOSITORY: 'a/b', GITHUB_REF_NAME: 'master', ...env } }), said = fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : ''; fs.rmSync(dir, { recursive: true }); return { r, said }; };
test('the command asks for a timer first, and starts the run when the time has come', () => {
  const now = Math.floor(Date.now() / 1000), noon = at('2026-12-30T17:00Z'), a = command({ FROM: '', UNTIL: '', TIMER: '', NODE_OPTIONS: `--import=data:text/javascript,Date.now=()=>${noon}` }); assert.equal(a.r.status, 0, a.r.stderr); assert.match(a.said, /^workflow run next-run\.yml --repo a\/b --ref master -f from=(\d{10}) -f until=(\d{10}) -f timer=12\n$/); assert.ok(a.said.includes(`from=${noon / 1000} -f until=${noon / 1000 + 720} `));
  const b = command({ FROM: String(now - 725), UNTIL: String(now - 5), TIMER: '12' }); assert.equal(b.r.status, 0, b.r.stderr); assert.equal(b.said, 'workflow run refresh-filings.yml --repo a/b --ref master\n');
  const c = command({ FROM: '', UNTIL: '', TIMER: '12' }); assert.notEqual(c.r.status, 0); assert.equal(c.said, '');
});
