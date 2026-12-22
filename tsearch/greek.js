// Greek words change their ending with their place in the sentence: "νεφρός", "νεφρού", "νεφρό" and "νεφρά" are one kidney, and a title holds only the first of them. No DOM here.
export const isGreek = w => /^[α-ω]+$/.test(w);
const ENDING = Object.fromEntries(['ι?', ''].map(i => [i, new RegExp(`^(.{3,}?)${i}(εωσ|εων|εισ|ουσ|οσ|ου|ον|ων|οι|εσ|ασ|ησ|υσ|α|η|ο|ι|υ|ε)$`)]));
/** What stays of a folded word in every case and number. At least three letters stay. */
export const root = (w, soft = 'ι?') => (isGreek(w) ? w.replace(/ματ(οσ|ων|α)$/, 'μα').replace(ENDING[soft], '$1') : w);
const shared = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };

/** Names by their roots: add(words, value), then get(the words in any case). Two may share a root ("Ήλιος" and "Ήλιο", "πνεύμονας" and "πνευμονία"), so the one that is spelled closer comes first, then the one that `weight` puts higher. */
export class Cases {
  constructor(weight = () => 0) { this.at = new Map(); this.weight = weight; }
  add(w, v) { if (!w.some(isGreek)) return; const k = w.map(x => root(x)).join(' '); if (!this.at.has(k)) this.at.set(k, []); this.at.get(k).push([w, v]); }
  /** { value, near: letters in common }, or undefined. */
  best(w) {
    if (!w.some(isGreek)) return undefined; const l = this.at.get(w.map(x => root(x)).join(' ')) || []; let top; for (const [x, value] of l) { const near = w.reduce((s, a, j) => s + shared(a, x[j]) + (root(a, '') === root(x[j], '') ? 0.5 : 0), 0); if (!top || near > top.near || (near === top.near && this.weight(value) > this.weight(top.value))) top = { value, near }; } return top;
  }
  get(w) { return this.best(w)?.value; }
}
