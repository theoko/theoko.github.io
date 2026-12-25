// Is it time to collect again? GitHub starts a scheduled run hours late at times, or not at all, so the workflow asks at several hours of the day and this says which one does the work.
// Usage: node scripts/due.mjs schedule|push|workflow_dispatch   Prints go=true or go=false for $GITHUB_OUTPUT.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';

/** Hours after which the filings count as old. Less than a day, so that a late run does not push the next one to the day after, and more than the hours between two tries. */
export const OLD = 14;
/** The daily collect writes `daily`. A live filings run updates `updated` and leaves `daily` as it was, so a later filing does not skip the day's other collectors. */
export const stampOf = index => index?.daily || index?.updated || '';
/** `updated` is the time in data/stock-trends/index.json, such as "2026-12-22T23:06Z". A time that cannot be read, or lies ahead, counts as old. Everything but the schedule always runs. */
export function due(event, updated, now = Date.now()) { if (event !== 'schedule') return true; const hours = (now - Date.parse(updated)) / 36e5; return !(hours >= 0 && hours < OLD); }

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) { let index = {}; try { index = JSON.parse(fs.readFileSync('data/stock-trends/index.json', 'utf8')); } catch { /* no data yet */ } const updated = stampOf(index), go = due(process.argv[2], updated); console.error(`Collected at ${updated || 'no known time'}. ${go ? 'Collecting now.' : 'Still fresh.'}`); console.log(`go=${go}`); }
