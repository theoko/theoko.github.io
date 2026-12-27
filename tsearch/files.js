// The visitor's own files as pages for the search: text, Markdown, web pages, PDF, Word, PowerPoint, Excel, OpenDocument, EPUB, bookmarks and lists of pages in JSON. No DOM here.
// Every file is read in the page. What comes out is text only, so nothing inside a file can run.
import { readPdf } from './pdf.js';

export class FileError extends Error {}
export const LIMIT = 60e6, PIECE = 1400, MOST = 20000, BREAK = '\ue0ff';
const NAMES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', laquo: '«', raquo: '»', copy: '©', euro: '€', middot: '·', bull: '•', shy: '' };
/** Text with its entities, such as &amp;, as letters. */
export const letters = s => s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (m, x) => { if (x[0] !== '#') return NAMES[x.toLowerCase()] ?? m; const n = /^#x/i.test(x) ? parseInt(x.slice(2), 16) : +x.slice(1); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''; });
const flat = s => s.replace(/\s+/g, ' ').trim();
const base = path => path.split('/').pop(), stem = path => base(path).replace(/\.[a-z0-9]{1,8}$/i, '') || base(path), ending = path => (/\.([a-z0-9]{1,8})$/i.exec(path)?.[1] || '').toLowerCase();

/** The text of a web page as Markdown: headings as "# …", paragraphs with an empty line between them. */
export function fromHtml(html) {
  const title = flat(letters(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || '')); let s = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|template|svg|head|nav|footer)\b[\s\S]*?<\/\1\s*>/gi, ' ');
  s = s.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi, (m, n, t) => `\n\n${'#'.repeat(+n)} ${flat(t.replace(/<[^>]*>/g, ' '))}\n\n`).replace(/<\/?(p|div|section|article|main|header|aside|ul|ol|li|table|tr|blockquote|pre|figure|figcaption|dl|dt|dd|hr|br)\b[^>]*>/gi, '\n\n').replace(/<\/?(td|th)\b[^>]*>/gi, ' ').replace(/<\/?[a-z!?][^>]*>/gi, ''); return { title, text: letters(s) };
}
/** Markdown without its marks, and what it says about itself at the top. Links to other notes, [[like this]], come back as names. */
export function fromMarkdown(text) {
  const links = []; let title = '', s = text.replace(/\r\n?/g, '\n'); const m = /^---\n([\s\S]*?)\n---\s*(\n|$)/.exec(s); if (m) { s = s.slice(m[0].length); title = flat(/^title:\s*["']?(.*?)["']?\s*$/m.exec(m[1])?.[1] || ''); }
  s = s.replace(/!?\[\[([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (x, to, at, as) => { links.push(to.trim()); return as || to; }).replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\((?:[^()]|\([^)]*\))*\)/g, '$1').replace(/^\s*(```|~~~).*$/gm, '').replace(/^\s*[-*_]{3,}\s*$/gm, '').replace(/^[ \t]*\|?[ :|-]*--[ :|-]*$/gm, '').replace(/^[ \t]*\|(.*)\|[ \t]*$/gm, (x, row) => `\n${row.split('|').map(c => c.trim()).filter(Boolean).join(', ')}\n`).replace(/^\s{0,3}(>\s?)+/gm, '').replace(/^[ \t]*[-*+][ \t]+(\[[ xX]\][ \t]+)?/gm, '\n').replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '$2').replace(/(^|[\s(])[*_](?=\S)([^*_\n]*\S)[*_](?=[\s).,;:!?]|$)/gm, '$1$2').replace(/`([^`\n]+)`/g, '$1'); return { title, text: s, links: [...new Set(links)] };
}
/** Cuts a text at its headings and then into pieces that end with a sentence: [{ h: heading, t: text }]. */
export function pieces(text, most = PIECE) {
  const out = []; let head = '', para = []; const flush = () => { let cur = ''; const push = () => { if (cur) out.push({ h: head, t: cur }); cur = ''; }; for (const p of para) for (const part of p.length > most ? chop(p, most) : [p]) { if (cur && cur.length + part.length > most) push(); cur += (cur ? '\n' : '') + part; } push(); para = []; };
  for (const block of text.split(/\n\s*\n|\n(?=#{1,6}\s)|(?<=^#{1,6}\s[^\n]*)\n/m)) { const m = /^\s*#{1,6}\s+(.+?)\s*#*\s*$/.exec(block); if (m && !m[1].includes('\n')) { flush(); head = flat(m[1]); continue; } const t = flat(block); if (t) para.push(t); } flush(); return out;
}
function chop(s, most) { const out = []; let rest = s; while (rest.length > most) { let at = -1; for (const m of rest.slice(0, most).matchAll(/[.!?;·…]["”’)]?\s/g)) at = m.index + m[0].length; if (at < most * 0.4) at = rest.lastIndexOf(' ', most); if (at <= 0) at = most; out.push(rest.slice(0, at).trim()); rest = rest.slice(at).trim(); } if (rest) out.push(rest); return out; }

const inflate = async b => { const r = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return new Uint8Array(await new Response(r).arrayBuffer()); }, utf8 = new TextDecoder();
/** The files inside a zip, read when they are asked for. */
export function unzip(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let end = -1; for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { end = i; break; } if (end < 0) throw new FileError('This file is broken.'); const files = new Map(); let at = v.getUint32(end + 16, true);
  for (let n = v.getUint16(end + 10, true); n > 0 && at + 46 <= b.length && v.getUint32(at, true) === 0x02014b50; n--) { const how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), full = v.getUint32(at + 24, true), l = v.getUint16(at + 28, true), from = v.getUint32(at + 42, true); files.set(utf8.decode(b.subarray(at + 46, at + 46 + l)), { how, size, full, from }); at += 46 + l + v.getUint16(at + 30, true) + v.getUint16(at + 32, true); }
  return { names: [...files.keys()], async text(name) { const f = files.get(name); if (!f) return ''; if (f.full > LIMIT) throw new FileError('This file is too large.'); const s = f.from + 30 + v.getUint16(f.from + 26, true) + v.getUint16(f.from + 28, true), d = b.subarray(s, s + f.size); return utf8.decode(f.how === 8 ? await inflate(d) : d); } };
}
const inner = (xml, tag) => letters(xml.replace(new RegExp(`<${tag}:tab\\b[^>]*>`, 'g'), ' ').replace(/<[^>]+>/g, ''));
/** The rows of a Word table as lines, with a point between the cells, when each cell is a few words. A table that only arranges long texts is read text by text. */
const ROW = /<w:tr[ >](?:(?!<w:tr[ >])[\s\S])*?<\/w:tr>/g, CELL = /<w:tc[ >][\s\S]*?<\/w:tc>/g;
async function fromWord(b, rows) {
  const z = unzip(b), x = await z.text('word/document.xml'), core = await z.text('docProps/core.xml'); if (!x) throw new FileError('This is no Word document.');
  const said = p => flat([...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(tab|br)\b[^>]*>/g)].map(m => (m[2] ? (rows && m[2] === 'br' ? BREAK : ' ') : letters(m[1]))).join('')), body = rows ? x.replace(ROW, r => { const l = [...r.matchAll(CELL)].map(([c]) => [...c.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(([p]) => said(p)).filter(Boolean)); return l.length > 1 && l.every(c => c.length < 2 && (c[0] || '').length < 160 && !(c[0] || '').includes(BREAK)) ? `<w:p ><w:t>${l.flat().join(' · ').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</w:t></w:p>` : r; }) : x;
  const text = [...body.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(([p]) => { const t = said(p), h = /<w:pStyle w:val="(?:Heading|heading|Title|Überschrift|Titre|berschrift)(\d?)/.exec(p); return t && (h ? `${'#'.repeat(+h[1] || 1)} ${t}` : t); }).filter(Boolean).join('\n\n'); return { title: flat(letters(/<dc:title>([^<]*)</.exec(core)?.[1] || '')), text };
}
/** The cells of an OpenDocument table in their places. A cell or a row that stands there many times is written once with its count. */
function openGrid(x) {
  const out = [], at = (t, k) => letters(new RegExp(`\\b${k}="([^"]*)"`).exec(t)?.[1] || ''); let n = 0;
  for (const [, tag, sheet] of x.matchAll(/<table:table\b([^>]*)>([\s\S]*?)<\/table:table>/g)) {
    const rows = []; for (const [, a, row] of sheet.matchAll(/<table:table-row\b([^>]*[^/])?>([\s\S]*?)<\/table:table-row>/g)) {
      if (n > MOST) break; const cells = []; for (const [, c, body = ''] of row.matchAll(/<table:(?:covered-)?table-cell\b([^>]*?)(?:\/>|>([\s\S]*?)<\/table:(?:covered-)?table-cell>)/g)) {
        const kind = at(c, 'office:value-type'), v = kind === 'date' ? at(c, 'office:date-value').slice(0, 10) : kind === 'percentage' ? `${+(at(c, 'office:value') * 100).toFixed(8)}%` : kind === 'currency' ? shown(+at(c, 'office:value'), { sign: { EUR: '€', USD: '$', GBP: '£' }[at(c, 'office:currency')], digits: 2 }) : kind === 'float' ? +at(c, 'office:value') : flat([...body.matchAll(/<text:p\b[^>]*>([\s\S]*?)<\/text:p>/g)].map(m => inner(m[1], 'text')).join(' '));
        for (let i = Math.min(200 - cells.length, +at(c, 'table:number-columns-repeated') || 1); i > 0; i--) cells.push(v);
      } while (cells.length && cells.at(-1) === '') cells.pop(); const times = cells.length ? Math.min(1000, +at(a || '', 'table:number-rows-repeated') || 1) : 1; for (let i = 0; i < times; i++) { rows.push(cells); n++; }
    } out.push({ name: at(tag, 'table:name'), rows });
  } return out;
}
/** OpenDocument: a text as it is, a table row by row under the name of its sheet, a presentation slide by slide. */
async function fromOpen(b, kind, rows) {
  const z = unzip(b), x = await z.text('content.xml'); if (!x) throw new FileError('This is no OpenDocument file.'); const lines = s => [...s.matchAll(/<text:(h|p)\b[^>]*?(?:\/>|>([\s\S]*?)<\/text:\1>)/g)].map(m => [m[1], flat(inner(m[2] || '', 'text'))]).filter(l => l[1]);
  if (kind === 'grid') return openGrid(x);
  if (kind === 'ods') { const out = []; let n = 0; for (const [, tag, sheet] of x.matchAll(/<table:table\b([^>]*)>([\s\S]*?)<\/table:table>/g)) { out.push(`# ${letters(/\btable:name="([^"]*)"/.exec(tag)?.[1] || '')}`); for (const [row] of sheet.matchAll(/<table:table-row\b[^>]*[^/]>[\s\S]*?<\/table:table-row>/g)) { if (++n > MOST) break; const l = lines(row).map(c => c[1]); if (l.length) out.push(l.join(', ')); } } return { text: out.join('\n\n') }; }
  if (kind === 'odp') return { slides: [...x.matchAll(/<draw:page\b[^>]*>([\s\S]*?)<\/draw:page>/g)].map(([, s]) => { const own = s.replace(/<presentation:notes\b[\s\S]*?<\/presentation:notes>/g, ''), head = /<draw:frame\b[^>]*\bpresentation:class="title"[^>]*>([\s\S]*?)<\/draw:frame>/.exec(own); return { head: head ? lines(head[1]).map(l => l[1]).join(' ') : '', lines: lines(head ? own.replace(head[0], '') : own).map(l => l[1]) }; }) };
  const body = rows ? x.replace(/<text:line-break\s*\/>/g, BREAK).replace(/<table:table-row\b(?:[^>]*[^/>])?>(?:(?!<table:table-row\b)[\s\S])*?<\/table:table-row>/g, r => { const l = [...r.matchAll(/<table:table-cell\b(?:[^>]*[^/>])?>([\s\S]*?)<\/table:table-cell>/g)].map(c => lines(c[1]).map(y => y[1])); return l.length > 1 && l.every(c => c.length < 2 && (c[0] || '').length < 160 && !(c[0] || '').includes(BREAK)) ? `<text:p >${l.flat().join(' · ').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text:p>` : r; }) : x;
  return { text: lines(body).map(([h, t]) => (h === 'h' ? `# ${t}` : t)).join('\n\n') };
}
/** What the relations of an Office file point to: id => path inside the zip. */
async function wires(z, path) { const dir = path.replace(/[^/]*$/, ''), x = await z.text(`${dir}_rels/${base(path)}.rels`), at = (t, k) => letters(new RegExp(`\\b${k}="([^"]*)"`).exec(t)?.[1] || ''); return new Map([...x.matchAll(/<Relationship\b[^>]*>/g)].map(([t]) => { const to = at(t, 'Target'); let p = to.startsWith('/') ? to.slice(1) : dir + to; while (/[^/]+\/\.\.\//.test(p)) p = p.replace(/[^/]+\/\.\.\//, ''); return [at(t, 'Id'), p]; })); }
/** A presentation: one entry for each slide, in the order they are shown, with its title as heading. */
async function fromSlides(b) {
  const z = unzip(b), main = await z.text('ppt/presentation.xml'); if (!main) throw new FileError('This is no PowerPoint presentation.'); const to = await wires(z, 'ppt/presentation.xml'), out = [];
  for (const [, id] of main.matchAll(/<p:sldId\b[^>]*?\br:id="([^"]+)"/g)) {
    const x = await z.text(to.get(id) || ''), lines = []; let head = '';
    for (const [shape] of x.matchAll(/<p:sp[ >][\s\S]*?<\/p:sp>|<a:tbl[ >][\s\S]*?<\/a:tbl>/g)) { const title = /<p:ph\b[^>]*\btype="(?:title|ctrTitle)"/.test(shape), l = [...shape.matchAll(/<a:p[ >][\s\S]*?<\/a:p>/g)].map(([p]) => flat([...p.matchAll(/<a:t(?: [^>]*)?>([^<]*)<\/a:t>|<a:br\b[^>]*>/g)].map(m => (m[1] == null ? ' ' : letters(m[1]))).join(''))).filter(Boolean); if (title && !head) head = l.join(' '); else lines.push(...l); }
    out.push({ head, lines });
  } return out;
}
/** Which styles of a workbook show a number as a day: Excel keeps a day as the count of days since 1900, and only the style tells. `want` asks for something else: 'share' for those that show it as a percentage, 'as' for the money sign and the digits after the point that a style writes. */
function dayStyles(x, want = '') {
  const own = new Map([...x.matchAll(/<numFmt\b[^>]*>/g)].map(([t]) => [/\bnumFmtId="(\d+)"/.exec(t)?.[1], letters(/\bformatCode="([^"]*)"/.exec(t)?.[1] || '').replace(want === 'as' ? /\\/g : /"[^"]*"|\[[^\]]*\]|\\./g, '')]));
  return [...(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(x)?.[1] || '').matchAll(/<xf\b[^>]*>/g)].map(([t]) => { const id = /\bnumFmtId="(\d+)"/.exec(t)?.[1]; if (want === 'share') return own.has(id) ? own.get(id).includes('%') : id === '9' || id === '10'; if (want) { const f = (own.get(id) || '').split(';')[0]; return own.has(id) ? { sign: /[€$£]/.exec(f.replace(/\[\$([^\]-]*)[^\]]*\]/g, '$1'))?.[0] || '', digits: (/[0#]\.(0+)/.exec(f)?.[1] || '').length } : { sign: '', digits: id === '2' || id === '4' ? 2 : 0 }; } return own.has(id) ? /[dy]/i.test(own.get(id)) : (+id >= 14 && +id <= 17) || id === '22'; });
}
/** A workbook: { name, rows } for each sheet, a row as its cells in their places. Days are written 2026-03-14. */
async function book(b) {
  const z = unzip(b), main = await z.text('xl/workbook.xml'); if (!main) throw new FileError('This is no Excel workbook.'); const to = await wires(z, 'xl/workbook.xml'), styles = await z.text('xl/styles.xml'), days = dayStyles(styles), shares = dayStyles(styles, 'share'), as = dayStyles(styles, 'as'), zero = Date.UTC(1899, 11, 30) + (/\bdate1904="(?:1|true)"/.test(main) ? 1462 * 864e5 : 0), day = v => (v >= 1 && v < 2958466 ? new Date(zero + Math.floor(v) * 864e5).toISOString().slice(0, 10) : v), said = x => letters([...x.matchAll(/<t(?: [^>]*)?>([^<]*)<\/t>/g)].map(m => m[1]).join('')), shared = [...(await z.text('xl/sharedStrings.xml')).matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map(m => said((m[1] || '').replace(/<rPh\b[\s\S]*?<\/rPh>/g, ''))), out = []; let n = 0;
  for (const [tag] of main.matchAll(/<sheet\b[^>]*>/g)) {
    const name = letters(/\bname="([^"]*)"/.exec(tag)?.[1] || ''), x = await z.text(to.get(/\br:id="([^"]+)"/.exec(tag)?.[1]) || ''), rows = []; out.push({ name, rows });
    for (const [, row] of x.matchAll(/<row\b[^>]*[^/]>([\s\S]*?)<\/row>/g)) { if (++n > MOST) break; const cells = []; for (const [, a, c = ''] of row.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) { const v = /<v>([^<]*)<\/v>/.exec(c)?.[1], style = /\bs="(\d+)"/.exec(a)?.[1], bare = !/\bt="(?!n")/.test(a), to = /\br="([A-Z]+)/.exec(a)?.[1], col = to ? [...to].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : cells.length; if (col > 999) continue; while (cells.length < col) cells.push(''); const t = flat(/\bt="s"/.test(a) ? shared[+v] || '' : /\bt="inlineStr"/.test(a) ? said(c) : bare && days[style] ? day(v) : letters(v || '')); cells.push(bare && t && !days[style] && Number.isFinite(+t) ? { n: +t, t, share: Boolean(shares[style]), as: as[style] } : t); } if (cells.length) rows.push(cells); }
  } return out;
}
/** A workbook as text: the name of each sheet as a heading and each row as a line. */
const fromSheets = async b => (await book(b)).flatMap(s => [`# ${s.name}`, ...s.rows.map(r => r.map(c => c.t ?? c).filter(Boolean).join(', ')).filter(Boolean)]).join('\n\n');
/** The sheets of a workbook with their cells in place, for those who count with them: [{ name, rows }], a number as a number, a share as "12%" and an amount of money as "€85.40". */
const shown = (n, { sign = '', digits = 0 } = {}) => { if (!sign && !digits) return n; const own = (String(n).split('.')[1] || '').length, s = Math.abs(n).toFixed(own <= 2 ? Math.max(own, digits > 1 || sign ? 2 : digits) : Math.min(10, Math.max(own, 4))); return `${n < 0 ? '-' : ''}${sign}${s}`; };
export async function gridOf(kind, bytes) {
  if (kind === 'ods') return fromOpen(bytes, 'grid'); return (await book(bytes)).map(s => ({ name: s.name, rows: s.rows.map(r => r.map(c => (typeof c === 'string' ? c : c.share ? `${+(c.n * 100).toFixed(8)}%` : shown(c.n, c.as)))) }));
}
async function fromEpub(b) {
  const z = unzip(b), root = /full-path="([^"]+)"/.exec(await z.text('META-INF/container.xml'))?.[1]; if (!root) throw new FileError('This is no EPUB book.'); const opf = await z.text(root), dir = root.includes('/') ? root.replace(/[^/]*$/, '') : '', at = (t, k) => letters(new RegExp(`\\b${k}="([^"]*)"`).exec(t)?.[1] || ''), items = new Map([...opf.matchAll(/<(?:\w+:)?item\b[^>]*>/g)].map(([t]) => [at(t, 'id'), at(t, 'href')])), out = [];
  for (const [t] of opf.matchAll(/<(?:\w+:)?itemref\b[^>]*>/g)) { const href = items.get(at(t, 'idref')); if (!href) continue; let path = dir + href; try { path = decodeURIComponent(path); } catch { /* as written */ } while (/[^/]+\/\.\.\//.test(path)) path = path.replace(/[^/]+\/\.\.\//, ''); out.push(fromHtml(await z.text(path)).text); } return { title: flat(letters(/<dc:title[^>]*>([^<]*)</.exec(opf)?.[1] || '')), text: out.join('\n\n') };
}

const web = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
/** The bookmarks that every browser exports, each with its folder. */
export function bookmarks(html) { const out = [], path = []; for (const m of html.matchAll(/<H3\b[^>]*>([\s\S]*?)<\/H3>|<\/DL>|<A\b([^>]*)>([\s\S]*?)<\/A>/gi)) { if (m[1] != null) path.push(flat(letters(m[1]))); else if (m[3] != null) { const u = web(letters(/HREF="([^"]*)"/i.exec(m[2])?.[1] || '')), t = flat(letters(m[3].replace(/<[^>]*>/g, ''))); if (u) out.push({ t: t || u, b: [path.join(' › '), u.replace(/^https?:\/\/(www\.)?/, '').replace(/[/?#&=_\-.]+/g, ' ')].filter(Boolean).join('. '), u, k: 'bookmark' }); } else path.pop(); } return out; }
const pick = (o, keys) => { for (const k of keys) if (typeof o[k] === 'string' && o[k].trim()) return o[k]; return ''; };
/** A list of pages in JSON, such as the corpus of the first teddy ({ t, u, c, b }) or any list whose entries have a title and a text. Null for other JSON. */
export function listOf(j) {
  const l = Array.isArray(j) ? j : j && typeof j === 'object' ? Object.values(j).find(v => Array.isArray(v) && v.length && typeof v[0] === 'object') : null; if (!l?.length) return null;
  const out = []; for (const o of l) { if (!o || typeof o !== 'object') continue; const t = flat(pick(o, ['t', 'title', 'name', 'headline', 'subject'])), b = pick(o, ['b', 'text', 'body', 'content', 'markdown', 'summary', 'description', 'abstract', 'snippet']); if (!t && !b) continue; const c = pick(o, ['c', 'category', 'type', 'k']); out.push({ t: t || flat(b).slice(0, 80), b: /<\/?(p|div|br|a|b|i|span|h\d)\b/i.test(b) ? fromHtml(b).text : b, u: web(pick(o, ['u', 'url', 'link', 'href'])), ...(c && c.length < 40 ? { k: flat(c) } : {}) }); } return out.length > l.length * 0.5 ? out : null;
}

const TEXT = /^(txt|text|md|markdown|mdx|rst|org|tex|log|csv|tsv|json|jsonl|ndjson|html?|xhtml|xml|ya?ml|toml|ini|cfg|conf|css|scss|jsx?|mjs|cjs|tsx?|py|ipynb|rb|php|java|kt|swift|go|rs|c|h|cpp|hpp|cs|sh|bash|zsh|sql|r|jl|lua|pl|srt|vtt|ics|eml|vcf|bib)$/;
export const ACCEPT = '.pdf,.docx,.pptx,.xlsx,.odt,.odp,.ods,.epub,.md,.markdown,.txt,.html,.htm,.json,.jsonl,.csv,.tsv,.tex,.org,.rst,.log,.xml,.yml,.yaml,.toml,.ipynb,.srt,.vtt,.eml,.py,.js,.ts,.java,.php,.css,.sql,.sh,text/*,application/pdf,application/epub+zip';
export const known = path => TEXT.test(ending(path)) || /^(pdf|docx|pptx|xlsx|od[tps]|epub)$/.test(ending(path));
const whole = (path, title, text, links = []) => ({ title: title || stem(path), docs: pieces(text).map(p => ({ t: p.h, b: p.t })), links });
/**
 * One file: { title, kind, docs: [{ t: heading, b: text, p: page, u: address, k: kind }], links: names of other notes, list }.
 * With `rows` the rows of a table in a PDF or a Word file are lines with a point between the cells, and BREAK marks where a paragraph of a Word file goes on in a new line.
 * With `list` every entry is a page of its own. Fails with a FileError or a PdfError whose words can be shown.
 */
export async function readFile(path, bytes, { rows = false } = {}) {
  const kind = ending(path); if (bytes.length > LIMIT) throw new FileError(`It is larger than ${LIMIT / 1e6} MB.`); if (!bytes.length) throw new FileError('It is empty.'); let r;
  if (kind === 'pdf' || latinHead(bytes) === '%PDF-') { const p = await readPdf(bytes, { cells: rows && 'rows' }), title = p.title.length > 3 && !/^(untitled|\(anonymous\)|microsoft (word|powerpoint|excel)|document\d*$|about:|https?:|file:)|\.(docx?|pdf|indd|tex|dvi|pptx?|xlsx?|html?)$/i.test(p.title) ? p.title : stem(path); let head = ''; const docs = []; p.pages.forEach((l, i) => { for (const x of pieces([head && `# ${head}`, ...l.map(q => (q.head ? `# ${q.text}` : q.text).replace(/\t/g, ' · '))].filter(Boolean).join('\n\n'))) docs.push({ t: x.h, b: x.t, p: i + 1 }); head = l.findLast(q => q.head)?.text || head; }); r = { title, docs, links: [] }; }
  else if (kind === 'docx') { const w = await fromWord(bytes, rows); r = whole(path, w.title, w.text); } else if (kind === 'pptx' || kind === 'odp') { const l = kind === 'pptx' ? await fromSlides(bytes) : (await fromOpen(bytes, kind)).slides; r = { title: stem(path), docs: l.flatMap((s, i) => pieces([s.head && `# ${s.head}`, ...(s.lines.length ? s.lines : [s.head])].filter(Boolean).join('\n\n')).map(x => ({ t: x.h, b: x.t, p: i + 1 }))), links: [] }; } else if (kind === 'xlsx') r = whole(path, '', await fromSheets(bytes)); else if (kind === 'odt' || kind === 'ods') r = whole(path, '', (await fromOpen(bytes, kind, rows)).text); else if (kind === 'epub') { const w = await fromEpub(bytes); r = whole(path, w.title, w.text); }
  else {
    if (bytes.subarray(0, 4000).includes(0) && !(bytes[0] === 0xff && bytes[1] === 0xfe) && !(bytes[0] === 0xfe && bytes[1] === 0xff)) throw new FileError('It is not a kind of file that can be read here.'); const s = (bytes[0] === 0xff ? new TextDecoder('utf-16le') : bytes[0] === 0xfe ? new TextDecoder('utf-16be') : utf8).decode(bytes), json = () => { try { return JSON.parse(s); } catch { return null; } };
    if (/^html?$|^xhtml$/.test(kind)) { if (/NETSCAPE-Bookmark-file/i.test(s.slice(0, 400))) r = { title: stem(path), docs: bookmarks(s), links: [], list: true }; else { const w = fromHtml(s); r = whole(path, w.title, w.text); } }
    else if (/^(md|markdown|mdx)$/.test(kind)) { const w = fromMarkdown(s); r = whole(path, w.title, w.text, w.links); }
    else if (kind === 'ipynb') { const j = json(); r = whole(path, '', (j?.cells || []).map(c => { const t = [].concat(c.source || []).join(''); return c.cell_type === 'markdown' ? fromMarkdown(t).text : t.replace(/^#/gm, ' #'); }).join('\n\n')); }
    else if (/^(jsonl|ndjson)$/.test(kind)) { const l = listOf(s.split('\n').filter(x => x.trim()).map(x => { try { return JSON.parse(x); } catch { return null; } })); r = l ? { title: stem(path), docs: l, links: [], list: true } : whole(path, '', s); }
    else if (kind === 'json') { const l = listOf(json()); r = l ? { title: stem(path), docs: l, links: [], list: true } : whole(path, '', s); }
    else r = whole(path, '', s.replace(/^#/gm, ' #'));
  }
  // An entry of a list can be a long page itself, so it is cut like a file.
  if (r.list) r.docs = r.docs.flatMap(d => { const l = d.b.length > PIECE ? pieces(d.b) : [{ h: '', t: flat(d.b) }]; return l.map((x, i) => ({ ...d, b: x.t, ...(i ? { more: i + 1 } : {}) })); }).slice(0, MOST); else r.docs = r.docs.slice(0, MOST);
  if (!r.docs.some(d => d.b.length > 1)) throw new FileError('No text was found in it.'); return { ...r, title: flat(r.title).slice(0, 200) || stem(path), kind: kind || 'text' };
}
const latinHead = b => String.fromCharCode(...b.subarray(0, 5));
/** Which of the own files a note names: by its path, its name or its title, as note programs do. */
export function linked(files) { const by = new Map(); for (const f of files) for (const k of [f.title, stem(f.path), f.path.replace(/\.[a-z0-9]+$/i, '')]) { const x = k.toLowerCase(); if (!by.has(x)) by.set(x, f.id); } return name => by.get(name.toLowerCase()) ?? by.get(stem(name).toLowerCase()) ?? null; }
