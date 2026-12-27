// The page of a coat that is not on its hanger: where to look, who may have left with it, and what to tell the guest. The rules are in missing.js.
import { h, fill } from '../assets/lib/dom.js';
import { trail } from './missing.js';

const PLACES = 8;
/** `d` is what the desk lends it: the state, the words, the buttons and the messages. */
export function seeker(d, i) {
  const { t, put, btn, lang, app, head, when, tel, thumb } = d, n = i.hanger, words = x => [x.kind, x.note].filter(Boolean).join(' · '), name = o => o[lang === 'el' ? 'el' : 'en'];
  const why = k => t('missWhy')[k], row = (num, first, second, end, id) => h('div', { class: 'call', 'data-id': id }, h('div', { class: 'nums' }, h('span', { class: 'n' }, num)), h('div', { class: 'who' }, h('div', {}, first), second && h('div', { class: 'small muted' }, second)), end);
  const reasons = l => { const s = l.join(', '); return s && s[0].toUpperCase() + s.slice(1); };
  const places = h('div', { class: 'panel coats' }), people = h('div', { class: 'panel coats' }), guests = h('div', { 'aria-live': 'polite' }), top = h('div', { class: 'stack' });
  const field = h('input', { type: 'text', autocomplete: 'off', maxlength: 80, placeholder: t('missTherePh'), oninput: () => who() });
  const who = () => {
    const r = trail(d.state(), i, field.value);
    fill(guests, r.who.length ? r.who.map(({ item: x, why: l, same, fit }) => row(x.hanger, [reasons([...l.map(why), fit.length ? put('missFit', { l: fit.map(name).join(', ') }) : same.length > 0 && put('missSame', { l: same.map(name).join(', ') })].filter(Boolean))],
      [x.name, x.phone && tel(x.phone), words(x), put('missOut', { t: when(x.out) })].filter(Boolean).join(' · '), x.phone ? h('div', { class: 'row' }, btn(t('missAsk'), () => d.write(x, 'swap'))) : h('span', { class: 'small muted' }, t(x.far ? 'farWho' : 'missNoNum')), x.id)) : h('p', { class: 'under' }, r.since ? put('missNobody', { n: r.since }) : t('missNone')));
  };
  const draw = () => {
    const now = d.state().items.find(x => x.id === i.id); if (now?.status !== 'active') return location.replace('#desk'); i = now; const r = trail(d.state(), i), note = [put('missNote', { n }), d.venue(), `${t('missTook')}: ${d.stamp(i.in)}`, words(i) && `${t('missLike')}: ${words(i)}`, i.lost && `${t('missSinceN')}: ${d.stamp(i.lost)}`].filter(Boolean).join('\n');
    const reach = h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'off' });
    fill(top, i.lost && h('div', { class: 'note warn', role: 'status' }, put('missSince', { t: when(i.lost) }), ' ', t('missKeep')), h('div', { class: 'panel stack' }, h('div', { class: 'row' }, i.shot && thumb(i), h('p', {}, [i.name, i.phone && tel(i.phone), words(i), put('missIn', { t: when(i.in) }), i.was && put('wasNo', { n: i.was })].filter(Boolean).join(' · '))),
      h('div', { class: 'row' }, btn(t('missFound'), () => d.found(i), i.lost ? 'primary' : ''), !i.lost ? btn(t('missMark'), () => { if (d.mark(i)) { draw(); if (i.phone) d.write(i, 'sorry', draw); } }, 'primary') : i.phone && btn(t('missTell'), () => d.write(i, 'sorry', draw)), btn(t('missCopy'), () => d.copy(note))),
      !i.phone && !i.far && h('form', { class: 'row', onsubmit: e => { e.preventDefault(); if (d.reach(i, reach.value)) draw(); } }, h('label', { class: 'f' }, t('missReach'), reach), h('button', { class: 'btn' }, t('missSave')))));
    fill(places, h('div', { class: 'coats-h' }, h('h2', { class: 'h3' }, t('missLook')), h('p', { class: 'small muted' }, put('missLookS', { n }))), r.look.slice(0, PLACES).map(p => row(p.n, reasons(p.why.map(why)), p.coats.length ? p.coats.map(x => `${put('missHangs', { t: when(x.in) })}${words(x) ? `: ${words(x)}` : ''}`).join(' · ') : t('missFree'))));
    who();
  };
  fill(people, h('div', { class: 'coats-h' }, h('h2', { class: 'h3' }, t('missWho')), h('p', { class: 'small muted' }, t('missWhoS'))), h('div', { class: 'under' }, h('label', { class: 'f' }, t('missThere'), field)), guests);
  fill(app, head(put('missH', { n })), h('div', { class: 'stack' }, top, places, people, h('div', { class: 'row' }, h('a', { class: 'btn', href: '#desk' }, t('desk'))))); draw(); return draw;
}
