// Daily closes of every share the page knows, newer than the SEC's lists.
// Writes data/backtest/live.json, and once a day after the close steps-live.json with the largest moves. Too few answers: it writes nothing and says so.
//   node scripts/closes.mjs [--minutes 30]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARTS, gauge } from '../stock-trends/gauge.js';
import { movement } from '../stock-trends/puts.js';
import { symbolOf } from '../stock-trends/market.js'; import { leaps } from '../stock-trends/results.js';
import { chartCloses, yahooNames } from '../stock-trends/prices.js';
import { pool } from './lib/net.mjs';

const DATA = fileURLToPath(new URL('../data', import.meta.url));
const YEAR = 253, SHARE = 0.8, LOT = 20, REST = 50 * 60e3;
const wait = ms => new Promise(r => setTimeout(r, ms));
const r5 = x => +x.toPrecision(5), r4 = x => +x.toPrecision(4), pc = x => Math.round(x * 1000) / 10;

/** The last day whose trading in New York is over, twenty minutes after the close. */
export function closedBy(now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value])), d = `${p.year}-${p.month}-${p.day}`;
  return `${p.hour}:${p.minute}` >= '16:20' ? d : new Date(Date.parse(d + 'T12:00Z') - 864e5).toISOString().slice(0, 10);
}

/** The middle of the last prices of a share, Yahoo's over the SEC's, or null when they do not agree: then it is another company. */
export function scaleOf(pairs) {
  const l = pairs.filter(([y, s]) => y > 0 && s > 0).slice(-3).map(([y, s]) => y / s).sort((a, b) => a - b);
  if (l.length < 2) return null;
  const mid = l[l.length >> 1];
  return l.filter(x => Math.abs(x / mid - 1) <= 0.12).length < 2 ? null : Math.abs(mid - 1) <= 0.12 ? 1 : mid;
}

/** The weeks after the last one of the SEC's yearly files, five trading days each, for preferYear() in prices.js. Null when there are none. */
// The SEC file can price its newest weeks after a split differently from the older ones. Then only the older ones are scaled:
// [factor, how many of the newest weeks are right already].
export function fitOf(pairs) {
  const known = pairs.map(([y, s], w) => [w, y / s]).filter(([, x]) => x > 0 && Number.isFinite(x));
  let at = known.length;
  while (at && Math.abs(known[at - 1][1] - 1) <= 0.12) at--;
  if (at && at < known.length) {
    const old = scaleOf(pairs.slice(0, known[at][0]));
    if (old && old !== 1) return [old, pairs.length - known[at][0]];
  }
  return scaleOf(pairs);
}
export function newWeeks(files, days, found) {
  const after = files[0]?.weeks.at(-1), from = days.indexOf(after);
  if (from < 0 || from === days.length - 1) return null;
  const left = days.length - 1 - from, n = Math.ceil(left / 5), v = {}, k = {};
  const ends = Array.from({ length: n }, (_, i) => Math.min(from + 5 * (i + 1), days.length - 1));
  for (const f of files) for (const t of Object.keys(f.v)) {
    const m = found.get(t);
    if (!m || f.weeks.at(-1) !== after) continue;
    const scale = fitOf(f.v[t].map((p, w) => [m.get(days[days.indexOf(f.weeks[w]) - (+f.b?.[t]?.[w] || 0)]), p]));
    const own = scale && ends.map(e => r4(m.get(days[e]) || 0));
    if (!own || !own.some(Boolean)) continue;
    v[t] = own;
    if (scale !== 1) k[t] = Array.isArray(scale) ? [r5(scale[0]), scale[1]] : r5(scale);
  }
  return { after, ends: ends.map(e => days[e]), back: n * 5 - left, v, k };
}

export async function collect({ data = DATA, fetch: given, minutes = 30, now = Date.now() } = {}) {
  const ask = given || globalThis.fetch;
  const at = f => path.join(data, f), until = Date.now() + minutes * 60e3;
  const read = f => { try { return JSON.parse(fs.readFileSync(at(f), 'utf8')); } catch { return null; } };
  const sec = read('backtest/gauge.json'), was = read('backtest/moves.json'), old = read('backtest/live.json');
  if (!sec?.v || !was?.v) return { ok: false, reason: 'the SEC files are missing' };
  if (old && now - Date.parse(old.updated) < REST) return { ok: true, reason: 'collected less than an hour ago' };

  // One request holds at most 20 shares. A Map from the name of a share to its closes, without the names Yahoo does not know. undefined: no answer.
  const get = async names => {
    const url = `https://query1.finance.yahoo.com/v7/finance/spark?interval=1d&range=2y&symbols=${names.map(encodeURIComponent).join(',')}`;
    for (let i = 0; i < 3; i++) {
      try {
        const r = await ask(url, { headers: { 'user-agent': 'static-site-data-refresh/1.0' }, signal: AbortSignal.timeout(30000) });
        if (r.ok) return new Map(((await r.json()).spark?.result || []).map(x => [x.symbol, chartCloses({ chart: { result: x.response } })]));
        if (r.status === 404) return new Map();
        if (r.status !== 429 && r.status < 500) return undefined;
      } catch { /* tried again */ }
      if (i < 2) await wait(2000 * 2 ** i);
    }
    return undefined;
  };

  const spy = (await get(['SPY']))?.get('SPY');
  if (!spy || spy.size < YEAR) return { ok: false, reason: 'no market calendar' };
  const days = [...spy.keys()].sort().slice(-YEAR), day = days.at(-1), close = r5(spy.get(day));
  const years = (fs.existsSync(at('backtest/year')) ? fs.readdirSync(at('backtest/year')) : []).filter(f => /^[A-Z]\.json$/.test(f)).sort().map(f => read(`backtest/year/${f}`)).filter(f => f?.weeks?.length && f.v);
  // The largest steps only from days that are over: a price of the middle of the day would change them every hour.
  const over = [...spy.keys()].sort().filter(d => d <= closedBy(now)).slice(-257), stepped = read('backtest/steps-live.json')?.dates?.at(-1) === over.at(-1);
  const start = years[0]?.weeks.at(-1), follows = old?.after === start;
  // A file written before the partial split still scales every SEC week with one factor. Write it again once, even when no price moved.
  const fitted = !old?.weeks || old.weeks.fit === 2;
  if (old?.day === day && old.spy === close && follows && stepped && fitted) return { ok: true, reason: 'nothing moved' };

  const listed = new Map((read('stock-trends/tickers.json') || []).map(x => [symbolOf(x[0]), x[0]]));
  const keys = [...new Set([...Object.keys(sec.v), ...Object.keys(was.v)])], v = {}, g = {}, found = new Map([['SPY', spy]]);
  // First every share under its likeliest name, then the ones Yahoo does not know under their other names.
  let todo = keys.filter(k => k !== 'SPY').map(k => ({ k, names: yahooNames(k, listed.get(k) || sec.good?.[k]?.[0]) })), silent = 0;
  while (todo.length) {
    const names = [...new Set(todo.map(x => x.names[0]))], lots = [], said = new Map();
    for (let i = 0; i < names.length; i += LOT) lots.push(names.slice(i, i + LOT));
    await pool(lots, 6, async lot => { const m = await get(lot); if (m) for (const n of lot) said.set(n, m.get(n) || null); }, until);
    silent += names.length - said.size;
    for (const x of todo) if (said.get(x.names[0])?.size) found.set(x.k, said.get(x.names[0]));
    todo = todo.filter(x => said.has(x.names[0]) && !found.has(x.k) && x.names.length > 1).map(x => ({ k: x.k, names: x.names.slice(1) }));
  }
  for (const k of keys) {
    const m = found.get(k);
    if (!m) continue;
    const a = days.map(d => m.get(d) || 0), x = movement(a);
    if (!x || x.price < 2 || x.vol <= 0.02 || x.vol >= 4) continue; // The bounds that the SEC's file has.
    v[k] = [Math.round(x.vol * 100), r5(x.price), a.length - 1 - x.last, r5(x.lo), r5(x.hi)];
    const q = gauge(a);
    if (q) g[k] = [q.score, ...Object.keys(PARTS).map(p => (q[p] == null ? null : Math.round(q[p]))), r5(q.price), pc(q.off), pc(q.below)];
  }

  const part = (n, o) => Object.keys(o).filter(k => Object.hasOwn(n, k)).length / Object.keys(o).length;
  const a = part(g, sec.v), b = part(v, was.v);
  const said = `${Object.keys(g).length} numbers (${Math.round(a * 100)}%), ${Object.keys(v).length} prices (${Math.round(b * 100)}%), ${silent} names without an answer, to ${day}`;
  if (!(a >= SHARE && b >= SHARE)) return { ok: false, reason: `too few answers: ${said}` };
  const weeks = newWeeks(years, days, found);
  const sort = o => Object.fromEntries(Object.entries(o).sort((x, y) => (x[0] < y[0] ? -1 : 1))), f = at('backtest/live.json');
  if (!stepped) {
    const l = {}, to = at('backtest/steps-live.json');
    for (const t of Object.keys(v)) { const x = leaps(over.map(d => found.get(t).get(d) || 0)); if (x) l[t] = x; }
    fs.writeFileSync(to + '.tmp', JSON.stringify({ updated: new Date(now).toISOString().slice(0, 16) + 'Z', source: 'Yahoo Finance', gaps: true, dates: over, v: sort(l) }));
    fs.renameSync(to + '.tmp', to);
  }
  fs.writeFileSync(f + '.tmp', JSON.stringify({
    updated: new Date(now).toISOString().slice(0, 16) + 'Z', day, source: 'Yahoo Finance', spy: close,
    ...(start && { after: start }), steps: over.at(-1), gauge: { v: sort(g) }, moves: { days, v: sort(v) }, ...(weeks && { weeks: { ...weeks, fit: 2, v: sort(weeks.v), k: sort(weeks.k) } }),
  }));
  fs.renameSync(f + '.tmp', f);
  return { ok: true, reason: `${said}${weeks ? `, ${Object.keys(weeks.v).length} shares with ${weeks.ends.length} newer weeks` : ''}` };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--minutes'), r = await collect({ minutes: i > 0 ? +process.argv[i + 1] : 30 });
  console.log(`${process.env.GITHUB_ACTIONS ? `::${r.ok ? 'notice' : 'error'} title=closes::` : ''}${r.reason}`);
  if (!r.ok) process.exitCode = 1;
}
