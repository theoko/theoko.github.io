// The small living map on the home page: the real index, turning slowly. It stops when it is out of sight.
import { hue } from './palette.js';
export class MiniMap {
  constructor(canvas, ix) {
    Object.assign(this, { canvas, ix, turn: 0, on: false, seen: true }); const n = ix.pr.length; this.nodes = [...ix.pr.keys()].sort((a, b) => ix.pr[a] - ix.pr[b]).slice(-Math.min(n, 2600)); const keep = new Set(this.nodes); this.edges = []; for (let i = 0; i < ix.edges.length; i += 2) if (keep.has(ix.edges[i]) && keep.has(ix.edges[i + 1]) && ix.com[ix.edges[i]] === ix.com[ix.edges[i + 1]]) this.edges.push([ix.edges[i], ix.edges[i + 1]]);
    this.still = matchMedia('(prefers-reduced-motion:reduce)').matches; new ResizeObserver(() => this.size()).observe(canvas); new IntersectionObserver(l => { this.seen = l.at(-1).isIntersecting; this.loop(); }).observe(canvas); document.addEventListener('visibilitychange', () => this.loop()); this.size();
  }
  size() { const b = this.canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; if (this.c && b.width === this.w && b.height === this.h) return; this.w = b.width; this.h = b.height; this.d = d; this.canvas.width = b.width * d; this.canvas.height = b.height * d; this.c = this.canvas.getContext('2d'); this.picture(); this.draw(); }
  start() { this.on = true; this.loop(); } stop() { this.on = false; }
  loop() { if (this.raf || !this.on || !this.seen || document.hidden) return; if (this.still) return this.draw(); let last = 0; const step = t => { this.raf = 0; if (!this.on || !this.seen || document.hidden) return; if (t - last > 40) { this.turn += Math.min(80, t - (last || t)) * 0.000035; last = t; this.draw(); } this.raf = requestAnimationFrame(step); }; this.raf = requestAnimationFrame(step); }
  /** The whole map, drawn once. Turning a finished picture costs a phone next to nothing, thousands of lines on every frame did not. */
  picture() {
    const { ix, d } = this, s = Math.max(this.w * 0.36, this.h * 0.72) / 1000 * d, far = this.nodes.reduce((m, i) => Math.max(m, Math.hypot(ix.xy[i][0], ix.xy[i][1])), 1), r = Math.ceil(far * s + 5 * d), p = document.createElement('canvas'), c = p.getContext('2d'), X = i => ix.xy[i][0] * s + r, Y = i => ix.xy[i][1] * s + r; p.width = p.height = 2 * r;
    c.lineWidth = 0.5 * d; c.globalAlpha = 0.17; const by = new Map(); for (const e of this.edges) { const k = hue(ix.com[e[0]]); if (!by.has(k)) by.set(k, []); by.get(k).push(e); } for (const [k, l] of by) { c.strokeStyle = k; c.beginPath(); for (const [a, b] of l) { c.moveTo(X(a), Y(a)); c.lineTo(X(b), Y(b)); } c.stroke(); }
    for (const i of this.nodes) { const q = ix.pr[i]; c.globalAlpha = 0.45 + 0.55 * Math.sqrt(q); c.fillStyle = hue(ix.com[i]); c.beginPath(); c.arc(X(i), Y(i), (0.7 + 3.4 * Math.sqrt(q)) * d, 0, 7); c.fill(); } this.map = p; this.half = r;
  }
  draw() {
    const { c, d } = this; if (!c) return; const w = this.w * d, h = this.h * d; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.translate(w * 0.64, h * 0.5); c.scale(1, 0.8); c.rotate(this.turn); c.drawImage(this.map, -this.half, -this.half); c.setTransform(1, 0, 0, 1, 0, 0);
    const f = c.createLinearGradient(0, 0, w, 0); f.addColorStop(0, 'rgba(12,16,22,.86)'); f.addColorStop(0.42, 'rgba(12,16,22,.12)'); f.addColorStop(1, 'rgba(12,16,22,0)'); c.fillStyle = f; c.fillRect(0, 0, w, h);
  }
}
