// Two versions of a document next to each other: what has other figures, other words, what is new and what is gone.
import { fill, h } from '../assets/lib/dom.js';
import { asText, versions } from './versions.js';

const nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, ROWS = 60;
/** Below this share of common sentences two files are hardly versions of one document. */
const HARDLY = 0.2;
const words = l => l.map(([t, k], i) => [i > 0 && ' ', k === 'new' ? h('ins', {}, t) : k === 'gone' ? h('del', {}, t) : t]);
/**
 * Draws the comparison into `box`. `a` and `b` are { name, all, el }: a file with its sections, and whether it is Greek; `a` is the older one. `where` says where a section stands, `copy` puts a text on the clipboard, `back` leads to the questions about `b`.
 */
export function versionsPage(box, a, b, { where, copy, back }) {
  const d = versions(a.all, b.all), n = d.figures.length + d.words.length + d.fresh.length + d.gone.length, at = x => where(x.section) && h('span', { class: 'small muted' }, ' ', where(x.section)), lang = b.el ? 'el' : null;
  const part = (title, l, row) => { if (!l.length) return null; const list = h('ul', {}), more = () => { const from = list.children.length; list.append(...l.slice(from, from + ROWS).map(x => h('li', {}, row(x), at(x)))); next.hidden = list.children.length >= l.length; }, next = h('button', { class: 'btn sm', type: 'button', onclick: more }, 'Show more'); more(); return h('details', { open: d.share >= HARDLY }, h('summary', {}, h('span', {}, title, ' ', h('small', { class: 'muted' }, nf(l.length)))), h('div', { lang }, list, next)); };
  fill(box,
    h('article', { class: 'answer', tabindex: -1 }, h('h2', {}, !n ? 'The two say the same.' : d.share < HARDLY ? 'These are hardly two versions.' : `${many(n, 'sentence')} ${n === 1 ? 'is' : 'are'} different.`),
      h('p', { class: 'muted' }, 'From ', h('b', {}, a.name), ' to ', h('b', {}, b.name), `. ${many(d.same, 'sentence is', 'sentences are')} the same in both.`, d.share < HARDLY && n > 0 && ' They share hardly any sentence, so they may be two different documents.'),
      h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => { versionsPage(box, b, a, { where, copy, back }); box.firstChild.focus({ preventScroll: true }); } }, 'Swap the two'), n > 0 && h('button', { class: 'btn sm', type: 'button', onclick: () => copy(asText(d, { from: a.name, to: b.name, where }), 'Copied.') }, 'Copy the changes'), h('button', { class: 'btn sm', type: 'button', onclick: back }, 'Back to the questions'))),
    n > 0 && h('section', { class: 'others inside' }, part('Other figures', d.figures, x => words(x.parts)), part('Other words', d.words, x => words(x.parts)), part('New', d.fresh, x => x.s), part('Gone', d.gone, x => x.s)),
    h('p', { class: 'muted small' }, 'Only the text is compared, sentence by sentence. Pictures, signatures and the look of the pages are not. It happens on this device, and nothing is uploaded.'));
}
