// The panel "Who is behind it?" under a search in Argus.
import { h, fill } from '../assets/lib/dom.js';
import { ERRORS } from './engine.js';
import { hold } from './hold.js';
import { when } from './past.js';
import { KINDS, since, who, works } from './who.js';

const kept = new Map(), nf = n => n.toLocaleString('en-US'), out = (href, ...kids) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, kids), why = e => (ERRORS[e] || e).toLowerCase();
/** m: the manifest of the search. Nothing is asked before the button is pressed. */
export function whoBox(m) {
  if (!m.phrases.length) return null; let phrase = m.phrases[0]; const box = h('div', { class: 'panel stack who' }), from = since().slice(0, 4);
  const pick = () => m.phrases.length > 1 && h('div', { class: 'pills', role: 'group', 'aria-label': 'Phrase' }, m.phrases.slice(0, 8).map(p => h('button', { class: 'pill', type: 'button', 'aria-pressed': p === phrase, onclick: () => { phrase = p; ask(); } }, p)));
  const start = () => fill(box, h('div', { class: 'row between' }, h('div', {}, h('h3', {}, 'Who is behind it?'), h('p', { class: 'small muted' }, `The people, institutions, journals and sites with the most papers and stories about “${phrase}” since ${from}.`)), h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Look them up')));
  async function ask() {
    const k = phrase, had = kept.get(k); if (!had) { hold(box, h('h3', {}, 'Who is behind it?'), pick(), h('div', { class: 'row', role: 'status' }, h('span', { class: 'spin' }), `Looking who writes about “${phrase}”`)); kept.set(k, who(phrase)); }
    const r = await kept.get(k); if (Object.values(r).some(x => x.error)) kept.delete(k); if (k === phrase) draw(r);
  }
  /** One line. The number opens what they wrote, inside the page. */
  function line(kind, x) {
    const more = h('div', { class: 'who-more', hidden: true }), unit = KINDS[kind].of; let asked = false;
    const open = async e => { const b = e.currentTarget; more.hidden = !more.hidden; b.setAttribute('aria-expanded', String(!more.hidden)); if (asked || more.hidden) return; asked = true; fill(more, h('span', { class: 'spin' })); const r = await works(phrase, kind, x.id); if (r.error) { asked = false; return fill(more, h('p', { class: 'small bad' }, `OpenAlex did not answer: ${why(r.error)}. Close this and open it again.`)); }
      fill(more, h('ul', {}, r.rows.map(w => h('li', {}, out(w.url, w.title), h('span', { class: 'small muted' }, ` ${when({ date: w.date, sources: ['openalex'] })}${w.cited ? `, cited ${nf(w.cited)} ${w.cited === 1 ? 'time' : 'times'}` : ''}`)))), r.of > r.rows.length && h('p', { class: 'small muted' }, `The ${r.rows.length} newest of ${nf(r.of)}.`)); };
    const name = kind === 'sites' ? out('https://' + x.id, x.name) : out(x.orcid || `https://openalex.org/${x.id}`, x.name);
    return h('li', {}, h('div', { class: 'row between' }, h('span', {}, name, x.at && h('span', { class: 'small muted' }, ` ${x.at}`)), kind === 'sites' ? h('span', { class: 'small muted' }, `${nf(x.n)} ${unit}, ${nf(x.points)} points`) : h('button', { class: 'pill', type: 'button', 'aria-expanded': 'false', 'aria-label': `${x.n} ${unit} by ${x.name}`, onclick: open }, `${nf(x.n)} ${unit}`)), more);
  }
  function draw(r) {
    hold(box, h('h3', {}, 'Who is behind it?'), pick(), h('div', { class: 'who-grid' }, Object.entries(KINDS).map(([id, k]) => { const x = r[id] || { error: 'bad_response' }; return h('div', { class: 'stack' }, h('h4', {}, k.name), x.error ? h('p', { class: 'small bad' }, `${k.source} did not answer: ${why(x.error)}.`) : !x.rows.length ? h('p', { class: 'small' }, k.none) : h('ol', {}, x.rows.map(q => line(id, q)))); })), Object.values(r).some(x => x.error) && h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Ask again')),
      h('p', { class: 'small muted' }, [r.people?.of != null && `${nf(r.people.of)} papers`, r.sites?.of != null && `${nf(r.sites.of)} stories`].filter(Boolean).join(' and '), ` since ${from} say “${phrase}”. Most papers does not mean the best ones. OpenAlex sorts papers by name on its own, so two people with one name can stand on one line.`));
  }
  if (kept.has(phrase)) ask(); else start(); return box;
}
