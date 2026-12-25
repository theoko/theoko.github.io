// Reads Markdown documentation: pages, their sections, and the paragraphs, list items and code of a section. No network and no DOM.
const HEAD = /^(#{1,3}) +(.+?)\s*(?:\{\s*#?([^}]*?)\s*\})?\s*$/, FENCE = /^\s*(`{3,}|~{3,})(.*)$/;
export const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s+/g, '-');
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" }, entities = s => s.replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? m), tags = s => entities(s.replace(/<\/?[a-z][^>]*>/gi, ''));

/** The sections of a page as { heading, id, level, text }, one a heading of the first three levels. A "#" inside a block of code is no heading. */
export function split(md) {
  const out = []; let cur = { heading: '', id: '', level: 0, lines: [] }, open = ''; const end = () => { const text = cur.lines.join('\n').trim(); if (text || cur.level === 1) out.push({ heading: cur.heading, id: cur.id, level: cur.level, text }); };
  for (const line of md.replace(/\r/g, '').replace(/^---\n[\s\S]*?\n---\n/, '').replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    const f = FENCE.exec(line); if (f) { if (!open) open = f[1]; else if (f[1][0] === open[0] && f[1].length >= open.length && !f[2].trim()) open = ''; }
    const m = open || f ? null : HEAD.exec(line); if (m) { end(); const heading = inline(m[2]); cur = { heading, id: m[3] || slug(heading), level: m[1].length, lines: [] }; } else cur.lines.push(line);
  }
  end(); return out;
}
/** A line of text without the marks of Markdown. The marks of code stay, so that the page can show it as code. */
export function inline(s) {
  // A link around a name of code would be torn apart below, where code is kept as it is.
  return s.replace(/!?\[([^[\]]*`[^[\]]*)\]\([^()\s]*(?:\([^()\s]*\)[^()\s]*)*(?:\s+"[^"]*")?\)(?:\{[^}]*\})?/g, '$1').split(/(`+[^`]+`+)/).map((t, i) => (i % 2 ? t.replace(/^`+|`+$/g, '`') : tags(t.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)(?:\{[^}]*\})?/g, '$1').replace(/\{\.[^}]*\}/g, '').replace(/(\*\*|__)(?=\S)(.*?\S)\1/g, '$2').replace(/(?<![\w*])\*(?=\S)([^*]*?\S)\*(?!\w)/g, '$1')))).join('').replace(/\*\*/g, '').replace(/[ \t]+/g, ' ').trim();
}
/** The lines of a file that an include asks for, such as "1:4,9". Everything without it. */
export function lines(text, pick) { const l = text.replace(/\s+$/, '').split('\n'); if (!pick) return l.join('\n'); return pick.split(',').flatMap(p => { const [a, b] = p.split(':').map(Number); return l.slice((a || 1) - 1, p.includes(':') ? b || l.length : a); }).join('\n'); }

/** What stands in a section: { kind: 'p' | 'li' | 'code', text, lang }. An include such as {* ../../docs_src/cors/tutorial001.py hl[2] *} becomes the code of that file. */
export function blocks(text, code = {}) {
  const out = []; let para = [], open = '', lang = '', body = []; const flush = () => { const t = inline(para.join(' ')); if (t && /[\p{L}\p{N}]/u.test(t)) out.push({ kind: 'p', text: t }); para = []; };
  for (const line of text.split('\n')) {
    const f = FENCE.exec(line);
    if (open) { if (f && f[1][0] === open[0] && f[1].length >= open.length && !f[2].trim()) { const t = body.join('\n').replace(/\s+$/, ''), pad = Math.min(...t.split('\n').filter(l => l.trim()).map(l => /^ */.exec(l)[0].length)); if (t.trim()) out.push({ kind: 'code', lang, text: (lang === 'console' ? tags(t) : t).split('\n').map(l => l.slice(Number.isFinite(pad) ? pad : 0)).join('\n') }); open = ''; } else body.push(line); continue; }
    if (f) { flush(); open = f[1]; lang = f[2].trim().split(/[\s{]/)[0].toLowerCase(); body = []; continue; }
    const inc = /^\s*\{\*\s*(?:\.\.\/)*(\S+)([^*]*)\*\}/.exec(line); if (inc) { flush(); const t = code[inc[1]]; if (t) out.push({ kind: 'code', lang: inc[1].split('.').pop() === 'py' ? 'python' : '', text: lines(t, /\bln\[([^\]]+)\]/.exec(inc[2])?.[1]) }); continue; }
    const box = /^\s*\/{3,}\s*(\w+)?\s*(?:\|\s*(.*))?$/.exec(line); if (box) { flush(); if (box[2] && !/^tab$/.test(box[1])) para.push(box[2] + '.'); continue; }
    if (!line.trim() || /^\s*(?:<\/?(?:div|img|p|br|hr|table|tr|style|script|details|a)\b[^>]*>\s*)+$/i.test(line) || /^\s*:::/.test(line) || /^\s*(?:[-*_]\s*){3,}$/.test(line)) { flush(); continue; }
    const sub = /^#{4,6} +(.+?)\s*(?:\{[^}]*\})?$/.exec(line); if (sub) { flush(); para.push(sub[1]); flush(); continue; }
    const li = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/.exec(line); if (li) { flush(); const t = inline(li[1]); if (t) out.push({ kind: 'li', text: t }); continue; }
    if (/^\s*\|.*\|\s*$/.test(line)) { flush(); if (!/^[\s|:-]+$/.test(line)) { const t = inline(line.replace(/^\s*\||\|\s*$/g, '').split('|').map(c => c.trim()).filter(Boolean).join(' · ')); if (t) out.push({ kind: 'li', text: t }); } continue; }
    if (!para.length && /^\s+\S/.test(line) && out.at(-1)?.kind === 'li' && !/^\s{4,}\S/.test(line)) { out.at(-1).text = inline(out.at(-1).text + ' ' + line); continue; } para.push(line.replace(/^\s*>\s?/, ''));
  }
  flush(); if (open && body.join('').trim()) out.push({ kind: 'code', lang, text: body.join('\n') }); return out;
}
/** The pages of a documentation as sections that can be searched. `pages` is a list of [path, Markdown]. */
export function sections(pages, code = {}) {
  const all = []; for (const [path, md] of pages) { const l = split(md), title = l.find(s => s.level === 1)?.heading || l.find(s => s.heading)?.heading || path.split('/').pop().replace(/\.(?:mdx?|rst|txt|adoc|asciidoc|ipynb)$/i, ''); for (const s of l) { const b = blocks(s.text, code); if (b.length) all.push({ path, title, heading: s.heading || title, id: s.id, level: s.level, blocks: b, n: all.length }); } } return all;
}
/** A long file is not one page: what stands in its tenth chapter does not answer for the first. From 25 sections on every chapter counts for itself. */
export function chapters(l, most = 24) {
  const by = new Map(); for (const s of l) by.set(s.path, [...(by.get(s.path) || []), s]); return l.map(s => { const own = by.get(s.path); if (own.length <= most) return s; const two = own.some(x => x.level === 2), at = own.indexOf(s), from = two ? own.findLastIndex((x, i) => i <= at && x.level <= 2) : at; return { ...s, group: `${s.path}#${Math.max(0, from)}` }; });
}
/** Where a section can be read. `site` is an address that has a page for every file, as MkDocs builds it; without it the file itself. */
export function urlOf(s, { site = '', source = '', commit = '', folder = '' } = {}) {
  const hash = s.id ? '#' + encodeURIComponent(s.id) : ''; if (site) return site + s.path.replace(/(?:^|\/)index\.mdx?$/, m => (m[0] === '/' ? '/' : '')).replace(/\.mdx?$/, '/') + hash; return source ? `${source}/blob/${commit}/${folder ? folder + '/' : ''}${s.path.split('/').map(encodeURIComponent).join('/')}${hash}` : '';
}
