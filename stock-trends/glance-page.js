// Small pictures of the day for the first page. Those that come from files of this site stand at once, the S&P 500 waits for CNN.
import { h, fill, compact } from '../assets/lib/dom.js';
import { GRID, INK, TEXT, lineChart, linesChart, mount, niceTicks } from '../assets/lib/chart.js';
import { TERMS } from './curve.js'; import { called } from './dial.js';
import { change, daily, largest, members, role } from './glance.js'; import { OLD, oldOnes, timely } from './late.js';

const short = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }), many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, UPS = 'var(--good)', DOWNS = 'var(--bad)', AGO = '#8a93a6';
const key = l => h('div', { class: 'gl-key' }, l.map(([color, text, shape]) => h('span', {}, h('i', { class: shape, style: `background:${color}`, 'aria-hidden': 'true' }), text)));
const panel = (id, title, big, said, body, note) => h('section', { class: 'gl', id: 'gl-' + id }, h('h2', {}, h('a', { href: '#' + title[0] }, title[1])), h('p', { class: 'gl-big' }, big, said && h('small', {}, said)), body, note && h('p', { class: 'gl-note' }, note));

/** Two counts a day, one up and one down from the same line, on one scale. */
function mirror(host, list, names, label) {
  mount(host, w => {
    const H = 170, m = { l: 34, r: 4, t: 20, b: 22 }, top = Math.max(...list.map(d => d.up)), low = Math.max(...list.map(d => d.down)), y = v => m.t + (top - v) / (top + low || 1) * (H - m.t - m.b), band = (w - m.l - m.r) / list.length, bw = Math.min(24, band - 4), x = i => m.l + (i + .5) * band, svg = h('svg', { class: 'chart', viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': label });
    for (const t of niceTicks(-low, top, 5, Math.round)) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), stroke: t ? GRID : INK }), h('text', { x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end', fill: INK }, Math.abs(t)));
    const col = (i, v, up) => { const a = bw / 2, r = Math.min(4, a, Math.abs(y(v) - y(0))), s = up ? 1 : -1, end = y(up ? v : -v), at = y(0) - s; return h('path', { d: `M${x(i) - a} ${at}V${end + s * r}Q${x(i) - a} ${end} ${x(i) - a + r} ${end}H${x(i) + a - r}Q${x(i) + a} ${end} ${x(i) + a} ${end + s * r}V${at}Z`, fill: up ? UPS : DOWNS }); };
    list.forEach((d, i) => { if (d.up) svg.append(col(i, d.up, true)); if (d.down) svg.append(col(i, d.down, false)); }); const step = Math.ceil(list.length / Math.max(2, Math.floor((w - m.l) / 62)));
    list.forEach((d, i) => { if ((list.length - 1 - i) % step === 0) svg.append(h('text', { x: Math.min(x(i), w - m.r - 18), y: H - 6, fill: INK, 'text-anchor': 'middle' }, d.label)); });
    const lab = h('text', { x: m.l, y: 11, fill: TEXT, 'font-size': 12 }), shade = h('rect', { y: m.t, width: band, height: H - m.t - m.b, fill: TEXT, 'fill-opacity': .07, visibility: 'hidden' }); svg.append(lab); svg.prepend(shade);
    const at = e => { const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(list.length - 1, Math.floor(((e.clientX - b.left) / b.width * w - m.l) / band))), d = list[i]; shade.setAttribute('x', x(i) - band / 2); shade.setAttribute('visibility', 'visible'); lab.textContent = `${d.label}: ${d.up} ${names[0]}, ${d.down} ${names[1]}`; };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', () => { shade.setAttribute('visibility', 'hidden'); lab.textContent = ''; }); return svg;
  });
}
const company = (t, c, title) => h('a', { class: 't', href: '#company=' + encodeURIComponent(t), title: called(t, c, title) }, t);

function insiders({ rows, days, open = [] }) {
  const l = daily(rows, days), last = l.at(-1), host = h('div'); if (!last) return null; const yet = open.includes(last.day);
  return { node: panel('insiders', ['insiders', 'Insiders'], `${last.bought} bought, ${last.sold} sold`, ` ${short(last.day)}${yet ? ', so far' : ''}`, [key([[UPS, 'Bought by an insider'], [DOWNS, 'Sold by an insider']]), host], `In how many companies insiders bought or sold, by the day of the filing. Purchases outside the market and sales under $100,000 are not counted.`), draw: () => mirror(host, l.map(d => ({ label: short(d.day), up: d.bought, down: d.sold })), ['bought', 'sold'], `Companies that insiders bought and sold on each of ${l.length} trading days. The last day${yet ? ', so far' : ''}: ${last.bought} bought, ${last.sold} sold.`) };
}
function purchases(groups, days, title) {
  const l = largest(groups), top = l[0]; if (!top) return null;
  return { node: panel('largest', ['insiders', 'Largest purchases'], compact(top.v), ` into ${called(top.t, top.c, title)}`, h('ol', { class: 'gl-rows' }, l.map(g => h('li', {}, company(g.t, g.c, title), h('span', { class: 'gl-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(1.5, 100 * g.v / top.v)}%` })), h('b', {}, compact(g.v)), h('small', {}, `${g.who.length > 1 ? `${g.who.length} insiders` : g.who[0]?.r ? role(g.who[0].r).replace(/^10% owner$/i, 'An owner of over 10%') : 'One insider'}, $${g.p.toFixed(2)} a share${g.rows.every(r => r.w === 'b') ? ', in one block' : g.rows.every(r => r.x) ? ', on a plan set earlier' : ''}`)))), `The five largest on the market in the last ${many(days, 'trading day')}, as far as the filings say.`) };
}
function house(week, title) {
  const now = week.filter(timely), old = oldOnes(week), l = members(now), who = new Set(now.map(t => t.name)).size; if (!l.length) return null; const dots = (n, cls) => Array.from({ length: Math.min(n, 8) }, () => h('i', { class: cls }));
  return { node: panel('house', ['politics', 'House members'], many(now.length, 'trade'), ` by ${many(who, 'member')}`, [key([[UPS, 'A member who bought'], [DOWNS, 'A member who sold', 'sq']]), h('ol', { class: 'gl-rows gl-dots' }, l.map(g => h('li', {}, company(g.t, g.c, title), h('span', { 'aria-hidden': 'true' }, dots(g.up.length, 'up'), dots(g.down.length, 'down')), h('small', {}, [g.up.length && `${g.up.length} bought`, g.down.length && `${g.down.length} sold`].filter(Boolean).join(', ')))))], `From the reports of the last two weeks: the shares that the most members traded.${old ? ` Left out: ${many(old.n, 'trade')} made more than ${OLD} days before the report.` : ''}`) };
}
function treasury(d) {
  const at = TERMS.map((_, i) => i).filter(i => d.now[1][i] != null), names = at.map(i => TERMS[i].replace(' Mo', ' months').replace(' Yr', ' years').replace(/^1 (month|year)s/, '1 $1')), ten = TERMS.indexOf('10 Yr'), now = d.now[1][ten], ago = d.ago?.[1][ten], host = h('div'), said = h('div'), pc = v => `${v.toFixed(2)}%`;
  const show = i => fill(said, key([['var(--chart-line)', `${short(d.now[0])}${i == null ? '' : `, ${names[i]}: ${pc(d.now[1][at[i]])}`}`], ...(d.ago ? [[AGO, i == null || d.ago[1][at[i]] == null ? 'A year before' : `A year before: ${pc(d.ago[1][at[i]])}`]] : [])])); show(null);
  return { node: panel('treasury', ['cycle', 'U.S. Treasury'], pc(now), ` for ten years${ago ? `, ${pc(ago)} a year before` : ''}`, [said, host], 'What the government pays, from one month to thirty years.'), draw: () => linesChart(host, { series: [...(d.ago ? [{ name: 'A year before', color: AGO, values: at.map(i => d.ago[1][i]) }] : []), { name: 'Now', color: 'var(--chart-line)', values: at.map(i => d.now[1][i]) }], labels: names, label: `Treasury yields on ${short(d.now[0])}: ${pc(d.now[1][at[0]])} for ${names[0]}, ${pc(now)} for ten years, ${pc(d.now[1][at.at(-1)])} for ${names.at(-1)}${ago ? `. A year before ${pc(d.ago[1][at[0]])}, ${pc(ago)} and ${pc(d.ago[1][at.at(-1)])}` : ''}`, fmt: v => `${v.toFixed(0)}%`, height: 160, onAt: show }) };
}
function index(f) {
  const v = f.sp.at(-1), c = change(f.sp), host = h('div');
  return { node: panel('sp', ['cycle', 'S&P 500'], Math.round(v[1]).toLocaleString('en-US'), c != null && [' ', h('span', { class: c < 0 ? 'bad' : 'good' }, `${c < 0 ? '−' : '+'}${Math.abs(c * 100).toFixed(1)}%`), ` since ${new Date(f.sp[0][0] + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`], host, `One value a day up to ${short(v[0])}, from CNN.`), draw: () => lineChart(host, { values: f.sp.map(x => x[1]), labels: f.sp.map(x => `${short(x[0])}, ${x[0].slice(0, 4)}`), label: 'S&P 500 over one year', fmt: v => Math.round(v).toLocaleString('en-US'), zero: false, height: 186 }) };
}

/** A picture before those that come after it in the list. */
const place = (host, node, i) => { node.dataset.i = i; host.insertBefore(node, [...host.children].find(c => +c.dataset.i > i) || null); };
/** Fills host as the answers come, with a picture for each thing that is asked: functions that give a promise of insiders { rows, days, open: the days that are not complete }, groups [of five days], week (trades of House members), mood { v } and rates. empty: what to do when none of them came. lost: what to do when one did not come again, while the picture from before stands. */
export function glance(host, ask, { title, empty = () => { host.hidden = true; }, lost = () => {} }) {
  const parts = [[ask.insiders, insiders], [ask.groups, ({ groups, days }) => purchases(groups, days, title)], [ask.week, w => house(w, title)], [ask.mood, m => m && index(m.v)], [ask.rates, treasury]].filter(([get]) => get);
  // Drawn again: each picture is replaced when the new one is ready.
  if (host.querySelector('.gl:not(.wait)')) return parts.forEach(([get, make], i) => get().then(x => { const p = x && make(x), was = p && host.querySelector('#' + p.node.id); if (!p) return; p.node.dataset.i = i; if (was) was.replaceWith(p.node); else place(host, p.node, i); p.draw?.(); }).catch(lost)) /* the one from before stays */;
  const slots = parts.map((_, i) => h('section', { class: 'gl wait', 'aria-busy': 'true', 'data-i': i })); fill(host, slots); host.hidden = false;
  parts.forEach(([get, make], i) => get().then(x => { const p = x && make(x); if (!p) return slots[i].remove(); p.node.dataset.i = i; slots[i].replaceWith(p.node); p.draw?.(); }).catch(e => { console.error(e); slots[i].remove(); }).finally(() => { if (!host.children.length) empty(); }));
}
