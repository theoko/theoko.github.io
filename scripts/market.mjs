#!/usr/bin/env node
// Writes data/market/index.json: the Fed funds rate, consumer prices and who holds futures on the S&P 500, each with the time at which its source last answered.
// Usage: node scripts/market.mjs [--out data/market] [--live]
// --live asks only for what was asked some hours ago, for the runs that come all day. A source that does not answer keeps its last numbers with their time, so the page can see how old they are.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { BLS, CPI, FED, FUTURES, dueNow, fedOf, futuresOf, monthsOf } from '../stock-trends/readings.js';

const SOURCES = {
  fed: { name: 'the New York Fed', url: FED, read: fedOf, day: v => v.day },
  cpi: { name: 'consumer prices from the BLS', url: BLS + CPI, read: j => monthsOf(j).slice(-26), day: v => v.at(-1)[0] },
  futures: { name: 'futures from the CFTC', url: FUTURES, read: futuresOf, day: v => v.at(-1).day },
};
/** get(url) gives { ok, status, error, body }. Returns what was asked and what went wrong. An answer that ends before the one that is here counts as wrong. */
export async function collect({ out = 'data/market', live = false, now = Date.now(), get }) {
  const file = path.join(out, 'index.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}, next = { ...old }, asked = [], wrong = [], stamp = new Date(now).toISOString().slice(0, 16) + 'Z';
  await Promise.all(Object.entries(SOURCES).filter(([k]) => !live || dueNow(k, old[k], now)).map(async ([k, s]) => {
    asked.push(k); const r = await get(s.url);
    try { if (!r.ok) throw new Error(r.error || `http_${r.status}`); const v = s.read(JSON.parse(r.body)); if (old[k]?.v && s.day(v) < s.day(old[k].v)) throw new Error(`it ends at ${s.day(v)}, before the one that is here`); next[k] = { at: stamp, v }; } catch (e) { wrong.push(`${s.name}: ${e.message}`); if (k === 'cpi') next.cpi = { ...old.cpi, tried: stamp }; }
  }));
  if (JSON.stringify(next) !== JSON.stringify(old)) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(Object.fromEntries(['fed', 'cpi', 'futures'].filter(k => next[k]).map(k => [k, next[k]]))) + '\n'); fs.renameSync(file + '.tmp', file); }
  return { asked, wrong, now: Object.fromEntries(Object.keys(SOURCES).filter(k => next[k]?.v).map(k => [k, SOURCES[k].day(next[k].v)])) };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/market' }, live: { type: 'boolean', default: false } } }), net = new Net({ retries: a.live ? 1 : 3, timeout: 30000 });
  const r = await collect({ ...a, get: u => net.get(u) }); console.log(r.asked.length ? `Asked for ${r.asked.join(', ')}. Now here: ${JSON.stringify(r.now)}` : 'Nothing to ask for yet.');
  for (const w of r.wrong) console.log(`${process.env.GITHUB_ACTIONS ? '::warning title=market::' : ''}${w}`);
  // In the runs that come all day a source that is silent for once is no failure, the next run asks again.
  if (r.wrong.length && !a.live) process.exitCode = 1;
}
