import { $, h, fill, tabs, toast, download, money, pct, compact } from '../assets/lib/dom.js';
import { lineChart, barChart, candleChart } from '../assets/lib/chart.js';
import { toCsv } from '../assets/lib/csv.js';
import { chain, gammaByStrike, gammaProfile } from '../assets/lib/deribit.js';
import { loadData } from '../assets/lib/data.js';
import * as E from './engine.js';
import { coin, halves } from './luck.js';
import { simulate, candles, saved, volatility, MARKETS } from './data.js';
import { recall, remember, forget } from './keep.js';
import { fair, parts, stepFor, walk } from './years.js';
import { unpack } from './history.js';
import * as forward from './forward-page.js';
import * as replay from './replay-page.js';
import * as rulesPage from './rules-page.js';
import * as movesPage from './moves-page.js';
import * as livePage from './live-page.js'; import * as exitsPage from './exits-page.js';
import * as runsPage from './runs-page.js'; import * as newsPage from './news-page.js'; import { notice } from './news.js';
import { byCalm } from './rules.js';

const S = { bars: null, days: null, label: '', gexText: null, results: null, cfg: null, key: '', sub: {} };
const num = id => { const v = $(id).value.trim(); return v === '' ? null : +v; };
const RESULT = { TRADED: 'Traded', NO_BREAKOUT: 'No breakout', GEX_FILTERED: 'Skipped: GEX', FILTERED: 'Skipped: filter' };

function config() {
  const chop = num('#chop'), cap = num('#maxOrb') || null, pct = $('#orbUnit').value === 'pct', cash = $('#sizeUnit').value === 'cash';
  return { ...E.DEFAULTS, direction: $('#direction').value || null, stopPct: num('#stop') / 100, targetPct: num('#target') / 100, maxOrbRange: pct ? null : cap, maxOrbPct: pct && cap ? cap / 100 : null,
    chopThreshold: chop == null ? Infinity : chop * 1e9, directionalGex: $('#dirgex').checked, ...($('#skipnews').checked && { skipNews: true }), ...(cash ? { cash: num('#mult') } : { multiplier: num('#mult') }), costPerTrade: num('#cost') || 0, fill: $('#fill').value };
}
function gex(cfg) { const g = new E.Gex(cfg); if (S.gexText) g.load(S.gexText); return g; }

/** Reads the picked bars. Throws STALE when another source was picked while these were loading, so an answer that comes late never replaces a newer one. */
const STALE = new Error('Another source was picked.');
async function loadBars(status) {
  const src = $('#source').value, file = $('#csv').files[0];
  const key = src === 'csv' ? `csv:${file?.name}:${file?.size}:${file?.lastModified}:${$('#zone').value}` : src === 'sim' ? 'sim:' + $('#seed').value : `${src}:${$('#span').value}`;
  S.want = key; if (S.key === key && S.bars && !S.kept) return; if (S.load?.key !== key) { const p = readBars(key, src, file, status).finally(() => { if (S.load?.p === p) S.load = null; }); S.load = { key, p }; } return S.load.p; // two pages that ask for the same prices share one download
}
async function readBars(key, src, file, status) {
  let bars, label, kept = null;
  if (src === 'csv') {
    if (!file) throw new Error('Choose a CSV file first.');
    const zone = $('#zone').value, F = await import('./files.js'), got = F.readBars(await F.textOf(file), { zone });
    bars = got.bars; label = [file.name, ...got.notes].join(', ');
  } else if (src === 'sim') { bars = simulate({ sessions: 500, seed: num('#seed') || 1 }); label = 'Simulated sessions, random by construction'; }
  else {
    const keep = await recall(src), had = keep.size, days = +$('#span').value; let r, last = Date.now();
    const onProgress = (p, pause) => { if (S.want === key) status(`${pause ? 'The exchange stopped answering. Trying again in a moment. ' : ''}Loading ${MARKETS[src].name} candles, ${Math.round(p * 100)}%`); if (Date.now() - last > 6000) { last = Date.now(); remember(src, keep); } };
    try { r = await candles({ market: src, days, keep, onProgress }); } catch (e) { if (keep.size !== had) remember(src, keep); if (S.want !== key) throw STALE; r = kept = saved({ market: src, days, keep }); if (!r) throw e; }
    if (keep.size !== had) remember(src, keep).then(ok => { $('#forget').hidden = !ok; }); else $('#forget').hidden = !had; bars = r.bars; label = `${r.source}, 5-minute candles${kept ? ' that this device kept, because no exchange answered' : ''}`;
  }
  if (S.want !== key) throw STALE; S.bars = bars; S.label = label; S.days = E.groupDays(bars); S.key = key; S.live = MARKETS[src] ? src : null; S.kept = kept;
}

const busy = (host, text) => fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), h('span', {}, text)));
const metric = (k, v, cls) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (cls || '') }, v));
/** A large number with a line under it, as on the original dashboard. */
const stat = (k, v, d, cls) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), d && h('div', { class: 'd ' + (cls || '') }, d));
const grid = (head, rows) => h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, head.map(x => h('th', { class: x.r ? 'r' : null }, x.t ?? x)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => h('td', { class: head[i]?.r ? 'r' : null }, c)))))));
const chart = (title, host) => h('div', { class: 'stack', style: 'gap:8px' }, h('h3', {}, title), host);
/** Tabs inside a page. A tab is drawn when it is opened, so its charts know their width. */
function sub(name, tabs) {
  const list = tabs.filter(Boolean);
  const box = h('div', { class: 'page' }), bar = h('div', { class: 'sub', role: 'tablist' }, list.map(([id, label]) => h('button', { type: 'button', role: 'tab', 'data-s': id, onclick: () => show(id) }, label)));
  const show = id => { S.sub[name] = id; for (const b of bar.children) b.setAttribute('aria-selected', b.dataset.s === id); fill(box); list.find(x => x[0] === id)[2](box); };
  return { nodes: [bar, box], open: () => show(list.some(x => x[0] === S.sub[name]) ? S.sub[name] : list[0][0]) };
}
const OUT_COLOR = { TRADED: '#3498db', GEX_FILTERED: '#d98a12', FILTERED: '#a569c9', NO_BREAKOUT: '#8494a7' };
function donut(rows, total, word) {
  const R = 78, r = 50; let a = -Math.PI / 2; const at = (q, x) => `${(100 + x * Math.cos(q)).toFixed(2)} ${(100 + x * Math.sin(q)).toFixed(2)}`;
  const arcs = rows.map(([k, n]) => { const f = n / total, b = a + f * 2 * Math.PI - (f > 0.02 && rows.length > 1 ? 0.03 : 0), big = b - a > Math.PI ? 1 : 0, d = rows.length === 1 ? `M100 ${100 - R}a${R} ${R} 0 1 1-.01 0ZM100 ${100 - r}a${r} ${r} 0 1 0 .01 0Z` : `M${at(a, R)}A${R} ${R} 0 ${big} 1 ${at(b, R)}L${at(b, r)}A${r} ${r} 0 ${big} 0 ${at(a, r)}Z`; a += f * 2 * Math.PI; return h('path', { d, fill: OUT_COLOR[k] }, h('title', {}, `${RESULT[k]}: ${n} day${n === 1 ? '' : 's'}`)); });
  return h('div', { class: 'donut' }, h('svg', { viewBox: '0 0 200 200', role: 'img', 'aria-label': rows.map(([k, n]) => `${RESULT[k]} ${n}`).join(', ') }, arcs, h('text', { x: 100, y: 105, 'text-anchor': 'middle', class: 'big' }, total), h('text', { x: 100, y: 124, 'text-anchor': 'middle', class: 'tiny' }, word)),
    grid(['Result', { t: 'Days', r: 1 }, { t: 'Share', r: 1 }], rows.map(([k, n]) => [[h('span', { class: 'dot', style: `background:${OUT_COLOR[k]}` }), RESULT[k]], n, pct(n / total, 0)])));
}
const hbars = rows => { const top = Math.max(...rows.map(r => r[1]), 1); return h('div', { class: 'hbars' }, rows.map(([k, n, t]) => h('div', {}, h('span', {}, k), h('div', { class: 'b', style: `width:${n / top * 100}%` }), h('span', { class: 'num' }, t ?? n)))); };

async function run() {
  const host = $('#out'), seen = [host, ...['spread', 'sets', 'moves'].filter(k => !$(`[data-panel=${k}]`).hidden).map(k => $(`#${k}Out`))], both = t => { for (const x of seen) busy(x, t); early(h('div', { class: 'panel row', role: 'status' }, h('span', { class: 'spin' }), h('span', {}, t))); }; both('Loading bars');
  try {
    await loadBars(both);
    S.cfg = config(); S.results = E.runBacktest(S.days, gex(S.cfg), S.cfg);
    render(); home(); if (!$('[data-panel=spread]').hidden) spread(); if (!$('[data-panel=forward]').hidden) forward.draw($('#fwdOut')); if (!$('[data-panel=replay]').hidden) replay.draw($('#replayOut'), S); if (!$('[data-panel=sets]').hidden) rulesPage.draw($('#setsOut'), S); if (!$('[data-panel=moves]').hidden) movesPage.draw($('#movesOut'), S);
  } catch (e) { if (e === STALE) return; if (!S.results) { S.failed = e.message; if (!$('[data-panel=forward]').hidden) forward.draw($('#fwdOut')); } const said = () => [h('div', { class: 'note bad' }, e.message, live() && '. You can still run simulated sessions or your own file.'), live() && instead()]; for (const x of new Set([...seen, ...(S.results ? [] : [$('#replayOut'), $('#setsOut'), $('#movesOut')])])) fill(x, said()); early(said(), true); }
}
/** What to do when no exchange answers, for example behind a firewall. */
const pickSource = v => { $('#source').value = v; $('#source').onchange(); };
const instead = () => h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn', type: 'button', onclick: run }, 'Try again'), h('button', { class: 'btn', type: 'button', onclick: () => pickSource('sim') }, 'Run simulated sessions'), h('button', { class: 'btn', type: 'button', onclick: () => { pickSource('csv'); $('#csv').click(); } }, 'Open your own file'));

function render() {
  const s = E.summarize(S.results), traded = S.results.filter(r => r.result === 'TRADED'), dates = [...S.days.keys()], c = S.cfg;
  const parts = [h('div', { class: 'row between' }, h('p', { class: 'muted small' }, `${S.label}. ${dates.length} sessions, ${dates[0]} to ${dates[dates.length - 1]}. ${rules(c)}`), h('button', { class: 'btn sm', onclick: exportCsv }, 'Download results'))];
  if (c.fill === 'level') parts.push(h('div', { class: 'note warn' }, 'Entries are booked at the opening-range level, a price that is gone once the bar has closed past it. Expect these results to look better than you could trade.'));
  if (!s.days) return fill($('#out'), parts, h('div', { class: 'note warn' }, 'No session had enough bars between 9:30 and 9:44 New York time. Check the time zone of your file.'));
  const worst = s.trades ? Math.min(...traded.map(t => t.dollars)) : null, sure = s.ci && (s.ci[0] > 0 || s.ci[1] < 0);
  parts.push(h('div', { class: 'stats' }, stat('Trades', s.trades, `of ${s.days} day${s.days === 1 ? '' : 's'}`), stat('Total P&L', money(s.total), `after ${money(s.trades * c.costPerTrade)} costs`), stat('Win rate', s.trades ? pct(s.winRate) : '—', s.trades ? `average win ${money(s.avgWin, 2)}` : ''), stat('Avg P&L', money(s.avg, 2), s.trades ? `average loss ${money(s.avgLoss, 2)}` : ''), stat('Worst trade', worst == null ? '—' : money(worst, 2), s.trades ? `drawdown ${money(s.maxDrawdown)}` : '')));
  parts.push(h('div', { class: 'note' + (sure && s.avg > 0 ? ' good' : '') }, s.ci ? `The average trade is ${money(s.avg, 2)}, with a 95% range of ${money(s.ci[0], 2)} to ${money(s.ci[1], 2)}. ${sure ? 'That range excludes zero on this sample.' : 'That range includes zero, so this sample does not show an edge.'}` : s.trades ? 'One trade is too few to judge.' : clash(c) ? 'No executed trades, because two filters exclude each other here. Without a gamma file, gamma is estimated from the opening range: low after a wide one, high after a narrow one. The GEX limit then lets through only wide ranges, and the cap only narrow ones. Clear one of the two, or load a gamma file.' : 'No executed trades. The filters skipped every session, or nothing broke out. Loosen the range cap, the direction or the GEX limit.'));
  const t = sub('backtest', [
    ['overview', 'Overview', box => {
      const eq = h('div'), each = h('div'), pl = h('div', { style: '--chart-up:#3498db' }), months = new Map(); for (const x of traded) months.set(x.date.slice(0, 7), (months.get(x.date.slice(0, 7)) || 0) + x.dollars);
      fill(box, h('div', { class: 'two' }, h('div', { class: 'stack' }, h('h3', {}, 'Session outcomes'), donut(E.tally(S.results, 'result'), s.days, 'sessions')), s.trades > 0 && h('div', { class: 'stack' }, h('h3', {}, 'Exit reasons'), hbars(E.tally(traded, 'reason')), h('div', { class: 'stats' }, stat('Profit factor', s.profitFactor == null ? '—' : s.profitFactor.toFixed(2)), stat('Sharpe, a year', s.sharpe == null ? '—' : s.sharpe.toFixed(2).replace('-', '−'), 'over all sessions')), traded.some(t => t.gexSource === 'proxy' && / wall$/.test(t.reason)) && h('p', { class: 'muted small' }, 'Without a gamma file for the day, a wall is not read from options. It is set 60% of an average session’s range outside the opening range.'))),
        s.trades > 0 && [h('div', { class: 'two' }, chart('Equity curve', eq), chart('Per-trade P&L', each)), months.size > 1 && chart('By month', pl)]);
      if (!s.trades) return;
      lineChart(eq, { values: s.equity, labels: traded.map(x => x.date), label: `Cumulative profit and loss, ending at ${money(s.total)}`, fmt: v => money(v), height: 300 });
      barChart(each, { values: traded.map(x => x.dollars), labels: traded.map(x => x.date), label: 'Profit and loss of each trade', fmt: v => money(v), height: 300 });
      if (months.size > 1) barChart(pl, { values: [...months.values()], labels: [...months.keys()], label: 'Profit and loss by month', fmt: v => money(v) });
    }],
    ['trial', 'Verdict', box => rulesPage.trial(box, S, gex)], ['trades', 'Trade log', box => fill(box, log(S.results))], dates.length > 130 && ['years', 'Through time', years], s.trades > 0 && ['exits', 'Stop and target', box => exitsPage.draw(box, S, { grid })], ['sweep', 'Parameter sweep', sweep], ['news', 'News days', box => newsPage.trades(box, S, { grid })], ['luck', 'Luck check', luck], s.trades > 0 && ['runs', 'Bad runs', box => runsPage.draw(box, S, { grid, stat })],
    ['chart', 'Chart', box => { const l = traded.length ? traded : S.results.filter(x => x.orbHigh != null), pick = h('select', { 'aria-label': 'Session', style: 'max-width:260px', onchange: () => showDay(l[+pick.value]) }, l.map((x, i) => h('option', { value: i }, `${x.date}, ${RESULT[x.result].toLowerCase()}`)).reverse()); fill(box, l.length ? [h('label', { class: 'f' }, 'Session', pick), h('div', { id: 'day' })] : h('div', { class: 'note' }, 'No session to draw.')); if (l.length) { const i = S.pick && l.findIndex(x => x.date === S.pick); pick.value = i >= 0 && i != null ? i : l.length - 1; showDay(l[+pick.value]); } }]]);
  fill($('#out'), parts, t.nodes); t.open();
}
/** The limit on gamma and the cap on the range work against each other when gamma is only estimated from the range. */
const clash = c => !S.gexText && Number.isFinite(c.chopThreshold) && !!(c.maxOrbRange || c.maxOrbPct);
/** The filters in words, for the line above the results. */
const rules = c => [c.direction ? `${c.direction === 'SHORT' ? 'Short' : 'Long'} only` : 'Both directions', `stop ${pct(c.stopPct)}`, `target ${pct(c.targetPct)}`, c.maxOrbRange && `range up to ${c.maxOrbRange} points`, c.maxOrbPct && `range up to ${pct(c.maxOrbPct, 2)} of the price`, Number.isFinite(c.chopThreshold) && `net GEX up to $${c.chopThreshold / 1e9}B`, c.skipNews && 'no days with news'].filter(Boolean).join(', ') + '.';
/** Every session with a filter, as in the original trade log. */
function log(all) {
  const box = h('div', { class: 'stack' }), whole = E.summarize(all), F = E.logFilters(all), on = S.log ||= { result: new Set(['TRADED']) }, has = new Map(F.map(([k, , l]) => [k, new Set(l.map(x => x[0]))])), clear = h('button', { class: 'btn sm', type: 'button', onclick: () => { S.log = null; const x = log(all); host.replaceWith(x); } }, 'Clear');
  for (const [k, v] of Object.entries(on)) for (const x of v) if (!has.get(k)?.has(x)) v.delete(x); // an older run may have had results that this one has not
  const row = ([key, label, options]) => h('div', { class: 'pick', role: 'group', 'aria-label': label }, h('span', { class: 'k' }, label), options.map(([v, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': !!on[key]?.has(v), onclick: e => { const s = on[key] ||= new Set(); s.has(v) ? s.delete(v) : s.add(v); e.currentTarget.setAttribute('aria-pressed', s.has(v)); put(); } }, `${key === 'result' ? RESULT[v] : v} `, h('small', {}, n))));
  const put = () => {
    const l = E.pickLog(all, on), s = E.summarize(l), part = s.trades > 0 && s.trades < whole.trades, eq = h('div'); clear.hidden = !Object.entries(on).some(([k, v]) => v.size && !(k === 'result' && v.size === 1 && v.has('TRADED')));
    fill(box, s.trades > 0 && h('div', { class: 'stats' }, stat('Trades shown', s.trades, part ? `of ${whole.trades}` : ''), stat('Total P&L', money(s.total)), stat('Win rate', pct(s.winRate), part ? `${pct(whole.winRate)} of all trades` : ''), stat('Avg P&L', money(s.avg, 2), part ? `${money(whole.avg, 2)} for all trades` : '')),
      part && [h('div', { class: 'note' }, 'You chose this part after seeing the results, so a better number here proves little. Turn it into a rule, then test it on other days.'), s.trades > 1 && eq], l.length ? table(l) : h('div', { class: 'note' }, 'Nothing fits these choices.'));
    if (part && s.trades > 1) { const t = l.filter(x => x.result === 'TRADED'); lineChart(eq, { values: s.equity, labels: t.map(x => x.date), label: `Cumulative profit and loss of the trades shown, ending at ${money(s.total)}`, fmt: v => money(v), height: 200 }); }
  };
  const host = h('div', { class: 'stack' }, h('div', { class: 'picks' }, F.map(row), clear), box); queueMicrotask(put); return host;
}

// ---------- home ----------
const step = rows => grid(['Step', 'Rule'], rows.map(([a, b]) => [h('b', {}, a), b]));
/** The two strategies in words. `late` is what the sample says about the second one, when there is a sample. */
const plans = (c, late) => h('div', { class: 'two' },
  h('div', { class: 'stack' }, h('h2', {}, 'Morning: ORB + GEX'), h('p', {}, h('b', {}, 'What it does: '), `After a 15-minute opening range (9:30 to 9:44), watch for a bar that closes ${c.direction === 'SHORT' ? 'below the range low and go short' : c.direction === 'LONG' ? 'above the range high and go long' : 'outside the range and follow it'}, with filters from gamma exposure.`),
    step([['ORB', 'Track high and low, 9:30 to 9:44'], ['Signal', c.direction === 'SHORT' ? 'Close below the ORB low, short only' : c.direction === 'LONG' ? 'Close above the ORB high, long only' : 'Close outside the ORB, both directions'], ['GEX filter', Number.isFinite(c.chopThreshold) ? `Skip if net GEX is above $${c.chopThreshold / 1e9}B (chop regime)` : 'Off'], ['Size filter', c.maxOrbRange ? `Skip if the ORB range is above ${c.maxOrbRange} points` : c.maxOrbPct ? `Skip if the ORB range is above ${pct(c.maxOrbPct, 2)} of the price` : 'Off'], ['Risk', `${pct(c.stopPct)} stop, ${pct(c.targetPct)} target, close with the 15:55 candle`]]), h('div', { class: 'row' }, h('a', { class: 'btn', href: '#backtest' }, 'Open the backtest'), h('a', { class: 'btn', href: '#live' }, 'Watch it live'))),
  h('div', { class: 'stack' }, h('h2', {}, 'Afternoon: 3:30 bull put spread'), h('p', {}, h('b', {}, 'What it does: '), 'At 3:30 PM New York time, sell a same-day bull put spread and hold it to the 4:00 PM close.'),
    step([['Entry', '3:30 PM New York time'], ['Structure', 'Short put 0.25 to 0.50% below the price'], ['Win', 'The price closes above the short strike'], ['Edge test', 'Credit received against the theoretical breakeven'], late && ['On this sample', late]].filter(Boolean)), h('div', { class: 'row' }, h('a', { class: 'btn', href: '#spread' }, 'Open the spread'))));
/** The page while the prices are on their way, and when nobody sends any: the strategies, and the last gamma readings of this site. `top` says how the loading goes. */
let head = null;
function early(top, failed = false) {
  if (head?.isConnected && !failed) return fill(head, top); head = h('div', { class: 'stack' }, top); const read = h('div', { class: 'page' }), words = plans(config());
  fill($('#homeOut'), head, h('hr'), failed ? [read, words] : [words, read]); Promise.all(Object.keys(MARKETS).map(lastReading)).then(l => l.some(Boolean) && fill(read, l.filter(Boolean), onceADay()), () => {});
}
function home() {
  const s = E.summarize(S.results), late = E.lateReturns(S.days), rets = late.map(x => x.ret), c = S.cfg, dates = [...S.days.keys()], last = dates.at(-1), btc = !!S.live, day = h('div'), der = h('div'), src = S.label.split(',')[0], w25 = rets.length ? E.byCushion(rets, [0.0025])[0] : null, row = S.results.find(r => r.date === last), old = S.kept;
  fill($('#homeOut'), old && h('div', { class: 'note warn row between' }, `No exchange answered. What you see comes from the ${old.sessions} sessions that this device kept, up to ${old.last}.`, h('button', { class: 'btn sm', type: 'button', onclick: run }, 'Try again')), h('div', { class: 'stats' }, stat('Price feed', old ? 'Offline' : btc ? 'Online' : 'Local', old ? 'saved candles' : btc ? `↑ ${src}` : src, btc && !old ? 'good' : ''), der, stat('ORB + GEX trades', s.trades, s.trades ? `${money(s.total)} on this sample` : 'none passed the filters'), stat('3:30 priced sessions', late.length, `${dates[0]} to ${last}`)), btc && h('p', { class: 'muted small' }, notice(E.nyParts(Date.now()).date)), h('hr'),
    plans(c, w25 ? `${pct(w25.rate)} of ${w25.n} sessions closed above a strike 0.25% below` : 'No 3:30 prices in these bars'),
    h('hr'), h('h2', {}, `Last session, ${last}`), row && h('p', { class: 'muted' }, row.result === 'TRADED' ? `${row.direction === 'LONG' ? 'Long' : 'Short'} from ${row.entry.toFixed(2)} at the close of the ${E.hhmm(row.entryMin)} candle, closed at ${row.exit.toFixed(2)}: ${row.reason.toLowerCase()}, ${money(row.dollars, 2)}.` : `${RESULT[row.result]}.`), day, h('hr'), h('h2', {}, 'Data'),
    grid(['Source', 'Description', 'Status', { t: 'Rows', r: 1 }, 'Up to'], [[btc ? `${S.live} candles` : src, btc ? `5-minute bars from ${src}, full New York sessions without the exchange’s holidays and half days${old ? ', kept on this device' : ''}` : 'The bars picked in the sidebar', '✅', S.bars.length.toLocaleString('en-US'), last], ['Gamma exposure', S.gexText ? 'Your file, applied to the next session' : 'Estimated from the size of the opening range', S.gexText ? '✅' : '—', S.gexText ? new E.Gex().load(S.gexText).toLocaleString('en-US') : '', ''], ['Open options', 'Deribit, read when you open GEX Data', book ? '✅' : '—', book ? book.rows.length.toLocaleString('en-US') : '', book ? new Date(book.at).toLocaleTimeString() : '']]),
    h('div', { class: 'note' }, 'S&P 500 intraday and options data are licensed, so Bitcoin and Ether stand in for them here. Load your own SPX bars from the sidebar to test the index.'));
  const put = () => der.replaceChildren(...stat('Options feed', book ? 'Online' : book === null ? 'Loading' : 'Offline', book ? `↑ Deribit, ${book.rows.length.toLocaleString('en-US')} open` : 'Deribit', book ? 'good' : '').childNodes); put();
  if (book === null && !S.asked) { S.asked = 1; loadGamma().then(() => home()); }
  const r = row || {}; candleChart(day, { bars: S.days.get(last), levels: r.orbHigh != null ? levels(r) : [], marks: r.entryMin ? [{ min: r.entryMin, v: r.entry, name: 'Entry' }, { min: r.exitMin, v: r.exit, name: 'Exit' }] : [], label: `Session of ${last}`, time: b => E.hhmm(b.min) });
}

function table(rows) {
  const open = t => { if (t.orbHigh == null) return; S.pick = t.date; S.sub.backtest = 'chart'; if (t.result !== 'TRADED') S.pick = null; render(); };
  const body = h('tbody'), LIMIT = 40, all = [...rows].reverse();
  const put = n => fill(body, all.slice(0, n).map(t => h('tr', { class: 'click', tabindex: 0, onclick: () => open(t), onkeydown: e => e.key === 'Enter' && open(t) },
    h('td', {}, t.date), h('td', {}, RESULT[t.result]), h('td', {}, t.direction === 'LONG' ? 'Long' : t.direction === 'SHORT' ? 'Short' : ''), h('td', { class: 'r' }, t.entry == null ? '' : `${t.entry.toFixed(2)} at ${E.hhmm(t.entryMin)}`), h('td', { class: 'r' }, t.exit == null ? '' : `${t.exit.toFixed(2)} at ${E.hhmm(t.exitMin)}`), h('td', {}, t.reason || ''), h('td', { class: 'r' }, t.points?.toFixed(2) ?? ''), t.dollars == null ? h('td') : h('td', { class: 'r ' + (t.dollars > 0 ? 'good' : 'bad') }, money(t.dollars, 2)))));
  put(LIMIT);
  const more = all.length > LIMIT && h('button', { class: 'btn sm', onclick: e => { put(all.length); e.target.remove(); } }, `Show all ${all.length} rows`);
  return h('div', { class: 'stack' }, h('p', { class: 'muted small' }, 'Select a trade to see its session. Times are the start of the candle. Entries and the end of the day are at its close, a stop or a target somewhere inside it.'), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['Date', 'Result', 'Side'].map(x => h('th', {}, x)), ['Entry', 'Exit'].map(x => h('th', { class: 'r' }, x)), h('th', {}, 'Why'), ['Points', 'P&L'].map(x => h('th', { class: 'r' }, x)))), body)), more);
}

function levels(t) { return [{ v: t.orbHigh, name: 'Range high' }, { v: t.orbLow, name: 'Range low' }, t.tp && { v: t.tp, name: 'Target' }, t.sl && { v: t.sl, name: 'Stop' }].filter(Boolean); }
function showDay(t) {
  const c = h('div');
  fill($('#day'), h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, t.date), h('span', { class: 'muted small' }, `${t.dollars == null ? RESULT[t.result] : `${t.direction === 'LONG' ? 'Long' : 'Short'}, ${t.reason.toLowerCase()}, ${money(t.dollars, 2)}`}. Net GEX ${money(t.netGex / 1e9, 1)}B (${t.gexSource === 'file' ? 'your file' : 'estimated'}).`)), c));
  candleChart(c, { bars: S.days.get(t.date), levels: levels(t), marks: t.entryMin ? [{ min: t.entryMin, v: t.entry, name: 'Entry' }, { min: t.exitMin, v: t.exit, name: 'Exit' }] : [], label: `Session of ${t.date}`, time: b => E.hhmm(b.min) });
}

function exportCsv() {
  const cols = ['date', 'result', 'direction', 'orbHigh', 'orbLow', 'netGex', 'gexSource', 'entryMin', 'entry', 'exitMin', 'exit', 'reason', 'points', 'dollars'];
  download('orb-backtest.csv', toCsv([cols, ...S.results.map(r => cols.map(c => c.endsWith('Min') ? E.hhmm(r[c]) : c === 'result' ? RESULT[r[c]] : r[c]))]), 'text/csv');
}

// ---------- sweep ----------
async function sweep(host) {
  busy(host, 'Running every variation'); await new Promise(r => setTimeout(r, 30));
  const rows = E.sweepGrid(config()).map(v => ({ ...v, s: E.summarize(E.runBacktest(S.days, gex(v.cfg), v.cfg)) })).sort((a, b) => (b.s.sharpe ?? -99) - (a.s.sharpe ?? -99));
  if (S.sub.backtest !== 'sweep') return;
  fill(host, h('p', { class: 'muted' }, 'The same bars with one setting changed at a time. The best row of a sweep is usually partly luck, so treat the ranking as a question, not an answer. Sharpe is for a year of sessions, and one without a trade counts as zero.'),
    grid(['Variation', ...['Trades', 'Total', 'Average', 'Win rate', 'Profit factor', 'Sharpe', 'Drawdown'].map(t => ({ t, r: 1 }))], rows.map(({ label, s }) => [label === 'Your settings' ? h('b', {}, label) : label, s.trades, money(s.total), money(s.avg, 2), s.trades ? pct(s.winRate) : '—', s.profitFactor?.toFixed(2) ?? '—', s.sharpe?.toFixed(2) ?? '—', money(s.maxDrawdown)])));
}

// ---------- luck ----------
async function luck(host) {
  busy(host, 'Tossing coins'); await new Promise(r => setTimeout(r, 30)); const c = { ...S.cfg, fill: 'close' }, k = coin(S.days, E.runBacktest(S.days, gex(c), c), c), w = halves(S.days, gex, c, { least: 8 }); if (S.sub.backtest !== 'luck') return;
  const box = h('div', { style: '--chart-up:#8494a7' }), avg = s => (s.trades ? money(s.avg, 2) : '—');
  fill(host, S.cfg.fill === 'level' && h('div', { class: 'note' }, 'Both checks enter at the close of the bar that broke out, a price you could have had. So the totals differ from the other tabs.'),
    h('h3', {}, 'Would a coin have done as well?'), !k ? h('div', { class: 'note' }, 'Fewer than 5 trades. Loosen the filters or load more days.') : [
      h('p', {}, `The rules picked the side of ${k.n} trade${k.n === 1 ? '' : 's'} and made ${money(k.real)}. Here a coin picks the side of the same trades, ${k.runs.toLocaleString('en-US')} times over. Nine times in ten the coin ended between ${money(k.low)} and ${money(k.high)}.`), box,
      h('div', { class: 'note' + (k.p <= 0.05 ? ' good' : '') }, `${pct(k.p, k.p < 0.1 ? 1 : 0)} of the coin runs did at least as well. ${k.p <= 0.05 ? 'A coin rarely does this well. That is a reason to test more days, not a proof.' : 'A coin does this well often enough, so the direction rule shows no edge on these days.'}`)],
    h('h3', {}, 'Does the best setting stay best?'), !w ? h('div', { class: 'note' }, 'This needs at least 40 sessions, and a setting with at least 8 trades in the first half.') : [
      h('p', {}, `Before ${w.cut}, the best of the ${w.rows.length} settings was “${w.best.label}” with ${avg(w.best.first)} a trade. After it, the same setting made ${avg(w.best.second)} a trade`, w.best.second.trades ? ` and came in as number ${w.rank} of ${w.of}.` : ', because it did not trade.'),
      grid(['Setting', { t: 'Trades before', r: 1 }, { t: 'Average before', r: 1 }, { t: 'Trades after', r: 1 }, { t: 'Average after', r: 1 }], [...w.rows].sort((a, b) => b.first.avg - a.first.avg).map(r => [r === w.best ? h('b', {}, r.label) : r.label, r.first.trades, avg(r.first), r.second.trades, avg(r.second)])),
      h('p', { class: 'muted' }, 'A real edge keeps most of its size on days it was not chosen on. Many settings share the same trades, so close rows are not separate proof.')]);
  if (!k) return; const bins = E.histogram([...k.totals, k.real], 41), at = bins.findIndex(b => k.real <= b.to);
  barChart(box, { values: bins.map(b => b.n), labels: bins.map(b => money((b.from + b.to) / 2)), label: `Totals of ${k.runs} coin runs. The rules made ${money(k.real)}`, fmt: v => (Number.isInteger(v) ? v.toLocaleString('en-US') : ''), height: 300, mark: { i: at < 0 ? bins.length - 1 : at, name: 'The rules' } });
}

// ---------- through time ----------
async function years(host) {
  busy(host, 'Running every quarter'); await new Promise(r => setTimeout(r, 30)); const c = S.cfg, dates = [...S.days.keys()], step = stepFor(dates), l = parts(S.results, step), w = walk(S.days, gex, c, { least: 15 }), a = h('div', { style: '--chart-up:#3498db' }), b = h('div'), avg = s => (s.trades ? money(s.total / s.trades, 2) : '—'); if (S.sub.backtest !== 'years') return;
  const { whole, thin } = fair(l), good = whole.filter(x => x.s.total > 0).length, some = whole.length, name = { year: 'years', quarter: 'quarters', month: 'months' }[step];
  fill(host, h('h3', {}, 'Your settings through time'), h('p', {}, `They made money in ${good} of ${some} ${name}. An edge that is real shows up in most of them, not in one good stretch.${thin.length ? ` ${thin.map(x => x.part).join(' and ')} ${thin.length > 1 ? 'have' : 'has'} too few trades to count.` : ''}`), a,
    grid([step[0].toUpperCase() + step.slice(1), ...['Sessions', 'Trades', 'Win rate', 'Average', 'Total', 'Drawdown'].map(t => ({ t, r: 1 }))], l.map(({ part, s }) => [part, s.days, s.trades, s.trades ? pct(s.winRate) : '—', avg(s), money(s.total), money(s.maxDrawdown)])),
    h('h3', {}, 'What if you had picked the best setting every quarter?'), !w ? h('div', { class: 'note' }, 'This needs at least six quarters of data. Pick three years or more in the sidebar.') : [
      h('p', {}, `Before each quarter, the best of ${w.of} settings over the four quarters behind it is chosen, and then traded for three months. Nothing from the quarter itself is used to choose.`), b,
      h('div', { class: 'note' + (w.chosen.total > Math.max(0, w.own.total) ? ' good' : '') }, `Choosing by the past made ${money(w.chosen.total)} in ${w.chosen.trades} trade${w.chosen.trades === 1 ? '' : 's'}. Keeping your settings made ${money(w.own.total)} in ${w.own.trades}. ${w.chosen.total <= 0 ? 'What was best last year did not stay good, which is the usual end of a sweep.' : w.chosen.total > w.own.total ? 'The past helped here. See the coin test before you believe it.' : 'Changing the settings did not help.'}`),
      grid(['Quarter', 'Chosen setting', { t: 'Average before', r: 1 }, { t: 'Trades', r: 1 }, { t: 'Result', r: 1 }, { t: 'Your settings', r: 1 }], [...w.rows].reverse().map(r => [r.part, r.label ?? 'None had 15 trades', r.before == null ? '—' : money(r.before, 2), r.now.trades, money(r.now.total), money(r.own.total)]))]);
  barChart(a, { values: l.map(x => x.s.total), labels: l.map(x => x.part), label: `Profit and loss by ${step}`, fmt: v => money(v), height: 280, every: l.length <= 12 ? 1 : undefined });
  if (w) { let t = 0; lineChart(b, { values: w.rows.map(r => (t += r.now.total)), labels: w.rows.map(r => r.part), label: `Cumulative result of the chosen settings, ending at ${money(w.chosen.total)}`, fmt: v => money(v), height: 260 }); }
}

// ---------- 3:30 spread ----------
const CUSHIONS = [0, 0.001, 0.0025, 0.005], WIDTH = 0.0095, IDX = 25 / 7000, signed = (x, d = 3) => `${x >= 0 ? '+' : '−'}${pct(Math.abs(x), d)}`, below = c => (c ? `${pct(c, 2)} below` : 'At the price'), ask = { cushion: 0.25, width: 0.95, credit: 20 };
async function spread() {
  const host = $('#spreadOut'); if (!S.bars) { busy(host, 'Loading bars'); try { await loadBars(t => busy(host, t)); } catch (e) { return e === STALE ? undefined : fill(host, h('div', { class: 'note bad' }, e.message)); } }
  const late = E.lateReturns(S.days), r = late.map(x => x.ret); if (r.length < 5) return fill(host, h('div', { class: 'note warn' }, 'These bars have no 3:30 PM New York price, so the spread cannot be tested.'));
  const x = E.lateStats(r), t = sub('spread', [
    ['dist', 'Distribution', box => {
      const a = h('div', { style: '--chart-up:#a569c9' }), b = h('div', { style: '--chart-up:#3498db' }), bins = E.histogram(r, Math.min(40, Math.max(8, Math.round(r.length / 3)))), c = E.byCushion(r, CUSHIONS);
      fill(box, h('div', { class: 'two' }, chart('3:30 to close return', a), chart('Win rate by short-strike cushion', b)), h('h3', {}, 'Win rate by cushion'), grid(['Short strike', { t: 'Wins', r: 1 }, { t: 'Total', r: 1 }, { t: 'Win %', r: 1 }], c.map(y => [below(y.c), y.wins, y.n, pct(y.rate)])));
      barChart(a, { values: bins.map(y => y.n), labels: bins.map(y => signed((y.from + y.to) / 2, 2)), label: 'Sessions by size of the move from 3:30 to the close', fmt: v => (Number.isInteger(v) ? String(v) : ''), height: 300 }); barChart(b, { values: c.map(y => y.rate * 100), labels: c.map(y => below(y.c)), label: 'Share of sessions that closed above the short strike', fmt: v => `${Math.round(v * 10) / 10}%`, height: 300, every: 1 });
    }],
    ['week', 'Weekday', box => { const w = E.byWeekday(late, 0.0025), c = h('div', { style: '--chart-up:#3498db' }); fill(box, h('p', { class: 'muted' }, 'Sessions that closed above a strike 0.25% below the 3:30 price. A few sessions per weekday are too few to choose a day by.'), c, grid(['Day', { t: 'Sessions', r: 1 }, { t: 'Win %', r: 1 }], w.map(y => [y.day, y.n, pct(y.rate)]))); barChart(c, { values: w.map(y => y.rate * 100), labels: w.map(y => y.day), label: 'Win rate by weekday', fmt: v => `${Math.round(v)}%`, height: 260, every: 1 }); }],
    ['news', 'News days', box => newsPage.late(box, late, S, { grid })],
    ['exp', 'Expectancy', box => fill(box, h('h3', {}, 'Theoretical breakeven (no options data)'), h('div', { class: 'two' }, [0.0025, 0.005].map(c => { const y = E.spreadExpectancy(r, c, WIDTH); return h('div', { class: 'panel stack' }, h('h3', {}, `${pct(c, 2)} below the price`), h('div', { class: 'stats' }, stat('Ends below the strike', pct(y.pBreach)), stat('Breakeven credit', pct(y.breakeven), 'of the width')), h('p', { class: 'muted' }, `The spread here is ${pct(WIDTH, 2)} of the price wide, and a narrower one needs a larger share. 25 points on an index at 7,000 are ${pct(IDX, 2)}: that needs ${pct(E.spreadExpectancy(r, c, IDX).breakeven)}, or ${money(E.spreadExpectancy(r, c, IDX).breakeven * 2500)} of the $2,500, if the index moved as these bars did.`)); })), h('p', { class: 'muted' }, 'If the credit you are really offered is above breakeven, the trade was worth more than it cost on this sample, before commissions.'))],
    S.live && ['priced', 'Priced', priced(late)],
    ['mine', 'Your credit', box => {
      const res = h('div', { class: 'page' }), inp = (k, label, a) => h('label', { class: 'f' }, label, h('input', { type: 'number', step: 'any', value: ask[k], ...a, oninput: e => { ask[k] = e.target.value === '' ? NaN : +e.target.value; go(); } })), go = () => { const c = ask.cushion / 100, w = ask.width / 100, cr = ask.credit / 100; if (!(w > 0) || !(c >= 0) || !(cr >= 0)) return fill(res, h('div', { class: 'note warn' }, 'Fill in all three numbers.')); const y = E.spreadExpectancy(r, c, w), ev = y.ev(cr); fill(res, h('div', { class: 'stats' }, stat('Ends below the short strike', pct(y.pBreach)), stat('Full loss', pct(y.pMax)), stat('Credit needed to break even', pct(y.breakeven), 'of the width'), stat('Average result', `${ev >= 0 ? '+' : '−'}${pct(Math.abs(ev))}`, 'of the width, at your credit', ev > 0 ? 'good' : 'bad'))); };
      fill(box, h('div', { class: 'grid3' }, inp('cushion', 'Short strike below the price, %', { min: 0 }), inp('width', 'Spread width, % of the price', { min: 0.05 }), inp('credit', 'Credit received, % of the width', { min: 0, max: 100 })), res, h('p', { class: 'muted' }, 'This uses only where the price ended. Real credits, spreads and commissions decide whether the trade is worth taking.')); go();
    }]]);
  fill(host, h('p', { class: 'muted small' }, `${S.label}. ${x.n} sessions with a 3:30 price.`), h('div', { class: 'stats' }, stat('Sessions', x.n), stat('Mean 3:30 to close', signed(x.mean)), stat('5th percentile', signed(x.p5)), stat('Worst day', signed(x.worst))), t.nodes); t.open();
}

/** The spread sold at a price that comes from Deribit's volatility index, session by session. */
const priced = late => async box => {
  const mkt = S.live, id = mkt + ':vol'; busy(box, 'Loading the volatility index'); let vols; try { vols = await recall(id); const had = vols.size; await volatility({ market: mkt, days: late.map(x => x.date), keep: vols, onProgress: p => S.sub.spread === 'priced' && busy(box, `Loading the volatility index, ${Math.round(p * 100)}%`) }); if (vols.size !== had) remember(id, vols); } catch (e) { return fill(box, h('div', { class: 'note bad' }, `Deribit did not answer: ${e.message}`)); }
  if (S.sub.spread !== 'priced' || S.live !== mkt) return; const all = [0.0025, 0.005].map(c => [c, E.pricedSpread(late, vols, c, WIDTH)]), one = all[0][1]; if (!one || one.n < 10) return fill(box, h('div', { class: 'note' }, 'Fewer than 10 of these sessions have a volatility reading. The index starts in March 2021.'));
  const a = h('div'), sure = one.ci[0] > 0 || one.ci[1] < 0, share = x => signed(x, 2).replace('+', ''); let t = 0;
  fill(box, h('h3', {}, 'What the spread would have brought in'), h('p', {}, `Each day at 3:30 PM the spread is priced from Deribit’s volatility index for ${MARKETS[mkt].name}, and settled at the 4:00 PM price. ${one.n} sessions have a reading.`),
    grid(['Short strike', { t: 'Average credit', r: 1 }, { t: 'Average loss', r: 1 }, { t: 'Left over', r: 1 }, { t: '95% range', r: 1 }], all.map(([c, x]) => [below(c), pct(x.credit, 2), pct(x.loss, 2), share(x.net), `${share(x.ci[0])} to ${share(x.ci[1])}`])), h('p', { class: 'muted small' }, `All amounts are shares of the spread’s width, which is ${pct(WIDTH, 2)} of the price, before costs.`), chart(`Left over, added up, strike ${below(0.0025).toLowerCase()} the price`.replace('below the price', 'below'), a),
    h('div', { class: 'note' + (sure && one.net > 0 ? ' good' : '') }, `${sure ? (one.net > 0 ? 'At this price the seller kept something on average.' : 'At this price the seller lost on average.') : 'The range includes zero, so at this price neither side had a clear edge.'} The index looks thirty days ahead, and a real half-hour option has its own price. Read this as a yardstick for the credit you are offered.`), rulesPage.calm(byCalm(late.map(x => ({ date: x.date, ret: x.ret })), vols, 0.0025, l => E.pricedSpread(l, vols, 0.0025, WIDTH)), below(0.0025).toLowerCase()));
  lineChart(a, { values: one.rows.map(r => (t += r.net) * 100), labels: one.rows.map(r => r.date), label: 'Sum of what was left over each day, in percent of the width', fmt: v => `${Math.round(v)}%`, height: 280 });
};

// ---------- forward test ----------
forward.setup({ state: S, stat, grid, busy, rules });
movesPage.setup({ stat, grid, busy });
livePage.setup({ stat, grid, busy, rules, config, market: () => $('#source').value }); livePage.wire();
rulesPage.setup({ grid, busy, rules, run: cfg => E.runBacktest(S.days, gex(cfg), cfg), preset: () => $('#preset').click() });

// ---------- gamma map ----------
let book = null;
const dollars = n => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
const gammaStats = (cur, x) => h('div', { class: 'stats' }, stat(cur + ' price', dollars(x.price)), stat('Net gamma, 1% move', compact(x.net), x.net > 0 ? 'calming' : 'speeding up', x.net > 0 ? 'good' : 'bad'), stat('Changes sign at', x.flip == null ? '—' : dollars(x.flip), x.flip == null ? 'not within 25%' : signed(x.flip / x.price - 1, 1)), stat('Call wall', dollars(x.callWall), signed(x.callWall / x.price - 1, 1)), stat('Put wall', dollars(x.putWall), signed(x.putWall / x.price - 1, 1)));
const onceADay = () => h('p', { class: 'muted small' }, 'This site reads the open options on Deribit once a day and keeps the result. With positive net gamma, hedging tends to sell rallies and buy dips. With negative, it tends to chase the move.');
/** The last daily reading that this site has collected, for when the exchange itself does not answer. Null when there is none. */
async function lastReading(cur) {
  const x = unpack(await loadData('gamma/index.json'), cur).at(-1); if (!x) return null; const day = new Date(x.date + 'T00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return h('div', { class: 'stack' }, h('h2', {}, `${MARKETS[cur].name} gamma on ${day}`), gammaStats(cur, x));
}
async function loadGamma() {
  const cur = $('#gCur').value; busy($('#gammaOut'), 'Loading open options from Deribit');
  try { book = { cur, ...await chain(cur) }; } catch (e) { book = undefined; const old = h('div', { class: 'stack' }); fill($('#gammaOut'), h('div', { class: 'note bad row between' }, `Deribit did not send its open options: ${e.message}.`, h('button', { class: 'btn sm', type: 'button', onclick: loadGamma }, 'Try again')), old); return lastReading(cur).then(x => x && fill(old, x, onceADay()), () => {}); }
  const keep = $('#gExp').value, ex = [...new Set(book.rows.map(r => r.expiry))].sort((a, b) => a - b), name = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  fill($('#gExp'), h('option', { value: 'all' }, 'All expiries'), ex.map((t, i) => h('option', { value: t }, name(t) + (i ? '' : ' (next)')))); if ([...$('#gExp').options].some(o => o.value === keep)) $('#gExp').value = keep; drawGamma();
}
function drawGamma() {
  if (!book) return; const v = $('#gExp').value, rows = v === 'all' ? book.rows : book.rows.filter(r => r.expiry === +v), g = gammaByStrike(rows, book.spot, book.at), near = g.list.filter(x => Math.abs(x.K / book.spot - 1) <= 0.2), usd = dollars, short = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  if (!g.list.length) return fill($('#gammaOut'), h('div', { class: 'note' }, 'Nobody holds options for this expiry.'));
  const prof = gammaProfile(rows, book.spot, book.at), t = sub('gamma', [
    ['strike', 'By strike', box => { const c = h('div', { style: '--chart-up:#3498db' }); fill(box, h('p', {}, g.net > 0 ? 'Net gamma is positive. Hedging tends to sell rallies and buy dips, which calms the price.' : 'Net gamma is negative. Hedging tends to chase the move, which makes swings larger.'), chart('Net gamma by strike, within 20% of the price', c)); near.length ? barChart(c, { values: near.map(x => x.net), labels: near.map(x => usd(x.K)), label: 'Net gamma in dollars for a 1% move, by strike', fmt: compact, height: 320 }) : fill(c, h('p', { class: 'muted' }, 'No strikes this close to the price.')); }],
    ['expiry', 'By expiry', box => { const l = [...new Set(book.rows.map(r => r.expiry))].sort((a, b) => a - b).map(e => ({ e, g: gammaByStrike(book.rows.filter(r => r.expiry === e), book.spot, book.at) })).filter(x => x.g.list.length), c = h('div', { style: '--chart-up:#3498db' }); fill(box, chart('Net gamma by expiry', c), grid(['Expiry', { t: 'Net gamma', r: 1 }, { t: 'Call wall', r: 1 }, { t: 'Put wall', r: 1 }], l.map(x => [short(x.e), compact(x.g.net), usd(x.g.callWall), usd(x.g.putWall)]))); barChart(c, { values: l.map(x => x.g.net), labels: l.map(x => short(x.e)), label: 'Net gamma in dollars for a 1% move, by expiry', fmt: compact, height: 280 }); }],
    ['move', 'If the price moves', box => { const c = h('div'); fill(box, h('p', {}, prof.flip == null ? `Within 25% of the price, net gamma stays ${g.net > 0 ? 'positive' : 'negative'}.` : `Net gamma changes sign at about ${usd(prof.flip)}, ${pct(Math.abs(prof.flip / book.spot - 1), 1)} ${prof.flip > book.spot ? 'above' : 'below'} the price. ${g.net > 0 ? 'Past that, hedging would start to chase the move.' : 'Past that, hedging would start to calm the price.'}`), chart('Net gamma at other prices', c), h('p', { class: 'muted small' }, 'The same open options, counted again as if the price stood elsewhere right now.')); lineChart(c, { values: prof.points.map(x => x.net), labels: prof.points.map(x => usd(x.p)), label: 'Net gamma in dollars for a 1% move, at other prices', fmt: compact, height: 320 }); }],
    ['time', 'Over time', async box => {
      busy(box, 'Loading the daily readings'); let l; try { l = unpack(await loadData('gamma/index.json'), book.cur); } catch { return fill(box, h('div', { class: 'note bad' }, 'The daily readings did not load. Reload the page to try again.')); } if (S.sub.gamma !== 'time') return;
      if (!l.length) return fill(box, h('div', { class: 'note' }, `No reading of ${book.cur} yet. One is taken every day.`)); const day = d => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), a = h('div'), b = h('div');
      fill(box, h('p', { class: 'muted' }, `Deribit answers only for the present moment, so this site takes one reading a day and keeps it. ${l.length === 1 ? `The first is from ${day(l[0].date)}. The lines start with the second.` : `${l.length} days since ${day(l[0].date)}, all expiries together.`}`), l.length > 1 && h('div', { class: 'two' }, chart('Net gamma, 1% move', a), chart(`${book.cur} price`, b)),
        grid(['Date', { t: 'Price', r: 1 }, { t: 'Net gamma', r: 1 }, { t: 'Changes sign at', r: 1 }, { t: 'Call wall', r: 1 }, { t: 'Put wall', r: 1 }], [...l].reverse().slice(0, 60).map(x => [x.date, usd(x.price), compact(x.net), x.flip ? usd(x.flip) : '—', usd(x.callWall), usd(x.putWall)])));
      if (l.length > 1) { lineChart(a, { values: l.map(x => x.net), labels: l.map(x => x.date), label: 'Net gamma in dollars for a 1% move, by day', fmt: compact, height: 280 }); lineChart(b, { values: l.map(x => x.price), labels: l.map(x => x.date), label: 'Price at each reading', fmt: usd, height: 280, zero: false }); }
    }],
    ['mine', 'Your history', box => {
      if (!S.gexText) return fill(box, h('div', { class: 'note' }, 'No GEX file is loaded. Open “Run backtest” on the ORB + GEX page and pick a CSV with date, net_gex, call_wall and put_wall. Its days then show here and feed the filters.'));
      const m = new E.Gex(); m.load(S.gexText); const l = m.dates.map(d => m.rows.get(d)), a = h('div'), w = l.filter(x => x.cw > 0 && x.pw > 0).slice(-60), b = h('div'), avg = l.reduce((q, x) => q + x.net, 0) / l.length;
      fill(box, h('div', { class: 'stats' }, stat('Trading days', l.length), stat('Avg net GEX', compact(avg)), stat('From', l[0].date), stat('To', l.at(-1).date)), chart('Daily net GEX', a), w.length > 1 && chart('Distance between the walls, last 60 days', b), grid(['Date', { t: 'Net GEX', r: 1 }, { t: 'Call wall', r: 1 }, { t: 'Put wall', r: 1 }], [...l].reverse().slice(0, 60).map(x => [x.date, compact(x.net), x.cw > 0 ? x.cw : '—', x.pw > 0 ? x.pw : '—'])));
      lineChart(a, { values: l.map(x => x.net), labels: l.map(x => x.date), label: 'Daily net gamma exposure', fmt: compact, height: 300 }); if (w.length > 1) lineChart(b, { values: w.map(x => x.cw - x.pw), labels: w.map(x => x.date), label: 'Call wall minus put wall, in points', fmt: q => String(Math.round(q)) });
    }]]);
  fill($('#gammaOut'), h('div', { class: 'note good' }, `Deribit online. ${rows.length.toLocaleString('en-US')} open options, read at ${new Date(book.at).toLocaleTimeString()}.`), gammaStats(book.cur, { price: book.spot, net: g.net, flip: prof.flip, callWall: g.callWall, putWall: g.putWall }), t.nodes, h('p', { class: 'muted small' }, 'Nobody publishes who holds what, so this uses the common assumption that dealers are long calls and short puts.')); t.open();
}
$('#gammaForm').onsubmit = e => { e.preventDefault(); loadGamma(); }; $('#gCur').onchange = loadGamma; $('#gExp').onchange = drawGamma;

// ---------- form ----------
const live = () => !!MARKETS[$('#source').value];
const srcUi = () => { const v = $('#source').value; $('#csvBox').hidden = $('#zoneBox').hidden = v !== 'csv'; $('#simBox').hidden = v !== 'sim'; $('#spanBox').hidden = !live(); };
/** Bitcoin and Ether have moved too far for points: the size is money and the cap a share of the price. An index keeps the units of the live engine. */
const units = () => { $('#mult').value = live() ? 10000 : 5; $('#sizeUnit').value = live() ? 'cash' : 'point'; $('#orbUnit').value = live() ? 'pct' : 'pts'; };
$('#source').onchange = () => { const was = $('#sizeUnit').value; srcUi(); if ((was === 'cash') !== live()) { units(); $('#maxOrb').value = ''; } livePage.restart(); if ($('#source').value !== 'csv' || $('#csv').files[0]) run(); };
$('#span').onchange = run; $('#forget').onclick = async () => { if (await forget()) { $('#forget').hidden = true; toast('The saved candles are deleted.'); } };
$('#csv').onchange = run; $('#zone').onchange = () => { if ($('#csv').files[0]) run(); }; $('#seed').onchange = run;
$('#gex').onchange = async e => {
  const f = e.target.files[0]; if (!f) { S.gexText = null; return; }
  try { const F = await import('./files.js'), t = F.plainGex(await F.textOf(f)), n = new E.Gex().load(t); S.gexText = t; if ($('#chop').value === '') $('#chop').value = 1; toast(`${n} day${n === 1 ? '' : 's'} of gamma exposure loaded.`); } catch (x) { S.gexText = null; e.target.value = ''; toast(x.message); }
};
$('#preset').onclick = () => { $('#direction').value = 'SHORT'; $('#stop').value = 0.5; $('#target').value = 1; units(); $('#maxOrb').value = live() ? 0.5 : 30; $('#chop').value = S.gexText ? 1 : ''; $('#dirgex').checked = $('#skipnews').checked = false; if (!S.gexText) toast('The GEX limit stays off until you load a gamma file. The estimate calls gamma low only after a wide opening range, and the cap allows only narrow ones.', 9000); run(); };
$('#form').onsubmit = e => { e.preventDefault(); run(); };
srcUi();
if (location.hash === '#sweep') { S.sub.backtest = 'sweep'; history.replaceState(null, '', '#backtest'); }
const side = $('#side'), menu = open => { side.classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', open); $('#menu').textContent = open ? 'Close' : 'Menu'; };
$('#menu').onclick = () => menu(!side.classList.contains('open'));
let first = true;
tabs($('#pages'), id => { menu(false); if (!first) scrollTo(0, 0); first = false; if (id === 'spread' && S.bars) spread(); if (id === 'moves') movesPage.draw($('#movesOut'), S); if (id === 'gamma') book ? drawGamma() : loadGamma(); if (id === 'legs') import('./legs-page.js').then(m => m.draw($('#legsOut'), { stat, grid, busy, chart }), () => fill($('#legsOut'), h('div', { class: 'note bad' }, 'This page did not load. Reload it to try again.'))); if (S.results && id === 'home') home(); if (S.results && id === 'backtest') render(); if (id === 'forward') forward.draw($('#fwdOut')); if (id === 'sets') rulesPage.draw($('#setsOut'), S); if (id === 'replay') replay.draw($('#replayOut'), S); else replay.pause(); if (id === 'live') livePage.open(); else livePage.leave(); });
run();
