// The everyday jobs that come nearest to a sentence that jobs.js does not take as a whole: "put pdfs together" and «ένωση δύο αρχείων pdf μαζί» both mean «Make one PDF of several». They are offered, and never answered by themselves. No DOM.
import { HOWTO } from './howto.js'; import { FILL } from './jobs.js'; import { plain } from '../assets/lib/alike.js';

/** A word without its ending, so that "pages" finds "page" and «φακέλου» finds «φάκελος». */
export const stem = w => (/[α-ω]/.test(w) ? w.slice(0, Math.max(4, w.length - 3)) : w.length > 4 ? w.replace(/(?:ings?|ed|es|s|e|er|ly)$/, '') : w.replace(/(?<=..)s$/, ''));
const ASKS = new Set('how what whats which where why when can could should would does did do be been has have had not dont cant if then than there here now just only want need help tell let try know about πωσ τι που ποιο ποια ποιοσ γιατι ποτε ποσο αν οταν θελω μπορω πρεπει θα δεν μη εχω εχει ειναι μαθω μαθαινω ξερω ξερεισ αγορασω'.split(' '));
const words = s => plain(s).replace(/[^\p{L}\p{N}.+#_-]+/gu, ' ').split(' ').map(w => w.replace(/^[.+-]+(?=\p{L}{4})|[.-]+$/gu, '')).filter(w => w && !FILL.has(w) && !ASKS.has(w));
/** What one entry of the list has a word for: its must (or the several ways to ask for it), its may and its titles. */
const KNOWS = new Map(); const knows = row => KNOWS.get(row) || KNOWS.set(row, { ways: (row.ways || [row.must]).map(must => must.map(g => new RegExp(`(?<=\\s)(?:${g})(?=\\s)`, 'g'))), may: row.may && new RegExp(`(?<=\\s)(?:${row.may})(?=\\s)`, 'g'), title: new Set(row.title.flatMap(words).map(stem)) }).get(row);
/** Which of the words an entry explains, and how many of its own parts it finds. A word that may only be there too counts half. */
function explains(row, l) {
  const k = knows(row), s = ` ${l.join(' ')} `, hit = new Map(), at = []; let n = 1; for (const w of l) { at.push(n); n += w.length + 1; }
  const mark = (re, much) => { let any = false; for (const m of s.matchAll(re)) { any = true; l.forEach((w, i) => { if (at[i] < m.index + m[0].length && at[i] + w.length > m.index) hit.set(i, Math.max(much, hit.get(i) || 0)); }); } return any; };
  const parts = Math.max(...k.ways.map(must => must.filter(re => mark(re, 1)).length / must.length)); if (k.may) mark(k.may, 0.5); l.forEach((w, i) => { if (k.title.has(stem(w)) && !(hit.get(i) >= 1)) hit.set(i, 0.9); }); return { hit, parts };
}
/** A word that no entry knows counts as much as one that so many know: it may only be a way of talking. */
const STRANGE = 12;
/** The entries that come nearest to a sentence, the nearest first: [{ row, share }]. share: how much of what the sentence says they have a word for. A word that few entries know counts more than one that many know. on: the system that it names. names: words of the sentence that are tools, which say nothing about the job. One word has to be rare among the entries, or everything would be near to “create an app”. */
export function near(text, { on = '', names = [], rare = 10, least = 0.5, most = 3 } = {}) {
  const own = new Set(names.flatMap(words)), l = words(text), told = l.filter(w => !own.has(w)); if (!told.length || l.length > 14) return []; const all = HOWTO.filter(r => (!r.only || !on || r.only === on) && (!r.named || r.only === on)).map(row => ({ row, ...explains(row, l) })), known = l.map((w, i) => all.filter(x => x.hit.get(i) === 1).length), weigh = l.map((w, i) => (own.has(w) ? 0.2 : 1) * Math.log((all.length + 1) / Math.max(all.filter(x => x.hit.has(i)).length || STRANGE, 1))), sum = weigh.reduce((a, b) => a + b, 0);
  return all.map(x => ({ row: x.row, parts: x.parts, share: [...x.hit].reduce((a, [i, much]) => a + much * weigh[i], 0) / sum, rare: [...x.hit].some(([i, much]) => much === 1 && known[i] <= rare && !own.has(l[i])) })).filter(x => x.parts >= 0.3 && x.rare && x.share >= 0.4).map(x => ({ ...x, score: x.share * (0.6 + 0.4 * x.parts) })).sort((a, b) => b.score - a.score).filter((x, i, a) => x.score >= least && x.score > a[0].score * 0.72).slice(0, most);
}
