// Judges a built index: how much a search reads, whether reading only the beginnings of the lists changes the result, and whether the right page still comes first.
import fs from 'node:fs'; import { Far, terms } from './far.js'; import { words } from '../../tsearch/text.js'; import { Both } from './both.js'; import { Engine } from '../../tsearch/engine.js'; import { CASES, fits } from '../../tsearch/cases.js';
export const fromDisk = dir => async (f, a, b) => { const fd = fs.openSync(`${dir}/${f}`), x = Buffer.alloc(b - a); fs.readSync(fd, x, 0, b - a, a); fs.closeSync(fd); return new Uint8Array(x.buffer, x.byteOffset, x.length); };
const mid = (l, p = 0.5) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))];
export async function judge(dir, queries) {
  const head = JSON.parse(fs.readFileSync(`${dir}/head.json`)), get = fromDisk(dir), rows = []; 
  for (const q of queries) { const F = new Far(head, get), t = performance.now(), r = await F.search(q), ms = performance.now() - t, W = new Far(head, get), w = await W.rank(q, { whole: true }), top = new Set(w.hits.map(h => h.page)); rows.push({ q, bytes: F.files.bytes, requests: F.files.requests, rounds: F.rounds, ms, same: w.hits.length ? r.hits.filter(h => top.has(h.page)).length / w.hits.length : 1, first: r.hits[0]?.page === w.hits[0]?.page, allBytes: W.files.bytes, top: r.hits.map(h => h.t) }); }
  const sum = { queries: rows.length, kB: Math.round(mid(rows.map(r => r.bytes)) / 1e3), kB95: Math.round(mid(rows.map(r => r.bytes), 0.95) / 1e3), requests: mid(rows.map(r => r.requests)), rounds: mid(rows.map(r => r.rounds)), ms: +mid(rows.map(r => r.ms)).toFixed(1), sameTop10: +(rows.reduce((s, r) => s + r.same, 0) / rows.length).toFixed(3), sameFirst: +(rows.filter(r => r.first).length / rows.length).toFixed(3), wholeListsKB: Math.round(mid(rows.map(r => r.allBytes)) / 1e3), wholeListsKB95: Math.round(mid(rows.map(r => r.allBytes), 0.95) / 1e3) };
  return { sum, rows };
}
/** Queries of two to four words, each taken from the text of a page that is drawn by luck, half of them from the best known tenth. Words that stand in a twentieth of all pages come along as they do in real questions. */
export async function made(dir, n, seed = 5) {
  const head = JSON.parse(fs.readFileSync(`${dir}/head.json`)), F = new Far(head, fromDisk(dir)), rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, out = [];
  while (out.length < n) { const i = Math.floor(rnd() * head.pages * (out.length % 2 ? 1 : 0.1)), [d] = await F.pages([i]), w = [...new Set(words(d.b).filter(x => x.length > 2 && terms(x).length))]; if (w.length < 6) continue; const k = 2 + Math.floor(rnd() * 3), from = Math.floor(rnd() * Math.min(20, w.length - k)); out.push({ q: w.slice(from, from + k).join(' '), t: d.t }); } return out;
}
/** The searches of the site's own self-test, answered from the core and the far index together. */
export async function cases(dir, o) {
  const site = f => JSON.parse(fs.readFileSync(new URL(`../../data/tsearch/${f}.json`, import.meta.url), 'utf8')), core = new Engine(site('docs').docs, site('index'), site('words')), head = JSON.parse(fs.readFileSync(`${dir}/head.json`)), missed = [], bytes = []; let right = 0;
  for (const c of CASES) { const far = new Far(head, fromDisk(dir)), r = await new Both(core, far, o).search(c.q); bytes.push(far.files.bytes); const place = 1 + r.hits.findIndex(h => fits(c.want, h.t)); if (place === 1) right++; else missed.push(`${c.q} → ${r.hits.slice(0, 2).map(h => h.t).join(' | ')} (wanted ${c.want}, place ${place || 'none'})`); }
  return { right, of: CASES.length, kB: Math.round(mid(bytes) / 1e3), kB95: Math.round(mid(bytes, 0.95) / 1e3), missed };
}
if (import.meta.url === `file://${process.argv[1]}`) { const dir = process.argv[2]; console.log(JSON.stringify((await judge(dir, CASES.map(c => c.q))).sum)); const c = await cases(dir); console.log(JSON.stringify({ ...c, missed: c.missed.length })); if (process.argv[3]) console.log(c.missed.join('\n')); }
