#!/usr/bin/env node
// Writes to data/rates/index.json what the U.S. government pays for each length of time, the gap between ten years and two for each month since 1990, and unemployment next to it. `asked` is when the BLS last answered.
// From the daily par yield curve of the Treasury and the public data of the Bureau of Labor Statistics. Usage: node scripts/rates.mjs [--out data/rates] [--live]
// --live asks the Treasury only when a trading day is over whose yields are not here yet, and the Bureau of Labor Statistics only after 8:30 New York time while the last month is missing: it allows few questions a day.
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { expected, curveOf, daysOf } from '../stock-trends/curve.js'; import { newMonthDue, waiting } from '../stock-trends/readings.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/rates' }, live: { type: 'boolean', default: false } } }), file = path.join(a.out, 'index.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null, net = new Net({ ua: 'StockTrends/1.0', defaultPerSec: 1, retries: 2, timeout: 60000 });
const TABLE = 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/all/all?type=daily_treasury_yield_curve&_format=csv', JOBS = 'https://api.bls.gov/publicAPI/v1/timeseries/data/';
const yields = !(a.live && old?.now[0] >= expected()), work = !a.live || (!waiting(old?.tried, Date.now()) && (!old?.jobs?.length || newMonthDue(old.jobs.at(-1)[0], old.asked, Date.now())));
if (!yields && !work) { console.log(`The yields of ${old.now[0]} are here.`); process.exit(0); }
try {
  let c = old; if (yields) { const r = await net.get(TABLE); if (!r.ok) throw Error(`the Treasury: ${r.error || r.status}`); c = curveOf(daysOf(r.body)); } if (!c || c.gaps.length < 400 || c.gaps[0][0] > '1990-02') throw Error(`only ${c?.gaps.length || 0} months of yields`); if (old && c.now[0] < old.now[0]) throw Error(`the table ends at ${c.now[0]}, before the one that is here`);
  // Unemployment: ten years for each question at most. What is known stays, and only the last years are asked again: every January the seasonal numbers of up to five years are revised.
  let asked = old?.asked, none = false; const jobs = new Map(old?.jobs || []), last = new Date().getUTCFullYear(), from = jobs.size > 400 ? last - 5 : 1990;
  for (let y = from; work && y <= last; y += 10) {
    const q = await net.get(JOBS, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ seriesid: ['LNS14000000'], startyear: String(y), endyear: String(Math.min(last, y + 9)) }) }); let l; try { l = JSON.parse(q.body).Results.series[0].data; } catch { console.log('unemployment:', q.error || q.status || 'no answer', q.body.slice(0, 120)); none = true; continue; }
    asked = new Date().toISOString().slice(0, 16) + 'Z'; for (const x of l) if (/^M(0\d|1[0-2])$/.test(x.period) && Number.isFinite(+x.value)) jobs.set(`${x.year}-${x.period.slice(1)}`, +x.value);
  }
  const next = { now: c.now, ago: c.ago, gaps: c.gaps, jobs: [...jobs].sort((x, y) => (x[0] < y[0] ? -1 : 1)), ...(asked && { asked }), ...((none || (!work && old?.tried)) && { tried: none ? new Date().toISOString().slice(0, 16) + 'Z' : old.tried }) }; console.log(`${c.gaps.length} months to ${c.now[0]}, unemployment for ${jobs.size} months`);
  const { updated, ...was } = old || {}; if (JSON.stringify(next) !== JSON.stringify(was)) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', ...next }) + '\n'); }
  if (none && !a.live && !(Date.now() - Date.parse(asked || old?.updated) < 3 * 864e5)) throw Error(`the Bureau of Labor Statistics has not answered since ${asked || 'the start'}`);   // The yields are saved by now.
} catch (e) { console.log('rates:', e.message); process.exitCode = 1; }
