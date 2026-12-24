// The panel "Is this everything?" under a search in Argus.
import { h, fill } from '../assets/lib/dom.js';
import { ERRORS, SOURCES, keyOf } from './engine.js';
import { add, bySource, counted, first, meant, namesOf, others, pass, saturation } from './deep.js';
import { again } from './learn.js';
import { hold } from './hold.js';

const kept = new Map(), nf = n => n.toLocaleString('en-US'), HEAD = 'Is this everything?', listed = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || ''), few = l => (l.length > 3 ? `${l.slice(0, 2).join(', ')} and ${l.length - 2} more` : listed(l)), name = id => SOURCES[id].name.replace(/ papers$/, '');
const END = { all: 'Read to the end', limit: 'Has more', loose: 'The rest no longer fits', error: 'Stopped answering' };
/**
 * m: the manifest of the search. page: at, when the search ran; results(), what is on the page; set(results, names, seen, rows) puts more there, seen being how many different pages were read and rows what each source gave; known(keys) remembers them; adopt(names) writes names into the subject.
 * Nothing is asked before the button is pressed.
 */
export function deepBox(m, page) {
  if (!m.phrases.length || !m.sources.length) return null;
  const id = `${m.name}|${page.at}`, S = kept.get(id) || { passes: [], rows: [], names: null, from: [], also: [], words: [], rest: new Map(), busy: '', stop: false }, box = h('div', { class: 'panel stack who deep' }), status = h('p', { class: 'small', role: 'status' }), subject = () => ({ ...m, also: S.also.filter(n => !m.phrases.includes(n)) }); kept.set(id, S);
  /** Reads some phrases everywhere and puts what fits on the page. */
  async function look(phrases, name) {
    S.busy = `Reading ${few(phrases.map(p => `“${p}”`))} in ${m.sources.length} ${m.sources.length === 1 ? 'source' : 'sources'}`; S.stop = false; S.live = new Map(); S.draw(); const M = subject();
    const r = await pass(M, phrases, { stop: () => S.stop, onRow: x => { S.live.set(`${x.id} ${x.phrase}`, x); S.tell(); }, onWait: (id, ms) => S.tell(`${name(id)} allows only a few searches a minute, so this waits ${Math.ceil(ms / 1000)} seconds for it.`) });
    const t = name && meant(page.results(), r.items, m.phrases, name, M), a = add(page.results(), t ? t.items : r.items, M); if (t?.left) S.rest.set(name, r.items); if (t?.words.length) S.words = t.words; S.rows.push(...r.rows); S.passes.push({ name, keys: a.keys, left: t?.left || 0 }); S.busy = ''; for (const x of r.items) S.all.add(keyOf(x.url)); page.set(a.results, M.also, S.all.size, S.rows); page.known(a.keys);
  }
  S.tell = said => { status.textContent = said || `${S.busy}. ${nf([...S.live.values()].reduce((s, x) => s + x.read, 0))} read so far.`; };
  async function start() {
    S.all = new Set(page.results().map(r => r.key)); S.passes = [{ name: null, keys: new Set(S.all) }]; const names = namesOf(m), done = look(m.phrases, null); const n = await names; S.names = n.names; S.from = n.from; S.lost = n.error; await done; for (const x of first(S.names)) { if (S.stop) break; S.also.push(x); await look([x], x); } S.draw();
  }
  /** The results under a name that seemed to speak of something else, after all. */
  function rest(x) { const M = subject(), a = add(page.results(), S.rest.get(x), M); S.rest.delete(x); S.passes = S.passes.map(p => (p.name === x ? { ...p, keys: a.keys, left: 0 } : p)); page.set(a.results, M.also, 0, S.rows); S.draw(x); }
  async function under(x) { if (S.busy || S.also.includes(x)) return; S.also.push(x); await look([x], x); S.draw(x); }
  function without(x) { S.also = S.also.filter(n => n !== x); S.rest.delete(x); S.passes = S.passes.filter(p => p.name !== x); S.rows = S.rows.filter(r => r.phrase !== x); const M = subject(); page.set(again(page.results(), M), M.also, 0, S.rows); S.draw(x); }

  const intro = () => h('div', { class: 'row between' }, h('div', {}, h('h3', {}, HEAD), h('p', { class: 'small muted' }, `A search reads the first ${m.perSource} results that each source has for each phrase. This reads on until a source has nothing more, then looks under the other names of the subject, and says how much was new each time.`)), h('button', { class: 'btn sm', type: 'button', onclick: start }, 'Keep looking'));
  const table = (head, rows, cls) => h('div', { class: 'tw' }, h('table', { class: cls }, h('thead', {}, h('tr', {}, head.map((x, i) => h('th', { class: i > 0 && i < 3 && 'num' }, x)))), h('tbody', {}, rows)));
  function say(l, offer) {
    const last = l.filter(p => p.name && p.found).at(-1), x = last && `“${last.name}”`, s = saturation(l), rows = bySource(S.rows, m.sources), more = rows.filter(r => r.end === 'limit').map(r => name(r.id)), lost = rows.filter(r => r.error);
    return [s === 'little' ? `${x} brought ${last.fresh ? `only ${nf(last.fresh)}` : 'nothing'} new out of ${nf(last.found)}, so one more name would bring little.` : s === 'more' ? `${x} still brought ${nf(last.fresh)} new out of ${nf(last.found)}, so there is probably more under names that are not here.` : s === 'some' ? `${x} brought ${nf(last.fresh)} new out of ${nf(last.found)}. One more name could still find something.` : offer.length ? 'Look under another name to see what these words miss.' : '',
      more.length ? `${listed(more)} ${more.length === 1 ? 'has' : 'have'} more than can be read here. A shorter time or a longer phrase reaches the rest.` : 'Every source that answered was read to its end.', lost.length ? `${listed(lost.map(r => `${name(r.id)} (${(ERRORS[r.error] || r.error).toLowerCase()})`))} did not answer everything.` : ''].filter(Boolean).join(' ');
  }
  S.draw = to => { draw(); if (to) box.querySelector(`[data-name="${CSS.escape(to)}"]`)?.focus(); };
  function draw() {
    if (!S.passes.length) return fill(box, intro()); const l = counted(S.passes), total = new Set(S.passes.flatMap(p => [...p.keys])).size, offer = (S.names || []).filter(x => !S.also.includes(x.name) && !m.phrases.includes(x.name)), own = h('input', { type: 'text', maxlength: 60, placeholder: 'Another name', 'aria-label': 'Another name of the subject' });
    if (S.busy) { S.tell(); hold(box, h('div', { class: 'row between' }, h('h3', {}, HEAD), h('button', { class: 'btn sm', type: 'button', onclick: e => { S.stop = true; e.currentTarget.disabled = true; } }, 'Stop')), h('div', { class: 'row' }, h('span', { class: 'spin' }), status)); return; }
    const pill = (x, on, more) => h('button', { class: 'pill', type: 'button', 'aria-pressed': on, 'data-name': x, title: on ? 'Take this name and its results out again' : 'Look under this name too', onclick: () => (on ? without(x) : under(x)) }, on ? x : `+ ${x}`, more && h('span', { class: 'muted' }, ` ${more}`));
    hold(box, h('div', {}, h('h3', {}, HEAD), h('p', {}, h('b', {}, `${nf(total)} results fit, ${nf(l[0].found)} of them were in the search itself. `), say(l, offer))),
      table(['Looked for', 'Fit', 'New', ''], l.map((p, i) => h('tr', {}, h('td', {}, i === 0 ? 'The search itself' : p.name ? [`“${p.name}”`, p.left > 0 && h('div', { class: 'small muted' }, `${nf(p.left)} more say little that the subject’s own results say, and may mean something else. `, h('button', { class: 'town', type: 'button', onclick: () => rest(p.name) }, 'Take them too'))] : 'The same words, read on'), h('td', { class: 'num' }, nf(p.found)), h('td', { class: 'num' }, nf(p.fresh)), h('td', {}, h('span', { class: 'part', style: `width:${Math.max(2, Math.round((100 * p.fresh) / Math.max(1, ...l.map(x => x.fresh))))}px`, 'aria-hidden': 'true' })))), 'passes'),
      h('div', { class: 'stack names' }, h('h4', {}, 'Other names'), h('p', { class: 'small muted' }, S.from.length && !S.also.length && !offer.length ? 'Wikipedia has an article about it and no other name for it. Write one if you know it.' : S.from.length ? `From the titles that lead to ${listed(S.from.map(x => `“${x}”`))} on Wikipedia, the ones that the article uses most first. Not every one means exactly the same${offer.some(x => x.short) ? ', and a short one can mean many things' : ''}.${S.words.length ? ` What is found under a name is compared with the subject’s own results, which often say ${listed(S.words.slice(0, 5))}.` : ''}` : S.lost ? `Wikipedia did not answer: ${(ERRORS[S.lost] || S.lost).toLowerCase()}. Write one if you know it.` : 'Wikipedia has no article with this title, so it knows no other name. Write one if you know it.'),
        h('div', { class: 'row' }, S.also.map(x => pill(x, true)), offer.map(x => pill(x.name, false))), h('form', { class: 'row', onsubmit: e => { e.preventDefault(); const x = own.value.replace(/["“”]/g, '').replace(/\s+/g, ' ').trim(); if (!x) return own.focus(); if (!others([...m.phrases, ...S.also], [x]).length) { status.textContent = `“${x}” finds the same pages as a phrase that is here already.`; return; } under(x); } }, own, h('button', { class: 'btn sm', type: 'submit' }, 'Look under it'), subject().also.length > 0 && m.phrases.length < 6 && h('button', { class: 'btn sm', type: 'button', onclick: () => page.adopt(subject().also) }, S.also.length > 1 ? 'Use these names in every search' : 'Use this name in every search')), status),
      h('details', { class: 'source' }, h('summary', {}, 'What each source has, and what was read'), table(['Source', 'Has', 'Read', 'Where it ended'], bySource(S.rows, m.sources).map(r => h('tr', {}, h('td', {}, name(r.id)), h('td', { class: 'num' }, r.of == null ? 'does not say' : nf(r.of)), h('td', { class: 'num' }, nf(r.read)), h('td', {}, r.error ? `${END[r.end]}. ${ERRORS[r.error] || r.error}` : END[r.end])))), h('p', { class: 'small muted' }, 'Counted over all names, so the same page can be in it twice. What these sources do not list is not counted anywhere here.'))); status.textContent = '';
  }
  draw(); return box;
}
