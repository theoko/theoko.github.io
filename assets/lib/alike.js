// Searches that do not fail over an accent or an alphabet, and names as they sound. A guest types "Giorgos" on a phone, the ticket keeps it, and the desk looks for "Γιώργος". No DOM here.

/** Small letters without accents. */
export const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ');
const GREEK = { α: 'a', β: 'f', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', τ: 't', υ: 'i', φ: 'f', χ: 'x', ψ: 'ps', ω: 'o' };
/** Two letters that are one sound come before single ones, in both alphabets. "x" stands for ξ and for χ, because people write both that way. */
const PAIRS = [[/ου/g, 'u'], [/αι/g, 'e'], [/ει|οι|υι/g, 'i'], [/αυ/g, 'af'], [/ευ/g, 'ef'], [/μπ/g, 'b'], [/ντ/g, 'd'], [/γκ|γγ/g, 'g']];
const LATIN = [[/th/g, 'θ'], [/ou/g, 'u'], [/ai/g, 'e'], [/ei|oi/g, 'i'], [/au(?=[^aeiou]|$)/g, 'af'], [/eu/g, 'ef'], [/ph/g, 'f'], [/ks|kh|ch|h/g, 'x'], [/mp/g, 'b'], [/nt/g, 'd'], [/ng|gk/g, 'g'], [/yi?(?=[aeou])/g, 'gi'], [/y/g, 'i'], [/v/g, 'f'], [/w/g, 'o'], [/[cq]/g, 'k'], [/θ/g, 'th']];
/** The sound of a name: Γιώργος, Giorgos and Yiorgos are one, and so are Χρήστος, Christos, Hristos and Xristos. */
export function sound(name) {
  const s = plain(name).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), say = w => (/[α-ω]/.test(w) ? PAIRS.reduce((x, [a, b]) => x.replace(a, b), w).replace(/[α-ω]/g, c => GREEK[c] || c) : LATIN.reduce((x, [a, b]) => x.replace(a, b), w));
  return s.split(' ').map(w => say(w).replace(/([a-z])\1+/g, '$1')).join(' ');
}
/** Does a text have every typed word, in any order and without minding accents? */
export const has = (text, typed) => { const a = plain(text); return plain(typed).split(/\s+/).every(w => a.includes(w)); };
/** Does a name or a note fit what somebody types? Each typed word has to stand in it as it is, or to sound like the beginning of a word. */
export function fits(text, typed) {
  const a = plain(text), b = plain(typed).trim(); if (!b) return false; if (a.includes(b)) return true;
  const have = sound(text).split(' '), want = b.split(/[^\p{L}\p{N}]+/u).filter(Boolean); return want.join('').length > 1 && want.every(w => a.includes(w) || have.some(x => x.startsWith(sound(w))));
}
