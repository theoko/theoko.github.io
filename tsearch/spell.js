// What a word was meant to be: a name with a slip in it, Greek in Latin letters ("filosofia"), and a word typed on the other keyboard ("αππλε", "auhna"). No DOM.
import { isGreek } from './greek.js';

// ---------- slips ----------
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'σερτυθιοπ', 'ασδφγηξκλ', 'ζχψωβνμ'], BESIDE = new Set(ROWS.flatMap(r => [...r].slice(1).flatMap((c, i) => [r[i] + c, c + r[i]])));
const ALIKE = new Set(['ck', 'cs', 'sz', 'gj', 'iy', 'ae', 'ei', 'ao', 'ou', 'kq', 'vw', 'uv', 'td', 'pb'].flatMap(p => [p, p[1] + p[0]]));
/** How a word sounds when it is written in another way: "πληθορισμός" and "πληθωρισμός", "filosophy" and "philosophy". */
export const sound = w => (isGreek(w) ? w.replace(/αι/g, 'ε').replace(/ει|οι|υι/g, 'ι').replace(/ου/g, 'u').replace(/([αε])υ/g, '$1v').replace(/[ηυ]/g, 'ι').replace(/ω/g, 'ο') : w.replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/ght/g, 't')).replace(/([^aeiouyαειο])\1+/g, '$1');
const swap = (a, b) => (ALIKE.has(a + b) ? 0.8 : BESIDE.has(a + b) ? 0.95 : 1.15);
/** The price of all slips between two words: a letter left out, one too many, two in the wrong order, or another one. Above `max` it is Infinity. */
export function slips(a, b, max = 3) {
  if (Math.abs(a.length - b.length) > max + 1) return Infinity; let pp = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i], x = a[i - 1]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      const y = b[j - 1]; c[j] = Math.min(p[j - 1] + (x === y ? 0 : swap(x, y)), p[j] + (x === a[i - 2] ? 0.6 : 1), c[j - 1] + (y === b[j - 2] ? 0.6 : 0.9)); if (i > 1 && j > 1 && x === b[j - 2] && a[i - 2] === y && x !== y) c[j] = Math.min(c[j], pp[j - 2] + 0.9); low = Math.min(low, c[j]);
    }
    if (low > max) return Infinity; pp = p; p = c;
  }
  const n = p[b.length] + (a[0] === b[0] ? 0 : 0.6); return n > max ? Infinity : n;
}
/** The same, or less when both sound alike. */
export function price(a, b, max = 3) { const x = sound(a), y = sound(b); const n = x === y ? 0.5 : Math.min(slips(a, b, max), x === a && y === b ? Infinity : 0.35 + slips(x, y, max)); return n > max ? Infinity : n; }
/** The letters of a word as bits. Two words with few letters in common need not be compared one letter after the other. */
const bits = w => { let m = 0; for (let i = 0; i < w.length; i++) { const c = w.charCodeAt(i); m |= 1 << ((c > 900 ? c - 945 : c - 97) & 31); } return m; };
const count = x => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
const MASK = new Map(), mask = w => { let m = MASK.get(w); if (m === undefined) MASK.set(w, m = bits(w)); return m; };
/** Can the two be the same word with a slip or two in it? */
export const close = (a, b) => Math.abs(a.length - b.length) < 3 && count(mask(a) ^ mask(b)) <= (Math.min(a.length, b.length) < 7 ? 5 : 6);
/** How much may be wrong in a word of this length. */
export const room = n => (n < 4 ? 0 : n < 5 ? 1 : n < 7 ? 1.3 : n < 9 ? 2 : 2.4);

// ---------- Greek in Latin letters ----------
const GREEK = [['ου', 'u'], ['αυ', 'av'], ['ευ', 'ev'], ['αι', 'e'], ['ει', 'i'], ['οι', 'i'], ['υι', 'i'], ['μπ', 'b'], ['ντ', 'd'], ['γκ', 'g'], ['γγ', 'g'], ['γχ', 'gx']], ONE = Object.fromEntries([...'αβγδεζηθικλμνξοπρστυφχψω'].map((c, i) => [c, ['a', 'v', 'g', 'd', 'e', 'z', 'i', '0', 'i', 'k', 'l', 'm', 'n', 'ks', 'o', 'p', 'r', 's', 't', 'i', 'f', 'x', 'ps', 'o'][i]]));
/** A Greek word by its sounds, in the letters that latin() gives. */
export const spoken = w => { let s = w; for (const [a, b] of GREEK) s = s.replaceAll(a, b); return [...s].map(c => ONE[c] || c).join('').replace(/(.)\1+/g, '$1'); };
const LATIN = [['th', ['0']], ['ch', ['x']], ['ph', ['f']], ['ps', ['ps']], ['ks', ['ks']], ['dh', ['d']], ['gh', ['g']], ['kh', ['x']], ['ou', ['u']], ['oy', ['u']], ['ai', ['e', 'ai']], ['ei', ['i', 'ei']], ['oi', ['i', 'oi']], ['ay', ['av', 'ai']], ['ey', ['ev', 'ei']], ['au', ['av']], ['af', ['av', 'af']], ['eu', ['ev']], ['ef', ['ev', 'ef']], ['mp', ['b']], ['nt', ['d']], ['nd', ['d']], ['gk', ['g']], ['gg', ['g']], ['ng', ['g']], ['b', ['v', 'b']], ['h', ['i', 'x']], ['x', ['x', 'ks']], ['u', ['i', 'u']], ['c', ['k']], ['q', ['k']], ['y', ['i']], ['w', ['o']], ['j', ['z']], ['8', ['0']], ['3', ['ks']], ['4', ['ps']]];
/** The sounds that a word in Latin letters can stand for. "h" is η or χ, "x" is χ or ξ. */
export function latin(w) {
  let out = ['']; for (let i = 0; i < w.length;) { const f = LATIN.find(([a]) => w.startsWith(a, i)), to = f ? f[1] : [w[i]]; out = out.flatMap(s => to.map(t => s + t)).slice(0, 48); i += f ? f[0].length : 1; } return [...new Set(out.map(s => s.replace(/(.)\1+/g, '$1')))];
}

// ---------- the other keyboard ----------
const KEYS = Object.fromEntries([...'ertyuiopasdfghjklzxcvbnmw'].map((c, i) => [c, 'ερτυθιοπασδφγηξκλζχψωβνμς'[i]])), BACK = { ...Object.fromEntries(Object.entries(KEYS).map(([a, b]) => [b, a])), σ: 's', ς: 'w' };
/** The query as the other keyboard would have written it, or null when it holds letters of both or none. The accent key of the Greek keyboard is ";" on the English one. */
export function otherKeys(q) {
  const s = q.normalize('NFC').toLowerCase().trim(); if (/^[a-z;:'\s\d]+$/.test(s) && /[a-z]/.test(s)) return [...s.replace(/[;:']/g, '')].map(c => KEYS[c] || c).join(''); const p = [...s.normalize('NFD').replace(/\p{M}/gu, '')].join(''); return /^[α-ως\s\d;]+$/.test(p) && /[α-ω]/.test(p) ? [...p].map(c => (c === ';' ? 'q' : BACK[c] || c)).join('') : null;
}

/** Names of pages by their words, with the weight of the page. `add` them all, then ask. */
export class Speller {
  constructor() { this.by = new Map(); this.single = new Map(); }
  /** key: the words of a name, folded and with a space between them. s: as a person writes it. weight: 0 to 1. title: its words are spelled right. The other names of a page have slips of their own. */
  add(key, s, weight, title = true) {
    const w = key.split(' '); if (w.length > 6 || key.length < 4) return; const n = w.length; let l = this.by.get(n); if (!l) this.by.set(n, l = []); l.push({ s, w, weight, el: isGreek(w[0]) }); if (title) for (const v of w) if (v.length > 3 && !(this.single.get(v) >= weight)) this.single.set(v, weight);
  }
  /** The name that somebody wrote in Latin letters, or null. */
  greek(w) {
    if (w.join('').length < 4 || !w.every(x => /^[a-z\d]+$/.test(x))) return null; if (!this.said) { this.said = new Map(); for (const l of this.by.values()) for (const x of l) if (x.el && x.w.every(isGreek)) { const k = x.w.map(spoken).join(' '); if (!(this.said.get(k)?.weight >= x.weight)) this.said.set(k, x); } }
    let l = ['']; for (const x of w) l = l.flatMap(s => latin(x).map(t => (s ? s + ' ' : '') + t)).slice(0, 400); let best = null; for (const k of l) { const x = this.said.get(k); if (x && !(best?.weight >= x.weight)) best = x; } if (best) return best.s;
    // Or a word that only longer names have: "ypologistis" of "ηλεκτρονικός υπολογιστής".
    if (!this.parts) { this.parts = new Map(); for (const [v, n] of this.single) if (isGreek(v) && v.length > 5) { const k = spoken(v); if (!(this.parts.get(k)?.n >= n)) this.parts.set(k, { v, n }); } } const each = w.map(x => { let top = null; if (x.length > 5) for (const k of latin(x)) { const p = this.parts.get(k); if (p && !(top?.n >= p.n)) top = p; } return top?.v; }); return each.every(Boolean) ? each.join(' ') : null;
  }
  /** The whole name with the fewest slips, or null. `strange[i]` says how much may be wrong in the word: nothing when it is known. In a longer name the words that are right say a lot, so the other one may be further off. */
  whole(w, strange) {
    let best = null; const el = isGreek(w[0]), joined = w.join('');
    for (const x of this.by.get(w.length) || []) {
      if (x.el !== el) continue; let sum = 0, bad = 0;
      for (let i = 0; i < w.length && sum < 9; i++) { const a = w[i], b = x.w[i]; if (a === b) continue; const more = w.length > 1 ? 0.8 : 0, max = Math.min(el ? 1.3 : 9, room(a.length) + more, room(b.length) + more, strange[i]); if (!strange[i] || a.length < 4 || b.length < 4 || !close(a, b)) { sum = 9; break; } const c = price(a, b, max); sum += c; bad++; }
      if (!bad || sum >= 9 || sum > 3) continue; const score = 3 * sum - 2.2 * Math.sqrt(x.weight); if (!best || score < best.score) best = { ...x, score, sum };
    }
    // "blackhole" and "solarsystem" lack only the space.
    if (w.length < 3 && !(best?.sum <= 1)) for (const n of [w.length + 1, w.length + 2]) for (const x of this.by.get(n) || []) if (x.w.join('') === joined) return x.s; return best?.s || null;
  }
  /** The word of a name closest to one word, with its score: { w, score }. */
  word(a, max = room(a.length)) { const el = isGreek(a); let best = null; for (const [b, weight] of this.single) { if (!close(a, b) || isGreek(b) !== el) continue; const c = price(a, b, Math.min(max, room(b.length))); if (c === Infinity) continue; const score = 3 * c - 2.2 * Math.sqrt(weight); if (!best || score < best.score) best = { w: b, score, price: c }; } return best; }
}
