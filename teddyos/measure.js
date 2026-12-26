// How long a video or a recording is, how many pixels a picture has, and whether a file is what its name says: read from the head of the file, and for some from its end. It runs in the frame that has no network, next to photo.js. No DOM.
const NEAR = 131072, TAIL = 65536, text = (d, at, n) => { let s = ''; for (let i = at; i < Math.min(at + n, d.byteLength); i++) s += String.fromCharCode(d.getUint8(i)); return s; };
const cut = async (file, from, n) => new DataView(await file.slice(Math.max(0, from), Math.max(0, from) + n).arrayBuffer()), big = (d, p) => d.getUint32(p) * 2 ** 32 + d.getUint32(p + 4), little = (d, p) => d.getUint32(p, true) + d.getUint32(p + 4, true) * 2 ** 32;
const ending = name => (/\.([a-z0-9]+)$/i.exec(name)?.[1] || '').toLowerCase(), turned = (w, h, yes) => (yes ? { w: h, h: w } : { w, h });

/** The parts of an MP4, a MOV or a HEIC one after the other, each with the place of its first byte inside. */
function* parts(d, p, end) { while (p + 8 <= end) { let n = d.getUint32(p), head = 8; const name = text(d, p + 4, 4); if (n === 1 && p + 16 <= end) { n = big(d, p + 8); head = 16; } if (!n) n = end - p; if (n < head) return; yield { name, at: p + head, end: Math.min(p + n, end) }; p += n; } }
/** The same over a file that is too long to open: [[name, from, to]], and `full` is false when the last part stands beyond its end. */
async function outline(file, from = 0, to = file.size, most = 400) { const l = []; let p = from, full = true; while (p + 8 <= to && l.length < most) { const d = await cut(file, p, 16); let n = d.getUint32(0), head = 8; if (n === 1 && d.byteLength >= 16) { n = big(d, 8); head = 16; } if (!n) n = to - p; if (n < head) { full = false; break; } l.push([text(d, 4, 4), p + head, p + n]); p += n; if (p > to) full = false; } return { l, full }; }

async function film(file) {
  const moov = (await outline(file)).l.find(x => x[0] === 'moov'); if (!moov) return {}; const out = {}; let unit = 0;
  for (const [name, from, to] of (await outline(file, moov[1], Math.min(moov[2], file.size))).l) {
    if (name === 'mvhd') { const d = await cut(file, from, 36), v = d.getUint8(0); unit = d.getUint32(v ? 20 : 12); const n = v ? big(d, 24) : d.getUint32(16); if (unit && n && n !== 0xffffffff) out.secs = n / unit; }
    if (name === 'mvex' && !out.secs && unit) { const d = await cut(file, from, 64); for (const b of parts(d, 0, d.byteLength)) if (b.name === 'mehd') { const n = d.getUint8(b.at) ? big(d, b.at + 4) : d.getUint32(b.at + 4); if (n) out.secs = n / unit; } }
    if (name === 'trak' && !out.w) { const d = await cut(file, from, Math.min(to - from, 400)); for (const b of parts(d, 0, d.byteLength)) if (b.name === 'tkhd') { const p = b.at + (d.getUint8(b.at) ? 52 : 40); if (p + 44 > d.byteLength) break; const w = Math.round(d.getUint32(p + 36) / 65536), h = Math.round(d.getUint32(p + 40) / 65536); if (w && h) Object.assign(out, turned(w, h, !d.getInt32(p) && d.getInt32(p + 4))); } }
  }
  return out;
}
/** WebM and Matroska: numbers whose first bits say how long they are. */
async function matroska(file) {
  const d = await cut(file, 0, NEAR * 4), out = {}; let scale = 1e6, length = 0;
  const num = (p, mark) => { const b = d.getUint8(p); let n = 1; while (n <= 8 && !(b & (0x100 >> n))) n++; if (n > 8 || p + n > d.byteLength) return null; let v = mark ? b : b & (0xff >> n), all = !mark && v === (0xff >> n); for (let i = 1; i < n; i++) { const x = d.getUint8(p + i); v = v * 256 + x; if (x !== 255) all = false; } return { n, v: all ? Infinity : v }; };
  const whole = (p, n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 256 + d.getUint8(p + i); return v; };
  const walk = (p, end) => { while (p + 2 < end) { const id = num(p, true), size = id && num(p + id.n); if (!size) return; const at = p + id.n + size.n, to = Math.min(at + size.v, end), fits = at + size.v <= d.byteLength; if (id.v === 0x1f43b675) return; if ([0x18538067, 0x1549a966, 0x1654ae6b, 0xae, 0xe0].includes(id.v)) walk(at, to); else if (fits && id.v === 0x2ad7b1) scale = whole(at, size.v); else if (fits && id.v === 0x4489) length = size.v === 4 ? d.getFloat32(at) : size.v === 8 ? d.getFloat64(at) : 0; else if (fits && id.v === 0xb0 && !out.w) out.w = whole(at, size.v); else if (fits && id.v === 0xba && !out.h) out.h = whole(at, size.v); if (!Number.isFinite(size.v)) return; p = at + size.v; } };
  walk(0, d.byteLength); if (length > 0) out.secs = length * scale / 1e9; return out;
}
async function avi(file) { const d = await cut(file, 0, NEAR), at = text(d, 0, 4096).indexOf('avih') + 8; if (at < 8 || at + 40 > d.byteLength) return {}; const step = d.getUint32(at, true), long = text(d, 0, NEAR).indexOf('dmlh') + 8, n = (long >= 8 && long + 4 <= d.byteLength && d.getUint32(long, true)) || d.getUint32(at + 16, true); return { ...(step && n && { secs: step * n / 1e6 }), w: d.getUint32(at + 32, true), h: d.getUint32(at + 36, true) }; }
const ASF = [0xa1dcab8c, 0x47a9cf11];
async function windows(file) { const d = await cut(file, 0, NEAR); for (let p = 30, i = 0; i < 60 && p + 104 <= d.byteLength; i++) { if (d.getUint32(p) === ASF[0] && d.getUint32(p + 4) === ASF[1]) { const s = little(d, p + 64) / 1e7 - little(d, p + 80) / 1000; return s > 0 ? { secs: s } : {}; } const n = little(d, p + 16); if (n < 24) break; p += n; } return {}; }

/** The parts of a WAV or an AIFF: `le` says which way its numbers are written. */
async function waves(file, le) {
  let p = 12, rate = 0; for (let i = 0; i < 200 && p + 8 <= file.size; i++) {
    const d = await cut(file, p, 48), name = text(d, 0, 4), n = d.getUint32(4, le); if (name === 'fmt ' && d.byteLength >= 20) rate = d.getUint32(16, le); if (name === 'data') { const left = file.size - p - 8; return rate ? { secs: (n && n < 0xffffff00 ? Math.min(n, left) : left) / rate } : {}; }
    if (name === 'COMM' && d.byteLength >= 26) { const e = d.getUint16(16) & 0x7fff, hz = (d.getUint32(18) * 2 ** 32 + d.getUint32(22)) * 2 ** (e - 16383 - 63); return hz > 0 ? { secs: d.getUint32(10) / hz } : {}; } p += 8 + n + (n & 1);
  }
  return {};
}
const afterTag = d => (text(d, 0, 3) === 'ID3' ? 10 + ((d.getUint8(6) & 127) << 21 | (d.getUint8(7) & 127) << 14 | (d.getUint8(8) & 127) << 7 | (d.getUint8(9) & 127)) + (d.getUint8(5) & 16 ? 10 : 0) : 0);
async function flac(file) { const at = afterTag(await cut(file, 0, 10)), d = await cut(file, at, 42); if (d.byteLength < 42 || text(d, 0, 4) !== 'fLaC') return {}; const hz = d.getUint32(18) >>> 12, n = (d.getUint8(21) & 15) * 2 ** 32 + d.getUint32(22); return hz && n ? { secs: n / hz } : {}; }
const RATES = [[0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]], HERTZ = [44100, 48000, 32000];
/** The head of one piece of an MP3, or null. */
function piece(d, p) { if (p + 4 > d.byteLength || (d.getUint16(p) & 0xffe6) !== 0xffe2) return null; const v = d.getUint8(p + 1) >> 3 & 3, b = d.getUint8(p + 2), i = b >> 4, r = b >> 2 & 3; if (v === 1 || !i || i === 15 || r === 3) return null; const one = v === 3, hz = HERTZ[r] / (one ? 1 : v === 2 ? 2 : 4), kbps = RATES[one ? 0 : 1][i], n = one ? 1152 : 576; return { hz, kbps, n, size: Math.floor(n / 8 * kbps * 1000 / hz) + (b >> 1 & 1), side: (d.getUint8(p + 3) >> 6 === 3 ? (one ? 17 : 9) : one ? 32 : 17) }; }
async function mp3(file) {
  const from = afterTag(await cut(file, 0, 10)), d = await cut(file, from, NEAR); for (let p = 0; p + 200 < d.byteLength; p++) {
    const f = piece(d, p); if (!f || (p + f.size + 4 < d.byteLength && !piece(d, p + f.size))) continue; const x = p + 4 + f.side, name = text(d, x, 4); if (/^(?:Xing|Info)$/.test(name) && d.getUint32(x + 4) & 1) return { secs: d.getUint32(x + 8) * f.n / f.hz }; if (text(d, p + 36, 4) === 'VBRI') return { secs: d.getUint32(p + 50) * f.n / f.hz };
    // Without a count of its pieces it has one speed from the beginning to the end.
    const last = text(await cut(file, file.size - 128, 3), 0, 3) === 'TAG' ? 128 : 0; return { secs: (file.size - from - p - last) / (f.kbps * 125) };
  }
  return {};
}
async function ogg(file) { const d = await cut(file, 0, 512); if (text(d, 0, 4) !== 'OggS') return {}; const p = 27 + d.getUint8(26), opus = text(d, p, 8) === 'OpusHead', hz = opus ? 48000 : text(d, p + 1, 6) === 'vorbis' ? d.getUint32(p + 12, true) : 0, skip = opus ? d.getUint16(p + 10, true) : 0; if (!hz) return {}; const e = await cut(file, file.size - TAIL, TAIL), at = text(e, 0, TAIL).lastIndexOf('OggS'); if (at < 0 || at + 14 > e.byteLength) return {}; const n = little(e, at + 6) - skip; return n > 0 && n < 2 ** 50 ? { secs: n / hz } : {}; }

/** The size of a JPEG stands behind everything that a camera or a program wrote before it, and whether the picture is to be turned stands in there. */
async function jpeg(file, first) {
  let p = 2, d = first, base = 0, side = 1; for (let i = 0; i < 400; i++) {
    if (p - base + 12 > d.byteLength) { if (p + 12 > file.size) return {}; base = p; d = await cut(file, p, 4096); } const q = p - base; if (d.getUint8(q) !== 0xff) return {}; const m = d.getUint8(q + 1); if (m === 0xff) { p++; continue; } if (m === 0xda || m === 0xd9) return {}; const n = d.getUint16(q + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return turned(d.getUint16(q + 7), d.getUint16(q + 5), side > 4);
    if (m === 0xe1 && text(d, q + 4, 4) === 'Exif' && q + 22 < d.byteLength) { const t = q + 10, le = text(d, t, 2) === 'II', at = t + d.getUint32(t + 4, le); if (at + 2 <= d.byteLength) for (let k = 0, c = d.getUint16(at, le); k < c && at + 14 + 12 * k <= d.byteLength; k++) if (d.getUint16(at + 2 + 12 * k, le) === 0x112) side = d.getUint16(at + 10 + 12 * k, le); } p += 2 + n;
  }
  return {};
}
function webp(d) { const k = text(d, 12, 4), three = p => d.getUint16(p, true) + d.getUint8(p + 2) * 65536; if (d.byteLength < 30) return {}; if (k === 'VP8X') return { w: three(24) + 1, h: three(27) + 1 }; if (k === 'VP8 ') return { w: d.getUint16(26, true) & 0x3fff, h: d.getUint16(28, true) & 0x3fff }; if (k === 'VP8L') { const b = d.getUint32(21, true); return { w: (b & 0x3fff) + 1, h: (b >>> 14 & 0x3fff) + 1 }; } return {}; }
function heic(d) { let w = 0, h = 0, turn = false; const into = (p, end) => { for (const b of parts(d, p, end)) { if (b.name === 'meta') into(b.at + 4, b.end); if (b.name === 'iprp' || b.name === 'ipco') into(b.at, b.end); if (b.name === 'ispe' && b.at + 12 <= b.end) { const x = d.getUint32(b.at + 4), y = d.getUint32(b.at + 8); if (x * y > w * h) [w, h] = [x, y]; } if (b.name === 'irot') turn = Boolean(d.getUint8(b.at) & 1); } }; into(0, d.byteLength); return w ? turned(w, h, turn) : {}; }
async function tiff(file, d) { const le = text(d, 0, 2) === 'II', at = d.getUint32(4, le), x = at + 2 > d.byteLength || at + 4096 > d.byteLength ? await cut(file, at, 4096) : new DataView(d.buffer, at), v = {}; for (let i = 0, n = x.getUint16(0, le); i < n && 14 + 12 * i <= x.byteLength; i++) { const p = 2 + 12 * i; v[x.getUint16(p, le)] = x.getUint16(p + 2, le) === 3 ? x.getUint16(p + 8, le) : x.getUint32(p + 8, le); } return v[256] && v[257] ? turned(v[256], v[257], v[274] > 4) : {}; }
async function picture(file) {
  const d = await cut(file, 0, NEAR); if (d.byteLength < 26) return {}; const a = text(d, 0, 4), first = d.getUint32(0); if (first >>> 16 === 0xffd8) return jpeg(file, d); if (first === 0x89504e47) return { w: d.getUint32(16), h: d.getUint32(20) }; if (a === 'GIF8') return { w: d.getUint16(6, true), h: d.getUint16(8, true) }; if (a === 'RIFF' && text(d, 8, 4) === 'WEBP') return webp(d);
  if (text(d, 4, 4) === 'ftyp') return heic(d); if (a.startsWith('BM')) return { w: d.getInt32(18, true), h: Math.abs(d.getInt32(22, true)) }; if (a === '8BPS') return { w: d.getUint32(18), h: d.getUint32(14) }; if (/^(?:II\*|MM\0)/.test(a)) return tiff(file, d); return {};
}
const READ = { mp4: film, m4v: film, mov: film, '3gp': film, m4a: film, webm: matroska, mkv: matroska, avi, wmv: windows, wma: windows, wav: f => waves(f, true), aif: f => waves(f, false), aiff: f => waves(f, false), flac, mp3, ogg, oga: ogg, opus: ogg };
/** { secs, w, h } of a video, a recording or a picture, as far as the file says it. Sizes are those that somebody sees, so a picture that a phone turns is turned here too. */
export async function gauge(file, name = file.name) { try { const { secs, w, h } = await (READ[ending(name)] || picture)(file); return { ...(secs > 0 && secs < 4e6 && { secs }), ...(w > 0 && h > 0 && w < 1e6 && h < 1e6 && { w, h }) }; } catch { return {}; } }

const has = (...l) => d => l.some(s => text(d, 0, s.length) === s), ZIP = has('PK\x03\x04', 'PK\x05\x06', 'PK\x07\x08'), FTYP = d => /^(?:ftyp|moov|mdat|free|skip|wide|pnot)$/.test(text(d, 4, 4)), RIFF = kind => d => text(d, 0, 4) === 'RIFF' && text(d, 8, 4) === kind, SOUND = d => text(d, 0, 3) === 'ID3' || (d.getUint16(0) & 0xffe0) === 0xffe0;
/** How a file of each kind begins. */
const LOOK = [['jpg', d => d.getUint16(0) === 0xffd8, 'jpeg jpe'], ['png', has('\x89PNG')], ['gif', has('GIF8')], ['webp', RIFF('WEBP')], ['pdf', d => text(d, 0, 1024).includes('%PDF')], ['docx', ZIP, 'xlsx pptx odt ods odp epub zip jar'], ['doc', has('\xd0\xcf\x11\xe0'), 'xls ppt msi'], ['mp4', FTYP, 'mov m4v m4a 3gp heic heif avif'], ['mp3', SOUND], ['flac', d => text(d, 0, 4) === 'fLaC' || text(d, 0, 3) === 'ID3'], ['wav', d => /^(?:RIFF|RF64|RIFX)$/.test(text(d, 0, 4))], ['ogg', has('OggS'), 'oga opus'], ['mkv', has('\x1a\x45\xdf\xa3'), 'webm'], ['avi', RIFF('AVI ')], ['gz', has('\x1f\x8b'), 'tgz'], ['7z', has('7z\xbc\xaf')], ['rar', has('Rar!')], ['bz2', has('BZh')], ['xz', has('\xfd7zXZ')], ['exe', has('MZ')], ['psd', has('8BPS')]];
const SAME = new Map(LOOK.flatMap(k => [k[0], ...(k[2] || '').split(' ')].filter(Boolean).map(e => [e, k])));
const inTail = async (file, mark, n = TAIL) => text(await cut(file, file.size - n, n), 0, n).includes(mark);
/** What is wrong with a file, or null: { why: 'empty' | 'zeros' | 'other' | 'cut', is }. other: it does not begin like its ending says, and `is` names what it begins like, when that is known. cut: its end is missing. A Word file from long ago may be a web page or RTF, which opens all the same. */
export async function amiss(file, name = file.name) {
  if (!file.size) return { why: 'empty' }; const e = ending(name), kind = SAME.get(e); if (!kind) return null; const d = await cut(file, 0, 4096); if (d.byteLength > 15 && !new Uint8Array(d.buffer).some(Boolean)) return { why: 'zeros' }; if (d.byteLength < 12) return { why: 'cut' };
  if (!kind[1](d)) { const start = text(d, 0, 400).replace(/^\xef\xbb\xbf/, '').trim().toLowerCase(), page = /^(?:<!doctype html|<html|<head|<script)/.test(start); if (/^(?:doc|xls|ppt)$/.test(e) && (page || start.startsWith('{\\rtf') || start.startsWith('<?xml') || ZIP(d))) return null; const is = page ? 'html' : LOOK.find(k => k !== kind && k[0] !== 'mp3' && k[1](d))?.[0] || ''; return { why: 'other', is }; }
  // Programs write more behind the end of a picture, so before one counts as cut off all of it is looked through.
  if (kind[0] === 'jpg') return (await inTail(file, '\xff\xd9')) || (file.size < 8e7 && file.size > TAIL && await inTail(file, '\xff\xd9', file.size)) ? null : { why: 'cut' };
  if (kind[0] === 'png') return (await inTail(file, 'IEND')) || (file.size < 8e7 && file.size > TAIL && await inTail(file, 'IEND', file.size)) ? null : { why: 'cut' };
  if (kind[0] === 'pdf') return (await inTail(file, '%%EOF')) ? null : { why: 'cut' }; if (kind[0] === 'docx') return (await inTail(file, 'PK\x05\x06', TAIL + 64)) ? null : { why: 'cut' };
  if (kind[0] === 'mp4') { const { l, full } = await outline(file); return full && (/^(?:heic|heif|avif)$/.test(e) || l.length === 400 || l.some(x => x[0] === 'moov')) ? null : { why: 'cut' }; }
  // These say in their first bytes how long they are.
  if (text(d, 0, 4) === 'RIFF') { const n = d.getUint32(4, true); return n < 0xffffff00 && n + 8 > file.size + 1 ? { why: 'cut' } : null; }
  return null;
}

/** One of the two above for many files, a few at once. `go` returns false when nobody waits for it any more; then the answer is null. */
async function each(files, act, told, go) { const out = []; let last = 0; for (let i = 0; i < files.length; i += 16) { if (Date.now() - last > 40) { await new Promise(r => setTimeout(r)); last = Date.now(); } if (!go()) return null; out.push(...await Promise.all(files.slice(i, i + 16).map(async f => [f.path, await act(f.file, f.name).catch(() => null)]))); told(Math.min(i + 16, files.length)); } return out; }
/** [[path, { secs, w, h }]] */
export const gauges = (files, told = () => {}, go = () => true) => each(files, gauge, told, go);
/** { of, found: [[path, { why, is }]] }: how many files could be looked at this way, and those that something is wrong with. */
export const flaws = async (files, told = () => {}, go = () => true) => { const l = files.filter(f => !f.file.size || SAME.has(ending(f.name))), r = await each(l, amiss, told, go); return r && { of: l.length, found: r.filter(x => x[1]) }; };
