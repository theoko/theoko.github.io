// The search that reads only what it needs. The index is a handful of large files on any host that answers Range requests; a search reads a few pieces of them.
// Page numbers follow standing: page 0 is the best known, so the beginning of every list holds the pages that matter most. No DOM here.
import { In, UTF, before } from './bytes.js';
import { tokens as plain, words } from '../../tsearch/text.js'; import { root } from '../../tsearch/greek.js';
/** Words as they are searched: a Greek one by what stays of it in every case and number. */
export const terms = s => plain(s).map(w => root(w)); const tokens = terms;

export const TOP = 15, LIST = 24 << 10, CHUNKS = 8, DEEP = 384 << 10, WHOLE = 640 << 10;
/** Reads bytes [from, to) of a file that is stored in parts of the same size, and counts what it cost. */
export class Files {
  constructor(get, part) { this.get = get; this.part = part; this.bytes = 0; this.requests = 0; this.kept = new Map(); }
  async read(name, from, to) {
    if (to <= from) return new Uint8Array(0); const key = `${name}:${from}:${to}`, had = this.kept.get(key); if (had) return had;
    const p = (async () => { const got = []; for (let a = from; a < to;) { const n = Math.floor(a / this.part), end = Math.min(to, (n + 1) * this.part); got.push(this.get(`${name}.${n}`, a - n * this.part, end - n * this.part)); this.requests++; this.bytes += end - a; a = end; } const l = await Promise.all(got); if (l.length === 1) return l[0]; const b = new Uint8Array(to - from); let at = 0; for (const x of l) { b.set(x, at); at += x.length; } return b; })();
    this.kept.set(key, p); if (this.kept.size > 400) this.kept.delete(this.kept.keys().next().value); return p;
  }
}
/** `get(file, from, to)` for a page: one HTTP Range request. Without "no-store" Chromium lets requests for the same address wait for one another, and a search takes several times as long. */
export const overHttp = base => async (file, from, to) => {
  const r = await fetch(base + file, { headers: { Range: `bytes=${from}-${to - 1}` }, cache: 'no-store' }); if (r.status !== 206) throw new Error(`${file}: the host answered ${r.status} and not with a part`); return new Uint8Array(await r.arrayBuffer());
};
export class Far {
  /** head: the parsed head.json. */
  constructor(head, get, { whole = WHOLE } = {}) { this.h = head; this.whole = whole; this.files = new Files(get, head.part); this.rounds = 0; }
  /** What stands in the dictionary under each key: { df, from, bytes, … } for a word, a page number for a title. */
  async find(keys) {
    const want = keys.map(k => ({ k: UTF.encode(k), v: null })); let at = want.map(() => ({ from: this.h.top[0], to: this.h.top[1] }));
    for (let level = this.h.levels; level >= 0; level--) {
      if (!at.some(Boolean)) break; this.rounds++;
      const got = await Promise.all(at.map(a => a && this.files.read('dict', a.from, a.to)));
      if (level) at = got.map((b, i) => (b ? this.step(b, want[i].k) : null)); else got.forEach((b, i) => { if (b) want[i].v = this.entry(b, want[i].k); });
    }
    return want.map(w => w.v);
  }
  /** The last block that does not begin after the key. */
  step(b, k) { const r = new In(b); let hit = null, from = r.num(); while (r.more) { const first = r.raw(r.num()), n = r.num(); if (before(first, k) > 0) break; hit = { from, to: from + n }; from += n; } return hit; }
  entry(b, k) {
    const r = new In(b); let post = r.num(), last = new Uint8Array(0);
    while (r.more) {
      const same = r.num(), rest = r.raw(r.num()), key = new Uint8Array(same + rest.length); key.set(last.subarray(0, same)); key.set(rest, same); last = key; const c = before(key, k), word = key[0] === 119;
      if (word) { const df = r.num(), bytes = r.num(), long = df > this.h.fancy, best = long ? r.num() : bytes, skip = long ? r.num() : 0, least = long ? r.num() : 0; if (!c) return { df, from: post, bytes, best, skip, least }; post += bytes; } else { const page = r.num(); if (!c) return { page }; }
      if (c > 0) return null;
    } return null;
  }
  idf(df) { return Math.log(1 + (this.h.pages - df + 0.5) / (df + 0.5)); }
  prior(i) { return 1 - Math.log(1 + i) / Math.log(1 + this.h.pages); }
  /** The best pages for a query: [{ page, score }], from the beginnings of the lists. `whole` reads every list to its end, to compare with. */
  async rank(query, { limit = 10, whole = false } = {}) {
    const q = [...new Set(tokens(query))], name = words(query).join(' '), bare = words(query).filter(w => tokens(w).length).join(' '), titles = [...new Set([name, bare])].filter(Boolean), found = await this.find([...q.map(w => 'w' + w), ...titles.map(t => '=' + t)]);
    const exact = found.slice(q.length).find(Boolean)?.page ?? null, l = q.map((w, n) => ({ w, n, ...found[n] })).filter(t => t.df), sum = q.reduce((s, w, n) => s + this.idf(found[n]?.df || 0.5), 0) || 1; if (l.length) this.rounds++; whole ||= l.reduce((s, t) => s + t.bytes, 0) <= this.whole;
    await Promise.all(l.map(async t => { t.idf = this.idf(t.df) / sum; const end = whole ? t.bytes : Math.min(t.bytes, t.best + t.skip + LIST); t.b = await this.files.read('post', t.from, t.from + end); this.open(t, end); }));
    const at = new Map(), bit = n => 1 << Math.min(n, 30), count = (t, from) => { for (let j = from; j < t.pages.length; j++) { const i = t.pages[j]; let c = at.get(i); if (!c) at.set(i, c = { i, s: 0, has: 0 }); c.s += t.idf * t.weights[j] / TOP; c.has |= bit(t.n); } }; for (const t of l) count(t, 0);
    // Few pages with all the words: there may be more behind the beginnings that were read. All lists are read on, down to the same standing, as far as DEEP allows.
    const ends = l.filter(t => t.horizon < Infinity), every = l.reduce((x, t) => x | bit(t.n), 0); this.deep = false; if (l.length > 1 && ends.length) { let both = 0; for (const c of at.values()) if (c.has === every) both++; if (both < 10) { this.deep = true; this.rounds++; let a = Math.min(...ends.map(t => t.horizon)), b = this.h.pages; const cost = i => ends.reduce((x, t) => x + t.reach(i)[1], 0); if (cost(b) > DEEP) while (b - a > 256) { const m = Math.floor((a + b) / 2); if (cost(m) > DEEP) b = m; else a = m; } else a = b; await Promise.all(ends.map(async t => { const [k, n] = t.reach(a), was = t.pages.length; if (n) { t.more(await this.files.read('post', t.from + t.seen, t.from + t.seen + n), k); count(t, was); } })); } }
    if (exact != null && !at.has(exact)) at.set(exact, { i: exact, s: 0, has: 0 });
    const cnt = x => { let c = 0; for (; x; x &= x - 1) c++; return c; }, score = (s, n, i) => s * (0.55 + 0.45 * n / q.length) + 0.14 * this.prior(i) + (i === exact ? 1 : 0);
    // What a page may still gain from the part of a list that was not read: no more than the least of the list's best pages.
    const open = l.filter(t => t.horizon < Infinity), all = [...at.values()]; for (const c of all) { c.low = score(c.s, cnt(c.has), c.i); c.miss = open.filter(t => !(c.has & bit(t.n)) && c.i > t.horizon); c.high = c.miss.length ? score(c.s + c.miss.reduce((s, t) => s + t.idf * t.least / TOP, 0), cnt(c.has) + c.miss.length, c.i) : c.low; }
    if (open.length) {
      const bar = all.map(c => c.low).sort((a, b) => b - a)[limit - 1] ?? 0, ask = all.filter(c => c.miss.length && c.high > bar).sort((a, b) => b.high - a.high), jobs = new Map(); this.unsure = ask.length;
      for (const c of ask) for (const t of c.miss) { const n = t.chunk(c.i); if (n < 0) continue; const k = t.n + ':' + n; if (!jobs.has(k)) { if (jobs.size >= CHUNKS) continue; jobs.set(k, { t, n, c: [] }); } jobs.get(k).c.push(c); }
      if (jobs.size) { this.rounds++; await Promise.all([...jobs.values()].map(async ({ t, n, c }) => { const [from, to, first] = t.where(n), m = new Map(), b = await this.files.read('post', t.from + from, t.from + to); run(b, 0, b.length, first, (i, w) => m.set(i, w)); for (const x of c) if (m.has(x.i)) { x.s += t.idf * m.get(x.i) / TOP; x.has |= bit(t.n); } })); for (const c of all) c.low = score(c.s, cnt(c.has), c.i); }
    }
    return { q, exact, found: l.map(t => ({ w: t.w, df: t.df })), seen: all.length, hits: all.sort((a, b) => b.low - a.low || a.i - b.i).slice(0, limit).map(c => ({ page: c.i, score: c.low })) };
  }
  /** Opens a list: first its best pages, then all others from the best known page on, in pieces with a table of where each begins. */
  open(t, end) {
    t.pages = []; t.weights = []; const add = (i, w) => { t.pages.push(i); t.weights.push(w); }; run(t.b, 0, Math.min(t.best, end), -1, add); t.horizon = Infinity; if (!t.skip) return;
    const r = new In(t.b, t.best), n = r.num(), first = [], from = [t.best + t.skip]; let p = -1; for (let i = 0; i < n; i++) { first.push(p); p += r.num(); from.push(from[i] + r.num()); }
    // first[n]: the page before the piece. The last piece that is there in full says how far the list is known.
    let k = 0; while (k < n && from[k + 1] <= end) { run(t.b, from[k], from[k + 1], first[k], add); k++; } const known = () => { t.seen = from[k]; t.horizon = k < n ? first[k] : Infinity; }; known();
    // reach(i): which piece ends the list for pages up to i, and how many bytes lie between here and there.
    t.reach = i => { let a = k, b = n; while (a < b) { const m = (a + b) >> 1; if (first[m] < i) a = m + 1; else b = m; } return [a, from[a] - from[k]]; }; t.more = (b, to) => { const base = from[k]; for (; k < to; k++) run(b, from[k] - base, from[k + 1] - base, first[k], add); known(); };
    t.chunk = i => { let a = k, b = n - 1; if (i > p) return -1; while (a < b) { const m = (a + b + 1) >> 1; if (first[m] < i) a = m; else b = m - 1; } return a; }; t.where = i => [from[i], from[i + 1], first[i]];
  }
  /** The records of pages from a file of packed blocks: "docs" has title, Greek title, text and Greek text, "near" has the neighbours on the map. */
  async records(name, list, open) {
    const { per, blocks: all } = this.h[name], blocks = [...new Set(list.map(i => Math.floor(i / per)))], W = 6, PAGE = 256; this.rounds += 2;
    const spots = await Promise.all(blocks.map(async b => { const k = Math.floor(b / PAGE), at = await this.files.read(name + '-at', k * PAGE * W, Math.min(all + 1, (k + 1) * PAGE + 1) * W), o = i => { let v = 0; for (let c = W - 1; c >= 0; c--) v = v * 256 + at[(i - k * PAGE) * W + c]; return v; }; return [o(b), o(b + 1)]; }));
    const out = new Map(), got = await Promise.all(blocks.map(async (b, n) => [b, await inflate(await this.files.read(name, ...spots[n]))])); for (const [b, raw] of got) { const r = new In(raw); for (let i = b * per; r.more; i++) out.set(i, { page: i, ...open(r) }); } return list.map(i => out.get(i));
  }
  pages(list) { return this.records('docs', list, r => ({ t: r.text(), e: r.text(), b: r.text(), g: r.text() })); }
  /** The pages that a page is tied to, with their titles, so that the map can go on from any of them. */
  near(list) { return this.records('near', list, r => { const l = []; for (let n = r.num(); n; n--) l.push([r.num(), r.text()]); return { near: l }; }); }
  async search(query, o) { const r = await this.rank(query, o), d = await this.pages(r.hits.map(h => h.page)); return { ...r, hits: r.hits.map((h, n) => ({ ...h, ...d[n] })) }; }
}
/** Steps from page to page with the weight in the last four bits. */
function run(b, from, to, page, put) { const r = new In(b, from); while (r.at < to) { const v = r.num(); page += Math.floor(v / 16); put(page, v % 16); } }
async function inflate(b) { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
