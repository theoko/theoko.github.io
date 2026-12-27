// The place where your files are read: a frame that the browser has cut off from the network and from the rest of the page. In teddyOS the system does this with a namespace that has no network.
// The frame gets the files and the question through one channel, and gives back titles, the beginning of the text, and scores.
import { MONTHFIRST } from './shelf.js';

const INSIDE = `
let files = [], round = 0, race = 0, query = 0, lens = 0; const port = await new Promise(ok => addEventListener('message', e => ok(e.ports[0]), { once: true }));
const CODE = /\\.(?:m?js|ts|tsx|jsx|py|css|java|c|h|cpp|cs|go|rs|rb|php|sh|sql|json|xml|ya?ml|toml|lock|map|svg)$/i;
const jobs = {
  async take(list, told) { files = []; round++; race++; let bad = 0; for (let i = 0; i < list.length; i += 40) { files.push(...(await Promise.all(list.slice(i, i + 40).map(async f => { if (f.shut) return { name: f.name, path: f.path, file: f.file, head: '', shut: true }; if (paper(f.name, 0)) return { name: f.name, path: f.path, file: f.file, head: '', paper: true }; try { return { name: f.name, path: f.path, file: f.file, head: (await f.file.slice(0, 16000).text()).slice(0, 4000) }; } catch { bad++; return null; } }))).filter(Boolean)); told(Math.min(i + 40, list.length)); } return { read: files.length, bad, papers: files.filter(f => f.paper).length }; },
  // Documents such as PDF and Word take longer, so they are read after the folder is open, the small ones first. Another folder stops it.
  async papers(told) {
    const mine = ++round, l = files.filter(f => f.paper && f.text === undefined).sort((a, b) => a.file.size - b.file.size), bad = []; let done = 0;
    for (const f of l) { let text = '', pages = [], why = ''; try { ({ text, pages } = written((await readFile(f.path, new Uint8Array(await f.file.arrayBuffer()))).docs)); } catch (e) { why = e.message || 'it cannot be read'; } if (mine !== round) return null; Object.assign(f, { text, pages, why, head: text.slice(0, 4000) }); if (why) bad.push({ path: f.path, why }); told(++done); await new Promise(r => setTimeout(r)); }
    return { read: l.length - bad.length, bad };
  },
  search: (question, limit) => searchFiles(question, files, limit),
  // The search above knows the beginning of each file. This one reads the rest too, for as long as it is given.
  async deep(question, limit, seen, most) {
    const want = terms(question), out = [], known = new Set(seen), l = want.length ? files.filter(f => !f.shut && (f.paper ? (f.text || '').length : f.file.size) > 4000 && !known.has(f.path)) : [], end = Date.now() + most; let done = 0;
    for (; done < l.length && Date.now() < end; done += 20) await Promise.all(l.slice(done, done + 20).map(async f => { try { const x = within(want, f.paper ? f.text : await f.file.text()); if (x) out.push({ title: f.name, url: f.path, source: 'your files', page: pageAt(f.pages, x.line), ...x }); } catch { /* it is gone or cannot be read */ } }));
    return { results: out.sort((a, b) => b.words - a.words || b.times - a.times).slice(0, limit), read: Math.min(done, l.length), of: l.length };
  },
  async open(path, line = 0) {
    const f = files.find(x => x.path === path); if (!f) throw new Error('it is not there any more'); if (f.paper && f.text === undefined) throw new Error('it is still being read, try again in a moment'); if (f.why) throw new Error(f.why);
    if (line > 30) { const l = (f.paper ? f.text : await f.file.text()).split('\\n'), from = line - 15, text = l.slice(from - 1).join('\\n'); return { text: text.slice(0, 200000), more: text.length > 200000, from, page: pageAt(f.pages, from) }; } const text = f.paper ? f.text : await f.file.slice(0, 400000).text(); return { text: text.slice(0, 200000), more: f.file.size > 400000 && !f.paper || text.length > 200000, paper: f.paper };
  },
  // A new question stops the comparison of the last one.
  async same(paths, told) { const mine = ++race, l = new Set(paths), r = await copies(files.filter(f => l.has(f.path)), (done, of) => told({ done, of }), () => mine === race); return r && { bad: r.bad, sets: r.sets.map(s => ({ size: s.size, paths: s.files.map(f => f.path) })) }; },
  // Files about something, how long they are, and what they say is left to do. A new question stops these too.
  async about(words, first, most) { const mine = ++query, l = new Set(first), r = await about(words, [...files.filter(f => l.has(f.path)), ...files.filter(f => !l.has(f.path))], most, () => mine === query); return r; },
  async tally(paths, told) { const mine = ++query, l = new Set(paths); return tally(files.filter(f => l.has(f.path) && !f.shut), (done, of) => told({ done, of }), () => mine === query); },
  async todos(paths) { const mine = ++query, l = new Map(files.filter(f => !f.shut).map(f => [f.path, f])); return todos(paths.map(p => l.get(p)).filter(Boolean), 500, () => mine === query); },
  // When and where pictures and videos were taken. A new question stops it, and what was read stays.
  async shots(paths, told) { const mine = ++lens, l = new Set(paths); return shots(files.filter(f => l.has(f.path)), told, () => mine === lens); },
  // How long, how many pixels, and whether a file is what its name says. A new question stops these three.
  async gauges(paths, told) { const mine = ++lens, l = new Set(paths); return gauges(files.filter(f => l.has(f.path)), told, () => mine === lens); },
  async flaws(paths, told) { const mine = ++lens, l = new Set(paths); return flaws(files.filter(f => l.has(f.path)), told, () => mine === lens); },
  async looks(paths, told) { const mine = ++lens, l = new Set(paths); return looks(files.filter(f => l.has(f.path)), told, () => mine === lens); },
  // Two files or two folders against each other.
  async two(a, b) {
    const [f, g] = [a, b].map(p => files.find(x => x.path === p)); if (!f || !g) throw new Error('one of them is not there any more'); if (await twin(f.file, g.file)) return { same: true }; if (f.shut || g.shut) return { shut: true }; for (const x of [f, g]) { if (x.paper && x.text === undefined) throw new Error('a document is still being read, try again in a moment'); if (x.why) return { shut: true, why: x.why }; }
    const prose = Boolean(f.paper || g.paper); return { ...diff(...await Promise.all([f, g].map(x => (x.paper ? x.text : x.file.text()))), { prose }), prose };
  },
  async counts(path) { const f = files.find(x => x.path === path); if (!f || f.shut || (f.paper && f.why)) return null; if (f.paper && f.text === undefined) return { late: true }; return { page: f.paper ? f.pages.at(-1)?.[1] || 0 : 0, ...extent(f.paper ? f.text : await f.file.text()) }; },
  async sides(a, b, told) { const mine = ++race, inside = (d, not) => files.filter(f => f.path.startsWith(d + '/') && !(not.startsWith(d + '/') && f.path.startsWith(not + '/'))).map(f => ({ at: f.path.slice(d.length + 1), file: f.file })); return folders(inside(a, b), inside(b, a), (done, of) => told({ done, of }), () => mine === race); },
  // Addresses, numbers and links. With words, only those that stand beside them, in a file that is called so, or on the same card of an address book.
  async hunts(what, paths, words, told, most = 12000) {
    const mine = ++query, want = new Set(paths), l = files.filter(f => want.has(f.path) && !f.shut), about = words.length ? things(words) : null, by = new Map(), end = Date.now() + most; let done = 0, late = 0; if (about && !about.length) return { list: [], read: 0, of: 0, late: 0 };
    const near = (f, rows, line) => { if (!/\\.vcf$/i.test(f.name)) return rows.slice(Math.max(0, line - 2), line + 1).join('\\n'); let a = line - 1, b = line; while (a > 0 && !/^BEGIN:VCARD/i.test(rows[a])) a--; while (b < rows.length && !/^END:VCARD/i.test(rows[b])) b++; return rows.slice(a, b).join('\\n'); };
    for (; done < l.length && Date.now() < end; done += 20) { if (mine !== query) return null; told(done); await Promise.all(l.slice(done, done + 20).map(async f => {
      try { if (f.paper && f.text === undefined) { late++; return; } const text = f.paper ? f.text : await f.file.text(); let hits = hunt(what, text); if (!hits.length) return; if (about && !about.every(x => named(x, f.path))) { const rows = text.split('\\n'), left = about.filter(x => !named(x, f.path)), own = hits.filter(h => says(left, rows[h[1] - 1])); hits = own.length ? own : hits.filter(h => says(left, near(f, rows, h[1]))); }
        for (const [value, line, key] of hits) { const x = by.get(key) || (by.size < 5000 && by.set(key, { value, n: 0, at: [] }).get(key)); if (!x) continue; x.n++; if (x.at.length < 20 && x.at.at(-1)?.[0] !== f.path) x.at.push([f.path, line, pageAt(f.pages, line)]); } } catch { /* it is gone or cannot be read */ } })); }
    return { list: [...by.values()].sort((a, b) => b.at.length - a.at.length || b.n - a.n || a.value.localeCompare(b.value)), read: Math.min(done, l.length) - late, of: l.length, late };
  },
  // What bills, invoices and receipts say: how much, until when, of which day. What was read once stays with the file.
  async bills(paths, kinds, words, first, most, told) {
    const mine = ++query, want = new Set(paths), l = files.filter(f => want.has(f.path) && !f.shut), kind = kinds.map(k => things([k])), about = words.length ? things(words) : [], list = [], none = [], end = Date.now() + most; let done = 0, late = 0;
    const fits = (x, f, text) => named(x, f.path) || Boolean(says([x], text));
    for (; done < l.length && Date.now() < end; done += 20) { if (mine !== query) return null; told(done); await Promise.all(l.slice(done, done + 20).map(async f => {
      try { if (f.paper && f.text === undefined) { late++; return; } if (CODE.test(f.name)) return; if (f.why) { if (kind.some(k => named(k[0], f.path)) && about.every(x => named(x, f.path))) none.push(f.path); return; } const text = f.paper ? f.text : await f.file.text(), b = f.bill || (f.bill = bill(text, first)); const called = kind.some(k => named(k[0], f.path)); if (!b.sum && !b.due && !called) return; if (kind.length && !called && !kind.some(k => says(k, text))) return; if (!about.every(x => fits(x, f, text))) return; if (!kind.length && !b.paper && !b.due) return;
        if (!b.sum && called) none.push(f.path); if (b.sum || b.due) { let key = text.length; for (let i = 0; i < text.length; i++) key = Math.imul(key, 31) + text.charCodeAt(i) | 0; list.push({ path: f.path, ...b, key: text.length + ':' + key, page: b.sum ? pageAt(f.pages, b.sum.line) : 0, duePage: b.due ? pageAt(f.pages, b.due.line) : 0 }); } } catch { /* it is gone or cannot be read */ } })); }
    return { list, none: none.sort(), read: Math.min(done, l.length) - late, of: l.length, late };
  },
  // The days that files name and that lie ahead of today, and the last one before it. A paper that says that it was paid is not waited for.
  async dates(paths, words, today, first, most, told) {
    const mine = ++query, want = new Set(paths), l = files.filter(f => want.has(f.path) && !f.shut && !f.why && !CODE.test(f.name) && !/\\.log$/i.test(f.name)), about = words.length ? things(words) : [], list = [], end = Date.now() + most; let done = 0, late = 0, last = null; const paid = [];
    for (; done < l.length && Date.now() < end; done += 20) { if (mine !== query) return null; told(done); await Promise.all(l.slice(done, done + 20).map(async f => {
      try { if (f.paper && f.text === undefined) { late++; return; } let text = null; const all = async () => (text ??= f.paper ? f.text : await f.file.text()), days = f.days || (f.days = calls(f.name, await all(), f.file.lastModified, first)); if (!days.length) return;
        const left = about.filter(x => !named(x, f.path)), rows = left.length ? (await all()).split('\\n') : [], some = left.length && says(left, await all()), b = /\\.(?:ics|vcf)$/i.test(f.name) ? {} : f.bill || (f.bill = bill(await all(), first));
        for (const d of days) { const near = !left.length || says(left, d.text) ? 2 : Number(!/\\.(?:ics|vcf|csv)$/i.test(f.name) && Boolean(says(left, rows.slice(Math.max(0, d.line - 4), d.line + 2).join('\\n')))), x = { ...d, path: f.path, page: pageAt(f.pages, d.line), near }; if (!near && !some) continue; const due = b.due?.day === d.day; if (due && b.paid && !b.due.ends) { paid.push(d.day); continue; } if (due && b.sum) x.sum = b.sum;
          if (d.yearly || d.repeat || (d.until || d.day) >= today) { if (list.length < 5000) list.push(x); } else if (near && (!last || d.day > last.day)) last = x; } } catch { /* it is gone or cannot be read */ } })); }
    return { list, last, paid, read: Math.min(done, l.length) - late, of: l.length, late };
  },
  async out(address) { try { await fetch(address, { mode: 'no-cors', cache: 'no-store' }); return 'open'; } catch { return 'closed'; } },
};
port.onmessage = async ({ data: { id, job, args } }) => { try { port.postMessage({ id, value: await jobs[job](...args, n => port.postMessage({ id, told: n })) }); } catch (e) { port.postMessage({ id, error: e.message }); } }; port.postMessage({ ready: true });`;
const bare = s => s.replace(/^import [^;\n]*;[ \t]*$/gm, '').replace(/^export /gm, '');
/** The readers of documents from the texts of tsearch/pdf.js and tsearch/files.js. Each stands in a room of its own, because two files may use one name for different things. */
export const reading = (pdf, files) => `const { readFile } = (() => { const { readPdf } = (() => {\n${bare(pdf)}\nreturn { readPdf }; })();\n${bare(files)}\nreturn { readFile }; })();\n`;
/** Another file, in a room of its own as well, with the names that the frame asks it for. */
const apart = (text, names) => `const { ${names} } = (() => {\n${bare(text)}\nreturn { ${names} }; })();\n`;
/** photo.js, which finds when and where a picture was taken. */
export const seeing = photo => apart(photo, 'shots');
/** measure.js, versus.js, alike.js, bills.js and dates.js, which look inside a file for what its name does not say. */
export const probing = (measure, versus, alike, bills, dates) => apart(measure, 'gauges, flaws') + apart(versus, 'diff, twin, folders, hunt, extent') + apart(alike, 'looks') + apart(bills, 'bill, days') + apart(dates, 'calls');
/** The page inside the frame. `code` is the text of engine.js, of topic.js, of photo.js and of the readers, without anything that they would have to load. */
export const page = code => `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'"><script type="module">${(bare(code) + INSIDE).replace(/<\/(?=script)/gi, '<\\/')}</script>`;

export async function box(code) {
  const frame = document.createElement('iframe'); frame.setAttribute('sandbox', 'allow-scripts'); frame.hidden = true; frame.title = 'The part of teddyOS that reads your files'; frame.srcdoc = page(code); const { port1, port2 } = new MessageChannel(), wait = new Map(); let n = 0;
  await new Promise((ok, no) => { const late = setTimeout(() => no(new Error('the part that reads files did not start')), 10000); port1.onmessage = () => { clearTimeout(late); ok(); }; frame.onload = () => frame.contentWindow.postMessage('start', '*', [port2]); document.body.append(frame); });
  port1.onmessage = ({ data: { id, told, value, error } }) => { const w = wait.get(id); if (!w) return; if (told !== undefined) return w.said?.(told); wait.delete(id); error ? w.no(new Error(error)) : w.ok(value); };
  const ask = (job, args, said) => new Promise((ok, no) => { wait.set(++n, { ok, no, said }); port1.postMessage({ id: n, job, args }); });
  return { take: (list, said) => ask('take', [list], said), papers: said => ask('papers', [], said), search: (question, limit = 10) => ask('search', [question, limit]), deep: (question, seen, limit = 10, most = 8000) => ask('deep', [question, limit, seen, most]), open: (path, line = 0) => ask('open', [path, line]), out: address => ask('out', [address]), same: (paths, said) => ask('same', [paths], said), about: (words, first = [], most = 8000) => ask('about', [words, first, most]), tally: (paths, said) => ask('tally', [paths], said), todos: paths => ask('todos', [paths]), shots: (paths, said) => ask('shots', [paths], said),
    gauges: (paths, said) => ask('gauges', [paths], said), flaws: (paths, said) => ask('flaws', [paths], said), looks: (paths, said) => ask('looks', [paths], said), two: (a, b) => ask('two', [a, b]), sides: (a, b, said) => ask('sides', [a, b], said), counts: path => ask('counts', [path]), hunts: (what, paths, words, said) => ask('hunts', [what, paths, words], said),
    bills: (paths, kinds, words, most, said) => ask('bills', [paths, kinds, words, MONTHFIRST, most], said), dates: (paths, words, today, most, said) => ask('dates', [paths, words, today, MONTHFIRST, most], said) };
}
