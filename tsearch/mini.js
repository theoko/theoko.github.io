// The small living map on the home page: the real index, turning slowly. It stops when it is out of sight.
import { hue } from './palette.js';
export class MiniMap {
  constructor(canvas, ix) {
    Object.assign(this, { canvas, ix, turn: 0, on: false, seen: true }); const n = ix.pr.length; this.nodes = [...ix.pr.keys()].sort((a, b) => ix.pr[a] - ix.pr[b]).slice(-Math.min(n, 2600)); const keep = new Set(this.nodes); this.edges = []; for (let i = 0; i < ix.edges.length; i += 2) if (keep.has(ix.edges[i]) && keep.has(ix.edges[i + 1]) && ix.com[ix.edges[i]] === ix.com[ix.edges[i + 1]]) this.edges.push([ix.edges[i], ix.edges[i + 1]]);
    this.still = matchMedia('(prefers-reduced-motion:reduce)').matches; new ResizeObserver(() => this.size()).observe(canvas); new IntersectionObserver(l => { this.seen = l.at(-1).isIntersecting; this.loop(); }).observe(canvas); document.addEventListener('visibilitychange', () => this.loop()); this.size();
  }
  size() { const b = this.canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; this.w = b.width; this.h = b.height; this.canvas.width = b.width * d; this.canvas.height = b.height * d; this.c = this.canvas.getContext('2d'); this.c.setTransform(d, 0, 0, d, 0, 0); this.draw(); }
  start() { this.on = true; this.loop(); } stop() { this.on = false; }
  loop() { if (this.raf || !this.on || !this.seen || document.hidden) return; if (this.still) return this.draw(); let last = 0; const step = t => { this.raf = 0; if (!this.on || !this.seen || document.hidden) return; if (t - last > 40) { this.turn += Math.min(80, t - (last || t)) * 0.000035; last = t; this.draw(); } this.raf = requestAnimationFrame(step); }; this.raf = requestAnimationFrame(step); }
  draw() {
    const { c, w, h, ix } = this; if (!c) return; c.clearRect(0, 0, w, h); const s = Math.max(w * 0.36, h * 0.72) / 1000, cos = Math.cos(this.turn), sin = Math.sin(this.turn), X = i => w * 0.64 + (ix.xy[i][0] * cos - ix.xy[i][1] * sin) * s, Y = i => h * 0.5 + (ix.xy[i][0] * sin + ix.xy[i][1] * cos) * s * 0.8;
    c.lineWidth = 0.5; c.globalAlpha = 0.17; const by = new Map(); for (const e of this.edges) { const k = hue(ix.com[e[0]]); if (!by.has(k)) by.set(k, []); by.get(k).push(e); } for (const [k, l] of by) { c.strokeStyle = k; c.beginPath(); for (const [a, b] of l) { c.moveTo(X(a), Y(a)); c.lineTo(X(b), Y(b)); } c.stroke(); }
    for (const i of this.nodes) { const p = ix.pr[i]; c.globalAlpha = 0.45 + 0.55 * Math.sqrt(p); c.fillStyle = hue(ix.com[i]); c.beginPath(); c.arc(X(i), Y(i), 0.7 + 3.4 * Math.sqrt(p), 0, 7); c.fill(); } c.globalAlpha = 1;
    const f = c.createLinearGradient(0, 0, w, 0); f.addColorStop(0, 'rgba(12,16,22,.86)'); f.addColorStop(0.42, 'rgba(12,16,22,.12)'); f.addColorStop(1, 'rgba(12,16,22,0)'); c.fillStyle = f; c.fillRect(0, 0, w, h);
  }
}
