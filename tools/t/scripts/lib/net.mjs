// Polite HTTP for the collectors: identifies itself, spaces out requests per host, retries what is worth retrying, never throws.
const wait = ms => new Promise(r => setTimeout(r, ms));
export class Net {
  constructor({ ua = 'static-site-data-refresh/1.0', perSec = {}, defaultPerSec = 1, retries = 2, timeout = 30000 } = {}) {
    Object.assign(this, { ua, perSec, defaultPerSec, retries, timeout }); this.next = new Map(); this.stats = {};
  }
  async slot(host) {
    const gap = 1000 / (this.perSec[host] || this.defaultPerSec), at = Math.max(Date.now(), this.next.get(host) || 0);
    this.next.set(host, at + gap); if (at > Date.now()) await wait(at - Date.now());
  }
  /** Always resolves to { ok, status, error, body }. An answer over maxBytes counts as a failure, too_big. body is text, or a Buffer with { binary: true }. */
  async get(url, { binary = false, headers = {}, retries = this.retries, maxBytes = 40e6, method = 'GET', body, manual = false } = {}) {
    const host = new URL(url).host, s = this.stats[host] ||= { ok: 0, failed: 0, errors: {}, retried: {} }; let out;
    for (let i = 0; i <= retries; i++) {
      await this.slot(host);
      try {
        const r = await fetch(url, { method, body, headers: { 'user-agent': this.ua, 'accept-encoding': 'gzip, deflate', ...headers }, signal: AbortSignal.timeout(this.timeout), redirect: manual ? 'manual' : 'follow' });
        // With { manual: true } the caller checks every hop itself before it is fetched.
        if (manual && r.status >= 300 && r.status < 400 && r.headers.get('location')) { await r.body?.cancel(); return { ok: false, status: r.status, error: null, location: r.headers.get('location'), body: '' }; }
        const buf = Buffer.from(await r.arrayBuffer());
        const big = buf.length > maxBytes; out = { ok: r.ok && !big, status: r.status, error: r.ok ? (big ? 'too_big' : null) : `http_${r.status}`, url: r.url, type: r.headers.get('content-type') || '', body: big ? '' : binary ? buf : buf.toString('utf8') };
        if (r.ok || ![408, 425, 429, 500, 502, 503, 504].includes(r.status)) break;
        s.retried[out.error] = (s.retried[out.error] || 0) + 1; await wait(Math.min(60000, (+r.headers.get('retry-after') || 2 ** i * 2) * 1000));
      } catch (e) { out = { ok: false, status: 0, error: e.name === 'TimeoutError' ? 'timeout' : 'network', body: '' }; s.retried[out.error] = (s.retried[out.error] || 0) + 1; await wait(2 ** i * 1000); }
    }
    out.ok ? s.ok++ : (s.failed++, s.errors[out.error] = (s.errors[out.error] || 0) + 1);
    return out;
  }
}
/** Run fn over items with a fixed number in flight, stopping early once `until` (ms epoch) passes. */
export async function pool(items, n, fn, until = Infinity) {
  const out = []; let i = 0, cut = false;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { if (Date.now() > until) { cut = true; return; } const k = i++; out[k] = await fn(items[k], k); } }));
  return { results: out, complete: !cut && out.length === items.length };
}
