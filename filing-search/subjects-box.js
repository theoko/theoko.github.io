// The part of the page that shows what a report says about the subjects of subjects.js. It is drawn when somebody opens it.
import { h, fill, download } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { marks, overview, overviewTable } from './subjects.js';

const nf = n => n.toLocaleString('en-US'), SAYS = { so: '', none: 'says there is none, or that all is well', could: 'could happen' }, FIRST = 6;
/** What stays open when the page draws itself again, as it does with every letter of the phrase. */
const seen = { open: false, subjects: new Set(), all: new Set(), fresh: false }, worked = new WeakMap();
function worksOut(doc, old) { const k = worked.get(doc) || new Map(); worked.set(doc, k); if (!k.has(old)) k.set(old, overview(doc, old)); return k.get(old); }

/** "Dividends (3): 1 says there is none, 2 new". */
const title = (x, old) => { const more = [x.none && `${nf(x.none)} ${x.none === 1 ? 'says' : 'say'} there is none or all is well`, x.could && `${nf(x.could)} on what could happen`, old && x.fresh && `${nf(x.fresh)} new`].filter(Boolean).join(', '); return `${x.name} (${nf(x.list.length)})${more && ': '}${more}`; };
const sentence = (x, y) => h('div', { class: 'panel stack', style: 'gap:10px' }, h('p', {}, marks(x.id, y.s).map(([t, on]) => (on ? h('mark', {}, t) : t))), h('div', { class: 'row small', style: 'gap:6px 8px' }, y.head && h('span', { class: 'muted' }, y.head), y.fresh && h('span', { class: 'tag' }, 'new'), SAYS[y.how] && h('span', { class: 'tag' }, SAYS[y.how])));

/** A closed part with the subjects of `doc`. `old` is the report before of the same company, { doc, period }, when that is open too. */
export function subjectsBox(doc, old = null) {
  const o = worksOut(doc, old?.doc || null), body = h('div', { class: 'stack', style: 'margin-top:8px' });
  if (!o.got.length) return h('p', { class: 'muted small' }, `This text says nothing about ${nf(o.silent.length)} subjects that people read a report for, from impairments to dividends.`);
  const of = x => (seen.fresh && old ? x.list.filter(y => y.fresh) : x.list), box = h('input', { type: 'checkbox', checked: seen.fresh, onchange: () => { seen.fresh = box.checked; put(); } });
  const subject = x => {
    const l = of(x), inside = h('div', { class: 'stack', style: 'margin-top:8px' }), write = () => { const most = seen.all.has(x.id) ? l.length : FIRST; fill(inside, l.slice(0, most).map(y => sentence(x, y)), l.length > most && h('button', { class: 'btn sm', type: 'button', onclick: () => { seen.all.add(x.id); write(); } }, `Show all ${nf(l.length)}`)); };
    const d = h('details', { open: seen.subjects.has(x.id), ontoggle: () => { seen.subjects[d.open ? 'add' : 'delete'](x.id); if (d.open && !inside.childNodes.length) write(); } }, h('summary', {}, title(x, old)), inside); if (d.open) write(); return d;
  };
  const put = () => { const l = o.got.filter(x => of(x).length); fill(body,
    h('p', { class: 'muted small' }, 'Sentences by subject, for when you do not know which phrase to look for. It goes by words: it does not know what matters, and it misses a subject that is told in other words. Tables are left out.', old && ` New means that nothing like the sentence stands in the report of ${old.period}.`),
    h('div', { class: 'row between' }, old ? h('label', { class: 'check' }, box, 'Only what is new') : h('span'), h('button', { class: 'btn sm', type: 'button', onclick: () => download('filing-subjects.csv', toCsv(overviewTable(o)), 'text/csv') }, 'Save as a spreadsheet')),
    [...new Set(l.map(x => x.group))].map(g => [h('h3', { 'aria-level': '2' }, g), l.filter(x => x.group === g).map(subject)]), !l.length && h('p', {}, 'No sentence of these subjects is new.'),
    o.silent.length > 0 && h('p', { class: 'muted small' }, `Nothing found about: ${o.silent.join('; ')}.`)); };
  const fresh = o.got.filter(x => x.fresh).length, top = [...o.got].sort((a, b) => b.fresh - a.fresh || b.so - a.so).slice(0, 2).map(x => x.name), d = h('details', { open: seen.open, ontoggle: () => { seen.open = d.open; if (d.open && !body.childNodes.length) put(); } }, h('summary', {}, `What else stands in it: ${nf(o.got.length)} ${o.got.length === 1 ? 'subject' : 'subjects'}${old && fresh ? `, ${nf(fresh)} with something new` : ''} (${top.join('; ')}${o.got.length > top.length ? '; …' : ''})`), body);
  if (seen.open) put(); return d;
}
