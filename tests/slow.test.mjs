import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import { getJson, pace } from '../assets/lib/dom.js';

/** A server that sends a text in pieces: every `gap` ms one, and after `stop` pieces nothing more. */
async function serving({ text, pieces, gap, stop = Infinity, status = 200, wait = 0 }, fn) {
  let closed = 0; const srv = http.createServer((q, r) => { r.on('close', () => closed++); setTimeout(() => { r.writeHead(status, { 'content-type': 'application/json' }); r.flushHeaders(); const b = Buffer.from(text), n = Math.ceil(b.length / pieces); let i = 0; const t = setInterval(() => { if (r.destroyed) return clearInterval(t); if (i >= stop) return; if (i * n >= b.length) { clearInterval(t); return r.end(); } r.write(b.subarray(i * n, ++i * n)); }, gap); }, wait); }).listen(0, '127.0.0.1');
  await new Promise(ok => srv.once('listening', ok)); try { return await fn(`http://127.0.0.1:${srv.address().port}/`, () => closed); } finally { srv.closeAllConnections(); srv.close(); }
}
const data = { words: Array.from({ length: 300 }, (_, i) => 'φωτοσύνθεση 🌿 ' + i) }, text = JSON.stringify(data);

test('slow connection: a file that takes far longer than the limit arrives whole, as long as something keeps coming', () => serving({ text, pieces: 24, gap: 40 }, async url => {
  const t0 = performance.now(); assert.deepEqual(await getJson(url, { timeout: 400 }), data, 'also when a letter is cut in two'); assert.ok(performance.now() - t0 > 800, 'it took more than twice the limit');
}));
test('slow connection: silence ends it, before the answer and in the middle of it', async () => {
  await serving({ text, pieces: 10, gap: 20, stop: 4 }, async (url, closed) => { const t0 = performance.now(); await assert.rejects(getJson(url, { timeout: 200 }), { name: 'AbortError' }); const ms = performance.now() - t0; assert.ok(ms > 190 && ms < 1500, `${ms} ms`); await new Promise(r => setTimeout(r, 50)); assert.equal(closed(), 1, 'the connection is given up'); });
  await serving({ text, pieces: 1, gap: 1, wait: 2000 }, async url => { await assert.rejects(getJson(url, { timeout: 150 }), { name: 'AbortError' }); });
});
test('slow connection: an error page and broken data are errors', async () => {
  await serving({ text, pieces: 1, gap: 1, status: 404 }, url => assert.rejects(getJson(url), /HTTP 404/)); await serving({ text: text.slice(0, -5), pieces: 3, gap: 1 }, url => assert.rejects(getJson(url), SyntaxError));
});
test('slow connection: where answers take seconds to begin, every wait gets longer, up to four times', async () => {
  assert.deepEqual([[], [9000], [200, 300, 250], [200, 1400, 9000], [3000, 3000, 3100], [17000, 20000, 9000]].map(l => pace.factor(l)), [1, 1, 1, 1, 2, 4]);
  // One slow source among quick ones changes nothing, and what comes from the cache is not counted.
  pace.took = []; for (const ms of [3, 5, 8, 2]) pace.note(ms); assert.deepEqual(pace.took, []); for (const ms of [200, 210, 9000, 190, 220]) pace.note(ms); assert.equal(pace.factor(), 1);
  pace.took = [6000, 7000, 8000]; await serving({ text, pieces: 1, gap: 1, wait: 400 }, async url => { assert.deepEqual(await getJson(url, { timeout: 200 }), data, 'an answer after twice the limit'); });
  pace.took = [100, 100, 100]; await serving({ text, pieces: 1, gap: 1, wait: 400 }, url => assert.rejects(getJson(url, { timeout: 200 }), { name: 'AbortError' }));
  // A wait that ran out counts as an answer that took as long.
  assert.ok(pace.took.at(-1) >= 200); pace.took = [];
});
