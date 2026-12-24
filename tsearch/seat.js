// “Capital of Australia” is not answered by the capital of Victoria, or by a city that was the capital once. Which sentence speaks of the capital of another place. No DOM.
import { stem, tokens } from './text.js';
const CAPITAL = stem('capital'), LEAVE = new Set(['capital', 'city', 'state', 'country'].map(stem));
const OF = /\bcapital(?: city)?(?: (?:and|as well as)[^.;]{0,80}?)? of (?:the )?([^,.;()"“”]+)/gi, PART = /^.*\b(?:state|province|region|territory|county|prefecture|department|municipality|canton|district) of (?:the )?/i, ONCE = /\b(?:was|were|became|been|former|once)\b[^.;]{0,40}\bcapital\b/i, OWN = /([\p{Lu}][\p{L} ]+)['’]s? (?:\p{Ll}+ )?capital\b/gu;
/** For the words of a query: a test for a sentence, the title of its page and the first sentences of that page, or null when the query does not ask for the capital of a place. Only the page of the place and pages that say whose capital they are about are left. */
export function seat(q) {
  if (!q.includes(CAPITAL)) return null; const place = q.filter(w => !LEAVE.has(w)); if (!place.length) return null; const names = t => place.some(w => t.includes(w)), kept = new Map();
  const elsewhere = s => { if (ONCE.test(s)) return true; const l = [...[...s.matchAll(OF)].map(m => m[1].split(/ (?:in|on|and|with|since) /)[0].replace(PART, '')), ...[...s.matchAll(OWN)].map(m => m[1])]; return l.length > 0 && !l.some(x => names(tokens(x))); };
  const page = (title, all) => { const t = tokens(title.replace(/\s*\([^)]*\)$/, '')); if (t.includes(CAPITAL)) return names(t); if (place.every(w => t.includes(w))) return t.length === place.length; return all.some(s => { const w = tokens(s); return w.includes(CAPITAL) && names(w) && !elsewhere(s); }); };
  return (sentence, title, all) => { if (!kept.has(title)) kept.set(title, page(title, all)); return !kept.get(title) || elsewhere(sentence); };
}
