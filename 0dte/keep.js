// Finished sessions stay on this device, so years of candles are downloaded once. Without IndexedDB every visit downloads them again.
const open = () => new Promise((ok, no) => { const r = indexedDB.open('0dte', 1); r.onupgradeneeded = () => r.result.createObjectStore('days'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, fn) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction('days', mode), q = fn(t.objectStore('days')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
/** The saved Map of `id`, or an empty one. */
export async function recall(id) { try { const x = await run('readonly', s => s.get(id)), m = new Map(x?.days || []); if (x?.source) m.source = x.source; return m; } catch { return new Map(); } }
export async function remember(id, map) { try { await run('readwrite', s => s.put({ source: map.source, days: map }, id)); return true; } catch { return false; } }
export async function forget() { try { await run('readwrite', s => s.clear()); return true; } catch { return false; } }
