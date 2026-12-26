// The hundred eyes of Argus. Where each one sits and where it looks are plain numbers, so tests can check them. Only eye(), watch() and fly() touch the page.
import { h } from '../assets/lib/dom.js';

/** Half an ellipse from left to right, a wide and b high: [length so far, x, y, angle], with y counted upwards from its foot. */
const arc = (a, b, n = 240) => { const l = [[0, -a, 0, Math.PI]]; for (let i = 1; i <= n; i++) { const t = Math.PI * (1 - i / n), x = a * Math.cos(t), y = b * Math.sin(t), p = l[i - 1]; l.push([p[0] + Math.hypot(x - p[1], y - p[2]), x, y, t]); } return l; };
/** The smallest half ellipse, `rise` times as high as it is wide, that clears these corners. They are [x, y] from the middle of its foot. */
export const clear = (corners, rise) => { const a0 = Math.max(...corners.map(([x, y]) => Math.hypot(x, y / rise))); return { a0, b0: a0 * rise }; };
/**
 * n seats between two half ellipses, like the eyes on the tail of a peacock: [{ x, y, s, t, row }], the middle from the foot of the arch, the width and the turn. Further out they are larger.
 * An eye is twice as wide as it is high. The number of rows is the one that leaves about the same room on all its sides.
 */
export function seats({ a0, b0, a1, b1 }, n = 100) {
  const A = a1 - a0, B = b1 - b0, R = Math.max(2, Math.round(Math.sqrt((0.86 * n * (A + B)) / arc((a0 + a1) / 2, (b0 + b1) / 2).at(-1)[0]))), size = i => 0.66 + (0.68 * (i + 0.5)) / R, sum = Array.from({ length: R }, (_, i) => size(i)).reduce((a, b) => a + b);
  let from = 0; const rows = Array.from({ length: R }, (_, row) => { const part = size(row) / sum, f = from + part / 2, a = a0 + A * f, b = b0 + B * f, path = arc(a, b), long = path.at(-1)[0]; from += part; return { row, part, a, b, path, long, share: long / size(row) }; });
  const all = rows.reduce((s, r) => s + r.share, 0); for (const r of rows) { const want = (r.share / all) * n; r.n = Math.floor(want); r.rest = want - r.n; }
  for (const r of [...rows].sort((p, q) => q.rest - p.rest).slice(0, n - rows.reduce((s, r) => s + r.n, 0))) r.n++;
  return rows.flatMap(({ row, part, a, b, path, long, n: k }) => Array.from({ length: k }, (_, i) => { const [, x, y, t] = path.find(p => p[0] >= ((i + 0.5) / k) * long); return { x, y, s: Math.min((long / k) * 0.75, (A * Math.abs(Math.cos(t)) + B * Math.sin(t)) * part * 1.6), t: Math.atan2(b * Math.cos(t), a * Math.sin(t)), row }; }));
}
/** How far the iris moves, in the units of the eye, to look at a point that is dx and dy away. The eye itself is turned by t. */
export function gaze(dx, dy, t = 0) { const d = Math.hypot(dx, dy), k = d ? Math.min(1, d / 130) / d : 0, c = Math.cos(t), s = Math.sin(t); return [(dx * c + dy * s) * k * 10, (dy * c - dx * s) * k * 5]; }

/** One eye as a picture. It is closed until it, or something around it, has the class "open". */
export const eye = () => h('svg', { class: 'eye', viewBox: '0 0 48 32', 'aria-hidden': 'true' }, h('path', { class: 'shut', d: 'M1 14Q24 34 47 14M9.5 20l-3.2 4.4M17 23l-1.6 5.2M24 24v5.4M31 23l1.6 5.2M38.5 20l3.2 4.4' }), h('g', { class: 'lid' }, h('path', { d: 'M1 16Q24-4 47 16 24 36 1 16Z' }), h('circle', { class: 'iris', cx: 24, cy: 16, r: 7.6 }), h('circle', { class: 'pupil', cx: 24, cy: 16, r: 3.5 }), h('circle', { class: 'light', cx: 26.6, cy: 13.2, r: 1.5 })));

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, some = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, ease = k => 1 - (1 - k) ** 3, part = (now, from, ms) => Math.max(0, Math.min(1, (now - from) / ms));
/**
 * Draws the hundred eyes on a canvas that fills its parent. They sit around `words`, look at the pointer, and read along in `field` while someone types.
 * Nothing runs while nobody can see them, and nothing moves for those who asked for less motion. close() shuts them and says where some of them were on the screen.
 */
export function watch(canvas, words, field) {
  const stage = canvas.parentElement, pen = canvas.getContext('2d'), still = calm(); let eyes = [], goal = null, seen = false, born = 0, shut = 0, was = 0, frame = 0, timer = 0, D = 1, ink = {};
  const caret = () => { const b = field.getBoundingClientRect(), o = stage.getBoundingClientRect(), c = getComputedStyle(field); pen.font = c.font; const w = pen.measureText(field.value.slice(0, field.selectionEnd ?? 0)).width - field.scrollLeft; return [b.left - o.left + parseFloat(c.paddingLeft) + Math.min(w, b.width - 48), b.top - o.top + b.height / 2]; };
  /** Sizes the canvas and gives every eye its seat. */
  function sit() {
    const o = stage.getBoundingClientRect(), W = o.width, H = o.height; if (!W || !H) return; D = Math.min(2, devicePixelRatio || 1); canvas.width = W * D; canvas.height = H * D; const css = getComputedStyle(stage); ink = Object.fromEntries(['sheet', 'fg', 'accent'].map(k => [k, css.getPropertyValue('--' + k).trim()]));
    // A title is as wide as its lines, not as wide as its box.
    const boxes = words.flatMap(e => { const r = document.createRange(); r.selectNodeContents(e); return e.matches('h1,p') ? [...r.getClientRects()] : [e.getBoundingClientRect()]; }).filter(r => r.width && r.height), foot = field.closest('.ask').getBoundingClientRect().bottom - o.top + 14, top = Math.min(...boxes.map(r => r.top)) - o.top;
    const reach = { a: W / 2 + 8, b: foot - 12 }, hole = clear(boxes.flatMap(r => [[Math.max(Math.abs(r.left - o.left - W / 2), Math.abs(r.right - o.left - W / 2)) + 30, Math.max(0, foot - r.top + o.top) + 18]]), reach.b / reach.a), around = Math.min(reach.a - hole.a0, reach.b - hole.b0) > 120;
    const shape = around ? { ...hole, a1: Math.min(reach.a, hole.a0 + 330), b1: Math.min(reach.b, hole.b0 + 330) } : { a0: W * 0.09, b0: W * 0.06, a1: W / 2 + 26, b1: top - 30 }, y = around ? foot : top - 20;
    eyes = shape.b1 - shape.b0 < 40 ? [] : seats(shape).map((e, i) => ({ ...e, x: W / 2 + e.x, y: y - e.y, i, gx: eyes[i]?.gx || 0, gy: eyes[i]?.gy || 0, lag: 0.1 + 0.1 * some(i), wake: e.row * 90 + some(i + 200) * 160, blink: 0 })); if (!goal || still) goal = caret(); cancelAnimationFrame(frame); tick(performance.now());
  }
  function draw(e, open) {
    const k = (e.s / 46) * D, up = 20 - 40 * open, c = Math.cos(e.t) * k, s = Math.sin(e.t) * k, lid = new Path2D(); pen.setTransform(c, s, -s, c, e.x * D, e.y * D); lid.moveTo(-23, 0); lid.quadraticCurveTo(0, up, 23, 0); lid.quadraticCurveTo(0, 20, -23, 0); lid.closePath();
    pen.lineWidth = ((1 + 0.5 * Math.min(1, e.s / 56)) * D) / k; pen.lineJoin = pen.lineCap = 'round'; pen.strokeStyle = ink.fg; pen.fillStyle = ink.sheet; pen.fill(lid);
    const dot = (x, y, r, color) => { pen.fillStyle = color; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill(); }; if (open > 0.05) { pen.save(); pen.clip(lid); dot(e.gx, e.gy, 7.6, ink.accent); dot(e.gx * 1.06, e.gy * 1.06, 3.5, ink.fg); dot(e.gx + 2.6, e.gy - 2.8, 1.5, '#fff'); pen.restore(); }
    pen.stroke(lid); if (open < 0.3) { pen.beginPath(); for (const [x, y, u, v] of [[-14.5, 5.9, -17.5, 10], [-7, 9, -8.5, 13.8], [0, 10, 0, 15], [7, 9, 8.5, 13.8], [14.5, 5.9, 17.5, 10]]) { pen.moveTo(x, y); pen.lineTo(u, v); } pen.globalAlpha = 1 - open / 0.3; pen.stroke(); pen.globalAlpha = 1; }
  }
  function tick(now) {
    frame = 0; born ||= now; const k = Math.min(3, (now - was) / 16.7 || 1); was = now; let more = false; pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height);
    for (const e of eyes) {
      const [x, y] = gaze(goal[0] - e.x, goal[1] - e.y, e.t), f = still ? 1 : 1 - (1 - e.lag) ** k; e.gx += (x - e.gx) * f; e.gy += (y - e.gy) * f; if (Math.abs(x - e.gx) + Math.abs(y - e.gy) > 0.04) more = true;
      let open = still ? 1 : ease(part(now, born + e.wake, 460)); if (open < 1) more = true; if (e.blink) { const b = part(now, e.blink, 210); open *= Math.abs(1 - 2 * b); if (b < 1) more = true; else e.blink = 0; } if (shut) { open *= 1 - part(now, shut + some(e.i + 90) * 80, 170); more = true; } draw(e, open);
    }
    if (more) move();
  }
  const move = () => { if (seen && !document.hidden) frame ||= requestAnimationFrame(tick); };
  const blink = () => { clearTimeout(timer); if (still || !seen || document.hidden) return; timer = setTimeout(() => { for (let i = 0; i < 1 + (Math.random() < 0.3); i++) { const e = eyes[Math.floor(Math.random() * eyes.length)]; if (e) e.blink = performance.now(); } move(); blink(); }, 900 + Math.random() * 1700); };
  const look = to => { if (still && goal) return; goal = to; move(); };
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) sit(); blink(); }).observe(canvas); const sizes = new ResizeObserver(() => { if (seen) sit(); }); for (const e of [stage, ...words]) sizes.observe(e); // A note under the field moves the words up, and the stage may stay as tall as it was.
  document.addEventListener('visibilitychange', () => { move(); blink(); }); document.fonts?.ready.then(() => { if (seen) sit(); });
  for (const k of ['pointermove', 'pointerdown']) addEventListener(k, e => { if (!seen) return; const o = stage.getBoundingClientRect(); look([e.clientX - o.left, e.clientY - o.top]); }, { passive: true }); for (const k of ['focus', 'input', 'keyup', 'click']) field.addEventListener(k, () => { if (seen) look(caret()); });
  return {
    open() { shut = born = 0; move(); },
    /** Shuts the lids. The answer comes when they are closed: the seats of the inner row, left to right, as places on the screen, or null when nobody saw them. */
    async close() { if (!seen || shut || !eyes.length) return null; const o = stage.getBoundingClientRect(), l = eyes.filter(e => e.row === 0).map(e => ({ x: e.x + o.left, y: e.y + o.top, s: e.s, t: e.t })); if (still) return null; shut = performance.now(); move(); await new Promise(r => setTimeout(r, 260)); return l; },
  };
}
/** Lets the pictures of some eyes come from their seats to where they stand now. */
export function fly(to, from) { to.forEach((svg, i) => { const b = svg.getBoundingClientRect(), p = from[Math.floor(((i + 0.5) / to.length) * from.length)]; svg.animate([{ transform: `translate(${p.x - b.left - b.width / 2}px,${p.y - b.top - b.height / 2}px) rotate(${p.t}rad) scale(${p.s / b.width})` }, { transform: 'none' }], { duration: 640, delay: i * 35, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); }); }
