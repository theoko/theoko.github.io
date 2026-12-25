// The card that answers "how does X link to Y": it asks Wikipedia for both pages and for the ones between them, and shows what they say. ties.js has the rules.
import { h, fill } from '../assets/lib/dom.js';
import { api } from './compare-card.js';
import { tongueOf } from './beyond.js';
import { RULES, claim, cut, evidence, namer, promptFor, tie } from './ties.js';
import { quoted, writer } from './writer.js';

const EN = 'en.wikipedia.org', bare = t => t.replace(/\s*\([^)]*\)$/, ''), greek = s => /\p{Script=Greek}/u.test(s);
const person = about => /\(\s*(?:born|c\.|\d{3,4}\s*[–-])|\(\d{3,4}[–-]\d{2,4}\)/.test(about || '');
/** One page with its whole text and the other names that lead to it, or null. */
async function page(title, ask) {
  const j = await ask(EN, { action: 'query', titles: title, redirects: '1', prop: 'extracts|redirects|info|description|pageprops|langlinks', lllang: 'el', explaintext: '1', inprop: 'url', rdprop: 'title|fragment', rdnamespace: '0', rdlimit: 'max', ppprop: 'disambiguation' }), p = j.query?.pages?.[0]; if (!p || p.missing || !p.extract || p.pageprops?.disambiguation !== undefined) return null;
  const others = (p.redirects || []).filter(r => !r.fragment).map(r => r.title); return { title: p.title, greek: p.langlinks?.[0]?.title, url: p.fullurl, text: p.extract, others, names: namer(p.title, others, person(p.description)) };
}
/** The English page that a name in the question means. Greek names go through the Greek Wikipedia. */
async function meant(name, ask) {
  if (greek(name)) { const j = await ask('el.wikipedia.org', { action: 'query', generator: 'search', gsrsearch: name, gsrlimit: '3', prop: 'langlinks', lllang: 'en', lllimit: 'max' }), l = (j.query?.pages || []).sort((a, b) => a.index - b.index).map(p => p.langlinks?.[0]?.title).filter(Boolean); return l.length ? page(l[0], ask) : null; }
  const own = await page(name[0].toUpperCase() + name.slice(1), ask); if (own) return own; const j = await ask(EN, { action: 'query', list: 'search', srsearch: name, srlimit: '3', srprop: '' }); for (const x of j.query?.search || []) { const p = await page(x.title, ask); if (p) return p; } return null;
}
/** Pages that the opening of `near` names and that lead to `far`, the ones that its text names most often first. */
async function between(near, far, from, ask, most) {
  const j = await ask(EN, { action: 'parse', page: near.title, section: '0', prop: 'links', redirects: '1' }), list = cut(near.text), open = list.filter(x => !x.part).map(x => x.s).join(' '), all = list.map(x => x.s).join(' '), own = t => t === near.title || t === far.title || near.others.includes(t) || far.others.includes(t);
  const l = (j.parse?.links || []).filter(x => x.ns === 0 && x.exists !== false && !own(x.title)).map(x => ({ title: x.title, names: namer(x.title) })).filter(x => x.names.test(open)).map(x => ({ ...x, n: (all.match(new RegExp(x.names.source, 'gu')) || []).length })).sort((a, b) => b.n - a.n).slice(0, 40); if (!l.length) return [];
  const lead = await ask(EN, { action: 'query', titles: l.map(x => x.title).join('|'), redirects: '1', prop: 'links', pltitles: [far.title, ...far.others.slice(0, 45)].join('|'), pllimit: 'max' }), go = new Map((lead.query?.redirects || []).map(r => [r.from, r.to])), yes = new Set((lead.query?.pages || []).filter(p => p.links?.length).map(p => p.title)), seen = new Set();
  const good = l.map(x => ({ ...x, to: go.get(x.title) || x.title })).filter(x => yes.has(x.to) && !own(x.to) && !seen.has(x.to) && seen.add(x.to)).slice(0, most);
  return (await Promise.all(good.map(x => page(x.to, ask).then(p => p && { ...p, own: p.names, names: x.names, from }, () => null)))).filter(Boolean);
}
/** Everything the card knows, in two steps: `early` gets what the two pages say of each other, the end has the pages between them too. null when one of the two has no page. */
export async function gather(x, y, { ask = api, early = () => {} } = {}) {
  const [a, b] = await Promise.all([x, y].map(n => (n.title ? page(n.title, ask).then(p => p || meant(bare(n.title), ask)) : meant(n.name, ask)))); if (!a || !b || a.title === b.title) return null; const own = tie(a, b); early(own); if (own.direct.length > 1) return own; // the pages between are read only when the two say little of each other
  const mid = (await Promise.all([between(a, b, 'a', ask, 4), between(b, a, 'b', ask, 3)].map(p => p.catch(() => [])))).flat(); return tie(a, b, mid.filter((c, i) => mid.findIndex(d => d.title === c.title) === i));
}

const W = {
  en: { reading: 'Reading both pages on Wikipedia…', says: (p, o) => ['What the page ', p, ' says about ', o], through: 'Through ', told: 'Where a sentence says that somebody announced or wrote something, that is their word and not a settled fact.', from: 'Word for word from Wikipedia, read just now. CC BY-SA 4.0. The numbers lead to the place of each sentence.', down: 'Wikipedia did not answer. Search again in a moment.', none: 'Neither page says anything about the other, and no page that they name joins them.', gone: 'Wikipedia has no page that is clearly one of the two.' },
  el: { reading: 'Διαβάζω και τις δύο σελίδες στη Βικιπαίδεια…', says: (p, o) => ['Τι λέει η σελίδα ', p, ' για το θέμα ', o], through: 'Μέσα από τη σελίδα ', told: 'Όπου μια πρόταση λέει ότι κάποιος ανακοίνωσε ή έγραψε κάτι, είναι ο δικός του λόγος και όχι βέβαιο γεγονός.', from: 'Λέξη προς λέξη από την αγγλική Βικιπαίδεια, όπως είναι τώρα. CC BY-SA 4.0. Οι αριθμοί οδηγούν στο σημείο της σελίδας όπου είναι η κάθε πρόταση.', down: 'Η Βικιπαίδεια δεν απάντησε. Δοκίμασε ξανά σε λίγο.', none: 'Καμία από τις δύο σελίδες δεν λέει κάτι για την άλλη, και καμία σελίδα που αναφέρουν δεν τις ενώνει.', gone: 'Η Βικιπαίδεια δεν έχει σελίδα που να είναι σίγουρα ένα από τα δύο.' },
};
/** A place that fills itself, with its own words in the language of the question. question: what was typed. x, y: { title } for a page that is known, { name } for one to look up. live(): whether the visitor is still on this answer. found(answer): once, when the pages say something. */
export function tieCard(question, x, y, { live = () => true, found = () => {}, wait = 0 } = {}) {
  const el = tongueOf(question) === 'el', say = W[el ? 'el' : 'en'], lang = el ? 'el' : null, answer = h('div', {}), said = h('div', {}, h('p', { class: 'ov-note', role: 'status', lang }, say.reading)), name = p => h('b', {}, bare((el && p.greek) || p.title)), part = (head, ...l) => h('div', { class: 'ov-part' }, h('div', { class: 'ov-note', lang }, head), l);
  const draw = (t, list) => { const quote = s => quoted(s, list), about = p => t.direct.filter(s => s.page.title === p.title);
    fill(said, [[t.a, t.b], [t.b, t.a]].map(([p, o]) => about(p).length > 0 && part(say.says(name(p), name(o)), about(p).map(quote))), t.through.map(m => part([say.through, name(m.page)], !t.direct.some(s => s.s === m.first.s) && quote(m.first), quote(m.then))), [...t.direct, ...t.through.flatMap(m => [m.first, m.then])].some(x => claim(x.s)) && h('p', { class: 'ov-note', lang }, say.told), h('p', { class: 'ov-note', lang }, say.from)); };
  (async () => {
    if (wait) { await new Promise(r => setTimeout(r, wait)); if (!live()) return; }
    let t; try { t = await gather(x, y, { early: e => { if (live() && e.direct.length) draw(e, evidence(e)); } }); } catch { if (live()) fill(said, h('p', { class: 'ov-note', lang }, say.down)); return; }
    if (!live()) return; if (!t || (!t.direct.length && !t.through.length)) return fill(said, h('p', { class: 'ov-note', lang }, t ? say.none : say.gone)); const list = evidence(t); draw(t, list); found(t);
    if (![...t.direct, ...t.through.map(m => m.then)].some(s => !list.find(e => e.s === s.s).told)) return; // nothing but claims: the quotes stand alone
    fill(answer, writer({ rules: RULES, prompt: promptFor(question, bare(t.a.title), bare(t.b.title), list, t.direct.length > 0), list, more: question, live, el }));
  })(); return h('div', { class: 'ties' }, answer, said);
}
