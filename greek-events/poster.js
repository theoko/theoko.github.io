// The poster of an event: where each thing stands on the sheet, worked out without a page, and the drawing of it on a canvas. Also the PDF with that picture in it.
import { booking, cost, days, hours, named, offers } from './announce.js'; import { lastDay } from './mine.js';

/** Sheets in dots: paper at 300 to the inch with its size in points, and the picture for a phone. */
export const SHEETS = { a4: { w: 2480, h: 3508, pt: [595.28, 841.89] }, letter: { w: 2550, h: 3300, pt: [612, 792] }, phone: { w: 1080, h: 1350 } };
/** The colours. `plain` has no filled sun, to save ink. */
export const LOOKS = { sea: { bg: '#0c2c4e', ink: '#ffffff', soft: '#c9d8e8', sun: '#ffc861', num: '#0c2c4e' }, day: { bg: '#ffffff', ink: '#0c2c4e', soft: '#3c5670', sun: '#ffc861', num: '#0c2c4e' }, clay: { bg: '#9c3d0c', ink: '#ffffff', soft: '#ffe6d6', sun: '#ffc861', num: '#5a2102' }, plain: { bg: '#ffffff', ink: '#000000', soft: '#333333', sun: '', num: '#000000' } };
const GREEK = /[\u0370-\u03ff\u1f00-\u1fff]/;
/** The large letters are Instrument Serif, which has no Greek: a Greek line stands in Inter, a little smaller, because its letters are wider. */
export const big = (text, size) => (GREEK.test(text) ? { font: '600 {}px Inter, sans-serif', size: size * .7, lead: 1.14 } : { font: '400 {}px "Instrument Serif", Georgia, serif', size, lead: .98 });
const small = (size, bold) => ({ font: `${bold ? 600 : 500} {}px Inter, sans-serif`, size, lead: 1.36 }), setIn = f => f.font.replace('{}', f.size.toFixed(2));

/** Breaks a text into lines no wider than `width`. A word that is wider alone stays on a line of its own. */
export function wrap(text, font, width, measure) {
  const out = []; for (const part of String(text).split('\n')) { let line = ''; for (const word of part.split(/[ \t]+/).filter(Boolean)) { const next = line ? line + ' ' + word : word; if (line && measure(next, font) > width) { out.push(line); line = word; } else line = next; } if (line) out.push(line); } return out;
}
/** Sets a text as large as it goes, in at most `most` lines: { lines, font, step }. Below 45% of the size the rest is cut, with … . */
function set(text, f, width, most, measure) {
  let k = 1, lines, font; do { font = setIn({ ...f, size: f.size * k }); lines = wrap(text, font, width, measure); if (lines.length <= most && lines.every(l => measure(l, font) <= width)) break; k -= .05; } while (k > .45);
  if (lines.length > most) { lines = lines.slice(0, most); lines[most - 1] = lines[most - 1].replace(/[\s,.;:]*\S*$/, '') + '…'; } return { lines, font, size: f.size * k, step: f.size * k * f.lead };
}

/** The words beside the number: what stands large, and the same in the other language in one line each. */
function dates(e, i, country) {
  const a = e.start.slice(0, 10), b = lastDay(e), A = named(a), B = named(b), run = days(e, i, { country }).includes(i ? ' ως ' : ' to '), one = a.slice(0, 7) === b.slice(0, 7), to = i ? 'ως' : 'to', part = x => (i ? `${x.n} ${x.month[1]}` : /^(?:GB|AU)$/.test(country) ? `${x.n} ${x.month[0]}` : `${x.month[0]} ${x.n}`);
  return { number: run && one ? `${A.n}–${B.n}` : String(A.n), lines: !run ? [A.day[i], `${A.month[i]} ${A.year}`] : one ? [`${A.day[i]} ${to} ${B.day[i]}`, `${A.month[i]} ${A.year}`] : [`${part(A)} ${to}`, `${part(B)}${i || /^(?:GB|AU)$/.test(country) ? '' : ','} ${B.year}`] };
}

/**
 * Where everything stands: a list of { text, font, x, y, color, right }, { circle }, { line }, { box } and { qr }. `say`: 'en', 'el' or 'both'. `qr` is a square of rows of booleans, `measure(text, font)` gives a width.
 * The part under the horizon is measured first. The horizon goes as high as that part needs, and the sun takes the rest.
 */
export function plan(e, { sheet = 'a4', look = 'day', say = 'both', country = 'US', qr = null, measure }) {
  const { w: W, h: H } = SHEETS[sheet], c = LOOKS[look], u = W / 100, m = 7 * u, phone = sheet === 'phone', t = [e.title?.trim(), e.titleEl?.trim()], lead = say === 'el' ? 1 : say === 'en' ? 0 : t[0] ? 0 : 1, both = say === 'both', main = t[lead] || t[1 - lead] || '', other = both && t[0] && t[1] && t[0] !== t[1] ? t[1 - lead] : '', out = [], inner = W - 2 * m;
  const code = qr && !phone ? 20 * u : 0, more = phone ? 1.32 : 1, phoneNo = e.book?.phone, joined = x => (phoneNo ? x.replace(phoneNo, phoneNo.replace(/ /g, '\u00a0')) : x), side = code ? inner - code - 5 * u : inner, langs = both ? [lead, 1 - lead] : [lead], pair = f => langs.map(i => f(e, i, country)).filter((x, k, l) => x && l.indexOf(x) === k);
  const under = (s, r = 1) => { // everything under the horizon, for letters of the size s, and the facts r times as large as that
    const l = [], z = n => n * u * s, add = (text, f, width, most, color, gap = 0) => { if (text) l.push({ ...set(text, f, width, most, measure), color, gap }); };
    add(main, big(main, z(phone ? 12.5 : 13)), inner, 3, c.ink); add(other, big(other, z(6.2)), inner, 2, c.soft, z(1.6)); const top = l.length;
    const f = n => z(n * more * r); add(e.place, small(f(3), true), side, 3, c.ink); for (const [k, x] of langs.map(i => offers(e, i).join('\n')).entries()) add(x, small(f(k ? 2.2 : 2.45)), side, 7, k ? c.soft : c.ink, k ? z(.7) : z(1.7));
    const pay = pair(cost), book = pair(booking); for (const [k, x] of pay.entries()) add(x, small(f(k ? 2.2 : 2.45), !k), side, 2, k ? c.soft : c.ink, k ? z(.3) : z(1.7)); for (const [k, x] of book.entries()) add(joined(x), small(f(2.2)), side, 3, c.soft, k ? z(.3) : z(1.4));
    const high = r => r.reduce((n, x) => n + x.gap + x.step * x.lines.length, 0); return { head: l.slice(0, top), facts: l.slice(top), a: high(l.slice(0, top)), b: Math.max(high(l.slice(top)), code ? code + z(5.6) : 0) };
  };
  let s = 1, p = under(s); const gap = 4 * u, room = () => p.a + p.b + gap * 2 + m; while (room() > H * .64 && s > .5) p = under(s -= .04);
  const top = H * (phone ? .5 : .54), most = Math.max(H - top, room()); for (let r = 1.05; s === 1 && r < 1.45; r += .05) { const kept = p; p = under(1, r); if (room() > most) { p = kept; break; } } // a poster with little on it says that larger
  const sea = Math.min(top, H - room()), host = e.host ? set(e.host, small(2.7 * u * (phone ? 1.2 : 1), true), inner, 2, measure) : null, roof = m + (host ? host.lines.length * host.step + 2.5 * u : 0), D = Math.min(54 * u, (sea - roof) / .8), cx = m + D / 2;
  if (host) host.lines.forEach((x, k) => out.push({ text: x, font: host.font, x: m, y: m + host.step * (k + .78), color: c.ink }));
  const d = dates(e, lead, country); out.push({ circle: [cx, sea - D * .3, D / 2], color: c.sun, ring: c.sun ? '' : c.ink, thick: .35 * u, floor: sea });
  // The number stands on the horizon and stays inside the sun, whose color it needs behind it. Two days, such as 21–23, are wider and so lower.
  let n = D * 1.02; const face = x => `400 ${x.toFixed(2)}px "Instrument Serif", Georgia, serif`; const sticksOut = () => { const w = measure(d.number, face(n)) / 2, top = n * .67 - D * .3; return w > D * .385 || Math.hypot(w, top) > D * .485; }; while (sticksOut()) n *= .97; out.push({ text: d.number, font: face(n), x: cx, y: sea - .6 * u, color: c.num, middle: true });
  let words; const x = m + D + 5 * u, width = W - m - x, put = (text, f, color, most = 2, space = 0) => { if (text) words.push({ ...set(text, f, width, most, measure), color, space }); };
  const months = /\d/.test(d.lines[0]), beside = v => { words = []; const u = W / 100 * v, tiny = 2.3 * u * (phone ? 1.2 : 1); put(d.lines[0], big(d.lines[0], (months ? 6.4 : 8.4) * u), c.ink, months ? 1 : 2); put(d.lines[1], big(d.lines[1], (months ? 6.4 : 5.8) * u), c.ink, 1, .2 * u); put(hours(e, lead).replace(/^\p{Ll}/u, x => x.toUpperCase()), small(3.5 * u, true), c.ink, 2, 1.2 * u); if (both) { const o = 1 - lead; put(days(e, o, { country, year: false }).replace(/(\d) (?=\p{L})/gu, '$1\u00a0'), small(tiny), c.soft, 3, 2 * u); put(hours(e, o), small(tiny), c.soft, 2, 0); } return words.reduce((q, r) => q + r.space + r.step * r.lines.length, 0); };
  let v = 1, tall = beside(v); while (tall > sea - 2.2 * u - roof && v > .4) tall = beside(v -= .05); let y = sea - 2.2 * u - tall; for (const r of words) { y += r.space; for (const q of r.lines) { out.push({ text: q, font: r.font, x, y: y + r.step * .8, color: r.color }); y += r.step; } }
  out.push({ line: [m, sea, W - m, sea], color: c.ink, thick: .35 * u });
  y = sea + gap; for (const r of p.head) { y += r.gap; for (const q of r.lines) { out.push({ text: q, font: r.font, x: m, y: y + r.step * .8, color: r.color }); y += r.step; } }
  const fact = p.facts.reduce((q, r) => q + r.gap + r.step * r.lines.length, 0) - (p.facts[0]?.gap || 0); y = H - m - fact; for (const [k, r] of p.facts.entries()) { y += k ? r.gap : 0; for (const q of r.lines) { out.push({ text: q, font: r.font, x: m, y: y + r.step * .8, color: r.color }); y += r.step; } }
  if (code) { const left = W - m - code, top = H - m - code; out.push({ box: [left, top, code, code], color: '#ffffff' }, { qr, at: [left, top, code], edge: c.bg === '#ffffff' ? 0 : 8, color: look === 'plain' ? '#000000' : '#0c2c4e' }); langs.map(i => ['Details and calendar', 'Πληροφορίες, ημερολόγιο'][i]).reverse().forEach((q, k) => { const f = set(q, small(1.75 * u), code, 1, measure); out.push({ text: f.lines[0], font: f.font, x: W - m, y: top - (1.4 + k * 2.4) * u, color: c.soft, right: true }); }); }
  return { w: W, h: H, bg: c.bg, items: out, scale: s, sea };
}

/** Draws a plan on the context of a canvas of its size. */
export function paint(x, p) {
  x.save(); x.fillStyle = p.bg; x.fillRect(0, 0, p.w, p.h); x.textBaseline = 'alphabetic';
  for (const i of p.items) {
    x.fillStyle = x.strokeStyle = i.color || '#000';
    if (i.circle) { x.save(); x.beginPath(); x.rect(0, 0, p.w, i.floor); x.clip(); x.beginPath(); x.arc(...i.circle, 0, Math.PI * 2); if (i.ring) { x.strokeStyle = i.ring; x.lineWidth = i.thick; x.stroke(); } else x.fill(); x.restore(); }
    else if (i.line) { x.lineWidth = i.thick; x.beginPath(); x.moveTo(i.line[0], i.line[1]); x.lineTo(i.line[2], i.line[3]); x.stroke(); }
    else if (i.box) x.fillRect(...i.box);
    else if (i.qr) { const [l, t, s] = i.at, n = i.qr.length, one = Math.floor(s / (n + i.edge)), off = i.edge ? Math.round((s - one * n) / 2) : s - one * n; i.qr.forEach((r, b) => r.forEach((on, a) => { if (on) x.fillRect(Math.round(l) + off + a * one, Math.round(t) + off + b * one, one, one); })); }
    else { x.font = i.font; x.textAlign = i.right ? 'right' : i.middle ? 'center' : 'left'; x.fillText(i.text, i.x, i.y); }
  }
  x.restore();
}
/** The code of an address as rows of booleans. `make` is qrcode() of assets/vendor/qrcode.mjs. A long address gets the level that needs fewer dots. */
export function squares(make, text) { for (const level of ['M', 'L']) { const q = make(0, level); q.addData(text); q.make(); const n = q.getModuleCount(); if (n > 73 && level === 'M') continue; return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => q.isDark(y, x))); } return null; }

/** A PDF of one page that holds one JPEG over its whole sheet. `jpeg` are its bytes, `size` the page in points. */
export function pdf(jpeg, w, h, size, title = '') {
  const enc = new TextEncoder(), out = [], at = []; let n = 0; const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; out.push(b); n += b.length; }, obj = (k, head, body) => { at[k] = n; add(`${k} 0 obj\n${head}\n`); if (body) { add('stream\n'); add(body); add('\nendstream\n'); } add('endobj\n'); };
  const [W, H] = size, draw = enc.encode(`q ${W} 0 0 ${H} 0 0 cm /I Do Q`), name = '<FEFF' + [...String(title)].flatMap(c => [...Array(c.length)].map((_, k) => c.charCodeAt(k).toString(16).padStart(4, '0'))).join('').toUpperCase() + '>';
  add('%PDF-1.4\n%'); add(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 10])); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>'); obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg); obj(5, `<< /Length ${draw.length} >>`, draw); obj(6, `<< /Title ${name} >>`);
  const x = n; add(`xref\n0 7\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6].map(k => String(at[k]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${x}\n%%EOF\n`);
  const all = new Uint8Array(n); let k = 0; for (const b of out) { all.set(b, k); k += b.length; } return all;
}
