// When the filings workflow starts its own next run, and the wait until then. GitHub starts timed runs late or not at all, so
// each run starts the one after it. The timed runs, and every finished Refresh data, start the chain again if it breaks.
//
// No machine waits. GitHub holds a job back for as long as the wait timer of its environment says, and only then gives it a runner.
// The environments wait-12, wait-45 and wait-300 have a timer of so many minutes (Settings → Environments); .github/workflows/next-run.yml
// uses one after the other. GitHub makes a missing environment by itself, but without a timer. Then the machine sleeps instead.
// Usage: node scripts/next-run.mjs   (in next-run.yml with FROM, UNTIL and TIMER)
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const MIN = 60, HOUR = 3600, MOST = 5 * HOUR, FAR = 14 * HOUR, OPEN = 6, START = 'refresh-filings.yml', WAIT = 'next-run.yml';
export const TIMERS = [300, 45, 12];
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
const local = at => { const p = Object.fromEntries(clock.formatToParts(at).map(x => [x.type, x.value])); return { work: !['Sat', 'Sun'].includes(p.weekday), hour: +p.hour, minute: +p.minute }; };

// Seconds to wait: overnight at most five hours at once, over the weekend until EDGAR opens again.
export function wait(at = Date.now()) {
  const n = local(at);
  if (n.work && n.hour >= OPEN) return n.hour < 22 ? 12 * MIN : 45 * MIN;
  for (let m = 1; ; m++) { const x = local(at + m * 60e3); if (x.work && x.hour === OPEN) return m * MIN > FAR ? m * MIN : Math.min(m * MIN, MOST); }
}

// One part of the wait: the longest timer that still fits, or the last minutes and then the run. `held` tells the timer that this job had, and since when.
export async function step(until, held, { time, sleep, start }) {
  if (held && time() - held.from < held.timer * MIN - 90) {
    console.log(`::warning::The environment wait-${held.timer} has no wait timer of ${held.timer} minutes, so this machine sleeps instead.`);
    await sleep(Math.min(until - time(), MOST));
  }
  const left = until - time(), timer = TIMERS.find(t => t * MIN <= left + 30);
  if (timer) return start(WAIT, { from: time(), until, timer });
  if (left > 0) await sleep(left);
  return start(START);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { FROM, UNTIL, TIMER, GITHUB_REPOSITORY: repo, GITHUB_REF_NAME: ref } = process.env, time = () => Math.round(Date.now() / 1000), sleep = s => new Promise(ok => setTimeout(ok, Math.max(0, s) * 1000));
  const start = async (file, inputs = {}) => {
    const args = ['workflow', 'run', file, '--repo', repo, '--ref', ref, ...Object.entries(inputs).flatMap(([k, v]) => ['-f', `${k}=${v}`])]; console.log(args.join(' '));
    for (let pause = 10; spawnSync('gh', args, { stdio: 'inherit' }).status !== 0; pause *= 2) { if (pause > 80) throw new Error(`${file} could not be started`); await sleep(pause); }
  };
  if (TIMER && !(+FROM > 0 && +UNTIL > 0)) throw new Error('FROM and UNTIL are times in seconds');
  await step(TIMER ? +UNTIL : time() + wait(), TIMER && { from: +FROM, timer: +TIMER }, { time, sleep, start });
}
