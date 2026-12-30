#!/usr/bin/env node
// Collects public filings into data/stock-trends. A finished day is read once, so a run only fetches what is missing.
// --live reads today's Form 4s and reports of large holders from EDGAR's latest-filings feed until the day's index is out, then replaces that partial file.
// Usage: node scripts/stock-trends.mjs [--days 30] [--minutes 45] [--live] [--only insiders,congress,lobbying,tickers,news] [--out data/stock-trends]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { parseArgs } from 'node:util';
import { Net, pool } from './lib/net.mjs'; import { lobbyYears, mayLack } from './lib/years.mjs'; import { answered, overdue, owing } from './lib/sources.mjs';
import { daysOf as briefs, feedXml, feedJson } from '../stock-trends/daily.js';
import { limits } from '../stock-trends/market.js';
import { BLOCK, BUYS_VERSION, offered, samePrice, silent } from '../stock-trends/deals.js'; import { SALES_VERSION, proceeds } from '../stock-trends/sales.js'; import { press as fitting } from '../stock-trends/press.js';
import { parseFormIndex, parseForm4, parseHolder, parseHouseIndex, parsePtr, PTR_VERSION, parseLobby, keepLobby, parseFeed, parseCurrent, isAd, headline } from '../stock-trends/parse.js';
import { marketDay } from '../assets/lib/day.js'; import { preferMoves } from '../stock-trends/prices.js';
const { values: a } = parseArgs({ options: { days: { type: 'string', default: '30' }, minutes: { type: 'string', default: '45' }, live: { type: 'boolean', default: false }, only: { type: 'string', default: 'insiders,congress,lobbying,tickers,news' }, out: { type: 'string', default: 'data/stock-trends' }, keep: { type: 'string', default: '45' } } });
if (a.live && !process.argv.some(x => x === '--only' || x.startsWith('--only='))) a.only = 'insiders,congress,lobbying,news';
const OUT = path.resolve(a.out), until = Date.now() + a.minutes * 60000, only = new Set(a.only.split(','));
// SEC asks automated clients to name a contact. Set the repository variable SEC_CONTACT to do that; nothing personal is sent otherwise.
const net = new Net({ ua: ['static-site-data-refresh/1.0', process.env.SEC_CONTACT].filter(Boolean).join(' '), perSec: { 'www.sec.gov': 7, 'disclosures-clerk.house.gov': 3, 'api.gdeltproject.org': 0.12, 'lda.gov': 0.24, 'lda.senate.gov': 0.24 } });
const read = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch { return null; } };
const write = (f, v) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p + '.tmp', JSON.stringify(v) + '\n'); fs.renameSync(p + '.tmp', p); };
const log = (...x) => console.log(...x), report = [], wrong = new Map();
/** A source that did not answer, or answered with something else than before. What is on file stays, and index.json says since when it is that old. */
const fault = (source, why) => { if (!wrong.has(source)) wrong.set(source, why); };
const day = (off = 0) => new Date(Date.now() - off * 864e5).toISOString().slice(0, 10);

const ARCHIVE = 'https://www.sec.gov/Archives/', indexes = new Map(), back = (d, n) => new Date(Date.parse(d + 'T12:00Z') - n * 864e5).toISOString().slice(0, 10);
/** One day of EDGAR's form index, read once. A holiday has none. */
let answers = 0, refused = 0;   // of the SEC's lists in this run
const formIndex = d => { if (!indexes.has(d)) indexes.set(d, net.get(`${ARCHIVE}edgar/daily-index/${d.slice(0, 4)}/QTR${Math.ceil(+d.slice(5, 7) / 3)}/form.${d.replace(/-/g, '')}.idx`).then(r => (r.ok ? answers++ : r.status === 403 && refused++, { ok: r.ok, status: r.status, error: r.error, list: r.ok ? parseFormIndex(r.body).filter(f => /^(4|424B\d|(SC|SCHEDULE) 13[DG](\/A)?)$/.test(f.form)) : [] }))); return indexes.get(d); };
const rowsOf = (p, u) => p.trades.filter(t => (t.code === 'P' ? t.value >= 1000 : t.value >= 100000)).map(t => ({ t: p.ticker, c: p.company, k: p.cik, o: p.owner, r: p.role, b: t.code === 'P' ? 1 : 0, d: t.date, s: t.shares, p: t.price, v: t.value, a: t.after, x: p.plan ? 1 : 0, w: t.way, u }));
/**
 * Trades whose filing says nothing about how they came about, against the prospectuses that the company filed in the days around them. Somebody who paid
 * the price of the offering to the cent bought in the offering; `q` keeps the prospectus. A seller gets that price or what the banks leave of it.
 */
async function offerings(filed, rows) {
  const open = rows.filter(r => silent(r) && r.k), by = new Map(), days = new Set(); let found = 0; if (!open.length) return 0;
  for (const r of open) for (let i = -1; i <= 6; i++) { const t = back(r.d || filed, i); if (new Date(t + 'T12:00Z').getUTCDay() % 6 && t <= filed && t > back(filed, 20)) days.add(t); }
  for (const d of days) for (const f of (await formIndex(d)).list) if (/^424B/.test(f.form)) by.set(f.cik, [...(by.get(f.cik) || []), f]);
  // A bank files prospectuses for notes by the hundred. They say nothing about its share.
  const some = [...new Set(open.map(r => r.k))].filter(k => by.has(k) && by.get(k).length <= 12);
  await pool(some, 4, async k => {
    const papers = [...new Map(by.get(k).map(f => [f.acc, f])).values()].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4);
    for (const f of papers) { const x = await net.get(ARCHIVE + f.path, { maxBytes: 60e6 }), prices = x.ok ? offered(x.body) : [], left = x.ok && open.some(r => r.k === k && !r.b) ? proceeds(x.body) : []; for (const r of open) if (r.k === k && silent(r) && samePrice(r.p, r.b ? prices : [...prices, ...left])) { r.w = 'o'; r.q = f.path.replace(/^edgar\/data\//, ''); found++; } }
  }, until);
  return found;
}
/**
 * Trades that were saved before their footnotes were read. Those filings are read once more, only for that: the side that lacks `w` is replaced, and the other one stays.
 * Large purchases without a word on how they came about are read again when their rule has changed. When the rules for sales have changed, the sales that they may judge in another way are read again too. A plan, taxes and an offering stay as they are.
 */
let salesRead = read('index.json')?.sales || 1, buysRead = read('index.json')?.buys || 1;
async function reread() {
  const stale = r => r.w == null || (!r.b && salesRead < SALES_VERSION && !/^[dto]$/.test(r.w)) || (r.b && buysRead < BUYS_VERSION && r.w === '' && r.v >= BLOCK); let late = false;
  const files = fs.existsSync(path.join(OUT, 'insiders')) ? fs.readdirSync(path.join(OUT, 'insiders')).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse() : []; let read1 = 0, failed = 0, offers = 0, same = 0;
  for (const f of files) {
    if (Date.now() > until) { report.push('edgar: out of time, next run reads the older footnotes'); late = true; break; }
    const rows = read(`insiders/${f}`) || [], lack = new Set(rows.filter(stale).map(r => r.u + r.b)), old = [...new Set(rows.filter(stale).map(r => r.u))]; if (!old.length) continue;
    const got = await pool(old, 6, async u => { const x = await net.get(`${ARCHIVE}edgar/data/${u}`), p = x.ok ? parseForm4(x.body) : null; return p && [u, rowsOf(p, u).filter(r => lack.has(u + r.b))]; }, until), now = new Map(got.results.filter(Boolean)), fresh = [...now.values()].flat();
    failed += old.length - now.size; read1 += now.size; if (!now.size) continue; offers += await offerings(f.slice(0, 10), fresh); same += fresh.filter(r => r.w === 'e').length;
    write(`insiders/${f}`, [...rows.filter(r => !lack.has(r.u + r.b) || !now.has(r.u)), ...fresh].sort((x, y) => y.v - x.v));
  }
  if (read1 + failed) { report.push(`edgar: footnotes of ${read1} older filings read, ${failed} did not answer, ${offers} trades at the price of an offering, ${same} sales of shares received the same day`); log(report.at(-1)); }
  if (!late && failed <= read1 * 0.02) { salesRead = SALES_VERSION; buysRead = BUYS_VERSION; }
}

const partial = new Set(read('index.json')?.partial || []), todayET = marketDay();
const accOf = u => (String(u || '').match(/(\d{10}-\d\d-\d{6})/) || [])[1];
const HOLDER = /^(SC|SCHEDULE) 13(D(\/A)?|G)$/;   // An amended 13G is left out, as in fromIndex().
const unread = [];   // Filings that did not answer.
const holderOf = async f => { const x = await net.get(ARCHIVE + f.path, { maxBytes: 20e6 }), p = x.ok ? parseHolder(x.body) : null; if (!x.ok) unread.push(f); return p && { ...p, form: f.form.replace(/^(SC|SCHEDULE) /, ''), u: f.path.replace(/^edgar\/data\//, '') }; };
let owed = read('index.json')?.owed || [];
/** Today's reports of holders above 5% from the same feed. The day's index replaces them later, so what does not answer is asked again by the next run. */
async function holdersNow(d) {
  const old = read(`holders/${d}.json`) || [], have = new Set(old.map(r => accOf(r.u)).filter(Boolean)), want = []; let seen = 0, newest = '';
  for (const type of ['SCHEDULE 13D', 'SCHEDULE 13G']) for (let start = 0; start < 1000; start += 100) {
    if (Date.now() > until) break;
    const r = await net.get(`https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&type=${encodeURIComponent(type)}&owner=include&count=100&start=${start}&output=atom`);
    if (!r.ok) { report.push(`holders ${d}: feed ${r.error}`); fault('insiders', `the feed of large holders: ${r.error}`); break; }
    const page = parseCurrent(r.body, /^(SC|SCHEDULE) 13[DG](\/A)?$/); seen += page.length; for (const f of page) if (f.date > newest) newest = f.date; for (const f of page) if (f.date === d && HOLDER.test(f.form) && !have.has(f.acc)) { have.add(f.acc); want.push(f); }
    if (page.some(f => f.date && f.date < d) || (r.body.match(/<entry[\s>]/g) || []).length < 100) break;
  }
  const got = (await pool(want, 6, holderOf, until)).results.filter(Boolean); if (got.length) { write(`holders/${d}.json`, [...old, ...got]); partial.add(d); }
  report.push(`holders ${d}: ${seen} in the feed, the newest of ${newest || 'no day'}, ${want.length} of them new, ${got.length} read, ${old.length + got.length} kept`); log(report.at(-1));
}
/** Today's Form 4s from the latest-filings feed, merged into the file already on disk. */
async function fromFeed(d) {
  const old = read(`insiders/${d}.json`) || [], have = new Set(old.map(r => accOf(r.u)).filter(Boolean)), want = [];
  for (let start = 0, n = 0; n < 40; n++, start += 100) {
    if (Date.now() > until) { report.push(`edgar ${d}: feed out of time, next run continues`); break; }
    const r = await net.get(`https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&type=4&owner=include&count=100&start=${start}&output=atom`);
    if (!r.ok) { report.push(`edgar ${d}: feed ${r.error}`); fault('insiders', `the feed of ${d}: ${r.error}`); return; }
    answers++; const page = parseCurrent(r.body), entries = (r.body.match(/<entry[\s>]/g) || []).length; let older = false;
    for (const f of page) { if (f.date && f.date < d) older = true; else if ((!f.date || f.date === d) && !have.has(f.acc)) { have.add(f.acc); want.push(f); } }
    if (older || entries < 100) break;
  }
  if (!want.length) { if (old.length) partial.add(d); report.push(`edgar ${d}: live nothing new`); log(report.at(-1)); return; }
  const got = await pool(want, 6, async f => { const x = await net.get(ARCHIVE + f.path); const p = x.ok ? parseForm4(x.body) : null; return x.ok ? { f, p } : null; }, until);
  const rows = [...old], misses = got.results.filter(x => !x).length;
  for (const x of got.results) if (x?.p) rows.push(...rowsOf(x.p, x.f.path.replace(/^edgar\/data\//, '')));
  if (misses > want.length * 0.05) { report.push(`edgar ${d}: feed incomplete (${got.results.length}/${want.length}, ${misses} failed), kept what was on file`); fault('insiders', `${misses} of ${want.length} filings of ${d} did not answer`); return; }
  const offers = await offerings(d, rows); rows.sort((x, y) => y.v - x.v); write(`insiders/${d}.json`, rows); partial.add(d);
  report.push(`edgar ${d}: live ${want.length} new Form 4, ${rows.length} trades kept, ${offers} trades at the price of an offering`); log(report.at(-1));
}
/** One finished day from EDGAR's daily form index. */
async function fromIndex(d, r) {
  const uniq = new Map(); for (const f of r.list) if (!uniq.has(f.acc)) uniq.set(f.acc, f);
  const all = [...uniq.values()], f4 = all.filter(f => f.form === '4'), h = all.filter(f => /^(SC|SCHEDULE) 13[DG](\/A)?$/.test(f.form) && !(/13G\/A/.test(f.form)));
  const not = why => { report.push(`edgar ${d}: ${why}, not saved`); fault('insiders', `${d}: ${why}`); return false; };
  if (!f4.length) return not('no Form 4 in the index of a weekday');   // A day of the SEC has a hundred or more, so this is another format and not a quiet day.
  const got = await pool(f4, 6, async f => { const x = await net.get(ARCHIVE + f.path); const p = x.ok ? parseForm4(x.body) : null; return x.ok ? { f, p } : null; }, until);
  const rows = [], misses = got.results.filter(x => !x).length, blank = got.results.filter(x => x && !x.p).length;
  for (const x of got.results) if (x?.p) rows.push(...rowsOf(x.p, x.f.path.replace(/^edgar\/data\//, '')));
  if (!got.complete && misses <= f4.length * 0.05) { report.push(`edgar ${d}: out of time (${got.results.length}/${f4.length}), next run continues`); return false; }
  if (misses > f4.length * 0.05) return not(`${misses} of ${f4.length} filings did not answer`); if (blank > f4.length * 0.05) return not(`${blank} of ${f4.length} filings could not be read`);
  const offers = await offerings(d, rows); unread.length = 0; const hg = await pool(h, 6, holderOf, until + 60000);
  // What the feed had already is kept for a filing that does not answer now.
  const lost = [...f4.filter((_, i) => !got.results[i]), ...unread, ...h.filter((_, i) => !(i in hg.results))], gone = new Set(lost.map(f => f.acc)), had = file => (read(file) || []).filter(x => gone.has(accOf(x.u)));
  write(`insiders/${d}.json`, [...rows, ...had(`insiders/${d}.json`)].sort((x, y) => y.v - x.v)); write(`holders/${d}.json`, [...hg.results.filter(Boolean), ...had(`holders/${d}.json`)]); partial.delete(d);
  // The few that did not answer are asked again by the next runs.
  owed = owing(owed.filter(x => x.d !== d), lost.map(f => ({ ...f, d })));
  report.push(`edgar ${d}: ${f4.length} Form 4, ${rows.length} trades kept, ${offers} trades at the price of an offering, ${hg.results.filter(Boolean).length}/${h.length} holder filings`); log(report.at(-1));
  return true;
}
/** The filings that did not answer when their day was read, once more. What comes now goes into the file of its day. */
async function askAgain() {
  owed = owed.filter(x => x.d >= day(+a.keep)); if (!owed.length) return; const asked = owed, got = new Set(), late = [], days = new Map(); let n = 0; const of = d => { if (!days.has(d)) days.set(d, { trades: [], reports: [] }); return days.get(d); };
  await pool(asked, 4, async f => {
    if (f.form !== '4') { const p = await holderOf(f); if (unread.includes(f)) late.push(f); else { got.add(f.path); if (p) of(f.d).reports.push(p); } return; }
    const x = await net.get(ARCHIVE + f.path), p = x.ok ? parseForm4(x.body) : null; if (!x.ok) return void late.push(f); got.add(f.path); if (p) of(f.d).trades.push(...rowsOf(p, f.path.replace(/^edgar\/data\//, '')));
  }, until);
  const add = (file, rows, order) => { const old = read(file) || [], have = new Set(old.map(x => accOf(x.u))), more = rows.filter(x => !have.has(accOf(x.u))); if (!more.length) return; n += more.length; const l = [...old, ...more]; write(file, order ? l.sort(order) : l); };
  for (const [d, x] of days) { if (x.trades.length) await offerings(d, x.trades); add(`insiders/${d}.json`, x.trades, (x, y) => y.v - x.v); add(`holders/${d}.json`, x.reports); }
  if (got.size) owed = owing(asked, late, got); /* a run in which the SEC answers nobody is no try */ report.push(`edgar: ${asked.length} filings asked once more, ${got.size} answered, ${n} rows added, ${owed.length} left`); log(report.at(-1));
}
/** Insider trades and 5% holders, both read from EDGAR's daily form index. Today is read from the latest-filings feed until that index is out. */
async function edgar() {
  const days = []; for (let i = 1; days.length < +a.days && i < 70; i++) { const d = day(i), w = new Date(d + 'T12:00Z').getUTCDay(); if (w && w < 6) days.push(d); }
  if (a.live || partial.has(todayET) || (await formIndex(todayET)).ok) days.unshift(todayET);
  let failed = 0;
  for (const d of [...new Set(days)]) {
    const have = read(`insiders/${d}.json`)?.length && read(`holders/${d}.json`);   // A weekday without a single trade was read in a format that nobody knew yet.
    if (have && !partial.has(d)) continue;
    if (Date.now() > until) { report.push(`edgar ${d}: out of time, next run continues`); break; }
    const r = await formIndex(d);
    if (r.ok) { if (!await fromIndex(d, r) && ++failed > 1) break; continue; }   // One day that cannot be read does not hold up the days before it.
    report.push(`edgar ${d}: index ${r.error}`);
    if (r.status === 404 || r.status === 403) { if (a.live && d <= todayET) { await fromFeed(d); await holdersNow(d); } continue; } // holidays have no index
    fault('insiders', `the index of ${d}: ${r.error}`); break;
  }
  // The SEC answers 403 for a day without an index and also to whom it refuses. An index that was there before tells the two apart.
  const sure = !answers && refused && days.find(d => d < todayET && !partial.has(d) && read(`insiders/${d}.json`)?.length); if (sure && !(await formIndex(sure)).ok) fault('insiders', `the SEC does not give out its lists, not even that of ${sure}`);
  // Holidays take away two days in a row at most.
  const none = days.filter(d => d < todayET).slice(0, 6).filter(d => !read(`insiders/${d}.json`)); if (none.length > 2) fault('insiders', `nothing for ${none.length} of the last six weekdays`);
  await askAgain(); await reread();
  for (const dir of ['insiders', 'holders']) { const p = path.join(OUT, dir); if (fs.existsSync(p)) for (const f of fs.readdirSync(p)) if (/^\d{4}-\d\d-\d\d\.json$/.test(f) && f.slice(0, 10) < day(+a.keep)) fs.unlinkSync(path.join(p, f)); }
}

/** House members' stock trades: yearly index, then one PDF per report. */
async function congress() {
  const old = read('congress.json') || { filings: {} }, filings = { ...old.filings }, stale = id => !filings[id] || (filings[id].v || 1) < PTR_VERSION, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ptr-')), years = new Set([day(0).slice(0, 4), day(120).slice(0, 4)]);
  for (const x of ['unzip', 'pdftotext']) try { execFileSync(x, ['-v'], { stdio: 'ignore' }); } catch (e) { if (e.code === 'ENOENT') { report.push(`congress: ${x} is not installed`); return fault('congress', `${x} is not installed`); } }
  let list = [];
  for (const y of years) {
    const z = await net.get(`https://disclosures-clerk.house.gov/public_disc/financial-pdfs/${y}FD.zip`, { binary: true }); if (mayLack(+y, day(0), z.status)) { report.push(`congress ${y}: no report yet`); continue; } if (!z.ok) { report.push(`congress ${y}: index ${z.error}`); fault('congress', `the list of ${y}: ${z.error}`); continue; }
    const zip = path.join(tmp, y + '.zip'); fs.writeFileSync(zip, z.body); list.push(...parseHouseIndex(execFileSync('unzip', ['-p', zip, `${y}FD.xml`], { maxBuffer: 64e6 }).toString('utf8')));
  }
  if (!list.length) return fault('congress', 'a list without a report');
  list = list.filter(f => f.filed && f.filed >= day(120)).sort((x, y) => (x.filed < y.filed ? 1 : -1));
  let scanned = 0, fresh = 0, failed = 0;
  await pool(list.filter(f => stale(f.id)), 3, async f => {
    const url = `https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/${f.year}/${f.id}.pdf`, r = await net.get(url, { binary: true }); if (!r.ok) { failed++; return; }
    const file = path.join(tmp, f.id + '.pdf'); fs.writeFileSync(file, r.body); let text = ''; try { text = execFileSync('pdftotext', ['-layout', file, '-'], { maxBuffer: 32e6, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); } catch { failed++; return; }
    const trades = parsePtr(text); if (!trades.length) scanned++; fresh++;
    if (process.env.SAMPLE && fresh <= +process.env.SAMPLE) log(`--- ${f.id}\n${text.slice(0, 2500)}\n=> ${JSON.stringify(trades.slice(0, 4))}`);
    filings[f.id] = { name: f.name, district: f.district, filed: f.filed, year: f.year, v: PTR_VERSION, trades };
  }, until);
  for (const [id, f] of Object.entries(filings)) if (f.filed < day(120)) delete filings[id];
  if (failed > 2 && failed > fresh) fault('congress', `${failed} new reports could not be read`);
  write('congress.json', { updated: wrong.has('congress') ? old.updated || day(0) : day(0), filings }); fs.rmSync(tmp, { recursive: true, force: true });
  report.push(`congress: ${Object.keys(filings).length} reports, ${Object.values(filings).reduce((s, f) => s + f.trades.length, 0)} trades, ${fresh} new, ${scanned} without readable trades${failed ? `, ${failed} did not answer` : ''}`); log(report.at(-1));
}

async function lobbying() {
  const old = read('lobbying.json'), kept0 = old?.filings || [], years = lobbyYears(day(0)), first = y => `${base}?filing_year=${y}&ordering=-dt_posted&page_size=25`, rows = new Map();
  // `loose`: read by a run that ended before it met what was on file, so older ones may still be missing behind them. A page of these does not end the search. After forty runs the hole stays.
  const loose = new Set(old?.loose?.n < 40 ? old.loose.ids : []), firm = new Set([...kept0.map(f => f.id), ...(old?.left || [])].filter(id => !loose.has(id))), most = loose.size ? 60 : 30;
  let base = 'https://lda.gov/api/v1/filings/', url = first(years[0]), pages = 0, met = false, cut = false, trouble = '';
  const stop = Math.min(until + 4 * 60000, Date.now() + 5 * 60000);
  while (url && pages < most && Date.now() < stop) {
    const r = await net.get(url, { headers: { accept: 'application/json' } });
    if (!r.ok && !pages && base.includes('lda.gov')) { base = 'https://lda.senate.gov/api/v1/filings/'; url = first(years[0]); pages = 0.5; continue; }
    let j = null; if (r.ok) try { j = JSON.parse(r.body); } catch { /* said below */ }
    if (!j) { trouble = r.ok ? 'not JSON' : r.error; report.push(`lobbying: ${trouble} after ${Math.floor(pages)} pages`); break; }
    const page = parseLobby(j); for (const f of page) rows.set(f.id, f); url = j.next; pages++;
    if (!url || page.some(f => firm.has(f.id))) met = true; if (a.live && page.length && page.every(f => firm.has(f.id))) url = null;   // The newest come first, so everything behind this page is on file.
    if (years.length > 1 && (!url || pages >= most * 2 / 3)) { cut ||= !met; met = false; years.shift(); url = first(years[0]); }   // two thirds of the pages for the year before, the rest for the new one
  }
  cut ||= !met; if (trouble || !rows.size) fault('lobbying', trouble || 'a register without a filing');
  for (const f of kept0) if (!rows.has(f.id) && f.posted >= day(60)) rows.set(f.id, f);
  if (!rows.size) return;
  const filings = [...rows.values()].sort((x, y) => (x.posted < y.posted ? 1 : x.posted > y.posted ? -1 : 0)), kept = keepLobby(filings), on = new Set(kept.map(f => f.id)), some = kept.length < filings.length;   // on one day in the order of the register, newest first
  // `left` are the newest filings that were left out, so that the next run knows that it has seen them. `cut` is the last day on which some were.
  const lately = some || old?.cut >= day(60), left = lately ? [...new Set([...filings.filter(f => !on.has(f.id)).map(f => f.id), ...(old?.left || [])])].slice(0, 1500) : [], ids = cut && kept0.length ? [...new Set([...loose, ...[...rows.keys()].filter(id => !firm.has(id))])] : [];
  write('lobbying.json', { updated: wrong.has('lobbying') ? old?.updated || day(0) : day(0), filings: kept, ...(lately && { cut: some ? day(0) : old.cut }), ...(left.length && { left }), ...(ids.length && { loose: { n: (loose.size ? old.loose.n : 0) + 1, ids } }) });
  report.push(`lobbying: ${kept.length} filings${some ? `, ${filings.length - kept.length} without an amount or with a small one left out` : ''}${ids.length ? `, not yet read down to what was on file` : ''}`); log(report.at(-1));
}

async function tickers() {
  const r = await net.get('https://www.sec.gov/files/company_tickers.json'); if (!r.ok) { report.push(`tickers: ${r.error}`); return fault('tickers', r.error); }
  const list = Object.values(JSON.parse(r.body)).map(x => [x.ticker, x.cik_str, x.title]).sort((x, y) => (x[0] < y[0] ? -1 : 1));
  report.push(`tickers: ${list.length}`); if (list.length > 5000) write('tickers.json', list); else fault('tickers', `only ${list.length} companies`);
}

/** Announcements from the offices that move markets, read from their own feeds, and the day's market headlines from the GDELT news index. */
const FEEDS = [['Federal Reserve', 'https://www.federalreserve.gov/feeds/press_all.xml'], ['SEC', 'https://www.sec.gov/news/pressreleases.rss'], ['CFTC', 'https://www.cftc.gov/RSS/RSSGP/rssgp.xml'], ['BEA', 'https://apps.bea.gov/rss/rss.xml'], ['Energy Information Administration', 'https://www.eia.gov/rss/todayinenergy.xml'], ['European Central Bank', 'https://www.ecb.europa.eu/rss/press.html']];
async function news() {
  const old = read('news.json') || { official: [], press: [] }, miss = [], count = { official: 0, press: 0 }, official = new Map(old.official.map(x => [x.url, x])), press = new Map(old.press.map(x => [x.url, x]));
  for (const [from, url] of FEEDS) { const r = await net.get(url, { retries: 1 }), l = r.ok ? parseFeed(r.body) : []; if (!l.length) miss.push(`${from} ${r.error || 'empty'}`); else count.official++; for (const x of l) official.set(x.url, { from, ...x }); }
  for (const q of ['"stock market"', '"federal reserve" (rates OR inflation)', '(earnings OR guidance) (shares OR stock)']) {
    const r = await net.get('https://api.gdeltproject.org/api/v2/doc/doc?' + new URLSearchParams({ query: `${q} sourcelang:english sourcecountry:US`, mode: 'artlist', maxrecords: '40', timespan: '2d', sort: 'hybridrel', format: 'json' }), { retries: 2 }); let j = null; try { j = JSON.parse(r.body); count.press++; } catch { miss.push(`GDELT ${r.error || 'not JSON'}`); }
    for (const x of j?.articles || []) if (x.title && /^https?:/.test(x.url)) press.set(x.url, { from: x.domain, title: headline(x.title), url: x.url, at: x.seendate.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d).*/, '$1-$2-$3T$4:$5Z') });
  }
  const pick = (m, days, n) => { const seen = new Set(); return [...m.values()].filter(x => x.at >= day(days) && x.at <= new Date(Date.now() + 864e5).toISOString()).sort((x, y) => (x.at < y.at ? 1 : -1)).filter(x => { const k = x.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').slice(0, 9).join(' '); return !seen.has(k) && seen.add(k); }).slice(0, n); };
  if (!count.official) fault('news', 'none of the offices answered'); if (!count.press) fault('press', 'the index of the headlines did not answer');
  const out = { updated: count.official || count.press ? new Date().toISOString().slice(0, 16) + 'Z' : old.updated, official: pick(official, 30, 80), press: fitting(pick(new Map([...press].filter(([, x]) => !isAd(x.title)).map(([u, x]) => [u, { ...x, title: headline(x.title) }])), 4, 400)).slice(0, 80) }; if (out.official.length || out.press.length) write('news.json', out);
  report.push(`news: ${out.official.length} announcements, ${out.press.length} headlines${miss.length ? ', no answer from ' + miss.join(', ') : ''}`); log(report.at(-1));
}

const jobs = [['news', news], ['insiders', edgar], ['congress', congress], ['lobbying', lobbying], ['tickers', tickers]].filter(([k]) => only.has(k)), ran = jobs.flatMap(([k]) => (k === 'news' ? ['news', 'press'] : [k]));
for (const [i, r] of (await Promise.allSettled(jobs.map(([, f]) => f()))).entries()) if (r.status === 'rejected') { report.push('failed: ' + r.reason?.stack?.split('\n').slice(0, 2).join(' ')); fault(jobs[i][0], r.reason?.message || 'stopped'); if (jobs[i][0] === 'news') fault('press', r.reason?.message || 'stopped'); }
const daysOf = d => { try { return fs.readdirSync(path.join(OUT, d)).filter(f => /^\d{4}.*\.json$/.test(f)).map(f => f.slice(0, 10)).sort().reverse(); } catch { return []; } };
const have = { insiders: daysOf('insiders'), holders: daysOf('holders') }, stamp = new Date().toISOString().slice(0, 16) + 'Z', prev = read('index.json') || {}, sources = answered(prev.sources, ran, wrong, stamp), some = ran.some(k => !wrong.has(k));
// `updated` is the last time that anything answered. `daily` is the last full run: scripts/due.mjs reads in `sources` whether one of the main ones has to be asked again.
write('index.json', { updated: some ? stamp : prev.updated || stamp, daily: a.live ? (prev.daily || prev.updated) : stamp, sources, ...(owed.length && { owed }), partial: [...partial].filter(d => have.insiders.includes(d) || have.holders.includes(d)).sort().reverse(), ...have, sales: salesRead, buys: buysRead });
/** Every trading day on file in words: one file for the page, two for feed readers. */
if (have.insiders.length) {
  const files = k => Object.fromEntries(have[k].map(d => [d, read(`${k}/${d}.json`) || []])), insiders = files('insiders'); let known = null, highs = {}; try { known = preferMoves(JSON.parse(fs.readFileSync(path.join(OUT, '../backtest/moves.json'), 'utf8')), read('../backtest/live.json')); } catch { report.push('highs: no prices to compare with'); }
  // The highest price of the last year, only for the shares whose filings name a price far above it.
  if (known) { highs = limits(Object.values(insiders).flat(), t => known.v[t]?.[4] ?? known.top?.[t]); write('highs.json', highs); report.push(`highs: ${Object.keys(highs).length} shares filed at a price they did not have`); }
  const days = briefs({ highs, insiders, holders: files('holders'), congress: read('congress.json')?.filings, news: read('news.json')?.official, open: [...partial] }), site = 'https://theoko.github.io';
  write('days.json', days); const whole = days.filter(b => !b.open); /* a feed reader shows a day once, so it gets the day when it is complete */ for (const [f, text] of [['feed.xml', feedXml(whole, site)], ['feed.json', feedJson(whole, site)]]) fs.writeFileSync(path.join(OUT, f), text); report.push(`feed: ${days.length} days, the last one ${days[0].day}`);
}
log(JSON.stringify({ report, net: net.stats }, null, 1));
if (process.env.GITHUB_ACTIONS) for (const r of report) console.log(`::notice title=stock-trends::${r}`);
// The live runs come every few minutes and would say the same thing each time, so only the daily one fails. What was collected is saved either way.
const old = a.live ? [] : overdue(sources, ran, Date.now()); if (old.length) { console.log(`${process.env.GITHUB_ACTIONS ? '::error title=stock-trends::' : ''}No good answer for a long time: ${old.map(k => `${k} since ${sources[k].since} (${sources[k].error})`).join(', ')}`); process.exitCode = 1; }
