// The card that answers "why did X fall" and "how does X work": it reads up to three whole pages of Wikipedia and shows the sentences that say it. deep.js has the rules.
import { h, fill } from '../assets/lib/dom.js';
import { across } from './across.js';
import { api } from './compare-card.js';
import { RULES, aka, apart, common, core, fits, named, opens, own as itself, pick, promptFor, said, single, term, work } from './deep.js';
import { quoted, writer } from './writer.js';
import { fold } from './text.js';

/** The sentences that answer, or []. known: titles, in that language, of pages that the index has for the question, the best first. */
export async function dig(query, { kind, el, small: given = [] }, known = [], ask = api) {
  const host = `${el ? 'el' : 'en'}.wikipedia.org`, find = q => ask(host, { action: 'query', list: 'search', srsearch: q, srlimit: '8', srprop: '' }).then(j => (j.query?.search || []).map(x => x.title)), about = core(query), things = core(query, true), bare = said(query);
  const [whole, own, just, causes] = await Promise.all([find(query), about ? find(about) : [], bare && bare !== about ? find(bare) : [], !el ? (kind === 'why' && about ? find('intitle:causes ' + about) : []) : kind === 'what' && things ? find(`${things} (καταστροφή OR μάχη OR άλωση OR σφαγή OR σεισμός OR πολιορκία OR επανάσταση OR εξέγερση OR πυρκαγιά OR ατύχημα OR δυστύχημα OR έκρηξη OR ναυάγιο OR δολοφονία)`) : []]);
  const rank = new Map(), vote = (l, w) => l.forEach((t, i) => rank.set(t, (rank.get(t) || 0) + w / (i + 1))); vote(whole, 1); vote(own, 0.8); vote(just, 1.2); vote(causes, 1); vote(known, 1.1); if (!rank.size) return []; const also = el ? [] : aka(query);
  // One line about each page: a song that is called like the thing is not the thing, and a list of meanings has no answer.
  const [seen, intros] = await Promise.all([ask(host, { action: 'query', titles: [...new Set([...itself(query), ...also, ...[...rank.keys()].filter(t => fits(query, t) > -1)])].slice(0, 45).join('|'), redirects: '1', prop: 'description|pageprops', ppprop: 'disambiguation' }).then(j => j.query || {}, () => ({})), itself(query).length ? ask(host, { action: 'query', titles: itself(query).join('|'), prop: 'extracts', exintro: '1', explaintext: '1', exlimit: '20' }).then(j => j.query?.pages || [], () => []) : []]), small = new Set([...common(query, intros), ...given.map(w => term(fold(w)))]), lines = new Map((seen.pages || []).map(p => [p.title, p])), alias = new Map();
  for (const t of itself(query)) { const to = seen.redirects?.find(r => r.from === t)?.to || t; if (lines.has(to) && !lines.get(to).missing) { vote([to], 0.7); if (to !== t && fits(query, t) > fits(query, to)) alias.set(to, t); } }
  for (const t of also) { const to = seen.redirects?.find(r => r.from === t)?.to || t; if (lines.has(to) && !lines.get(to).missing) vote([to], 0.3); }
  const line = t => lines.get(t)?.description || '', art = t => named(line(t)) || (kind === 'which' && /\b(?:legendary|mythical|mythological|fictional|folklore|folk tales?)\b/i.test(line(t))), list = t => lines.get(t)?.pageprops?.disambiguation !== undefined;
  const fit = t => (list(t) || single(query, t, small) || (art(t) && !(t === whole[0] && fold(query).includes(fold(t)))) ? -1 : fits(query, alias.get(t) || t)), plainest = l => l.find(t => !list(t) && !art(t) && fits(query, t) > -1), first = plainest(just.length ? just : own), top = whole[0] && !list(whole[0]) && !art(whole[0]) ? whole[0] : null, must = t => t === first || t === top || t === known[0], best = Math.max(...[...rank.keys()].map(fit));
  const open = kind === 'which', titles = [...rank].map(([t, v]) => [t, v + 1.2 * fit(t), fit(t)]).filter(([t, , f]) => f > -1 && (open || (f > best - 0.5 && f > 0.2) || (must(t) && fits(query, t) > -1))).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]); if (!titles.length) return [];
  const pages = await Promise.all(titles.map(t => ask(host, { action: 'query', titles: t, redirects: '1', prop: 'extracts|info|pageprops', explaintext: '1', inprop: 'url', ppprop: 'disambiguation' }).then(j => j.query?.pages?.[0], () => null)));
  return pick(query, kind, pages.filter((p, i, a) => p?.extract && (p.title === top || p.title === first || !work(p.extract)) && (open || alias.has(p.title) || !apart(query, p.title) || opens(query, p.extract)) && p.pageprops?.disambiguation === undefined && a.findIndex(x => x?.title === p.title) === i).map(p => ({ title: p.title, url: p.fullurl, text: p.extract, sure: p.title === top || p.title === first, as: alias.get(p.title) })));
}
/** The same for a question in any language: { list, asked }. When the Greek Wikipedia has no answer, the question is asked in English, and `asked` says how. */
export async function digs(query, how, known = [], ask = api, words) {
  const list = await dig(query, how, known, ask); if (list.length || !how.el) return { list }; const x = await across(query, how.kind, words).catch(() => null); return x ? { list: await dig(x.query, { ...how, el: false, small: x.words.flatMap(([, e]) => e.split(' ')) }, [], ask), asked: x.query } : { list };
}
const W = {
  en: { asking: 'Reading whole pages on Wikipedia for an answer…', answer: 'Answer', more: 'More of what was read', from: 'Word for word from Wikipedia, read just now. CC BY-SA 4.0. The numbers lead to the place of each sentence.', down: 'Wikipedia did not answer. Search again in a moment.' },
  el: { asking: 'Διαβάζω ολόκληρες σελίδες της Βικιπαίδειας για μια απάντηση…', answer: 'Απάντηση', more: 'Κι άλλα από όσα διάβασα', from: 'Λέξη προς λέξη από τη Βικιπαίδεια, όπως είναι τώρα. CC BY-SA 4.0. Οι αριθμοί οδηγούν στο σημείο της σελίδας όπου είναι η κάθε πρόταση.', down: 'Η Βικιπαίδεια δεν απάντησε. Δοκίμασε ξανά σε λίγο.' },
};
/** wait: how long to hold back, so that a question is not sent while it is still being typed. Shows `first` at once, the overview that the index gives, and puts the answer in its place when the pages have one. */
export function deepCard(query, how, known, first, { live = () => true, wait: ms = 0 } = {}) {
  const lang = how.el ? 'el' : 'en', say = W[lang], wait = h('p', { class: 'ov-note', role: 'status', lang }, say.asking), box = h('div', {}, first, wait);
  new Promise(r => setTimeout(r, ms)).then(() => (live() ? digs(query, how, known) : { list: [] })).then(({ list, asked }) => {
    if (!live()) return; if (!list.length) return wait.remove(); const parts = l => { const groups = []; for (const s of l) { const g = groups.at(-1); if (g && g.page.title === s.page.title && g.part === s.part) g.l.push(s); else groups.push({ page: s.page, part: s.part, l: [s] }); } return groups.map(g => h('div', { class: 'ov-part' }, h('div', { class: 'ov-note' }, h('b', {}, g.page.title), g.part && `, ${g.part}`), g.l.map(s => quoted(s, list)))); }, rest = list.filter(s => s.more);
    fill(box, h('div', { class: 'overview', lang }, h('div', { class: 'ov-label' }, say.answer), h('div', { class: 'ov-text', lang: asked && 'en' }, asked && h('p', { class: 'ov-note', lang: 'el', style: 'margin:0' }, `Η ελληνική Βικιπαίδεια δεν το εξηγεί. Η αγγλική απαντάει στο «${asked}»:`), !how.el && list.some(s => !s.told) && writer({ rules: RULES, prompt: promptFor(query, list), list, more: query, live }), parts(list.filter(s => !s.more)), rest.length > 0 && h('details', {}, h('summary', { lang }, say.more), parts(rest))), h('div', { class: 'ov-note' }, say.from)));
  }, () => fill(wait, say.down));
  return box;
}
