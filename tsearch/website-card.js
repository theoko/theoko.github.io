// The official website of what a page is about: the card for a search that asks for it, and the button beside the results. The address stands in the large index and comes from Wikidata.
import { h } from '../assets/lib/dom.js';
import { plainly } from './website.js';

const ext = { target: '_blank', rel: 'noopener' }, bare = t => t.replace(/\s*\([^)]*\)$/, '');
/** The card. d: the page, with its `site`. enter: the search was for a place to sign in. */
export const websiteCard = (d, { enter = false } = {}, el = false) => h('div', { class: 'overview fact', lang: el ? 'el' : 'en' }, h('div', { class: 'ov-label' }, el ? 'Επίσημος ιστότοπος' : 'Official website'), h('p', { class: 'fact-of' }, bare((el && d.e) || d.t)), h('p', { class: 'fact-is' }, h('a', { href: d.site, ...ext }, plainly(d.site))),
  h('div', { class: 'ov-note' }, enter && (el ? 'Η σύνδεση γίνεται στον ίδιο τον ιστότοπο. ' : 'You sign in on the website itself. '), el ? 'Η διεύθυνση είναι από τα ' : 'The address is from ', h('a', { href: 'https://www.wikidata.org/', ...ext }, 'Wikidata'), el ? ' (CC0), όπου την γράφουν εθελοντές. Το tSearch δεν άνοιξε τον ιστότοπο.' : ' (CC0), where volunteers keep it. tSearch has not opened the website.'));
/** Adds the button to the panel about a page, once. */
export function sited(box, d, el = false) {
  const acts = d.site && box?.querySelector('.acts'); if (!acts || acts.querySelector('.website')) return box;
  acts.prepend(h('a', { class: 'btn sm website', href: d.site, title: plainly(d.site), ...ext }, el ? 'Επίσημος ιστότοπος' : 'Official website')); box.querySelector('.ov-note')?.append(el ? ' Η διεύθυνση του ιστοτόπου είναι από τα Wikidata.' : ' The address of the website is from Wikidata.'); return box;
}
