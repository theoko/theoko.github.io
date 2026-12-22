// "capital of italy", "tallest building", "first roman emperor": questions that a page answers by saying so. Rome says "is the capital and
// largest city of Italy", while Milan only has the same words, about Lombardy. This looks for the words of the question in one clause, in their order.
import { stem, tokens, words } from './text.js';
/** Words that ask for the same thing. A search for one also finds the other. */
const SAME = [['highest', 'tallest'], ['largest', 'biggest'], ['oldest', 'earliest']], KIN = new Map(SAME.flatMap(l => l.map(w => [w, l.filter(x => x !== w)])));
/** Close enough inside such a clause, though not in a search for the word alone. */
export const NEAR = new Map([['mountain', 'peak'], ['building', 'structure'], ['man', 'person'], ['human', 'person'], ['country', 'state']].flatMap(([a, b]) => [[stem(a), stem(b)]]));
export const alike = w => KIN.get(w) || [];
const VERB = /\b(?:is|was|are|were|became|become|been|as)\b/, ORDER = /^(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|\d+(?:st|nd|rd|th))$/, MOST = /^[a-z]{3,}est$/, WORLD = new Set(['world', 'earth', 'history', 'time', 'universe', 'all', 'its', 'the']);
/** Greek superlatives, which no English title has: "το ψηλότερο βουνό" asks for the highest mountain. */
const GREEK = [['ψηλοτερ', 'highest'], ['υψηλοτερ', 'highest'], ['μεγαλυτερ', 'largest'], ['μικροτερ', 'smallest'], ['μακρυτερ', 'longest'], ['αρχαιοτερ', 'oldest'], ['παλαιοτερ', 'oldest'], ['γρηγοροτερ', 'fastest'], ['ταχυτερ', 'fastest'], ['πρωτ', 'first'], ['τελευται', 'last']];
export const superlative = w => GREEK.find(([g]) => w.startsWith(g) && w.length - g.length < 3)?.[1] || w;

/** The words of a question as such a clause would have them, or null when it is not a question of this kind. */
export function clause(query, greek = false) {
  const l = words(query), of = l.findIndex((w, i) => i > 0 && i < l.length - 1 && /^(?:of|in|on)$/.test(w)), most = l.findIndex(w => MOST.test(w) || w === 'first' || w === 'last'); if (of < 0 && most < 0 && !greek) return null;
  const seq = l.flatMap(w => (ORDER.test(w) || w === 'last' ? [w] : tokens(w))); return seq.length > 1 && seq.length < 7 ? { seq, most: most >= 0, nth: seq.filter(w => ORDER.test(w) || w === 'last'), ...(l[of] === 'of' && { of: seq.length - l.slice(of + 1).flatMap(w => tokens(w)).length }) } : null;
}
const fits = (w, s) => w === s || s === NEAR.get(w) || alike(w).includes(s);
/** How well one sentence says it: 1 when it does, less when it says it of something near, 0 when it does not. */
export function says(sentence, { seq, most, nth = [], of = 0 }) {
  if (!VERB.test(sentence)) return 0; const doubt = /\b(?:once|formerly|assumed|believed|thought|considered)\b/i.test(sentence) ? 0.4 : 1; let best = 0;
  for (const part of sentence.split(/[,;:()–—]|\s-\s/)) {
    const raw = words(part), st = raw.map(w => (ORDER.test(w) || w === 'last' ? w : stem(w)));
    for (let i = 0; i < st.length; i++) {
      // "The second largest city" is not the largest one.
      if (!fits(seq[0], st[i]) || (!ORDER.test(seq[0]) && ORDER.test(st[i - 1] || ''))) continue;
      let at = i, k = 1, loose = false; for (let j = i + 1; k < seq.length && j < st.length && j - i < seq.length + 6; j++) if (fits(seq[k], st[j])) {
        // "The largest and most populous island" is an island, "the largest city of the island" is a city.
        if (k === 1 && (MOST.test(seq[0]) || ORDER.test(seq[0])) && j - i > 2 && raw[i + 1] !== 'and') break;
        if (of && k === of && raw.slice(0, j).filter(w => w !== 'the').at(-1) !== 'of') loose = true; at = j; k++; // "a capital of fashion in Italy"
      }
      if (k < seq.length) continue; let v = loose ? 0.6 * doubt : doubt, before = raw.slice(0, i), rest = raw.slice(at + 1);
      if (!before.some(w => VERB.test(w))) v *= 0.35; // "a sister of Augustus, the first Roman emperor"
      if (/^(?:in|of|on|by|to|with|for|from|after|near)$/.test(before.filter(w => w !== 'the').at(-1) || '')) v *= 0.3; // "one of the largest islands"
      if (!most && before.length && tokens(before.at(-1)).length) v *= 0.6; // "the financial capital of India"
      if (most) { const small = rest.find(w => !tokens(w).length), next = /^(?:in|of|on|by|outside|within)$/.test(small || '') && rest.slice(rest.indexOf(small) + 1).find(w => w !== 'the'); if ((next && !WORLD.has(next)) || (nth.length && /^(?:to|who|that|whose)$/.test(small || ''))) v *= 0.3; else if (rest[0] && tokens(rest[0]).length) v *= 0.6; } // "the longest river in Eurasia", "the highest mountain range", "the first emperor to be born outside Italy"
      best = Math.max(best, v);
    }
  }
  return best;
}
