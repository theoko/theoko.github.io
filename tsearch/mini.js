// The ring around the search box: the real index, every page a dot, every link a line. The middle of the map is nearly empty, so that is where the words stand.
// The graphics card turns it, slowly. Without one, or for somebody who does not want motion, it stands still. It stops when nobody can see it.
import { hue, onPaper, REST } from './palette.js';
import { lights, tints, OUT, SHOWN } from './gl.js';
export { warm } from './gl.js';
const SPEED = 0.0000105, FRAME = 32, PEEK = 40, middle = l => l.sort((a, b) => a - b)[l.length >> 1], part = (v, from, to) => Math.max(0, Math.min(1, (v - from) / (to - from)));
/** How many pages are drawn, the best linked ones first. A phone gets fewer. */
export const most = (w, n) => (w < 700 ? Math.min(3200, n) : n);
/** Half the width and half the height of the ring around words whose middle is at height y. The next part of the page covers the last PEEK pixels. On a narrow screen its sides run out of the picture, so that its crowded parts stand above and under the words. */
export const ring = (w, h, y) => { const b = 1.06 * (h - PEEK - y); return [Math.max(0.56 * w, 0.85 * b), b]; };

export class MiniMap {
  /** words: the element that stands in the middle. The one after it is the caption of the picture. */
  constructor(canvas, ix, words) {
    const n = ix.pr.length, far = ix.xy.reduce((m, p) => Math.max(m, Math.hypot(p[0], p[1])), 1), keep = most(innerWidth, n), least = [...ix.pr].sort((a, b) => b - a)[keep - 1], has = i => ix.pr[i] >= least;
    Object.assign(this, { canvas, ix, words, n, has, turn: 0.5, on: false, seen: true, lit: [], names: [], see: [], tags: new Map(), still: matchMedia('(prefers-reduced-motion:reduce)').matches });
    this.x = Float64Array.from(ix.xy, p => p[0] / far); this.y = Float64Array.from(ix.xy, p => p[1] / far); this.r = Float64Array.from(ix.pr, p => (keep < n ? 0.75 : 1) * (1 + 4.6 * Math.sqrt(p)));
    this.edges = []; for (let k = 0; k < ix.edges.length; k += 2) if (has(ix.edges[k]) && has(ix.edges[k + 1])) this.edges.push(ix.edges[k], ix.edges[k + 1]);
    this.groups = ix.names.map((_, c) => { const l = [...this.x.keys()].filter(i => ix.com[i] === c); return [middle(l.map(i => this.x[i])), middle(l.map(i => this.y[i]))]; });
    const card = this.card = lights(this.edges, n); if (card) { card.canvas.addEventListener('webglcontextlost', () => { card.canvas.remove(); this.card = null; this.draw(); }); canvas.before(card.canvas); card.place(this.x, this.y, this.r); }
    this.ink(); document.fonts?.ready.then(() => { this.tags.clear(); if (!this.raf) this.draw(); }); const o = new ResizeObserver(() => this.size()); o.observe(canvas); o.observe(words); new IntersectionObserver(l => { this.seen = l.at(-1).isIntersecting; this.loop(); }).observe(canvas); document.addEventListener('visibilitychange', () => this.loop());
  }
  /** The names, once the texts are here. title(i) is the title of a page; a group is called after the page that describes it best. */
  tell(title) { this.title = title; this.names = this.ix.names.map(x => title(x.top[0]).replace(/ \([^)]*\)$/, '')); if (!this.raf) this.draw(); }
  /** The colors for the ground that the page has now. A link between two groups is gray. */
  ink() {
    const { ix, edges: e, has } = this, css = getComputedStyle(this.canvas), on = css.colorScheme === 'light' ? onPaper : c => c, all = ix.names.map((_, c) => on(hue(c))), gray = on(REST), color = c => all[c] || gray;
    this.fg = css.color; this.bg = css.getPropertyValue('--bg').trim(); this.color = i => color(ix.com[i]); this.link = k => { const c = ix.com[e[k * 2]]; return c === ix.com[e[k * 2 + 1]] ? [color(c), SHOWN] : [gray, 70]; };
    this.print = null; this.tags.clear(); this.card?.paint(tints(e.length / 2, this.link), tints(this.n, i => [this.color(i), has(i) ? SHOWN : OUT])); this.draw();
  }
  size() {
    const { width: w, height: h } = this.canvas.getBoundingClientRect(), mid = e => e.offsetTop + e.offsetHeight / 2, y = mid(this.words), d = Math.min(2, devicePixelRatio || 1); if (!w) return;
    Object.assign(this, { w, h, d, y0: y, half: ring(w, h, y), print: null, taken: [this.words, this.words.nextElementSibling].map((e, i) => [w / 2, mid(e), e.offsetWidth / 2 - 40 * !i, e.offsetHeight / 2]) }); this.tags.clear(); for (const c of [this.canvas, this.card?.canvas]) if (c) { c.width = Math.round(w * d); c.height = Math.round(h * d); } this.c = this.canvas.getContext('2d'); this.draw(); this.canvas.parentNode.classList.add('on');
  }
  start() { this.on = true; this.loop(); } stop() { this.on = false; }
  loop() { if (this.raf || !this.on || !this.seen || document.hidden || this.still || !this.card) return; let last = 0; const step = t => { this.raf = 0; if (!this.on || !this.seen || document.hidden || !this.card) return; if (t - last > FRAME) { this.turn += Math.min(80, t - (last || t)) * SPEED; this.born ??= t; this.open = 1 - (1 - part(t - this.born, 0, 1600)) ** 3; last = t; this.draw(); } this.raf = requestAnimationFrame(step); }; this.raf = requestAnimationFrame(step); }
  /** It opens a little when it comes in. */
  grow() { return this.still || !this.card ? 1 : 0.88 + 0.12 * (this.open || 0); }
  /** Where a place of the map is on the screen. */
  at(x, y) { const s = Math.sin(this.turn), c = Math.cos(this.turn), g = this.grow(); return [this.w / 2 + this.half[0] * g * (x * c - y * s), this.y0 + this.half[1] * g * (x * s + y * c)]; }
  /** The same picture without a graphics card, drawn once. */
  plain() {
    const { w, h, d, edges: e } = this, p = document.createElement('canvas'), c = p.getContext('2d'), by = new Map(), P = Array.from(this.x, (x, i) => this.at(x, this.y[i])); p.width = w * d; p.height = h * d; c.scale(d, d);
    for (let k = 0; k < e.length / 2; k++) { const id = this.link(k).join(); if (!by.has(id)) by.set(id, []); by.get(id).push(k); } c.lineWidth = 0.6; for (const [id, l] of by) { const [color, a] = id.split(','); c.strokeStyle = color; c.globalAlpha = 0.15 * a / SHOWN; c.beginPath(); for (const k of l) { c.moveTo(...P[e[k * 2]]); c.lineTo(...P[e[k * 2 + 1]]); } c.stroke(); }
    c.globalAlpha = 0.9; P.forEach(([x, y], i) => { if (!this.has(i)) return; c.fillStyle = this.color(i); c.beginPath(); c.arc(x, y, this.r[i], 0, 7); c.fill(); }); return p;
  }
  /** Lights up these pages, with their names, while somebody types. */
  show(ids) { if (!ids.length && !this.lit.length) return; this.lit = ids; if (this.tags.size > 80) this.tags.clear(); if (!this.raf) this.draw(); }
  /** A name as a picture of twice the size. Text that is written anew at every step jumps from pixel to pixel, a picture glides. */
  tag(t, size) {
    let p = this.tags.get(size + t); if (p) return p; const s = document.createElement('canvas'), c = s.getContext('2d'), k = 2 * this.d, ink = { font: `500 ${size}px Inter,system-ui,sans-serif`, textAlign: 'center', textBaseline: 'middle', lineJoin: 'round', lineWidth: 4, strokeStyle: this.bg, fillStyle: this.fg }; Object.assign(c, ink); const w = Math.ceil(c.measureText(t).width) + 10, h = 2 * size;
    s.width = w * k; s.height = h * k; c.scale(k, k); Object.assign(c, ink); c.strokeText(t, w / 2, h / 2); c.fillText(t, w / 2, h / 2); this.tags.set(size + t, p = { s, w, h }); return p;
  }
  draw() {
    const { c, w, h, d, card, y0, turn } = this; if (!c) return; const [a, b] = this.half, s = Math.sin(turn), k = Math.cos(turn); c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h);
    if (card) card.draw({ w, h, d, view: { x: 0, y: h / 2 - y0, k: 1 }, grow: this.grow(), wide: 0.6, strength: 0.15, scale: 1, glow: 0.14, turn: [a * k, b * s, -a * s, b * k] }); else c.drawImage(this.print ||= this.plain(), 0, 0, w, h);
    // Names fade at the sides and under the bar. None stands on the words, on the caption or on another name: a group (k) that has no room any more fades out, and in again.
    const used = [...this.taken], top = 2 * y0 - h + PEEK, now = performance.now(), some = card && !this.still ? (now - (this.last ?? now)) / 400 : 1; this.last = now;
    const put = (t, x, y, size, alpha, k) => {
      const p = this.tag(t, size), m = p.w / 2 - 5, edge = part(Math.min(x - m, w - x - m), 4, 30) * part(Math.min(y - top, h - PEEK - y), 6, 26), room = edge > 0 && !used.some(u => Math.abs(u[0] - x) < u[2] + m + 8 && Math.abs(u[1] - y) < u[3] + size / 2 + 4), see = k == null ? +room : (this.see[k] = part((this.see[k] || 0) + (room ? some : -some), 0, 1));
      if (room) used.push([x, y, m, size / 2]); if (alpha * edge * see) { c.globalAlpha = alpha * edge * see; c.drawImage(p.s, x - p.w / 2, y - p.h / 2, p.w, p.h); }
    };
    for (const i of this.lit) { const [x, y] = this.at(this.x[i], this.y[i]), r = this.r[i] + 3; c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = this.color(i); c.fill(); c.lineWidth = 1.5; c.strokeStyle = this.fg; c.stroke(); put(this.title(i), x, y - r - 11, 13, 1); }
    this.names.forEach((t, k) => put(t, ...this.at(...this.groups[k]), w < 700 ? 11.5 : 13, this.lit.length ? 0.35 : 1, k));
  }
}
