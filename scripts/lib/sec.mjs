// The SEC's zipped data sets: the list on a page, the download, and a table row by row.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process'; import { Net } from './net.mjs';
export function secFiles(tmp) {
  const net = new Net({ ua: ['static-site-data-refresh/1.0', process.env.SEC_CONTACT].filter(Boolean).join(' '), perSec: { 'www.sec.gov': 2 }, timeout: 300000 });
  const links = async (page, re) => { const r = await net.get(page); if (!r.ok) throw Error(`${page}: ${r.error}`); const l = new Map(); for (const m of r.body.matchAll(/href="([^"]+\.zip)"/g)) { const k = re.exec(m[1]); if (k && !l.has(k[1])) l.set(k[1], new URL(m[1], 'https://www.sec.gov').href); } return l; };
  const zip = async (url, name, maxBytes = 250e6) => { const r = await net.get(url, { binary: true, maxBytes }); if (!r.ok || !r.body.length) throw Error(`${name}: ${r.error || 'too large'}`); const p = path.join(tmp, name + '.zip'); fs.writeFileSync(p, r.body); return p; };
  const text = p => execFileSync('unzip', ['-p', p], { maxBuffer: 200e6 }).toString('latin1');
  /** Hands every row of a table to fn. The holdings table is too long for one string, so it is read as it unpacks. */
  async function each(p, name, want, fn) {
    const c = spawn('unzip', ['-p', p, '*' + name], { stdio: ['ignore', 'pipe', 'inherit'] }), closed = new Promise((ok, no) => { c.on('error', no); c.on('close', code => (code ? no(Error(`${name}: unzip ${code}`)) : ok())); }); let rest = '', cols = null, n = 0; c.stdout.setEncoding('utf8');
    const row = line => { const f = line.replace(/\r$/, '').split('\t'); if (!cols) { cols = want.map(w => f.indexOf(w)); if (cols.some(x => x < 0)) throw Error(`${name}: missing column ${want.filter((_, i) => cols[i] < 0)}`); return; } if (f.length < 2) return; const o = {}; for (let i = 0; i < want.length; i++) o[want[i]] = f[cols[i]] || ''; n++; fn(o); };
    for await (const chunk of c.stdout) { const l = (rest + chunk).split('\n'); rest = l.pop(); for (const x of l) row(x); } if (rest) row(rest); await closed; return n;
  }
  const all = async (p, name, want) => { const l = []; await each(p, name, want, x => l.push(x)); return l; };
  return { links, zip, text, each, all };
}
