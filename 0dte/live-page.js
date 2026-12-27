// The page Live Session. What the engine knows and decides is in live.js; this file watches the market and draws.
import { $, h, fill, toast } from '../assets/lib/dom.js';
import { candleChart } from '../assets/lib/chart.js';
import { loadData } from '../assets/lib/data.js';
import { CLOSE, at, cash, compact, joined, nextOpen, price, runs, session, signed, span } from './live.js';
import { MARKETS, candles, newest, stream } from './data.js';
import { groupDays, hhmm, makeBar, nyParts } from './engine.js';
import { unpack } from './history.js';
import { about, isSession } from './calendar.js';
import { notice } from './news.js'; import { deep, onDay } from './prior.js';
import * as movesPage from './moves-page.js';

let tools, P = null, alerts = false, readings = null; export const setup = t => { tools = t; };
const STATE = { before: 'Not open yet', building: 'Building the range', waiting: 'Watching', open: 'In a trade', done: 'Done for today' };
const MARK = { ok: ['', '✓', 'yes'], no: ['', '✕', 'no'], wait: ['muted', '…', 'not yet'], off: ['muted', '–', 'no rule'] };
const dayName = (d, how = 'long') => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { weekday: how, month: how, day: 'numeric', timeZone: 'UTC' });
const mine = (ms, day) => new Date(ms).toLocaleString('en-US', { ...(day && { weekday: 'long' }), hour: 'numeric', minute: '2-digit' });
const market = () => (tools.market() === 'ETH' ? 'ETH' : 'BTC');

/** The page came to the front, or the data changed. Ends once it is drawn. */
export function open() { if (!P || P.market !== market()) return start(); }
/** Another page came to the front. With alerts on it keeps watching. */
export function leave() { if (P && !alerts) stop(); }
export function restart() { if (P) start(); }

/** Watching starts by itself, so only the way back to it stands out. */
const button = () => { const b = $('#liveBtn'); b.textContent = P ? 'Stop watching' : 'Start watching'; b.classList.toggle('primary', !P); };
function stop() { if (!P) return; clearInterval(P.clock); clearInterval(P.ask); P.end?.(); P = null; document.title = tools.title(); button(); }
/** `was` is the exchange that fell silent, when the page begins again because of that. */
async function start(was) {
  stop(); const p = P = { was, market: market(), keep: new Map(), days: new Map(), forming: null, line: '', gamma: null, far: null, told: null, last: null, drawn: {}, at: 0, deep: deep(tools.config().prior) };
  button(); const host = $('#liveOut'); tools.busy(host, 'Loading today’s session');
  readings ||= loadData('gamma/index.json').catch(() => { readings = null; return null; });
  await load(p); if (P !== p) return; if (!p.source) return retry(p, host); return begin(p, host);
}
function retry(p, host) { fill(host, h('div', { class: 'note' }, `${p.error}. It will try again in 30 seconds.`)); p.ask = setInterval(async () => { if (p.busy) return; await load(p); if (P !== p || !p.source) return; clearInterval(p.ask); begin(p, host); }, 30000); }
function begin(p, host) {
  p.box = Object.fromEntries(['head', 'line', 'terms', 'trade', 'chart', 'far', 'checks', 'log', 'past'].map(k => [k, h('div', { class: { chart: 'candles', head: 'stack' }[k] })])); p.box.said = h('p', { class: 'sr', 'aria-live': 'polite' });
  fill(host, p.was && p.was !== p.source && h('div', { class: 'note', role: 'alert' }, `${p.was} has not answered for five minutes. From here on the prices come from ${p.source}. The range and the trade are worked out again from them, so they can differ from what stood here before.`), h('div', { class: 'panel stack' }, p.box.head, h('div', {}, p.box.line, p.box.terms)), p.box.trade, h('div', { class: 'stack' }, p.box.chart, p.box.far, tools.candleKey()), h('div', { class: 'grid2' }, p.box.checks, p.box.log), p.box.past, p.box.said);
  p.end = stream({ market: p.market, source: p.source, onState: s => { if (P !== p) return; const back = s === 'live' && p.line === 'lost'; p.line = s; if (back) load(p); }, onBar: b => bar(p, b) });
  // While the line is down, and when a candle is missing, the closed candles come the plain way. After five minutes without an answer the page begins again, with whoever answers then, and says so.
  p.ask = setInterval(() => { if (p.busy) return; if ((p.line !== 'live' && now().on) || lacks(p)) load(p).then(() => { if (P === p && p.error && Date.now() - p.at > 3e5) start(p.source); else step(p, true); }); else p.at = Date.now(); }, 30000); p.clock = setInterval(() => step(p), 1000); distance(p); return step(p, true);
}
/** Closed candles of the last sessions. The exchange that began stays: another one has other prices, and with them the range and an open trade would turn into others in the middle of the day. */
async function load(p) {
  // An exchange that is slow can take longer than the time to the next try. Then nobody asks a second time.
  p.busy = (p.busy || 0) + 1; try { const r = await candles({ market: p.market, days: p.deep ? 45 : 8, keep: p.keep, only: p.source }); p.days = groupDays(r.bars); p.source = r.source.split(' ')[0]; p.error = null; p.at = Date.now(); if (p.forming && p.days.get(p.forming.date)?.at(-1)?.min >= p.forming.min) p.forming = null; } catch (e) { p.error = e.message; } finally { p.busy--; }
}
/** A candle has closed and is not here: its message was lost, or the exchange sends none, as Coinbase. */
const lacks = p => { const [d, m] = newest(Date.now()); return !(p.days.get(d)?.at(-1)?.min >= m); };
async function distance(p) { const d = now(p); if (d.bars.length) { p.farOf = d.date; p.far = null; p.far = await movesPage.lines(p.market, d.date, d.bars); if (P === p) step(p, true); } }
/** A price arrived. */
function bar(p, [ms, o, hi, lo, c, closed]) {
  if (P !== p) return; const b = makeBar(ms, o, hi, lo, c), t = now(); if (b.date !== t.date || b.min < 570 || b.min >= CLOSE) { p.price = c; return; }
  p.price = c; let l = p.days.get(b.date); if (!l) p.days.set(b.date, l = []);
  if ((l.at(-1)?.min ?? 565) < b.min - 5 && Date.now() - p.at > 8000) { p.at = Date.now(); load(p); }   // a candle is missing in between
  if (closed) { if (!l.length || l.at(-1).min < b.min) l.push(b); p.forming = null; return step(p, true); }
  p.forming = p.source === 'Coinbase' ? joined(b, l.at(-1)) : b; if (Date.now() - (p.seen || 0) > 1000) step(p);
}
/** Which session is on the page: today's while it is open and after it, or the last one. */
function now(p = P) {
  const t = Date.now(), { date, min } = nyParts(t), work = isSession(date), on = work && runs(min, p?.days.get(date)?.at(-1)?.min);
  const show = on || (work && min >= CLOSE && p?.days.has(date)) ? date : [...(p?.days.keys() || [])].filter(d => d < date).at(-1) || date;
  return { t, day: date, date: show, min: on ? min : CLOSE, on, today: show === date, bars: p?.days.get(show) || [] };
}
/** Fills a part of the page only when what it shows has changed, so nothing flickers or loses its place. */
function put(p, name, key, build) { if (p.drawn[name] === key) return; p.drawn[name] = key; fill(p.box[name], build()); }

function step(p, all = false) {
  if (P !== p || !p.box) return; p.seen = Date.now(); const d = now(p), cfg = tools.config(), forming = d.on && p.forming?.date === d.date ? p.forming : null; if (d.date !== p.farOf && d.bars.length) distance(p);
  if (deep(cfg.prior) && !p.deep) { p.deep = true; return load(p).then(() => step(p, true)); }   // the average of 20 days asks for more days than the page shows
  return Promise.resolve(readings).then(file => { if (P !== p) return; const g = unpack(file, p.market).find(x => x.date === d.date); p.gamma = g?.callWall ? g : null; paint(p, d, cfg, forming, all); });
}
function paint(p, d, cfg, forming, all) {
  put(p, 'past', JSON.stringify([d.date, cfg, [...p.days.keys()]]), () => past(p, d, cfg));
  if (!d.bars.length && !forming) { fill(p.box.head, h('p', {}, d.on ? 'The session has just opened. The first prices are on their way.' : 'The exchange has no prices for the last sessions.')); p.drawn.head = null; for (const k of ['trade', 'chart', 'far', 'checks', 'log']) put(p, k, d.date, () => ''); return; }   // what the last session drew
  const s = session({ date: d.date, bars: d.bars, forming, min: d.min, cfg, gamma: p.gamma, facts: onDay(p.days, d.date, d.bars.length ? d.bars : [forming]), before: p.last?.date === d.date ? p.last.trade : null }), first = (d.bars[0] || forming).o, tag = d.on ? STATE[s.state] : d.today ? 'Session over' : 'Last session';
  // Only an end that was seen while its bar was open has to be remembered. Closed bars tell the rest again every time.
  p.last = { date: d.date, trade: s.trade && !s.trade.open && (forming || p.last?.trade) ? s.trade : null };
  const wait = d.on ? s.next && at(d.date, s.next.min) - d.t : nextOpen(d.t) - d.t, shown = d.on ? s.price : p.price ?? s.price, line = !d.on ? '' : p.line !== 'live' && p.error ? `${p.source} does not answer, so this is its last price. It is asked again every 30 seconds` : `${p.source}, ${p.line !== 'live' ? 'a new price every 5 minutes' : p.source === 'Binance' ? 'a new price every 2 seconds' : 'every trade'}`;
  put(p, 'head', JSON.stringify([s.title, s.why, shown, tag, wait == null ? 0 : span(wait), d.date, p.line, d.day]), () => [about(d.day) && h('p', {}, about(d.day)), h('div', { class: 'row between' }, h('h2', {}, d.on ? s.title : `${dayName(d.date)}: ${s.title[0].toLowerCase() + s.title.slice(1)}`), h('span', { class: 'tag' }, tag)), s.why && h('p', {}, s.why),
    h('div', { class: 'stats' }, tools.stat('Price', price(shown), `${MARKETS[p.market].name}, ${d.on || p.price == null ? `${signed(s.price / first - 1)} from the open` : p.line === 'live' ? 'now' : 'the last price seen'}`),
      d.on ? s.next && tools.stat(s.next.text, span(wait), `${mine(at(d.date, s.next.min))} your time`) : tools.stat('Next session', span(wait), `opens ${mine(nextOpen(d.t), true)} your time`),
      p.gamma && tools.stat(d.today ? 'Gamma before the open' : 'Gamma that morning', compact(p.gamma.net), p.gamma.net > 0 ? 'hedging calms the price' : 'hedging adds to moves'))]);
  // On its own, because the numbers above it are built again every two seconds, and a link must not go away under a finger.
  put(p, 'line', line, () => line && h('p', { class: 'muted small' }, `${line}.`)); put(p, 'terms', JSON.stringify([cfg, d.day]), () => h('p', { class: 'muted small' }, notice(d.day), `The rule: ${tools.rules(cfg)} ${cfg.cash ? `$${cfg.cash.toLocaleString('en-US')} in a trade` : `$${cfg.multiplier} a point`}, $${cfg.costPerTrade} for costs. `, h('a', { href: '#backtest', onclick: () => tools.ask('setup') }, 'Change the rule'), ' or ', tools.change()));
  put(p, 'trade', JSON.stringify(s.trade), () => s.trade && position(s.trade));
  const c = p.box.chart, bars = forming ? [...d.bars, forming] : d.bars; if (all || (forming && Date.now() - (p.inked || 0) > 2000 && !c.matches(':hover'))) {
    p.inked = Date.now(); const t = s.trade, levels = [s.orb && { v: s.orb.high, name: 'Range high' }, s.orb && { v: s.orb.low, name: 'Range low' }, t && { v: t.tp, name: 'Target' }, t && { v: t.sl, name: 'Stop' }, ...(p.far?.levels || [])].filter(Boolean);
    candleChart(c, { bars, slots: d.on ? Math.min(78, Math.max(30, bars.length + 10)) : 0, levels, marks: [t && { min: t.since - 5, v: t.entry, name: 'Entry' }, t && !t.open && { min: t.until - 5, v: t.exit, name: 'Exit' }].filter(Boolean), label: `${p.source}, session of ${dayName(d.date)}`, fmt: price, time: b => hhmm(b.min) });
  }
  const b = d.bars.at(-1), far = p.farOf === d.date && b && p.far; put(p, 'far', far ? `${d.date} ${b.min} ${b.c}` : '', () => far && h('p', { class: 'muted small' }, far.say(b)));
  put(p, 'checks', JSON.stringify(s.checks), () => s.checks.length > 0 && h('div', { class: 'stack' }, h('h3', {}, 'The rules, one by one'), h('ul', { class: 'lv-checks' }, s.checks.map(x => h('li', {}, h('span', { class: MARK[x.state][0], 'aria-hidden': 'true' }, MARK[x.state][1]), h('div', {}, h('b', {}, x.name), h('span', { class: 'sr' }, `: ${MARK[x.state][2]}`), h('span', { class: 'muted small' }, x.text)))))));
  put(p, 'log', JSON.stringify(s.log), () => h('div', { class: 'stack' }, h('h3', {}, 'The day, note by note'), h('ol', { class: 'lv-log', tabindex: 0, 'aria-label': 'Notes of the day, newest first' }, [...s.log].reverse().map(l => h('li', { class: l.kind }, h('time', {}, hhmm(l.min)), h('span', {}, l.text))))));
  tell(p, d, s);
}
function position(t) {
  const way = t.long ? 1 : -1, place = v => Math.max(0, Math.min(100, 100 * (v - t.sl) / (t.tp - t.sl))), far = v => signed(v / t.exit - 1);
  return h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, t.open ? `${t.side} since ${hhmm(t.since)}` : `${t.side}, ${hhmm(t.since)} to ${hhmm(t.until)}`), h('span', { class: 'tag ' + (t.dollars > 0 ? 'good' : 'bad') }, t.open ? 'On paper, open' : 'On paper, closed')),
    h('div', { class: 'stats' }, tools.stat(t.open ? 'Profit now' : 'Profit', cash(t.dollars), `${signed(t.move)}, ${Math.abs(t.risks).toFixed(1)} times what it risks`, t.dollars > 0 ? 'good' : 'bad'), tools.stat('Entry', price(t.entry), t.open ? `now ${price(t.exit)}` : `out at ${price(t.exit)}`), tools.stat('Stop', price(t.sl), t.open ? `${far(t.sl)} from here` : ''), tools.stat(t.wall ? 'Target, at the wall' : 'Target', price(t.tp), t.open ? `${far(t.tp)} from here` : '')),
    h('div', { class: 'need', role: 'img', 'aria-label': `The price is ${Math.round(place(t.exit))}% of the way from the stop to the target.` }, h('i', { style: `background:var(--${way * (t.exit - t.entry) >= 0 ? 'good' : 'bad'});left:${Math.min(place(t.exit), place(t.entry))}%;width:${Math.abs(place(t.exit) - place(t.entry))}%` }), h('b', { style: `left:${place(t.entry)}%;background:var(--slate)` }), h('b', { style: `left:${place(t.exit)}%` })), h('div', { class: 'row between small muted' }, h('span', {}, 'Stop'), h('span', {}, 'Target')));
}
/** The sessions before this one, with the same rules and the gamma of their mornings where it was read. */
function past(p, d, cfg) {
  const days = [...p.days].filter(([date, l]) => date < d.date && l.length > 60).slice(-5).reverse(); if (!days.length) return '';
  Promise.resolve(readings).then(file => { const g = new Map(unpack(file, p.market).map(x => [x.date, x])); fill(box, tools.grid(['Session', 'What happened', { t: 'Profit', r: 1 }], days.map(([date, bars]) => { const s = session({ date, bars, cfg, gamma: g.get(date) || null, facts: onDay(p.days, date, bars) }); return [dayName(date, 'short').replaceAll(' ', '\u00a0'), s.trade ? `${s.trade.side} at ${hhmm(s.trade.since)}. ${s.why}` : `${s.title}. ${s.why}`, s.trade ? h('span', { class: s.trade.dollars > 0 ? 'good' : 'bad' }, cash(s.trade.dollars)) : '—']; }))); });
  const box = h('div'); return h('div', { class: 'stack' }, h('h3', {}, 'The sessions before it'), box, h('p', { class: 'muted small' }, 'A few sessions prove nothing. ', h('a', { href: '#backtest' }, 'The backtest has up to five years'), '.'));
}
/** Says what is new: to a screen reader always, as a notification when alerts are on. Nothing that was there when the page opened. */
function tell(p, d, s) {
  document.title = d.on ? `${price(s.price)} · ${s.title}` : tools.title(); const keys = s.log.filter(l => l.kind).map(l => `${d.date} ${l.min} ${l.text}`), fresh = p.told ? s.log.filter(l => l.kind && !p.told.has(`${d.date} ${l.min} ${l.text}`)) : []; p.told = new Set([...(p.told || []), ...keys]); if (!fresh.length || !d.today) return;
  const text = fresh.map(l => l.text).join(' '); p.box.said.textContent = text; if (alerts && Notification.permission === 'granted') try { new Notification(`0DTE: ${s.title}`, { body: text, tag: '0dte' }); } catch { /* phones allow notifications only from a service worker */ }
}

export function wire() {
  $('#liveBtn').onclick = () => { if (!P) return start(); stop(); };
  const b = $('#notifyBtn'), show = () => { b.setAttribute('aria-pressed', alerts); b.textContent = alerts ? 'Alerts are on' : 'Alert me on this device'; };
  b.onclick = async () => {
    if (alerts) { alerts = false; return show(); } if (!('Notification' in window)) return toast('This browser has no notifications.');
    if (await Notification.requestPermission() !== 'granted') return toast('Alerts are blocked in your browser settings.'); alerts = true; show(); toast('You hear of every breakout, entry and exit while this page stays open, also while you are on another of its pages.', 6000); if (!P) start();
  };
}
