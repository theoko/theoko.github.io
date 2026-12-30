#!/usr/bin/env node
// Writes data/contracts/30.json, 90.json and 365.json: the 100 largest contracts of the U.S. government that were signed or changed in the last 30, 90 and 365 days, for all agencies and for each of ten.
// Usage: node scripts/contracts.mjs [--out data/contracts] [--minutes 12]
// A file is written whole or not at all, so its date holds for every list in it. When one list does not come, the file of that period stays as it was.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { parseArgs } from 'node:util';
import { Net, pool } from './lib/net.mjs'; import { AGENCIES, PERIODS, SOURCE, pack, question, rowsOf } from '../stock-trends/contracts.js';
import { marketDay } from '../assets/lib/day.js';

/** post(body) gives { ok, status, error, body }. Returns the periods that were written and what went wrong. */
export async function collect({ out = 'data/contracts', now = Date.now(), until = Infinity, post }) {
  const done = [], wrong = [], day = n => marketDay(now - n * 864e5);
  for (const n of PERIODS) {
    const by = {}, from = day(n), to = day(0), miss = [];
    const got = await pool(['', ...AGENCIES], 3, async agency => {
      const r = await post(question({ from, to, agency }));
      try { if (!r.ok) throw new Error(r.error || `http_${r.status}`); const l = rowsOf(JSON.parse(r.body)); if (!l.length && !agency) throw new Error('no contract'); /* one agency can have none, such as Defense in the last 90 days */ by[agency] = pack(l); } catch (e) { miss.push(`${agency || 'all agencies'}: ${e.message}`); }
    }, until);
    if (!got.complete || miss.length) { wrong.push(`${n} days: ${miss.join(', ') || 'out of time'}`); continue; }
    fs.mkdirSync(out, { recursive: true }); const file = path.join(out, `${n}.json`), sorted = Object.fromEntries(['', ...AGENCIES].map(a => [a, by[a]]));
    fs.writeFileSync(file + '.tmp', JSON.stringify({ updated: new Date(now).toISOString().slice(0, 16) + 'Z', from, to, by: sorted }) + '\n'); fs.renameSync(file + '.tmp', file); done.push(n);
  }
  return { done, wrong };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/contracts' }, minutes: { type: 'string', default: '12' } } }), net = new Net({ defaultPerSec: 2, retries: 3, timeout: 60000 });
  const r = await collect({ out: a.out, until: Date.now() + a.minutes * 60000, post: body => net.get(SOURCE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) });
  console.log(`Written: ${r.done.map(n => `${n} days`).join(', ') || 'nothing'}`, JSON.stringify(net.stats)); for (const w of r.wrong) console.log(`${process.env.GITHUB_ACTIONS ? '::error title=contracts::' : ''}${w}`); if (r.wrong.length) process.exitCode = 1;
}
