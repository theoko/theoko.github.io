// The pages of a document as small sheets, and the light that falls from the one that answers. Each line on a sheet is a line of that page.
const LINE = 84, KEPT = 24;
/** What is drawn: { list: the beginning of each page as lines [kind, length from 0 to 1], at: on which sheet a section stands, by its number }. A page is what the ranking counts as one. A short document is drawn by its sections, and in a very long one several pages share a sheet. */
export function sheets(all, most = 2400) {
  const names = new Map(), key = s => s.group || s.path; for (const s of all) if (!names.has(key(s))) names.set(key(s), names.size);
  const few = names.size < 12, n = few ? all.length : names.size, step = Math.ceil(n / most) || 1, at = all.map((s, i) => Math.floor((few ? i : names.get(key(s))) / step)), list = Array.from({ length: Math.ceil(n / step) }, () => []);
  all.forEach((s, i) => { const l = list[at[i]], put = (kind, long) => { if (l.length < KEPT) l.push([kind, Math.min(1, long / LINE)]); }; put('head', s.heading.length); for (const b of s.blocks) { if (l.length >= KEPT) return; if (b.kind === 'code') for (const t of b.text.split('\n', KEPT)) put('code', t.length); else for (let left = b.text.length; left > 0; left -= LINE) put('text', left); } }); return { list, at };
}
/** Where n sheets stand in a field of W by H: { w, h, spot(i) }. They are as large as the field allows, and with more than one row they go from edge to edge. */
export function room(n, W, H, most = 80) {
  const cols = p => Math.max(1, Math.floor(W / p)); let p = most; while (p > 3 && Math.ceil(n / cols(p)) * p * 1.25 > H) p -= 0.5;
  const across = cols(p), w = Math.max(2, Math.round(p * 0.78)), way = n > across && across > 1 ? (W - w) / (across - 1) : p; return { w, h: Math.round(w * 1.32), spot: i => [Math.round((i % across) * way), Math.round(Math.floor(i / across) * p * 1.25)] };
}
/** `box` holds three things: the canvas of all sheets, the beam, and the canvas of the lit sheet. show() takes the sections of a document, light() what was found in it, the best first, and draw() is for new colours. */
export function stage(box) {
  const [field, beam, lit] = box.children, colour = k => getComputedStyle(box).getPropertyValue(k).trim(); let now = { list: [], at: [] }, on = [], was = false, wide = 0;
  const pen = (canvas, W, H) => { const k = Math.max(1, devicePixelRatio || 1); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); const c = canvas.getContext('2d'); c.scale(k, k); return c; };
  function sheet(c, lines, x, y, w, h, paper, ink) {
    c.fillStyle = paper; c.fillRect(x, y, w, h); if (w < 6) return; const pad = w > 24 ? 4 : 2, gap = h > 30 ? 4 : h > 15 ? 3 : 2; c.fillStyle = ink;
    lines.slice(0, Math.floor((h - pad) / gap)).forEach(([kind, long], i) => { const from = kind === 'code' ? 2 : 0; c.globalAlpha = { head: 0.85, text: 0.36, code: 0.6 }[kind]; if (long) c.fillRect(x + pad + from, y + pad + i * gap, Math.max(1, Math.round((w - 2 * pad - from) * long)), 1); }); c.globalAlpha = 1;
  }
  function draw(moves = false) {
    const W = field.clientWidth, H = field.clientHeight; if (!W) return; const { w, h, spot } = room(now.list.length, W, H), c = pen(field, W, H), paper = colour('--leaf'), ink = colour('--fg'), mark = colour('--beam'); now.list.forEach((l, i) => sheet(c, l, ...spot(i), w, h, paper, ink));
    c.strokeStyle = mark; for (const i of on.slice(1)) { const [x, y] = spot(i); c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); } box.classList.toggle('out', !on.length); if (!on.length) { was = false; return; }
    // The lit sheet is a little larger than the others, and stays inside the field.
    const [a, b] = spot(on[0]), more = Math.min(5, Math.max(1, Math.round(w * 0.26))), wl = w + 2 * more, hl = h + 2 * more, x = Math.min(Math.max(a - more, 0), Math.max(W - wl, 0)), y = Math.max(b - more, 0), low = y + hl - 1, put = (left, right, end) => { beam.style.clipPath = `polygon(${x}px ${low}px,${x + wl}px ${low}px,${right}px ${end}px,${left}px ${end}px)`; lit.style.transform = `translate(${x}px,${y}px)`; };
    beam.style.setProperty('--y', `${low}px`); lit.style.width = `${wl}px`; lit.style.height = `${hl}px`; sheet(pen(lit, wl, hl), now.list[on[0]], 0, 0, wl, hl, mark, '#1b0610');
    // The first light grows out of its sheet. For the next answer it glides to the other sheet. After a change of size it stands where it belongs at once.
    if (!was || !moves) { box.classList.add('still'); if (moves) put(x, x + wl, low); else put(0, W, box.clientHeight); void box.offsetWidth; box.classList.remove('still'); } put(0, W, box.clientHeight); was = true;
  }
  new ResizeObserver(() => { if (box.clientWidth !== wide) { wide = box.clientWidth; draw(); } }).observe(box);
  return { draw, show(all) { now = sheets(all); on = []; draw(); }, light(hits) { on = [...new Set(hits.map(x => now.at[x.section.n]))]; draw(true); } };
}
