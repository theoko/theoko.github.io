// What the page draws: the names on their lines, the months of one site, and two or more sites next to each other. logic.js and site.js find the numbers.
import { h, download, sends } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { dataTable } from '../assets/lib/table.js';
import { GROUPS, SUBJECTS, groupName, moves, since } from './logic.js';
import { entry, kin, pages } from './facts.js';
import { MOST, byMonth, find, higher, near, spread, standing, stretches, versus } from './site.js';

export const nf = n => n.toLocaleString('en-US'), many = (n, one) => `${nf(n)} ${n === 1 ? one : one + 's'}`;
export const named = m => new Date(m + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
/** By how many groups a site moved, in words. */
export const groups = r => many(Math.max(1, Math.round(Math.abs(r.by))), 'group');
const first = s => s[0].toUpperCase() + s.slice(1), place = p => (/Aegean|Islands|Peloponnese/.test(p) ? 'the ' : '') + p;
/** "top 1,000", "not in the report", or "not read" for a month that did not load. */
const group = g => (g === null ? 'not read' : groupName(g));

/** The ranks from one on that `n` sites with the same numbers share: "3 to 14", or "5" for a site that has its rank alone. */
export const span = (from, n) => (n > 1 ? `${nf(from)} to ${nf(from + n - 1)}` : nf(from));
/** How many sites have each rank. */
export const shares = rows => { const m = new Map(); for (const r of rows) m.set(r.rank, (m.get(r.rank) || 0) + 1); return m; };
/**
 * The order as steps, [{ at, size, sites }]: sites with the same numbers stand on one. `at` are its ranks in the whole list, also when only some of its sites are shown.
 * `size` is 1 for the first step and always smaller than on the step before. It falls with every name before it, and on a step with many names. A new step begins only while there are fewer than `most` names.
 */
export function steps(list, share, most = 60) {
  const out = []; let n = 0, last = 2; for (const r of list) { if (out.at(-1)?.sites[0].rank !== r.rank) { if (n >= most) break; out.push({ at: span(r.rank, share.get(r.rank)), before: n, sites: [] }); } out.at(-1).sites.push(r); n++; }
  return out.map(({ at, before, sites }) => ({ at, sites, size: last = Math.min(last * 0.95, (before + 1) ** -0.4 * Math.min(1, Math.sqrt(16 / sites.length))) }));
}
/** Names hanging on lines, each step beside its ranks. */
export function hung(list, share, link, look = '') {
  const on = steps(list, share); return h('ol', { class: `steps${look}${on.length > 7 ? ' many' : ''}` }, on.map((s, i) => h('li', { style: `--k:${s.size.toFixed(3)};--i:${i}` }, h('span', { class: 'at' }, h('span', { class: i ? 'vh' : '' }, 'Rank '), s.at), h('ul', {}, s.sites.map(r => h('li', {}, link(r)))))));
}
/** What a year did to one site, by the rule of moves(). Nothing when a month was not read, or when there is nothing to compare. */
export function yearly(r) {
  const then = r.codes.slice(-15, -12), now = r.codes.slice(-3), m = moves([r]); if (then.length < 3 || /\?/.test(then + now)) return ''; if (!/[1-7]/.test(then)) return m.fresh.length ? 'It was not in the report a year ago.' : '';
  return m.up.length ? `Up ${groups(m.up[0])} in a year.` : m.down.length ? `Down ${groups(m.down[0])} in a year.` : 'About the same as a year ago.';
}

/** One sentence about two sites. */
export function told(a, b) {
  const v = versus(a, b), top = higher(a, b), [x, y] = top === b ? [b, a] : [a, b], [over, under] = top === b ? [v.under, v.over] : [v.over, v.under];
  if (!v.read) return `No month was read for both ${a.name} and ${b.name}.`;
  const months = v.same === v.read ? `In all ${v.read} months the two were in the same group${top && x.world !== y.world ? `. The worldwide report tells them apart: ${groupName(x.world)}, and ${groupName(y.world)}` : ''}.` : `Of ${many(v.read, 'month')}, ${x.name} was in the higher group in ${over}, ${y.name} in ${under}, and ${v.same} had both in the same.`;
  return `${top ? `${x.name} comes before ${y.name}.` : `The report does not say which of ${x.name} and ${y.name} is opened more: they have the same numbers.`} ${months}`;
}

const icon = d => h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d }));
/** The site itself is somebody else's page: it opens in a new tab, and the link says so. */
export const outside = (r, text = r.domain, look = 'out') => h('a', { class: look, href: 'https://' + r.domain, target: '_blank', rel: 'noopener' }, text, icon('M8 16 16 8M9.5 8H16v6.5'), h('span', { class: 'vh' }, ' (opens in a new tab)'));
/** Names in Greek letters. The serif has none, and a voice has to know which language to read. */
export const tongue = name => /\p{Script=Greek}/u.test(name) && 'el';

const tall = c => (+c ? Math.round((GROUPS.length + 1 - c) / GROUPS.length * 100) : 0);
/** Two years as small bars, the higher the group the taller the bar. */
export const strip = (r, months) => h('span', { class: 'strip', role: 'img', 'aria-label': `${months.length} months: ${groupName(r.group)} ${since(r.codes, months)}`, title: `${groupName(r.group)} ${r.codes.length > 1 ? since(r.codes, months) : ''}` }, [...r.codes].map(c => h('i', { style: `--h:${tall(c)}%` })));
/** The same bars, large, with a line for every group. */
const chart = (r, months, say) => h('figure', { class: 'months' },
  h('div', { class: 'bars', role: 'img', 'aria-label': `Month by month: ${groupName(r.group)} ${since(r.codes, months)}` }, GROUPS.map((g, i) => h('span', { style: `--h:${tall(i + 1)}%` }, `${i ? '' : 'top '}${nf(g)}`)), [...r.codes].map((c, i) => h('i', { style: `--h:${tall(c)}%`, title: `${named(months[i])}: ${group(c === '?' ? null : +c)}` }))),
  h('p', { class: 'ends' }, h('span', {}, named(months[0])), h('span', {}, named(months.at(-1)))), h('figcaption', {}, say));

const cell = (label, ...kids) => h('div', { class: 'cell', 'data-l': label }, kids);
const COLUMNS = (drop, link, data, share) => [
  { h: 'Site', v: r => r.name, c: r => [link(r), h('div', { class: 'small' }, outside(r))] }, { h: 'Rank', v: r => r.rank, c: r => cell('Rank', span(r.rank, share.get(r.rank))) }, { h: 'Group now', v: r => r.group || 9, c: r => cell('Group now', groupName(r.group)) },
  { h: 'Last 12 months', v: r => r.year12, c: r => cell('Last 12 months', spread(r.codes.slice(-12)).map(([g, n]) => `${groupName(g)} in ${n}`).join(', ')) }, data.world && { h: 'Worldwide', v: r => r.world || 9, c: r => cell('Worldwide', groupName(r.world)) }, { h: 'Two years', v: r => r.all, c: r => strip(r, data.months) },
  { h: 'Leave out', v: r => r.name, c: r => h('button', { class: 'btn sm', type: 'button', 'aria-label': `Leave out ${r.name}`, onclick: () => drop(r) }, 'Leave out') },
].filter(Boolean);

/** Everything about the sites that were picked. `set(list)` shows other ones, `link(row)` is a name that opens its page. */
export function siteView(rows, data, picks, { set, link, toast, isKept, keep }) {
  const one = picks.length === 1 && picks[0], add = r => set([...picks, r]), full = picks.length >= MOST, next = near(rows, one || picks[0]), offer = full ? [] : next.list.filter(r => !picks.includes(r)), months = byMonth(picks, data.months);
  const more = sends(h('input', { id: 'other', type: 'text', placeholder: 'name or address', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go', list: 'names' }));
  const save = () => download(`${picks.map(r => r.domain).join('-')}.csv`, toCsv([['month', ...picks.map(r => r.domain)], ...months.map(m => [m.month, ...m.groups.map(g => (g === null ? '' : g ? GROUPS[g - 1] : 'not in the report'))])]), 'text/csv');
  return [
    one ? alone(rows, data, one, { link, isKept, keep }) : [h('h1', { class: 'vh', tabindex: '-1' }, picks.map((r, i) => [i > 0 && ', ', h('span', { lang: tongue(r.name) }, r.name)])), hung([...picks].sort((a, b) => a.rank - b.rank), shares(rows), link), h('ul', { class: 'told' }, picks.flatMap((a, i) => picks.slice(i + 1).map(b => h('li', {}, told(a, b))))), h('div', { class: 'vs' }, dataTable(COLUMNS(r => set(picks.filter(x => x !== r)), link, data, shares(rows)), picks, { sort: 1, desc: false })),
      h('details', {}, h('summary', {}, 'Month by month'), dataTable([{ h: 'Month', v: m => m.month, c: m => named(m.month) }, ...picks.map((r, i) => ({ h: r.name, v: m => m.groups[i] || 9, c: m => group(m.groups[i]) }))], months, { limit: 24 }))],
    !full && h('section', { class: 'next' }, h('h2', {}, one ? ['Put another site ', h('i', {}, 'next to it')] : 'Add one more'), offer.length > 0 && h('p', { class: 'small muted' }, next.why ? `Such as a site ${SUBJECTS.has(next.why) ? `about ${next.why.toLowerCase()}` : `of ${place(next.why)}`}:` : 'Such as one that is near in the order:'), offer.length > 0 && h('div', { class: 'row' }, offer.map(r => h('button', { class: 'btn', type: 'button', lang: tongue(r.name), onclick: () => add(r) }, r.name))),
      h('form', { class: 'field', onsubmit: e => { e.preventDefault(); const r = find(rows, more.value); if (!r) return toast(more.value.trim() ? `The list has no site "${more.value.trim().slice(0, 60)}".` : 'Write a name or an address.'); if (picks.includes(r)) return toast(`${r.name} is there already.`); add(r); } }, h('label', { for: 'other' }, 'Site'), more, h('button', { class: 'btn' }, 'Compare'), h('datalist', { id: 'names' }, rows.map(r => h('option', { value: r.domain }, r.name))))),
    h('button', { class: 'btn', type: 'button', onclick: save }, 'Save the months as a spreadsheet'),
  ];
}

const list = l => l.flatMap((x, i) => [i > 0 && (i < l.length - 1 ? ', ' : ' and '), x]);
/** What Wikidata says about a site, with the way to check it. Nothing for a site that it does not know. */
function known(rows, r, link) {
  const f = r.known, more = kin(rows, r); if (!f) return null;
  return h('p', { class: 'known' }, f.owners && ['Owner: ', f.owners.map(o => o[0]).join(' and ').replace(/\.$/, ''), '. '], f.seat && `Seat: ${f.seat[0]}. `, more.length > 0 && ['The same owner has ', list(more.slice(0, 8).map(x => link(x))), more.length > 8 && ` and ${nf(more.length - 8)} more`, '. '],
    pages(r).length > 0 && ['Wikipedia writes about it in ', list(pages(r).map(([name, , at]) => h('a', { href: at, rel: 'noopener' }, name))), '. '], h('span', { class: 'small muted' }, 'From ', h('a', { href: entry(r), rel: 'noopener' }, 'Wikidata'), ', which anybody can edit, so it may be out of date.'));
}
/** The button that keeps a site at the top of the list, and lets it go again. */
function keeper(r, isKept, keep) { const b = h('button', { class: 'btn', type: 'button' }), look = () => { b.textContent = isKept(r) ? 'Remove from the top' : 'Keep at the top'; }; b.addEventListener('click', () => { keep(r); look(); }); look(); return b; }

function alone(rows, data, r, { link, isKept, keep }) {
  const at = standing(rows, r), by = spread(r.codes), best = by[0], read = by.reduce((n, x) => n + x[1], 0), l = stretches(r.codes, data.months), when = x => (x.from === x.to ? named(x.from) : `${named(x.from)} to ${named(x.to)}`), about = [r.place && place(r.place), r.about.toLowerCase()].filter(Boolean).join(' and ');
  const of = s => (!s.of ? 'news sites' : SUBJECTS.has(s.of) ? `about ${s.of.toLowerCase()}` : `in ${place(s.of)}`), fact = (big, small) => h('div', {}, h('dt', {}, small), h('dd', {}, big));
  return [
    h('div', { class: 'head' }, h('div', {}, h('h1', { class: 'display', tabindex: '-1', lang: tongue(r.name) }, r.name), (about || r.year || r.from === 'n') && h('p', { class: 'sub' }, [about && `Writes about ${about}.`, r.year && `Founded in ${r.year}.`, r.from === 'n' && 'On the list for its address alone, so it may be something else.'].filter(Boolean).join(' '))), h('div', { class: 'row' }, outside(r, `Open ${r.domain}`, 'btn primary'), keeper(r, isKept, keep))),
    known(rows, r, link),
    h('dl', { class: 'facts' }, at.map(s => fact(span(s.n, s.same + 1), `its rank among ${nf(s.all)} ${of(s)}${s.of ? '' : ', over 12 months'}`)), fact(first(groupName(r.group)), `in Greece, ${named(data.month)}`), data.world && fact(first(groupName(r.world)), 'worldwide')),
    at.some(s => s.same) && h('p', { class: 'small muted' }, 'Sites with the same numbers share a rank. The report gives groups only, so nobody can say who is first among them.'),
    chart(r, data.months, [yearly(r), best?.[0] ? `Best: ${groupName(best[0])}, in ${best[1]} of ${many(read, 'month')}.` : 'It was in the report in none of these months.'].filter(Boolean).join(' ')),
    l.length > 1 && h('details', { open: l.length < 9 }, h('summary', {}, `It changed group ${l.length === 2 ? 'once' : `${l.length - 1} times`}`), h('ul', { class: 'runs' }, l.map(x => h('li', {}, `${when(x)}: ${group(x.group)}`, h('span', { class: 'muted' }, `, ${many(x.n, 'month')}`))))),
  ];
}
