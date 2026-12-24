// The day at a glance: six small pictures on the start page. Four come from files of this site and stand at once, two wait for CNN.
import { h, fill, compact } from '../assets/lib/dom.js';
import { GRID, INK, TEXT, lineChart, linesChart, mount, niceTicks } from '../assets/lib/chart.js';
import { TERMS } from './curve.js';
import { arc, change, daily, largest, members, onDial, role } from './glance.js'; import { OLD, oldOnes, timely } from './late.js';

const short = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }), many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, UPS = 'var(--good)', DOWNS = 'var(--bad)', AGO = '#8a93a6';
const key = l => h('div', { class: 'gl-key' }, l.map(([color, text, shape]) => h('span', {}, h('i', { class: shape, style: `background:${color}`, 'aria-hidden': 'true' }), text)));
const panel = (id, title, big, said, body, note) => h('section', { class: 'gl', id: 'gl-' + id }, h('h2', {}, h('a', { href: '#' + title[0] }, title[1])), h('p', { class: 'gl-big' }, big, said && h('small', {}, said)), body, note && h('p', { class: 'gl-note' }, note));

/** Two counts a day, one up and one down from the same line, on one scale. */
function mirror(host, list, names, label) {
  mount(host, w => {
    const H = 170, m = { l: 34, r: 4, t: 20, b: 22 }, top = Math.max(...list.map(d => d.up)), low = Math.max(...list.map(d => d.down)), y = v => m.t + (top - v) / (top + low || 1) * (H - m.t - m.b), band = (w - m.l - m.r) / list.length, bw = Math.min(24, band - 4), x = i => m.l + (i + .5) * band, svg = h('svg', { class: 'chart', viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': label });
    for (const t of niceTicks(-low, top, 5)) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), stroke: t ? GRID : INK }), h('text', { x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end', fill: INK }, Math.abs(t)));
    const col = (i, v, up) => { const a = bw / 2, r = Math.min(4, a, Math.abs(y(v) - y(0))), s = up ? 1 : -1, end = y(up ? v : -v), at = y(0) - s; return h('path', { d: `M${x(i) - a} ${at}V${end + s * r}Q${x(i) - a} ${end} ${x(i) - a + r} ${end}H${x(i) + a - r}Q${x(i) + a} ${end} ${x(i) + a} ${end + s * r}V${at}Z`, fill: up ? UPS : DOWNS }); };
    list.forEach((d, i) => { if (d.up) svg.append(col(i, d.up, true)); if (d.down) svg.append(col(i, d.down, false)); }); const step = Math.ceil(list.length / Math.max(2, Math.floor((w - m.l) / 62)));
    list.forEach((d, i) => { if ((list.length - 1 - i) % step === 0) svg.append(h('text', { x: Math.min(x(i), w - m.r - 18), y: H - 6, fill: INK, 'text-anchor': 'middle' }, d.label)); });
    const lab = h('text', { x: m.l, y: 11, fill: TEXT, 'font-size': 12 }), shade = h('rect', { y: m.t, width: band, height: H - m.t - m.b, fill: TEXT, 'fill-opacity': .07, visibility: 'hidden' }); svg.append(lab); svg.prepend(shade);
    const at = e => { const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(list.length - 1, Math.floor(((e.clientX - b.left) / b.width * w - m.l) / band))), d = list[i]; shade.setAttribute('x', x(i) - band / 2); shade.setAttribute('visibility', 'visible'); lab.textContent = `${d.label}: ${d.up} ${names[0]}, ${d.down} ${names[1]}`; };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', () => { shade.setAttribute('visibility', 'hidden'); lab.textContent = ''; }); return svg;
  });
}
const company = (t, c, title) => h('a', { class: 't', href: '#company=' + encodeURIComponent(t), title: title(c) }, t);

function insiders({ rows, days }) {
  const l = daily(rows, days), last = l.at(-1), host = h('div'); if (!last) return null;
  return { node: panel('insiders', ['insiders', 'Insiders'], `${last.bought} bought, ${last.sold} sold`, ` ${short(last.day)}`, [key([[UPS, 'Bought by an insider'], [DOWNS, 'Sold by an insider']]), host], `Companies whose insiders bought or sold, by the day of the filing, ${many(l.length, 'trading day')}.`), draw: () => mirror(host, l.map(d => ({ label: short(d.day), up: d.bought, down: d.sold })), ['bought', 'sold'], `Companies that insiders bought and sold on each of ${l.length} trading days. The last day: ${last.bought} bought, ${last.sold} sold.`) };
}
function purchases(groups, days, title) {
  const l = largest(groups), top = l[0]; if (!top) return null;
  return { node: panel('largest', ['insiders', 'Largest purchases'], compact(top.v), ` into ${title(top.c)}`, h('ol', { class: 'gl-rows' }, l.map(g => h('li', {}, company(g.t, g.c, title), h('span', { class: 'gl-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(1.5, 100 * g.v / top.v)}%` })), h('b', {}, compact(g.v)), h('small', {}, `${g.who.length > 1 ? `${g.who.length} insiders` : g.who[0]?.r ? role(g.who[0].r) : 'one insider'} at $${g.p.toFixed(2)}${g.rows.every(r => r.w === 'b') ? ', in one block' : g.rows.every(r => r.x) ? ', on a plan set earlier' : ''}`)))), `Companies on an exchange, ${many(days, 'trading day')}.`) };
}
function house(week, title) {
  const now = week.filter(timely), old = oldOnes(week), l = members(now), who = new Set(now.map(t => t.name)).size; if (!l.length) return null; const dots = (n, cls) => Array.from({ length: Math.min(n, 8) }, () => h('i', { class: cls }));
  return { node: panel('house', ['politics', 'House members'], many(now.length, 'trade'), ` by ${many(who, 'member')}`, [key([[UPS, 'A member who bought'], [DOWNS, 'A member who sold', 'sq']]), h('ol', { class: 'gl-rows gl-dots' }, l.map(g => h('li', {}, company(g.t, g.c, title), h('span', { 'aria-hidden': 'true' }, dots(g.up.length, 'up'), dots(g.down.length, 'down')), h('small', {}, [g.up.length && `${g.up.length} bought`, g.down.length && `${g.down.length} sold`].filter(Boolean).join(', ')))))], `Reports of two weeks, and the shares that most members traded.${old ? ` Left out: ${many(old.n, 'trade')} made more than ${OLD} days before the report.` : ''}`) };
}
function treasury(d) {
  const at = TERMS.map((_, i) => i).filter(i => d.now[1][i] != null), names = at.map(i => TERMS[i].replace(' Mo', ' months').replace(' Yr', ' years').replace(/^1 (month|year)s/, '1 $1')), ten = TERMS.indexOf('10 Yr'), now = d.now[1][ten], ago = d.ago?.[1][ten], host = h('div'), said = h('div'), pc = v => `${v.toFixed(2)}%`;
  const show = i => fill(said, key([['var(--chart-line)', `${short(d.now[0])}${i == null ? '' : `, ${names[i]}: ${pc(d.now[1][at[i]])}`}`], ...(d.ago ? [[AGO, i == null || d.ago[1][at[i]] == null ? 'A year before' : `A year before: ${pc(d.ago[1][at[i]])}`]] : [])])); show(null);
  return { node: panel('treasury', ['cycle', 'U.S. Treasury'], pc(now), ` for ten years${ago ? `, ${pc(ago)} a year before` : ''}`, [said, host], 'What the government pays, from one month to thirty years.'), draw: () => linesChart(host, { series: [...(d.ago ? [{ name: 'A year before', color: AGO, values: at.map(i => d.ago[1][i]) }] : []), { name: 'Now', color: 'var(--chart-line)', values: at.map(i => d.now[1][i]) }], labels: names, label: `Treasury yields from one month to thirty years on ${short(d.now[0])}${d.ago ? ' and a year before' : ''}`, fmt: v => `${v.toFixed(0)}%`, height: 160, onAt: show }) };
}
function index(f) {
  const v = f.sp.at(-1), c = change(f.sp), host = h('div');
  return { node: panel('sp', ['cycle', 'S&P 500'], Math.round(v[1]).toLocaleString('en-US'), c != null && [' ', h('span', { class: c < 0 ? 'bad' : 'good' }, `${c < 0 ? '−' : '+'}${Math.abs(c * 100).toFixed(1)}%`), ` since ${new Date(f.sp[0][0] + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`], host, `Closes up to ${short(v[0])}, from CNN.`), draw: () => lineChart(host, { values: f.sp.map(x => x[1]), labels: f.sp.map(x => short(x[0])), label: 'S&P 500 over one year', fmt: v => Math.round(v).toLocaleString('en-US'), zero: false, height: 186 }) };
}
const ZONES = [[0, 25, 'Extreme fear'], [25, 45, 'Fear'], [45, 55, 'Neutral'], [55, 75, 'Greed'], [75, 100, 'Extreme greed']], zone = v => ZONES.find(z => v < z[1]) || ZONES[4];
function fear(f) {
  const [x, y] = onDial(f.score, 74), dial = h('svg', { class: 'chart gl-dial', viewBox: '-104 -100 208 112', role: 'img', 'aria-label': `Fear and Greed ${Math.round(f.score)} of 100, ${zone(f.score)[2]}` }, ZONES.map(([a, b]) => h('path', { d: arc(a + (a ? .7 : 0), b - (b < 100 ? .7 : 0), 90), fill: 'none', stroke: zone(f.score)[0] === a ? 'var(--accent)' : 'var(--line2)', 'stroke-width': 13 })), h('line', { x1: 0, y1: 0, x2: x, y2: y, stroke: TEXT, 'stroke-width': 3, 'stroke-linecap': 'round' }), h('circle', { r: 6, fill: TEXT }), h('text', { x: -90, y: 11, fill: INK, 'text-anchor': 'middle', 'font-size': 10 }, '0'), h('text', { x: 90, y: 11, fill: INK, 'text-anchor': 'middle', 'font-size': 10 }, '100'));
  const was = [['A week ago', f.week], ['A month ago', f.month], ['A year ago', f.year]].filter(([, v]) => Number.isFinite(v));
  return { node: panel('fear', ['sentiment=fear', 'Fear & Greed'], Math.round(f.score), ` ${zone(f.score)[2].toLowerCase()}`, h('div', { class: 'gl-fear' }, dial, was.length > 0 && h('dl', {}, was.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, `${Math.round(v)}, ${zone(v)[2].toLowerCase()}`))))), 'The index of CNN, 0 to 100.') };
}

/** Fills host as the answers come. ask: functions that give a promise of insiders { rows, days }, groups [of five days], week (trades of House members), rates and mood { v }. */
export function glance(host, ask, { title }) {
  const parts = [[ask.insiders, insiders], [ask.groups, ({ groups, days }) => purchases(groups, days, title)], [ask.week, w => house(w, title)], [ask.rates, treasury], [ask.mood, m => m && index(m.v)], [ask.mood, m => m && fear(m.v)]];
  const slots = parts.map(() => h('section', { class: 'gl wait', 'aria-busy': 'true' })); fill(host, slots); host.hidden = false;
  parts.forEach(([get, make], i) => get().then(x => { const p = x && make(x); if (!p) return slots[i].remove(); slots[i].replaceWith(p.node); p.draw?.(); }).catch(e => { console.error(e); slots[i].remove(); }).finally(() => { if (!host.children.length) host.hidden = true; }));
}
