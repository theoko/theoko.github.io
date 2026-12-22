#!/usr/bin/env node
// Writes to data/valuation/index.json what all U.S. shares were worth in each quarter next to GDP and profits, from the Financial Accounts of the Federal Reserve. The release comes out four times a year.
// Usage: node scripts/valuation.mjs [--out data/valuation]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { SERIES, column, rowsOf } from '../stock-trends/value.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/valuation' } } }), file = path.join(a.out, 'index.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
const FROM = 'https://www.federalreserve.gov/releases/z1/current/z1_csv_files.zip', net = new Net({ ua: 'StockTrends/1.0', defaultPerSec: 1, retries: 2, timeout: 120000 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'z1-'));
try {
  const r = await net.get(FROM, { binary: true, maxBytes: 60e6 }); if (!r.ok || !r.body.length) throw Error(r.error || 'the file is empty');
  const zip = path.join(tmp, 'z1.zip'); fs.writeFileSync(zip, r.body); execFileSync('unzip', ['-q', '-j', zip, '*.csv', '-d', path.join(tmp, 'csv')]);
  // The numbers of the tables change now and then, the codes of the series do not. So every table is asked for its columns.
  const tables = fs.readdirSync(path.join(tmp, 'csv')).map(f => fs.readFileSync(path.join(tmp, 'csv', f), 'utf8')), found = {};
  for (const [k, code] of Object.entries(SERIES)) { const t = tables.find(t => t.slice(0, t.indexOf('\n')).split(',').some(x => x.replace(/"/g, '').trim() === code)); if (!t) throw Error(`no table has ${code}`); found[k] = column(t, code); }
  const rows = rowsOf(found), last = rows.at(-1); if (rows.length < 200) throw Error(`only ${rows.length} quarters`); if (old && last[0] < old.rows.at(-1)[0]) throw Error(`the release ends at ${last[0]}, before the one that is here`);
  console.log(`${rows.length} quarters, ${rows[0][0]} to ${last[0]}, shares at ${(100 * last[1] / last[2]).toFixed(0)}% of GDP`);
  if (JSON.stringify(rows) !== JSON.stringify(old?.rows)) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', rows }) + '\n'); }
} catch (e) { console.log('valuation:', e.message); process.exitCode = 1; } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
