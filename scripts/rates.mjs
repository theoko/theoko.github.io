#!/usr/bin/env node
// Writes to data/rates/index.json what the U.S. government pays for each length of time, the gap between ten years and two for each month since 1990, and unemployment next to it.
// From the daily par yield curve of the Treasury and the public data of the Bureau of Labor Statistics. Usage: node scripts/rates.mjs [--out data/rates] [--live]
// --live asks only the Treasury, and only when a trading day is over whose yields are not here yet. The Bureau of Labor Statistics allows few questions a day, so the daily run asks it.
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { expected, curveOf, daysOf } from '../stock-trends/curve.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/rates' }, live: { type: 'boolean', default: false } } }), file = path.join(a.out, 'index.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null, net = new Net({ ua: 'StockTrends/1.0', defaultPerSec: 1, retries: 2, timeout: 60000 });
const TABLE = 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/all/all?type=daily_treasury_yield_curve&_format=csv', JOBS = 'https://api.bls.gov/publicAPI/v1/timeseries/data/';
if (a.live && old?.now[0] >= expected()) { console.log(`The yields of ${old.now[0]} are here.`); process.exit(0); }
try {
  const r = await net.get(TABLE); if (!r.ok) throw Error(`the Treasury: ${r.error || r.status}`); const c = curveOf(daysOf(r.body)); if (!c || c.gaps.length < 400 || c.gaps[0][0] > '1990-02') throw Error(`only ${c?.gaps.length || 0} months of yields`); if (old && c.now[0] < old.now[0]) throw Error(`the table ends at ${c.now[0]}, before the one that is here`);
  // Unemployment: ten years for each question at most. What is known stays, and only the last years are asked again: every January the seasonal numbers of up to five years are revised.
  const jobs = new Map(old?.jobs || []), last = new Date().getUTCFullYear(), from = jobs.size > 400 ? last - 5 : 1990;
  for (let y = from; !(a.live && jobs.size) && y <= last; y += 10) {
    const q = await net.get(JOBS, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ seriesid: ['LNS14000000'], startyear: String(y), endyear: String(Math.min(last, y + 9)) }) }); let l; try { l = JSON.parse(q.body).Results.series[0].data; } catch { console.log('unemployment:', q.error || q.status || 'no answer', q.body.slice(0, 120)); continue; }
    for (const x of l) if (/^M(0\d|1[0-2])$/.test(x.period) && Number.isFinite(+x.value)) jobs.set(`${x.year}-${x.period.slice(1)}`, +x.value);
  }
  const next = { now: c.now, ago: c.ago, gaps: c.gaps, jobs: [...jobs].sort((x, y) => (x[0] < y[0] ? -1 : 1)) }; console.log(`${c.gaps.length} months to ${c.now[0]}, unemployment for ${jobs.size} months`);
  const { updated, ...was } = old || {}; if (JSON.stringify(next) !== JSON.stringify(was)) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', ...next }) + '\n'); }
} catch (e) { console.log('rates:', e.message); process.exitCode = 1; }
