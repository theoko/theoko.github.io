#!/usr/bin/env node
// Lets Claude, or any other assistant that speaks the Model Context Protocol, ask a documentation: FastAPI, a public repository on GitHub, or folders of yours.
//   git clone --depth 1 https://github.com/theoko/theoko.github.io
//   claude mcp add --scope user supportbot -- node "$PWD/theoko.github.io/supportbot/mcp.mjs"
// Write folders with documents behind it to ask those as well, Markdown, reStructuredText, PDF, Word and more:  … supportbot/mcp.mjs ~/work/my-project/docs
// It talks over standard input and output, opens no port, writes no file and needs no package or key. The questions and your folders stay on
// this machine. Only when another repository is asked for, its files are downloaded from GitHub, and only the folders you name are read.
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { responder as respond, serve, started } from '../assets/lib/mcp.js';
import { ABOUT, asker } from './ask.js';
import { READS, documents, read } from './own.js';
import { PAGE, choose, pageOf } from './repo.js';

const INFO = { name: 'supportbot', title: 'supportbot', version: '4.32.0', websiteUrl: 'https://theoko.github.io/supportbot/' };
export const first = async () => JSON.parse(await readFile(new URL('../assets/vendor/fastapi-docs/docs.json', import.meta.url), 'utf8'));
/** The documents of a folder: { pages: its files of Markdown, reStructuredText, AsciiDoc and Jupyter as Markdown, more: the sections of PDF, Word and other documents, left, bad: [{ path, why }] }. Links to other places, hidden folders and installed packages are not followed. `kept` keeps what was read until the file changes. */
export async function pagesOf(folder, kept = new Map()) {
  const tree = []; const walk = async (dir, at) => { for (const f of await readdir(dir, { withFileTypes: true })) { const p = at ? `${at}/${f.name}` : f.name; if (f.isDirectory()) { if (!/^\.|^node_modules$/.test(f.name) && p.split('/').length < 12) await walk(path.join(dir, f.name), p); } else if (f.isFile() && (READS.test(f.name) || f.name === 'conf.py')) { const s = await stat(path.join(dir, f.name)); tree.push({ type: 'blob', path: p, size: s.size, at: s.mtimeMs }); } } }; await walk(folder, '');
  const { files, left } = choose(tree), other = documents(tree.filter(f => !PAGE.test(f.path) && !files.includes(f.path))), more = [], bad = [];
  for (const f of other.files) { let old = kept.get(f.path); if (old?.at !== f.at || old.size !== f.size) { old = { at: f.at, size: f.size }; try { old.sections = await read(f.path, new Uint8Array(await readFile(path.join(folder, f.path)))); } catch (e) { old.why = e.message || 'it cannot be read'; } kept.set(f.path, old); } if (old.why) bad.push({ path: f.path, why: old.why }); else more.push(...old.sections); }
  return { pages: await Promise.all(files.map(async p => pageOf(p, await readFile(path.join(folder, p), 'utf8')))), more, left: left + other.left, bad };
}
/** The folders of the command line with a short name each: that of the folder, or of the one above it when it is only called "docs". */
export function named(list) { const out = []; for (const given of list) { const at = path.resolve(given), base = path.basename(at), name = /^docs?$|^documentation$/i.test(base) ? path.basename(path.dirname(at)) || base : base; let n = name || 'folder', i = 2; while (n === 'fastapi' || out.some(x => x[0] === n)) n = `${name}-${i++}`; const kept = new Map(); out.push([n, () => pagesOf(at, kept), at]); } return out; }
export const responder = (ask, log) => respond({ info: INFO, about: ABOUT, tools: ask.tools, sorry: e => `${e.message.replace(/\.$/, '')}.` }, ask, log);

if (await started(import.meta.url)) {
  const say = x => process.stderr.write(`supportbot: ${x?.stack || x}\n`), folders = named(process.argv.slice(2)); for (const [name, , at] of folders) if (!(await stat(at).catch(() => null))?.isDirectory()) { say(`${at} is no folder, so “${name}” cannot be asked.`); process.exit(1); }
  await serve(responder(asker({ first, folders }), say));
}
