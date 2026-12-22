// RFC 4180-ish CSV: quoted fields, embedded commas/newlines, doubled quotes, CRLF, BOM. `sep` is another separator than the comma.
export function parseCsv(text, sep = ',') {
  const rows = []; let row = [], cur = '', q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
export function csvObjects(text) {
  const [head, ...rows] = parseCsv(text);
  if (!head) return [];
  return rows.map(r => Object.fromEntries(head.map((k, i) => [k.trim(), r[i] ?? ''])));
}
/** Cells that a spreadsheet would run as a formula are prefixed with an apostrophe. */
export function toCsv(rows) {
  const cell = v => {
    let s = v == null ? '' : String(v);
    if (typeof v === 'string' && /^[=+\-@\t]/.test(s) && !/^-?[\d.]+$/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return rows.map(r => r.map(cell).join(',')).join('\n') + '\n';
}
