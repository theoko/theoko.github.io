// Small SVG charts: one series each, hover read-out, resizes with its container.
import { h, fill } from './dom.js';

export const UP = 'var(--chart-up, #1fa893)', DOWN = 'var(--chart-down, #e2725b)', LINE = 'var(--chart-line, #9cc9a8)', GRID = 'var(--chart-grid, rgba(236,235,230,.12))', INK = 'var(--chart-ink, rgba(236,235,230,.66))', TEXT = 'var(--fg, #ecebe6)';

const between = (lo, hi, step) => { const out = []; for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toPrecision(12)); return out; };
/** Whether the label of a tick says its value. One that is rounded away does not: 2.5 as "3". Its neighbours tell, because a rounded number sits in the middle of the values that share its label. A neighbour in another unit, such as 900 next to 1K, says nothing. */
const exact = (t, step, fmt) => { const say = v => String(fmt(v)), s = say(t), unit = x => x.replace(/[\d.,]/g, ''), [a, b] = [t - step / 5.3, t + step / 5.3].map(say); return unit(a) !== unit(s) || unit(b) !== unit(s) || (a === s) === (b === s); };
/** Round values between two ends, about n of them. With `fmt` every label is true and stands there once, so whole numbers get no line at a half. */
export function niceTicks(lo, hi, n = 4, fmt = null) {
  if (lo === hi) { lo -= 1; hi += 1; } const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw)), steps = [1, 2, 2.5, 5, 10, 20, 50, 100].map(m => m * p), at = steps.findIndex(s => s >= raw), first = between(lo, hi, steps[at]); if (!fmt) return first;
  for (const step of [steps[at], ...(at === 2 ? [steps[1]] : []), ...steps.slice(at + 1)]) { const l = between(lo, hi, step), names = l.map(fmt).filter(Boolean); if (l.length > 1 && new Set(names).size === names.length && l.every(t => exact(t, step, fmt))) return l; } return first;
}

/** What a line shows, for somebody who cannot see it: where it starts and ends, and its lowest and highest value. */
const said = (label, v, at, fmt) => (v.length < 2 ? label : `${label}. ${at[0]}: ${fmt(v[0])}, ${at.at(-1)}: ${fmt(v.at(-1))}. ${document.documentElement.lang === 'el' ? 'Χαμηλότερο' : 'Lowest'} ${fmt(Math.min(...v))}, ${document.documentElement.lang === 'el' ? 'υψηλότερο' : 'highest'} ${fmt(Math.max(...v))}.`);

/** Redraws on resize; `draw(width)` returns an <svg>. */
export function mount(host, draw) {
  const go = () => { const w = Math.floor(host.clientWidth); if (w > 40 && w !== host._w) { host._w = w; fill(host, draw(w)); } };
  host._ro?.disconnect(); host._w = 0;
  host._ro = new ResizeObserver(go); host._ro.observe(host); go();
}

function frame(w, H, { lo, hi, fmt, m }) {
  const y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
  const svg = h('svg', { class: 'chart', viewBox: `0 0 ${w} ${H}`, role: 'img' });
  for (const t of niceTicks(lo, hi, 4, fmt)) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), stroke: GRID }), h('text', { x: m.l - 8, y: y(t) + 4, 'text-anchor': 'end', fill: INK }, fmt(t)));
  return { svg, y };
}
function readout(svg, w, H, m, n, x, text) {
  const line = h('line', { y1: m.t, y2: H - m.b, stroke: INK, visibility: 'hidden' }), lab = h('text', { y: 12, fill: TEXT, 'font-size': 12.5 });
  svg.append(line, lab);
  const at = e => {
    const b = svg.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * w; let i = 0, best = Infinity;
    for (let k = 0; k < n; k++) { const d = Math.abs(x(k) - px); if (d < best) { best = d; i = k; } }
    line.setAttribute('x1', x(i)); line.setAttribute('x2', x(i)); line.setAttribute('visibility', 'visible');
    lab.textContent = text(i); const right = x(i) > w / 2; lab.setAttribute('x', right ? w - m.r : m.l); lab.setAttribute('text-anchor', right ? 'end' : 'start');
  };
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
  svg.addEventListener('pointerleave', () => { line.setAttribute('visibility', 'hidden'); lab.textContent = ''; });
}

export function lineChart(host, { values, labels, label, fmt = String, height = 240, zero = true }) {
  mount(host, w => {
    const m = { l: 62, r: 14, t: 22, b: 26 }, H = height, n = values.length;
    let lo = Math.min(...values, zero ? 0 : Infinity), hi = Math.max(...values, zero ? 0 : -Infinity); const pad = (hi - lo || 1) * .06; lo -= pad; hi += pad;
    const { svg, y } = frame(w, H, { lo, hi, fmt, m }), x = i => m.l + (n < 2 ? .5 : i / (n - 1)) * (w - m.l - m.r);
    svg.setAttribute('aria-label', said(label, values, labels, fmt));
    if (zero) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(0), y2: y(0), stroke: INK }));
    svg.append(h('path', { d: values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(''), fill: 'none', stroke: LINE, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    if (n) svg.append(h('circle', { cx: x(n - 1), cy: y(values[n - 1]), r: 4, fill: LINE }), h('text', { x: m.l, y: H - 8, fill: INK }, labels[0]), h('text', { x: w - m.r, y: H - 8, fill: INK, 'text-anchor': 'end' }, labels[n - 1]));
    readout(svg, w, H, m, n, x, i => `${labels[i]}  ${fmt(values[i])}`);
    return svg;
  });
}

/** Several lines on one scale. Names stand at the line ends where there is room; `onAt(i)` tells the page which point the pointer is on, null when it leaves. */
/** A line may end early: null stands for a point that is not there. */
export function linesChart(host, { series, labels, label, fmt = String, height = 300, onAt = () => {} }) {
  mount(host, w => {
    const wide = w > 560, m = { l: 56, r: wide ? 118 : 12, t: 14, b: 26 }, H = height, n = labels.length, all = series.flatMap(s => s.values).filter(v => v != null), end = s => s.values.findLastIndex(v => v != null);
    let lo = Math.min(...all, 0), hi = Math.max(...all, 0); const pad = (hi - lo || 1) * .06; lo -= pad; hi += pad;
    const { svg, y } = frame(w, H, { lo, hi, fmt, m }), x = i => m.l + (n < 2 ? .5 : i / (n - 1)) * (w - m.l - m.r), line = h('line', { y1: m.t, y2: H - m.b, stroke: INK, visibility: 'hidden' }); svg.setAttribute('aria-label', label);
    svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(0), y2: y(0), stroke: INK }), line);
    const dots = series.map(s => { svg.append(h('path', { d: s.values.map((v, i) => (v == null ? '' : `${i && s.values[i - 1] != null ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)).join(''), fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round' })); const c = h('circle', { cx: x(end(s)), cy: y(s.values[end(s)]), r: 4, fill: s.color, stroke: 'var(--sheet)', 'stroke-width': 2 }); return c; }); svg.append(...dots);
    if (wide) { let last = -Infinity; for (const s of series.filter(s => end(s) < n - 1)) svg.append(h('text', { x: x(end(s)) + 10, y: y(s.values[end(s)]) - 8, fill: TEXT }, s.short || s.name)); for (const s of series.filter(s => end(s) === n - 1).sort((a, b) => b.values[n - 1] - a.values[n - 1])) { last = Math.max(last + 15, y(s.values[n - 1]) + 4); svg.append(h('text', { x: w - m.r + 10, y: last, fill: TEXT }, s.short || s.name)); } }
    svg.append(h('text', { x: m.l, y: H - 8, fill: INK }, labels[0]), h('text', { x: w - m.r, y: H - 8, fill: INK, 'text-anchor': 'end' }, labels[n - 1]));
    const put = i => { line.setAttribute('visibility', i == null ? 'hidden' : 'visible'); const k = i ?? n - 1; line.setAttribute('x1', x(k)); line.setAttribute('x2', x(k)); dots.forEach((c, j) => { const s = series[j], q = i == null ? end(s) : k, v = s.values[q]; c.setAttribute('visibility', v == null ? 'hidden' : 'visible'); if (v == null) return; c.setAttribute('cx', x(q)); c.setAttribute('cy', y(v)); }); onAt(i); };
    const at = e => { const b = svg.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * w; put(Math.max(0, Math.min(n - 1, Math.round((px - m.l) / (w - m.l - m.r) * (n - 1))))); };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', () => put(null)); return svg;
  });
}

/** Columns around zero: teal above, orange below. Position carries the sign too, so color is never the only cue. */
/** Dots on two scales. `line` marks one place on the lower scale, and `named` writes a word next to a few of the dots. The dot nearest to the pointer says what it is. */
export function dotsChart(host, { points, line, named = [], label, fmtX = String, fmtY = String, titleX = '', height = 300 }) {
  mount(host, w => {
    const m = { l: 62, r: 14, t: 26, b: 44 }, H = height, xs = [...points.map(p => p.x), ...(line ? [line.x] : [])], ys = points.map(p => p.y), px = (Math.max(...xs) - Math.min(...xs) || 1) * .04, py = (Math.max(...ys) - Math.min(...ys) || 1) * .08;
    const x0 = Math.min(...xs) - px, x1 = Math.max(...xs) + px, { svg, y } = frame(w, H, { lo: Math.min(...ys) - py, hi: Math.max(...ys) + py, fmt: fmtY, m }), x = v => m.l + (v - x0) / (x1 - x0) * (w - m.l - m.r); svg.setAttribute('aria-label', label);
    for (const t of niceTicks(x0, x1, w < 480 ? 3 : 6)) svg.append(h('text', { x: x(t), y: H - 24, fill: INK, 'text-anchor': 'middle' }, fmtX(t))); if (titleX) svg.append(h('text', { x: m.l + (w - m.l - m.r) / 2, y: H - 6, fill: INK, 'text-anchor': 'middle' }, titleX));
    if (Math.min(...ys) < 0) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(0), y2: y(0), stroke: INK }));
    for (const p of points) svg.append(h('circle', { cx: x(p.x), cy: y(p.y), r: 4, fill: LINE, 'fill-opacity': .5 }));
    if (line) svg.append(h('line', { x1: x(line.x), x2: x(line.x), y1: m.t, y2: H - m.b, stroke: TEXT, 'stroke-dasharray': '4 4' }), h('text', { x: x(line.x) - 6, y: m.t + 12, fill: TEXT, 'text-anchor': 'end' }, line.text));
    for (const { point: p, text } of named) { const right = x(p.x) > w * .7; svg.append(h('circle', { cx: x(p.x), cy: y(p.y), r: 5, fill: LINE, stroke: TEXT, 'stroke-width': 1.5 }), h('text', { x: x(p.x) + (right ? -9 : 9), y: y(p.y) + 4, fill: TEXT, 'text-anchor': right ? 'end' : 'start', style: 'paint-order:stroke;stroke:var(--sheet,transparent);stroke-width:4px;stroke-linejoin:round' }, text)); }
    const ring = h('circle', { r: 6, fill: 'none', stroke: TEXT, 'stroke-width': 2, visibility: 'hidden' }), lab = h('text', { x: m.l, y: 13, fill: TEXT, 'font-size': 12.5 }); svg.append(ring, lab);
    const at = e => { const b = svg.getBoundingClientRect(), cx = (e.clientX - b.left) / b.width * w, cy = (e.clientY - b.top) / b.height * H; let best = null, far = Infinity; for (const p of points) { const d = (x(p.x) - cx) ** 2 + (y(p.y) - cy) ** 2; if (d < far) { far = d; best = p; } } if (!best) return; ring.setAttribute('cx', x(best.x)); ring.setAttribute('cy', y(best.y)); ring.setAttribute('visibility', 'visible'); lab.textContent = best.text; };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', () => { ring.setAttribute('visibility', 'hidden'); lab.textContent = ''; }); return svg;
  });
}

/** `aside` holds a second number for each bar, drawn as a short line across it, such as what was expected. `labels` may be a function, when the words depend on the room: it changes when a phone is turned. */
export function barChart(host, { values, labels, label, fmt = String, height = 220, every, mark, aside, names = () => (typeof labels === 'function' ? labels() : labels), read = i => `${names()[i]}  ${fmt(values[i])}` }) {
  mount(host, w => {
    const m = { l: 62, r: 14, t: 22, b: 26 }, H = height, n = values.length;
    let lo = Math.min(...values, 0), hi = Math.max(...values, ...aside || [], 0); const pad = (hi - lo || 1) * .06; if (lo < 0) lo -= pad; hi += pad;
    const { svg, y } = frame(w, H, { lo, hi, fmt, m }), band = (w - m.l - m.r) / Math.max(n, 1), bw = Math.max(1, Math.min(24, band - 2)), x = i => m.l + (i + .5) * band;
    svg.setAttribute('aria-label', label);
    values.forEach((v, i) => { const a = y(Math.max(v, 0)), hgt = Math.abs(y(v) - y(0)); if (v) svg.append(h('rect', { x: x(i) - bw / 2, y: a, width: bw, height: Math.max(1, hgt), rx: Math.min(3, bw / 3), fill: v > 0 ? UP : DOWN })); });
    svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(0), y2: y(0), stroke: INK }));
    aside?.forEach((v, i) => svg.append(h('line', { x1: x(i) - bw / 2 - 5, x2: x(i) + bw / 2 + 5, y1: y(v), y2: y(v), stroke: 'var(--chart-aside, currentColor)', 'stroke-width': 3, 'stroke-linecap': 'round' })));
    if (mark) { const right = mark.i > n / 2; svg.append(h('line', { x1: x(mark.i), x2: x(mark.i), y1: m.t, y2: H - m.b, stroke: 'currentColor', 'stroke-width': 2, 'stroke-dasharray': '5 4' }), h('text', { x: x(mark.i) + (right ? -7 : 7), y: m.t + 10, fill: 'currentColor', 'text-anchor': right ? 'end' : 'start' }, mark.name)); }
    const step = every || Math.ceil(n / Math.max(2, Math.floor((w - m.l) / 74)));
    names().forEach((t, i) => { if (i % step === 0) svg.append(h('text', { x: x(i), y: H - 8, fill: INK, 'text-anchor': 'middle' }, t)); });
    readout(svg, w, H, m, n, x, read);
    return svg;
  });
}

/** Candles with labelled horizontal levels and marked points. */
/** slots: room for this many candles, for a session that is still going on. */
export function candleChart(host, { bars, slots = 0, levels = [], marks = [], label, fmt = v => v.toFixed(2), time, height = 340 }) {
  mount(host, w => {
    const m = { l: 66, r: 96, t: 22, b: 26 }, H = height, n = bars.length;
    let lo = Math.min(...bars.map(b => b.l)), hi = Math.max(...bars.map(b => b.h)); const span = hi - lo || 1;
    for (const l of levels) if (l.v > lo - span && l.v < hi + span) { lo = Math.min(lo, l.v); hi = Math.max(hi, l.v); }
    const pad = (hi - lo) * .05; lo -= pad; hi += pad;
    const { svg, y } = frame(w, H, { lo, hi, fmt, m }), band = (w - m.l - m.r) / Math.max(n, slots), bw = Math.max(1, Math.min(9, band - 2)), x = i => m.l + (i + .5) * band;
    svg.setAttribute('aria-label', label);
    bars.forEach((b, i) => { const c = b.c >= b.o ? UP : DOWN, a = y(Math.max(b.o, b.c)); svg.append(h('line', { x1: x(i), x2: x(i), y1: y(b.h), y2: y(b.l), stroke: c }), h('rect', { x: x(i) - bw / 2, y: a, width: bw, height: Math.max(1, Math.abs(y(b.o) - y(b.c))), fill: c })); });
    const placed = [];
    for (const l of levels.filter(l => l.v > lo && l.v < hi).sort((a, b) => b.v - a.v)) {
      let ty = y(l.v) + 4; if (placed.length && ty - placed[placed.length - 1] < 13) ty = placed[placed.length - 1] + 13; placed.push(ty);
      svg.append(h('line', { x1: m.l, x2: w - m.r, y1: y(l.v), y2: y(l.v), stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }), h('text', { x: w - m.r + 6, y: ty, fill: TEXT }, l.name));
    }
    for (const k of marks) { const i = bars.findIndex(b => b.min === k.min); if (i >= 0) svg.append(h('circle', { cx: x(i), cy: y(k.v), r: k.r || 5, fill: k.color || TEXT, stroke: '#111215', 'stroke-width': 2 }, h('title', {}, k.name))); }
    svg.append(h('text', { x: m.l, y: H - 8, fill: INK }, time(bars[0])), (n >= slots || x(n - 1) > m.l + 90) && h('text', { x: n < slots ? x(n - 1) : w - m.r, y: H - 8, fill: INK, 'text-anchor': n < slots ? 'middle' : 'end' }, time(bars[n - 1])) || '');
    readout(svg, w, H, m, n, x, i => { const b = bars[i]; return `${time(b)}  O ${fmt(b.o)}  H ${fmt(b.h)}  L ${fmt(b.l)}  C ${fmt(b.c)}`; });
    return svg;
  });
}
