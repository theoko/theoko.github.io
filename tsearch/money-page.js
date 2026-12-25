if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, h, fill, money } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { unpack } from '../stock-trends/house.js';
import { unpackFunds } from '../stock-trends/funds.js';
import { chain } from './answers.js';
import { date, finder, icon, many, nf } from './chrome.js';
import { StarMap } from './map.js';
import { KINDS, common, drawable, lately, owners } from './money.js';
import { hue } from './palette.js';

const color = Object.fromEntries(KINDS.map(k => [k[0], k[1]])), note = (...t) => fill($('#note'), ...t), dot = c => h('span', { class: 'dot', style: `background:${c}` }), fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), pct = x => `${(x * 100).toFixed(x < 0.0995 ? 1 : 0)}%`;
/** Three kinds of dots, and dots a little larger than on the map of pages, because there are fewer. */
class OwnerMap extends StarMap {
  constructor(canvas, engine, g, on) { super(canvas, engine, on); this.g = g; this.mode = 'kind'; this.bold = 2.2; this.wordy = 4; this.r = this.r.map(r => 2 + r * 1.5); this.turn(); }
  /** Stands the map up on a tall screen and lays it down on a wide one. */
  turn() { const span = a => Math.max(...a) - Math.min(...a); if ((span(this.x) > span(this.y)) !== (this.w - this.pad().l > this.h - this.pad().t - this.pad().b)) { [this.x, this.y] = [this.y, this.x]; for (const o of this.centers) [o.x, o.y] = [o.y, o.x]; } this.view = this.whole(); this.paint(); }
  /** A small map fills the screen: its own edges count, not those of the large one. */
  whole() { const p = { ...this.pad(), r: 0 }, w = this.w - p.l - p.r - 90, h = this.h - p.t - p.b - 70, X = [Math.min(...this.x), Math.max(...this.x)], Y = [Math.min(...this.y), Math.max(...this.y)]; return this.look((X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, Math.min(w / (X[1] - X[0] || 1), h / (Y[1] - Y[0] || 1))); }
  color(i) { return this.mode === 'kind' ? color[this.g?.nodes[i].kind] : hue(this.ix.com[i]); }
}
let G, E, M, from = -1, funds = [], members = [], names = {}, when = {}, who = new URLSearchParams(location.search).get('who') || 'all'; const WHO = { all: 'All', funds: 'Funds', house: 'House members' };
const address = p => history.replaceState(null, '', location.pathname + (Object.keys(p).length ? '?' + new URLSearchParams(p) : '')), here = i => ({ ...(who !== 'all' && { who }), ...(i >= 0 && { focus: G.nodes[i].id }) });
const others = n => many(n, 'owner'), moved = t => (t.change === 'new' ? `new since ${date(when.before)}` : typeof t.change === 'number' && Math.abs(t.change) >= 0.005 ? `${Math.abs(t.change * 100).toFixed(0)}% ${t.change > 0 ? 'more' : 'fewer'} shares` : '');
/** What an owner has in a company, in the words of its filing. */
const says = t => (t.part != null ? [pct(t.part), moved(t) && h('div', { class: 'sm' }, moved(t))] : [`${money(t.value, 0)}+`, h('div', { class: 'sm' }, date(t.d))]), size = t => (t.part != null ? t.part * 1e12 : t.value);

function card(i) {
  const box = $('#sheet'), had = box.contains(document.activeElement); if (i < 0) { box.hidden = true; fill(box); if (had) $('#sky').focus(); return; } const x = G.nodes[i], rows = G.nb[i].map(j => ({ j, t: G.tie.get(x.kind === 'company' ? j + '|' + i : i + '|' + j) })).sort((a, b) => size(b.t) - size(a.t)), of = k => rows.filter(r => G.nodes[r.j].kind === k);
  const table = (head, l) => l.length > 0 && [h('div', { class: 'hd' }, head), h('table', {}, h('tbody', {}, l.map(({ j, t }) => h('tr', {}, h('td', {}, h('button', { type: 'button', onclick: () => pick(j) }, dot(M.color(j)), G.nodes[j].name)), h('td', {}, says(t))))))];
  const about = x.kind === 'company' ? `${x.k} · ${others(rows.length)} on this map` : x.kind === 'fund' ? `${money(x.value, 0)} in U.S. shares on ${date(when.funds)}` : `Member of the House, purchases reported since ${date(when.from)}`;
  fill(box, h('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: () => pick(-1) }, icon('close')), h('h2', { tabindex: -1 }, x.name), h('div', { class: 'sm' }, about),
    x.kind === 'company' ? [table('Funds that have it among their 15 largest, and its part of each portfolio', of('fund')), table('Members of the House who bought it', of('member'))] : [table(x.kind === 'fund' ? 'Part of its portfolio' : 'Largest purchases, at least', rows), x.all > rows.length && h('div', { class: 'hd' }, `and ${x.all - rows.length} that nobody else here has`)],
    h('div', { class: 'go' }, h('a', { class: 'btn sm primary', href: '../stock-trends/#' + (x.kind === 'company' ? 'company=' + encodeURIComponent(x.k) : x.kind === 'fund' ? 'holders' : 'politics') }, { company: 'All its filings', fund: 'All funds', member: 'Latest trades' }[x.kind]), h('button', { class: 'btn sm', type: 'button', onclick: () => { from = i; card(-1); note(`Now pick who to connect ${x.name} with, here or on the map.`); $('#gq').value = ''; $('#gq').focus({ preventScroll: true }); } }, 'Connect with…'))); box.hidden = false; box.scrollTop = 0; if (had) $('h2', box).focus({ preventScroll: true });
}
/** The shortest way from one to the other over what they have in common. */
function link(a, b) {
  from = -1; const p = chain(E.nb, E.ix.pr, a, b, 14); M.club = -1; M.select(-1, false); card(-1); legend(); if (!p) return note(`Nothing on this map joins ${G.nodes[a].name} and ${G.nodes[b].name}.`); address({ ...here(-1), path: G.nodes[a].id + '|' + G.nodes[b].id });
  note(p.map((i, n) => [n > 0 && ' → ', h('button', { class: 'linkish', type: 'button', onclick: () => pick(i) }, G.nodes[i].name)])); M.showPath(p);
}
function pick(i, travel = true) { if (from >= 0 && i >= 0 && i !== from) return link(from, i); from = -1; note(); if (M.path) M.showPath(null); $('#tip').hidden = true; M.club = -1; M.select(i, travel); card(i); legend(); address(here(i)); }

/** Builds the map for the chosen owners. Only companies that at least two of them have are drawn. */
function build(focus, two) {
  const g = common(owners(who === 'house' ? [] : funds, who === 'funds' ? [] : members, names)); if (!g.nodes.length) return void fill($('#stats'), 'No two of them have a company in common.'); G = g; E = drawable(g); const canvas = $('#sky'), fresh = canvas.cloneNode(false); canvas.replaceWith(fresh);
  const old = M?.mode; M = new OwnerMap(fresh, E, G, { pick: i => pick(i), hover: tip, covers: () => $$('.glass,.site-bar').map(x => x.getBoundingClientRect()), panel: () => $('#hud').getBoundingClientRect().bottom, empty: () => { if (M.club >= 0 || M.sel >= 0 || M.path) pick(-1, false); } }); if (old) M.mode = old; window.teddyMap = M; const n = k => G.nodes.filter(x => x.kind === k).length, hub = M.byRank.find(i => G.nodes[i].kind === 'company');
  fill($('#stats'), `${n('company')} companies that at least two of ${[n('fund') && `${n('fund')} funds`, n('member') && `${n('member')} members of the U.S. House`].filter(Boolean).join(' and ')} share. Most shared: `, h('button', { class: 'linkish', type: 'button', onclick: () => pick(hub) }, G.nodes[hub].name));
  fill($('#who'), Object.entries(WHO).map(([k, t]) => h('button', { class: 'btn sm', type: 'button', 'aria-pressed': k === who, onclick: () => { if (k === who) return; who = k; from = -1; note(); card(-1); build(); address(here(-1)); $('#who [aria-pressed=true]').focus(); } }, t)));
  if (innerWidth <= 860 && !old) $('#legend').open = false; fill($('#help'), `The more of these owners a company has, the bigger its dot. The map holds ${[n('fund') && `the 15 largest holdings of each fund on ${date(when.funds)}`, n('member') && `up to 15 purchases of each member, reported ${date(when.from)} to ${date(when.house)} and within 90 days`].filter(Boolean).join(' and ')}. Not investment advice.`); legend();
  const at = focus ? G.nodes.findIndex(x => x.id === focus) : -1; const [a, b] = (two || '').split('|').map(id => G.nodes.findIndex(x => x.id === id)); if (a >= 0 && b >= 0) link(a, b); else if (at >= 0) pick(at); else { M.open(); if (focus || two) note('What this address names is not on the map now. It holds companies that at least two of these owners have.'); }
}
function legend() {
  if (M.mode === 'kind') return fill($('#leg-items'), KINDS.map(([k, c, t]) => [k, c, t, G.nodes.filter(x => x.kind === k).length]).filter(x => x[3]).map(([, c, t, n]) => h('span', {}, dot(c), t, h('em', {}, nf(n)))));
  fill($('#leg-items'), E.ix.names.slice(0, 24).map((x, c) => h('button', { type: 'button', 'aria-pressed': M.club === c, onclick: () => { const on = M.club === c; if (M.sel >= 0) pick(-1, false); M.cluster(on ? -1 : c); legend(); $$('#leg-items button')[c].focus(); } }, dot(hue(c)), G.nodes[x.top[0]].name, h('em', {}, nf(x.size)))));
}
$$('.lmode').forEach(b => { b.onclick = () => { if (!M) return; M.mode = b.dataset.m; M.club = -1; $$('.lmode').forEach(x => x.setAttribute('aria-pressed', x === b)); legend(); M.paint(); }; });
const tip = (i, x, y) => { const t = $('#tip'); if (i < 0 || i === M.sel) { t.hidden = true; return; } const n = G.nodes[i]; if (t.dataset.i !== n.id) { t.dataset.i = n.id; fill(t, h('b', {}, n.name), h('span', { class: 'pr' }, n.kind === 'company' ? `${n.k} · ${others(G.nb[i].length)}` : `${G.nb[i].length} companies that others have too`), h('div', { class: 'li' }, G.nb[i].slice().sort((a, b) => E.ix.pr[b] - E.ix.pr[a]).slice(0, 6).map(j => G.nodes[j].name).join(', '))); } t.hidden = false; const b = t.getBoundingClientRect(); t.style.left = Math.min(x + 16, innerWidth - b.width - 10) + 'px'; t.style.top = (y + 18 + b.height > innerHeight ? y - b.height - 12 : y + 18) + 'px'; };

// ---------- finding a name ----------
finder($('#gq'), $('#gslist'), t => {
  if (!G) return []; const q = fold(t.trim()), hit = x => { const n = fold(x.name); return x.kind === 'company' && x.k.toLowerCase() === q ? 0 : n.startsWith(q) ? 1 : n.split(/[\s&.-]+/).some(w => w.startsWith(q)) ? 2 : n.includes(q) ? 3 : 9; }, l = q ? G.nodes.map((x, i) => [hit(x), i]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || E.ix.pr[b[1]] - E.ix.pr[a[1]]).slice(0, 9) : [];
  $('#gclr').hidden = !q; note(q.length > 1 && !l.length ? 'Not on this map. It holds companies that at least two of these owners have.' : ''); return l.map(([, i]) => ({ id: i, name: G.nodes[i].name, color: M.color(i) }));
}, i => pick(i));
$('#gclr').onclick = () => { $('#gq').value = ''; $('#gclr').hidden = true; note(); if (M) pick(-1, false); $('#gq').focus(); };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return; if (e.key === '/') { e.preventDefault(); $('#gq').focus(); } else if (e.key === 'Escape' && M) pick(-1, false); });
$('#zin').onclick = () => M?.zoom(1.6, undefined, undefined, 260); $('#zout').onclick = () => M?.zoom(1 / 1.6, undefined, undefined, 260); $('#zfit').onclick = () => { if (!M) return; M.club = -1; legend(); M.fit(); };

// One of the two sources is enough for a map.
Promise.all([loadData('funds/index.json').catch(() => null), loadData('house/past.json').catch(() => null), document.fonts?.load('500 14px Inter').catch(() => {})]).then(([f, b]) => {
  if (!f && !b) throw Error('no data'); if (f) { const d = unpackFunds(f); funds = d.known.map(x => ({ ...x, hold: x.hold.map(y => ({ ...y, fund: d.by.get(y.k)?.fund || /^(ishares|spdr|vanguard|invesco)\b/i.test(y.name) })) })); [when.before, when.funds] = d.quarters; } if (b) { when.house = b.filed[1]; const y = new Date(Date.parse(b.filed[1] + 'T00:00Z') - 365 * 864e5).toISOString().slice(0, 10); when.from = y; names = b.names; members = lately(b.buys.map(x => unpack(x, b.people)), b.filed[1]); }
  if (!Object.hasOwn(WHO, who) || (who === 'funds' && !f) || (who === 'house' && !b)) who = 'all'; { const q = new URLSearchParams(location.search); build(q.get('focus'), q.get('path')); } if ((!f || !b) && !$('#note').textContent) note(`The ${f ? 'reports of the House' : 'fund holdings'} did not load, so this map holds only the other half.`);
}).catch(e => { console.error(e); fill($('#stats'), 'The filings did not load. Check your connection and open this page again.'); });
