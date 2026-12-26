// Pictures that look nearly the same, and pictures that are not sharp: each one is drawn very small and its light is compared. It runs in the frame that has no network. The sums at the end need no DOM.
const WIDE = 9, SHARP = 512;
/** The light of a picture, as numbers from 0 to 255 row by row. */
const grey = (c, w, h) => { const d = c.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (let i = 0; i < g.length; i++) g[i] = d[4 * i] * 0.299 + d[4 * i + 1] * 0.587 + d[4 * i + 2] * 0.114; return g; };
/** 128 signs: whether each point of a picture of 9 × 9 points is lighter than its neighbour to the right, and than the one below. '' when it has nothing to go by, such as a white page. */
export function signs(g) { let s = '', lo = 255, hi = 0; for (const v of g) { if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo < 24) return ''; for (let y = 0; y < WIDE - 1; y++) for (let x = 0; x < WIDE - 1; x++) s += (g[y * WIDE + x] > g[y * WIDE + x + 1] + 1 ? '1' : '0') + (g[y * WIDE + x] > g[(y + 1) * WIDE + x] + 1 ? '1' : '0'); return s; }
/** How much the light changes from point to point. A sharp picture has edges, a blurred one has few. */
export function edges(g, w, h) { let n = 0, sum = 0, sq = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, v = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; n++; sum += v; sq += v * v; } return n ? sq / n - (sum / n) ** 2 : 0; }
async function look(file) {
  let b; try { b = await createImageBitmap(file, { resizeWidth: SHARP, resizeQuality: 'medium' }); } catch { b = await createImageBitmap(file); } const w = Math.min(SHARP, b.width), h = Math.max(3, Math.round(b.height * w / b.width)), c = document.createElement('canvas'), draw = (x, y) => { c.width = x; c.height = y; const t = c.getContext('2d', { willReadFrequently: true }); t.fillStyle = '#fff'; t.fillRect(0, 0, x, y); t.imageSmoothingQuality = 'high'; t.drawImage(b, 0, 0, x, y); return grey(t, x, y); };
  const sharp = edges(draw(w, h), w, h); draw(72, 72); const s = document.createElement('canvas'); s.width = s.height = WIDE; const t = s.getContext('2d', { willReadFrequently: true }); t.imageSmoothingQuality = 'high'; t.drawImage(c, 0, 0, WIDE, WIDE); const small = grey(t, WIDE, WIDE), out = { signs: signs(small), light: small.reduce((s, v) => s + v, 0) / small.length, sharp, shape: b.width / b.height }; b.close(); return out;
}
/** [[path, { signs, sharp, shape } or null when the browser cannot show it]]. What was seen once stays with the file. `go` returns false when nobody waits for it any more; then the answer is null. */
export async function looks(files, told = () => {}, go = () => true) { const out = []; for (let i = 0; i < files.length; i += 4) { await new Promise(r => setTimeout(r)); if (!go()) return null; out.push(...await Promise.all(files.slice(i, i + 4).map(async f => { if (f.look === undefined) f.look = await look(f.file).catch(() => null); return [f.path, f.look]; }))); told(Math.min(i + 4, files.length)); } return out; }

/** Pictures put together that look nearly the same: [[path]], those with the most first. Each one is held against the first of its group, so that a long row of small steps does not end up as one. */
export function groups(list, far = 14) {
  const bits = s => { const l = new Uint32Array(4); for (let i = 0; i < s.length; i++) if (s[i] === '1') l[i >> 5] |= 1 << (i & 31); return l; }, count = v => { v -= v >>> 1 & 0x55555555; v = (v & 0x33333333) + (v >>> 2 & 0x33333333); return (v + (v >>> 4) & 0x0f0f0f0f) * 0x01010101 >>> 24; }, sets = [];
  for (const [path, x] of list) { if (!x?.signs) continue; const b = bits(x.signs); let at = null; for (const s of sets) { if (Math.abs(s.shape - x.shape) > 0.05 * s.shape) continue; let d = 0; for (let i = 0; i < 4 && d <= far; i++) d += count(s.b[i] ^ b[i]); if (d <= far) { at = s; break; } } if (at) at.l.push(path); else sets.push({ b, shape: x.shape, l: [path] }); }
  return sets.filter(s => s.l.length > 1).map(s => s.l).sort((a, b) => b.length - a.length);
}
