// The panel "Was anything retracted?" under a search in Argus.
import { h, fill } from '../assets/lib/dom.js';
import { ERRORS } from './engine.js';
import { hold } from './hold.js';
import { share, taken } from './taken.js';

const kept = new Map(), nf = n => n.toLocaleString('en-US'), why = e => (ERRORS[e] || e).toLowerCase(), HEAD = 'Was anything retracted?', papers = n => `${nf(n)} ${n === 1 ? 'paper' : 'papers'}`;
/** m: the manifest of the search. Nothing is asked before the button is pressed. */
export function takenBox(m) {
  if (!m.phrases.length) return null; let phrase = m.phrases[0], most = 5; const box = h('div', { class: 'panel stack who' });
  const pick = () => m.phrases.length > 1 && h('div', { class: 'pills', role: 'group', 'aria-label': 'Phrase' }, m.phrases.slice(0, 8).map(p => h('button', { class: 'pill', type: 'button', 'aria-pressed': p === phrase, onclick: () => { phrase = p; most = 5; ask(); } }, p))), again = () => h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Ask again'));
  const start = () => fill(box, h('div', { class: 'row between' }, h('div', {}, h('h3', {}, HEAD), h('p', { class: 'small muted' }, `Papers about “${phrase}” that a journal or their authors withdrew, and newer ones that still cite them. A search leaves the withdrawn ones out without saying so.`)), h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Look them up')));
  async function ask() {
    const k = phrase; if (!kept.has(k)) { hold(box, h('h3', {}, HEAD), pick(), h('div', { class: 'row', role: 'status' }, h('span', { class: 'spin' }), `Looking for retracted papers about “${phrase}”`)); kept.set(k, taken(phrase)); }
    const r = await kept.get(k); if (r.error || r.still.error) kept.delete(k); if (k === phrase) draw(r);
  }
  const line = (x, say) => h('li', {}, h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.title), h('p', { class: 'small muted' }, [x.year, x.where, say(x)].filter(Boolean).join(' · ')));
  function draw(r) {
    if (r.error) return hold(box, h('h3', {}, HEAD), pick(), h('p', { class: 'small bad' }, `OpenAlex did not answer: ${why(r.error)}.`), again());
    const s = r.still, rate = share(r.n, r.of), times = x => `cited ${nf(x.cited)} ${x.cited === 1 ? 'time' : 'times'}`, more = Math.min(5, r.rows.length - most);
    hold(box, h('h3', {}, HEAD), pick(), h('p', {}, r.n ? h('b', {}, `Yes, ${papers(r.n)} of ${nf(r.of)}${rate ? `, or ${rate}` : ''}.`) : r.of ? `No. OpenAlex knows ${papers(r.of)} about “${phrase}” and marks none as retracted.` : `OpenAlex knows no paper about “${phrase}”.`),
      r.rows.length > 0 && h('div', { class: 'who-grid' },
        h('div', { class: 'stack' }, h('h4', {}, 'Retracted, the most cited first'), h('ol', {}, r.rows.slice(0, most).map(x => line(x, times))), more > 0 && h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => { most += 5; draw(r); } }, `Show ${more} more`))),
        h('div', { class: 'stack' }, h('h4', {}, `Still cite one of them, since ${r.from.slice(0, 4)}`), s.error ? [h('p', { class: 'small bad' }, `OpenAlex did not answer: ${why(s.error)}.`), again()] : s.n ? [h('p', { class: 'small' }, `${papers(s.n)} about “${phrase}”${s.n > 5 ? '. The most cited' : ''}:`), h('ol', {}, s.rows.slice(0, 5).map(x => line(x, x => `cites ${x.n} of them`)))] : h('p', { class: 'small' }, `No paper about “${phrase}”.`))),
      r.rows.length > 0 && h('p', { class: 'small muted' }, `The mark is OpenAlex’s, and it can be late or wrong, so open the paper before you judge it. A paper can cite a retracted one to warn about it.${r.n > r.rows.length ? ` The list on the right looks at the ${r.rows.length} most cited of the ${nf(r.n)}.` : ''}`));
  }
  if (kept.has(phrase)) ask(); else start(); return box;
}
