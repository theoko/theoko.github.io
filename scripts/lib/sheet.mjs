// Reads the tables of an Excel file (.xlsx) that is already in memory. Only what the collectors need: the names of the sheets, and the cells with their text, number or date.
import zlib from 'node:zlib';

/** The files inside a zip, as a function that unpacks one by its name. Its names are in .names. Without zip64 and passwords, which such files do not have. */
export function unzip(buf) {
  let end = buf.length - 22; while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--; if (end < 0) throw Error('not a zip file');
  const files = new Map(); let at = buf.readUInt32LE(end + 16);
  for (let i = buf.readUInt16LE(end + 10); i > 0 && buf.readUInt32LE(at) === 0x02014b50; i--) { const [name, extra, note] = [28, 30, 32].map(o => buf.readUInt16LE(at + o)); files.set(buf.toString('utf8', at + 46, at + 46 + name), { how: buf.readUInt16LE(at + 10), size: buf.readUInt32LE(at + 20), from: buf.readUInt32LE(at + 42) }); at += 46 + name + extra + note; }
  const open = name => { const f = files.get(name.replace(/^\//, '')); if (!f) return null; const s = f.from + 30 + buf.readUInt16LE(f.from + 26) + buf.readUInt16LE(f.from + 28), b = buf.subarray(s, s + f.size); return (f.how ? zlib.inflateRawSync(b) : b).toString('utf8'); };
  open.names = [...files.keys()]; return open;
}
const said = s => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(amp|lt|gt|quot|apos));/gi, (_, d, x, n) => (n ? { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[n.toLowerCase()] : String.fromCodePoint(d ? +d : parseInt(x, 16)))), words = x => [...x.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m => said(m[1])).join(''), attr = (tag, name) => said(new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(tag)?.[1] || '');
/** Column letters as a number: A is 0. */
export const column = ref => [...ref.replace(/\d+$/, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
/** A day as Excel counts it, from the end of 1899, as “2026-12-14”. Empty for anything that is no day of our time. */
export const dayOfSerial = n => (Number.isFinite(n) && n > 20000 && n < 80000 ? new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 864e5).toISOString().slice(0, 10) : '');
/** { names, rows(name) }. rows gives each row as an array with holes: a number for a number, text for the rest. */
export function workbook(buf) {
  const file = unzip(buf), book = file('xl/workbook.xml'), links = file('xl/_rels/workbook.xml.rels'); if (!book || !links) throw Error('not an Excel file');
  const to = new Map([...links.matchAll(/<Relationship\s([^>]*?)\/?>/g)].map(m => [attr(m[1], 'Id'), attr(m[1], 'Target')])), sheets = new Map([...book.matchAll(/<sheet\s([^>]*?)\/?>/g)].map(m => [attr(m[1], 'name').trim(), to.get(attr(m[1], 'r:id'))])); let shared = null;
  const text = i => { shared ??= [...(file('xl/sharedStrings.xml') || '').matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map(m => words(m[1] || '')); return shared[i] ?? ''; };
  return { names: [...sheets.keys()], rows(name) {
    const path = sheets.get(name), xml = path && file(path.startsWith('/') ? path : `xl/${path}`); if (!xml) throw Error(`no sheet “${name}”`); const out = [];
    for (const [, row] of xml.matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) { const l = []; for (const [, tag, body] of (row || '').matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) { const kind = attr(tag, 't'), v = /<v[^>]*>([\s\S]*?)<\/v>/.exec(body || '')?.[1]; const x = kind === 's' ? text(+v) : kind === 'inlineStr' ? words(body || '') : v === undefined ? '' : kind === 'str' || kind === 'e' || kind === 'd' ? said(v) : +v; if (x !== '') l[column(attr(tag, 'r'))] = x; } out.push(l); }
    return out;
  } };
}
