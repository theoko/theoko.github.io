// The card with what people answered to the same question.
import { h } from '../assets/lib/dom.js';
import { nf } from './chrome.js';
import { People } from './people.js';
const ext = { target: '_blank', rel: 'noopener' }, people = new People(), host = url => new URL(url).hostname, votes = n => `${nf(n)} ${n === 1 ? 'vote' : 'votes'}`;
const year = t => (t ? new Date(t * 1000).getUTCFullYear() : null);
/** { hits, of } as People.search() gives it. `pieces`: how the page marks the words of the search in a text. */
export function peopleCard({ hits: [first, ...more], of }, pieces = t => t) {
  const about = x => [host(x.url), x.votes > 0 && votes(x.votes), year(x.time)].filter(Boolean).join(', ');
  return h('div', { class: 'overview people', lang: 'en' }, h('div', { class: 'ov-label' }, 'People answered this'), h('h2', { class: 'asked' }, h('a', { href: first.url, ...ext }, first.t)), h('div', { class: 'ov-text' }, pieces(first.b)), h('div', { class: 'ov-note' }, about(first)),
    more.length > 0 && h('div', { class: 'also' }, more.map(x => h('a', { href: x.url, ...ext }, h('b', {}, x.t), h('span', {}, about(x))))),
    h('div', { class: 'ov-note' }, `The beginning of the best rated answer, from ${nf(of.pages)} questions on `, h('a', { href: 'https://stackexchange.com/', ...ext }, 'Stack Exchange'), of.at && ` as of ${of.at.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, '. Nobody else checked it. Its writer is named behind the link. ', h('a', { href: 'https://creativecommons.org/licenses/by-sa/4.0/', ...ext }, 'CC BY-SA'), '.'));
}
export const ask = q => people.search(q);
