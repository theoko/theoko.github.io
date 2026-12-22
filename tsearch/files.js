// The visitor's own files as pages for the search: text, Markdown, web pages, PDF, Word, OpenDocument, EPUB, bookmarks and lists of pages in JSON. No DOM here.
// Every file is read in the page. What comes out is text only, so nothing inside a file can run.
import { readPdf } from './pdf.js';

export class FileError extends Error {}
export const LIMIT = 60e6, PIECE = 1400, MOST = 20000;
const NAMES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', laquo: '«', raquo: '»', copy: '©', euro: '€', middot: '·', bull: '•', shy: '' };
const letters = s => s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (m, x) => { if (x[0] !== '#') return NAMES[x.toLowerCase()] ?? m; const n = /^#x/i.test(x) ? parseInt(x.slice(2), 16) : +x.slice(1); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''; }), flat = s => s.replace(/\s+/g, ' ').trim();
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
async function fromWord(b) {
  const z = unzip(b), x = await z.text('word/document.xml'), core = await z.text('docProps/core.xml'); if (!x) throw new FileError('This is no Word document.');
  const text = [...x.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(([p]) => { const t = flat([...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(tab|br)\b[^>]*>/g)].map(m => (m[2] ? ' ' : letters(m[1]))).join('')), h = /<w:pStyle w:val="(?:Heading|heading|Title|Überschrift|Titre|berschrift)(\d?)/.exec(p); return t && (h ? `${'#'.repeat(+h[1] || 1)} ${t}` : t); }).filter(Boolean).join('\n\n'); return { title: flat(letters(/<dc:title>([^<]*)</.exec(core)?.[1] || '')), text };
}
async function fromOpen(b) { const z = unzip(b), x = await z.text('content.xml'); if (!x) throw new FileError('This is no OpenDocument text.'); return { title: '', text: [...x.matchAll(/<text:(h|p)\b[^>]*>([\s\S]*?)<\/text:\1>/g)].map(m => { const t = flat(inner(m[2], 'text')); return t && (m[1] === 'h' ? `# ${t}` : t); }).filter(Boolean).join('\n\n') }; }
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
export const ACCEPT = '.pdf,.docx,.odt,.epub,.md,.markdown,.txt,.html,.htm,.json,.jsonl,.csv,.tsv,.tex,.org,.rst,.log,.xml,.yml,.yaml,.toml,.ipynb,.srt,.vtt,.eml,.py,.js,.ts,.java,.php,.css,.sql,.sh,text/*,application/pdf,application/epub+zip';
export const known = path => TEXT.test(ending(path)) || /^(pdf|docx|odt|epub)$/.test(ending(path));
const whole = (path, title, text, links = []) => ({ title: title || stem(path), docs: pieces(text).map(p => ({ t: p.h, b: p.t })), links });
/**
 * One file: { title, kind, docs: [{ t: heading, b: text, p: page, u: address, k: kind }], links: names of other notes, list }.
 * With `list` every entry is a page of its own. Fails with a FileError or a PdfError whose words can be shown.
 */
export async function readFile(path, bytes) {
  const kind = ending(path); if (bytes.length > LIMIT) throw new FileError(`It is larger than ${LIMIT / 1e6} MB.`); if (!bytes.length) throw new FileError('It is empty.'); let r;
  if (kind === 'pdf' || latinHead(bytes) === '%PDF-') { const p = await readPdf(bytes), title = p.title.length > 3 && !/^(untitled|\(anonymous\)|microsoft (word|powerpoint|excel)|document\d*$|about:|https?:|file:)|\.(docx?|pdf|indd|tex|dvi|pptx?|xlsx?|html?)$/i.test(p.title) ? p.title : stem(path); let head = ''; const docs = []; p.pages.forEach((l, i) => { for (const x of pieces([head && `# ${head}`, ...l.map(q => (q.head ? `# ${q.text}` : q.text))].filter(Boolean).join('\n\n'))) docs.push({ t: x.h, b: x.t, p: i + 1 }); head = l.findLast(q => q.head)?.text || head; }); r = { title, docs, links: [] }; }
  else if (kind === 'docx') { const w = await fromWord(bytes); r = whole(path, w.title, w.text); } else if (kind === 'odt') { const w = await fromOpen(bytes); r = whole(path, w.title, w.text); } else if (kind === 'epub') { const w = await fromEpub(bytes); r = whole(path, w.title, w.text); }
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
