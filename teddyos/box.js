// The place where your files are read: a frame that the browser has cut off from the network and from the rest of the page. In teddyOS the system does this with a namespace that has no network.
// The frame gets the files and the question through one channel, and gives back titles, the beginning of the text, and scores.
const INSIDE = `
let files = []; const port = await new Promise(ok => addEventListener('message', e => ok(e.ports[0]), { once: true }));
const jobs = {
  async take(list, told) { files = []; let bad = 0; for (let i = 0; i < list.length; i += 40) { files.push(...(await Promise.all(list.slice(i, i + 40).map(async f => { try { return { name: f.name, path: f.path, file: f.file, head: (await f.file.slice(0, 16000).text()).slice(0, 4000) }; } catch { bad++; return null; } }))).filter(Boolean)); told(Math.min(i + 40, list.length)); } return { read: files.length, bad }; },
  search: (question, limit) => searchFiles(question, files, limit),
  // The search above knows the beginning of each file. This one reads the rest too, for as long as it is given.
  async deep(question, limit, seen, most) {
    const want = terms(question), out = [], known = new Set(seen), l = want.length ? files.filter(f => f.file.size > 4000 && !known.has(f.path)) : [], end = Date.now() + most; let done = 0;
    for (; done < l.length && Date.now() < end; done += 20) await Promise.all(l.slice(done, done + 20).map(async f => { try { const x = within(want, await f.file.text()); if (x) out.push({ title: f.name, url: f.path, source: 'your files', ...x }); } catch { /* it is gone or cannot be read */ } }));
    return { results: out.sort((a, b) => b.words - a.words || b.times - a.times).slice(0, limit), read: Math.min(done, l.length), of: l.length };
  },
  async open(path, line = 0) { const f = files.find(x => x.path === path); if (!f) throw new Error('it is not there any more'); if (line > 30) { const l = (await f.file.text()).split('\\n'), from = line - 15, text = l.slice(from - 1).join('\\n'); return { text: text.slice(0, 200000), more: text.length > 200000, from }; } const text = await f.file.slice(0, 400000).text(); return { text: text.slice(0, 200000), more: f.file.size > 400000 || text.length > 200000 }; },
  async out(address) { try { await fetch(address, { mode: 'no-cors', cache: 'no-store' }); return 'open'; } catch { return 'closed'; } },
};
port.onmessage = async ({ data: { id, job, args } }) => { try { port.postMessage({ id, value: await jobs[job](...args, n => port.postMessage({ id, told: n })) }); } catch (e) { port.postMessage({ id, error: e.message }); } }; port.postMessage({ ready: true });`;
/** The page inside the frame. `engine` is the text of engine.js, without anything that it would have to load. */
export const page = engine => `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'"><script type="module">${(engine.replace(/^export /gm, '') + INSIDE).replace(/<\/(?=script)/gi, '<\\/')}</script>`;

export async function box(engine) {
  const frame = document.createElement('iframe'); frame.setAttribute('sandbox', 'allow-scripts'); frame.hidden = true; frame.title = 'The part of teddyOS that reads your files'; frame.srcdoc = page(engine); const { port1, port2 } = new MessageChannel(), wait = new Map(); let n = 0;
  await new Promise((ok, no) => { const late = setTimeout(() => no(new Error('the part that reads files did not start')), 10000); port1.onmessage = () => { clearTimeout(late); ok(); }; frame.onload = () => frame.contentWindow.postMessage('start', '*', [port2]); document.body.append(frame); });
  port1.onmessage = ({ data: { id, told, value, error } }) => { const w = wait.get(id); if (!w) return; if (told !== undefined) return w.said?.(told); wait.delete(id); error ? w.no(new Error(error)) : w.ok(value); };
  const ask = (job, args, said) => new Promise((ok, no) => { wait.set(++n, { ok, no, said }); port1.postMessage({ id: n, job, args }); });
  return { take: (list, said) => ask('take', [list], said), search: (question, limit = 10) => ask('search', [question, limit]), deep: (question, seen, limit = 10, most = 8000) => ask('deep', [question, limit, seen, most]), open: (path, line = 0) => ask('open', [path, line]), out: address => ask('out', [address]) };
}
