#!/usr/bin/env node
// Builds data/funds/index.json from the SEC's two newest Form 13F data sets: what every large fund owned at the end of the last two quarters.
// The SEC's fails-to-deliver files say which ticker belongs to which CUSIP number. It does nothing while there is no new data set.
// Usage: node --max-old-space-size=8192 scripts/funds.mjs [--out data/funds] [--force]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { secFiles } from './lib/sec.mjs';
import { isoDate } from '../stock-trends/backtest.js';
import { quarterOf, reports, Quarter, compare, packFunds, spelling } from '../stock-trends/funds.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/funds' }, force: { type: 'boolean', default: false } } });
const OUT = path.resolve(a.out), file = path.join(OUT, 'index.json'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'funds-')), { links, zip, text, each, all } = secFiles(tmp); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const sets = await links('https://www.sec.gov/data-research/sec-markets-data/form-13f-data-sets', /(\d{2}[a-z]{3}\d{4}-\d{2}[a-z]{3}\d{4})_form13f/i), fails = await links('https://www.sec.gov/data/foiadocsfailsdatahtm', /cnsfails(\d{6}[ab])/i);
const end = k => isoDate(k.split('-')[1].replace(/^(\d\d)([a-z]{3})(\d{4})$/i, '$1-$2-$3')), two = [...sets.keys()].sort((x, y) => (end(x) < end(y) ? -1 : 1)).slice(-2), hs = [...fails.keys()].sort().slice(-14);
if (two.length < 2 || hs.length < 10) throw Error('too few files listed');
const inputs = [...two, 'v3'].join(' '), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; if (old?.inputs === inputs && !a.force) { console.log('Nothing new.'); process.exit(0); }

try {
  const ticker = new Map(), spell = spelling(JSON.parse(fs.readFileSync('data/stock-trends/tickers.json', 'utf8')).map(x => x[0])); for (const k of hs) { const p = await zip(fails.get(k), k); for (const line of text(p).split('\n')) { const f = line.split('|'), t = f[2]?.replace(/[^A-Z]/g, ''); if (/^\d{8}$/.test(f[0]) && /^[0-9A-Z]{9}$/.test(f[1]) && /^[A-Z]{1,6}$/.test(t)) ticker.set(f[1], spell(t)); } fs.unlinkSync(p); }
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
