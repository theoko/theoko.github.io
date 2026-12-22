// The word index as the crawler hands it to the page, so that a phone does not have to read nine thousand pages before its first search. No DOM here.
// Every stem in order of the alphabet, each as the number of letters it shares with the one before (at most 9) and the rest. For every stem the pages that use it: how many, then the steps from page to page, and the weight where it is more than 1.
import { RULES } from './text.js';

/** Says which pages and which rules an index was made from. The page builds its own when they are not the ones it has. */
const mark = docs => { let n = 0, h = 7; for (const d of docs) { n += d.b.length + d.e.length; for (let i = 0; i < d.t.length; i++) h = (Math.imul(h, 31) + d.t.charCodeAt(i)) >>> 0; } return [RULES, docs.length, n, h.toString(36)].join(':'); };
/** Whether a file is the word index of these pages, which need only { t, b, e }. */
export const belongs = (box, docs) => !!box?.stems && box.mark === mark(docs);
/** The index of an engine as { mark, stems, pages }, two texts. */
export function pack(engine) {
  const out = [], put = v => { for (; v > 127; v >>= 7) out.push(v & 127 | 128); out.push(v); }, all = [...engine.stemIds.keys()].sort(); let stems = '', before = '';
  for (const s of all) {
    let k = 0; while (k < 9 && k < s.length && s[k] === before[k]) k++; stems += (stems && ' ') + k + s.slice(k); before = s;
    const p = engine.list(engine.stemIds.get(s)); put(p.length / 2); let last = -1; for (let j = 0; j < p.length; j += 2) { const w = p[j + 1]; put((p[j] - last - 1) * 2 + (w > 1 ? 1 : 0)); if (w > 1) put(w - 2); last = p[j]; }
  }
  let raw = ''; for (let i = 0; i < out.length; i += 8192) raw += String.fromCharCode(...out.slice(i, i + 8192)); return { mark: mark(engine.docs), stems, pages: btoa(raw) };
}
/** Opens it again: { ids: Map of stem → number, count, dl: the weight of all words of a page, open(number) → [page, weight, …] }, or null when it belongs to other pages. */
export function unpack(box, docs) {
  if (!belongs(box, docs)) return null; const ids = new Map(); let before = ''; for (const x of box.stems.split(' ')) ids.set(before = before.slice(0, x.charCodeAt(0) - 48) + x.slice(1), ids.size);
  const raw = atob(box.pages), b = new Uint8Array(raw.length); for (let i = 0; i < b.length; i++) b[i] = raw.charCodeAt(i); let at = 0; const next = () => { let v = 0, by = 0, c; do { c = b[at++]; v |= (c & 127) << by; by += 7; } while (c > 127); return v; };
  const from = new Uint32Array(ids.size), count = new Uint32Array(ids.size), dl = Array(docs.length).fill(0); for (let s = 0; s < from.length; s++) { count[s] = next(); from[s] = at; let page = -1; for (let n = count[s]; n; n--) { const v = next(); page += (v >> 1) + 1; dl[page] += v & 1 ? next() + 2 : 1; } }
  return { ids, count, dl, open(s) { at = from[s]; const l = []; let page = -1; for (let n = count[s]; n; n--) { const v = next(); l.push(page += (v >> 1) + 1, v & 1 ? next() + 2 : 1); } return l; } };
}
