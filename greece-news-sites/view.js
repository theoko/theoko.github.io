// The part of the page for one site, and for two or more next to each other. site.js finds the numbers, this file draws them.
import { h, download, safeUrl } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { dataTable } from '../assets/lib/table.js';
import { GROUPS, SUBJECTS, groupName } from './logic.js';
import { MOST, byMonth, find, higher, near, spread, standing, stretches, versus } from './site.js';

const nf = n => n.toLocaleString('en-US'), many = (n, one) => `${nf(n)} ${n === 1 ? one : one + 's'}`, first = s => s[0].toUpperCase() + s.slice(1);
const named = m => new Date(m + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const place = p => (/Aegean|Islands|Peloponnese/.test(p) ? 'the ' : '') + p;
/** "top 1,000", "not in the report", or "not read" for a month that did not load. */
const group = g => (g === null ? 'not read' : groupName(g));
/** What the order says, in words. Sites with the same numbers share a place. */
const spot = s => `${nf(s.n)} of ${nf(s.all)}${s.same ? ', shared' : ''}`;
const metric = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
const outside = r => h('a', { href: safeUrl('https://' + r.domain), rel: 'noopener' }, r.name);

/** One sentence about two sites. */
export function told(a, b) {
  const v = versus(a, b), top = higher(a, b), [x, y] = top === b ? [b, a] : [a, b], [over, under] = top === b ? [v.under, v.over] : [v.over, v.under];
  if (!v.read) return `No month was read for both ${a.name} and ${b.name}.`;
  const months = v.same === v.read ? `In all ${v.read} months the two were in the same group${top && x.world !== y.world ? `. The worldwide report tells them apart: ${groupName(x.world)}, and ${groupName(y.world)}` : ''}.` : `Of ${many(v.read, 'month')}, ${x.name} was in the higher group in ${over}, ${y.name} in ${under}, and ${v.same} had both in the same.`;
  return `${top ? `${x.name} comes before ${y.name}.` : `The report does not say which of ${x.name} and ${y.name} is opened more: they have the same numbers.`} ${months}`;
}

const COLUMNS = (strip, drop, data) => [
  { h: 'Site', v: r => r.name, c: r => h('div', { class: 'site' }, outside(r), r.name !== r.domain && h('span', { class: 'muted small' }, r.domain)) }, { h: 'Rank', v: r => r.rank, r: 1 }, { h: 'Group now', v: r => r.group || 9, c: r => groupName(r.group) },
  { h: 'Last 12 months', v: r => r.year12, c: r => spread(r.codes.slice(-12)).map(([g, n]) => `${groupName(g)} in ${n}`).join(', ') }, data.world && { h: 'Worldwide', v: r => r.world || 9, c: r => (r.world ? groupName(r.world) : 'not in the report') }, { h: 'Two years', v: r => r.all, c: strip },
  { h: 'Leave out', v: r => r.name, c: r => h('button', { class: 'btn sm', type: 'button', 'aria-label': `Leave out ${r.name}`, onclick: () => drop(r) }, 'Leave out') },
].filter(Boolean);

/** Everything about the sites that were picked. `set(list)` shows other ones, `strip(row)` draws two years as small bars. */
export function siteView(rows, data, picks, { set, strip, toast }) {
  const one = picks.length === 1 && picks[0], full = picks.length >= MOST, add = r => set([...picks, r]), title = h('h2', { tabindex: '-1', id: 'one', style: 'margin:0' }, one ? one.name : picks.map(r => r.name).join(', '));
  const more = h('input', { type: 'text', placeholder: 'protothema.gr or Proto Thema', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', list: 'names' });
  const field = !full && h('form', { class: 'fields', onsubmit: e => { e.preventDefault(); const r = find(rows, more.value); if (!r) return toast(more.value.trim() ? `The list has no site "${more.value.trim().slice(0, 60)}".` : 'Write a name or an address.'); if (picks.includes(r)) return toast(`${r.name} is there already.`); add(r); } },
    h('label', { class: 'f' }, one ? 'Put another site next to it' : 'Add one more', h('span', { class: 'row', style: 'flex-wrap:nowrap' }, more, h('button', { class: 'btn' }, 'Compare'))), h('datalist', { id: 'names' }, rows.map(r => h('option', { value: r.domain }, r.name))));
  const next = near(rows, one || picks[0]), offer = !full && next.list.filter(r => !picks.includes(r)), months = byMonth(picks, data.months);
  const file = h('button', { class: 'btn sm', type: 'button', onclick: () => download(`${picks.map(r => r.domain).join('-')}.csv`, toCsv([['month', ...picks.map(r => r.domain)], ...months.map(m => [m.month, ...m.groups.map(g => (g === null ? '' : g ? GROUPS[g - 1] : 'not in the report'))])]), 'text/csv') }, 'Save the months as a spreadsheet');
  return h('section', { class: 'panel stack', 'aria-labelledby': 'one' },
    h('div', { class: 'row between' }, title, h('button', { class: 'btn sm', type: 'button', onclick: () => set([]) }, 'Close')),
    one ? alone(rows, data, one, strip) : [h('ul', { style: 'margin:0;padding-left:18px' }, picks.flatMap((a, i) => picks.slice(i + 1).map(b => h('li', {}, told(a, b))))), dataTable(COLUMNS(strip, r => set(picks.filter(x => x !== r)), data), picks, { sort: 1, desc: false }),
      h('details', {}, h('summary', {}, 'Month by month'), dataTable([{ h: 'Month', v: m => m.month, c: m => named(m.month) }, ...picks.map((r, i) => ({ h: r.name, v: m => m.groups[i] || 9, c: m => group(m.groups[i]) }))], months, { limit: 24 }))],
    offer && offer.length > 0 && h('div', { class: 'stack', style: 'gap:8px' }, h('span', { class: 'muted small' }, next.why ? `Compare with a site ${SUBJECTS.has(next.why) ? `about ${next.why.toLowerCase()}` : `of ${place(next.why)}`}` : 'Compare with one that is near in the order'), h('div', { class: 'row' }, offer.map(r => h('button', { class: 'btn sm', type: 'button', onclick: () => add(r) }, r.name)))),
    field, h('div', { class: 'row' }, file));
}

function alone(rows, data, r, strip) {
  const at = standing(rows, r), by = spread(r.codes), best = by[0], read = by.reduce((n, x) => n + x[1], 0), l = stretches(r.codes, data.months), span = x => (x.from === x.to ? named(x.from) : `${named(x.from)} to ${named(x.to)}`);
  return [
    h('p', { class: 'muted small', style: 'margin:0' }, outside({ ...r, name: r.domain }), r.year ? `, founded ${r.year}` : '', r.place ? `, ${place(r.place)}` : '', r.about ? `, ${r.about.toLowerCase()}` : '', r.from === 'n' ? '. On the list for its address alone, so it may be something else.' : ''),
    h('dl', { class: 'metrics', style: 'margin:0' }, metric(`Greece, ${named(data.month)}`, first(groupName(r.group))), data.world && metric('Worldwide', first(groupName(r.world))), at.map(s => metric(s.of ? (SUBJECTS.has(s.of) ? s.of : `In ${place(s.of)}`) : 'All news sites', spot(s)))),
    h('div', { class: 'row' }, strip(r), h('span', { class: 'muted small' }, `${named(data.months[0])} to ${named(data.month)}. ${best?.[0] ? `Best: ${groupName(best[0])}, in ${best[1]} of ${many(read, 'month')}.` : 'It was in the report in none of these months.'}`)),
    l.length > 1 && h('details', { open: l.length < 9 }, h('summary', {}, `It changed group ${l.length === 2 ? 'once' : `${l.length - 1} times`}`), h('ul', { class: 'small', style: 'margin:8px 0 0;padding-left:18px' }, l.map(x => h('li', {}, `${span(x)}: ${group(x.group)}`, h('span', { class: 'muted' }, `, ${many(x.n, 'month')}`))))),
    at.some(s => s.same) && h('p', { class: 'muted small', style: 'margin:0' }, `"Shared" means that others have the same numbers: ${at.filter(s => s.same).map(s => `${s.same} among ${s.of ? (SUBJECTS.has(s.of) ? s.of.toLowerCase() : `those of ${place(s.of)}`) : 'all'}`).join(', ')}. The report gives groups only, so nobody can say who is first among them.`),
  ];
}
