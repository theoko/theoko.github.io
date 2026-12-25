// How long the filings workflow waits before it starts its own next run. GitHub starts timed runs late or not at all, so
// each run starts the one after it. The timed runs, and every finished Refresh data, start the chain again if it breaks.
import { fileURLToPath } from 'node:url';

const MIN = 60, HOUR = 3600, MOST = 5 * HOUR, FAR = 14 * HOUR, OPEN = 6;
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
const local = at => { const p = Object.fromEntries(clock.formatToParts(at).map(x => [x.type, x.value])); return { work: !['Sat', 'Sun'].includes(p.weekday), hour: +p.hour, minute: +p.minute }; };

// Seconds to wait, or null when EDGAR opens too far from now and the chain should stop.
export function wait(at = Date.now()) {
  const n = local(at);
  if (n.work && n.hour >= OPEN) return n.hour < 22 ? 12 * MIN : 45 * MIN;
  for (let m = 1; m * MIN <= FAR; m++) { const x = local(at + m * 60e3); if (x.work && x.hour === OPEN) return Math.min(m * MIN, MOST); }
  return null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('wait=' + (wait() ?? ''));
