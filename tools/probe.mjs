// Temporary: how far the estimate of the next results day was from the day it came, for past quarters of a random sample.
import fs from 'node:fs'; import { Net, pool } from '../scripts/lib/net.mjs'; import { nextResults, quarters } from './following.mjs';
const t = JSON.parse(fs.readFileSync('data/stock-trends/tickers.json')), rows = Array.isArray(t) ? t : t.rows || Object.values(t)[0]; let seed = 20261222; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, ks = [...new Set(rows.map(x => x[1]))]; for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
const net = new Net({ ua: 'static-site-data-refresh/1.0', perSec: { 'data.sec.gov': 6 }, retries: 1 }), BIG = 'AAPL MSFT NVDA AMZN GOOGL META TSLA JPM V WMT XOM UNH JNJ PG MA HD COST KO PEP MRK ABBV CVX BAC ADBE CRM NFLX AMD INTC CSCO ORCL NKE DIS MCD PFE T VZ GS MS C CAT BA GE F GM UBER PLTR SBUX TGT LOW IBM'.split(' '), big = BIG.map(b => rows.find(r => r[0] === b)?.[1]).filter(Boolean);
async function run(name, list) {
  const errs = [], saids = []; let seen = 0, with10q = 0, none = 0, bad = 0;
  await pool(list, 6, async k => { const r = await net.get(`https://data.sec.gov/submissions/CIK${String(k).padStart(10, '0')}.json`, { maxBytes: 30e6 }); if (!r.ok) return void bad++; seen++; const a = JSON.parse(r.body), q = quarters(a).list; if (q.length < 2) return; with10q++;
    for (const x of q.slice(0, 4)) { const from = new Date(Date.parse(x.day) - 30 * 864e5).toISOString().slice(0, 10), e = nextResults(a, from); if (!e) { none++; continue; } const d = (Date.parse(x.day) - Date.parse(e.day)) / 864e5; errs.push(d); if (x.said) saids.push(d); } });
  const say = (l, n) => { const w = d => Math.round(l.filter(x => Math.abs(x) <= d).length / l.length * 100); console.log(name, n, 'estimates', l.length, 'same day', w(0) + '%', 'within 1', w(1) + '%', '3', w(3) + '%', '7', w(7) + '%', '14', w(14) + '%', 'median', [...l].sort((a, b) => a - b)[l.length >> 1]); };
  console.log(name, { asked: list.length, seen, bad, with10q, none }); say(errs, 'all'); if (saids.length) say(saids, 'told in an 8-K');
}
await run('large', big); await run('random', ks.slice(0, 500));
for (const b of ['AAPL', 'MSFT', 'JPM', 'NKE', 'COST']) { const k = rows.find(r => r[0] === b)[1], r = await net.get(`https://data.sec.gov/submissions/CIK${String(k).padStart(10, '0')}.json`, { maxBytes: 30e6 }), a = JSON.parse(r.body); console.log(b, JSON.stringify(nextResults(a, '2026-12-22')), JSON.stringify(quarters(a).list.slice(0, 6)), a.filings.recent.acceptanceDateTime[0]); }
process.exit(0);
