// When and where a photo or a video was taken, as the camera wrote it into the file: EXIF in JPEG, PNG, WebP, TIFF, HEIC and AVIF, and the head of MP4 and MOV. It opens a few kilobytes of each file. It runs in the frame that has no network, next to engine.js. No DOM.
const HEAD = 131072, MOST = 262144, ascii = (d, at, n) => { let s = ''; for (let i = at; i < Math.min(at + n, d.byteLength); i++) { const c = d.getUint8(i); if (!c) break; s += String.fromCharCode(c); } return s; };
const bytes = async (file, from, n) => new DataView(await file.slice(from, from + n).arrayBuffer());

/** The time on the clock of the camera, as a moment of this visitor's clock, or 0. A camera without a date writes zeros or the year in which it was made. */
export function moment(y, mo, d, h = 12, mi = 0, s = 0) { const t = new Date(y, mo - 1, d, h, mi, Math.min(s, 59)); return y >= 1990 && t.getFullYear() === y && t.getMonth() === mo - 1 && t.getDate() === d && h < 24 && mi < 60 && t.getTime() < Date.now() + 2 * 864e5 ? t.getTime() : 0; }
const said = s => { const m = /^(\d{4})[:\-/](\d\d)[:\-/](\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?/.exec(s); return m ? moment(...m.slice(1).map(x => +(x || 0))) : 0; };
/** A point on the map, or null. Zero and zero is what a camera writes that did not know it. */
const point = (lat, lon) => (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (Math.abs(lat) > 0.01 || Math.abs(lon) > 0.01) ? { lat: Math.round(lat * 1e4) / 1e4, lon: Math.round(lon * 1e4) / 1e4 } : null);

/** What EXIF says, from the first byte of its TIFF part: { at, lat, lon }. For a TIFF whose tables stand far behind, `head` is its beginning, and `base` is negative. */
export function exif(d, base = 0, head = d, top = base) {
  const order = ascii(head, top, 2), le = order === 'II', end = d.byteLength, u16 = p => (p + 2 <= end ? d.getUint16(p, le) : 0), u32 = p => (p + 4 <= end ? d.getUint32(p, le) : 0), out = {}; const start = top + 8 <= head.byteLength ? head.getUint32(top + 4, le) : 0; if ((!le && order !== 'MM') || !start) return out;
  const table = at => { const m = new Map(), p = base + at; if (!at || p < 0 || p + 2 > end) return m; const n = u16(p); for (let i = 0; i < Math.min(n, 400); i++) { const e = p + 2 + 12 * i; if (e + 12 > end) break; m.set(u16(e), { type: u16(e + 2), n: u32(e + 4), at: e + 8 }); } return m; };
  const text = e => (e && e.type === 2 ? ascii(d, e.n > 4 ? base + u32(e.at) : e.at, Math.min(e.n, 64)) : ''), parts = e => { if (!e || (e.type !== 5 && e.type !== 10)) return []; const p = base + u32(e.at); return Array.from({ length: Math.min(e.n, 3) }, (x, i) => { const b = u32(p + 8 * i + 4); return p + 8 * i + 8 <= end && b ? u32(p + 8 * i) / b : i ? 0 : NaN; }); };
  const main = table(start), more = table(main.has(0x8769) ? u32(main.get(0x8769).at) : 0), gps = table(main.has(0x8825) ? u32(main.get(0x8825).at) : 0);
  out.at = said(text(more.get(0x9003))) || said(text(more.get(0x9004))); const deg = (e, side, minus) => { const [a, b = 0, c = 0] = parts(e); return (a + b / 60 + c / 3600) * (text(side).toUpperCase() === minus ? -1 : 1); };
  if (gps.has(2) && gps.has(4)) Object.assign(out, point(deg(gps.get(2), gps.get(1), 'S'), deg(gps.get(4), gps.get(3), 'W'))); return out;
}

function jpeg(d) { let p = 2; while (p + 4 < d.byteLength) { if (d.getUint8(p) !== 0xff) return null; const m = d.getUint8(p + 1); if (m === 0xff) { p++; continue; } if (m === 0xda || m === 0xd9) return null; const n = d.getUint16(p + 2); if (m === 0xe1 && ascii(d, p + 4, 4) === 'Exif') return exif(d, p + 10); p += 2 + n; } return null; }
/** The pieces of a PNG or a WebP come one after the other, each with its name and its length. */
async function pieces(file, d, png) { let p = png ? 8 : 12; for (let i = 0; i < 4000 && p + 12 <= file.size; i++) { let v = d, q = p; if (p + 8 > d.byteLength) { v = await bytes(file, p, 8); q = 0; } const n = v.getUint32(png ? q : q + 4, !png), name = ascii(v, png ? q + 4 : q, 4); if (name === (png ? 'eXIf' : 'EXIF')) { const x = await bytes(file, p + 8, Math.min(n, MOST)); return exif(x, ascii(x, 0, 4) === 'Exif' ? 6 : 0); } if (name === 'IEND') return null; p += png ? 12 + n : 8 + n + (n & 1); } return null; }

/** The boxes from `p` to `end` of an MP4, a MOV or a HEIC: { name, at, size }, where at is the first byte inside. */
function* boxes(d, p, end) { while (p + 8 <= end) { let n = d.getUint32(p), head = 8; const name = String.fromCharCode(...[4, 5, 6, 7].map(i => d.getUint8(p + i))); if (n === 1 && p + 16 <= end) { n = d.getUint32(p + 8) * 2 ** 32 + d.getUint32(p + 12); head = 16; } if (!n) n = end - p; if (n < head) return; yield { name, at: p + head, end: Math.min(p + n, end) }; p += n; } }
/** HEIC and AVIF: a list names the items, and another one says where each of them lies. */
async function heic(file, d) {
  let meta = null; for (const b of boxes(d, 0, d.byteLength)) if (b.name === 'meta') { meta = b; break; } if (!meta) return null; let id = -1, loc = null;
  for (const b of boxes(d, meta.at + 4, meta.end)) { if (b.name === 'iloc') loc = b; if (b.name === 'iinf') for (const e of boxes(d, b.at + (d.getUint8(b.at) ? 8 : 6), b.end)) if (e.name === 'infe') { const v = d.getUint8(e.at), wide = v > 2, p = e.at + 4; if (v >= 2 && ascii(d, p + (wide ? 6 : 4), 4) === 'Exif') id = wide ? d.getUint32(p) : d.getUint16(p); } }
  if (id < 0 || !loc) return null; let p = loc.at; const v = d.getUint8(p), a = d.getUint8(p + 4), b = d.getUint8(p + 5), offs = a >> 4, lens = a & 15, bases = b >> 4, idx = v ? b & 15 : 0, num = (q, n) => (n === 8 ? d.getUint32(q) * 2 ** 32 + d.getUint32(q + 4) : n === 4 ? d.getUint32(q) : n === 2 ? d.getUint16(q) : 0); p += 6; const n = v < 2 ? d.getUint16(p) : d.getUint32(p); p += v < 2 ? 2 : 4;
  for (let i = 0; i < n && p + 8 < loc.end; i++) { const item = v < 2 ? d.getUint16(p) : d.getUint32(p); p += v < 2 ? 2 : 4; const how = v ? d.getUint16(p) & 15 : 0; if (v) p += 2; p += 2; const start = num(p, bases); p += bases; const k = d.getUint16(p); p += 2; if (item === id && k) { if (how) return null; const at = start + num(p + idx, offs), size = num(p + idx + offs, lens), x = await bytes(file, at, Math.min(size || MOST, MOST)); return exif(x, 4 + x.getUint32(0)); } p += k * (idx + offs + lens); } return null;
}
/** Where a video says it was made, "+37.9755+023.7348/". */
const iso = s => { const m = /^([+-]\d+(?:\.\d+)?)([+-]\d+(?:\.\d+)?)/.exec(s); return m && m[1].length > 3 ? point(+m[1], +m[2]) : null; };
/** What stands beside the pictures of a video, where phones, cameras and programs each write the place in a way of their own. */
function notes(x, out, from = 0, end = x.byteLength) {
  for (const b of boxes(x, from, end)) {
    if (b.name === 'udta') notes(x, out, b.at, b.end); if (b.name === '\u00a9xyz') Object.assign(out, iso(ascii(x, b.at + 4, 40)));
    if (b.name === 'loci') { let p = b.at + 6; while (p < b.end && x.getUint8(p)) p++; if (p + 10 <= b.end) Object.assign(out, point(x.getInt32(p + 6) / 65536, x.getInt32(p + 2) / 65536)); }
    if (b.name !== 'meta' || b.at + 12 > b.end) continue; const keys = []; for (const c of boxes(x, b.at + (ascii(x, b.at + 4, 4) === 'hdlr' ? 0 : 4), b.end)) {
      if (c.name === 'keys') for (const k of boxes(x, c.at + 8, c.end)) keys.push(ascii(x, k.at, k.end - k.at));
      if (c.name === 'ilst') for (const e of boxes(x, c.at, c.end)) { const key = keys[x.getUint32(e.at - 4) - 1] || '', v = ascii(x, e.at + 16, Math.min(e.end - e.at - 16, 60)); if (/location\.ISO6709$/.test(key)) Object.assign(out, iso(v)); if (/creationdate$/.test(key)) out.at = said(v) || out.at; }
    }
  }
}
/** MP4 and MOV: the head may stand behind the pictures, so only the first bytes of each part are opened until it comes. */
async function film(file) {
  let p = 0, moov = null; for (let i = 0; i < 60 && p + 16 <= file.size; i++) { const d = await bytes(file, p, 16); let n = d.getUint32(0), head = 8; if (n === 1) { n = d.getUint32(8) * 2 ** 32 + d.getUint32(12); head = 16; } if (!n) n = file.size - p; if (n < head) return null; if (ascii(d, 4, 4) === 'moov') { moov = [p + head, p + n]; break; } p += n; } if (!moov) return null;
  const out = {}; p = moov[0]; while (p + 8 <= moov[1]) {
    const d = await bytes(file, p, 16), n = d.getUint32(0), name = ascii(d, 4, 4); if (n < 8) break;
    if (name === 'mvhd') { const x = await bytes(file, p + 8, 12), s = x.getUint8(0) ? x.getUint32(4) * 2 ** 32 + x.getUint32(8) : x.getUint32(4), t = (s - 2082844800) * 1000; if (t > 631152000000 && t < Date.now() + 2 * 864e5) out.at = t; }
    if (name === 'udta' || name === 'meta') notes(await bytes(file, p, Math.min(n, MOST)), out);
    p += n;
  }
  return out;
}

/** { at, lat, lon } of a picture or a video, as far as it says so itself. `at` is 0 when it does not. */
export async function taken(file, name = file.name) {
  const e = (/\.([a-z0-9]+)$/i.exec(name)?.[1] || '').toLowerCase(); let r = null;
  try {
    if (/^(?:mp4|m4v|mov|3gp)$/.test(e)) r = await film(file); else {
      let d = await bytes(file, 0, HEAD); if (d.byteLength < 24) return { at: 0 }; const a = ascii(d, 0, 4), sort = d.getUint16(0) === 0xffd8 ? 'jpeg' : d.getUint32(0) === 0x89504e47 ? 'png' : a === 'RIFF' && ascii(d, 8, 4) === 'WEBP' ? 'webp' : ascii(d, 4, 4) === 'ftyp' ? 'heic' : /^(?:II|MM)/.test(a) ? 'tiff' : '';
      if (sort === 'jpeg') r = jpeg(d); else if (sort === 'png' || sort === 'webp') r = await pieces(file, d, sort === 'png'); else if (sort === 'heic') { r = await heic(file, d); if (!r && file.size > HEAD) { d = await bytes(file, 0, 8 * HEAD); r = await heic(file, d); } } else if (sort === 'tiff') { const first = d.getUint32(4, a[0] === 'I'); r = first + 4096 < d.byteLength || first >= file.size ? exif(d) : exif(await bytes(file, first, MOST), -first, d, 0); }
    }
  } catch { /* a file that is cut off or written wrongly says nothing */ }
  return { at: r?.at || 0, ...(r?.lat !== undefined && { lat: r.lat, lon: r.lon }) };
}
/** The day in a name such as IMG_20190812_183000.jpg or "WhatsApp Image 2019-08-12 at 18.30.00.jpeg", or 0. Programs that send pictures take the rest out of them. */
export function dayIn(name) { const m = /(?:^|\D)((?:19|20)\d\d)([-_.]?)(0[1-9]|1[0-2])\2(0[1-9]|[12]\d|3[01])(?:(?:[-_ T]| at )?([01]\d|2[0-3])[-_.:h]?([0-5]\d)(?:[-_.:m]?([0-5]\d))?)?(?!\d{1,2}(?:\D|$))/.exec(name); return m ? moment(+m[1], +m[3], +m[4], m[5] ? +m[5] : 12, +(m[6] || 0), +(m[7] || 0)) : 0; }
/** The same for many files, a few at once. `go` returns false when nobody waits for it any more; then the answer is null. [[path, at, lat, lon]] */
export async function shots(files, told = () => {}, go = () => true) { const out = []; let last = 0; for (let i = 0; i < files.length; i += 16) { if (Date.now() - last > 40) { await new Promise(r => setTimeout(r)); last = Date.now(); } if (!go()) return null; out.push(...await Promise.all(files.slice(i, i + 16).map(async f => { const r = await taken(f.file, f.name); return [f.path, r.at, ...(r.lat !== undefined ? [r.lat, r.lon] : [])]; }))); told(Math.min(i + 16, files.length)); } return out; }
