// Made-up photos and videos, byte by byte, for tests: only what a camera writes around a picture.
const enc = s => Buffer.from(s, 'latin1');
/** The TIFF part of EXIF. le: small end first. far: how many bytes of picture stand before the tables. */
export function tiff({ date = '', digitized = '', lat, lon, changed = '', le = true, far = 0 } = {}) {
  const u16 = n => { const b = Buffer.alloc(2); le ? b.writeUInt16LE(n) : b.writeUInt16BE(n); return b; }, u32 = n => { const b = Buffer.alloc(4); le ? b.writeUInt32LE(n) : b.writeUInt32BE(n); return b; };
  const rat = v => { const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60 * 100); return Buffer.concat([u32(d), u32(1), u32(m), u32(1), u32(s), u32(100)]); };
  const dir = (rows, at) => { const l = [u16(rows.length)], tail = []; let off = at + 2 + 12 * rows.length + 4; for (const [tag, type, n, val] of rows) { l.push(u16(tag), u16(type), u32(n)); if (val.length <= 4) l.push(Buffer.concat([val, Buffer.alloc(4 - val.length)])); else { l.push(u32(off)); tail.push(val); off += val.length; } } return Buffer.concat([...l, u32(0), ...tail]); };
  const text = s => { const b = enc(s + '\0'); return [2, b.length, b]; }, more = [], gps = [], main = n => [...(changed ? [[0x0132, ...text(changed)]] : []), [0x8769, 4, 1, u32(n[0])], ...(lat !== undefined ? [[0x8825, 4, 1, u32(n[1])]] : [])];
  if (date) more.push([0x9003, ...text(date)]); if (digitized) more.push([0x9004, ...text(digitized)]); if (lat !== undefined) gps.push([1, ...text(lat < 0 ? 'S' : 'N')], [2, 5, 3, rat(lat)], [3, ...text(lon < 0 ? 'W' : 'E')], [4, 5, 3, rat(lon)]);
  const at = 8 + far, n0 = dir(main([0, 0]), at).length, a = dir(more, at + n0); return Buffer.concat([enc(le ? 'II' : 'MM'), u16(42), u32(at), Buffer.alloc(far, 9), dir(main([at + n0, at + n0 + a.length]), at), a, dir(gps, at + n0 + a.length)]);
}
const be32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; }, be16 = n => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; }, box = (name, ...x) => { const b = Buffer.concat(x); return Buffer.concat([be32(b.length + 8), enc(name), b]); };
export const jpeg = o => { const x = Buffer.concat([enc('Exif\0\0'), tiff(o)]), j = Buffer.concat([be16(16), enc('JFIF\0'), Buffer.alloc(9)]); return Buffer.concat([Buffer.from([255, 216, 255, 224]), j, Buffer.from([255, 225]), be16(x.length + 2), x, Buffer.from([255, 218, 0, 2]), Buffer.alloc(300, 7), Buffer.from([255, 217])]); };
export const png = o => { const c = (n, d) => Buffer.concat([be32(d.length), enc(n), d, Buffer.alloc(4)]); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), c('IHDR', Buffer.alloc(13)), c('IDAT', Buffer.alloc(200000)), c('eXIf', tiff(o)), c('IEND', Buffer.alloc(0))]); };
export const webp = o => { const c = (n, d) => { const l = Buffer.alloc(4); l.writeUInt32LE(d.length); return Buffer.concat([enc(n), l, d, Buffer.alloc(d.length & 1)]); }, b = Buffer.concat([enc('WEBP'), c('VP8X', Buffer.alloc(10)), c('VP8 ', Buffer.alloc(150001)), c('EXIF', tiff(o))]), l = Buffer.alloc(4); l.writeUInt32LE(b.length); return Buffer.concat([enc('RIFF'), l, b]); };
export function heic(o, { far = 0, v = 1 } = {}) {
  const x = Buffer.concat([be32(6), enc('Exif\0\0'), tiff(o)]), ftyp = box('ftyp', enc('heic'), be32(0), enc('mif1heic')), full = (n, ver, ...d) => box(n, Buffer.from([ver, 0, 0, 0]), ...d), infe = (id, t) => full('infe', 2, be16(id), be16(0), enc(t + '\0'));
  const meta = at => full('meta', 0, full('hdlr', 0, Buffer.alloc(20)), full('iinf', 0, be16(2), infe(1, 'hvc1'), infe(2, 'Exif')), full('iloc', v, Buffer.from([0x44, 0]), be16(2), ...[[1, at + x.length, 50], [2, at, x.length]].flatMap(([id, p, n]) => [be16(id), ...(v ? [be16(0)] : []), be16(0), be16(1), be32(p), be32(n)])));
  const at = ftyp.length + meta(0).length + 8 + far; return Buffer.concat([ftyp, meta(at), box('mdat', Buffer.alloc(far), x, Buffer.alloc(50))]);
}
/** made: seconds since 1970, xyz: "+37.97+023.72/", when: the text of QuickTime. */
export function film({ made = 0, xyz = '', when = '', place = '', last = true } = {}) {
  const mvhd = box('mvhd', be32(0), be32(made ? made + 2082844800 : 0), be32(0), Buffer.alloc(88)), udta = xyz ? box('udta', box('\u00a9xyz', be16(xyz.length), be16(0x15c7), enc(xyz))) : Buffer.alloc(0);
  const keys = [['com.apple.quicktime.location.ISO6709', place], ['com.apple.quicktime.creationdate', when]].filter(k => k[1]), meta = keys.length ? box('meta', box('hdlr', Buffer.alloc(24)), box('keys', be32(0), be32(keys.length), ...keys.map(k => box('mdta', enc(k[0])))), box('ilst', ...keys.map((k, i) => { const b = box('data', be32(1), be32(0), enc(k[1])); return Buffer.concat([be32(b.length + 8), be32(i + 1), b]); }))) : Buffer.alloc(0);
  const moov = box('moov', mvhd, box('trak', Buffer.alloc(5000)), udta, meta), mdat = box('mdat', Buffer.alloc(300000)); return Buffer.concat([box('ftyp', enc('qt  '), be32(0)), ...(last ? [mdat, moov] : [moov, mdat])]);
}
