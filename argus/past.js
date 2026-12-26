// The last run of each subject stays on this device, so Argus opens with results and not with an empty page. And the sentences that say how a run went.
import { ERRORS } from './engine.js';
const KEEP = 16, HALF_DAY = 12 * 3600e3;
const open = () => new Promise((ok, no) => { const r = indexedDB.open('argus', 1); r.onupgradeneeded = () => r.result.createObjectStore('runs'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, fn) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction('runs', mode), q = fn(t.objectStore('runs')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };

/** The stored runs by the name of their subject, or an empty Map in a browser that keeps nothing. */
export async function recall() { try { return new Map((await run('readonly', s => s.getAll())).filter(x => x?.name && Array.isArray(x.last?.results)).map(x => [x.name, x])); } catch { return new Map(); } }
/** Stores one run and lets go of the oldest ones. */
export async function remember(name, entry) {
  try {
    await run('readwrite', s => s.put({ name, ...entry }, name)); const all = await run('readonly', s => s.getAll());
    const old = all.sort((a, b) => String(b.last?.at).localeCompare(String(a.last?.at))).slice(KEEP); if (old.length) await run('readwrite', s => { for (const x of old) s.delete(x.name); }); return true;
  } catch { return false; }
}
export async function forget(name) { try { await run('readwrite', s => s.delete(name)); return true; } catch { return false; } }

/** Results of a new run with the day each was first found. What the first run of a subject brings has no such day: it may be years old. */
export function dated(last, before) {
  const first = new Map((before?.results || []).filter(r => r.first).map(r => [r.key, r.first]));
  return { ...last, results: last.results.map(r => { const day = r.fresh ? last.at.slice(0, 10) : first.get(r.key); return day ? { ...r, first: day } : r; }) };
}
/** The keys of the pages that were seen, the newest first. A page that falls out of this list comes back as new. */
export const noted = (keys, before = []) => [...new Set([...keys, ...before])].slice(0, 3000);
/** A run that no source answered says nothing about the subject, so it must not replace one that found something. */
export const deaf = last => (l => l.length > 0 && l.every(l => !l.found && l.errors.length > 0))(last.lanes.filter(l => !l.idle));
/** Whether that can be the connection. A source that says why it gives nothing was reached. */
export const cut = last => last.lanes.every(l => l.errors.every(e => e === 'unreachable' || e === 'timeout'));
export const stale = (at, now = Date.now(), age = HALF_DAY) => { const t = Date.parse(at); return !Number.isFinite(t) || now - t > age; };
/** "just now", "20 minutes ago", "3 hours ago", "yesterday", "5 days ago", and a date after a month. */
export function ago(at, now = Date.now()) {
  const t = Date.parse(at), min = Math.floor((now - t) / 60e3); if (!Number.isFinite(t)) return ''; if (min < 2) return 'just now'; if (min < 60) return `${min} minutes ago`;
  const h = Math.floor(min / 60); if (h < 24) return h === 1 ? 'an hour ago' : `${h} hours ago`; const d = Math.floor(h / 24); return d === 1 ? 'yesterday' : d <= 30 ? `${d} days ago` : `on ${day(String(at).slice(0, 10))}`;
}
const nf = n => n.toLocaleString('en-US');
/** The name of a source inside a sentence. */
export const bare = l => (l.name || l).replace(/ papers$/, '');
/** "a, b and c" */
export const listed = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || '');
/** What a run brought, as pairs of [what counts, the rest of the sentence]. runs: how often the subject was searched. */
export function brought(run, runs) {
  const n = run.results.length, fresh = run.results.filter(r => r.fresh).length;
  return [[`${nf(n)} ${n === 1 ? 'result fits' : 'results fit'}`, ` your words, out of ${nf(run.seen)} found. `], fresh ? [`${nf(fresh)} ${fresh === 1 ? 'is' : 'are'} new`, ' since the search before. '] : ['', runs > 1 && !run.part ? 'Nothing is new since the search before. ' : '']];
}
/** When a run was, or whom it still waits for. */
export const since = run => (!run.part ? `Searched ${ago(run.at)}. ` : run.part.length ? `Still asking ${run.part.length > 3 ? `${run.part.length} sources` : listed(run.part.map(bare))}. ` : '');
/** Which sources did not answer, and why. */
export function silent(run) {
  const why = l => (ERRORS[l.errors[0]] || l.errors[0]).toLowerCase(), say = (l, what) => (l.length === 1 ? `${bare(l[0])} ${what}: ${why(l[0])}.` : l.length > 1 && `${listed(l.map(x => `${bare(x)} (${why(x)})`))} ${what}.`), bad = run.lanes.filter(l => l.errors.length);
  return [say(bad.filter(l => !l.found), 'did not answer'), say(bad.filter(l => l.found), 'did not answer everything')].filter(Boolean).join(' ');
}
/** "Nov 18, 2026", for the day of a result. When only the month or the year is known, "Nov 2026" or "2026". */
export const day = d => { const [, m, n] = String(d).split('-'), t = Date.parse(n ? `${d}T12:00:00Z` : d); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { ...(n && { day: 'numeric' }), ...(m && { month: 'short' }), year: 'numeric', timeZone: 'UTC' }) : ''; };
const WHAT = { github: 'updated ', archive: 'added ', gdelt: 'seen ' };
/** The date of a result, and what it is the date of where that is not when it came out. It is the date of `source`, the one that has the page. The lists of papers write January 1 when they only know the year. */
export const when = ({ date, source, sources, began }) => (!date ? '' : date.endsWith('-01-01') && sources.some(s => /^(?:openalex|crossref)$/.test(s)) ? date.slice(0, 4) : `${began && (source || sources[0]) === 'github' ? 'started ' : WHAT[source || sources[0]] || ''}${day(date)}`);
