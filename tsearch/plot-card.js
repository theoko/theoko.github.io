// The card with the curve of a function. plot.js reads the search and works out the points, this file draws them.
import { h, fill } from '../assets/lib/dom.js';
import { GRID, INK, LINE, TEXT, mount, niceTicks } from '../assets/lib/chart.js'; import { points } from './plot.js'; import { tongue } from './tongue.js';

const PI = [1, 2, 3, 4, 6];
/** 1.5708 -> "π/2", in a function with sine or cosine. */
const named = (v, trig) => { if (trig && v) for (const d of PI) { const n = v / Math.PI * d, k = Math.round(n); if (k && Math.abs(n - k) < 2e-4 && Math.abs(k) < 60) return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d > 1 ? `/${d}` : ''}`; } return null; };
/** "x^2 - 4" -> "x² − 4". */
export const written = t => t.replace(/\^(\d+)(?![\d.])/g, (_, n) => [...n].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')).replace(/\s*\*\s*/g, ' × ').replace(/(?<=[\w)|²³χπ⁰-⁹]) ?([-+]) ?/g, (_, c) => ` ${c} `).replace(/-/g, '−').replace(/\^\( ?(.+?) ?\)/g, '^($1)');
function draw(q, T, shown) {
  const { t, n } = T, p = points(q.f, q.from, q.to), H = 300, num = (v, d = 4) => n(+v.toPrecision(d), { maximumFractionDigits: 6 }).replace('-', '−'), pad = (p.hi - p.lo) * .06, [lo, hi] = [p.lo - pad, p.hi + pad];
  return w => {
    const m = { l: 56, r: 14, t: 22, b: 26 }, x = v => m.l + (v - q.from) / (q.to - q.from) * (w - m.l - m.r), y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b), svg = h('svg', { class: 'chart', viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': shown }), text = (at, up, to, s) => h('text', { x: at, y: up, 'text-anchor': to, fill: INK }, s);
    for (const v of niceTicks(lo, hi, 4)) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(v), y2: y(v), stroke: v ? GRID : INK }), text(m.l - 8, y(v) + 4, 'end', num(v))); for (const v of niceTicks(q.from, q.to, w > 500 ? 8 : 5)) svg.append(h('line', { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b, stroke: v ? GRID : INK }), text(x(v), H - 8, 'middle', num(v)));
    // The curve stands in a frame of its own that cuts off what is higher. A step, as in tan x or floor(x), is a gap and no line.
    const [W, tallest] = [w - m.l - m.r, H - m.t - m.b], top = v => Math.max(-9 * H, Math.min(9 * H, y(v) - m.t)), { xs, ys } = p, tall = hi - lo; let d = ''; ys.forEach((u, k) => { if (u === null) return; const a = ys[k - 1] ?? null, by = a === null ? 0 : Math.abs(u - a), side = [ys[k - 2] ?? null, ys[k + 1] ?? null], gap = a === null || u > hi && a < lo || u < lo && a > hi || by > tall / 1e3 && side.every(v => v !== null) && by > 20 * (Math.abs(a - side[0]) + Math.abs(side[1] - u)); d += `${gap ? 'M' : 'L'}${(x(xs[k]) - m.l).toFixed(1)} ${top(u).toFixed(1)}`; });
    svg.append(h('svg', { x: m.l, y: m.t - 2, width: W, height: tallest + 4, viewBox: `0 -2 ${W} ${tallest + 4}` }, h('path', { d, fill: 'none', stroke: LINE, 'stroke-width': 2, 'stroke-linejoin': 'round' }))); const line = h('line', { y1: m.t, y2: H - m.b, stroke: INK, visibility: 'hidden' }), dot = h('circle', { r: 4, fill: LINE, visibility: 'hidden' }), lab = h('text', { y: 14, fill: TEXT, 'font-size': 12.5 }); svg.append(line, dot, lab);
    const at = e => { const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(p.xs.length - 1, Math.round(((e.clientX - b.left) / b.width * w - m.l) / (w - m.l - m.r) * (p.xs.length - 1)))), v = p.xs[i], u = p.ys[i], right = x(v) > w / 2; line.setAttribute('x1', x(v)); line.setAttribute('x2', x(v)); line.setAttribute('visibility', 'visible'); dot.setAttribute('visibility', u === null || u > hi || u < lo ? 'hidden' : 'visible'); if (u !== null) { dot.setAttribute('cx', x(v)); dot.setAttribute('cy', y(u)); } lab.textContent = `x = ${num(v, 3)}   y = ${u === null ? t('none', 'δεν ορίζεται') : num(u)}`; lab.setAttribute('x', right ? w - m.r : m.l); lab.setAttribute('text-anchor', right ? 'end' : 'start'); };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', () => { for (const s of [line, dot]) s.setAttribute('visibility', 'hidden'); lab.textContent = ''; }); return svg;
  };
}
/** What happens between the two ends, in words: where the curve is 0 and where it turns. */
export function told(q, T) {
  const { t, n } = T, p = points(q.f, q.from, q.to), num = v => named(v, q.trig) || n(+v.toPrecision(6), { maximumFractionDigits: 4 }).replace(/^-/, '−'), and = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(T.el ? ' · ' : ', ')} ${t('and', 'και')} ${l.at(-1)}`), lines = []; if (p.zeros.length && p.zeros.length < 9) lines.push(t(`It is 0 at x = ${and(p.zeros.map(num))}.`, `Μηδενίζεται για x = ${and(p.zeros.map(num))}.`)); else if (!p.zeros.length && !p.ys.includes(0)) lines.push(t('It is not 0 anywhere here.', 'Δεν μηδενίζεται πουθενά εδώ.'));
  for (const [up, en, el] of [[true, 'Local maximum at', 'Τοπικό μέγιστο στο'], [false, 'Local minimum at', 'Τοπικό ελάχιστο στο']]) { const l = p.turns.filter(x => x[2] === up); if (l.length && l.length < 5) lines.push(`${t(en, el)} ${and(l.map(([a, b]) => `(${num(a)}${T.el ? '; ' : ', '}${n(b, { maximumFractionDigits: 4 }).replace('-', '−')})`))}.`); } return lines;
}
export const plotCard = ({ say, big }) => ({
  plot: q => {
    const T = { ...tongue(q.el), el: q.el }, { t } = T, name = `y = ${written(q.text)}`, chart = h('div', { style: '--chart-line:var(--accent);--chart-ink:var(--muted);--chart-grid:var(--line)' }), words = h('div'), range = say(), view = { ...q }, short = v => T.n(+v.toPrecision(3), { maximumFractionDigits: 3 }).replace('-', '−'), nr = (from, to) => t(`x from ${short(from)} to ${short(to)}`, `x από ${short(from)} έως ${short(to)}`);
    const show = () => { const l = told(view, T); fill(range, nr(view.from, view.to)); fill(words, l.map(x => say(x))); mount(chart, draw(view, T, `${name}, ${nr(view.from, view.to)}. ${l.join(' ')}`)); }, zoom = by => () => { const mid = (view.from + view.to) / 2, half = (view.to - view.from) / 2 * by; if (half < 1e-3 || half > 1e5 || !points(q.f, mid - half, mid + half)) return; [view.from, view.to] = [mid - half, mid + half]; show(); }, button = (text, onclick) => h('button', { class: 'linkish', type: 'button', onclick }, text);
    show(); return [t('GRAPH', 'ΓΡΑΦΙΚΗ ΠΑΡΑΣΤΑΣΗ'), big(name), range, chart, words, h('div', { class: 'acts' }, button(t('Closer', 'Πιο κοντά'), zoom(.5)), button(t('Further away', 'Πιο μακριά'), zoom(2)))];
  },
});
