// A page that is drawn again by itself puts new fields and links in place of the old ones. What somebody was using goes over to the new one: the keyboard, the text and the place in it.
const FIELD = /^(INPUT|SELECT|TEXTAREA)$/, plain = t => (t || '').replace(/[\d.,%$−+-]+/g, '#').trim(), raw = tag => Object.getOwnPropertyDescriptor(tag === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value');
/** What a field, a link or a button is called, without the numbers in it, because those are what changes. Two of one name are told apart by their order. */
export const called = e => [e.tagName, e.type, e.id || (FIELD.test(e.tagName) ? e.name || e.getAttribute('aria-label') || plain(e.labels?.[0]?.textContent) || e.placeholder : `${plain(e.getAttribute('aria-label') || e.textContent)} ${e.getAttribute('href') || ''}`)].join('|');
/** Writes into `to` the text that stood in `from`, as if it had been typed there, with the same part of it selected. */
function rewrite(from, to) {
  if (!/^(INPUT|TEXTAREA)$/.test(from.tagName) || /^(checkbox|radio|file|button|submit|range)$/.test(from.type)) return; const p = raw(from.tagName), text = p.get.call(from);
  if (p.get.call(to) !== text) { p.set.call(to, text); to.dispatchEvent(new Event('input', { bubbles: true })); } try { to.setSelectionRange(from.selectionStart, from.selectionEnd); } catch { /* a field for numbers has no selection */ }
}
/** Watches the pages in `main`. Gives a function to call when one of them begins to draw itself again: for `ms` from then on what is in use is taken over. Another page or a form that is sent ends that. */
export function holder(main, ms = 60e3) {
  let held = null, until = 0; const same = (e, name, panel) => [...panel.getElementsByTagName(e.tagName)].filter(x => called(x) === name), end = () => { until = 0; };
  addEventListener('focusin', ({ target: e }) => { const panel = e.closest?.('[data-panel]'), name = panel && called(e); held = panel && { e, panel, name, n: same(e, name, panel).indexOf(e), part: e.closest('section[id]')?.id }; });
  addEventListener('focusout', ({ target: e }) => setTimeout(() => { if (held?.e === e && e.isConnected && document.activeElement !== e) held = null; }));
  addEventListener('pointerdown', () => { if (held && !held.e.isConnected) held = null; }); addEventListener('hashchange', end); addEventListener('submit', end);
  new MutationObserver(() => {
    if (!held || Date.now() > until || held.e.isConnected || ![document.body, main, null].includes(document.activeElement)) return;
    const { e, panel, name, n, part } = held, l = same(e, name, panel), box = part && document.getElementById(part);
    // A link that is gone leaves the keyboard in the picture or section where it stood.
    const to = FIELD.test(e.tagName) ? l[n] : l[Math.min(n, l.length - 1)] || (box && panel.contains(box) && box.querySelector('a[href], button')); if (!to || !to.getClientRects().length) return;
    if (e.getAttribute('tabindex') === '-1') to.tabIndex = -1; to.focus({ preventScroll: true }); if (l.includes(to)) rewrite(e, to);
  }).observe(main, { childList: true, subtree: true });
  return () => { until = Date.now() + ms; };
}
