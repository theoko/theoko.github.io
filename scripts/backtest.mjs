#!/usr/bin/env node
// Builds data/backtest from two public SEC data sets: insider transactions (quarterly) and fails-to-deliver (twice a month), which prints closing prices.
// insiders.json holds the backtest, moves.json how much every share moved over the last year.
// It does nothing while neither has a new file. Usage: node scripts/backtest.mjs [--quarters 20] [--out data/backtest] [--force]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs';
import { tsv, purchases, Prices, outcomes, pick, curve, filled, pack, PRESETS, HOLDS, COST } from '../stock-trends/backtest.js';
import { Moves } from '../stock-trends/puts.js';
const { values: a } = parseArgs({ options: { quarters: { type: 'string', default: '20' }, out: { type: 'string', default: 'data/backtest' }, force: { type: 'boolean', default: false } } });
const net = new Net({ ua: ['static-site-data-refresh/1.0', process.env.SEC_CONTACT].filter(Boolean).join(' '), perSec: { 'www.sec.gov': 3 }, timeout: 120000 }), OUT = path.resolve(a.out), file = path.join(OUT, 'insiders.json');
const PAGES = { insiders: 'https://www.sec.gov/data-research/sec-markets-data/insider-transactions-data-sets', fails: 'https://www.sec.gov/data/foiadocsfailsdatahtm' };
const links = async (page, re) => { const r = await net.get(page); if (!r.ok) throw Error(`${page}: ${r.error}`); const l = new Map(); for (const m of r.body.matchAll(/href="([^"]+\.zip)"/g)) { const k = re.exec(m[1]); if (k && !l.has(k[1])) l.set(k[1], new URL(m[1], 'https://www.sec.gov').href); } return l; };
const quarter = await links(PAGES.insiders, /(\d{4}q[1-4])_form345/i), half = await links(PAGES.fails, /cnsfails(\d{6}[ab])/i);
const qs = [...quarter.keys()].sort().slice(-a.quarters), start = qs[0] && `${qs[0].slice(0, 4)}${String((qs[0].slice(5) - 1) * 3 + 1).padStart(2, '0')}a`, hs = [...half.keys()].sort().filter(k => k >= start);
console.log(`insider quarters ${qs.join(' ')}\nprice files ${hs[0]} to ${hs.at(-1)}, ${hs.length}`); if (qs.length < 4 || hs.length < 12) throw Error('too few files listed');
const inputs = [...qs, hs.at(-1), 'v7'].join(' '), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; if (old?.inputs === inputs && !a.force) { console.log('Nothing new.'); process.exit(0); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'backtest-'));
const zip = async (url, name) => { const r = await net.get(url, { binary: true, maxBytes: 80e6 }); if (!r.ok || !r.body.length) throw Error(`${name}: ${r.error || 'too large'}`); const p = path.join(tmp, name + '.zip'); fs.writeFileSync(p, r.body); return p; };
const member = (p, name) => execFileSync('unzip', name ? ['-p', '-C', p, name] : ['-p', p], { maxBuffer: 1200e6 }).toString('latin1');
try {
  let all = [];
  for (const q of qs) {
    const p = await zip(quarter.get(q), q), l = purchases({ submissions: tsv(member(p, 'SUBMISSION.tsv'), ['ACCESSION_NUMBER', 'FILING_DATE', 'DOCUMENT_TYPE', 'ISSUERNAME', 'ISSUERTRADINGSYMBOL']), owners: tsv(member(p, 'REPORTINGOWNER.tsv'), ['ACCESSION_NUMBER', 'RPTOWNERCIK', 'RPTOWNER_RELATIONSHIP', 'RPTOWNER_TITLE']), trades: tsv(member(p, 'NONDERIV_TRANS.tsv'), ['ACCESSION_NUMBER', 'SECURITY_TITLE', 'TRANS_CODE', 'TRANS_SHARES', 'TRANS_PRICEPERSHARE', 'TRANS_ACQUIRED_DISP_CD', 'TRANS_DATE', 'SHRS_OWND_FOLWNG_TRANS']) });
    fs.unlinkSync(p); all = all.concat(l); console.log(`${q}: ${l.length} company days with purchases of $100,000 or more`);
  }
  const prices = new Prices(new Set([...all.map(e => e.t), 'SPY', 'IWM'])), moves = new Moves(), year = new Set(hs.slice(-25));
  for (const k of hs) { const p = await zip(half.get(k), k), before = prices.dates.size, text = member(p); prices.add(text); if (year.has(k)) moves.add(text); fs.unlinkSync(p); if (prices.dates.size === before) throw Error(`${k}: no rows read`); }
  prices.done(); const index = {}, seen = {}; for (const t of ['SPY', 'IWM']) { const l = prices.index(t); seen[t] = l.filter(x => x).length; index[t] = [...filled(l)].map(x => Math.round(x * 100) / 100); }
  const { list, lost } = outcomes(all, prices); console.log(`${prices.days.length} trading days ${prices.days[0]} to ${prices.days.at(-1)}, SPY has ${seen.SPY}, IWM ${seen.IWM}. ${prices.symbols.size} symbols priced, ${prices.splits} splits put right, ${prices.odd} misprints dropped.\n${all.length} purchases, ${list.length} priced. Left out: ${lost.price} without a price, ${lost.mismatch} whose ticker is another company, ${lost.penny} under $1.`);
  const curves = {}; for (const [id, f] of Object.entries(PRESETS)) { const c = curve(pick(list, f)); if (!c) continue; curves[id] = { from: c.from, value: c.value.map(x => Math.round(x * 1e4) / 1e4), held: c.held }; console.log(`${id}: ${c.value.at(-1).toFixed(3)}, SPY ${(index.SPY.at(-1) / index.SPY[c.from]).toFixed(3)}, IWM ${(index.IWM.at(-1) / index.IWM[c.from]).toFixed(3)}, holds ${Math.round(c.held.reduce((x, y) => x + y, 0) / c.held.length)} on average`); }
  const wild = list.filter(e => e.r[1] != null).sort((x, y) => x.r[1] - y.r[1]); for (const e of [...wild.slice(0, 6), ...wild.slice(-6)]) { console.log(`check ${e.t} ${e.d} paid ${e.price.toFixed(2)}: ${[0, 1, 2, 5, 10, 21, 42, 63].map(k => e.a[e.i + k]?.toFixed(2)).join(' ')}`); }
  const mv = moves.done(), known = Object.keys(mv.v).length; const few = [...moves.by.values()].map(m => Math.max(...[...m.values()].map(x => x.size))); console.log(`prices per symbol: ${[1, 10, 20, 30, 40, 60, 100, 200].map(n => `${n}+ ${few.filter(x => x >= n).length}`).join(', ')}`); if (known < 1000) throw Error(`only ${known} shares with a year of prices`); console.log(`movement of ${known} shares, ${mv.days.join(' to ')}. ${['SPY', 'AAPL', 'KO', 'TSLA'].map(t => `${t} ${mv.v[t]?.join('/')}`).join(', ')}`);
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'moves.json.tmp'), JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', ...mv }) + '\n'); fs.renameSync(path.join(OUT, 'moves.json.tmp'), path.join(OUT, 'moves.json')); fs.writeFileSync(file + '.tmp', JSON.stringify({ inputs, updated: new Date().toISOString().slice(0, 16) + 'Z', filed: [all[0].d, all.at(-1).d], holds: HOLDS, cost: COST, days: prices.days, index, seen, splits: prices.splits, odd: prices.odd, names: Object.fromEntries(list.map(e => [e.t, e.c])), found: all.length, lost, curves, trades: list.map(pack) }) + '\n'); fs.renameSync(file + '.tmp', file);
  console.log(`wrote ${Math.round(fs.statSync(file).size / 1024)} KB`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
