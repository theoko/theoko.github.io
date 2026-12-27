// The cards with what stands on the shelves: what people answered to the same question, and a procedure of the Greek state with its cost, its time and its papers.
import { h, safeUrl } from '../assets/lib/dom.js';
import { nf } from './chrome.js';
import { Shelves } from './shelves.js';
const ext = { target: '_blank', rel: 'noopener' }, shelves = new Shelves(), host = url => new URL(url).hostname.replace(/^www\./, ''), votes = n => `${nf(n)} ${n === 1 ? 'vote' : 'votes'}`, year = t => (t ? new Date(t * 1000).getUTCFullYear() : null), link = (url, ...t) => h('a', { href: safeUrl(url), ...ext }, ...t);
const licence = () => link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA');
/** { hits, of } as Shelves.search() gives it. `pieces`: how the page marks the words of the search in a text. */
function questions({ hits: [first, ...more], of }, pieces) {
  const about = x => [host(x.url), x.votes > 0 && votes(x.votes), year(x.time)].filter(Boolean).join(', ');
  return h('div', { class: 'overview shelf', lang: 'en' }, h('div', { class: 'ov-label' }, 'People answered this'), h('h2', { class: 'asked' }, link(first.url, first.t)), h('div', { class: 'ov-text' }, pieces(first.b)), h('div', { class: 'ov-note' }, about(first)),
    more.length > 0 && h('div', { class: 'also' }, more.map(x => link(x.url, h('b', {}, x.t), h('span', {}, about(x))))),
    h('div', { class: 'ov-note' }, `The beginning of the best rated answer, from ${nf(of.pages)} questions on `, link('https://stackexchange.com/', 'Stack Exchange'), of.at && ` as of ${of.at.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, '. Nobody else checked it. Its writer is named behind the link. ', licence(), '.'));
}
/** The lines that the register has about a procedure: "Κόστος: 80 €". */
const facts = g => (g || '').split('\n').map(l => /^([^:]{2,20}): (.+)$/.exec(l)).filter(Boolean).map(([, k, v]) => [k, v]);
function state({ hits: [first, ...more], of }, pieces) {
  return h('div', { class: 'overview shelf', lang: 'el' }, h('div', { class: 'ov-label' }, 'Από το Δημόσιο'), h('h2', { class: 'asked' }, link(first.url, first.t)), h('div', { class: 'ov-text' }, pieces(first.b)),
    h('dl', { class: 'facts' }, facts(first.g).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, /^https:/.test(v) ? link(v, host(v)) : v)))),
    more.length > 0 && h('div', { class: 'also' }, h('div', { class: 'rel-h' }, 'Σχετικές διαδικασίες'), more.map(x => link(x.url, h('b', {}, x.t)))),
    h('div', { class: 'ov-note' }, `Όπως τα γράφει το `, link('https://mitos.gov.gr/', 'Εθνικό Μητρώο Διοικητικών Διαδικασιών'), of.at && `, στις ${of.at.toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' })}`, '. Πριν ξεκινήσεις, δες εκεί αν άλλαξε κάτι. ', licence(), '.'));
}
export const shelfCard = (x, pieces = t => t) => (x.name === 'public' ? state : questions)(x, pieces);
export const ask = q => shelves.search(q);
