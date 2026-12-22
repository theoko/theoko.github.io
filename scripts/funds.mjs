#!/usr/bin/env node
// Builds data/funds/index.json from the SEC's two newest Form 13F data sets: what every large fund owned at the end of the last two quarters.
// The SEC's fails-to-deliver files say which ticker belongs to which CUSIP number. It does nothing while there is no new data set.
// Usage: node --max-old-space-size=8192 scripts/funds.mjs [--out data/funds] [--force]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs';
import { isoDate } from '../stock-trends/backtest.js';
import { quarterOf, reports, Quarter, compare, packFunds, spelling } from '../stock-trends/funds.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/funds' }, force: { type: 'boolean', default: false } } });
const net = new Net({ ua: ['static-site-data-refresh/1.0', process.env.SEC_CONTACT].filter(Boolean).join(' '), perSec: { 'www.sec.gov': 2 }, timeout: 300000 }), OUT = path.resolve(a.out), file = path.join(OUT, 'index.json');
const links = async (page, re) => { const r = await net.get(page); if (!r.ok) throw Error(`${page}: ${r.error}`); const l = new Map(); for (const m of r.body.matchAll(/href="([^"]+\.zip)"/g)) { const k = re.exec(m[1]); if (k && !l.has(k[1])) l.set(k[1], new URL(m[1], 'https://www.sec.gov').href); } return l; };
const sets = await links('https://www.sec.gov/data-research/sec-markets-data/form-13f-data-sets', /(\d{2}[a-z]{3}\d{4}-\d{2}[a-z]{3}\d{4})_form13f/i), fails = await links('https://www.sec.gov/data/foiadocsfailsdatahtm', /cnsfails(\d{6}[ab])/i);
const end = k => isoDate(k.split('-')[1].replace(/^(\d\d)([a-z]{3})(\d{4})$/i, '$1-$2-$3')), two = [...sets.keys()].sort((x, y) => (end(x) < end(y) ? -1 : 1)).slice(-2), hs = [...fails.keys()].sort().slice(-14);
if (two.length < 2 || hs.length < 10) throw Error('too few files listed');
const inputs = [...two, 'v3'].join(' '), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; if (old?.inputs === inputs && !a.force) { console.log('Nothing new.'); process.exit(0); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'funds-'));
const zip = async (url, name) => { const r = await net.get(url, { binary: true, maxBytes: 250e6 }); if (!r.ok || !r.body.length) throw Error(`${name}: ${r.error || 'too large'}`); const p = path.join(tmp, name + '.zip'); fs.writeFileSync(p, r.body); return p; };
/** Hands every row of a table to fn. The holdings table is too long for one string, so it is read as it unpacks. */
async function each(p, name, want, fn) {
  const c = spawn('unzip', ['-p', p, '*' + name], { stdio: ['ignore', 'pipe', 'inherit'] }), closed = new Promise((ok, no) => { c.on('error', no); c.on('close', code => (code ? no(Error(`${name}: unzip ${code}`)) : ok())); }); let rest = '', cols = null, n = 0; c.stdout.setEncoding('utf8');
  const row = line => { const f = line.replace(/\r$/, '').split('\t'); if (!cols) { cols = want.map(w => f.indexOf(w)); if (cols.some(x => x < 0)) throw Error(`${name}: missing column ${want.filter((_, i) => cols[i] < 0)}`); return; } if (f.length < 2) return; const o = {}; for (let i = 0; i < want.length; i++) o[want[i]] = f[cols[i]] || ''; n++; fn(o); };
  for await (const chunk of c.stdout) { const l = (rest + chunk).split('\n'); rest = l.pop(); for (const x of l) row(x); } if (rest) row(rest); await closed; return n;
}
const all = async (p, name, want) => { const l = []; await each(p, name, want, x => l.push(x)); return l; };
try {
  const ticker = new Map(), spell = spelling(JSON.parse(fs.readFileSync('data/stock-trends/tickers.json', 'utf8')).map(x => x[0])); for (const k of hs) { const p = await zip(fails.get(k), k); for (const line of execFileSync('unzip', ['-p', p], { maxBuffer: 200e6 }).toString('latin1').split('\n')) { const f = line.split('|'), t = f[2]?.replace(/[^A-Z]/g, ''); if (/^\d{8}$/.test(f[0]) && /^[0-9A-Z]{9}$/.test(f[1]) && /^[A-Z]{1,6}$/.test(t)) ticker.set(f[1], spell(t)); } fs.unlinkSync(p); }
  console.log(`${ticker.size} numbers with a ticker, from ${hs[0]} to ${hs.at(-1)}`); const quarters = [], periods = [];
  for (const k of two) {
    const p = await zip(sets.get(k), k), submissions = await all(p, 'SUBMISSION.tsv', ['ACCESSION_NUMBER', 'FILING_DATE', 'SUBMISSIONTYPE', 'CIK', 'PERIODOFREPORT']), covers = await all(p, 'COVERPAGE.tsv', ['ACCESSION_NUMBER', 'AMENDMENTTYPE', 'FILINGMANAGER_NAME']), period = quarterOf(submissions), list = reports({ submissions, covers }, period), q = new Quarter(list, c => ticker.get(c) || c);
    const n = await each(p, 'INFOTABLE.tsv', ['ACCESSION_NUMBER', 'NAMEOFISSUER', 'TITLEOFCLASS', 'CUSIP', 'VALUE', 'SSHPRNAMT', 'SSHPRNAMTTYPE', 'PUTCALL'], x => q.add(x)); q.done(); fs.unlinkSync(p); quarters.push(q); periods.push(period);
    console.log(`${k}: quarter to ${period}, ${list.managers.length} managers, ${n} rows, ${q.rows} of shares, ${q.shares.size} different shares, ${q.odd} rows with an odd price dropped`);
  }
  if (!(periods[0] < periods[1]) || Date.parse(periods[1]) - Date.parse(periods[0]) > 100 * 864e5) throw Error(`the quarters ${periods.join(' and ')} do not follow each other`);
  const c = compare(...quarters), show = r => `${r.k} ${r.name}: ${r.all.own} own, ${r.all.opened} opened, ${r.all.closed} closed, pickers ${r.few.own}, +${r.few.opened} -${r.few.closed}`;
  console.log(`${c.managers} managers in both quarters, ${c.pickers} stock pickers, ${c.rows.length} shares kept\nsplits: ${c.splits.slice(0, 60).map(x => x.join(' ')).join(', ')}\n${c.rows.slice(0, 12).map(show).join('\n')}`);
  for (const x of c.known) console.log(`${x.label} (${x.name}): $${(x.value / 1e9).toFixed(1)}B in ${x.count}, ${x.hold.slice(0, 5).map(y => `${y.k} ${(100 * y.part).toFixed(0)}%`).join(', ')}`);
  if (c.managers < 3000 || c.rows.length < 1500 || c.known.length < 15) throw Error('far fewer managers or shares than expected, so nothing is saved');
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify({ inputs, updated: new Date().toISOString().slice(0, 16) + 'Z', quarters: periods, ...packFunds(c) }) + '\n'); fs.renameSync(file + '.tmp', file); console.log(`wrote ${Math.round(fs.statSync(file).size / 1024)} KB`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
