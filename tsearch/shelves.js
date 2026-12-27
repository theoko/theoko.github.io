// Pages that are not Wikipedia's stand on shelves of their own beside the large index: questions that people asked and others answered, in English, and the procedures of the Greek state. A search is only looked up on a shelf of its language, and only a page that is about the same thing is shown. No DOM here.
// The shelves are opened with the code of the large index. How they are made: github.com/theoko/tsearch-index, src/shelf.mjs.
import { standing } from './far.js'; import { greek } from './figures.js'; import { tokens, words } from './text.js';
const HOME = new URL('../tsearch-index/', import.meta.url).href;
/** What people write around the name of a procedure: that they want it, what it costs, what they need for it. The page about it says all that, so these words are not looked for. */
const AROUND = new Set(('βγαζω βγαλω βγαζουμε βγαλουμε βγαινει βγαζει κανω κανουμε κανει εκδιδω εκδωσω εκδιδεται παιρνω παρω χρειαζομαι χρειαζεται χρειαζονται χρειαζομαστε θελω πρεπει μπορω ποσο ποσα ποσεσ ποσοσ κοστιζει κοστοσ κανει τιμη παραβολο δικαιολογητικα χαρτια εγγραφα διαδικασια αιτηση ηλεκτρονικα online ιντερνετ ιστοσελιδα που ποτε ποτε μερεσ ημερεσ χρονοσ διαρκεια διαρκει καιρο gov govgr κεπ δημοσιο μου μασ σου').split(' '));
/** On which shelf a search belongs, what of it is looked up there, and which pages are close enough to be shown.
 *  Questions: one word is the name of something and no question. Most of the search has to stand in the title, what is rare in it included, and most of the title has to be about the search. */
export const SHELVES = [
  { name: 'questions', text: q => (!greek(q) && new Set(tokens(q)).size > 1 ? q : ''), same: x => x.title >= 0.75 && x.about >= 0.5, most: 3 },
  { name: 'public', text: q => (greek(q) ? words(q).filter(w => !AROUND.has(w)).join(' ') : ''), same: x => x.title >= 0.75 && x.about >= 0.3, most: 4 },
];
/** What now.json says about a shelf, for people: { pages, at, from }. */
export const shelved = (now, name) => { const s = now?.shelves?.find(x => x.name === name), d = /^(\d{4})(\d\d)(\d\d)$/.exec(s?.read || ''); return s ? { pages: s.head.pages, at: d ? new Date(+d[1], d[2] - 1, +d[3]) : null, from: s.from } : null; };
export class Shelves {
  constructor({ home = HOME, load = current } = {}) { Object.assign(this, { home, load, now: null, opened: new Map() }); }
  /** The shelf of that name, opened once, or null when there is none. What failed is tried again the next time. */
  open(name) {
    if (!this.opened.has(name)) { const p = (this.now ||= this.load(this.home).catch(e => { this.now = null; throw e; })).then(async ({ now, shelf }) => { const s = shelf?.(now, name, this.home) || null; await s?.start(); return s && { s, of: shelved(now, name) }; }); this.opened.set(name, p); p.catch(() => this.opened.delete(name)); }
    return this.opened.get(name);
  }
  /** { name, hits: [{ t, b, g, url, votes, time }], of }: the pages that are about what is searched for, the closest first, or null. */
  async search(q) { const x = SHELVES.map(s => [s, s.text(q)]).find(([, t]) => t); if (!x) return null; const [{ name, same, most }, text] = x, it = await this.open(name); if (!it) return null; const hits = (await it.s.search(text, { limit: 8 })).filter(same).slice(0, most); return hits.length ? { name, hits, of: it.of } : null; }
}
async function current(home) { const now = await standing(home); return { now, shelf: (await import(home + now.reader)).shelf }; }
