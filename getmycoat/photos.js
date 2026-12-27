// A photo of the coat, so nobody has to argue about which one it is. It stays on the device that took it, apart from the list: never in a link, a code or a backup.
const NAME = 'getmycoat-photos', STORE = 'photos', SIDE = 640;

/** The size of a picture whose longer side fits into `side`. A small one is not blown up. */
export function fitted(w, h, side = SIDE) { const k = Math.min(1, side / Math.max(w, h)); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]; }
/** Coats, and things of the lost and found, that left the list, so nothing needs their photo any more. */
export function gone(old, next) { const all = s => [...s.items, ...(Array.isArray(s.finds) ? s.finds : [])], left = new Set(all(next).map(i => i.id)); return all(old).filter(i => i.shot && !left.has(i.id)).map(i => i.id); }
/** What the other device sent when it was asked for a photo: a picture of a sensible size, or null. */
export function readPhoto(s) { const m = typeof s === 'string' && s.length < 600000 && /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(s); if (!m) return null; try { return new Blob([Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' }); } catch { return null; } }
export const writePhoto = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });

/** Draws the picture again in a smaller size. That also drops what the camera wrote into the file, such as the place. */
export async function shrink(file) {
  const pic = await createImageBitmap(file), [w, h] = fitted(pic.width, pic.height), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(pic, 0, 0, w, h); pic.close();
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('no picture'))), 'image/jpeg', 0.75));
}

const done = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let db; const open = () => (db ||= new Promise((ok, no) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }).catch(e => { db = null; throw e; }));
const on = async (mode, f) => { const tx = (await open()).transaction(STORE, mode), r = f(tx.objectStore(STORE)), end = new Promise((ok, no) => { tx.oncomplete = ok; tx.onabort = tx.onerror = () => no(tx.error); }), v = r && (await done(r)); await end; return v; };
/** The photos of the venue's own coats. They are kept as plain bytes, because a private window of Safari refuses to keep a picture. An older photo was kept as a picture and still opens. */
export const kept = { get: async id => { const v = await on('readonly', s => s.get(id)); return v instanceof ArrayBuffer ? new Blob([v], { type: 'image/jpeg' }) : v; }, put: async (id, blob) => { const v = await blob.arrayBuffer(); return on('readwrite', s => s.put(v, id)); }, drop: ids => (ids.length ? on('readwrite', s => { for (const id of ids) s.delete(id); }) : Promise.resolve()), ids: async () => (await on('readonly', s => s.getAllKeys())) || [] };
/** The photos of a practice night, which end with the page. */
export function loose() { const m = new Map(); return { get: async id => m.get(id), put: async (id, b) => { m.set(id, b); }, drop: async ids => { for (const id of ids) m.delete(id); }, ids: async () => [...m.keys()] }; }
