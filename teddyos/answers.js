// The answer itself, above what the search finds: sums, units, dates, name days, first aid and the other lists that tSearch keeps. What teddyOS shows here is worked out on this computer. A question whose answer is a number of this moment, such as the weather, is asked of a service, so teddyOS does not ask: it says that tSearch will.
import { h } from '../assets/lib/dom.js';
import { card } from '../tsearch/cards.js';
import { instant } from '../tsearch/instant.js';

/** The kinds of answers that need no service. Files of this site may be read for them, and those requests say nothing about the question. */
export const HERE = new Set('animal basic bench champions chance clocks club days dayoff easter emergency food fuel gadget handy moon nameday names on paint planet press prize release service sign span sum timer turn unit'.split(' '));
/** Whether tSearch answers this itself: 'here' without a service, 'there' with one, '' when it is a search like any other. */
export function known(query, today) { const a = instant(query, today); return !a || a.kind === 'tour' || a.loose || a.guess ? '' : HERE.has(a.kind) ? 'here' : a.kind === 'recipe' && !a.sure ? '' : 'there'; }
const DRESS = { 'ov-label': 'part', 'in-big': 'read big', 'in-say': 'say', 'in-note': 'say small', 'in-word': 'say' };
/** The card of tSearch in the clothes of this page, or null. */
export function answer(query, go, live) {
  const c = card(query, go, live); if (!c) return null; const el = c.el; el.className = 'told';
  const dress = root => { for (const x of root.querySelectorAll(Object.keys(DRESS).map(k => '.' + k).join(','))) { const was = Object.keys(DRESS).find(k => x.classList.contains(k)); x.className = DRESS[was]; } for (const b of root.querySelectorAll('.linkish,.kg-chip')) b.className = 'btn sm'; for (const b of el.querySelectorAll('button,input,select,textarea')) if (!b.closest('.say,.read,.pad,.part')) { const pad = h('div', { class: 'pad' }); b.replaceWith(pad); pad.append(b); } }; dress(el);
  new MutationObserver(() => dress(el)).observe(el, { childList: true, subtree: true }); return el;
}
