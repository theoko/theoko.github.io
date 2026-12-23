// The pages by the words of their titles. A few titles are the same once accents and capitals are gone: Αθήνα the city and Αθηνά the goddess, ACID and an acid, Time and the magazine Time. No DOM.
import { tokens, words } from './text.js';

/** A title as it is written, without its signs: "Αθηνά" stays "Αθηνά". */
export const written = s => (String(s).normalize('NFC').match(/[\p{L}\p{N}\p{M}]+(?:[+#]+)?/gu) || []).join(' ');
/** The words of a title that are searched, as they are written. They stand in the same places as its tokens. */
export const spoken = s => written(s).split(' ').filter(w => tokens(w).length);
const before = (a, b) => { for (let n = 0; n < a.order.length; n++) if (a.order[n] !== b.order[n]) return a.order[n] - b.order[n]; return a.i - b.i; };
export class Titles extends Map {
  constructor() { super(); this.all = new Map(); this.twins = new Map(); }
  /** `order` puts pages with one name in line: the lowest is meant when nothing in the spelling tells them apart. */
  put(title, i, order) {
    const k = words(title).join(' '); if (!k) return; const x = { i, s: title, order }, had = this.all.get(k); if (!had) { this.all.set(k, x); this.set(k, i); return; } if (had.i === i && !this.twins.has(k)) return;
    const l = this.twins.get(k) || [had]; l.push(x); this.twins.set(k, l.sort(before)); this.set(k, l[0].i);
  }
  /** Lets go of what was only needed to put them in line. */
  done() { this.all = null; return this; }
  /** The page of a title that somebody typed: the one written just so, then the one with the same accents, then the first in line. */
  as(typed) {
    const k = words(typed).join(' '), l = this.twins.get(k); if (!l) return this.get(k); const s = written(typed), low = s.toLowerCase(); return (l.find(x => written(x.s) === s) || l.find(x => written(x.s).toLowerCase() === low) || l[0]).i;
  }
}
