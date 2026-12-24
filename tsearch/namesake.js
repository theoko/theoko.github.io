// A word that pages here use but that no page is about: "husband" stands in the story of Pasiphaë and "jaguar" on the page about the genus. Wikipedia is asked for the page that is called so, so that the thing itself comes first.
import { getJson } from '../assets/lib/dom.js';
import { beyond, langOf } from './beyond.js';
import { business, written } from './firm.js';
import { sentences } from './engine.js';
import { fold, tokens, words } from './text.js';

/** Can these words be the name of a thing? Up to four words without a number, and at least one that says something. */
export const nameLike = q => { const w = words(q); return w.length > 0 && w.length < 5 && !/\d/.test(q) && tokens(q).length > 0 && w.join('').length > 2; };
/** Is the first page the one that was meant, although it is not called just so? "Hikes" is another form of Hike, "ford" is the Ford Motor Company, and "aeschylus", which pages only write as a name, is on a page with that name in its title. "Gift" is a word, and Gift tax is something else. page: { t, b }. */
export function meantBy(q, page, texts) { const a = new Set(tokens(q)), b = new Set(tokens(page.t)); return [...a].every(x => b.has(x)) && (a.size === b.size || (!page.note && business(page)) || written(q, texts) !== 'word'); }
/** The page of that name in the Wikipedia of the letters. Wikipedia follows its other names by itself: "laptops" is Laptop. */
export const askNamed = q => `https://${langOf(q)}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', titles: q.trim().slice(0, 200), redirects: '1', prop: 'extracts|info|pageprops', ppprop: 'disambiguation', inprop: 'url', exintro: '1', explaintext: '1', exsentences: '2' });
/** { t, b, url, many } from the answer, or null. many: the page only lists what the name can mean. */
export function namedIn(json) {
  const p = (json?.query?.pages || [])[0]; if (!p?.title || p.missing || p.invalid || !/^https:\/\/\w+\.wikipedia\.org\//.test(p.fullurl || '')) return null; const many = p.pageprops?.disambiguation !== undefined, b = String(p.extract || '').replace(/\s*\n\s*/g, ' ').replace(/\s*\((?:[,;\s]|listen)*\)/g, '').trim();
  return many || b ? { t: p.title, b, url: p.fullurl, many } : null;
}
const bare = t => t.replace(/\s*\([^)]*\)$/, ''), plain = t => words(fold(bare(t))).join(' ');
/** Of what the search of Wikipedia finds, the pages that are called so but for their brackets: "Mole (animal)" and "Mole (unit)". One sentence of each. */
export const meanings = (found, q, most = 5) => found.filter(p => p.b && plain(p.t) === plain(q) && !/\((?:disambiguation|αποσαφήνιση)\)$/.test(p.t) && !/(?:may|can|could) (?:also )?refer to|μπορεί να (?:αναφέρεται|σημαίνει)/.test(p.b.slice(0, 160))).slice(0, most).map(p => ({ t: p.t, b: sentences(p.b)[0] || p.b, url: p.url }));
const asked = new Map();
/** What Wikipedia has under this name, or null. Greek is often typed without accents, and then only the search of Wikipedia finds the name. */
export function named(q) {
  const key = q.trim().toLowerCase(); if (!asked.has(key)) asked.set(key, (async () => { const x = namedIn(await getJson(askNamed(q), { timeout: 9000 })); if (x?.many) { const all = meanings(await beyond(q).catch(() => []), q); x.means = all.length > 1 ? all : []; } return x || langOf(q) !== 'el' ? x : (await beyond(q)).find(p => p.b && plain(p.t) === plain(q)) || null; })().catch(e => { asked.delete(key); throw e; }));
  return asked.get(key);
}
