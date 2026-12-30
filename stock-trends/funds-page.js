// The holders page: what large funds own, what they bought and sold in the last quarter, and what well-known funds hold.
import { h, fill, compact } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { unpackFunds, isTicker, net, PICKER } from './funds.js'; import { matches } from './dial.js'; import { tell, ticker } from './dial-page.js';

let kept; export const loadFunds = () => (kept ||= loadData('funds/index.json').then(unpackFunds).catch(e => { kept = null; throw e; }));
const num = n => n.toLocaleString('en-US'), pc = (x, d = 0) => `${(100 * x).toFixed(d)}%`, signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n)), day = s => new Date(s + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const share = (k, name) => (isTicker(k) ? ticker(k) : h('span', { class: 'muted' }, name));
const set = { who: 'few', show: 'own', q: '', funds: false };
const SHOW = { own: ['Most owned', (a, b) => b.own - a.own], buy: ['More buyers than sellers', (a, b) => net(b) - net(a)], sell: ['More sellers than buyers', (a, b) => net(a) - net(b)], opened: ['Most new owners', (a, b) => b.opened - a.opened], closed: ['Most owners gone', (a, b) => b.closed - a.closed] };

function shares(d, { title, like }) {
  let was = like; const out = h('div', { class: 'stack' }), draw = speak => {
    const key = set.who, l = d.shares.filter(s => (set.funds || !s.fund) && Math.max(s[key].own, s[key].was) > 0 && matches(set.q, s.k, s.name)).sort((a, b) => SHOW[set.show][1](a[key], b[key]) || b.value - a.value), of = key === 'few' ? d.pickers : d.managers; if (speak) tell(`${num(l.length)} ${l.length === 1 ? 'share' : 'shares'}`);
    fill(out, dataTable([{ h: 'Share', v: s => s.k, c: s => h('div', { class: 'wide' }, share(s.k, title(s.name)), isTicker(s.k) && h('div', { class: 'muted small' }, title(s.name))) }, { h: 'Owners', v: s => s[key].own, c: s => [num(s[key].own), h('div', { class: 'muted small' }, pc(s[key].own / of, 1))], r: true }, { h: 'New', v: s => s[key].opened, c: s => num(s[key].opened), r: true }, { h: 'Gone', v: s => s[key].closed, c: s => num(s[key].closed), r: true }, { h: 'Bought more', v: s => s[key].added, c: s => num(s[key].added), r: true }, { h: 'Sold some', v: s => s[key].cut, c: s => num(s[key].cut), r: true },
      { h: 'Buyers less sellers', v: s => net(s[key]), c: s => h('span', { class: net(s[key]) > 0 ? 'good' : net(s[key]) < 0 ? 'bad' : '' }, signed(net(s[key]))), r: true }, { h: 'Change in shares held', v: s => s.change, c: s => (s.change == null || s.change > 9 ? 'new' : (s.change > 0 ? '+' : s.change < 0 ? '−' : '') + pc(Math.abs(s.change), 1)), r: true }, { h: 'Worth of all they hold', v: s => s.value, c: s => compact(s.value), r: true }], l, { empty: 'No share matches.', like: was })); was = null;
  };
  const pick = (name, k, l) => h('label', { class: 'f' }, name, h('select', { onchange: e => { set[k] = e.target.value; draw(true); } }, l.map(([v, t]) => h('option', { value: v, selected: set[k] === v }, t))));
  draw(); return [h('div', { class: 'panel filters' }, h('label', { class: 'f' }, 'Company or ticker', h('input', { type: 'search', value: set.q, oninput: e => { set.q = e.target.value; draw(true); } })), pick('Count', 'who', [['few', 'Stock pickers only'], ['all', 'All large funds']]), pick('Order', 'show', Object.entries(SHOW).map(([k, v]) => [k, v[0]])), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: set.funds, onchange: e => { set.funds = e.target.checked; draw(true); } }), 'Show ETFs too')), out];
}

const tag = c => (c === 'new' ? h('span', { class: 'tag good' }, 'New') : c == null || Math.abs(c) < 0.02 ? h('span', { class: 'muted small' }, 'Same') : h('span', { class: 'small ' + (c > 0 ? 'good' : 'bad') }, `${c > 0 ? '+' : '−'}${pc(Math.abs(c))}`));
function fund(f, { title }) {
  const top = f.hold[0]?.part || 1, rows = h('div', { class: 'fh' }), draw = n => fill(rows, f.hold.slice(0, n).map(x => h('div', {}, h('span', { class: 'n' }, share(x.k, title(x.name))), h('span', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(1, 100 * x.part / top)}%` })), h('b', {}, pc(x.part, 1)), h('span', { class: 'c' }, f.was == null ? '' : tag(x.change)))), f.hold.length > n && h('button', { class: 'btn sm', type: 'button', onclick: () => { draw(15); const row = rows.children[n]; if (row) { row.tabIndex = -1; row.focus({ preventScroll: true }); } } }, `Show ${f.hold.length - n} more`)); draw(6);
  return h('article', { class: 'card' }, h('div', { class: 'card-header' }, h('div', {}, h('span', { class: 'symbol' }, f.label), h('p', {}, `${num(f.count)} ${f.count === 1 ? 'share' : 'shares'}`)), h('div', { class: 'price-info' }, h('b', {}, compact(f.value)), h('small', {}, f.was == null ? 'first report' : `${compact(f.was)} a quarter ago`))),
    h('div', { class: 'card-body' }, rows, f.out.length > 0 && h('p', { class: 'small' }, h('span', { class: 'muted' }, `Sold out of ${f.gone}: `), f.out.map((x, i) => [i ? ', ' : '', share(x.k, title(x.name))]), f.gone > f.out.length ? ' and others' : ''), h('div', { class: 'grow' }), h('div', { class: 'card-foot' }, h('span', { class: 'muted small' }, f.was == null ? '' : `${f.fresh} new, ${f.gone} sold`), h('a', { href: `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${f.id}&type=13F&owner=include&count=40`, target: '_blank', rel: 'noopener' }, 'Its reports'))));
}
/** Companies that more than one of the known funds hold among their fifteen largest. */
export function shared(known) { const m = new Map(); for (const f of known) for (const x of f.hold) { const g = m.get(x.k) || { k: x.k, name: x.name, who: [] }; g.who.push({ label: f.label, part: x.part, change: x.change }); m.set(x.k, g); } return [...m.values()].filter(g => g.who.length > 1).sort((a, b) => b.who.length - a.who.length || b.who.reduce((s, x) => s + x.part, 0) - a.who.reduce((s, x) => s + x.part, 0)); }
const known = (d, tools) => { const both = shared(d.known).slice(0, 12); return [h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, 'What they agree on'), h('p', { class: 'muted small' }, 'Companies among the fifteen largest holdings of the most funds below. ', h('a', { href: '../tsearch/money.html?who=funds' }, 'See all of it as a map')), h('div', { class: 'agree' }, both.map(g => h('div', {}, h('b', {}, share(g.k, tools.title(g.name))), h('span', {}, `${g.who.length} funds`), h('small', { class: 'muted' }, g.who.map(x => x.label).join(', ')))))), h('div', { class: 'cards' }, d.known.map(f => fund(f, tools)))]; };

const about = d => h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, 'Where the numbers come from'),
  h('p', {}, `Every manager with more than $100 million in listed shares reports them to the SEC after each quarter, on Form 13F. These numbers compare the reports for ${day(d.quarters[0])} and ${day(d.quarters[1])}, for the ${num(d.managers)} managers that sent both.`),
  h('p', {}, `A stock picker here is a manager with ${PICKER.min} to ${PICKER.max} shares worth over $100 million in total. There are ${num(d.pickers)}. The rest are mostly index funds and advisers that own a little of everything.`),
  h('p', {}, 'The reports arrive up to 45 days after the quarter ends, so a fund may have sold since. They leave out short positions, cash, bonds and most foreign shares, and options are not counted here. Not investment advice.'));

/** view: shares or known. tools: { title, names, still, fail }, where names gives the list of all shares, so that only those with a page become links. */
export async function funds(host, view, { title, names, still, fail }) {
  const tools = { title: n => title(n.replace(/ (DEL|NEW|THE)$/i, '')), like: still && host };
  if (!host.firstChild) fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Loading the reports of the funds'));
  const here = () => host.dataset.view === view; let d; try { [d] = await Promise.all([loadFunds(), names().catch(() => null)]); } catch { return here() && fail(host, 'The reports of the funds did not load. Reload the page to try again.'); } if (!here()) return;
  fill(host, h('p', { class: 'muted' }, `Holdings on ${day(d.quarters[1])}, the newest quarter that the SEC has published.`), view === 'known' ? known(d, tools) : shares(d, tools), about(d));
}
/** For the page of one company. */
export async function ownersOf(ticker) {
  let d; try { d = await loadFunds(); } catch { return null; } const s = d.by.get(ticker); if (!s) return null; const who = d.known.filter(f => f.hold.some(x => x.k === s.k)), t = s.all;
  return h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, 'Large funds'), h('p', {}, `${num(t.own)} of ${num(d.managers)} large managers, which are funds, banks and advisers with more than $100 million, owned it on ${day(d.quarters[1])}. In that quarter ${num(t.opened)} started and ${num(t.closed)} left, ${num(t.added)} bought more and ${num(t.cut)} sold some. ${num(s.few.own)} of the owners are stock pickers, who hold no more than ${PICKER.max} different shares, and ${num(s.few.opened)} of those are new.`), who.length > 0 && h('p', {}, `It is among the fifteen largest holdings of ${who.map(f => f.label).join(', ')}.`), h('p', { class: 'small' }, h('a', { href: '#holders' }, 'All shares by owners')));
}
