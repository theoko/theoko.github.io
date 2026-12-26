import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js'; import * as D from '../getmycoat/pair.js'; import { fitted, gone, kept, loose, readPhoto } from '../getmycoat/photos.js';

const take = (st, o, at) => { const r = C.checkIn(st, o, at); assert.ok(r.ok, r.error); return D.stamp(st, r.state, at); }, start = night => ({ ...C.fresh(), night: { started: night } }), shot = (st, id, on, at) => D.stamp(st, C.mark(st, id, on).state, at);

test('photo: a picture is made to fit and never blown up', () => {
  assert.deepEqual(fitted(4000, 3000, 640), [640, 480]); assert.deepEqual(fitted(3000, 4000, 640), [480, 640]); assert.deepEqual(fitted(300, 200, 640), [300, 200]); assert.deepEqual(fitted(9000, 3, 640), [640, 1]);
});
test('photo: it goes when its coat leaves the list, not before', () => {
  let st = take(take(start(1000), { hanger: 1 }, 2000), { hanger: 2 }, 2100); const [a, b] = st.items.map(i => i.id); st = shot(shot(st, a, true, 2200), b, true, 2300);
  const back = D.stamp(st, C.giveBack(st, a, 3000).state, 3000); assert.deepEqual(gone(st, back), [], 'a guest may still come back tonight'); const closed = C.closeNight(back, 9000); assert.deepEqual(gone(back, closed), [a]); assert.ok(closed.items[0].shot, 'the coat that stayed keeps its photo');
  assert.deepEqual(gone(back, C.fresh()).sort(), [a, b].sort()); assert.deepEqual(gone(take(start(1), { hanger: 5 }, 2), C.fresh()), [], 'a coat without a photo has none to erase');
});
test('photo: the other device learns that there is one, never the picture itself', () => {
  let a = take(start(1000), { hanger: 1, phone: '2025550143' }, 2000), b = D.merge(start(1000), D.coats(a).items); const id = a.items[0].id; assert.equal(b.items[0].shot, false);
  const next = shot(a, id, true, 3000), said = D.news(a, next); assert.deepEqual(Object.keys(said[0].items[0]).sort(), ['far', 'hanger', 'id', 'in', 'note', 'out', 'paid', 'pieces', 'price', 'shot', 'status', 'u', 'at'].sort()); b = D.hear(b, said[0]); assert.equal(b.items[0].shot, true);
  a = D.hear(next, D.coats(D.stamp(b, C.giveBack(b, id, 4000).state, 4000))); assert.deepEqual([a.items[0].status, a.items[0].shot], ['collected', true], 'it stays known when the other device gives the coat back');
  assert.equal(D.hear(a, D.coats(shot(b, id, false, 5000))).items[0].shot, false, 'and is forgotten when somebody removes it');
  const { shot: _, ...older } = D.outward({ ...a.items[0], u: 6000 }); assert.equal(D.merge(a, [older]).items[0].shot, true, 'a device with an older version says nothing about photos');
});
test('photo: what the other device sends must be a picture', async () => {
  const b = readPhoto('data:image/jpeg;base64,' + Buffer.from('abc').toString('base64')); assert.equal(b.type, 'image/jpeg'); assert.equal(await b.text(), 'abc');
  for (const s of [null, 7, {}, '', 'data:text/html;base64,YWJj', 'data:image/svg+xml;base64,YWJj', 'data:image/jpeg;base64,<script>', 'https://x.example/a.jpg', 'data:image/jpeg;base64,' + 'A'.repeat(600000)]) assert.equal(readPhoto(s), null);
});
test('photo: a practice night keeps its photos apart', async () => { const p = loose(); await p.put('a', 1); await p.put('b', 2); await p.drop(['a']); assert.deepEqual(await p.ids(), ['b']); assert.equal(await p.get('a'), undefined); assert.equal(await loose().get('b'), undefined); });
test('photo: it is kept as plain bytes, because a private window of Safari refuses a picture, and an older photo still opens', async () => {
  const shelf = new Map(), ask = v => { const r = { result: v }; queueMicrotask(() => r.onsuccess?.()); return r; }, store = { get: k => ask(shelf.get(k)), put: (v, k) => { if (v instanceof Blob) throw new Error('Error preparing Blob/File data to be stored in object store'); shelf.set(k, v); return ask(k); }, delete: k => ask(shelf.delete(k)), getAllKeys: () => ask([...shelf.keys()]) };
  globalThis.indexedDB = { open: () => ask({ transaction: () => { const tx = { objectStore: () => store }; setTimeout(() => tx.oncomplete?.()); return tx; } }) };
  try {
    await kept.put('a', new Blob(['abc'], { type: 'image/jpeg' })); const b = await kept.get('a'); assert.ok(b instanceof Blob); assert.equal(b.type, 'image/jpeg'); assert.equal(await b.text(), 'abc');
    shelf.set('old', new Blob(['before'], { type: 'image/jpeg' })); assert.equal(await (await kept.get('old')).text(), 'before'); assert.equal(await kept.get('none'), undefined);
    assert.deepEqual(await kept.ids(), ['a', 'old']); await kept.drop(['a']); assert.deepEqual(await kept.ids(), ['old']);
  } finally { delete globalThis.indexedDB; }
});
