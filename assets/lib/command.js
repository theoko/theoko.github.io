// A command to copy, on the pages that say how to connect a program to Claude.
import { h } from './dom.js';
/** A command with a button that copies it. Where copying is not allowed, the text gets selected instead. */
export function command(s) {
  const code = h('pre', { tabindex: 0 }, s), b = h('button', { class: 'btn sm', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(s); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(code); b.textContent = 'Selected'; } setTimeout(() => { b.textContent = 'Copy'; }, 1600); } }, 'Copy');
  return h('div', { class: 'stack' }, code, h('div', { class: 'row' }, b));
}
