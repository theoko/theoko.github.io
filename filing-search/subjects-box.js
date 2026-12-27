// The part of the page that shows what a report says about the subjects of subjects.js. Each subject is drawn when somebody opens it.
import { h, fill, download } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { marks, overview, overviewTable } from './subjects.js';
const nf = n => n.toLocaleString('en-US'), SAYS = { so: '', none: 'says there is none, or that all is well', could: 'could happen' }, FIRST = 6;
/** What stays open when the page draws itself again, as it does with every letter of the phrase. */
const seen = { subjects: new Set(), all: new Set(), fresh: false, silent: false }, worked = new WeakMap();
export { worksOut as overviewOf };
function worksOut(doc, old) { const k = worked.get(doc) || new Map(); worked.set(doc, k); if (!k.has(old)) k.set(old, overview(doc, old)); return k.get(old); }
/** Has a subject open, with all of its sentences, the next time that the page draws itself. */
export const openSubject = id => { seen.subjects.add(id); seen.all.add(id); seen.fresh = false; };
/** "Dividends (3)", under it "1 says there is none or all is well", and at the end of the line "2 new". */
const title = (x, old) => { const more = [x.none && `${nf(x.none)} ${x.none === 1 ? 'says' : 'say'} there is none or all is well`, x.could && `${nf(x.could)} on what could happen`].filter(Boolean).join(', '); return [h('span', {}, `${x.name} (${nf(x.list.length)}) `, more && h('small', {}, more)), old && x.fresh > 0 && [' ', h('b', {}, `${nf(x.fresh)} new`)]]; };
const sentence = (x, y) => h('div', { class: 'gone', tabindex: -1 }, h('p', {}, marks(x.id, y.s).map(([t, on]) => (on ? h('u', {}, t) : t))), h('small', {}, [y.fresh && 'new', SAYS[y.how]].filter(Boolean).map(t => [h('b', {}, t), ' · ']), y.head));
/** The section with the subjects of `doc`. `old` is the report before of the same company, { doc, period }, when that is open too. */
export function subjectsBox(doc, old = null) {
  const o = worksOut(doc, old?.doc || null), body = h('div', { class: 'folds' }), part = (...kids) => h('section', { class: 'part', id: 'subjects' }, h('div', {}, h('h2', {}, 'What else it says'), kids), body), silent = `${o.silent.join('; ')}.`;
  if (!o.got.length) { fill(body, h('p', {}, 'Nothing found about: ', silent)); return part(h('p', {}, `This text says nothing about ${nf(o.silent.length)} subjects that people read a report for, from impairments to dividends.`)); }
  const of = x => (seen.fresh && old ? x.list.filter(y => y.fresh) : x.list), box = h('input', { type: 'checkbox', checked: seen.fresh, onchange: () => { seen.fresh = box.checked; put(); } });
  const subject = x => {
    const l = of(x), inside = h('div', {}), write = () => { const most = seen.all.has(x.id) ? l.length : FIRST; fill(inside, l.slice(0, most).map(y => sentence(x, y)), l.length > most && h('button', { class: 'btn', type: 'button', onclick: () => { seen.all.add(x.id); write(); inside.children[most].focus({ preventScroll: true }); } }, `Show all ${nf(l.length)}`)); };
    const d = h('details', { id: `subject-${x.id}`, open: seen.subjects.has(x.id), ontoggle: () => { seen.subjects[d.open ? 'add' : 'delete'](x.id); if (d.open && !inside.childNodes.length) write(); } }, h('summary', {}, title(x, old)), inside); if (d.open) write(); return d;
  };
  const put = () => { const l = o.got.filter(x => of(x).length); fill(body, [...new Set(l.map(x => x.group))].map(g => [h('h3', {}, g), l.filter(x => x.group === g).map(subject)]), !l.length && h('p', {}, 'No sentence of these subjects is new.'), o.silent.length > 0 && h('details', { class: 'none', open: seen.silent, ontoggle: e => { seen.silent = e.target.open; } }, h('summary', {}, `Nothing found about ${nf(o.silent.length)} ${o.silent.length === 1 ? 'subject' : 'subjects'}`), h('div', {}, h('p', {}, silent)))); };
  const fresh = o.got.filter(x => x.fresh).length; put();
  return part(h('p', {}, `For when you do not know what to look for. The report has something about ${nf(o.got.length)} of ${nf(o.got.length + o.silent.length)} subjects that people read one for${old && fresh ? `, and something new about ${nf(fresh)}` : ''}.`), h('p', {}, 'It goes by words. It does not know what matters, and it misses a subject that is told in other words. Tables are left out.', old && ` New means that nothing like the sentence stands in the report of ${old.period}.`),
    old && h('label', { class: 'check' }, box, 'Only what is new'), h('button', { class: 'btn', type: 'button', onclick: () => download('filing-subjects.csv', toCsv(overviewTable(o)), 'text/csv') }, 'Save as a spreadsheet', h('span', { class: 'vh' }, ', the subjects')));
}
