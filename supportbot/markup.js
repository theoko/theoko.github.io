// Documentation that is not Markdown as Markdown, so that docs.js can read it: reStructuredText (Flask, Django, Python, CMake), AsciiDoc (Spring, Git) and Jupyter notebooks. No DOM and no network.
// It keeps what an answer needs: headings, text, lists, tables, code with its language, and every documented function as a section of its own. Layout, indexes and includes are left out.

/** The files that asMarkdown can read. */
export const MARKUP = /\.(?:rst|adoc|asciidoc|asc|ipynb)$/i;
const FENCE = '`````', fence = (lang, l) => { while (l.length && !l[0].trim()) l = l.slice(1); while (l.length && !l.at(-1).trim()) l = l.slice(0, -1); return l.length ? [FENCE + lang, ...dedent(l), FENCE, ''] : []; };
const wide = l => /^ */.exec(l)[0].length, dedent = l => { const n = Math.min(...l.filter(x => x.trim()).map(wide)); return Number.isFinite(n) && n ? l.map(x => x.slice(n)) : l; };
/** A paragraph must not turn into a heading, a list or a quote because of its first sign. */
const safe = t => t.replace(/^(#|[-*+] |\d+[.)] |>|\||:::|\/{3})/, '\u200b$1'), up = t => t && t[0].toUpperCase() + t.slice(1), row = cells => `| ${cells.map(c => c.replace(/\|/g, '/').trim() || '–').join(' | ')} |`;
/** The text around `code` through `f`, the code itself as it is. */
const around = (s, f) => s.split(/(`[^`]+`)/).map((t, i) => (i % 2 ? t : f(t))).join('');

// reStructuredText
const LINE = /^([!-/:-@[-`{-~])\1{2,}\s*$/, BULLET = /^((?:[-*+•]|\d{1,3}[.)]|#\.|\(\d{1,3}\)) +)(\S.*)$/, FIELD = /^:((?:[^:`\\\s]|\\:)(?:[^:`]|:[a-z])*?):(?: +(.*)|)$/;
const CODE = new Set('code-block code sourcecode parsed-literal literalblock doctest testcode testoutput ipython jupyter-execute prompt productionlist math'.split(' ')), PYTHON = new Set(['doctest', 'testcode', 'ipython', 'jupyter-execute']);
const SAYS = { note: 'Note', warning: 'Warning', tip: 'Tip', important: 'Important', caution: 'Caution', danger: 'Danger', attention: 'Attention', hint: 'Hint', error: 'Error', seealso: 'See also' }, SINCE = { versionadded: 'New in version', versionchanged: 'Changed in version', deprecated: 'Deprecated since version', 'deprecated-removed': 'Deprecated since version', versionremoved: 'Removed in version' };
const DESCRIBES = /(?:^|:)(?:function|method|classmethod|staticmethod|coroutinemethod|coroutinefunction|abstractmethod|class|attribute|data|exception|decorator|decoratormethod|property|option|cmdoption|envvar|setting|confval|macro|type|struct|union|enum|enumerator|member|var|command|variable|signal|describe|object|opcode|django-admin|templatetag|templatefilter|fieldlookup|directive|role|get|post|put|patch|delete|event|signature|pdbcommand|2to3fixer|audit-event)$/;
const DROP = new Set('image toctree index contents include literalinclude raw meta highlight default-domain default-role tabularcolumns sectionauthor moduleauthor codeauthor program todo todolist currentmodule currentlibrary module py:module testsetup testcleanup autosummary plot graphviz digraph inheritance-diagram replace unicode date youtube bibliography cssclass highlightlang impl-detail-marker sphinx-gallery'.split(' ')), TITLED = new Set('tab tab-item group-tab topic sidebar rubric dropdown details collapse card grid-item-card centered admonition'.split(' '));
const PLAIN = new Set('ref doc term numref any download abbr guilabel menuselection strong emphasis title title-reference issue pr pull user gh ghissue ghpull bpo cve cwe sub sup subscript superscript eq keyword-text index'.split(' '));
const role = (name, t) => { name = name.split(':').pop(); t = t.replace(/\s+/g, ' ').trim(); const m = /^(\S(?:.*?\S)?)\s+<(.+)>$/.exec(t); if (name === 'pep' || name === 'rfc') return m ? m[1] : `${name.toUpperCase()} ${t}`; if (name === 'abbr') return t.replace(/\s*\((.+)\)$/, ' ($1)'); if (PLAIN.has(name)) return m && m[1] ? m[1] : (name === 'ref' || name === 'doc') ? t.replace(/^[/.]+/, '').replace(/^.*[/:]/, '').replace(/[-_]+/g, ' ') : t.replace(/^[~!]/, '');
  t = m && m[1] ? m[1] : t; if (t[0] === '~') t = t.slice(1).split('.').pop(); t = t.replace(/^!/, '').replace(/`/g, ''); return '`' + (/^(?:func|meth)$/.test(name) && !/[()]$/.test(t) && !/\s/.test(t) ? `${t}()` : t) + '`'; };
/** One line of reStructuredText as Markdown. `known` has { subs, names }. */
function phrase(s, { subs, names }) {
  const kept = [], keep = t => `\u0001${kept.push(t) - 1}\u0001`; s = s.replace(/``(.+?)``(?!`)/g, (m, t) => keep('`' + t.replace(/`/g, '’') + '`')).replace(/:([a-zA-Z][\w:+.-]*):`([^`]+)`/g, (m, n, t) => keep(role(n, t))).replace(/`([^`]+)`:([a-z][\w-]*):/g, (m, t, n) => keep(role(n, t)))
    .replace(/`([^`<]*?)\s*<([^`>]+)>`__?/g, (m, t, u) => keep(/^https?:/.test(u) ? `[${(t || u).replace(/[[\]]/g, '')}](${u.replace(/\s+/g, '')})` : t || u)).replace(/`([^`]+)`__?/g, '$1').replace(/\s?\[(?:\d+|#[\w-]*|\*)\]_/g, '').replace(/\[([\w.-]+)\]_/g, '[$1]').replace(/`([^`]+)`/g, (m, t) => keep('`' + t + '`'))
    .replace(/\|([^|\s](?:[^|]*[^|\s])?)\|(?:__?)?/g, (m, t) => subs.get(t) ?? t).replace(/(?<![\w`])([A-Za-z][\w.+-]*?)__?(?![\w`])/g, (m, t) => (names.has(t.toLowerCase()) ? t : m)).replace(/\\\s/g, '').replace(/\\(.)/g, '$1').replace(/</g, '&lt;'); while (/\u0001\d+\u0001/.test(s)) s = s.replace(/\u0001(\d+)\u0001/g, (m, n) => kept[n]); return s.replace(/\s+/g, ' ').trim();
}
/** The lines from `i` on that belong to a block which is indented by `n` or more, and where they end. */
const block = (l, i, n = 1) => { let j = i, end = i; for (; j < l.length; j++) { if (!l[j].trim()) continue; if (wide(l[j]) < n) break; end = j + 1; } return [l.slice(i, end), end]; };
/** The options at the top of a directive, ":linenos:", and what is under them. */
const options = l => { let i = 0; while (i < l.length && /^\s*:[\w-]+:(?:\s|$)/.test(l[i])) { i++; while (i < l.length && l[i].trim() && wide(l[i]) > wide(l[0]) && !/^\s*:[\w-]+:/.test(l[i])) i++; } return l.slice(i); };
/** reStructuredText as Markdown. */
export function rst(text) {
  const all = text.replace(/^\ufeff/, '').replace(/\r/g, '').replace(/\t/g, '        ').split('\n'), known = { subs: new Map(), names: new Set() }, styles = [], out = []; let now = '', again = '', id = '';
  all.forEach((s, i) => { const m = /^\s*\.\. +\|([^|]+)\| +(?:replace|unicode):: *(.*)$/.exec(s), n = /^\s*\.\. +_`?([^`:]+)`?: *\S/.exec(s); if (m) known.subs.set(m[1], /unicode::/.test(s) ? '' : m[2]); if (n) known.names.add(n[1].toLowerCase()); });
  for (const [k, v] of known.subs) known.subs.set(k, phrase(v, { subs: new Map(), names: known.names }));
  const say = s => phrase(s, known), put = (...l) => { if (again) { out.push(again, ''); again = ''; } out.push(...l); };
  const head = (t, style) => { let n = styles.indexOf(style); if (n < 0) n = styles.push(style) - 1; const s = say(t); again = ''; if (n < 3) { now = `${'#'.repeat(n + 1)} ${s}`; id = s; } out.push('', n < 3 ? now : `#### ${s}`, ''); };
  /** Rows of cells. A cell that goes on in the next line is joined. */
  const table = rows => { for (const r of rows) if (r.some(c => c.trim())) put(row(r.map(c => say(c)))); put(''); };
  function directive(name, arg, rest) {
    const short = name.toLowerCase(), last = short.split(':').pop(), body = options(rest); let first = 0; while (first < body.length && body[first].trim()) first++; const lead = body.slice(0, first).map(s => s.trim()), under = dedent(body.slice(first));
    if (CODE.has(last)) return put(...fence(PYTHON.has(last) ? 'python' : last === 'prompt' ? 'bash' : last === 'math' ? 'latex' : /^[\w+#.-]+$/.test(arg) && last !== 'parsed-literal' ? arg.toLowerCase().replace(/^(?:pycon3?|python3|py|py3|ipython3?|pycon)$/, 'python').replace(/^(?:none|text|default)$/, '') : '', (last === 'math' && arg ? [arg] : []).concat(last === 'parsed-literal' ? body.map(s => s.replace(/(?::[\w:-]+:)?`([^`<]+?)(?:\s*<[^`]*>)?`(?:__?)?/g, '$1').replace(/\|([^|\s]+)\|/g, (m, t) => known.subs.get(t) ?? t)) : body)));
    if (DROP.has(short)) return undefined; if (/^auto(?:function|class|method|attribute|module|exception|data|decorator|property)$/.test(last)) return put(`\`${arg}\``, '');
    if (SAYS[last] || SINCE[last] || last === 'admonition') { const at = out.length; if (SINCE[last]) { const [v, ...more] = arg.split(/\s+/); const t = [...more, ...lead].join(' '); put(safe(`${SINCE[last]} ${say(v)}${t ? `: ${say(t)}` : '.'}`), ''); } else { const t = [arg, ...lead].join(' ').trim(); if (last === 'admonition') { if (t) put(safe(say(t) + (/[.:?!]$/.test(t) ? '' : ':')), ''); } else if (t) put(`${SAYS[last]}: ${say(t)}`, ''); else { walk(under); const i = out.findIndex((s, k) => k >= at && s && !s.startsWith('#')); if (i >= 0 && !/^(?:- |\||`{5})/.test(out[i])) out[i] = `${SAYS[last]}: ${out[i]}`; return undefined; } } return walk(under); }
    if (DESCRIBES.test(short)) { const names = [arg, ...lead].filter(Boolean).reduce((a, x) => { const p = a.at(-1); if (p && (p.match(/\(/g) || []).length > (p.match(/\)/g) || []).length) a[a.length - 1] = `${p} ${x}`; else a.push(x); return a; }, []).map(s => s.replace(/\\(.)/g, '$1').replace(/`/g, '')); if (!names.length) return walk(under); if (!under.some(s => s.trim())) return names.length ? 'bare' : undefined; const before = now, anchor = id && slugged(id); out.push('', `### \`${names.join('`, `')}\`${anchor ? ` {#${anchor}}` : ''}`, ''); again = ''; now = out.at(-2); walk(under); now = before; again = before; return undefined; }
    if (last === 'list-table') return table(rows(under.length ? under : body)); if (last === 'csv-table') return table(under.filter(s => s.trim()).map(cells));
    if (TITLED.has(last) && arg) put(safe(say(arg) + (/[.:?!]$/.test(arg) ? '' : ':')), ''); return walk(dedent(body));
  }
  const rows = l => items(l).map(x => items(x).map(c => c.join(' ').trim())), cells = s => [...s.matchAll(/\s*(?:"((?:[^"]|"")*)"|([^,]*))(?:,|$)/g)].slice(0, -1).map(m => (m[1] ?? m[2]).replace(/""/g, '"'));
  /** The points of a list, each as its own lines. */
  function items(l) { const res = []; let i = 0; while (i < l.length) { const m = BULLET.exec(l[i]) || /^([-*+])$/.exec(l[i].trimEnd()); if (!m) { i++; continue; } const [more, end] = block(l, i + 1, m[2] ? Math.min(m[1].length, 2) : 1); res.push([m[2] || '', ...dedent(more)]); i = end; } return res; }
  function walk(l) {
    let i = 0; while (i < l.length) {
      const s = l[i], t = s.trim(), next = l[i + 1] ?? ''; if (!t) { i++; continue; }
      if (wide(s)) { const [b, end] = block(l, i); walk(dedent(b)); i = end; continue; }
      if (LINE.test(s)) { if (next.trim() && LINE.test(l[i + 2] ?? '') && l[i + 2][0] === s[0] && l[i + 2].trim().length >= Math.min(next.trim().length, 4)) { head(next.trim(), `${s[0]}${s[0]}`); i += 3; continue; } if (!next.trim()) { i++; continue; } }
      if (/^=+(?: +=+)+\s*$/.test(s)) { i = simple(l, i); continue; } if (/^\+[-=+]+\+\s*$/.test(s)) { i = grid(l, i); continue; }
      if (/^\.\.(?:\s|$)/.test(s)) { const [b, end] = block(l, i + 1), m = /^\.\. +([a-zA-Z][\w:+.-]*?):: *(.*)$/.exec(s), f = /^\.\. +\[[^\]]+\] +(.+)$/.exec(s); if (m) { if (directive(m[1], m[2].trim(), dedent(b)) === 'bare') { let j = end; while (j < l.length && !l[j].trim()) j++; if (!(j + 1 < l.length && LINE.test(l[j + 1]))) put(`\`${m[2].trim().replace(/`/g, '')}\``, ''); } } else if (f) put(safe(say([f[1], ...b].join(' '))), ''); i = end; continue; }
      if (LINE.test(next) && next.trim().length >= Math.min(t.length, 4)) { head(t, next[0]); i += 2; continue; }
      if (/^>>> /.test(s)) { let j = i; while (j < l.length && l[j].trim()) j++; put(...fence('python', l.slice(i, j))); i = j; continue; }
      if (/^__ /.test(s)) { i++; continue; }
      if (BULLET.test(s)) { const m = BULLET.exec(s), [b, end] = block(l, i + 1, Math.min(m[1].length, 2)); let j = 0; while (j < b.length && b[j].trim() && !BULLET.test(b[j].trim())) j++; const lead = [m[2], ...b.slice(0, j)].map(x => x.trim()).join(' '), code = /::$/.test(lead); put(`- ${say(code ? lead.replace(/\s*::$/, ':') : lead)}`, ''); if (code) literal(b.slice(j)); else walk(dedent(b.slice(j))); i = end; continue; }
      const f = FIELD.exec(s); if (f) { const [b, end] = block(l, i + 1); let j = 0; while (j < b.length && b[j].trim()) j++; const v = [f[2] || '', ...b.slice(0, j)].map(x => x.trim()).join(' ').trim(), [k, ...n] = f[1].split(/\s+/); if (v && !/^(?:orphan|tocdepth|nocomments|github_url|type|rtype|vartype)$/.test(k)) put(`- ${/^(?:param|parameter|arg|argument|key|keyword|kwarg|var|ivar|cvar)$/.test(k) && n.length ? `\`${n.at(-1)}\`` : /^(?:raises?|except|exception)$/.test(k) && n.length ? `Raises \`${n.at(-1)}\`` : up(say(f[1]))}: ${say(v)}`, ''); walk(dedent(b.slice(j))); i = end; continue; }
      if (/^\| /.test(s)) { while (i < l.length && /^\|(?: |$)/.test(l[i])) { const x = say(l[i].slice(1).trim()); if (x) put(safe(x), ''); i++; } continue; }
      if (wide(next) && next.trim() && !/::$/.test(t)) { const [b, end] = block(l, i + 1), d = dedent(b); let j = 0; while (j < d.length && d[j].trim()) j++; const plain = !BULLET.test(d[0]) && !/^(?:\.\.\s|>>> |:\w)/.test(d[0]) && !/::$/.test(d[j - 1]) && !d.slice(0, j).some(wide); put(`- ${say(t)}${plain ? `: ${say(d.slice(0, j).join(' '))}` : ''}`, ''); walk(plain ? d.slice(j) : d); i = end; continue; }
      let j = i; const p = []; while (j < l.length && l[j].trim() && !(j > i && wide(l[j]) && /::$/.test(p.at(-1)))) p.push(l[j++].trim()); let x = p.join(' '); const code = /::$/.test(x); if (code) x = x === '::' ? '' : x.replace(/\s+::$/, '').replace(/::$/, ':'); if (x) put(safe(say(x)), ''); i = j; if (code) { const [b, end] = block(l, i); if (b.length) { literal(b); i = end; } }
    }
  }
  /** What is under "::": code, and after it what stands further left. */
  function literal(b) { const at = b.findIndex(s => s.trim()); if (at < 0) return; const n = wide(b[at]), [c, end] = block(b, at, Math.max(1, n)); put(...fence(/^\s*>>> /.test(c[0]) ? 'python' : '', c)); if (end < b.length) walk(dedent(b.slice(end))); }
  /** A table drawn with ===, where the columns are the places of the signs. */
  function simple(l, i) { const marks = [...l[i].matchAll(/=+/g)].map(m => m.index); let j = i + 1, seen = 1; const res = []; for (; j < l.length; j++) { const s = l[j]; if (/^=+(?: +=+)*\s*$/.test(s)) { if (++seen === 3 || !(l[j + 1] ?? '').trim()) { j++; break; } continue; } if (!s.trim() || /^-+(?: +-+)*\s*$/.test(s)) continue; const c = marks.map((a, k) => s.slice(a, k + 1 < marks.length ? marks[k + 1] : undefined).trim()); if (!c[0] && res.length) c.forEach((x, k) => { if (x) res.at(-1)[k] += ' ' + x; }); else res.push(c); } table(res); return j; }
  /** A table drawn with +---+ and |. */
  function grid(l, i) { let j = i, cur = null; const res = []; for (; j < l.length && /^[+|]/.test(l[j]); j++) { if (/^\+[-=+]+\+\s*$/.test(l[j])) { if (cur) res.push(cur); cur = null; continue; } const c = l[j].replace(/^[|+]|[|+]\s*$/g, '').split('|').map(x => x.trim()); if (cur && c.length === cur.length) cur = cur.map((x, k) => `${x} ${c[k]}`.trim()); else { if (cur) res.push(cur); cur = c; } } table(res); return j; }
  walk(all); return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
const slugged = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s+/g, '-');

// AsciiDoc
/** AsciiDoc as Markdown. */
export function adoc(text) {
  const l = text.replace(/^\ufeff/, '').replace(/\r/g, '').split('\n'), out = [], attrs = new Map(); let lang = '', says = '', cols = 0, i = 0;
  const say = s => around(s.replace(/\{([\w-]+)\}/g, (m, k) => attrs.get(k) ?? (k === 'nbsp' ? ' ' : k === 'zwsp' || k === 'empty' ? '' : m)).replace(/`\+(.+?)\+`/g, '`$1`').replace(/(?<![\w+])\+(\S(?:[^+]*\S)?)\+(?![\w+])/g, '`$1`').replace(/``([^`]+)``/g, '`$1`'), t => t.replace(/(?:footnote|indexterm2?|image|icon|anchor):[^\s[]*\[[^\]]*\]|\(\(\([^)]*\)\)\)|\[\[[^\]]*\]\]/g, '').replace(/(?:kbd|btn|menu|pass|stem):([^\s[]*)\[([^\]]*)\]/g, (m, a, b) => [a, b].filter(Boolean).join(' > '))
    .replace(/(?:link:)?(https?:\/\/[^\s[\]<>]+)\[([^\]]*)\]/g, (m, u, x) => `[${x.replace(/[,^].*$/, '').replace(/"/g, '') || u}](${u})`).replace(/(?:link|xref|mailto):([^\s[]+)\[([^\]]*)\]/g, (m, u, x) => x.replace(/\^$/, '') || u.replace(/^.*[/#]/, '').replace(/\.adoc$/, '').replace(/[-_]+/g, ' ')).replace(/<<([^<>,]+)(?:,([^<>]+))?>>/g, (m, a, b) => (b || a.replace(/^.*#/, '').replace(/[-_]+/g, ' ')).trim())
    .replace(/(\*\*|__|##)(\S(?:.*?\S)?)\1/g, '$2').replace(/(?<![\w*])\*(\S(?:[^*]*?\S)?)\*(?![\w*])/g, '$1').replace(/(?<![\w_])_(\S(?:[^_]*?\S)?)_(?![\w_])/g, '$1').replace(/\s\+$/, '').replace(/<(?=\w|\/)/g, '&lt;')).replace(/\s+/g, ' ').trim();
  const put = t => { const s = say(t); if (s) out.push(safe(says ? `${says}: ${s}` : s), ''); says = ''; }, START = /^(?:=+ |\[|\.[^\s.]|-{4,}\s*$|\.{4,}\s*$|={4,}\s*$|\*{4,}\s*$|_{4,}\s*$|--\s*$|\|===|```|\/\/|\+\s*$|\s*(?:\*{1,5}|-|\.{1,5}|\d+\.|<(?:\d+|\.)>) +\S|:[\w-]+:|(?:include|image|video|ifn?def|ifeval|endif|toc)::)/;
  while (i < l.length) {
    const s = l[i], t = s.trim(); let m;
    if (!t || t === '+' || t === '--' || /^(?:={4,}|\*{4,}|_{4,}|'{3,}|<{3,})$/.test(t)) { i++; continue; }
    if (/^\/{4,}$/.test(t)) { i++; while (i < l.length && l[i].trim() !== t) i++; i++; continue; } if (/^\/\//.test(t) || /^(?:include|image|video|audio|ifn?def|ifeval|endif|toc)::/.test(t)) { i++; continue; }
    if ((m = /^:(!?[\w-]+!?):(?: +(.*))?$/.exec(s))) { attrs.set(m[1], (m[2] || '').trim()); i++; continue; }
    if ((m = /^(={1,6}|#{1,6}) +(.+?)(?: +=+)?$/.exec(s))) { out.push('', `${'#'.repeat(m[1].length)} ${say(m[2])}`, ''); lang = says = ''; i++; if (m[1].length === 1) while (i < l.length && l[i].trim() && !START.test(l[i])) i++; continue; }
    if ((m = /^\[([^\]]*)\]$/.exec(t))) { const a = m[1]; if (/^(?:source|,|listing|subs)/.test(a) || /^source%/.test(a)) lang = /^(?:source[^,]*)?,\s*([\w+#-]+)/.exec(a)?.[1].replace(/^subs$|^role$/, '') || lang || ''; const n = /^(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\b/.exec(a); if (n) says = up(n[1].toLowerCase()); const k = /\bcols="?([^"\]]+)/.exec(a); if (k) cols = k[1].split(/[,;]/).reduce((x, y) => x + (Number(/^(\d+)\*/.exec(y.trim())?.[1]) || 1), 0); i++; continue; }
    if (/^(?:-{4,}|\.{4,}|```.*)$/.test(t)) { const end = t.startsWith('```') ? '```' : t, name = t.startsWith('```') ? t.slice(3).trim() : lang; i++; const c = []; while (i < l.length && l[i].trim() !== end) if (!/^(?:include|ifn?def|endif)::/.test(l[i])) c.push(l[i++].replace(/\s*(?:\/\/|#|--|;;|<!--)?\s*(?:<\d+>\s*)+(?:-->)?\s*$/, '')); else i++; i++; out.push(...fence(name.toLowerCase(), c)); lang = says = ''; continue; }
    if (/^[|,:!]===$/.test(t)) { i++; const c = []; while (i < l.length && l[i].trim() !== t) c.push(l[i++]); i++; out.push(...grid(c, cols), ''); cols = 0; continue; }
    if ((m = /^\.([^\s.].*)$/.exec(s))) { put(/[.:?!]$/.test(m[1]) ? m[1] : `${m[1]}:`); i++; continue; }
    if ((m = /^\s*(?:\*{1,5}|-|\.{1,5}|\d+\.|<(?:\d+|\.)>) +(?:\[[ x*]\] +)?(\S.*)$/.exec(s)) || (m = /^\s*(\S.*?)(?:::|;;)(?:\s+(.*))?$/.exec(s))) { const term = m.length > 2; let p = term ? m[2] || '' : m[1]; i++; if (term && !p) while (i < l.length && !l[i].trim() && i < l.length) i++; while (i < l.length && l[i].trim() && !START.test(l[i]) && !/^\S.*?::(?:\s|$)/.test(l[i])) p += ' ' + l[i++].trim(); const x = [term && say(m[1]), say(p)].filter(Boolean).join(': '); if (x) out.push(`- ${x}`, ''); continue; }
    if (/^ +\S/.test(s)) { const c = []; while (i < l.length && l[i].trim()) c.push(l[i++]); out.push(...fence(lang, c)); lang = ''; continue; }
    if ((m = /^(NOTE|TIP|IMPORTANT|WARNING|CAUTION): +(.*)$/.exec(s))) { says = up(m[1].toLowerCase()); l[i] = m[2]; continue; }
    const p = []; do p.push(l[i++].trim().replace(/ \+$/, '')); while (i < l.length && l[i].trim() && !START.test(l[i])); put(p.join(' '));
  }
  /** The rows of a table. Its cells follow each other, so the first line says how many there are in a row, or `cols`, or the first empty line. */
  function grid(c, cols) {
    const cells = []; let line = 0, gap = 0; for (const x of c) { if (!x.trim()) { if (cells.length && !gap) gap = cells.length; continue; } if (!/^\s*(?:[\d.]+\+)?[<^>.]*[a-z]?\|/.test(x)) { if (cells.length) cells.push(`${cells.pop()} ${x.trim()}`); continue; } const y = x.split(/(?:^|\s)(?:[\d.]+\+)?[<^>.]*[a-z]?\|/).slice(1).map(z => z.trim()); if (!line) line = y.length; cells.push(...y); }
    const n = cols || (line > 1 ? line : gap || cells.length), res = []; for (let k = 0; k < cells.length; k += n) { const x = cells.slice(k, k + n); if (x.some(Boolean)) res.push(row(x.map(say))); } return res;
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// Jupyter
/** A notebook as Markdown: its text as it is, its code with the language, without the results. */
export function notebook(text) {
  let j; try { j = JSON.parse(text); } catch { return ''; } const lang = String(j.metadata?.kernelspec?.language || j.metadata?.language_info?.name || 'python').toLowerCase(), all = j.cells || j.worksheets?.flatMap(w => w.cells) || [];
  return all.map(c => { const t = [].concat(c.source ?? c.input ?? []).join('').replace(/!\[[^\]]*\]\((?:data|attachment):[^)]*\)/g, '').replace(/\s+$/, ''); return !t.trim() ? '' : c.cell_type === 'code' ? `${FENCE}${/^%%(bash|sh|html|javascript|sql)\b/.exec(t)?.[1] || lang}\n${t}\n${FENCE}` : c.cell_type === 'markdown' || c.cell_type === 'heading' ? (c.cell_type === 'heading' ? '#'.repeat(c.level || 1) + ' ' : '') + t : ''; }).filter(Boolean).join('\n\n') + '\n';
}
/** The text of a file as Markdown, by the ending of its name. */
export const asMarkdown = (path, text) => (/\.rst$/i.test(path) ? rst(text) : /\.(?:adoc|asciidoc|asc)$/i.test(path) ? adoc(text) : /\.ipynb$/i.test(path) ? notebook(text) : text);
