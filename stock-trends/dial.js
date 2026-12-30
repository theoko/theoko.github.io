// Fear and greed in words: the five zones, a number from few prices, why a share has its number, finding a share by what people call it, and the map from fear to greed. No DOM.
import { BANDS, PARTS, bandOf, gauge } from './gauge.js'; import { howBought, outside } from './deals.js'; import { chosen, howSold } from './sales.js'; import { OLD, timely } from './late.js';
import { CALLED as EVERYDAY, byTicker, firmOf, flat, has } from './names.js'; import { companyOf } from './same.js';

/** The number as people see it. CNN cuts the decimals off, so 54.9 is written 54 and stays neutral. */
export const shown = v => Math.floor(Math.max(0, v));
const at = v => bandOf(Math.max(0, v));
/** Class names of the five zones. Fear is blue and greed is orange everywhere, because fear is not bad and greed is not good. Green and red stay for bought and sold. */
export const TONES = ['cold2', 'cold1', 'even', 'hot1', 'hot2'];
export const toneOf = v => TONES[at(v)], wordOf = v => BANDS[at(v)][0];
/** The end of the sentence "The market is …". */
export const feels = v => ['in extreme fear', 'in fear', 'neutral', 'greedy', 'extremely greedy'][at(v)];
/** How far each of the 101 ticks of the dial reaches out when it reads v. The ones next to the reading stand up. */
export const swell = (i, v) => (v == null ? 0 : Math.exp(-(((i - v) / 5) ** 2)));

/** A row of numbers with what is known about its price: its lowest and highest printed price of the year. known: { price, lo, hi } or null. */
export function placed(r, known) { if (!r) return null; const price = r.now ? r.price : known?.price ?? r.price, year = known || (r.hi ? r : null), lo = Math.min(year?.lo ?? price, price), hi = Math.max(year?.hi ?? price, price); return { ...r, price, lo, hi, below: year ? price / hi - 1 : r.below, above: year ? price / lo - 1 : null }; }
/**
 * A rough number from one closing price a week (0 where none was printed), for shares that the SEC prints too rarely for the exact one, and for today when somebody types the price.
 * known: { lo, hi } of the year from all printed prices. today: { price, after }, after being the trading days since the last week ended. Null with fewer than 26 prices, or 20 next to one of today, because the year moves on while the SEC is late. Null too when none is of the last two weeks.
 * Tried in December 2026 against every daily close: 1,914 shares without an exact number, half within 5 points and eight of ten within 10; 3,334 shares with the price of the day typed in, half within 5 and 85% within 10.
 */
export function roughly(weeks, known = null, today = null) {
  const a = new Float64Array(weeks.length * 5 + (today?.after || 0)); weeks.forEach((p, w) => { a[w * 5 + 4] = p; }); if (today) a[a.length - 1] = today.price;
  const g = gauge(a, a.length - 1, today ? 20 : 26); if (!g) return null; const seen = weeks.filter(p => p > 0), lo = Math.min(known?.lo ?? Math.min(...seen), g.price), hi = Math.max(known?.hi ?? Math.max(...seen), g.price), x = { ...g, range: known && hi > lo ? (g.price - lo) / (hi - lo) * 100 : g.range };
  const have = Object.keys(PARTS).filter(k => x[k] != null), sum = f => have.reduce((s, k) => s + f(k), 0); return { score: Math.round(sum(k => PARTS[k][0] * x[k]) / sum(k => PARTS[k][0])), parts: Object.keys(PARTS).map(k => (x[k] == null ? null : Math.round(x[k]))), price: g.price, off: g.off, below: g.below, lo, hi, rough: true, now: Boolean(today) };
}
/** Trading days after one day up to another, counted as weekdays. A holiday more or less does not move the number. */
export function weekdays(from, to) { let n = 0; for (let t = Date.parse(from + 'T00:00Z') + 864e5; t <= Date.parse(to + 'T00:00Z'); t += 864e5) if (new Date(t).getUTCDay() % 6) n++; return n; }
/** The largest step between two weeks that looks like a share split, or null: { from, since, to, day }, the two prices with the last day of their weeks. ends: the last day of each week. */
export function jump(weeks, ends) { let last = -1, best = null; weeks.forEach((p, i) => { if (!(p > 0)) return; if (last >= 0) { const q = Math.max(p / weeks[last], weeks[last] / p); if (q >= 1.9 && (!best || q > best.q)) best = { q, from: weeks[last], since: ends[last], to: p, day: ends[i] }; } last = i; }); return best && { from: best.from, since: best.since, to: best.to, day: best.day }; }

/** The price of a share. Under a dollar two digits would say too little. */
export const cost = p => p.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: p < 1 ? 4 : 2 });
export const pc = x => `${Math.abs(Math.round(x * 100))}%`;
const pick = (v, l) => l[[25, 45, 55, 75].filter(x => v >= x).length];
/**
 * Why a share has its number: { name, value, says, weight } for each part that can be told in words, weight in percent of the number.
 * How calm the last month was is part of the number, but with a price on every second day it is too rough to say by itself. r.since: the day of the last printed price, in words, for a number of today.
 */
export function reasons(r) {
  const [trend, range, rsi, calm] = r.parts, W = Object.values(PARTS).map(p => p[0]), all = W.reduce((s, w, i) => s + (r.parts[i] == null ? 0 : w), 0), weight = i => Math.round(100 * W[i] / all), [cost, stood] = r.now && !r.of ? ['costs', 'stands'] : ['cost', 'stood'], off = pc(r.off), half = r.now && !r.of ? 'over the last half year' : 'over the half year before';
  const place = r.below > -0.005 ? `It ${stood} at the highest price of the year that is known here.` : r.above != null && r.above < 0.005 ? `It ${stood} at the lowest price of the year that is known here, ${pc(r.below)} under the highest.` : `It ${stood} ${pc(r.below)} under its highest price of the year${r.above == null ? '' : ` and ${pc(r.above)} above its lowest`}.`;
  return [
    trend != null && { name: 'Against its average', value: trend, weight: weight(0), says: off === '0%' ? `It ${cost} what it did on average ${half}.` : `It ${cost} ${off} ${r.off < 0 ? 'less' : 'more'} than on average ${half}.` },
    range != null && { name: 'Within its year', value: range, weight: weight(1), says: place },
    rsi != null && { name: r.now ? `Since ${r.since}` : 'Its last two weeks', value: rsi, weight: weight(2), says: r.now ? (pc(r.moved) === '0%' ? 'It is back where it was.' : `It ${r.moved < 0 ? 'fell' : 'rose'} ${pc(r.moved)}.`) : pick(rsi, ['Its falls were much larger than its rises.', 'Its falls were larger than its rises.', 'It rose about as much as it fell.', 'Its rises were larger than its falls.', 'Its rises were much larger than its falls.']) },
  ].filter(Boolean).map(x => ({ ...x, calm: calm == null ? 0 : weight(3) }));
}
/** How the number moved: "up from 24 a week ago". */
export function since(now, then, when) { if (!Number.isFinite(then)) return ''; const a = shown(now), b = shown(then); return a === b ? `the same as ${when}` : `${a > b ? 'up' : 'down'} from ${b} ${when}`; }
const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** What the insiders of a company did: "sold 3 times and never bought". */
export const traded = (buys, sells) => (buys && sells ? `bought ${times(buys)} and sold ${times(sells)}` : buys ? `bought ${times(buys)} and never sold` : sells ? `sold ${times(sells)} and never bought` : 'neither bought nor sold');
/** The same about all their trades: also what they bought outside the market, and which sales nobody chose on that day. since: the first day, in words. */
export function deeds(rows, since) {
  const off = rows.filter(r => outside(r)), sold = rows.filter(r => !r.b), set = sold.filter(r => !chosen(r)), n = set.length, buys = rows.length - sold.length - off.length, lots = rows.filter(r => r.b && r.w === 'b').length;
  return [`Its insiders ${buys || !off.length ? traded(buys, sold.length) : sold.length ? `sold ${times(sold.length)}` : 'sold nothing'} since ${since}, not counting sales under $100,000.`, lots && `${lots < buys ? `${lots === 1 ? 'One' : lots} of the purchases ${lots === 1 ? 'was' : 'were'}` : lots === 1 ? 'The purchase was' : 'All of the purchases were'} ${lots === 1 ? 'one block at a single price, most likely from one seller' : 'blocks, each at a single price and most likely from one seller'}.`, off.length && `They ${buys ? 'also ' : ''}bought ${times(off.length)}${buys ? '' : ', but only'} outside the market: ${howBought(off)}.`,
    n && `${n < sold.length ? `${n === 1 ? 'One' : n} of the sales ${n === 1 ? 'was' : 'were'}` : n === 1 ? 'The sale was' : 'All of the sales were'} made ${howSold(set)}.`].filter(Boolean).join(' ');
}

/** What House members reported about a share, by how many of them. trades: { name, date, filed }. Somebody who reported nothing but old trades is counted apart, see late.js. */
export function reported(trades) {
  const all = new Set(trades.map(t => t.name)).size, n = new Set(trades.filter(timely).map(t => t.name)).size, more = all - n; if (!all) return 'No House member reported a trade in it in the last 120 days.';
  const say = (k, one = 'member') => `${k === 1 ? 'One House ' : `${k} House `}${k === 1 ? one : one + 's'} reported trades in it in the last 120 days`; if (!n) return `${say(more)}, but all of these were more than ${OLD} days old.`;
  return `${say(n)}.${more ? ` ${more === 1 ? 'Another one' : `${more} others`} reported only trades that were more than ${OLD} days old.` : ''}`;
}

/** What people call the best-known companies and funds, where the list of the SEC writes it differently or lacks it. A word in brackets is one more name that finds it, next to those that the whole site knows, see names.js. */
export const CALLED = { AAPL: 'Apple', ABBV: 'AbbVie', ADBE: 'Adobe', AMAT: 'Applied Materials', AMD: 'AMD', AMZN: 'Amazon', ANT: 'Anthropic', ASML: 'ASML', AVGO: 'Broadcom', AXP: 'American Express (Amex)', BAC: 'Bank of America (BofA)', 'BRK-A': 'Berkshire Hathaway', 'BRK-B': 'Berkshire Hathaway', BP: 'BP', CAT: 'Caterpillar', COST: 'Costco', CRM: 'Salesforce', CSCO: 'Cisco', CVS: 'CVS Health', CVX: 'Chevron', DIS: 'Disney', EBAY: 'eBay', FDX: 'FedEx', GE: 'GE Aerospace', GEV: 'GE Vernova', GM: 'General Motors', GOOG: 'Alphabet (Google, YouTube)', GOOGL: 'Alphabet (YouTube)', GS: 'Goldman Sachs', HD: 'Home Depot', HPE: 'Hewlett Packard Enterprise', HPQ: 'HP', IBM: 'IBM', INTC: 'Intel', JNJ: 'Johnson & Johnson', JPM: 'JPMorgan Chase', KLAC: 'KLA', KO: 'Coca-Cola (Coke)', LLY: 'Eli Lilly', LOW: 'Lowe’s', MA: 'Mastercard', MCD: 'McDonald’s', META: 'Meta (Instagram, WhatsApp)', MMM: '3M', MRK: 'Merck', MS: 'Morgan Stanley', MSFT: 'Microsoft', MU: 'Micron', NFLX: 'Netflix', NKE: 'Nike', NVDA: 'Nvidia', NVO: 'Novo Nordisk', ORCL: 'Oracle', PEP: 'PepsiCo', PG: 'Procter & Gamble', PLTR: 'Palantir', PYPL: 'PayPal', QCOM: 'Qualcomm', QQQ: 'Invesco QQQ (Nasdaq 100)', RTX: 'RTX', SBUX: 'Starbucks', SNAP: 'Snap', SPY: 'SPDR S&P 500', T: 'AT&T', TMUS: 'T-Mobile', TSLA: 'Tesla', TSM: 'TSMC', UBER: 'Uber', UNH: 'UnitedHealth', UPS: 'UPS', USB: 'U.S. Bancorp', V: 'Visa', VZ: 'Verizon', WFC: 'Wells Fargo', WMT: 'Walmart', XOM: 'ExxonMobil', XYZ: 'Block (Cash App)',
  AGG: 'iShares US bonds', ARKK: 'ARK Innovation', BND: 'Vanguard US bonds', DIA: 'SPDR Dow Jones (Dow 30)', EEM: 'iShares emerging markets', EFA: 'iShares Europe, Australia, Asia', GDX: 'VanEck gold miners', GLD: 'SPDR Gold', IEFA: 'iShares Core Europe, Australia, Asia', IEMG: 'iShares Core emerging markets', IJH: 'iShares S&P mid-cap', IJR: 'iShares S&P small-cap', ITOT: 'iShares US total market', IVV: 'iShares S&P 500', IWM: 'iShares Russell 2000 (small companies)', JEPI: 'JPMorgan Equity Premium Income', QQQM: 'Invesco Nasdaq 100', RSP: 'Invesco S&P 500 Equal Weight', SCHD: 'Schwab US Dividend', SCHG: 'Schwab US large-cap growth', SLV: 'iShares Silver', SMH: 'VanEck Semiconductors', SOXX: 'iShares Semiconductors', SPCX: 'SpaceX', SPYM: 'SPDR Portfolio S&P 500', TLT: 'iShares 20+ year Treasuries', TQQQ: 'ProShares UltraPro QQQ', VB: 'Vanguard small-cap', VEA: 'Vanguard developed markets', VGT: 'Vanguard Information Technology', VIG: 'Vanguard Dividend Appreciation', VNQ: 'Vanguard Real Estate', VO: 'Vanguard mid-cap', VOO: 'Vanguard S&P 500', VT: 'Vanguard Total World', VTI: 'Vanguard US total market', VTV: 'Vanguard Value', VUG: 'Vanguard Growth', VWO: 'Vanguard emerging markets', VXUS: 'Vanguard Total International', XLE: 'SPDR Energy', XLF: 'SPDR Financials', XLI: 'SPDR Industrials', XLK: 'SPDR Technology', XLP: 'SPDR Consumer Staples', XLU: 'SPDR Utilities', XLV: 'SPDR Health Care', XLY: 'SPDR Consumer Discretionary' };
/** The name of a company without its legal form: "Nvidia Corp /De/" is "Nvidia". */
export function spoken(name) { let s = name.replace(/\s*[/\\](?:[A-Za-z ]{2,4}[/\\]?)?\s*$/, '').trim(), was; do { was = s; s = s.replace(/[\s,]+(inc|incorporated|corp|corporation|company|co|ltd|limited|plc|l\.?p|llc|n\.?v|s\.?a|a\.?g|s\.?e)\.?$/i, '').replace(/[\s,&]+$/, ''); } while (s !== was && s); return s || name; }
const KIND = { P: ' preferred ', WT: ' warrants', UN: ' units', RI: ' rights' };
/** What to call a share: as people do where that is known, else the name on the list of the SEC. title: puts a shouted name into normal letters. */
export function called(ticker, name, title = s => s) { const [, base, kind, letter = ''] = ticker.match(/^([A-Z]+)-(P|WT|UN|RI)([A-Z]?)$/) || [null, ticker, '']; return (Object.hasOwn(CALLED, base) ? CALLED[base].replace(/ \(.*/, '') : spoken(title(name)) || ticker) + (kind ? KIND[kind] + letter : ''); }
/** Issuers whose other tickers are notes and funds of their own, by their number at the SEC, with the ticker of the issuer itself where it has one. How a note on oil is doing says nothing about the bank that sold it. */
const ISSUERS = { 927971: 'BMO', 1159508: 'DB', 19617: 'JPM', 831001: 'C', 1050446: 'MSTR', 1137774: 'PRU', 732717: 'T', 898174: 'RGA', 1004434: 'AMG', 821130: 'AD', 1114446: '', 312070: '', 1053092: '', 1415311: '', 1793497: '', 1610940: '', 1471824: '', 1479247: '' };
/** The list of the SEC with those named for what they are: “BNKU, issued by Bank Of Montreal”. */
export const issued = (all, title = s => s) => all.map(r => (Object.hasOwn(ISSUERS, r[1]) && r[0] !== ISSUERS[r[1]] && !r[0].includes('-') ? [r[0], r[1], `${r[0]}, issued by ${spoken(title(r[2]))}`] : r));

const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/&/g, ' AND ').replace(/['’.]/g, '').replace(/[^A-Z0-9]+/g, ' ').trim(), tight = s => s.replace(/ /g, ''), read = new WeakMap();
/** Every other name of a share by its ticker: what it is called here, and then the everyday names of the whole site. */
const NAMES = new Map(Object.entries(CALLED)); for (const [name, t] of Object.entries(EVERYDAY)) NAMES.set(t, NAMES.has(t) ? `${NAMES.get(t)} ${name}` : name);
/** The list of companies once, in the form that is compared with what somebody types, and those of them that are at the SEC. */
const ready = all => { if (read.get(all)?.rows.length !== all.length) read.set(all, { at: all.filter(x => x[1]), rows: all.map(([t, , c]) => { const n = plain(c), also = plain(NAMES.get(t) || ''); return { t, c, T: tight(plain(t)), n: ' ' + n, N: tight(n), also: ' ' + also, A: tight(also), one: n.split(' ')[0] }; }) }); return read.get(all); };
/**
 * Whether a row fits what somebody typed into a filter: by the rule of has() in names.js, which alone decides about everyday names such as P&G, or because every typed word begins a word of one of its texts or of what people call the company, when a text is its ticker.
 * A word in letters that no text here has, such as Greek ones, finds nothing. Dots, accents and apostrophes do not matter, words joined by a sign stay together ("at&t"), and a space may be missing ("tmobile"), but never between two texts.
 */
export function matches(typed, ...texts) {
  const Q = plain(typed); if (!Q) return has(typed, ...texts); if (tight(Q).length > 1 && has(typed, ...texts)) return true; if (Object.hasOwn(EVERYDAY, flat(typed))) return false;
  const l = texts.map(x => ' ' + plain(NAMES.has(x) ? `${x} ${NAMES.get(x)}` : x || '')), glued = q => q.length > 3 && l.some(s => { const w = s.split(' '); return w.some((_, i) => w.slice(i, i + 5).join('').startsWith(q)); });
  return typed.trim().split(/\s+/).every(t => { const w = plain(t); return w ? l.some(s => s.includes(' ' + w)) || glued(tight(w)) : !/[\p{L}\p{N}]/u.test(t); }) || (!/[^\P{L}\p{Script=Latin}]/u.test(typed) && glued(tight(Q)));
}
/** Letters to change, add, drop or swap to get from one word to the other, or more than `most`. */
export function apart(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1; let two = [], one = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(one[j] + 1, now[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? two[j - 2] + 1 : Infinity); if (Math.min(...now) > most) return most + 1; two = one; one = now; } return one[b.length];
}
/**
 * The ticker that the typed words mean on the whole site, see companyOf() in same.js. Between a whole name and a part of one stand the tickers of funds, which only this list has: "VOO" is one, and "sea" is Sea Ltd.
 * Of a company with several tickers the one that most funds hold: "berkshire" is BRK-B and not BRK-A.
 */
function meant(all, listed, typed, place) {
  const own = byTicker(listed, typed), c = own || firmOf(listed, typed) || byTicker(all, typed) || companyOf(listed, typed, place); return c && (own || !c[1] ? c : listed.filter(x => x[1] === c[1]).reduce((a, b) => (place(b[0]) < place(a[0]) ? b : a), c))[0];
}
/**
 * The listed companies that fit what somebody has typed so far: { t, c, near }. First the one that is meant, and then the others, the most widely owned first.
 * all: [ticker, number at the SEC, name] rows, without a number for a fund that the SEC does not list. place(ticker): see placeOf() in same.js.
 * When nothing fits, the names that are one or two letters away, marked as near.
 */
export function suggest(all, typed, place = () => Infinity, n = 7) {
  const Q = plain(typed), q = tight(Q); if (!q) return []; const { at: listed, rows: l } = ready(all), own = x => Math.min(place(x.t), 1e9), first = q.length > 2 ? meant(all, listed, typed, place) : byTicker(all, typed)?.[0], best = (a, b) => a.at - b.at || own(a.x) - own(b.x) || a.x.n.length - b.x.n.length || a.x.t.length - b.x.t.length || (a.x.t < b.x.t ? -1 : a.x.t > b.x.t ? 1 : 0), give = (m, near) => m.sort(best).slice(0, n).map(({ x }) => ({ t: x.t, c: x.c, near }));
  const fits = x => (x.t === first ? -1 : x.T === q ? 0 : x.T.startsWith(q) || x.N.startsWith(q) || x.also.includes(' ' + Q) || (x.A && x.A.startsWith(q)) ? 1 : x.n.includes(' ' + Q) ? 2 : 9), found = l.map(x => ({ x, at: fits(x) })).filter(m => m.at < 9); if (found.length) return give(found, false);
  if (q.length < 4) return []; const most = q.length < 6 ? 1 : 2; return give(l.map(x => ({ x, at: Math.min(...[x.one, x.N.slice(0, q.length), x.A.slice(0, q.length)].filter(s => s.length > 2).map(s => apart(q, s, most)), most + 1) })).filter(m => m.at <= most), true);
}

/**
 * The map of shares: every name stands at its number from 0 to 100, and moves up a row when its place is taken. items: { t, score }, wide: the room in pixels, sizeOf(t): the width of a name.
 * Gives each item back with x, its left edge, and row, counted from the bottom.
 */
export function swarm(items, wide, sizeOf, gap = 4) {
  const rows = []; return [...items].sort((a, b) => a.score - b.score || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)).map(it => {
    const w = sizeOf(it.t), x = Math.max(0, Math.min(wide - w, it.score / 100 * wide - w / 2)); let row = 0; while (rows[row] > x - gap) row++; rows[row] = x + w; return { ...it, x: +x.toFixed(1), row };
  });
}
/** Calendar days from a day such as 2026-11-27 to today, where the visitor is. */
export const age = (day, now = new Date()) => Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.parse(day + 'T00:00Z')) / 864e5);
