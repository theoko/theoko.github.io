// Daily closes of every listed share, and of every other one in the SEC's lists of prices, which hold only some of them and are weeks old.
// Writes data/backtest/live.json, once a day after the close steps-live.json with the largest moves, and weekly/ with a year of weekly closes when a week is over. Too few answers: it writes nothing and says so.
//   node scripts/closes.mjs [--minutes 30]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARTS, gauge } from '../stock-trends/gauge.js';
import { movement } from '../stock-trends/puts.js';
import { symbolOf } from '../stock-trends/market.js'; import { leaps } from '../stock-trends/results.js';
import { chartCloses, yahooNames } from '../stock-trends/prices.js'; import { letterOf } from '../stock-trends/year.js';
import { pool } from './lib/net.mjs';

const DATA = fileURLToPath(new URL('../data', import.meta.url));
const YEAR = 253, SHARE = 0.8, ENOUGH = 0.7, LOT = 20, REST = 50 * 60e3;
/** Raised when the rules of this file change, so that the files are written again at once and not only when the market moves. */
const RULES = 2;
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

/** The last days of the weeks that are over: those of the SEC's yearly files and every fifth trading day after them, as many as the files have. cal: trading days, done: the last one that is over. Null when the calendar does not reach back to them. */
export function weekEnds(sec, cal, done) {
  const from = cal.indexOf(sec.at(-1)), out = [...sec]; if (from < 0) return null;
  for (let i = from + 5; i < cal.length && cal[i] <= done; i += 5) out.push(cal[i]);
  return out.slice(-sec.length);
}
/** The last close of each week, 0 where there is none, and how many trading days before the end of its week it was, as in year.js. a: a close for each day of the calendar, 0 where there is none. ends: the places of the last days of the weeks in it. */
export function weekRow(a, ends) {
  const v = [], b = []; let before = -1;
  for (const x of ends) {
    const from = Math.max(before, x - 5); let k = x; while (k > from && !(a[k] > 0)) k--;
    v.push(k > from ? r4(a[k]) : 0); b.push(k > from ? x - k : '-'); before = x;
  }
  return { v, b: b.join('') };
}
/**
 * The row of a week chart next to the one that is on file for the same weeks. On the day after a trading day Yahoo leaves out the close of some shares, others in each answer, and a week that is over would then jump back to the price of the day before.
 * So the price nearer to the end of its week stays, as long as all the others are the same. After a split they are not, and the new row counts alone.
 */
export function steady(row, was) {
  if (!was?.v || was.v.length !== row.v.length) return row; const late = c => (c === '-' || c === undefined ? 9 : +c);
  if (row.v.some((p, i) => late(row.b[i]) === late(was.b[i]) && p !== was.v[i])) return row; const old = row.v.map((p, i) => late(was.b[i]) < late(row.b[i]));
  return old.some(Boolean) ? { v: row.v.map((p, i) => (old[i] ? was.v[i] : p)), b: [...row.b].map((c, i) => (old[i] ? was.b[i] : c)).join('') } : row;
}
/** The row of a share that gave no answer: what is on file, moved to these weeks, and for a week that has ended since the last price that is known. book: the file that is there, last: { day, price } or null. cal: trading days. */
export function carried(k, book, weeks, last, cal) {
  if (!book?.v?.[k]) return null; const v = [], b = [...weeks].map((d, w) => {
    const i = book.weeks.indexOf(d); if (i >= 0) { v.push(book.v[k][i]); return book.b[k][i]; }
    const away = last && last.day <= d && !(last.day <= weeks[w - 1]) ? cal.indexOf(d) - cal.indexOf(last.day) : -1; v.push(away >= 0 && away < 5 && cal.includes(last.day) ? r4(last.price) : 0); return v.at(-1) ? String(away) : '-';
  }).join(''); return v.some(Boolean) ? { v, b } : null;
}
/** One share in live.json: [yearly movement in %, last price, trading days since it, lowest, highest]. The movement is null when the prices are too few to tell and 0 when the price hardly moves, as with a fund of short government bonds. */
export function entry(a) {
  const x = movement(a), all = a.filter(p => p > 0); if (!all.length) return null; const last = a.findLastIndex(p => p > 0);
  return [!x ? null : x.vol <= 0.02 ? 0 : Math.max(1, Math.round(x.vol * 100)), r5(a[last]), a.length - 1 - last, r5(Math.min(...all)), r5(Math.max(...all))];
}

export async function collect({ data = DATA, fetch: given, minutes = 30, now = Date.now() } = {}) {
  const ask = given || globalThis.fetch;
  const at = f => path.join(data, f), until = Date.now() + minutes * 60e3;
  const read = f => { try { return JSON.parse(fs.readFileSync(at(f), 'utf8')); } catch { return null; } };
  const sec = read('backtest/gauge.json'), was = read('backtest/moves.json'), old = read('backtest/live.json');
  if (!sec?.v || !was?.v) return { ok: false, reason: 'the SEC files are missing' };
  const letters = (fs.existsSync(at('backtest/year')) ? fs.readdirSync(at('backtest/year')) : []).filter(f => /^[A-Z]\.json$/.test(f)).sort().map(f => ({ f, sec: read(`backtest/year/${f}`), old: read(`backtest/weekly/${f}`) })).filter(x => x.sec?.weeks?.length && x.sec.v);
  // The page takes the weekly closes only when they follow the newest lists of the SEC, so after a new list they do not wait.
  if (old?.all && old.rules === RULES && now - Date.parse(old.updated) < REST && letters.every(x => x.old?.after === x.sec.weeks.at(-1))) return { ok: true, reason: 'collected less than an hour ago' };

  // One request holds at most 20 shares. A Map from the name of a share to its closes, without the names Yahoo does not know. undefined: no answer, and `why` says what came instead.
  let why = '';
  const get = async (names, tries = 3) => {
    const url = `https://query1.finance.yahoo.com/v7/finance/spark?interval=1d&range=2y&symbols=${names.map(encodeURIComponent).join(',')}`;
    for (let i = 0; i < tries; i++) {
      try {
        const r = await ask(url, { headers: { 'user-agent': 'static-site-data-refresh/1.0' }, signal: AbortSignal.timeout(30000) });
        if (r.ok) return new Map(((await r.json()).spark?.result || []).map(x => [x.symbol, chartCloses({ chart: { result: x.response } })]));
        why = `HTTP ${r.status}`; if (r.status === 404) return new Map();
        if (r.status !== 429 && r.status < 500) return undefined;
      } catch (e) { why = e.name === 'TimeoutError' ? 'no answer in 30 seconds' : e.message; }
      if (i < tries - 1) await wait(2000 * 2 ** i);
    }
    return undefined;
  };

  // Without the days on which the exchange traded nothing here means anything, so this one is asked for longer than the others.
  const spy = (await get(['SPY'], 5))?.get('SPY');
  if (!spy || spy.size < YEAR) return { ok: false, reason: `no market calendar: ${spy ? `only ${spy.size} days` : why || 'SPY is missing in the answer'}` };
  const cal = [...spy.keys()].sort(), days = cal.slice(-YEAR), day = days.at(-1), close = r5(spy.get(day)), done = closedBy(now);
  // At night Yahoo's calendar can lack the day that is already here. That answer is the older one.
  if (old?.all && day < old.day && now - Date.parse(old.updated) < 3 * 864e5) return { ok: true, reason: `the answer ends on ${day}, and the prices to ${old.day} are here` };
  // The largest steps only from days that are over: a price of the middle of the day would change them every hour.
  const over = cal.filter(d => d <= done).slice(-257), stepped = read('backtest/steps-live.json')?.dates?.at(-1) === over.at(-1);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), written = letters.every(x => { const weeks = weekEnds(x.sec.weeks, cal, done); return !weeks || (x.old?.after === x.sec.weeks.at(-1) && same(x.old.weeks, weeks)); });
  if (old?.day === day && old.spy === close && old.all && old.rules === RULES && stepped && written) return { ok: true, reason: 'nothing moved' };

  const listed = new Map((read('stock-trends/tickers.json') || []).map(x => [symbolOf(x[0]), x[0]]).filter(x => x[0]));
  // The listed ones first: when the time runs out, the others wait.
  const keys = [...new Set([...listed.keys(), ...Object.keys(sec.v), ...Object.keys(was.v)])], v = {}, g = {}, row = m => Float64Array.from(cal, d => m.get(d) || 0), found = new Map([['SPY', row(spy)]]), mute = new Set();
  // First every share under its likeliest name, then the ones Yahoo does not know under their other names.
  let todo = keys.filter(k => k !== 'SPY').map(k => ({ k, names: yahooNames(k, listed.get(k) || sec.good?.[k]?.[0]) })), silent = 0;
  while (todo.length) {
    const names = [...new Set(todo.map(x => x.names[0]))], lots = [], said = new Map();
    for (let i = 0; i < names.length; i += LOT) lots.push(names.slice(i, i + LOT));
    await pool(lots, 6, async lot => { const m = await get(lot); if (m) for (const n of lot) said.set(n, m.get(n)?.size ? row(m.get(n)) : null); }, until);
    silent += names.length - said.size;
    for (const x of todo) if (said.get(x.names[0])) found.set(x.k, said.get(x.names[0])); else if (!said.has(x.names[0])) mute.add(x.k);
    todo = todo.filter(x => said.has(x.names[0]) && !found.has(x.k) && x.names.length > 1).map(x => ({ k: x.k, names: x.names.slice(1) }));
  }
  for (const k of keys) {
    const a = found.get(k)?.slice(-YEAR), x = a && entry(a);
    if (!x) continue;
    v[k] = x;
    const q = (x[0] > 0 || (x[0] === null && movement(a, 60)?.vol > 0.02)) && gauge(a); // a share too new for its movement of a year can have a number
    if (q) g[k] = [q.score, ...Object.keys(PARTS).map(p => (q[p] == null ? null : Math.round(q[p]))), r5(q.price), pc(q.off), pc(q.below)];
  }

  const part = (n, o) => Object.keys(o).filter(k => Object.hasOwn(n, k)).length / Object.keys(o).length;
  const a = part(g, sec.v), b = part(v, was.v);
  const has = [...listed.keys()].filter(k => v[k]).length, said = `${Object.keys(g).length} numbers (${Math.round(a * 100)}% of the SEC's), ${Object.keys(v).length} prices (${Math.round(b * 100)}%), ${has} of the ${listed.size} listed shares, ${silent} names without an answer, to ${day}`;
  if (!(a >= SHARE && b >= SHARE)) return { ok: false, reason: `too few answers: ${said}${why ? `, the last trouble was ${why}` : ''}` };
  // A share that got no answer this time keeps its last price with its day, and its number for as long as a number may be old.
  const aged = old?.moves?.v && days.includes(old.day) ? days.length - 1 - days.indexOf(old.day) : -1;
  for (const k of mute) {
    const x = !v[k] && aged >= 0 && aged < days.length && old.moves.v[k]; if (!x) continue;
    v[k] = [x[0], x[1], x[2] + aged, x[3], x[4]]; if (x[2] + aged <= 5 && old.gauge?.v?.[k]) g[k] = old.gauge.v[k];
  }
  const sort = o => Object.fromEntries(Object.entries(o).sort((x, y) => (x[0] < y[0] ? -1 : 1))), stamp = new Date(now).toISOString().slice(0, 16) + 'Z', place = new Map(cal.map((d, i) => [d, i]));
  const write = (f, o) => { const to = at(f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to + '.tmp', JSON.stringify(o)); fs.renameSync(to + '.tmp', to); };
  if (!stepped) {
    const l = {};
    for (const t of Object.keys(v)) { const x = found.has(t) && leaps(found.get(t).slice(place.get(over[0]), place.get(over.at(-1)) + 1)); if (x) l[t] = x; }
    write('backtest/steps-live.json', { updated: stamp, source: 'Yahoo Finance', gaps: true, dates: over, v: sort(l) });
  }
  // A year of weekly closes for the chart. They stand still until the next week is over, a share is split or a new one is listed, so a file is written only then.
  const by = new Map(); for (const k of found.keys()) { const l = letterOf(k); by.set(l, [...(by.get(l) || []), k]); }
  let books = 0; for (const { f, sec: s, old: o } of letters) {
    const weeks = weekEnds(s.weeks, cal, done); if (!weeks) continue; const rows = {}, ends = weeks.map(d => cal.findLastIndex(y => y <= d)), kept = same(o?.weeks, weeks) ? o : null;
    for (const k of by.get(f[0]) || []) {
      const a = found.get(k), x = weekRow(a, ends); if (!x.v.some(Boolean)) continue; const theirs = s.v[k]?.slice(weeks.indexOf(s.weeks.at(-1)) === -1 ? 0 : weeks.length - 1 - weeks.indexOf(s.weeks.at(-1))).filter(Boolean).length || 0;
      // Of a share that was taken over, and of many preferred ones, Yahoo has only the newest prices. The year of the SEC says more then.
      if (x.v.filter(Boolean).length < ENOUGH * theirs) continue;
      // Only a listed share is sure to be the one that Yahoo shows under its name. Another one has to agree with the prices of the SEC.
      if (!listed.has(k) && !scaleOf((s.v[k] || []).map((p, w) => [a[place.get(s.weeks[w]) - (+s.b?.[k]?.[w] || 0)], p]))) continue;
      rows[k] = kept?.v[k] ? steady(x, { v: kept.v[k], b: kept.b[k] }) : x;
    }
    for (const k of mute) if (!rows[k] && letterOf(k) === f[0]) { const m = old?.moves?.v?.[k], x = carried(k, o, weeks, m ? { day: old.moves.days[old.moves.days.length - 1 - m[2]], price: m[1] } : null, cal); if (x) rows[k] = x; }
    const all = Object.entries(sort(rows)), v = Object.fromEntries(all.map(([k, x]) => [k, x.v])), b = Object.fromEntries(all.map(([k, x]) => [k, x.b]));
    if (kept && kept.after === s.weeks.at(-1) && same(kept.v, v) && same(kept.b, b)) continue;
    write(`backtest/weekly/${f}`, { updated: stamp, source: 'Yahoo Finance', after: s.weeks.at(-1), weeks, v, b }); books++;
  }
  write('backtest/live.json', { updated: stamp, day, source: 'Yahoo Finance', spy: close, index: days.map(d => r5(spy.get(d))), all: true, rules: RULES, steps: over.at(-1), gauge: { v: sort(g) }, moves: { days, v: sort(v) } });
  return { ok: true, reason: `${said}${books ? `, ${books} files with weekly closes` : ''}` };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--minutes'), r = await collect({ minutes: i > 0 ? +process.argv[i + 1] : 30 });
  console.log(`${process.env.GITHUB_ACTIONS ? `::${r.ok ? 'notice' : 'error'} title=closes::` : ''}${r.reason}`);
  if (!r.ok) process.exitCode = 1;
}
