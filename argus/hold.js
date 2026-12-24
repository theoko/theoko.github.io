// Draws a part of the page again and gives the focus back to the button in the same place, or to the part itself. Without it the keyboard would start from the top of the page after every press.
// A row that was moved to the side stays where it was. Safari gives no focus to a button that is tapped, so there the tapped one would be out of sight.
import { fill } from '../assets/lib/dom.js';
export function hold(host, ...kids) {
  const rows = () => [...host.querySelectorAll('[role=group]')].map(e => [e.getAttribute('aria-label'), e]), side = new Map(rows().map(([k, e]) => [k, e.scrollLeft]));
  const now = document.activeElement, had = host.contains(now), at = [...host.querySelectorAll('button')].indexOf(now); fill(host, kids); for (const [k, e] of rows()) if (side.get(k)) e.scrollLeft = side.get(k); if (!had) return; const b = host.querySelectorAll('button')[at];
  if (b) b.focus(); else { host.tabIndex = -1; host.focus({ preventScroll: true }); }
}
