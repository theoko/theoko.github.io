// The frame of teddyOS in Node, for the tests that ask it something.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { page, probing, reading, seeing } from '../teddyos/box.js';

/** The script of the frame, with everything that the page puts into it, started like the browser does it. */
export async function frame() {
  const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8'), code = `${read('../teddyos/engine.js')}\n${read('../teddyos/topic.js')}\n${reading(read('../tsearch/pdf.js'), read('../tsearch/files.js'))}${seeing(read('../teddyos/photo.js'))}${probing(read('../teddyos/measure.js'), read('../teddyos/versus.js'), read('../teddyos/alike.js'), read('../teddyos/bills.js'), read('../teddyos/dates.js'))}`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frame-')), at = path.join(dir, 'inside.mjs'); fs.writeFileSync(at, /<script type="module">([\s\S]*)<\/script>/.exec(page(code))[1].replaceAll('<\\/script', '</script'));
  const { port1, port2 } = new MessageChannel(), old = globalThis.addEventListener, wait = new Map(); let n = 0; globalThis.addEventListener = (kind, f) => setTimeout(() => f({ ports: [port2] })); await new Promise((ok, no) => { port1.onmessage = ok; import(pathToFileURL(at)).catch(no); }); globalThis.addEventListener = old; port1.onmessage = ({ data: { id, told, value, error } }) => { if (told !== undefined) return; const w = wait.get(id); wait.delete(id); error ? w.no(new Error(error)) : w.ok(value); };
  return { ask: (job, ...args) => new Promise((ok, no) => { wait.set(++n, { ok, no }); port1.postMessage({ id: n, job, args }); }), close: () => { port1.close(); port2.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
}
