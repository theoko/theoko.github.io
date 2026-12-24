import { $, $$, h, fill, money } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { unpack } from '../stock-trends/house.js';
import { unpackFunds } from '../stock-trends/funds.js';
import { chain } from './answers.js';
import { nf } from './chrome.js';
import { StarMap } from './map.js';
import { KINDS, common, drawable, lately, owners } from './money.js';
import { hue } from './palette.js';

const color = Object.fromEntries(KINDS.map(k => [k[0], k[1]])), note = (...t) => fill($('#note'), ...t), dot = c => h('span', { class: 'dot', style: `background:${c}` }), date = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }), fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), pct = x => `${(x * 100).toFixed(x < 0.0995 ? 1 : 0)}%`;
/** Three kinds of dots, and dots a little larger than on the map of pages, because there are fewer. */
class OwnerMap extends StarMap {
  constructor(canvas, engine, g, on) { super(canvas, engine, on); this.g = g; this.mode = 'kind'; this.bold = 2.2; this.wordy = 4; this.r = this.r.map(r => 2 + r * 1.5); this.turn(); }
  /** Stands the map up on a tall screen and lays it down on a wide one. */
  turn() { const span = a => Math.max(...a) - Math.min(...a); if ((span(this.x) > span(this.y)) !== (this.w - this.pad().l > this.h - this.pad().t - this.pad().b)) { [this.x, this.y] = [this.y, this.x]; for (const o of this.centers) [o.x, o.y] = [o.y, o.x]; } this.view = this.whole(); this.paint(); }
  /** A small map fills the screen: its own edges count, not those of the large one. */
  whole() { const p = { ...this.pad(), r: 0 }, w = this.w - p.l - p.r - 90, h = this.h - p.t - p.b - 70, X = [Math.min(...this.x), Math.max(...this.x)], Y = [Math.min(...this.y), Math.max(...this.y)]; return this.look((X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, Math.min(w / (X[1] - X[0] || 1), h / (Y[1] - Y[0] || 1))); }
  color(i) { return this.mode === 'kind' ? color[this.g?.nodes[i].kind] : hue(this.ix.com[i]); }
}
let G, E, M, from = -1, funds = [], members = [], names = {}, when = {}, who = new URLSearchParams(location.search).get('who') || 'all'; const WHO = { all: 'everyone', funds: 'funds', house: 'House' };
const address = p => history.replaceState(null, '', location.pathname + (Object.keys(p).length ? '?' + new URLSearchParams(p) : '')), here = i => ({ ...(who !== 'all' && { who }), ...(i >= 0 && { focus: G.nodes[i].id }) });
const others = n => `${n} ${n === 1 ? 'owner' : 'owners'}`, moved = t => (t.change === 'new' ? 'new' : typeof t.change === 'number' && Math.abs(t.change) >= 0.005 ? `${t.change > 0 ? '+' : '−'}${Math.abs(t.change * 100).toFixed(0)}% shares` : '');
/** What an owner has in a company, in the words of its filing. */
const says = t => (t.part != null ? [pct(t.part), moved(t) && h('div', { class: 'sm' }, moved(t))] : [`${money(t.value, 0)}+`, h('div', { class: 'sm' }, date(t.d))]), size = t => (t.part != null ? t.part * 1e12 : t.value);

function card(i) {
  const box = $('#sheet'); if (i < 0) { box.hidden = true; return fill(box); } const x = G.nodes[i], rows = G.nb[i].map(j => ({ j, t: G.tie.get(x.kind === 'company' ? j + '|' + i : i + '|' + j) })).sort((a, b) => size(b.t) - size(a.t)), of = k => rows.filter(r => G.nodes[r.j].kind === k);
  const table = (head, l) => l.length > 0 && [h('div', { class: 'hd' }, head), h('table', {}, h('tbody', {}, l.map(({ j, t }) => h('tr', {}, h('td', {}, h('button', { type: 'button', onclick: () => pick(j) }, dot(M.color(j)), G.nodes[j].name)), h('td', {}, says(t))))))];
  const about = x.kind === 'company' ? `${x.k} · ${others(rows.length)} on this map` : x.kind === 'fund' ? `${money(x.value, 0)} in U.S. shares on ${date(when.funds)}` : `member of the House · purchases reported since ${date(when.from)}`;
  fill(box, h('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: () => pick(-1) }, '×'), h('h2', {}, x.name), h('div', { class: 'sm' }, about),
    x.kind === 'company' ? [table('FUNDS THAT HAVE IT AMONG THEIR 15 LARGEST', of('fund')), table('MEMBERS OF THE HOUSE WHO BOUGHT IT', of('member'))] : [table(x.kind === 'fund' ? 'PART OF ITS PORTFOLIO' : 'LARGEST PURCHASES, AT LEAST', rows), x.all > rows.length && h('div', { class: 'sm', style: 'margin-top:8px' }, `and ${x.all - rows.length} that nobody else here has`)],
    h('div', { class: 'go' }, x.kind === 'company' ? h('a', { href: '../stock-trends/#company=' + encodeURIComponent(x.k) }, 'All its filings') : h('a', { href: x.kind === 'fund' ? '../stock-trends/#holders' : '../stock-trends/#politics' }, x.kind === 'fund' ? 'All funds' : 'Latest trades'), h('button', { type: 'button', onclick: () => { from = i; card(-1); note(`Now pick who to connect ${x.name} with, here or on the map.`); $('#gq').value = ''; $('#gq').focus({ preventScroll: true }); } }, 'Connect with…'))); box.hidden = false; box.scrollTop = 0;
}
/** The shortest way from one to the other over what they have in common. */
function link(a, b) {
  from = -1; const p = chain(E.nb, E.ix.pr, a, b, 14); M.club = -1; M.select(-1, false); card(-1); legend(); if (!p) return note(`Nothing on this map joins ${G.nodes[a].name} and ${G.nodes[b].name}.`); M.showPath(p); address({ ...here(-1), path: G.nodes[a].id + '|' + G.nodes[b].id });
  note(p.map((i, n) => [n > 0 && ' → ', h('a', { href: '#', onclick: e => { e.preventDefault(); pick(i); } }, G.nodes[i].name)]));
}
function pick(i, travel = true) { if (from >= 0 && i >= 0 && i !== from) return link(from, i); from = -1; note(); if (M.path) M.showPath(null); $('#tip').hidden = true; M.club = -1; M.select(i, travel); card(i); legend(); address(here(i)); }

/** Builds the map for the chosen owners. Only companies that at least two of them have are drawn. */
function build(focus, two) {
  const g = common(owners(who === 'house' ? [] : funds, who === 'funds' ? [] : members, names)); if (!g.nodes.length) return void fill($('#stats'), 'No two of them have a company in common.'); G = g; E = drawable(g); const canvas = $('#sky'), fresh = canvas.cloneNode(false); canvas.replaceWith(fresh);
  const old = M?.mode; M = new OwnerMap(fresh, E, G, { pick: i => pick(i), hover: tip, empty: () => { if (M.club >= 0 || M.sel >= 0 || M.path) pick(-1, false); } }); if (old) M.mode = old; window.teddyMap = M; const n = k => G.nodes.filter(x => x.kind === k).length, hub = M.byRank.find(i => G.nodes[i].kind === 'company');
  fill($('#stats'), `${n('company')} companies that at least two of ${[n('fund') && `${n('fund')} funds`, n('member') && `${n('member')} members of the House`].filter(Boolean).join(' and ')} have${n('member') ? ' or bought' : ''} · most shared: `, h('a', { href: '#', onclick: e => { e.preventDefault(); pick(hub); } }, G.nodes[hub].name));
  fill($('#who'), Object.entries(WHO).map(([k, t]) => h('button', { type: 'button', 'aria-pressed': k === who, onclick: () => { if (k === who) return; who = k; from = -1; note(); card(-1); build(); address(here(-1)); $('#who [aria-pressed=true]').focus(); } }, t)));
  fill($('#help'), `bigger dot = more owners · ${[n('fund') && `the 15 largest holdings of each fund on ${date(when.funds)}`, n('member') && `up to 15 purchases of each member, reported ${date(when.from)} to ${date(when.house)} and within 90 days`].filter(Boolean).join(' · ')} · to look around, not advice`); legend();
  const at = focus ? G.nodes.findIndex(x => x.id === focus) : -1; const [a, b] = (two || '').split('|').map(id => G.nodes.findIndex(x => x.id === id)); if (a >= 0 && b >= 0) link(a, b); else if (at >= 0) pick(at); else M.open();
}
function legend() {
  if (M.mode === 'kind') return fill($('#leg-items'), KINDS.map(([k, c, t]) => [k, c, t, G.nodes.filter(x => x.kind === k).length]).filter(x => x[3]).map(([, c, t, n]) => h('span', { class: 'k' }, dot(c), t, h('em', {}, nf(n)))));
  fill($('#leg-items'), E.ix.names.slice(0, 24).map((x, c) => h('button', { type: 'button', 'aria-pressed': M.club === c, onclick: () => { const on = M.club === c; if (M.sel >= 0) pick(-1, false); M.cluster(on ? -1 : c); legend(); } }, dot(hue(c)), G.nodes[x.top[0]].name, h('em', {}, nf(x.size)))));
}
$$('.lmode').forEach(b => { b.onclick = () => { if (!M) return; M.mode = b.dataset.m; M.club = -1; $$('.lmode').forEach(x => x.classList.toggle('sel', x === b)); legend(); M.paint(); }; });
const tip = (i, x, y) => { const t = $('#tip'); if (i < 0 || i === M.sel) { t.hidden = true; return; } const n = G.nodes[i]; if (t.dataset.i !== n.id) { t.dataset.i = n.id; fill(t, h('b', {}, n.name), h('span', { class: 'pr' }, n.kind === 'company' ? `${n.k} · ${others(G.nb[i].length)}` : `${G.nb[i].length} companies that others have too`), h('div', { class: 'li' }, G.nb[i].slice().sort((a, b) => E.ix.pr[b] - E.ix.pr[a]).slice(0, 6).map(j => G.nodes[j].name).join(', '))); } t.hidden = false; const b = t.getBoundingClientRect(); t.style.left = Math.min(x + 16, innerWidth - b.width - 10) + 'px'; t.style.top = (y + 18 + b.height > innerHeight ? y - b.height - 12 : y + 18) + 'px'; };

// ---------- finding a name ----------
{ const input = $('#gq'), list = $('#gslist'); let items = [], sel = 0; const close = () => { list.hidden = true; items = []; }, go = i => { input.value = G.nodes[i].name; close(); input.blur(); pick(i); };
  input.addEventListener('input', () => { if (!G) return; const q = fold(input.value.trim()); $('#gclr').hidden = !q; const hit = x => { const n = fold(x.name); return x.kind === 'company' && x.k.toLowerCase() === q ? 0 : n.startsWith(q) ? 1 : n.split(/[\s&.-]+/).some(w => w.startsWith(q)) ? 2 : n.includes(q) ? 3 : 9; }; items = q ? G.nodes.map((x, i) => [hit(x), i]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || E.ix.pr[b[1]] - E.ix.pr[a[1]]).slice(0, 9).map(x => x[1]) : []; sel = 0; list.hidden = !items.length; note(q.length > 1 && !items.length ? 'Not on this map. It holds companies that at least two of these owners have.' : ''); fill(list, items.map((i, n) => h('div', { class: 'gs-item' + (n ? '' : ' sel'), onpointerdown: e => { e.preventDefault(); go(i); } }, h('i', { style: `background:${M.color(i)}` }), G.nodes[i].name))); });
  input.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); input.blur(); } else if (!items.length) return; else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; [...list.children].forEach((x, n) => { x.classList.toggle('sel', n === sel); if (n === sel) x.scrollIntoView({ block: 'nearest' }); }); } else if (e.key === 'Enter') { e.preventDefault(); go(items[sel]); } }); input.addEventListener('blur', () => setTimeout(close, 150));
  $('#gclr').onclick = () => { input.value = ''; $('#gclr').hidden = true; note(); if (M) pick(-1, false); input.focus(); }; }
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return; if (e.key === '/') { e.preventDefault(); $('#gq').focus(); } else if (e.key === 'Escape' && M) pick(-1, false); });
$('#zin').onclick = () => M?.zoom(1.6, undefined, undefined, 260); $('#zout').onclick = () => M?.zoom(1 / 1.6, undefined, undefined, 260); $('#zfit').onclick = () => { if (!M) return; M.club = -1; legend(); M.fit(); };

// One of the two sources is enough for a map.
Promise.all([loadData('funds/index.json').catch(() => null), loadData('house/past.json').catch(() => null), document.fonts?.load('500 14px Roboto').catch(() => {})]).then(([f, b]) => {
  if (!f && !b) throw Error('no data'); if (f) { const d = unpackFunds(f); funds = d.known.map(x => ({ ...x, hold: x.hold.map(y => ({ ...y, fund: d.by.get(y.k)?.fund || /^(ishares|spdr|vanguard|invesco)\b/i.test(y.name) })) })); when.funds = d.quarters[1]; } if (b) { when.house = b.filed[1]; const y = new Date(Date.parse(b.filed[1] + 'T00:00Z') - 365 * 864e5).toISOString().slice(0, 10); when.from = y; names = b.names; members = lately(b.buys.map(x => unpack(x, b.people)), b.filed[1]); }
  if (!Object.hasOwn(WHO, who) || (who === 'funds' && !f) || (who === 'house' && !b)) who = 'all'; { const q = new URLSearchParams(location.search); build(q.get('focus'), q.get('path')); } if ((!f || !b) && !$('#note').textContent) note(`The ${f ? 'reports of the House' : 'fund holdings'} did not load, so this map holds only the other half.`);
}).catch(e => { console.error(e); fill($('#stats'), 'The filings did not load. Check your connection and reload the page.'); });
