// Turns a file into the text that read() of search.js takes: a web page or text as it is, a PDF and a Word document by the readers of tSearch, which load when such a file comes. Nothing leaves the browser.
const ending = name => (/\.([a-z\d]+)$/i.exec(name)?.[1] || '').toLowerCase(), FIGURE = /^\(?[$€£]?\s*\(?\s*(?:\d[\d,]*(?:\.\d+)?|[—–])\s*\)?\s*%?$/, ENDS = /[.!?:;]["'”’)]*$/;

/** The pages of a PDF as text with an empty line between paragraphs. A paragraph that goes on after the end of a page is one again, and so is the label of a table row that takes two lines. */
export function flow(pages) {
  const out = [], part = s => s && !s.includes('\t') && s.length < 160 && !ENDS.test(s), low = s => /^\p{Ll}/u.test(s); let open = false, half = false;
  for (const page of pages) page.forEach((b, i) => {
    const cells = b.text.includes('\t'), bare = cells && FIGURE.test(b.text.split('\t')[0]);
    if (cells && i > 0 && (bare || low(b.text)) && part(out.at(-1))) { let label = out.pop(); while (low(label) && part(out.at(-1))) label = `${out.pop()} ${label}`; out.push(label + (bare ? '\t' : ' ') + b.text); half = bare; open = false; return; }
    if (half && !cells && b.text.length < 60 && low(b.text) && !ENDS.test(b.text)) { out.push(out.pop().replace('\t', ` ${b.text}\t`)); half = false; return; }
    if (i === 0 && open && !b.head && !b.bold && !cells && /^["“(]?[\p{L}\d$]/u.test(b.text)) out.push(`${out.pop()} ${b.text}`); else out.push(b.text);
    half = false; open = !b.head && !b.bold && !cells && b.text.length > 60 && !ENDS.test(b.text) && !/^(?:part|item|note)\s/i.test(b.text);
  });
  return out.join('\n\n');
}
/** A Word document as text. The cells of a table row stand in one line with tabs between them. */
export function wordText(xml, letters) {
  const words = s => letters([...s.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(tab|br)\b[^>]*>/g)].map(m => (m[2] ? ' ' : m[1])).join('')).replace(/\s+/g, ' ').trim();
  return [...xml.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>|<w:p[ >][\s\S]*?<\/w:p>/g)].map(([s]) => (s.startsWith('<w:tr') ? [...s.matchAll(/<w:tc[ >][\s\S]*?<\/w:tc>/g)].map(([c]) => words(c)).filter(Boolean).join('\t') : words(s))).filter(Boolean).join('\n\n');
}
/** The text of a file. Fails with an Error whose message says why. Many PDFs write "fi" as one letter, and "benefit" would not be found in them. */
export async function textOf(name, bytes) {
  const kind = ending(name), head = String.fromCharCode(...bytes.subarray(0, 5));
  if (kind === 'pdf' || head === '%PDF-') { const { readPdf } = await import('../tsearch/pdf.js'); return flow((await readPdf(bytes, { cells: true })).pages).replace(/[\ufb00-\ufb06]/g, c => c.normalize('NFKC')); }
  if (kind === 'docx' || head.startsWith('PK\x03\x04')) { const { letters, unzip } = await import('../tsearch/files.js'), x = await unzip(bytes).text('word/document.xml'); if (!x) throw new Error('It is no Word document.'); return wordText(x, letters); }
  if (kind === 'doc' || head.startsWith('\xd0\xcf\x11\xe0')) throw new Error('An old Word file cannot be read here. Save it as .docx or as a PDF.');
  return new TextDecoder().decode(bytes);
}
