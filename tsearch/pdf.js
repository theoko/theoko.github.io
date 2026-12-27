// Reads the text of a PDF in the page itself: the lines of every page in the order in which they are drawn. No pictures, so a scan gives nothing. No DOM here.
// It follows the PDF format (ISO 32000) as far as text needs it: objects, compressed objects, pages, fonts and their tables of letters.
export class PdfError extends Error {}

const latin = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return s; }, raw = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
const SPACE = new Set(['\0', '\t', '\n', '\f', '\r', ' ']), END = new Set(['(', ')', '<', '>', '[', ']', '{', '}', '/', '%']), ESC = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };
class Ref { constructor(n) { this.n = n; } } class Op { constructor(o) { this.o = o; } } class Name { constructor(n) { this.n = n; } } const CLOSE = Symbol('close'), EOF = Symbol('eof');

/** Reads one value after the other out of the text of a PDF. Strings stay as bytes in a string. */
class Reader {
  constructor(s, at = 0) { this.s = s; this.at = at; }
  skip() { const { s } = this; for (;;) { const c = s[this.at]; if (SPACE.has(c)) this.at++; else if (c === '%') { while (this.at < s.length && s[this.at] !== '\n' && s[this.at] !== '\r') this.at++; } else return c; } }
  word() { const from = this.at, { s } = this; while (this.at < s.length && !SPACE.has(s[this.at]) && !END.has(s[this.at])) this.at++; return s.slice(from, this.at); }
  next(refs = true) {
    const { s } = this, c = this.skip(); if (c === undefined) return EOF;
    if (c === '/') { this.at++; return new Name(this.word().replace(/#([0-9a-f]{2})/gi, (m, x) => String.fromCharCode(parseInt(x, 16)))); }
    if (c === '(') return this.string(); if (c === '[') { this.at++; return this.list(refs); }
    if (c === '<') { if (s[this.at + 1] === '<') { this.at += 2; const l = this.list(refs), d = {}; for (let i = 0; i + 1 < l.length; i += 2) if (l[i] instanceof Name) d[l[i].n] = l[i + 1]; return d; } const e = s.indexOf('>', this.at); let x = s.slice(this.at + 1, e < 0 ? s.length : e).replace(/[^0-9a-f]/gi, ''); this.at = e < 0 ? s.length : e + 1; if (x.length % 2) x += '0'; let o = ''; for (let i = 0; i < x.length; i += 2) o += String.fromCharCode(parseInt(x.slice(i, i + 2), 16)); return o; }
    if (c === '>' && s[this.at + 1] === '>') { this.at += 2; return CLOSE; } if (c === ']') { this.at++; return CLOSE; } if (END.has(c)) { this.at++; return this.next(refs); }
    const w = this.word(); if (/^[-+]?(\d+\.?\d*|\.\d+)/.test(w)) { if (refs && /^\d+$/.test(w)) { const m = /^\s+\d+\s+R(?![^\s<>[\]()/%{}])/.exec(s.slice(this.at, this.at + 24)); if (m) { this.at += m[0].length; return new Ref(+w); } } return parseFloat(w); }
    return w === 'true' ? true : w === 'false' ? false : w === 'null' ? null : new Op(w);
  }
  list(refs) { const l = []; for (;;) { const v = this.next(refs); if (v === CLOSE || v === EOF) return l; l.push(v); } }
  string() {
    const { s } = this; let deep = 1, o = ''; this.at++;
    while (this.at < s.length) { const c = s[this.at++]; if (c === '\\') { const e = s[this.at++]; if (/[0-7]/.test(e)) { let n = e; while (n.length < 3 && /[0-7]/.test(s[this.at])) n += s[this.at++]; o += String.fromCharCode(parseInt(n, 8) & 255); } else if (e === '\r') { if (s[this.at] === '\n') this.at++; } else if (e !== '\n') o += ESC[e] ?? e; } else if (c === '(') { deep++; o += c; } else if (c === ')') { if (!--deep) break; o += c; } else o += c; }
    return o;
  }
}

/** Many files count the line break before `endstream` into the compressed part. A browser then reports bytes behind the end, and Firefox and Chrome throw away what they had not handed over yet. So a part that broke off is read again without its last bytes, and only a part that is broken itself gives what could be read of it. */
async function inflate(bytes) {
  let best = new Uint8Array(0); for (const [cut, kind] of [[0, 'deflate'], [1, 'deflate'], [2, 'deflate'], [0, 'deflate-raw']]) {
    const parts = []; let whole = false; try { const r = new Blob([cut ? bytes.subarray(0, bytes.length - cut) : bytes]).stream().pipeThrough(new DecompressionStream(kind)).getReader(); for (;;) { const { done, value } = await r.read(); if (done) { whole = true; break; } parts.push(value); } } catch { /* the next try */ }
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } if (whole) return out; if (kind === 'deflate' && out.length > best.length) best = out;
  }
  return best;
}
function ascii85(b) { const out = []; let n = 0, v = 0; for (const c of b) { if (c === 126) break; if (c === 122 && !n) { out.push(0, 0, 0, 0); continue; } if (c < 33 || c > 117) continue; v = v * 85 + c - 33; if (++n === 5) { out.push((v / 16777216) & 255, (v >> 16) & 255, (v >> 8) & 255, v & 255); n = 0; v = 0; } } if (n > 1) { for (let i = n; i < 5; i++) v = v * 85 + 84; out.push(...[(v / 16777216) & 255, (v >> 16) & 255, (v >> 8) & 255].slice(0, n - 1)); } return Uint8Array.from(out); }
const listed = v => (Array.isArray(v) ? v : v == null ? [] : [v]);

/** The file as a set of numbered objects. */
class Doc {
  static async open(bytes) {
    const d = new Doc(), s = (d.s = latin(bytes)); if (!/%PDF-/.test(s.slice(0, 2048))) throw new PdfError('This is no PDF.'); d.objects = new Map(); d.trailer = {};
    const find = /(\d+)[\s\0]+\d+[\s\0]+obj(?![a-z])|\btrailer\b/g, packed = []; for (let m; (m = find.exec(s));) {
      const r = new Reader(s, find.lastIndex), v = r.next(); if (m[0] === 'trailer') { if (v && typeof v === 'object') Object.assign(d.trailer, v); find.lastIndex = r.at; continue; }
      const o = { v }; r.skip(); if (s.startsWith('stream', r.at)) { let from = r.at + 6; if (s[from] === '\r') from++; if (s[from] === '\n') from++; o.from = from; const n = typeof v?.Length === 'number' ? v.Length : -1; o.to = n >= 0 && /^\s*endstream/.test(s.slice(from + n, from + n + 14)) ? from + n : s.indexOf('endstream', from); if (o.to < 0) o.to = s.length; r.at = o.to; const type = v?.Type?.n; if (type === 'ObjStm') packed.push(o); if (type === 'XRef') Object.assign(d.trailer, v); }
      d.objects.set(+m[1], o); find.lastIndex = Math.max(r.at, find.lastIndex);
    }
    if (d.trailer.Encrypt) throw new PdfError('This PDF is locked with a password.');
    for (const o of packed) { const t = latin(await d.data(o)), n = d.get(o.v.N), first = d.get(o.v.First), head = new Reader(t); for (let i = 0; i < n; i++) { const id = head.next(false), at = head.next(false); if (typeof id !== 'number' || typeof at !== 'number') break; const old = d.objects.get(id); if (!old || old.packed) d.objects.set(id, { v: new Reader(t, first + at).next(), packed: true }); } }
    return d;
  }
  get(v) { for (let n = 0; v instanceof Ref && n < 20; n++) v = this.objects.get(v.n)?.v; return v instanceof Ref ? null : v; }
  /** The bytes of a stream after its filters, or nothing for pictures and rare filters. */
  async data(o) {
    if (o instanceof Ref) o = this.objects.get(o.n); if (o?.from == null) return new Uint8Array(0); if (o.data) return o.data; let b = raw(this.s.slice(o.from, o.to)); const parms = listed(this.get(o.v.DecodeParms ?? o.v.DP)).map(x => this.get(x));
    for (const [i, f] of listed(this.get(o.v.Filter ?? o.v.F)).map(x => this.get(x)?.n).entries()) { if (f === 'FlateDecode' || f === 'Fl') b = predicted(await inflate(b), parms[i], this); else if (f === 'ASCII85Decode' || f === 'A85') b = ascii85(b); else if (f === 'ASCIIHexDecode' || f === 'AHx') b = raw(new Reader('<' + latin(b)).next()); else return (o.data = new Uint8Array(0)); } return (o.data = b);
  }
  pages() {
    const out = [], seen = new Set(), walk = (ref, from) => { const p = this.get(ref); if (!p || typeof p !== 'object' || seen.has(p) || out.length > 5000) return; seen.add(p); const got = { Resources: p.Resources ?? from.Resources }; if (p.Kids) for (const k of listed(this.get(p.Kids))) walk(k, got); else out.push({ Contents: p.Contents, ...got }); };
    const root = this.get(this.trailer.Root) || [...this.objects.values()].map(o => o.v).findLast(v => v?.Type?.n === 'Catalog'); if (root?.Pages) walk(root.Pages, {}); if (!out.length) for (const o of this.objects.values()) if (o.v?.Type?.n === 'Page') out.push(o.v); return out;
  }
}
/** PNG predictors, which some programs use for compressed objects. */
function predicted(b, p, d) {
  const kind = d.get(p?.Predictor) || 1; if (kind < 10) return b; const bpp = Math.max(1, ((d.get(p.Colors) || 1) * (d.get(p.BitsPerComponent) || 8)) >> 3), w = Math.ceil(((d.get(p.Columns) || 1) * (d.get(p.Colors) || 1) * (d.get(p.BitsPerComponent) || 8)) / 8), rows = Math.floor(b.length / (w + 1)), out = new Uint8Array(rows * w);
  for (let y = 0; y < rows; y++) { const t = b[y * (w + 1)]; for (let x = 0; x < w; x++) { const c = b[y * (w + 1) + 1 + x], l = x >= bpp ? out[y * w + x - bpp] : 0, u = y ? out[(y - 1) * w + x] : 0, ul = y && x >= bpp ? out[(y - 1) * w + x - bpp] : 0; let add = 0; if (t === 1) add = l; else if (t === 2) add = u; else if (t === 3) add = (l + u) >> 1; else if (t === 4) { const e = l + u - ul, a = Math.abs(e - l), f = Math.abs(e - u), g = Math.abs(e - ul); add = a <= f && a <= g ? l : f <= g ? u : ul; } out[y * w + x] = c + add; } } return out;
}

// Names of letters that fonts use when they list their own order. Other names carry the number of the letter: uni03B1, u1F600.
const NAMED = Object.fromEntries('space  |exclam !|quotedbl "|numbersign #|dollar $|percent %|ampersand &|quotesingle \'|parenleft (|parenright )|asterisk *|plus +|comma ,|hyphen -|minus −|period .|slash /|zero 0|one 1|two 2|three 3|four 4|five 5|six 6|seven 7|eight 8|nine 9|colon :|semicolon ;|less <|equal =|greater >|question ?|at @|bracketleft [|backslash \\|bracketright ]|asciicircum ^|underscore _|grave `|braceleft {|bar ||braceright }|asciitilde ~|quoteleft ‘|quoteright ’|quotedblleft “|quotedblright ”|quotesinglbase ‚|quotedblbase „|endash –|emdash —|bullet •|ellipsis …|fi fi|fl fl|ff ff|ffi ffi|ffl ffl|Euro €|sterling £|section §|degree °|copyright ©|registered ®|trademark ™|plusminus ±|multiply ×|divide ÷|periodcentered ·|germandbls ß|ae æ|AE Æ|oe œ|OE Œ|oslash ø|Oslash Ø|aring å|Aring Å|ccedilla ç|Ccedilla Ç|dotlessi ı|lslash ł|Lslash Ł|guillemotleft «|guillemotright »|nbspace  |alpha α|beta β|gamma γ|delta δ|epsilon ε|zeta ζ|eta η|theta θ|iota ι|kappa κ|lambda λ|mu μ|nu ν|xi ξ|omicron ο|pi π|rho ρ|sigma σ|sigma1 ς|tau τ|upsilon υ|phi φ|chi χ|psi ψ|omega ω|Alpha Α|Beta Β|Gamma Γ|Delta Δ|Epsilon Ε|Zeta Ζ|Eta Η|Theta Θ|Iota Ι|Kappa Κ|Lambda Λ|Mu Μ|Nu Ν|Xi Ξ|Omicron Ο|Pi Π|Rho Ρ|Sigma Σ|Tau Τ|Upsilon Υ|Phi Φ|Chi Χ|Psi Ψ|Omega Ω|alphatonos ά|epsilontonos έ|etatonos ή|iotatonos ί|omicrontonos ό|upsilontonos ύ|omegatonos ώ|iotadieresis ϊ|upsilondieresis ϋ'.replace('bar ||', 'bar \u0001|').split('|').map(x => { const at = x.indexOf(' '); return [x.slice(0, at), x.slice(at + 1).replace('\u0001', '|') || ' ']; }));
const MARKS = { acute: '\u0301', grave: '\u0300', circumflex: '\u0302', dieresis: '\u0308', tilde: '\u0303', caron: '\u030c', cedilla: '\u0327' };
function letter(name) { const n = name.replace(/\..*$/, ''); if (NAMED[n]) return NAMED[n]; if (n.length === 1) return n; let m = /^uni([0-9A-F]{4})/i.exec(n) || /^u([0-9A-F]{4,6})$/i.exec(n); if (m) return String.fromCodePoint(Math.min(0x10ffff, parseInt(m[1], 16))); m = /^([A-Za-z])(acute|grave|circumflex|dieresis|tilde|caron|cedilla)$/.exec(n); return m ? (m[1] + MARKS[m[2]]).normalize('NFC') : ''; }
const utf16 = s => { let o = ''; for (let i = 0; i + 1 < s.length; i += 2) o += String.fromCharCode((s.charCodeAt(i) << 8) | s.charCodeAt(i + 1)); return o; }, num = s => { let n = 0; for (let i = 0; i < s.length; i++) n = n * 256 + s.charCodeAt(i); return n; };

/** The table that says which letters the numbers of a font stand for. */
export function cmap(text) {
  const map = new Map(), sizes = new Set(), r = new Reader(text); let args = [];
  for (let v; (v = r.next(false)) !== EOF;) {
    if (!(v instanceof Op)) { args.push(v); if (args.length > 4000) args = args.slice(-1000); continue; }
    if (v.o === 'endcodespacerange') { for (let i = 0; i + 1 < args.length; i += 2) if (typeof args[i] === 'string') sizes.add(args[i].length); }
    else if (v.o === 'endbfchar') { for (let i = 0; i + 1 < args.length; i += 2) if (typeof args[i] === 'string' && typeof args[i + 1] === 'string') map.set(num(args[i]), utf16(args[i + 1])); }
    else if (v.o === 'endbfrange') { for (let i = 0; i + 2 < args.length; i += 3) { const [a, b, to] = args.slice(i, i + 3); if (typeof a !== 'string' || typeof b !== 'string') continue; const lo = num(a), hi = Math.min(num(b), lo + 65535); if (Array.isArray(to)) to.forEach((x, k) => typeof x === 'string' && lo + k <= hi && map.set(lo + k, utf16(x))); else if (typeof to === 'string') { const u = utf16(to), last = u.charCodeAt(u.length - 1); for (let k = lo; k <= hi; k++) map.set(k, u.slice(0, -1) + String.fromCharCode(last + k - lo)); } } }
    args = [];
  } return { map, sizes: [...sizes].filter(n => n > 0).sort() };
}
const TEX = { 11: 'ff', 12: 'fi', 13: 'fl', 14: 'ffi', 15: 'ffl', 27: 'ff', 28: 'fi', 29: 'fl', 30: 'ffi', 31: 'ffl' }, ansi = new TextDecoder('windows-1252'), WIDE = 500;
/** A function from the bytes of a string to its letters and how wide each one is, in thousandths of the size. */
async function font(d, f) {
  const wide = f?.Subtype?.n === 'Type0', to = f?.ToUnicode ? cmap(latin(await d.data(f.ToUnicode))) : null, width = new Map();
  if (wide) {
    const c = d.get(listed(d.get(f.DescendantFonts))[0]) || {}, W = listed(d.get(c.W)).map(x => d.get(x)); let dw = d.get(c.DW) ?? 1000; for (let i = 0; i < W.length;) { if (Array.isArray(W[i + 1])) { W[i + 1].forEach((w, k) => width.set(W[i] + k, d.get(w))); i += 2; } else { for (let k = W[i]; k <= Math.min(W[i + 1], W[i] + 65535); k++) width.set(k, W[i + 2]); i += 3; } }
    const n = to?.sizes.length === 1 ? to.sizes[0] : 2; return s => { const out = []; for (let i = 0; i + n <= s.length; i += n) { const k = num(s.slice(i, i + n)); out.push([to?.map.get(k) ?? null, width.get(k) ?? dw]); } return out; };
  }
  const enc = d.get(f?.Encoding), own = new Map(), first = d.get(f?.FirstChar) || 0, base = enc instanceof Name ? enc.n : d.get(enc?.BaseEncoding)?.n || ''; listed(d.get(f?.Widths)).forEach((w, i) => width.set(first + i, d.get(w))); let at = 0; if (enc && !(enc instanceof Name)) for (const x of listed(d.get(enc.Differences))) { if (typeof x === 'number') at = x; else if (x instanceof Name) own.set(at++, letter(x.n)); }
  const scale = f?.Subtype?.n === 'Type3' ? (listed(d.get(f.FontMatrix))[0] || 0.001) * 1000 : 1; return s => Array.from(s, c => { const k = c.charCodeAt(0); return [to?.map.get(k) ?? (own.get(k) || (!base && TEX[k]) || (k < 32 ? '' : ansi.decode(Uint8Array.of(k)))), (width.get(k) ?? WIDE) * scale]; });
}

const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]], ONE = [1, 0, 0, 1, 0, 0];
// Fonts share one drawing between letters that look alike, and the PDF then names the wrong one: a Latin o inside a Greek word.
const LATIN = 'ABEZHIKMNOPTYXovuɩµóí∆Ω', GREEK = 'ΑΒΕΖΗΙΚΜΝΟΡΤΥΧονυιμόίΔΩ', toGreek = new Map(Array.from(LATIN, (c, i) => [c, GREEK[i]])), toLatin = new Map(Array.from(GREEK, (c, i) => [c, LATIN[i]]));
/** Many books print “fi”, “fl” and “ff” as one letter. A search types two. */
export const apart = t => t.replace(/[\ufb00-\ufb06]/g, c => c.normalize('NFKC'));
/** Puts every word into one alphabet, that of its letters that only one alphabet has. */
export const oneScript = t => (/[\u0370-\u03ff\u0269\u00b5\u2206\u2126]/.test(t) ? t.replace(/\p{L}+/gu, w => { let g = 0, l = 0; for (const c of w) { if (/[\u0370-\u03ff]/.test(c)) { if (!toLatin.has(c)) g++; } else if (!toGreek.has(c)) l++; } return g > l || (!l && /[\u0370-\u03ff]/.test(w)) ? Array.from(w, c => toGreek.get(c) || c).join('') : l && !g ? Array.from(w, c => toLatin.get(c) || c).join('') : w; }) : t);

/** The lines of one page: { text, size, y }. */
/** A number that stands alone in a column. */
const FIGURE = /^\(?[$€£]?\s*\(?\s*(?:\d[\d,]*(?:\.\d+)?|[—–])\s*\)?\s*%?$/;
/** With `cells` the columns of a table stay apart: a wide gap or a row of dots is a tab, when a number stands alone after it. Else it is a space, as after a bullet. */
async function lines(d, page, fonts, cells) {
  const out = []; let line = null, unread = 0;
  // The pieces of one line can come in any order, and some programs draw a piece twice to make it bold.
  const put = (text, size, x, y, end, bold) => { if (!line || Math.abs(y - line.y) >= 0.45 * Math.max(size, line.size)) out.push((line = { bits: [], size: 0, y })); if (line.bits.some(b => b.text === text && Math.abs(b.x - x) < 0.1 * size)) return; line.bits.push({ text, size, x, end, bold }); if (text.trim()) line.size = Math.max(line.size, size); };
  const joined = l => { let t = '', at = 0; for (const b of l.bits.sort((p, q) => p.x - q.x)) { if (t && b.x - at > 0.17 * b.size && !/\s$/.test(t) && !/^\s/.test(b.text)) t += ' '; if (cells && t && b.x - at > 1.2 * b.size && b.text.trim()) t += '\t'; t += b.text; at = b.end; } const c = cells ? t.replace(/(?:\s?\.){5,}/g, '\t').split('\t').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean) : []; return c.slice(1).some(x => FIGURE.test(x)) ? oneScript(c.join('\t')) : oneScript(t.replace(/\s+/g, ' ').trim()); };
  const run = async (text, res, ctm, deep) => {
    const R = d.get(res) || {}, F = d.get(R.Font) || {}, X = d.get(R.XObject) || {}, r = new Reader(text), stack = []; let args = [], tm = ONE, lm = ONE, g = { ctm, size: 0, font: null, tc: 0, tw: 0, tz: 1, tl: 0, rise: 0 };
    const move = (x, y) => { lm = tm = mul([1, 0, 0, 1, x, y], lm); }, show = s => { if (!g.font || typeof s !== 'string') return; let buf = ''; const a = mul(tm, g.ctm), size = g.size * Math.hypot(a[2], a[3]) || g.size; let adv = 0; for (const [t, w] of g.font(s)) { if (t == null) unread++; else buf += t; adv += ((w / 1000) * g.size + g.tc + (t === ' ' ? g.tw : 0)) * g.tz; } tm = mul([1, 0, 0, 1, adv, 0], tm); const b = mul(tm, g.ctm); if (buf) { const flat = Math.abs(a[1]) < Math.abs(a[0]) * 0.5; flat ? put(buf, size, a[4], a[5], b[4], g.bold) : put(buf, size, a[5], -a[4], b[5], g.bold); } };
    for (let v; (v = r.next(false)) !== EOF;) {
      if (!(v instanceof Op)) { if (v !== CLOSE) args.push(v); if (args.length > 64) args.shift(); continue; } const [a, b] = args;
      switch (v.o) {
        case 'q': stack.push({ ...g }); break; case 'Q': g = stack.pop() || g; break; case 'cm': if (args.length >= 6) g.ctm = mul(args.slice(-6), g.ctm); break; case 'BT': tm = lm = ONE; break;
        case 'Tf': { const ref = F[a?.n]; if (ref !== undefined) { const k = ref instanceof Ref ? ref.n : ref; if (!fonts.has(k)) fonts.set(k, await font(d, d.get(ref))); g.font = fonts.get(k); g.bold = cells && /bold|black|heavy/i.test(d.get(ref)?.BaseFont?.n || ''); } g.size = Number(b) || 0; break; }
        case 'Td': move(+a || 0, +b || 0); break; case 'TD': g.tl = -b || 0; move(+a || 0, +b || 0); break; case 'Tm': if (args.length >= 6) lm = tm = args.slice(-6); break; case 'T*': move(0, -g.tl); break; case 'TL': g.tl = +a || 0; break; case 'Tc': g.tc = +a || 0; break; case 'Tw': g.tw = +a || 0; break; case 'Tz': g.tz = (+a || 100) / 100; break;
        case 'Tj': show(a); break; case "'": move(0, -g.tl); show(a); break; case '"': g.tw = +a || 0; g.tc = +b || 0; move(0, -g.tl); show(args[2]); break;
        case 'TJ': for (const x of listed(a)) { if (typeof x === 'number') tm = mul([1, 0, 0, 1, (-x / 1000) * g.size * g.tz, 0], tm); else show(x); } break;
        case 'Do': { const ref = X[a?.n], o = ref instanceof Ref ? d.objects.get(ref.n) : null; if (o?.v?.Subtype?.n === 'Form' && deep < 6) { const m = listed(d.get(o.v.Matrix)); await run(latin(await d.data(o)), o.v.Resources ?? res, m.length === 6 ? mul(m, g.ctm) : g.ctm, deep + 1); } break; }
        case 'BI': { const e = /\sEI(?=\s)/g; e.lastIndex = r.at; r.at = e.exec(text) ? e.lastIndex : text.length; break; }
      } args = [];
    }
  };
  let all = ''; const c = d.get(page.Contents); for (const x of Array.isArray(c) ? c : [page.Contents]) all += latin(await d.data(x)) + '\n'; await run(all, page.Resources, ONE, 0); const list = out.map(l => ({ text: apart(joined(l)), size: l.size, y: l.y, ...(cells ? { from: Math.min(...l.bits.map(b => b.x)), to: Math.max(...l.bits.filter(b => b.text.trim()).map(b => b.end)), bold: l.bits.every(b => b.bold || !b.text.trim()) } : {}) })).filter(l => l.text);
  // A line that ends long before the margin is the last one of its paragraph.
  if (cells && list.length) { const left = Math.min(...list.map(l => l.from)), right = Math.max(...list.map(l => l.to)); const wide = right - left, two = cells === 'rows' && list.filter(l => l.from > left + 0.4 * wide && !l.text.includes('\t')).length > 0.25 * list.length; if (!two) for (const l of list) if (l.to < left + 0.7 * wide) l.short = true; } return { list, unread };
}

const same = s => s.replace(/\d+/g, '#').toLowerCase();
/** Lines to paragraphs: what stands at the top or the foot of most pages is left out, broken words are joined, and larger short lines are headings. */
const LABEL = /^\p{Lu}[^:.!?]{1,45}:\s+\S/u;
export function paragraphs(pages, rows = false) {
  const often = new Map(); for (const l of pages) for (const t of new Set([...l.slice(0, 2), ...l.slice(-2)].map(x => same(x.text)))) often.set(t, (often.get(t) || 0) + 1); const repeats = (t, l) => pages.length > 3 && l.length > 6 && often.get(same(t)) > pages.length * 0.5, weight = new Map(); for (const l of pages) for (const x of l) { const k = Math.round(x.size * 2) / 2; weight.set(k, (weight.get(k) || 0) + x.text.length); } const body = [...weight].sort((a, b) => b[1] - a[1])[0]?.[0] || 0;
  return pages.map(l => { const out = []; let last = null; l.forEach((x, i) => { const edge = i < 2 || i >= l.length - 2; if (edge && (repeats(x.text, l) || (l.length > 6 && /^(page |σελ(ίδα|\.) )?\d{1,4}( ?(\/|of|από) ?\d{1,4})?$/i.test(x.text) && pages.length > 1))) return; const head = x.size > body * 1.14 && x.text.length < 140, p = out.at(-1), gap = last ? last.y - x.y : 0, join = p && p.head === head && (!head || Math.abs(last.size - x.size) < 0.6) && gap > -0.5 * x.size && gap < 1.75 * Math.max(x.size, last.size) && !(last.short && !(rows && /^\p{Ll}/u.test(x.text))) && !(rows && LABEL.test(x.text) && LABEL.test(last.text)) && !last.bold === !x.bold && !x.text.includes('\t') && !last.text.includes('\t'); if (!join) out.push({ head, text: x.text, ...(x.bold ? { bold: true } : {}) }); else if (/\p{Ll}[-\u00ad]$/u.test(p.text) && /^\p{Ll}/u.test(x.text)) p.text = p.text.slice(0, -1) + x.text; else p.text += ' ' + x.text; last = x; }); return out; });
}
/** The text of a PDF: { pages: [[{ head, text }]], title }. With `cells` the rows of tables are lines of their own with tabs between the columns, and `bold` marks what is bold from end to end. With 'rows' a page in columns keeps its paragraphs, and two lines such as "Price: 500 €" are never one. Fails with a PdfError that says why when there is no text to read. */
export async function readPdf(bytes, { most = 2000, cells = false } = {}) {
  const d = await Doc.open(bytes), fonts = new Map(), got = []; let unread = 0; const pages = d.pages().slice(0, most); if (!pages.length) throw new PdfError('No page was found in this PDF.');
  for (const p of pages) { const r = await lines(d, p, fonts, cells); got.push(r.list); unread += r.unread; } const n = got.flat().reduce((s, l) => s + l.text.length, 0); if (!n) throw new PdfError(unread ? 'The letters of this PDF have no table, so its text cannot be read.' : 'This PDF has no text, only pictures.');
  const t = d.get(d.get(d.trailer.Info)?.Title), title = typeof t === 'string' ? (t.startsWith('\xfe\xff') ? utf16(t.slice(2)) : ansi.decode(raw(t))).trim() : ''; return { pages: paragraphs(got, cells === 'rows'), title, unread };
}
