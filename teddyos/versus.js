// "Compare draft.txt and draft-old.txt", "phone numbers in my notes": what is different between two files or folders, and what in them looks like an address, a number or a link. It runs in the frame that has no network, next to engine.js. No DOM.
const lines = s => { const l = String(s).replace(/\r\n?/g, '\n').split('\n'); while (l.length && !l.at(-1).trim()) l.pop(); return l.map(x => x.trimEnd()); };
/** A PDF or a Word file breaks its lines anew after every change, so those are compared sentence by sentence. */
const sentences = s => String(s).replace(/\s+/g, ' ').trim().match(/[^.!?;·]+(?:[.!?;·]+|$)["”»)]*\s*/g)?.map(x => x.trim()).filter(Boolean) || [];

/** Lines that stand once in each text, as many as follow each other in the same order in both: [[at, to]]. */
function anchors(x, y, i, m, n) {
  const once = (l, to) => { const s = new Map(); for (let k = i; k < to; k++) s.set(l[k], s.has(l[k]) ? -1 : k); return s; }, A = once(x, m), B = once(y, n), tops = [], back = new Map(); for (const [s, p] of A) { const q = p >= 0 && s ? B.get(s) : undefined; if (!(q >= 0)) continue; let lo = 0, hi = tops.length; while (lo < hi) { const h = lo + hi >> 1; if (tops[h][1] < q) lo = h + 1; else hi = h; } const v = [p, q]; back.set(v, tops[lo - 1]); tops[lo] = v; }
  const out = []; for (let v = tops.at(-1); v; v = back.get(v)) out.push(v); return out.reverse();
}
/** What is different between two texts: { same, close, off, on, rough, parts }. parts: [{ a, b, lines: [[sign, text]] }] in their order, with one line around each; a and b are the lines at which it begins. sign: '-' only in the first, '+' only in the second, ' ' in both. close: only spaces are different. rough: the texts are so long and so different that only lines which the other one has nowhere are listed. `most` is how many lines are given back. */
export function diff(one, two, { prose = false, most = 400, work = 6e6 } = {}) {
  const a = (prose ? sentences : lines)(one), b = (prose ? sentences : lines)(two), key = s => s.replace(/\s+/g, ' ').trim(), x = a.map(key), y = b.map(key), all = []; let i = 0, m = a.length, n = b.length; const same = m === n && a.every((s, k) => s === b[k]); if (same) return { same, close: false, off: 0, on: 0, rough: false, parts: [] };
  while (i < m && i < n && x[i] === y[i]) i++; while (m > i && n > i && x[m - 1] === y[n - 1]) { m--; n--; } if (m === i && n === i) return { same: false, close: true, off: 0, on: 0, rough: false, parts: [] }; let rough = false;
  // Between two lines that both have: the longest row of lines that both have, from the end to the beginning.
  const fine = (r0, r1, c0, c1) => {
    const p = r1 - r0, q = c1 - c0, w = q + 1; if (p * q > work) { rough = true; const inA = new Set(x), inB = new Set(y); for (let k = r0; k < r1; k++) if (x[k] && !inB.has(x[k])) all.push(['-', a[k], k, c0]); for (let k = c0; k < c1; k++) if (y[k] && !inA.has(y[k])) all.push(['+', b[k], r1, k]); return; }
    const t = new Uint32Array((p + 1) * w); for (let r = p - 1; r >= 0; r--) for (let c = q - 1; c >= 0; c--) t[r * w + c] = x[r0 + r] === y[c0 + c] ? t[(r + 1) * w + c + 1] + 1 : Math.max(t[(r + 1) * w + c], t[r * w + c + 1]);
    let r = 0, c = 0; while (r < p || c < q) if (r < p && c < q && x[r0 + r] === y[c0 + c]) { all.push([' ', a[r0 + r], r0 + r, c0 + c]); r++; c++; } else if (r < p && (c === q || t[(r + 1) * w + c] >= t[r * w + c + 1])) { all.push(['-', a[r0 + r], r0 + r, c0 + c]); r++; } else { all.push(['+', b[c0 + c], r0 + r, c0 + c]); c++; }
  };
  if (i) all.push([' ', a[i - 1], i - 1, i - 1]); let r = i, c = i;
  // Long texts are cut first at lines that stand once in each of them.
  if ((m - i) * (n - i) > work) for (const [p, q] of anchors(x, y, i, m, n)) { fine(r, p, c, q); all.push([' ', a[p], p, q]); r = p + 1; c = q + 1; } fine(r, m, c, n); if (m < a.length) all.push([' ', a[m], m, n]);
  const off = all.filter(l => l[0] === '-').length, on = all.filter(l => l[0] === '+').length, parts = []; let now = null, given = 0;
  for (let k = 0; k < all.length && given < most; k++) { const [sign, s, at, to] = all[k]; if (sign === ' ' && all[k - 1]?.[0] !== '-' && all[k - 1]?.[0] !== '+' && all[k + 1]?.[0] !== '-' && all[k + 1]?.[0] !== '+') { now = null; continue; } if (!now || (sign === ' ' && all[k - 1]?.[0] === ' ')) parts.push(now = { a: at + 1, b: to + 1, lines: [] }); now.lines.push([sign, s]); given++; }
  // An empty line that both have says nothing at the edge of a part.
  const bare = l => l && l[0] === ' ' && !l[1].trim(); for (const z of parts) { while (bare(z.lines[0])) { z.lines.shift(); z.a++; z.b++; } while (bare(z.lines.at(-1))) z.lines.pop(); }
  return { same: false, close: false, off, on, rough, parts: parts.filter(z => z.lines.some(l => l[0] !== ' ')), ...(given >= most && { more: true }) };
}

/** How much is written in a text: { words, lines, letters }. */
export const extent = text => ({ words: (text.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu) || []).length, lines: text ? text.split('\n').length - (text.endsWith('\n') ? 1 : 0) : 0, letters: [...text].length });
/** Whether two files are the same to the last byte. */
export async function twin(f, g) { if (f.size !== g.size) return false; for (let at = 0; at < f.size; at += 1 << 20) { const [a, b] = await Promise.all([f, g].map(async x => new Uint8Array(await x.slice(at, at + (1 << 20)).arrayBuffer()))); if (a.length !== b.length || a.some((x, i) => x !== b[i])) return false; } return true; }
/** Two folders: { left, right, changed, same } with paths as they are inside them. */
export async function folders(one, two, told = () => {}, go = () => true) {
  const m = new Map(two.map(f => [f.at, f])), left = [], changed = [], both = []; for (const f of one) { const g = m.get(f.at); if (!g) left.push(f.at); else { m.delete(f.at); if (f.file.size !== g.file.size) changed.push(f.at); else both.push([f, g]); } } let same = 0;
  for (let i = 0; i < both.length; i++) { if (!go()) return null; const [f, g] = both[i]; if (await twin(f.file, g.file).catch(() => false)) same++; else changed.push(f.at); if (i % 20 === 0) told(i + 1, both.length); } return { left, right: [...m.keys()], changed: changed.sort(), same };
}

/** How long the numbers of bank accounts are in each country. */
const LONG = new Map('NO15 BE16 DK18 FI18 NL18 MK19 SI19 AT20 BA20 EE20 LT20 LU20 CH21 HR21 LI21 LV21 BG22 DE22 GB22 GE22 IE22 ME22 RS22 AE23 IL23 CZ24 ES24 MD24 RO24 SA24 SE24 SK24 PT25 IS26 TR26 FR27 GR27 IT27 MC27 SM27 AL28 CY28 HU28 PL28 UA29 MT31'.split(' ').map(c => [c.slice(0, 2), +c.slice(2)]));
/** Whether the number of a bank account is written rightly: as long as its country has them, and the rest by 97 is one. */
export const account = s => { const v = s.replace(/\s/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v) || v.length !== LONG.get(v.slice(0, 2))) return false; let r = 0; for (const c of v.slice(4) + v.slice(0, 4)) r = +(String(r) + (c >= 'A' ? c.charCodeAt(0) - 55 : c)) % 97; return r === 1; };
/** A telephone number in one of the ways in which people write them, or ''. A date, a price and the number of an order are none. */
export function phone(s) {
  const t = s.trim().replace(/[ .\-/(]+$/, ''), d = t.replace(/\D/g, ''); if (/\d{4}[-./ ]\d{1,2}[-./ ]\d{1,2}(?!\d)|(?:^|\D)\d{1,2}[-./]\d{1,2}[-./]\d{4}(?!\d)/.test(t) && !t.startsWith('+')) return ''; if (/^(?:\+|00[1-9])/.test(t)) return d.length >= (t.startsWith('+') ? 8 : 10) && d.length <= 15 ? t : '';
  if (/^(?:2[1-8]\d{8}|69\d{8}|80[01]\d{7})$/.test(d) && !/\d[./]\d/.test(t)) return t; return /^(?:1[ .-])?(?:\([2-9]\d\d\) ?|[2-9]\d\d[ .-])\d{3}[ .-]\d{4}$/.test(t) ? t : '';
}
const HUNT = {
  emails: [/[\p{L}\p{N}._%+-]{1,64}@[\p{L}\p{N}-]{1,63}(?:\.[\p{L}\p{N}-]{1,63})*\.\p{L}{2,24}/gu, s => (/\.(?:png|jpe?g|gif|webp|svg|js|css|py|local)$/i.test(s) ? '' : s.replace(/^[._%+-]+/, '')), s => s.toLowerCase()],
  phones: [/(?:\+|00)?\(?\d(?:[\d ()\-/]|\.(?! )){6,60}\d/g, phone, s => s.replace(/\D/g, '').replace(/^00/, '').replace(/^30(?=(?:2|69)\d{8,9}$)/, '')],
  links: [/(?:https?:\/\/|www\.)[^\s<>"'`{}|\\^]+/gi, s => { let v = s.replace(/[.,;:!?*]+$/, ''); while (/[)\]]$/.test(v) && !/[([]/.test(v)) v = v.slice(0, -1).replace(/[.,;:!?*]+$/, ''); return v.length > 9 ? v : ''; }, s => s.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')],
  accounts: [/[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?/gi, s => { for (let v = s; v.length > 14; v = v.slice(0, -1).trimEnd()) if (account(v)) return v; return ''; }, s => s.replace(/\s/g, '').toUpperCase()],
};
/** The numbers in a row of digits and signs, in which two may stand side by side. */
function phones(run, before, after) { const l = run.split(/ +/), out = []; if (before) l.shift(); if (after) l.pop(); for (let i = 0; i < l.length; i++) for (let j = l.length; j > i; j--) { const v = phone(l.slice(i, j).join(' ')); if (v) { out.push(v); i = j - 1; break; } } return out; }
/** What in a text looks like one of these: [[value, line, key]]. Two ways to write one address have one key. */
export function hunt(what, text) { const [re, right, key] = HUNT[what], out = []; String(text).split('\n').forEach((l, i) => { if (l.length > 20000) l = l.slice(0, 20000); for (const m of l.matchAll(re)) { const before = l[m.index - 1] || ' ', after = l[m.index + m[0].length] || ' '; if (what === 'phones') { for (const v of phones(m[0], /[\p{L}\p{N}_.,\-/=#]/u.test(before), /[\p{L}\p{N}_%€$£]/u.test(after))) out.push([v, i + 1, key(v)]); continue; } if (/[\p{L}\p{N}_]/u.test(before) && what !== 'emails') continue; const v = right(m[0]); if (v) out.push([v, i + 1, key(v)]); } }); return out; }
