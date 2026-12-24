// A search in Greek gets the pages of its results in Greek: the opening of the same pages in the Greek Wikipedia, which passage of it fits the question, and the sentences for the overview. No DOM, and nothing is asked here: native-card.js brings the pages.
import { tidy } from './beyond.js';
import { term, terms } from './deep.js';
import { sentences } from './engine.js';
import { words } from './text.js';

/** As many openings as Wikipedia gives in one answer. */
export const MOST = 20;
export const askOpenings = titles => 'https://el.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: titles.slice(0, MOST).join('|'), prop: 'extracts|info|pageprops|description', inprop: 'url', exintro: '1', explaintext: '1', exlimit: 'max', ppprop: 'disambiguation' });
/** The pages by the titles that were asked for: { t, url, text, about }. One without a text of its own is left out, and so is a list of meanings. */
export function openingsIn(json, titles) {
  const q = json?.query || {}, step = (l, t) => l?.find(x => x.from === t)?.to || t, out = new Map();
  for (const t of titles) { const p = q.pages?.find(x => x.title === step(q.redirects, step(q.normalized, t))), text = tidy(p?.extract); if (text.length > 40 && !('disambiguation' in (p.pageprops || {})) && /^https:\/\/el\.wikipedia\.org\//.test(p.fullurl || '')) out.set(t, { t: p.title, url: p.fullurl, text, about: p.description || '' }); }
  return out;
}

/** The words that a question is about, without their endings: "Χανίων" and "Χανιά" are one. */
export const askedFor = query => terms(query);
const WORD = /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu, termOf = w => { const l = words(w); return l.length === 1 ? term(l[0]) : ''; };
/** A text in pieces, those that the question has with `true`. */
export function marked(text, asked) {
  const out = []; let at = 0; for (const m of text.matchAll(WORD)) { if (!asked.includes(termOf(m[0]))) continue; if (m.index > at) out.push([text.slice(at, m.index), false]); out.push([m[0], true]); at = m.index + m[0].length; } if (at < text.length) out.push([text.slice(at), false]); return out;
}
const has = (text, asked) => { const l = new Set(words(text).map(term)); return asked.filter(w => l.has(w)).length; };
/** The passage of a page that says most about the question, or its beginning. */
export function passage(text, asked, most = 260) {
  const l = sentences(text); let best = 0, top = -1; l.forEach((s, n) => { const v = has(s, asked) - 0.02 * n; if (v > top) { top = v; best = n; } }); let s = l[best] || text; if (s.length < 110 && l[best + 1]) s += ' ' + l[best + 1]; if (s.length <= most) return s;
  const hit = marked(s, asked).findIndex(x => x[1]), at = hit < 0 ? 0 : marked(s, asked).slice(0, hit).reduce((n, x) => n + x[0].length, 0), from = Math.max(0, Math.min(at - 70, s.length - most)); return (from ? '…' + s.slice(from).replace(/^\S*\s/, '') : s).slice(0, most).replace(/\s+\S*$/, '') + '…';
}
/** The sentences of an overview, [{ s, p }], word for word: how the first page begins, and what the others say with at least half the words of the question. The first four stand open. */
export function overviewOf(pages, asked, most = 8) {
  const cand = []; pages.forEach((p, r) => { const name = has(p.t, asked) ? new Set(words(p.t).map(term)) : null; sentences(p.text).slice(0, 10).forEach((s, n) => { const l = new Set([...words(s).map(term), ...(n === 0 && name ? name : [])]), c = asked.length ? asked.filter(w => l.has(w)).length / asked.length : 0, opens = r === 0 && n < 2; if (!opens && (c < 0.5 || s.length < 40)) return; cand.push({ s, p, r, n, x: (r === 0 && n === 0 ? 3 : c) + (opens ? 0.3 : 0) - 0.1 * r - 0.05 * n - (s.length > 320 ? 0.2 : 0) }); }); });
  const order = l => l.sort((a, b) => a.r - b.r || a.n - b.n), l = cand.sort((a, b) => b.x - a.x).slice(0, most); return [...order(l.slice(0, 4)), ...order(l.slice(4))].map(({ s, p }) => ({ s, p }));
}
