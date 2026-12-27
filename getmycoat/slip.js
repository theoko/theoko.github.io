// The ticket on paper, for a guest without a phone. The upper part goes to the guest, the lower one stays with the coat. It fits receipt paper of 58 or 80 mm and any other paper. No phone number and no name is printed, and no price, because it is no receipt.
import { h } from '../assets/lib/dom.js';

/** What stands on the paper: { venue, title, no, numbers, taken, pieces, show, by, stubs }. `coats` are all the coats of the ticket, `g` the words of the guest's language. */
export function onPaper(coats, venue, g, until = '') {
  const when = ms => new Date(ms).toLocaleString(g.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', numberingSystem: 'latn' }), pieces = coats.reduce((n, c) => n + (c.pieces || 1), 0);
  return { venue: venue || '', title: g.ticket, no: g.no, numbers: coats.map(c => c.hanger), taken: `${g.taken}: ${when(Math.min(...coats.map(c => c.in)))}`, pieces: pieces > coats.length ? `${g.pieces}: ${pieces}` : '', show: g.show, by: until ? g.by.replace('{h}', until) : '', stubs: coats.map(c => ({ hanger: c.hanger, at: c.in, pieces: c.pieces || 1, what: [c.kind, c.note].filter(Boolean).join(', ') })) };
}

const STYLE = `@page{margin:3mm}@media screen{.slip{display:none!important}}@media print{body.slipping>*:not(.slip){display:none!important}.slip{display:block;width:100%;max-width:72mm;color:#000;background:#fff;font:400 10pt/1.35 Inter,system-ui,sans-serif;text-align:center}.slip p{margin:0 0 1.5mm}.slip b{display:block;font-weight:800;font-size:40pt;line-height:1.05;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.slip b.many{font-size:24pt}.slip .qr{width:60%;max-width:40mm;margin:2mm auto;padding:0;border:0;border-radius:0;box-shadow:none;background:#fff}.slip .qr svg{display:block;width:100%;height:auto}.slip .strong{font-weight:700;font-size:12pt}.slip .stub{margin-top:4mm;padding-top:4mm;border-top:1px dashed #000;break-inside:avoid}}`;
let made = null; const clear = () => { made?.remove(); made = null; document.body.classList.remove('slipping'); };
/** Prints one ticket. `code` draws its QR code. Nothing else of the page is on the paper, and nothing of it stays in the page. */
export function printSlip({ coats, venue, until, g, code, desk, stays }) {
  clear(); const p = onPaper(coats, venue, g, until), at = ms => new Date(ms).toLocaleString(desk, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  made = h('div', { class: 'slip', 'aria-hidden': 'true' }, h('style', {}, STYLE), h('div', { dir: g.rtl ? 'rtl' : 'ltr' }, p.venue && h('p', { class: 'strong', dir: 'auto' }, p.venue), h('p', {}, p.title), h('p', {}, p.no), h('b', { class: p.numbers.length > 1 && 'many' }, p.numbers.join(', ')), code(), h('p', {}, p.taken), p.pieces && h('p', {}, p.pieces), h('p', { class: 'strong' }, p.show), p.by && h('p', {}, p.by)),
    p.stubs.map(s => h('div', { class: 'stub' }, h('p', {}, stays), h('b', {}, s.hanger), h('p', {}, at(s.at), s.pieces > 1 && ` · ×${s.pieces}`), s.what && h('p', { dir: 'auto' }, s.what))));
  document.body.append(made); document.body.classList.add('slipping'); print();
}
/** Prints a label for a thing: its number large, and below it what it is. */
export function printLabel({ venue, title, no, lines }) { clear(); made = h('div', { class: 'slip', 'aria-hidden': 'true' }, h('style', {}, STYLE), venue && h('p', { class: 'strong', dir: 'auto' }, venue), h('p', {}, title), h('b', {}, no), lines.filter(Boolean).map(l => h('p', { dir: 'auto' }, l))); document.body.append(made); document.body.classList.add('slipping'); print(); }
if (typeof addEventListener === 'function') { addEventListener('afterprint', () => setTimeout(clear, 500)); addEventListener('hashchange', clear); }
