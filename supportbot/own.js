// Documents of the visitor as a documentation that supportbot can ask: Markdown, reStructuredText, AsciiDoc, Jupyter and web pages with their code, PDF, Word, PowerPoint, Excel, CSV, OpenDocument and EPUB. Tables come as rows that can be counted as well. No DOM and no network.
import { parseCsv } from '../assets/lib/csv.js';
import { BREAK, FileError, LIMIT, gridOf, letters, readFile } from '../tsearch/files.js';
import { chapters, sections } from './docs.js';
import { MARKUP, asMarkdown } from './markup.js';
import { fromCsv, fromGrid, separator, textOf } from './table-read.js';

/** Some PDFs write fi, fl and ff as one sign. Nobody types it, so it becomes letters again. */
const clean = s => s.normalize('NFC').replace(/[\ufb00-\ufb06]/g, c => c.normalize('NFKC'));
const ending = path => (/\.([a-z0-9]{1,8})$/i.exec(path)?.[1] || '').toLowerCase(), base = path => path.split('/').pop(), flat = s => s.replace(/\s+/g, ' ').trim();
export const READS = /\.(?:md|mdx|markdown|txt|rst|adoc|asciidoc|ipynb|html?|xhtml|pdf|docx|pptx|xlsx|csv|tsv|od[tps]|epub)$/i;
/** Files that hold tables, and how many rows of a CSV file are looked through as text. */
export const TABLES = /\.(?:xlsx|ods|csv|tsv)$/i; const LINES = 4000;
/** The longest section, in characters, and how many files and bytes are read at once. */
const LONG = 2400, FILES = 400, BYTES = 150e6;
const AWAY = /(?:^|\/)(?:\.[^/]+|node_modules|vendor|third[_-]party|__MACOSX)(?:\/|$)|(?:^|\/)(?:~\$|(?:requirements[^/]*|robots|cmakelists)\.txt$)/i;
/** Which files of a folder are documents: { files, left }. `list` has { path, size }. Hidden and installed ones are passed over. */
export function documents(list) {
  const l = list.filter(f => READS.test(f.path) && !AWAY.test(f.path)).sort((a, b) => a.path.split('/').length - b.path.split('/').length || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)), files = []; let bytes = 0;
  for (const f of l) if (files.length < FILES && bytes + f.size <= BYTES) { files.push(f); bytes += f.size; } return { files, left: l.length - files.length };
}

/** A web page as Markdown, so that its examples of code, its lists and the names of its headings stay. The menus around the text are left out. */
export function markdownOf(html) {
  const kept = [], keep = md => `\n\n\u0000${kept.push(md) - 1}\u0000\n\n`, attr = (tag, k) => letters(new RegExp(`\\b${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag)?.slice(1).find(x => x != null) || ''), bare = s => s.replace(/<[^>]*>/g, ''), known = s => s.replace(/&(?!(?:lt|gt|amp|quot);)#?\w+;/g, m => letters(m).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c])), line = s => { const code = []; return flat(known(s.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (m, c) => { const t = flat(letters(bare(c))); return t && !t.includes('`') ? `\u0002${code.push(t) - 1}\u0002` : c; }).replace(/<\/?[a-z][^>]*>/gi, ' '))).replace(/ ([.,;:!?)])/g, '$1').replace(/\u0002(\d+)\u0002/g, (m, i) => '`' + code[i] + '`'); };
  const title = flat(letters(bare(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || ''))); let s = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|template|svg|head|nav|footer|button|form)\b[\s\S]*?<\/\1\s*>/gi, ' '); const main = /<(main|article)\b[^>]*>([\s\S]*)<\/\1\s*>/i.exec(s); if (main && bare(main[2]).trim().length > 200) s = main[2];
  s = s.replace(/<pre\b([^>]*)>([\s\S]*?)<\/pre\s*>/gi, (m, tag, c) => { const lang = /\b(?:language|lang|highlight)-([\w+#]+)/i.exec(tag + (/<code\b[^>]*>/i.exec(c)?.[0] || ''))?.[1] || '', t = letters(bare(c.replace(/<br\b[^>]*>/gi, '\n'))).replace(/^\n+|\s+$/g, ''); return t ? keep('````' + lang + '\n' + t + '\n````') : ''; })
    .replace(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1\s*>/gi, (m, n, tag, t) => { const words = line(t.replace(/<a\b[^>]*>\s*(?:#|¶|§|🔗)\s*<\/a>/gi, '')).replace(/\s*[¶#]$/, ''), id = attr(tag, 'id') || attr(/<a\b[^>]*\b(?:id|name)=[^>]*>/i.exec(t)?.[0] || '', 'id'); return words ? keep(`${'#'.repeat(+n)} ${words}${id && !/[\s{}]/.test(id) ? ` {#${id}}` : ''}`) : ''; })
    .replace(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi, (m, r) => { const l = [...r.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]\s*>/gi)].map(c => line(c[1]).replace(/\|/g, '/')).filter(Boolean); return l.length ? keep(`| ${l.join(' | ')} |`) : ''; })
    .replace(/<li\b[^>]*>/gi, '\n\n\u0001').replace(/<\/?(?:p|div|section|article|main|header|aside|ul|ol|li|table|tbody|thead|blockquote|figure|figcaption|dl|dt|dd|hr|details|summary|td|th)\b[^>]*>|<br\b[^>]*>\s*<br\b[^>]*>/gi, '\n\n');
  const text = s.split(/\n\s*\n/).map(p => { const at = /^\s*\u0000(\d+)\u0000\s*$/.exec(p); if (at) return kept[+at[1]]; const li = p.includes('\u0001'), t = line(p.replace(/\u0001/g, '')); return t && (li ? `- ${t}` : t.replace(/^(#|[-*+] |\d+[.)] |>)/, '\u200b$1')); }).filter(Boolean).join('\n\n'); return { title, text };
}

/** "Price: 500 €" with "Start: Monday" on the next line are two things, though no empty line parts them. Two such lines together, two that end in an amount, or one below a short line get one. A program and the lines of a table stay as they are. */
const LABEL = /^ {0,3}(?:\*\*|__)?\p{Lu}[^:.!?|]{1,45}:(?:\*\*|__)?\s+\S/u, SUM = /^ {0,3}[^\s#>|*+-].{1,60}\s(?:[€$£]\s?\d[\d.,]*|\d[\d.,]*\s?(?:[€$£]|euros?|ευρώ))\s*$/iu;
export function apart(text) {
  const l = text.split(/\r?\n/), out = []; let code = false, was = false; const row = l.map(x => { if (/^\s*(?:`{3,}|~{3,})/.test(x)) code = !code; return !code && (LABEL.test(x) || SUM.test(x)); }), run = row.map((x, i) => x && (row[i - 1] || row[i + 1] || (LABEL.test(l[i]) && l[i - 1]?.trim().length < 45 && !/[,;:-]\s*$/.test(l[i - 1]))));
  l.forEach((x, i) => { if (out.length && out.at(-1).trim() && x.trim() && (run[i] || (was && !/^\s*[\p{Ll}(]/u.test(x)))) out.push(''); out.push(x); was = !!run[i]; }); return out.join('\n');
}
/** The signs that begin a point of a list. In a PDF the points of a list often stand in one paragraph. */
const BULLET = /^(?:[•●○▪▫■◦‣⁃∙·✓✔➢➔*–-]|\uf0b7|\uf0a7)\s+/, POINTS = /\s+(?=[•●▪■◦‣⁃✓✔➢\uf0b7\uf0a7]\s+)/;
/** What readFile gave for a document as sections: one for each heading, and one for each page where there are none. A long part is cut at a page. */
export function parts(path, r) {
  const out = []; let cur = null; const named = new Set(['pptx', 'odp']).has(r.kind) ? 'Slide' : 'Page';
  for (const d of r.docs) {
    const head = flat(d.t || ''), size = d.b.length; if (!cur || r.list || cur.head !== head || (cur.size + size > LONG && (d.p !== cur.page || cur.size > 2 * LONG)) || (!head && d.p !== cur.page)) out.push(cur = { path, title: r.title, head, page: d.p || 0, named, id: '', size: 0, blocks: [] });
    cur.size += size; for (const p of d.b.split('\n').flatMap(x => x.split(POINTS))) { const t = p.trim(), li = BULLET.test(t) || t.includes(' · '); if (/[\p{L}\p{N}]/u.test(t)) cur.blocks.push({ kind: li ? 'li' : 'p', text: li ? t.replace(BULLET, '') : t }); }
  }
  const many = out.length > 8, seen = new Map(); return out.filter(s => s.blocks.length).map(({ head, size, ...s }, i) => { const n = (seen.get(head) || 0) + 1; seen.set(head, n); return { ...s, heading: head ? (n > 1 && !s.page && !r.list ? `${head} (${n})` : head) : s.page ? `${named} ${s.page}` : out.length > 1 ? `Part ${i + 1}` : r.title, ...(many ? { group: `${path}#${i}` } : {}) }; });
}
/** One file as sections. Fails with an error whose words can be shown. */
export async function read(path, bytes) {
  const kind = ending(path), raw = () => new TextDecoder().decode(bytes).normalize('NFC'), text = () => apart(raw()); if (bytes.length > LIMIT) throw new FileError(`It is larger than ${LIMIT / 1e6} MB.`); let l = null;
  if (/^(?:md|mdx|markdown)$/.test(kind) || (kind === 'txt' && /^#{1,3} +\S/m.test(text()))) l = sections([[path, text()]]); else if (MARKUP.test(path) || (kind === 'txt' && /^\.\. [\w:-]+::/m.test(text()))) l = sections([[path, asMarkdown(path.replace(/\.txt$/i, '.rst'), text())]]);
  else if (/^x?html?$/.test(kind)) { const m = markdownOf(raw()); l = sections([[path, m.text]]); if (l.length && m.title && !/^# /m.test(m.text)) l = l.map(s => ({ ...s, title: m.title, heading: s.id ? s.heading : m.title })); }
  if (/^[ct]sv$/.test(kind)) { const t = textOf(bytes), rows = parseCsv(t, separator(t)).slice(0, LINES).map(r => r.map(flat).filter(Boolean).join(', ')).filter(Boolean); if (!rows.length) throw new FileError('No text was found in it.'); const r = await readFile(base(path).replace(/\.\w+$/, '.txt'), new TextEncoder().encode(rows.join('\n\n'))); return parts(path, { ...r, kind }); }
  if (l) { if (!l.length) throw new FileError('No text was found in it.'); return chapters(l); }
  const r = await readFile(base(path), kind === 'txt' ? new TextEncoder().encode(apart(textOf(bytes))) : bytes, { rows: true }), broken = s => (s.includes(BREAK) ? s.split('\n').map(p => apart(p.split(BREAK).map(x => x.trim()).join('\n')).split(/\n\n+/).map(flat).join('\n')).join('\n') : s); return parts(path, { ...r, docs: r.docs.map(d => ({ ...d, t: clean(d.t || '').replaceAll(BREAK, ' '), b: clean(broken(d.b)) })) });
}
/** The tables of a file, with what each column holds: see table-read.js. An empty list for a file that has none, or whose tables cannot be read. */
export async function tables(path, bytes) { if (!TABLES.test(path)) return []; try { return /\.[ct]sv$/i.test(path) ? fromCsv(textOf(bytes), base(path)) : fromGrid(await gridOf(ending(path), bytes), base(path)); } catch { return []; } }
/**
 * Many files. `list` has { path, size, bytes() }. Gives { all: sections with their numbers, tables, count: files that were read, left, bad: [{ path, why }] }.
 */
export async function readAll(list, { said = () => {}, pause = () => new Promise(r => setTimeout(r)) } = {}) {
  const { files, left } = documents(list), all = [], bad = [], grids = []; let done = 0; for (const f of files) { try { const b = await f.bytes(); all.push(...await read(f.path, b)); grids.push(...await tables(f.path, b)); } catch (e) { bad.push({ path: f.path, why: e.message || 'it cannot be read' }); } said(++done, files.length); await pause(); } return { all: all.map((s, n) => ({ ...s, n })), tables: grids, count: files.length - bad.length, left, bad };
}
