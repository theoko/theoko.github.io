// Is it time to collect again? GitHub starts a scheduled run hours late at times, or not at all, so the workflow asks at several hours of the day and this says which one does the work.
// Usage: node scripts/due.mjs schedule|push|workflow_dispatch   Prints go=true or go=false for $GITHUB_OUTPUT, and only= with the folders to collect when it is not all of them.
//        node scripts/due.mjs --after < jobs.json   At the end of a run: writes the folders whose collector failed to data/home/failed.json, and the next try of the day collects those.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { again } from './lib/sources.mjs';

/** Hours after which the filings count as old. Less than a day, so that a late run does not push the next one to the day after, and more than the hours between two tries. */
export const OLD = 14;
/** The daily collect writes `daily`. A live filings run updates `updated` and leaves `daily` as it was, so a later filing does not skip the day's other collectors. */
export const stampOf = index => index?.daily || index?.updated || '';
/** `updated` is the time in data/stock-trends/index.json, such as "2026-12-22T23:06Z". A time that cannot be read, or lies ahead, counts as old. Everything but the schedule always runs. */
export function due(event, updated, now = Date.now()) { if (event !== 'schedule') return true; const hours = (now - Date.parse(updated)) / 36e5; return !(hours >= 0 && hours < OLD); }

/** The collectors of the workflow: the name of the job to its folder in data/. */
export const folders = yml => Object.fromEntries([...yml.matchAll(/- \{ name: ([^,]+), folder: ([\w-]+),/g)].map(m => [m[1], m[2]]));
/** The folders that are still to be collected after a run: those that failed now, and those that failed before and were not asked. jobs: the jobs of the run as GitHub lists them. */
export function failed(before, jobs, of) {
  const step = (j, name) => (j.steps || []).find(s => s.name === name)?.conclusion, begun = j => step(j, 'Collect') && step(j, 'Collect') !== 'skipped';
  // A job that leaves its folder out ends well. One that was cancelled did run when it had begun to collect: that is how GitHub ends a job after its time.
  const ran = jobs.filter(j => of[j.name] && (j.conclusion === 'success' ? step(j, 'Collect') !== 'skipped' : j.conclusion === 'cancelled' ? begun(j) : ['failure', 'timed_out'].includes(j.conclusion)));
  // A page that is only odd turns a job red after its data was saved. Then there is nothing to collect again.
  const saved = j => step(j, 'Save what changed') === 'success' && step(j, 'Report a failed collector') !== 'failure', bad = ran.filter(j => j.conclusion !== 'success' && !saved(j)).map(j => of[j.name]), asked = new Set(ran.map(j => of[j.name]));
  return [...new Set([...before.filter(f => !asked.has(f) && Object.values(of).includes(f)), ...bad])].sort();
}
/** What a run collects: { go, only }. `only` is empty for everything. */
export function plan(event, updated, left = [], now = Date.now()) { if (due(event, updated, now)) return { go: true, only: '' }; return { go: left.length > 0, only: left.join(' ') }; }

const FAILED = 'data/home/failed.json', WORKFLOW = '.github/workflows/refresh-data.yml', json = (f, no) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return no; } };
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const left = json(FAILED, {}).folders || [];
  if (process.argv[2] === '--after') { const l = failed(left, JSON.parse(fs.readFileSync(0, 'utf8')).jobs || [], folders(fs.readFileSync(WORKFLOW, 'utf8'))); fs.writeFileSync(FAILED, JSON.stringify({ folders: l }) + '\n'); console.log(l.length ? `To be collected again: ${l.join(', ')}` : 'Every collector is done.'); }
  else { const index = json('data/stock-trends/index.json', {}), updated = stampOf(index), p = plan(process.argv[2], updated, [...new Set([...left, ...(again(index) ? ['stock-trends'] : [])])]); console.error(`Collected at ${updated || 'no known time'}. ${p.go ? `Collecting ${p.only || 'everything'} now.` : 'Still fresh.'}`); console.log(`go=${p.go}`); if (p.only) console.log(`only=${p.only}`); }
}
