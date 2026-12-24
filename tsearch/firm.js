// Does a search mean a company? "coffee" is a drink and not Coffee Holding Co, "cat" an animal and not Caterpillar, "love" is not Lovesac; "nvda" can only be the share. No DOM and no network: the page gives the lists and the texts.
import { byTicker, firmOf, flat, home, nicknamed } from '../stock-trends/names.js';
import { EVERYDAY } from './everyday.js';
import { sentences } from './engine.js';
import { words } from './text.js';

/** Words that ask for a share. With one of them any company will do. */
/** The mood of the market, in both languages. */
export const MOOD = /\bfear\W+(and\W+)?greed\b|φ[όο]βο[υς]?\s+(?:και|κι|&)\s+(?:η\s+|της\s+)?απληστ[ίι]α/i;
export const MONEY = new RegExp(`\\b(stock|stocks|shares?|insiders?|ticker|fear|greed)\\b|${MOOD.source}`, 'i');
/** Companies that at least this part of the investors that report to the SEC own are known by their name alone: Target and Visa are among them, Coffee Holding and Gold.com are not. A part and not a number, so that it holds when more of them report. */
export const KNOWN = 0.11;
/** What may follow a name without changing it: "Target Corp" is Target, "Lion Group Holding" is no lion and "General Motors" not a general. */
const END = /^(?:inc|incorporated|corp|corporation|co|company|ltd|limited|plc|nv|sa|se|ag|class|com|the|[a-z]|\d)$/;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), has = (texts, w) => { const re = new RegExp(`(?<![\\p{L}\\p{N}.$])${esc(w)}(?![\\p{L}\\p{N}])`, 'u'); return texts.some(t => re.test(t)); };

/** How the pages write what was typed: `word` in small letters, `letters` only in capitals, `name` with a capital, or '' when no page has it. */
export function written(q, texts) {
  const s = q.trim(), low = s.toLowerCase(), up = s.toUpperCase(); if (EVERYDAY.has(low) || has(texts, low)) return 'word'; const name = low.replace(/(^|\s)\p{L}/gu, c => c.toUpperCase());
  return up !== name && has(texts, up) ? 'letters' : has(texts, name) ? 'name' : new RegExp(`(?<![\\p{L}\\p{N}])${esc(low)}(?![\\p{L}\\p{N}])`, 'iu').test(texts.join('\n')) ? 'name' : '';
}

/**
 * Where the card of a company belongs under a search without a word about shares: `top`, `below` the answer about the word itself, or null for no card at all.
 * row: the company [ticker, number, name] that the words fit. form: from `written`. own: the first page of the results is about this company. self: that page has the very words as its title. page: there is a page about it further down. held: which part of the investors owns it, 0 to 1. slip: the search took what was typed for a slip of another word.
 */
export function place(q, row, { form, own = false, self = false, page = false, held = 0, slip = false }) {
  if (!row) return null; const s = q.trim(), sym = s.toUpperCase().replace(/[\s.]+/g, '-') === row[0], big = held >= KNOWN, loud = s === s.toUpperCase(); if (own) return 'top'; if (!form) return !slip || big || loud ? 'top' : null;
  if (sym && s.length > 1 && (form === 'letters' ? big : loud)) return 'top'; if (sym && loud && big) return 'below';
  if (!called(q, row)) return null; return big && form === 'name' && !self ? 'top' : big || page ? 'below' : null; // "Walmart" is nothing else, "Delta" is a letter first
}
/** Is this the whole name of the company, but for "Corp" and the like? */
export function called(q, row) { if (nicknamed(q)) return true; const n = flat(q).split(' '), w = flat(row[2]).split(' '), at = w[0] === 'the' && n[0] !== 'the' ? 1 : 0; return n.every((x, i) => w[at + i] === x) && w.slice(at + n.length).every(x => END.test(x)); }
/** The company [ticker, number, name] that the words may mean: by its ticker, by its name, or, when no page has the words, by the start of a well-known name, so that "goldman" is Goldman Sachs. held: the part of the investors by ticker. */
export function find(all, q, form, held) {
  const by = byTicker(all, q), name = firmOf(all, q), n = flat(q); if (by && (!form || form === 'letters' || q.trim() === q.trim().toUpperCase())) return by; if (name || form || n.length < 4) return name;
  const l = all.filter(x => ` ${flat(x[2])} `.startsWith(` ${n} `) && held.get(x[0]) >= KNOWN); return l.length ? home(all, l.reduce((a, b) => (held.get(b[0]) > held.get(a[0]) ? b : a))) : null;
}
/** The company that a page is about, by the title of the page: "Ford Motor Company" and "Amazon (company)". */
export const titled = (all, title) => { const w = flat(title).split(' '); while (w.length > 1 && END.test(w.at(-1))) w.pop(); return firmOf(all, w.join(' ')); };
/** Is this a page about one company, by its first two sentences? "A restaurant is a business" is about all of them. "Gold" is the metal and "Sun" the star, although companies have these names. */
export const business = d => !/^(?:an?|any)\s/i.test(d.b) && /\b(compan(?:y|ies)|corporation|conglomerate|retailer|manufacturer|automaker|bank|brand|chain|firm|airline|business|developer|platform|provider|service|subsidiary)\b/i.test(sentences(d.b).slice(0, 2).join(' '));
/** Can these words be the name of a company at all? Up to four words in Latin letters. */
export const lone = q => /^[a-z][a-z.&'’-]*(?: [a-z&.'’-]+){0,3}$/i.test(q.trim()) && q.trim().length < 31;
/** The page of a company by the name it files under: "NVIDIA CORP" is Nvidia. */
export function pageOf(E, name) { for (let w = words(name); w.length; w.pop()) { const at = E.titles.get(w.join(' ')); if (at != null && !E.docs[at].note) return E.docs[at]; if (!/^(inc|corp|corporation|co|company|ltd|plc|holdings?|group|nv|sa|se|ag|com|de|new|the|trust|class|[a-z])$/.test(w.at(-1))) return null; } return null; }
/** Who owns what, as parts of all investors that report: ticker → 0 to 1. From data/funds/index.json. */
export const shareOf = funds => new Map(funds.shares.map(x => [x[0], x[3][0] / funds.managers]));
/** Is it worth reading the list of companies for this search? More than one word only when it leads to a company's page or when no page has one of the words. */
export const maybe = (E, q, page) => lone(q) && (!/ /.test(q.trim()) || !!(page && business(page)) || words(q).some(w => E.absent(w)));
/** The company that a search without a word about shares may mean and where its card belongs, { row, at }, or null. hits: the results, best first. */
export function firmFor(E, q, hits, all, held, slip = false) {
  const page = hits[0]?.d, same = words(q).join(' '), title = words(page?.t || '').join(' '), form = written(q, slip ? [] : hits.slice(0, 60).map(x => `${x.d.t} ${x.d.b}`)), top = page && !page.own && business(page) && titled(all, page.t);
  const row = find(all, q, form, held) || (form === 'name' && title.startsWith(same + ' ') && top) || null, d = row && pageOf(E, row[2]);
  const at = place(q, row, { form, own: !!top && !!row && top[1] === row[1], self: title === same, page: !!d && business(d) && words(d.t).join(' ') !== same, held: held.get(row?.[0]) || 0, slip }); return at && { row, at, page: !!d && business(d) };
}
