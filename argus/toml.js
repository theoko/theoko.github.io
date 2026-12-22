// The part of TOML a manifest needs: tables, arrays of tables, dotted keys, strings, numbers, booleans and arrays. Errors carry the line number.
export function parseToml(src) {
  const root = {}; let cur = root, i = 0; const s = src.replace(/\r\n?/g, '\n');
  const line = () => s.slice(0, i).split('\n').length, die = m => { throw Object.assign(new Error(`Line ${line()}: ${m}`), { line: line() }); };
  const ws = nl => { for (;;) { const c = s[i]; if (c === ' ' || c === '\t' || (nl && c === '\n')) i++; else if (c === '#') { while (i < s.length && s[i] !== '\n') i++; } else break; } };
  const str = () => {
    const q = s[i]; if (s.startsWith(q.repeat(3), i)) { i += 3; if (s[i] === '\n') i++; const e = s.indexOf(q.repeat(3), i); if (e < 0) die('this text is never closed'); const t = s.slice(i, e); i = e + 3; return q === '"' ? unesc(t.replace(/\\\n\s*/g, '')) : t; }
    let t = ''; i++; while (s[i] !== q) { if (i >= s.length || s[i] === '\n') die('a closing quote is missing'); if (q === '"' && s[i] === '\\') t += s[i++]; t += s[i++]; } i++; return q === '"' ? unesc(t) : t;
  };
  const unesc = t => t.replace(/\\(u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|.)/g, (m, c) => { if (/^[uU]./.test(c)) return String.fromCodePoint(parseInt(c.slice(1), 16)); const o = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', b: '\b', f: '\f' }[c]; return o ?? die(`\\${c} is not a valid escape`); });
  const key = () => { const parts = []; for (;;) { ws(); if (s[i] === '"' || s[i] === "'") parts.push(str()); else { const m = s.slice(i).match(/^[A-Za-z0-9_-]+/); if (!m) die('a name is expected here'); parts.push(m[0]); i += m[0].length; } ws(); if (s[i] !== '.') return parts; i++; } };
  const value = () => {
    ws(); const c = s[i]; if (c === '"' || c === "'") return str();
    if (c === '[') { i++; const a = []; for (;;) { ws(true); if (s[i] === ']') { i++; return a; } if (i >= s.length) die('a closing ] is missing'); a.push(value()); ws(true); if (s[i] === ',') i++; else if (s[i] !== ']') die('a comma or ] is expected here'); } }
    if (c === '{') { i++; const o = {}; for (;;) { ws(); if (s[i] === '}') { i++; return o; } const k = key(); if (s[i] !== '=') die('= is expected here'); i++; put(o, k, value()); ws(); if (s[i] === ',') i++; else if (s[i] !== '}') die('a comma or } is expected here'); } }
    const m = s.slice(i).match(/^[^\s,\]}#]+/); if (!m) die('a value is missing'); const t = m[0]; let v; if (t === 'true') v = true; else if (t === 'false') v = false; else if (/^[+-]?(\d[\d_]*)(\.\d[\d_]*)?([eE][+-]?\d+)?$/.test(t)) v = Number(t.replace(/_/g, '')); else if (/^\d{4}-\d\d-\d\d/.test(t)) v = t; else die(`“${t.slice(0, 24)}” needs quotes`); i += t.length; return v;
  };
  const safe = k => (['__proto__', 'constructor', 'prototype'].includes(k) ? die(`${k} cannot be used as a name`) : k);
  const put = (o, path, v) => { for (const k of path.slice(0, -1)) { safe(k); o = o[k] ??= {}; if (typeof o !== 'object') die(`${k} already has a value`); } const k = safe(path.at(-1)); if (Object.hasOwn(o, k)) die(`${k} is set twice`); o[k] = v; };
  for (;;) {
    ws(true); if (i >= s.length) return root;
    if (s[i] === '[') { const many = s[i + 1] === '['; i += many ? 2 : 1; const p = key(); if (!s.startsWith(many ? ']]' : ']', i)) die('a closing ] is missing'); i += many ? 2 : 1; let o = root; p.forEach((k, n) => { safe(k); const last = n === p.length - 1; if (last && many) { const a = o[k] ??= []; if (!Array.isArray(a)) die(`${k} already has a value`); a.push(o = {}); } else { o = o[k] ??= {}; if (Array.isArray(o)) o = o.at(-1); if (typeof o !== 'object') die(`${k} already has a value`); } }); cur = o; }
    else { const p = key(); if (s[i] !== '=') die('= is expected after the name'); i++; put(cur, p, value()); }
    ws(); if (i < s.length && s[i] !== '\n') die('only one setting fits on a line');
  }
}
