// The last run of each subject stays on this device, so Argus opens with results and not with an empty page.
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
/** A run that no source answered says nothing about the subject, so it must not replace one that found something. */
export const deaf = last => last.lanes.length > 0 && last.lanes.every(l => !l.found && l.errors.length > 0);
export const stale = (at, now = Date.now(), age = HALF_DAY) => { const t = Date.parse(at); return !Number.isFinite(t) || now - t > age; };
/** "just now", "20 minutes ago", "3 hours ago", "yesterday", "5 days ago", and a date after a month. */
export function ago(at, now = Date.now()) {
  const t = Date.parse(at), min = Math.floor((now - t) / 60e3); if (!Number.isFinite(t)) return ''; if (min < 2) return 'just now'; if (min < 60) return `${min} minutes ago`;
  const h = Math.floor(min / 60); if (h < 24) return h === 1 ? 'an hour ago' : `${h} hours ago`; const d = Math.floor(h / 24); return d === 1 ? 'yesterday' : d <= 30 ? `${d} days ago` : `on ${String(at).slice(0, 10)}`;
}
