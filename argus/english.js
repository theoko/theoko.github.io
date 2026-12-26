// A Greek subject in English. Eight of the ten sources know next to nothing in Greek, and the Greek Wikipedia names the English page of almost everything it writes about. No DOM here.
import { nominative } from '../tsearch/recipe.js';
import { fold, get, parts, says } from './engine.js';

const GREEK = /\p{sc=Greek}/u, bare = t => t.replace(/\s*\([^)]*\)$/, '').trim(), big = s => s[0].toUpperCase() + s.slice(1), small = s => (/^\p{Lu}[\p{Lu}\p{N}]/u.test(s) ? s : s[0].toLowerCase() + s.slice(1));
/** Words of a question, which have no page of their own. */
const ASKED = { οφελη: 'benefits', επιπτωσεις: 'effects', συνεπειες: 'consequences', κινδυνοι: 'risks', παρενεργειες: 'side effects', συμπτωματα: 'symptoms', αιτιες: 'causes' };
/** The titles that a word may stand under: «του καφέ» is on the page «Καφές», «κλιματικής αλλαγής» on «Κλιματική αλλαγή». A form with one more ς comes first, because «καφέ» alone is a color. */
export function titles(part) {
  let all = ['']; for (const w of part.split(/\s+/)) { const own = w[0] !== w[0].toLowerCase(); all = all.flatMap(a => nominative(w).slice(0, 4).map(x => (a ? `${a} ${own ? x : small(x)}` : x))).slice(0, 16); } const own = big(part); return [...new Set([...all.filter(x => x === `${own}ς`), own, ...all])];
}
const address = q => `https://el.wikipedia.org/w/api.php?action=query&${q}&redirects=1&prop=langlinks%7Cpageprops&lllang=en&lllimit=max&ppprop=disambiguation&format=json&formatversion=2&origin=*`;
const usable = p => p && !p.missing && !p.invalid && !p.pageprops && p.langlinks?.[0]?.title;
/** The English name as it stands in a sentence. What was written with a small letter in Greek gets one in English too. */
const named = (part, title) => { const en = bare(title); return part[0] === part[0].toLowerCase() ? small(en) : en; };
/**
 * { phrases, from } with the subject in English and the pages it was taken from, { phrases: [] } when some part of it has no English page, or { error }.
 * Two things that are looked for together stay together.
 */
export async function inEnglish(phrases, o = {}) {
  const two = phrases.filter(p => parts(p).length > 1), subjects = (two.length ? two : phrases).slice(0, 3).map(parts), want = [...new Set(subjects.flat())].filter(p => GREEK.test(p) && !ASKED[fold(p)]), found = new Map(), from = [];
  const take = (part, page) => { found.set(part, named(part, page.langlinks[0].title)); from.push({ el: page.title, en: page.langlinks[0].title }); };
  if (want.length) {
    const forms = new Map(want.map(p => [p, titles(p)])), r = await get(address(`titles=${encodeURIComponent([...new Set([...forms.values()].flat())].slice(0, 50).join('|'))}`), o); if (!r.ok) return { error: r.error }; const q = r.data?.query || {};
    const at = t => { const n = q.normalized?.find(x => x.from === t)?.to || t, to = q.redirects?.find(x => x.from === n)?.to || n; return (q.pages || []).find(p => p.title === to); };
    for (const [part, l] of forms) { const page = l.map(at).find(usable); if (page) take(part, page); }
    // A name that several pages share, or an ending that was not foreseen. The page has to be called the same, whatever its ending.
    for (const part of want.filter(p => !found.has(p)).slice(0, 3)) {
      const r = await get(address(`generator=search&gsrlimit=8&gsrsearch=${encodeURIComponent(part)}`), o); if (!r.ok) return { error: r.error };
      const page = (r.data?.query?.pages || []).sort((a, b) => a.index - b.index).find(p => usable(p) && bare(p.title).split(/\s+/).length === part.split(/\s+/).length && says(bare(p.title), part)); if (page) take(part, page);
    }
  }
  const name = p => (GREEK.test(p) ? ASKED[fold(p)] || found.get(p) : p); return { phrases: [...new Set(subjects.filter(l => l.every(name)).map(l => l.map(name).join(' + ')))], from };
}
