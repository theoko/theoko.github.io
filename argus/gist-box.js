// The panel "What do they say?" under a search in Argus. It asks nobody: everything in it stands in the results that are there.
import { download, h, toast } from '../assets/lib/dom.js';
import { asText, basis, cited, gist, isReview } from './gist.js';
import { hold } from './hold.js';
import { when } from './past.js';

const nf = n => n.toLocaleString('en-US'), KINDS = [['found', 'What they found'], ['no', 'What made no difference'], ['open', 'What is still open']];
/**
 * m: the manifest of the search. `results` gives what is on the page now, without what was left out. `count` says how many results a word of the list below would leave, and `find` puts it into the filter.
 * Returns the panel, still empty. `draw` on it reads the results, when it opens and after they have changed.
 */
export function gistBox(m, { results, count, find }) {
  const box = h('div', { class: 'panel stack who gist' }), link = r => h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.title);
  const facts = (r, start) => [when(r), cited(r) > 0 && `cited ${nf(cited(r))} ${cited(r) === 1 ? 'time' : 'times'}`, !start && isReview(r) && 'sums up other studies', ...(r.notes || []).filter(n => n.k === 'preprint').map(n => n.text.toLowerCase())].filter(Boolean).join(', '), under = r => { const f = facts(r); return h('p', { class: 'small muted' }, link(r), f && `, ${f}`); };
  box.draw = () => {
    const rows = results(), g = gist(rows, m), said = KINDS.filter(([k]) => g[k].length), words = g.themes.map(t => ({ ...t, n: count(t.name) })).filter(t => t.n > 1 && t.n < rows.length);
    hold(box, h('div', { class: 'row between' }, h('h3', {}, 'What do they say?'), said.length > 0 && h('button', { class: 'btn sm', type: 'button', onclick: async () => { const text = asText(g, m.name); try { await navigator.clipboard.writeText(text); toast('Copied, with a link to each paper.'); } catch { download('argus-what-they-say.txt', text, 'text/plain'); } } }, 'Copy')), h('p', {}, basis(g)),
      said.map(([k, name]) => h('div', { class: 'stack' }, h('h4', {}, name), h('ol', {}, g[k].map(x => h('li', {}, h('p', {}, `“${x.text}”`), under(x.r)))), g.counts[k] > g[k].length && h('p', { class: 'small muted' }, `The ${g[k].length} plainest of ${nf(g.counts[k])}.`))),
      g.start.length > 0 && h('div', { class: 'stack' }, h('h4', {}, 'Where to start'), h('ol', {}, g.start.map(x => h('li', {}, h('p', {}, link(x.r)), h('p', { class: 'small muted' }, [x.why, facts(x.r, true)].filter(Boolean).join(', ')))))),
      words.length > 0 && h('div', { class: 'stack' }, h('h4', {}, 'Also mentioned often'), h('div', { class: 'pills', role: 'group', 'aria-label': 'Also mentioned often' }, words.map(t => h('button', { class: 'pill', type: 'button', 'aria-label': `Show the ${t.n} results with “${t.name}”`, onclick: () => find(t.name) }, t.name, h('span', { class: 'muted' }, nf(t.n)))))),
      g.read > 0 && h('p', { class: 'small muted' }, 'These are whole sentences of the papers. Argus picks them by words such as “we found” and “remains unclear”, and does not judge whether they are right. Retracted papers are left out. Read a paper before you rely on it.'));
  };
  return box;
}
