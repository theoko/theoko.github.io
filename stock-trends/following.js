// Companies that a visitor follows: what was filed about each one, day by day, and what is new since the last visit. No DOM here.
import { compact, money } from '../assets/lib/dom.js';
import { edgar, title } from './daily.js';
import { symbolOf } from './market.js'; import { findCompany } from './names.js';
import { howMade } from './sales.js'; import { shown } from './house.js'; import { OLD, timely } from './late.js';

const dash = t => (t || '').toUpperCase().trim().replace(/[./]/, '-'), many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, cents = v => money(v, v < 1000 ? 2 : 0);
const day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
/** First and last day, with their years when one of them is not in the year of the filing. */
const span = (a, b, filed) => { const far = [a, b].some(d => d.slice(0, 4) !== String(filed || d).slice(0, 4)), one = d => day(d) + (far ? `, ${d.slice(0, 4)}` : ''); return a === b ? one(a) : `${one(a)} to ${one(b)}`; };

export { findCompany };
/** Several companies typed at once: tickers with spaces or commas between them, or names with commas. `one` finds the company of a name. */
export function readList(all, text, one = findCompany) {
  const parts = String(text || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean), found = new Map(), missing = [], put = x => found.set(x[1], { k: x[1], t: x[0], c: x[2] }), tickers = new Set(all.map(x => x[0]));
  for (const p of parts) { const words = p.split(/\s+/); if (words.length > 1 && words.every(w => tickers.has(dash(w)))) { for (const w of words) put(findCompany(all, w)); continue; } const x = one(all, p); x ? put(x) : missing.push(p); }
  return { found: [...found.values()], missing };
}
/** What was kept in the browser, without anything that does not belong there. */
export function clean(kept) {
  const seen = new Set(), list = []; for (const x of Array.isArray(kept?.list) ? kept.list : []) if (Number.isInteger(x?.k) && x.k > 0 && !seen.has(x.k)) { seen.add(x.k); list.push({ k: x.k, t: String(x.t || ''), c: String(x.c || ''), ...(x.n ? { n: 1 } : {}) }); }
  return { list, seen: (Array.isArray(kept?.seen) ? kept.seen : []).filter(x => typeof x === 'string').slice(-6000) };
}

const ITEMS = { '1.01': 'a material agreement', '1.02': 'the end of a material agreement', '1.03': 'bankruptcy', '1.05': 'a cyber attack', '2.01': 'a business bought or sold', '2.02': 'results', '2.03': 'new debt', '2.04': 'debt that is due early', '2.05': 'costs of a restructuring', '2.06': 'a write-down', '3.01': 'a listing at risk', '3.02': 'shares sold privately', '3.03': 'changed rights of the holders', '4.01': 'a new auditor', '4.02': 'earlier accounts that no longer hold', '5.01': 'a change of control', '5.02': 'directors or officers', '5.03': 'the bylaws', '5.05': 'the code of ethics', '5.07': 'votes of the shareholders', '7.01': 'information for investors', '8.01': 'other news' };
/** The item numbers of an 8-K in words. 9.01 only says that documents are attached. */
export const itemWords = items => [...new Set(String(items || '').split(',').map(x => x.trim()).filter(x => /^\d\.\d\d$/.test(x) && x !== '9.01').map(x => ITEMS[x] || `item ${x}`))];
const FORMS = [[/^8-K/, 'News from the company'], [/^10-K/, 'Annual report'], [/^(20|40)-F/, 'Annual report'], [/^10-Q/, 'Quarterly report'], [/^6-K/, 'Report from a company outside the US'], [/^NT /, 'A report will be late'], [/^(S|F)-[13]/, 'Plans to sell shares or bonds'], [/^424B/, 'Terms of a sale of shares or bonds'], [/^(DEFM|PREM)14A/, 'Vote on a merger'], [/^(DEF|DEFA|PRE)\s?14A/, 'Shareholder meeting'], [/^SC TO|^SC 14D9/, 'Offer to buy the shares'], [/^25/, 'Leaves an exchange'], [/^15-/, 'Stops reporting to the SEC']];

/** The filings of the company itself from the answer of SEC EDGAR, newest first. Those of insiders and holders come from elsewhere, and banks file the same form many times a day, so one line stands for all of them. */
export function filingsOf(answer, k, since) {
  const R = answer?.filings?.recent, by = new Map(); if (!R?.form) return [];
  R.form.forEach((form, i) => { const f = R.filingDate[i], what = FORMS.find(([re]) => re.test(form)); if (!what || f < since) return; const id = `${k}|${form}|${f}`, old = by.get(id); if (old) return void old.n++; by.set(id, { id, f, form, n: 1, what: what[1], items: R.items?.[i] || '', url: `https://www.sec.gov/Archives/edgar/data/${k}/${R.accessionNumber[i].replace(/-/g, '')}/${R.primaryDocument?.[i] || ''}` }); });
  return [...by.values()];
}

const DAY = 864e5, ms = d => Date.parse(d + 'T00:00Z'), shift = (d, n) => new Date(ms(d) + n * DAY).toISOString().slice(0, 10), RESULTS = /(^|,)\s*2\.02\s*(,|$)/;
/** When a company published the results of each quarter, newest first: { end: last day of the quarter, day: results out, said: told in an 8-K before the report itself, twice: another 8-K told of results earlier, so nobody can say which day moved the share }. */
export function quarters(answer, until = '9999') {
  const R = answer?.filings?.recent, news = [], out = new Map(); if (!R?.form) return { list: [], news };
  R.form.forEach((form, i) => { if (form === '8-K' && RESULTS.test(R.items?.[i] || '') && R.filingDate[i] <= until) news.push(R.filingDate[i]); });
  R.form.forEach((form, i) => { const end = R.reportDate?.[i], f = R.filingDate[i]; if (!/^10-[QK]$/.test(form) || !end || f > until || ms(f) - ms(end) > 150 * DAY) return; const told = news.filter(d => d > end && d <= shift(f, 1)).sort(), said = told.at(-1), day = said || f, old = out.get(end); if (!old || day < old.day) out.set(end, { end, day, said: Boolean(said), twice: told.some(d => d < shift(said, -1)) }); });
  return { list: [...out.values()].sort((a, b) => (a.end < b.end ? 1 : -1)), news };
}
/**
 * When the next results are likely: the day of the same quarter a year ago, moved by 52 weeks so that the day of the week stays. An estimate, the company sets the day.
 * Null for a company without a year of quarters, or when the day is long past and nothing came.
 */
export function nextResults(answer, today, until = today) {
  const { list, news } = quarters(answer, until); if (!list.length) return null; let end = list[0].end;
  for (let n = 0; n < 2; n++) {
    const before = shift(end, -274), q = list.find(x => Math.abs(ms(x.end) - ms(before)) < 21 * DAY); if (!q) return null; const day = shift(q.day, 364), next = shift(q.end, 364);
    // The results can be out while the report itself is still to come. Then the quarter after it is next.
    if (news.some(d => d > next && d > list[0].day && d >= shift(day, -25))) { end = next; continue; } return ms(today) - ms(day) > 14 * DAY ? null : { day, was: q.day, said: q.said };
  }
  return null;
}

const who = r => { const x = (r || '').split(',')[0].trim(); return x && !/remark|see |^other/i.test(x) ? ` (${x})` : ''; };
/** The dollars of some trades of a House member. The reports give a range for each. */
export const amount = l => { const lo = l.reduce((s, t) => s + (t.lo || 0), 0), hi = l.every(t => t.hi) && l.reduce((s, t) => s + t.hi, 0); return hi && hi > lo ? `${compact(lo)} to ${compact(hi)}` : lo ? (hi ? compact(lo) : `over ${compact(lo)}`) : 'an amount that the report does not give'; };
/** Everything filed about the companies of a list, newest first: { id, k, f: day filed, kind, up: bought or sold, text, note, url }. */
export function events(list, { all = [], insiders = [], holders = [], house = {}, filings = {} }) {
  const on = new Map(list.map(x => [x.k, x])), tickers = new Map(), out = []; for (const x of list) if (x.t) tickers.set(symbolOf(x.t), x.k); for (const [t, k] of all) if (on.has(k)) tickers.set(symbolOf(t), k);
  const trades = new Map(); for (const r of insiders) if (on.has(r.k)) { const id = `${r.u}|${r.o}|${r.b}`, g = trades.get(id) || { id, r, v: 0, s: 0, plan: true, rows: [] }; g.v += r.v; g.s += r.s; g.rows.push(r); g.plan &&= Boolean(r.x); trades.set(id, g); }
  for (const { id, r, v, s, plan, rows } of trades.values()) out.push({ id, k: r.k, f: r.f, kind: 'insiders', up: r.b ? 1 : -1, text: `${title(r.o)}${who(r.r)} ${r.b ? 'bought' : 'sold'} ${compact(v)} at ${cents(v / s)}`, note: (how => (how ? how[0].toUpperCase() + how.slice(1) : plan ? 'On a plan set earlier' : ''))(howMade(rows)), url: edgar(r.u) });
  for (const x of holders) if (on.has(x.cik)) out.push({ id: `${x.u}|${x.holder}`, k: x.cik, f: x.f, kind: 'holders', up: 0, text: `${title(x.holder) || 'A large holder'} reported ${x.pct == null ? 'a stake' : x.pct.toFixed(1) + '%'}`, note: x.pct != null && x.pct < 5 ? 'Under 5% now' : /A$/.test(x.form) ? 'A change to an earlier report' : x.form === '13D' ? 'May seek influence' : 'Says that it seeks no influence', url: edgar(x.u) });
  for (const [id, f] of Object.entries(house)) { const by = new Map(); for (const t of f.trades) { const k = t.ticker && tickers.get(symbolOf(t.ticker)); if (!k) continue; const up = t.side === 'Buy' ? 1 : /sale/i.test(t.side) ? -1 : 0, key = `${id}|${k}|${up}${timely({ date: t.date, filed: f.filed }) ? '' : '|old'}`; by.set(key, [...(by.get(key) || []), { ...t, k, up }]); }
    for (const [key, l] of by) { const days = l.map(t => t.date).filter(Boolean).sort(), late = key.endsWith('|old');   // old trades have a line of their own, so that their dollars do not look like today's
      out.push({ id: key, k: l[0].k, f: f.filed, kind: 'house', who: f.name, late, up: l[0].up, text: `${shown(f.name)}${f.district ? ` (${f.district})` : ''} ${l[0].up > 0 ? 'bought' : l[0].up < 0 ? 'sold' : 'exchanged'} ${amount(l)}`, note: [l.length > 1 && many(l.length, 'trade'), days.length && `traded ${span(days[0], days.at(-1), f.filed)}`, late && `more than ${OLD} days before the report`].filter(Boolean).join(', '), url: `https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/${f.year}/${id}.pdf` }); } }
  for (const [k, l] of Object.entries(filings)) if (on.has(+k)) for (const x of l) { const words = itemWords(x.items); out.push({ id: x.id, k: +k, f: x.f, kind: 'filings', up: 0, text: words.length ? `${x.what}: ${words.join(', ')}` : x.what, note: x.n > 1 ? `${x.form}, ${x.n} of them` : x.form, url: x.url }); }
  const order = { insiders: 0, house: 1, holders: 2, filings: 3 }; return out.sort((a, b) => (a.f < b.f ? 1 : a.f > b.f ? -1 : order[a.kind] - order[b.kind]));
}
/** Which of the events the visitor has not seen. Nothing counts as new for a company that was added only now. */
export function unseen(list, seen, found) { const fresh = new Set(list.filter(x => x.n).map(x => x.k)), known = new Set(seen); return found.filter(e => !known.has(e.id) && !fresh.has(e.k)); }
/** What to keep after the visitor has looked. `loaded` holds the companies whose filings are all there. Another one stays "just added", so that its filings do not show up as new later. */
export function looked({ list, seen }, found, loaded) { return { list: list.map(({ n, ...x }) => (n && !loaded.has(x.k) ? { ...x, n } : x)), seen: [...new Set([...seen, ...found.map(e => e.id)])].slice(-6000) }; }
export const byDay = found => { const m = new Map(); for (const e of found) m.set(e.f, [...(m.get(e.f) || []), e]); return [...m]; };

/** On Columbus Day and Veterans Day the exchange trades while the SEC and the banks rest. Neither list of days has them, so the price that counts for the day before is really from them. next: the day after it in the list. */
export function closedOn(day, next) {
  if (!next) return day; let t = ms(next) - DAY; while (new Date(t).getUTCDay() % 6 === 0) t -= DAY; const d = new Date(t), n = d.getUTCDate(), w = d.getUTCDay(); return (d.getUTCMonth() === 9 && w === 1 && n > 7 && n < 15) || (d.getUTCMonth() === 10 && (n === 11 || (n === 10 && w === 5) || (n === 12 && w === 1))) ? d.toISOString().slice(0, 10) : day;
}
/** The last closing price of a share that was collected, with its day: { price, day, lo, hi }. Null when the day cannot be told. The SEC's file names only its first and last day, so there the filing days are the calendar. */
export function lastClose(moves, ticker, days) {
  const m = moves?.v?.[symbolOf(ticker)]; if (!m) return null; const full = moves.days.length > 2, l = full ? moves.days : [...days].sort(), at = l.indexOf(moves.days.at(-1)) - m[2];
  return at >= 0 && l[at] ? { price: m[1], day: full ? l[at] : closedOn(l[at], l[at + 1]), lo: m[3], hi: m[4] } : null;
}
