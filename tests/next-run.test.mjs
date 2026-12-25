import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
import { wait } from '../scripts/next-run.mjs';
const at = s => Date.parse(s), H = 3600;

test('a run waits 12 minutes in EDGAR hours and 45 late in the evening, in winter and in summer time', () => {
  assert.equal(wait(at('2026-12-24T11:00Z')), 720); assert.equal(wait(at('2026-12-25T02:59Z')), 720); assert.equal(wait(at('2026-12-25T03:00Z')), 2700); assert.equal(wait(at('2026-12-25T04:59Z')), 2700);
  assert.equal(wait(at('2026-07-15T10:00Z')), 720); assert.equal(wait(at('2026-07-15T09:59Z')), 60);
});
test('overnight it waits until six in the morning, never longer than five hours at once', () => {
  assert.equal(wait(at('2026-12-24T05:30Z')), 5 * H); assert.equal(wait(at('2026-12-24T10:30Z')), 1800);
});
test('the chain stops on Friday night and starts again on Sunday evening', () => {
  assert.equal(wait(at('2026-12-26T05:30Z')), null); assert.equal(wait(at('2026-12-27T15:00Z')), null); assert.equal(wait(at('2026-12-27T21:38Z')), 5 * H);
});
test('a whole week from Sunday evening has a run at least every 25 minutes in EDGAR hours, and then ends', () => {
  let t = at('2026-12-06T21:38Z'), n = 0, w; while ((w = wait(t)) !== null) { t += w * 1000 + 3 * 60e3; assert.ok(++n < 600); }
  assert.ok(n > 300, String(n)); assert.ok(t >= at('2026-12-12T05:00Z') && t < at('2026-12-12T07:00Z'), new Date(t).toISOString());
});
test('the command prints one output line, and the workflow uses it to start itself on the default branch only', () => {
  const r = spawnSync(process.execPath, ['scripts/next-run.mjs'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^wait=\d*\n$/);
  const yml = fs.readFileSync(new URL('../.github/workflows/refresh-filings.yml', import.meta.url), 'utf8'), next = yml.slice(yml.indexOf('\n  next:'));
  assert.match(next, /node scripts\/next-run\.mjs/); assert.match(next, /gh workflow run refresh-filings\.yml/); assert.match(next, /actions: write/); assert.match(next, /cancel-in-progress: true/); assert.match(next, /default_branch/);
  assert.match(yml, /workflow_run:\n    workflows: \[Refresh data\]/);
});
