// "capital of italy", "tallest building", "first roman emperor": questions that a page answers by saying so. Rome says "is the capital and
// largest city of Italy", while Milan only has the same words, about Lombardy. This looks for the words of the question in one clause, in their order.
import { stem, tokens, words } from './text.js';
/** Words that ask for the same thing. A search for one also finds the other. */
const SAME = [['highest', 'tallest'], ['largest', 'biggest'], ['oldest', 'earliest']], KIN = new Map(SAME.flatMap(l => l.map(w => [w, l.filter(x => x !== w)])));
/** Close enough inside such a clause, though not in a search for the word alone. */
export const NEAR = new Map([['mountain', 'peak'], ['building', 'structure'], ['man', 'person'], ['human', 'person'], ['country', 'state', 'nation']].map(l => [stem(l[0]), l.slice(1).map(stem)]));
export const alike = w => KIN.get(w) || [];
const VERB = /\b(?:is|was|are|were|became|become|been|as)\b/, ORDER = /^(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|(?:thir|four|fif|six|seven|eigh|nine)teenth|twentieth|\d+(?:st|nd|rd|th))$/, MOST = /^(?!(?:(?:un|p)?interest|(?:re)?(?:con|in)?quest|request|bequest|(?:rain)?forest|(?:re)?invest|harvest|priest|digest|ingest|suggest|budapest|bucharest|contest|protest|p[ey]n?test|latest|(?:mid|north|south)west|arrest|e(?:a)?rnest|modest|everest|unrest|(?:dis)?honest|(?:foot|arm)rest|wildebeest|behest|manifest|almagest)$)(?:[a-z]{3,}est|best|worst|(?:most|least) [a-z]+)$/, WORLD = new Set(['world', 'earth', 'history', 'time', 'universe', 'solar', 'all', 'its', 'the']);
/** Greek superlatives, which no English title has: "το ψηλότερο βουνό" asks for the highest mountain. */
const GREEK = [['ψηλοτερ', 'highest'], ['υψηλοτερ', 'highest'], ['μεγαλυτερ', 'largest'], ['μικροτερ', 'smallest'], ['μακρυτερ', 'longest'], ['αρχαιοτερ', 'oldest'], ['παλαιοτερ', 'oldest'], ['γρηγοροτερ', 'fastest'], ['ταχυτερ', 'fastest'], ['πρωτ', 'first'], ['τελευται', 'last']];
export const superlative = w => GREEK.find(([g]) => w.startsWith(g) && w.length - g.length < 3)?.[1] || w;

/** “Most populous” is one word here, as “largest” is. “Most of the city” stays as it is. */
const joined = l => l.reduce((out, w) => (/^(?:most|least)$/.test(out.at(-1) || '') && tokens(w).length ? [...out.slice(0, -1), `${out.at(-1)} ${w}`] : [...out, w]), []);
/** “The second largest” and “the 50 largest” are not the largest one. */
const COUNT = /^(?:\d+|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|thirty|forty|fifty|hundred)$/, ranked = w => ORDER.test(w || '') || COUNT.test(w || '');
const root = w => (ORDER.test(w) || w === 'last' ? w : w.replace(/[^ ]+$/, stem));

/** “Which country has the most people” asks for the most populous country, and somebody who dies is no die to throw. */
export const plainer = query => query.replace(/\b(when|after|before|if|as|once|until|why do|how do|where do|do) (you|we|i|they|he|she|people|humans|animals|dogs|cats) dies?\b/i, '$1 $2 death').replace(/^\W*(?:which|what) (\w+) has (?:the |a )?(?:(?:most|largest number of) (?:people|inhabitants|residents)|(?:largest|biggest|highest|greatest) population)\b/i, 'most populous $1');
/** In a question for the largest one, the Greek for “in the world” adds nothing, and it is not about the Arab world. */
export const worldly = w => /^κοσμο[υσ]?$/.test(w);

/** The words of a question as such a clause would have them, or null when it is not a question of this kind. */
export function clause(query, greek = false) {
  // “Which animal is the fastest” is the same question as “the fastest animal”.
  let l = joined(words(query)); const top = l.findIndex(w => MOST.test(w)); if (top > 0 && (greek || /^(?:in|of|on)?$/.test(l[top + 1] || '')) && l.slice(0, top).some(w => tokens(w).length)) l = [l[top], ...l.slice(0, top).filter(w => tokens(w).length), ...l.slice(top + 1)];
  const of = l.findIndex((w, i) => i > 0 && i < l.length - 1 && /^(?:of|in|on)$/.test(w)), most = l.findIndex(w => MOST.test(w) || w === 'first' || w === 'last'); if (of < 0 && most < 0 && !greek) return null;
  const seq = l.flatMap(w => (ORDER.test(w) || w === 'last' || w.includes(' ') ? [root(w)] : tokens(w))); return seq.length > 1 && seq.length < 7 ? { seq, most: most >= 0, nth: seq.filter(w => ORDER.test(w) || w === 'last'), ...(l[of] === 'of' && { of: seq.length - l.slice(of + 1).flatMap(w => tokens(w)).length }) } : null;
}
const fits = (w, s) => w === s || NEAR.get(w)?.includes(s) || alike(w).includes(s);
const MADE = /\b(?:man|human)-made\b/gi;
/** “Mercury is the first planet from the Sun and the smallest in the Solar System”: what it is the smallest of stands before it or in the title. Returns the place of the last superlative, or 0. */
function bare(raw, st, i, seq, title) {
  let j = i; while (raw[j + 1] === 'and' && MOST.test(raw[j + 2] || '')) j += 2;
  return MOST.test(seq[0]) && /^(?:in|of|on|by)$/.test(raw[j + 1] || 'of') && [...st.slice(0, i), ...tokens(title)].some(s => fits(seq[1], s)) ? j : 0;
}
/** Does a question ask for the largest, the oldest or the most visited of something? */
export const asksMost = ask => !!ask?.most && ask.seq.length > 1 && MOST.test(ask.seq[0]);
/** Does a sentence speak of the largest one that such a question is about? 1 when it does, -1 when it only has the “eighth-largest”, 0 when it has neither. “The fastest-growing plants” are not the fastest animals. */
export function rank(sentence, ask, title = '') {
  const raw = joined(words(sentence.replace(MADE, 'artificial'))), st = raw.map(root), at = st.flatMap((s, i) => (fits(ask.seq[0], s) ? [i] : [])); return at.some(i => !ranked(st[i - 1]) && (st.slice(i + 1, i + 5).some(s => fits(ask.seq[1], s)) || bare(raw, st, i, ask.seq, title))) ? 1 : at.length && at.every(i => ranked(st[i - 1])) ? -1 : 0;
}
/** How well one sentence says it: 1 when it does, less when it says it of something near, 0 when it does not. */
export function says(sentence, { seq, most, nth = [], of = 0 }, title = '') {
  sentence = sentence.replace(MADE, 'artificial');
  if (!VERB.test(sentence)) return 0; const doubt = /\b(?:once|formerly|assumed|believed|thought|considered)\b/i.test(sentence) ? 0.4 : 1; let best = 0;
  let held = false; for (const piece of sentence.split(/(?<=;)|[,:()–—]|\s-\s/)) {
    // “It is the seventh-largest country by area; the most populous country since 2023”: after a semicolon the verb of before still holds.
    const part = piece.replace(/;$/, ''), goes = held; held = piece.endsWith(';') && (goes || VERB.test(part));
    const raw = joined(words(part)), st = raw.map(root);
    for (let i = 0; i < st.length; i++) {
      // "The second largest city" is not the largest one.
      if (!fits(seq[0], st[i]) || (!ORDER.test(seq[0]) && ranked(st[i - 1]))) continue;
      const owner = MOST.test(seq[0]) && raw[i - 1] === 's' ? raw[i - 2] || '' : '', whose = !!owner && seq.length > 2 && fits(seq.at(-1), stem(owner)), need = whose ? seq.length - 1 : seq.length; // "Africa's largest country"
      const alone = bare(raw, st, i, seq, title);
      let at = alone || i, k = alone ? 2 : 1, loose = false, inside = false; for (let j = at + 1; k < need && j < st.length && j - i < seq.length + 6; j++) if (fits(seq[k], st[j])) {
        // "The largest and most populous island" is an island, "the largest city of the island" is a city.
        if (k === 1 && (MOST.test(seq[0]) || ORDER.test(seq[0])) && j - i > 2 && raw[i + 1] !== 'and') break;
        if (k === 1 && MOST.test(seq[0]) && raw.slice(i + 1, j).some(w => !MOST.test(w) && tokens(w).length)) inside = true; // "the most populous Nordic country"
        if (of && k === of && raw.slice(0, j).filter(w => w !== 'the').at(-1) !== 'of') loose = true; if (MOST.test(seq[0]) && k > 1 && k === seq.length - 1 && tokens(raw.slice(at + 1, j).join(' ')).length) inside = true; at = j; k++; // "a capital of fashion in Italy", "the largest city of Western Greece"
      }
      if (k < need) continue; let v = (loose ? 0.6 : inside ? 0.5 : 1) * doubt, before = raw.slice(0, i), rest = raw.slice(at + 1);
      if (!before.some(w => VERB.test(w)) && !(goes && before.every(w => !tokens(w).length))) v *= 0.35; // "a sister of Augustus, the first Roman emperor"
      if (/^(?:in|of|on|by|to|with|for|from|after|near|among|amongst)$/.test((owner ? before.slice(0, -2) : before).filter(w => w !== 'the').at(-1) || '')) v *= 0.3; // "one of the largest islands", "among the world's largest cities"
      if (!most && before.length && tokens(before.at(-1)).length) v *= 0.6; // "the financial capital of India"
      if (owner && !whose && !WORLD.has(owner)) v *= 0.4; // "Scandinavia's most visited museum"
      if (most) { const small = rest.find(w => !tokens(w).length), next = /^(?:in|of|on|by|outside|within)$/.test(small || '') && rest.slice(rest.indexOf(small) + 1).find(w => w !== 'the'); if ((next && !WORLD.has(next)) || (nth.length && /^(?:to|who|that|whose)$/.test(small || ''))) v *= 0.3; else if (rest[0] && rest[0] !== 'since' && tokens(rest[0]).length) v *= 0.6; } // "the longest river in Eurasia", "the highest mountain range", "the first emperor to be born outside Italy"
      best = Math.max(best, v);
    }
  }
  return best;
}
