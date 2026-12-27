// Questions that people asked and others answered, on a shelf of their own beside the index of Wikipedia. A search that asks the same as one of them gets its answer. No DOM here.
// The shelf stands with the large index and is opened with the same code. How it is made: github.com/theoko/tsearch-index, src/shelf.mjs.
import { standing } from './far.js'; import { greek } from './figures.js'; import { tokens } from './text.js';
const HOME = new URL('../tsearch-index/', import.meta.url).href;
/** Is it the same question? Most of the search has to stand in its title, everything that is rare in it included, and most of the title has to be about the search. */
export const SAME = { title: 0.75, about: 0.5 }, same = x => x.title >= SAME.title && x.about >= SAME.about;
/** One word is the name of something and no question. All questions of the shelf are in English. */
export const asking = q => !greek(q) && new Set(tokens(q)).size > 1;
/** What now.json says about the shelf, for people: { pages, at, from }. */
export const shelved = now => { const s = now?.shelves?.find(x => x.name === 'questions'), d = /^(\d{4})(\d\d)(\d\d)$/.exec(s?.read || ''); return s ? { pages: s.head.pages, at: d ? new Date(+d[1], d[2] - 1, +d[3]) : null, from: s.from } : null; };
export class People {
  constructor({ home = HOME, load = current } = {}) { Object.assign(this, { home, load, opening: null }); }
  start() { return this.opening ||= this.load(this.home).then(async ({ now, shelf }) => { const s = shelf?.(now, 'questions', this.home) || null; await s?.start(); return s && { s, of: shelved(now) }; }).catch(e => { this.opening = null; throw e; }); }
  /** { hits: [{ t, b, url, votes, time }], of }: up to three questions that ask what is searched for, the closest first, or null. */
  async search(q) { if (!asking(q)) return null; const it = await this.start(); if (!it) return null; const hits = (await it.s.search(q, { limit: 5 })).filter(same).slice(0, 3); return hits.length ? { hits, of: it.of } : null; }
}
async function current(home) { const now = await standing(home); return { now, shelf: (await import(home + now.reader)).shelf }; }
