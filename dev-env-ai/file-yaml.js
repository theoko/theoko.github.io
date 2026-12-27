// Reads YAML and remembers the line of everything, so that the page can say what stands where. It reads what people write in compose files and workflows: maps, lists, quotes, blocks of text, [a, b], {a: b}, anchors and comments. No DOM.

const T = (en, el) => [en, el], fail = (line, text) => { throw Object.assign(new Error(text[0]), { line, text }); };
/** Where the comment of a line begins, or its length. A # counts only at the start or after a space, and not between quotes. */
function comment(s) {
  let q = ''; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\' && q === '"') i++; else if (c === q) q = ''; } else if ((c === '"' || c === "'") && (i === 0 || /[\s[{,:]/.test(s[i - 1]))) q = c; else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return i; }
  return s.length;
}
/** The place of the colon that ends a key, or -1. */
function colon(s) {
  let i = 0; const q = s[0]; if (q === '"' || q === "'") { for (i = 1; i < s.length && s[i] !== q; i++) if (s[i] === '\\' && q === '"') i++; i++; while (s[i] === ' ') i++; return s[i] === ':' && (i + 1 === s.length || /\s/.test(s[i + 1])) ? i : -1; }
  if (/^[[{]/.test(s)) return -1; for (; i < s.length; i++) if (s[i] === ':' && (i + 1 === s.length || /\s/.test(s[i + 1]))) return i; return -1;
}
const ESC = { n: '\n', t: '\t', r: '\r', 0: '\0', '\\': '\\', '"': '"', '/': '/', ' ': ' ' };
const unquote = s => (s[0] === '"' ? s.slice(1, -1).replace(/\\(?:x([0-9a-f]{2})|u([0-9a-f]{4})|(.))/gi, (_, x, u, c) => (x || u ? String.fromCharCode(parseInt(x || u, 16)) : ESC[c] ?? c)) : s[0] === "'" ? s.slice(1, -1).replace(/''/g, "'") : s);
/** The place after the quote that closes the one at the start, or -1. */
function closes(s) { const q = s[0]; for (let i = 1; i < s.length; i++) { if (q === '"' && s[i] === '\\') i++; else if (s[i] === q) { if (q === "'" && s[i + 1] === "'") i++; else return i + 1; } } return -1; }

/** Reads a text: { root, errors: [{ line, text: [English, Greek] }] }. A node is { t: 'map', items: [{ key, line, end, node }] }, { t: 'list', items: [node] }, { t: 'text', v, plain } or { t: 'none' }, each with the lines it stands in, from 1. */
export function readYaml(text) {
  const raw = String(text).replace(/^\uFEFF/, '').split(/\r\n|\r|\n/), errors = [], marks = new Map(); let p = 0;
  const L = raw.map((s, i) => { const lead = /^[ \t]*/.exec(s)[0]; return { n: i + 1, raw: s, indent: lead.length, tab: lead.includes('\t') }; });
  const bare = l => (l.bare ??= l.raw.slice(l.indent, l.indent + comment(l.raw.slice(l.indent))).trimEnd()), empty = l => !bare(l);
  const skip = () => { while (p < L.length && empty(L[p])) p++; return L[p]; }, last = () => { let i = p - 1; while (i > 0 && empty(L[i])) i--; return L[i]?.n || 1; };
  const good = l => { if (l.tab) fail(l.n, T('A tab stands at the start of this line. YAML takes only spaces there', 'Στην αρχή της γραμμής υπάρχει tab. Το YAML δέχεται εκεί μόνο κενά')); };
  /** What stands after a key or a dash. at: the column where the text begins. over: the least indent of what belongs to it. */
  function value(s, line, at, over, inList) {
    let m, name = ''; while ((m = /^(?:&(\S+)|!(\S*))(?:\s+|$)/.exec(s))) { if (m[1]) name = m[1]; s = s.slice(m[0].length); at += m[0].length; }
    const keep = node => { if (name) marks.set(name, node); return node; };
    if (!s) { const l = skip(); return keep(!l || l.indent < over || (l.indent === over && inList === 'key' && !/^-(?:\s|$)/.test(bare(l))) ? { t: 'none', line, end: line } : block(l.indent)); }
    if (s[0] === '*') { const node = marks.get(s.slice(1).trim()); if (!node) fail(line, T(`‹${s.trim()}› points to a name that is not set above`, `Το ‹${s.trim()}› δείχνει σε ένα όνομα που δεν ορίζεται πιο πάνω`)); return { ...node, line, end: line, from: s.slice(1).trim() }; }
    if ((m = /^([|>])([+-]?)(\d?)([+-]?)$/.exec(s))) return keep(scalar(m[1], m[2] || m[4], Number(m[3]) || 0, line, over));
    if (s[0] === '"' || s[0] === "'") {
      let all = s, from = p; while (closes(all) < 0) { const l = L[p]; if (!l) fail(line, T(`The quote ${s[0]} opens here and never closes`, `Το εισαγωγικό ${s[0]} ανοίγει εδώ και δεν κλείνει`)); const more = l.raw.trim(); all += more ? (all.endsWith('\n') ? '' : ' ') + more : '\n'; p++; }
      const end = closes(all), rest = all.slice(end).trim(); if (rest && rest[0] !== '#') fail(p > from ? L[p - 1].n : line, T(`After the closing quote stands ‹${rest.slice(0, 40)}›. Put the quotes around all of it`, `Μετά το εισαγωγικό που κλείνει υπάρχει ‹${rest.slice(0, 40)}›. Βάλε τα εισαγωγικά γύρω από όλο το κείμενο`)); return keep({ t: 'text', v: unquote(all.slice(0, end)), plain: false, line, end: p > from ? L[p - 1].n : line });
    }
    if (s[0] === '[' || s[0] === '{') return keep(flow(s, line));
    if (/^[@`%]/.test(s)) fail(line, T(`A value cannot begin with ‹${s[0]}›. Put quotes around it`, `Μια τιμή δεν μπορεί να αρχίζει με ‹${s[0]}›. Βάλε την σε εισαγωγικά`));
    // A plain text goes on in the lines that stand further in.
    let v = s, end = line; for (let l; (l = L[p]) && (empty(l) ? L.slice(p).find(x => !empty(x))?.indent >= over && !/#/.test(l.raw) : l.indent >= over && !(l.indent === over && inList === 'key' && /^-(?:\s|$)/.test(bare(l)))); p++) { if (empty(l)) { v += '\n'; continue; } good(l); if (colon(bare(l)) >= 0) fail(l.n, T(`This line stands too far in: ‹${line === l.n - 1 ? s.slice(0, 40) : bare(l).slice(0, 40)}› already has a value`, `Αυτή η γραμμή είναι πολύ μέσα: το ‹${line === l.n - 1 ? s.slice(0, 40) : bare(l).slice(0, 40)}› έχει ήδη τιμή`)); v += (v.endsWith('\n') ? '' : ' ') + bare(l); end = l.n; }
    const c = colon(s); if (c > 0) fail(line, T(`A second colon stands in this line. Put the value in quotes: ‹${JSON.stringify(s)}›`, `Στη γραμμή υπάρχει και δεύτερη άνω και κάτω τελεία. Βάλε την τιμή σε εισαγωγικά: ‹${JSON.stringify(s)}›`)); return keep({ t: 'text', v: v.trim(), plain: true, line, end });
  }
  /** A block of text after | or >. */
  function scalar(kind, chomp, extra, line, over) {
    const from = p; let ind = extra ? over - 1 + extra : 0; const out = []; let end = line;
    for (; p < L.length; p++) { const l = L[p], blank = !l.raw.trim(); if (blank) { out.push(''); continue; } if (!ind) { if (l.indent < over) break; ind = l.indent; } if (l.indent < ind) break; out.push(l.raw.slice(ind)); end = l.n; }
    while (out.length && !out.at(-1)) out.pop(); const v = kind === '|' ? out.join('\n') : out.reduce((a, s, i) => a + (i ? (s === '' || out[i - 1] === '' || /^\s/.test(s) ? '\n' : ' ') : '') + s, '').replace(/ \n/g, '\n'); return { t: 'text', v: v + (chomp === '-' || !v ? '' : '\n'), plain: false, block: kind, line, end, first: L.slice(from).find(l => l.raw.trim())?.n || line };
  }
  /** [a, b] and {a: b}, also over several lines. */
  function flow(s, line) {
    let i = 0, at = line; const more = () => { const l = L[p++]; if (!l) fail(line, T(`‹${s[0]}› opens here and never closes`, `Το ‹${s[0]}› ανοίγει εδώ και δεν κλείνει`)); s += ' ' + bare(l); at = l.n; }, gap = () => { for (;;) { while (i < s.length && /\s/.test(s[i])) i++; if (i < s.length) return; more(); } };
    const one = () => {
      gap(); const from = at; if (s[i] === '[' || s[i] === '{') {
        const map = s[i++] === '{', items = []; for (;;) {
          gap(); if (s[i] === (map ? '}' : ']')) { i++; return { t: map ? 'map' : 'list', items, flow: true, line: from, end: at }; } if (s[i] === ',') { i++; continue; } if (/[\]}]/.test(s[i])) fail(at, T(`‹${s[i]}› closes something else than what is open`, `Το ‹${s[i]}› κλείνει κάτι άλλο από αυτό που είναι ανοιχτό`));
          const k = one(), l = at; if (map) { gap(); if (s[i] === ':') { i++; gap(); items.push({ key: k.v, line: l, end: l, node: /[,}]/.test(s[i]) ? { t: 'none', line: l, end: l } : one() }); } else items.push({ key: k.v, line: l, end: l, node: { t: 'none', line: l, end: l } }); } else { let q = i; while (s[q] === ' ') q++; if (s[q] === ':' && k.t === 'text') { i = q + 1; items.push({ t: 'map', line: l, end: at, items: [{ key: k.v, line: l, end: at, node: one() }] }); } else items.push(k); }
        }
      }
      if (s[i] === '"' || s[i] === "'") { let e; while ((e = closes(s.slice(i))) < 0) more(); const v = unquote(s.slice(i, i + e)); i += e; return { t: 'text', v, plain: false, line: from, end: at }; }
      // ${{ … }} of GitHub holds brackets and commas of its own.
      let v = ''; while (i < s.length && !/[,[\]{}]/.test(s[i]) && !(s[i] === ':' && /^(?:$|[\s,[\]{}])/.test(s[i + 1] ?? ''))) { if (s[i] === '$' && s[i + 1] === '{') { const e = s.startsWith('${{', i) ? s.indexOf('}}', i) + 2 : s.indexOf('}', i) + 1; if (e > 1) { v += s.slice(i, e); i = e; continue; } } v += s[i++]; } return { t: 'text', v: v.trim(), plain: true, line: from, end: at };
    };
    const node = one(), rest = s.slice(i).trim(); if (rest) fail(at, T(`After the closing bracket stands ‹${rest.slice(0, 40)}›`, `Μετά την αγκύλη που κλείνει υπάρχει ‹${rest.slice(0, 40)}›`)); return { ...node, line, end: at };
  }
  /** A map, a list or a text whose lines stand at this indent. */
  function block(indent) {
    const l = skip(); good(l); const s = bare(l); if (/^-(?:\s|$)/.test(s)) return list(indent); if (colon(s) >= 0 || /^\?\s/.test(s)) return map(indent); p++; return value(s, l.n, indent, indent);
  }
  function list(indent) {
    const items = [], line = L[p].n; for (let l; (l = skip()) && l.indent === indent && /^-(?:\s|$)/.test(bare(l));) {
      good(l); const s = bare(l), rest = s.slice(1).trimStart(), at = indent + s.length - rest.length;
      if (rest && (colon(rest) >= 0 || /^-\s/.test(rest)) && !/^[[{&*!|>]/.test(rest)) { const keep = l.raw; l.raw = ' '.repeat(at) + keep.slice(at); l.indent = at; l.bare = undefined; const node = block(at); items.push({ ...node, line: l.n, dash: true }); continue; }
      p++; const node = value(rest, l.n, at, indent + 1); items.push(node.t === 'none' ? node : { ...node, line: l.n, end: Math.max(l.n, node.end) });
    }
    const l = skip(); if (l && l.indent > indent) fail(l.n, T('This line stands further in than the ones of its list', 'Αυτή η γραμμή είναι πιο μέσα από τις άλλες της λίστας της')); return { t: 'list', items, line, end: last() };
  }
  function map(indent) {
    const items = [], line = L[p].n, had = new Map(); for (let l; (l = skip()) && l.indent === indent;) {
      good(l); const s = bare(l), c = colon(s); if (c < 0) {
        if (/^-(?:\s|$)/.test(s)) break; const m = /^([\w.$/-]+):(\S.*)$/.exec(s); fail(l.n, m && !/^\/\//.test(m[2]) ? T(`A space is missing after the colon: ‹${m[1]}: ${m[2]}›`, `Λείπει ένα κενό μετά την άνω και κάτω τελεία: ‹${m[1]}: ${m[2]}›`) : T(`‹${s.slice(0, 50)}› is no line of the form ‹name: value›. Perhaps the colon is missing`, `Το ‹${s.slice(0, 50)}› δεν έχει τη μορφή ‹όνομα: τιμή›. Ίσως λείπει η άνω και κάτω τελεία`)); }
      const key = unquote(s.slice(0, c).trim()), after = s.slice(c + 1), v = after.trimStart(); p++; if (had.has(key) && key !== '<<') errors.push({ line: l.n, text: T(`‹${key}› stands twice here, first in line ${had.get(key)}. Only one of the two can count`, `Το ‹${key}› υπάρχει δύο φορές εδώ, πρώτα στη γραμμή ${had.get(key)}. Μόνο το ένα μπορεί να μετρήσει`) }); had.set(key, l.n);
      const node = value(v, l.n, indent + c + 1 + after.length - v.length, indent + (v ? 1 : 0), v ? '' : 'key'), end = Math.max(l.n, node.end); if (key === '<<') { for (const x of node.t === 'list' ? node.items : [node]) for (const y of x.items || []) if (!items.some(z => z.key === y.key)) items.push({ ...y, merged: true, line: l.n, end: l.n }); continue; }
      const at = items.findIndex(x => x.key === key && x.merged); if (at >= 0) items.splice(at, 1); items.push({ key, line: l.n, end, node });
    }
    const l = skip(); if (l && l.indent > indent) fail(l.n, T('This line stands further in than the ones around it', 'Αυτή η γραμμή είναι πιο μέσα από τις γύρω της')); return { t: 'map', items, line, end: last() };
  }
  try {
    while (skip() && /^(?:---|%.*)$/.test(bare(L[p]))) p++; const l = skip(); if (!l) return { root: { t: 'none', line: 1, end: 1 }, errors }; const root = block(l.indent), more = skip();
    if (more && !/^(?:---|\.\.\.)/.test(bare(more))) { good(more); fail(more.n, more.indent < l.indent || root.t !== 'map' ? T('This line stands further out than the first one', 'Αυτή η γραμμή είναι πιο έξω από την πρώτη') : T('This line does not stand under any of the lines above', 'Αυτή η γραμμή δεν στέκεται κάτω από καμία από τις προηγούμενες')); } return { root, errors, more: more ? more.n : 0 };
  } catch (e) { if (!e.text) throw e; return { root: null, errors: [{ line: e.line, text: e.text, stop: true }, ...errors] }; }
}
/** The item of a map with this key, its node, its text, or everything in it as [[key, text]]. */
export const item = (node, key) => (node?.t === 'map' ? node.items.find(x => x.key === key) : undefined), get = (node, key) => item(node, key)?.node, str = node => (node?.t === 'text' ? node.v.trim() : '');
export const list = node => (node?.t === 'list' ? node.items : node?.t === 'text' ? [node] : []), keys = node => (node?.t === 'map' ? node.items : []);
/** The same as plain values, for the tests: every text stays a text. */
export const plain = n => (!n || n.t === 'none' ? null : n.t === 'text' ? n.v : n.t === 'list' ? n.items.map(plain) : Object.fromEntries(n.items.map(x => [x.key, plain(x.node)])));
