// The panel "What is it built on?" under a search in Argus.
import { h, fill } from '../assets/lib/dom.js';
import { ERRORS } from './engine.js';
import { hold } from './hold.js';
import { roots } from './roots.js';

const kept = new Map(), nf = n => n.toLocaleString('en-US'), why = e => (ERRORS[e] || e).toLowerCase(), HEAD = 'What is it built on?';
/** m: the manifest of the search. state(url) says 'found', 'kept' or ''. keep(work) puts a work among the kept results or takes it out again. Nothing is asked before the button is pressed. */
export function rootsBox(m, { state, keep }) {
  if (!m.phrases.length) return null; let phrase = m.phrases[0]; const box = h('div', { class: 'panel stack who' });
  const pick = () => m.phrases.length > 1 && h('div', { class: 'pills', role: 'group', 'aria-label': 'Phrase' }, m.phrases.slice(0, 8).map(p => h('button', { class: 'pill', type: 'button', 'aria-pressed': p === phrase, onclick: () => { phrase = p; ask(); } }, p)));
  const start = () => fill(box, h('div', { class: 'row between' }, h('div', {}, h('h3', {}, HEAD), h('p', { class: 'small muted' }, `The works that papers about “${phrase}” cite most, and newer papers on the same ground that never say “${phrase}”.`)), h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Look them up')));
  async function ask() {
    const k = phrase; if (!kept.has(k)) { hold(box, h('h3', {}, HEAD), pick(), h('div', { class: 'row', role: 'status' }, h('span', { class: 'spin' }), `Reading what papers about “${phrase}” cite`)); kept.set(k, roots(phrase)); }
    const r = await kept.get(k); if (r.error || r.missed.error) kept.delete(k); if (k === phrase) draw(r);
  }
  const line = (x, say) => { const b = h('button', { class: 'pill', type: 'button', 'aria-label': `Keep ${x.title}` }), show = () => { const on = state(x.url) === 'kept'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Kept' : 'Keep'; }; b.onclick = () => { keep(x); show(); }; show();
    return h('li', {}, h('div', { class: 'row between', style: 'flex-wrap:nowrap;align-items:flex-start' }, h('div', { style: 'min-width:0' }, h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.title), h('p', { class: 'small muted' }, [x.year, say(x), state(x.url) === 'found' && 'among your results'].filter(Boolean).join(' · '))), b)); };
  function draw(r) {
    if (r.error) return hold(box, h('h3', {}, HEAD), pick(), h('p', { class: 'small bad' }, `OpenAlex did not answer: ${why(r.error)}.`), h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Ask again')));
    const few = !r.rows.length, m = r.missed;
    hold(box, h('h3', {}, HEAD), pick(), few ? h('p', { class: 'small' }, r.of ? `${nf(r.of)} ${r.of === 1 ? 'paper says' : 'papers say'} “${phrase}”, and no work is cited by three of them.` : `No paper of the last five years says “${phrase}”.`) : h('div', { class: 'who-grid' },
      h('div', { class: 'stack' }, h('h4', {}, 'What everyone cites'), h('ol', {}, r.rows.map(x => line(x, x => `cited by ${x.n} of ${r.lists}${x.own < 0.1 ? ', mostly known for other things' : ''}`)))),
      h('div', { class: 'stack' }, h('h4', {}, `Same ground, without the words`), m.error ? [h('p', { class: 'small bad' }, `OpenAlex did not answer: ${why(m.error)}.`), h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Ask again'))] : m.length ? h('ol', {}, m.map(x => line(x, x => `shares ${x.n} of these works`))) : h('p', { class: 'small' }, `No paper since ${r.from.slice(0, 4)} cites three of these works without saying “${phrase}”.`))),
      !few && h('p', { class: 'small muted' }, `Read from the references of ${r.lists} papers that OpenAlex ranks first, out of ${nf(r.of)} of the last five years. Much cited does not mean right. The second list holds papers since ${r.from.slice(0, 4)} whose title and summary do not say “${phrase}”: your search cannot find them, and their titles may show another name for the subject.`));
  }
  if (kept.has(phrase)) ask(); else start(); return box;
}
