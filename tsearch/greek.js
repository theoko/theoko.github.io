// Greek words change their ending with their place in the sentence: "νεφρός", "νεφρού", "νεφρό" and "νεφρά" are one kidney, and a title holds only the first of them. No DOM here.
import { spoken } from './titles.js';
export const isGreek = w => /^[α-ω]+$/.test(w);
const ENDING = Object.fromEntries([['ι?', 3], ['', 3], ['short', 2]].map(([i, n]) => [i, new RegExp(`^(.{${n},}?)${n < 3 ? 'ι?' : i}(εωσ|εων|εισ|ουσ|οσ|ου|ον|ων|οι|εσ|ασ|ησ|υσ|α|η|ο|ι|υ|ε)$`)]));
/** What stays of a folded word in every case and number. At least three letters stay, or two with 'short'. */
export const root = (w, soft = 'ι?') => (isGreek(w) ? w.replace(/ματ(οσ|ων|α)$/, 'μα').replace(ENDING[soft], '$1') : w);
// The endings that one noun can take, by the way it declines: χελώνα, χελώνας, χελώνες, χελωνών.
const DECLINES = ['ασ α εσ ων', 'ησ η εσ ων εισ εωσ εων', 'οσ ου ο ε οι ουσ ων', 'ο ου α ων', 'ι ιου ια ιων', 'μα ματοσ ματα ματων', 'οσ ουσ η ων', 'εασ εα εισ εων'].map(x => x.split(' '));
/** Is the one word the other in another case or number? "πολύ" is not a form of "πόλη", nor "μόνο" of "μονή". */
export const sameNoun = (a, b) => a === b || DECLINES.some(l => l.some(e => { const s = b.slice(0, -e.length); return s.length > 1 && b.endsWith(e) && a.startsWith(s) && l.includes(a.slice(s.length)); }));
const shared = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };

/** Where the accent of a word stands, counted in letters, or -1. */
const accent = s => { let n = -1; for (const c of (s || '').normalize('NFD')) { if (c === '\u0301') return n; if (!/\p{M}/u.test(c)) n++; } return -1; };
/** Can the typed word be a form of the title, going by its accent? "Αθηνάς" is the goddess Αθηνά and "Αθήνας" the city. The same letters with another accent are another word (καιρό is not Κάιρο). The accent moves only towards the end (μόριο, μορίων), and "ών" belongs to nouns in -α, -η, -ας and -ης and to those that have the accent at the end already. Without an accent everything can be. */
const CANNOT = 9;
function apart(typed, title, a, b) {
  const x = accent(typed), y = accent(title); if (x < 0 || y < 0) return 0; if (a === b) return x === y ? 0 : CANNOT; const end = x === a.length - 2, last = y >= b.length - (b.endsWith('σ') ? 2 : 1);
  if (a.endsWith('ων') && !a.endsWith('εων')) return end ? (/[αη]σ?$/.test(b) || last ? 0 : CANNOT) : /[αη]$/.test(b) ? CANNOT : x < y ? CANNOT : x - y; return x < y ? CANNOT : x - y;
}
/** Names by their roots: add(words, value, the name with its accents), then get(the words in any case, the same with their accents). Two names may share a root ("Ήλιος" and "Ήλιο", "πνεύμονας" and "πνευμονία"). Then the same noun comes first, then one that the accent allows, the one that is spelled closer, the one without an addition in brackets, the one with its accent closer and at last the one that `weight` puts higher. */
export class Cases {
  constructor(weight = () => 0) { this.at = new Map(); this.weight = weight; }
  add(w, v, title = '', plain = true) {
    if (!w.some(isGreek)) return; const keys = new Set([w.map(x => root(x, 'short')).join(' ')]); if (w.some(x => x.endsWith('ματα'))) keys.add(w.map(x => root(x.replace(/ματα$/, 'ματη'), 'short')).join(' ')); // "Τομάτα" and "Καλαμάτα" are not the plural of a noun in -μα.
    for (const k of keys) { if (!this.at.has(k)) this.at.set(k, []); this.at.get(k).push([w, v, title, plain]); }
  }
  /** { value, near: letters in common, sure: every word is the same noun, fits: the accent allows it }, or undefined. */
  best(w, said = []) {
    if (!w.some(isGreek)) return undefined; const l = this.at.get(w.map(x => root(x, 'short')).join(' ')) || []; let top;
    for (const [x, value, title, plain] of l) {
      const as = l.length > 1 && title && said.length ? spoken(title) : [], near = w.reduce((s, a, j) => s + shared(a, x[j]) + (root(a, '') === root(x[j], '') ? 0.5 : 0), 0), sure = w.every((a, j) => sameNoun(a, x[j])), off = w.reduce((s, a, j) => s + apart(said[j], as[j], a, x[j]), 0), fits = off < CANNOT;
      const rank = [+sure, +fits, near, +plain, -off, this.weight(value)], n = top ? rank.findIndex((r, i) => r !== top.rank[i]) : 0; if (n >= 0 && (!top || rank[n] > top.rank[n])) top = { value, near, sure, fits, rank };
    }
    return top;
  }
  get(w, said) { const x = this.best(w, said); return x && (x.sure || x.near >= 3) ? x.value : undefined; }
}
