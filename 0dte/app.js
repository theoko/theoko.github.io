import { $, h, fill, tabs, toast, download, money, pct, compact } from '../assets/lib/dom.js';
import { lineChart, barChart, candleChart } from '../assets/lib/chart.js';
import { toCsv } from '../assets/lib/csv.js';
import { chain, gammaByStrike } from '../assets/lib/deribit.js';
import * as E from './engine.js';
import { simulate, btcBars } from './data.js';

const S = { bars: null, days: null, label: '', gexText: null, results: null, cfg: null, key: '' };
const num = id => { const v = $(id).value.trim(); return v === '' ? null : +v; };
const RESULT = { TRADED: 'Traded', NO_BREAKOUT: 'No breakout', GEX_FILTERED: 'Skipped: GEX', FILTERED: 'Skipped: filter' };

function config() {
  const chop = num('#chop');
  return { ...E.DEFAULTS, direction: $('#direction').value || null, stopPct: num('#stop') / 100, targetPct: num('#target') / 100, maxOrbRange: num('#maxOrb') || null,
    chopThreshold: chop == null ? Infinity : chop * 1e9, directionalGex: $('#dirgex').checked, multiplier: num('#mult'), costPerTrade: num('#cost') || 0, fill: $('#fill').value };
}
function gex(cfg) { const g = new E.Gex(cfg); if (S.gexText) g.load(S.gexText); return g; }

async function loadBars(status) {
  const src = $('#source').value, file = $('#csv').files[0];
  const key = src === 'csv' ? `csv:${file?.name}:${file?.size}:${file?.lastModified}` : src === 'sim' ? 'sim:' + $('#seed').value : 'btc';
  if (S.key === key && S.bars) return;
  if (src === 'csv') {
    if (!file) throw new Error('Choose a CSV file first.');
    const { bars, bad } = E.parseBars(await file.text());
    S.bars = bars; S.label = `${file.name}${bad ? `, ${bad} unreadable rows skipped` : ''}`;
  } else if (src === 'sim') { S.bars = simulate({ sessions: 500, seed: num('#seed') || 1 }); S.label = 'Simulated sessions, random by construction'; }
  else { const r = await btcBars({ onProgress: p => status(`Loading BTC candles, ${Math.round(p * 100)}%`) }); S.bars = r.bars; S.label = `${r.source}, 5-minute candles`; }
  S.days = E.groupDays(S.bars); S.key = key;
}

const busy = (host, text) => fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), h('span', {}, text)));
const metric = (k, v, cls) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (cls || '') }, v));

async function run() {
  const host = $('#out'); busy(host, 'Loading bars');
  try {
    await loadBars(t => busy(host, t));
    S.cfg = config(); S.results = E.runBacktest(S.days, gex(S.cfg), S.cfg);
    render();
  } catch (e) { fill(host, h('div', { class: 'note bad' }, e.message, $('#source').value === 'btc' && '. You can still run simulated sessions or your own file.')); }
}

function render() {
  const s = E.summarize(S.results), traded = S.results.filter(r => r.result === 'TRADED'), dates = [...S.days.keys()];
  const eq = h('div'), pl = h('div'), day = h('div', { id: 'day', class: 'stack' });
  const parts = [h('div', { class: 'row between' }, h('p', { class: 'muted small' }, `${S.label}. ${dates.length} sessions, ${dates[0]} to ${dates[dates.length - 1]}.`), h('button', { class: 'btn sm', onclick: exportCsv }, 'Download results'))];
  if (S.cfg.fill === 'level') parts.push(h('div', { class: 'note warn' }, 'Entries are booked at the opening-range level, a price that is gone once the bar has closed past it. Expect these results to look better than you could trade.'));
  if (!s.days) return fill($('#out'), parts, h('div', { class: 'panel empty' }, 'No session had enough bars between 9:30 and 9:44 New York time. Check the time zone of your file.'));
  parts.push(h('div', { class: 'metrics' },
    metric('Trades', `${s.trades} of ${s.days} days`), metric('Total', money(s.total), s.total > 0 ? 'good' : s.total < 0 ? 'bad' : ''), metric('Average trade', money(s.avg, 2)),
    metric('Win rate', s.trades ? pct(s.winRate) : '—'), metric('Profit factor', s.profitFactor == null ? '—' : s.profitFactor.toFixed(2)), metric('Worst drawdown', money(s.maxDrawdown)),
    metric('Sharpe, per trade day', s.sharpe == null ? '—' : s.sharpe.toFixed(2)), metric('Costs included', money(s.trades * S.cfg.costPerTrade)), metric('No breakout', s.noBreakout), metric('Skipped by filters', s.gexFiltered + s.filtered)));
  if (s.trades) {
    const sure = s.ci && (s.ci[0] > 0 || s.ci[1] < 0);
    parts.push(h('p', { class: 'muted' }, s.ci ? `The average trade is ${money(s.avg, 2)}, with a 95% range of ${money(s.ci[0], 2)} to ${money(s.ci[1], 2)}. ${sure ? 'That range excludes zero on this sample.' : 'That range includes zero, so this sample does not show an edge.'}` : 'One trade is too few to judge.'));
    parts.push(h('div', { class: 'panel stack' }, h('h3', {}, 'Cumulative profit and loss'), eq), h('div', { class: 'panel stack' }, h('h3', {}, 'By month'), pl), day, table(traded));
  } else parts.push(h('div', { class: 'panel empty' }, 'The filters skipped every session. Loosen the range cap, the direction or the GEX limit.'));
  fill($('#out'), parts);
  if (!s.trades) return;
  lineChart(eq, { values: s.equity, labels: traded.map(t => t.date), label: `Cumulative profit and loss, ending at ${money(s.total)}`, fmt: v => money(v) });
  const months = new Map(); for (const t of traded) months.set(t.date.slice(0, 7), (months.get(t.date.slice(0, 7)) || 0) + t.dollars);
  barChart(pl, { values: [...months.values()], labels: [...months.keys()], label: 'Profit and loss by month', fmt: v => money(v) });
  showDay(traded[traded.length - 1]);
}

function table(rows) {
  const body = h('tbody'), LIMIT = 40, all = [...rows].reverse();
  const put = n => fill(body, all.slice(0, n).map(t => h('tr', { class: 'click', tabindex: 0, onclick: () => { showDay(t); $('#day').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, onkeydown: e => e.key === 'Enter' && showDay(t) },
    h('td', {}, t.date), h('td', {}, t.direction === 'LONG' ? 'Long' : 'Short'), h('td', { class: 'r' }, `${t.entry.toFixed(2)} at ${E.hhmm(t.entryMin)}`), h('td', { class: 'r' }, `${t.exit.toFixed(2)} at ${E.hhmm(t.exitMin)}`), h('td', {}, t.reason), h('td', { class: 'r' }, t.points.toFixed(2)), h('td', { class: 'r ' + (t.dollars > 0 ? 'good' : 'bad') }, money(t.dollars, 2)))));
  put(LIMIT);
  const more = all.length > LIMIT && h('button', { class: 'btn sm', onclick: e => { put(all.length); e.target.remove(); } }, `Show all ${all.length} trades`);
  return h('div', { class: 'stack' }, h('h3', {}, 'Trades'), h('p', { class: 'muted small' }, 'Select a trade to see its session.'), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['Date', 'Side'].map(x => h('th', {}, x)), ['Entry', 'Exit'].map(x => h('th', { class: 'r' }, x)), h('th', {}, 'Why it closed'), ['Points', 'Result'].map(x => h('th', { class: 'r' }, x)))), body)), more);
}

function levels(t) { return [{ v: t.orbHigh, name: 'Range high' }, { v: t.orbLow, name: 'Range low' }, t.tp && { v: t.tp, name: 'Target' }, t.sl && { v: t.sl, name: 'Stop' }].filter(Boolean); }
function showDay(t) {
  const c = h('div');
  fill($('#day'), h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, t.date), h('span', { class: 'muted small' }, `${t.direction === 'LONG' ? 'Long' : 'Short'}, ${t.reason.toLowerCase()}, ${money(t.dollars, 2)}. Net GEX ${money(t.netGex / 1e9, 1)}B (${t.gexSource === 'file' ? 'your file' : 'estimated'}).`)), c));
  candleChart(c, { bars: S.days.get(t.date), levels: levels(t), marks: [{ min: t.entryMin, v: t.entry, name: 'Entry' }, { min: t.exitMin, v: t.exit, name: 'Exit' }], label: `Session of ${t.date}`, time: b => E.hhmm(b.min) });
}

function exportCsv() {
  const cols = ['date', 'result', 'direction', 'orbHigh', 'orbLow', 'netGex', 'gexSource', 'entryMin', 'entry', 'exitMin', 'exit', 'reason', 'points', 'dollars'];
  download('orb-backtest.csv', toCsv([cols, ...S.results.map(r => cols.map(c => c.endsWith('Min') ? E.hhmm(r[c]) : c === 'result' ? RESULT[r[c]] : r[c]))]), 'text/csv');
}

// ---------- sweep ----------
$('#runSweep').onclick = async () => {
  const host = $('#sweepOut'); busy(host, 'Running every variation');
  await new Promise(r => setTimeout(r, 30));
  try {
    await loadBars(t => busy(host, t));
    const rows = E.sweepGrid(config()).map(v => ({ ...v, s: E.summarize(E.runBacktest(S.days, gex(v.cfg), v.cfg)) })).sort((a, b) => (b.s.sharpe ?? -99) - (a.s.sharpe ?? -99));
    fill(host, h('p', { class: 'muted small', style: 'margin-bottom:12px' }, S.label), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Variation'), ['Trades', 'Total', 'Average', 'Win rate', 'Profit factor', 'Sharpe', 'Drawdown'].map(x => h('th', { class: 'r' }, x)))),
      h('tbody', {}, rows.map(({ label, s }) => h('tr', {}, h('td', {}, label === 'Your settings' ? h('strong', {}, label) : label), [s.trades, money(s.total), money(s.avg, 2), s.trades ? pct(s.winRate) : '—', s.profitFactor?.toFixed(2) ?? '—', s.sharpe?.toFixed(2) ?? '—', money(s.maxDrawdown)].map(x => h('td', { class: 'r' }, x))))))));
  } catch (e) { fill(host, h('div', { class: 'note bad' }, e.message)); }
};

// ---------- 3:30 spread ----------
async function spread() {
  const host = $('#spreadOut'); if (!S.bars) { busy(host, 'Loading bars'); try { await loadBars(t => busy(host, t)); } catch (e) { return fill(host, h('div', { class: 'note bad' }, e.message)); } }
  const rets = E.lateReturns(S.days), c = num('#cushion') / 100, w = num('#width') / 100, cr = num('#credit') / 100;
  if (rets.length < 5) return fill(host, h('div', { class: 'panel empty' }, 'These bars have no 3:30 PM New York price, so the spread cannot be tested.'));
  if (!(w > 0) || !(c >= 0)) return;
  const r = rets.map(x => x.ret), x = E.spreadExpectancy(r, c, w), ev = x.ev(cr), chart = h('div');
  const edges = [-1, -.75, -.5, -.35, -.25, -.15, -.05, .05, .15, .25, .35, .5, .75, 1], bins = Array(edges.length + 1).fill(0);
  for (const v of r) { let i = edges.findIndex(e => v * 100 < e); bins[i < 0 ? edges.length : i]++; }
  const labels = bins.map((_, i) => i === 0 ? '< −1%' : i === edges.length ? '> 1%' : `${edges[i - 1]} to ${edges[i]}%`);
  fill(host, h('p', { class: 'muted small' }, `${S.label}. ${x.n} sessions with a 3:30 price.`), h('div', { class: 'metrics' }, metric('Ends below the short strike', pct(x.pBreach)), metric('Full loss', pct(x.pMax)), metric('Credit needed to break even', pct(x.breakeven) + ' of width'), metric('Average result at your credit', `${ev >= 0 ? '+' : '−'}${pct(Math.abs(ev))} of width`, ev > 0 ? 'good' : 'bad')),
    h('p', { class: 'muted' }, 'This uses only where the price ended. Real credits, spreads and commissions decide whether the trade is worth taking.'), h('div', { class: 'panel stack' }, h('h3', {}, 'Move from 3:30 to the close'), chart));
  barChart(chart, { values: bins, labels, label: 'Sessions by size of the move from 3:30 to the close', fmt: v => String(Math.round(v)) });
}
$('#spreadForm').addEventListener('input', spread);

// ---------- live ----------
let timer = null, lastState = '';
async function tick() {
  const host = $('#liveOut');
  try {
    const { bars, source } = await btcBars({ days: 5 });
    const days = E.groupDays(bars), date = [...days.keys()].pop(), today = E.nyParts(Date.now()), d = days.get(date), isNow = date === today.date && today.min < 960;
    const cfg = { ...config(), chopThreshold: Infinity, directionalGex: false }, orb = E.buildOrb(d, cfg), forming = isNow && today.min <= cfg.orbEnd;
    const r = orb && !forming ? E.simulateDay(d, orb, new E.Gex(cfg), date, cfg) : null, open = isNow && r?.result === 'TRADED' && r.reason === 'Last bar';
    const say = !orb || forming ? 'Building the opening range' : !r ? 'Waiting for 9:45' : r.result === 'NO_BREAKOUT' ? (isNow && today.min <= cfg.noEntryAfter + 5 ? 'Waiting for a breakout' : 'No breakout this session') : r.result === 'FILTERED' ? `Breakout skipped: ${r.reason.toLowerCase()}` : open ? `${r.direction === 'LONG' ? 'Long' : 'Short'} from ${r.entry.toFixed(2)}, still open` : `${r.direction === 'LONG' ? 'Long' : 'Short'} from ${r.entry.toFixed(2)}, closed at ${r.exit.toFixed(2)}: ${r.reason.toLowerCase()}`;
    const c = h('div');
    fill(host, h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, say), h('span', { class: 'tag ' + (isNow ? 'good' : '') }, isNow ? 'Session open' : `Last session, ${date}`)), orb && h('p', { class: 'muted small' }, `Opening range ${orb.low.toFixed(2)} to ${orb.high.toFixed(2)}. Last closed bar ${E.hhmm(d[d.length - 1].min)} New York, ${d[d.length - 1].c.toFixed(2)}. ${source}.`), c));
    candleChart(c, { bars: d, levels: orb ? levels({ ...(r || {}), orbHigh: orb.high, orbLow: orb.low }) : [], marks: r?.entryMin ? [{ min: r.entryMin, v: r.entry, name: 'Entry' }] : [], label: `BTC session of ${date}`, time: b => E.hhmm(b.min) });
    if (isNow && lastState && lastState !== say && 'Notification' in window && Notification.permission === 'granted') new Notification('0DTE Research Lab', { body: say });
    lastState = say;
  } catch (e) { fill(host, h('div', { class: 'note bad' }, e.message, ' It will try again in 30 seconds.')); }
}
$('#liveBtn').onclick = e => {
  if (timer) { clearInterval(timer); timer = null; e.target.textContent = 'Start watching'; return; }
  busy($('#liveOut'), 'Loading today’s session'); tick(); timer = setInterval(tick, 30000); e.target.textContent = 'Stop watching';
};
$('#notifyBtn').onclick = async () => { if (!('Notification' in window)) return toast('This browser has no notifications.'); const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Alerts are on while this page stays open.' : 'Alerts are blocked in your browser settings.'); };

// ---------- gamma map ----------
let book = null;
async function loadGamma() {
  const cur = $('#gCur').value; busy($('#gammaOut'), 'Loading open options from Deribit');
  try { book = { cur, ...await chain(cur) }; } catch (e) { book = null; return fill($('#gammaOut'), h('div', { class: 'note bad' }, `The options did not load: ${e.message}. Try again in a minute.`)); }
  const keep = $('#gExp').value, ex = [...new Set(book.rows.map(r => r.expiry))].sort((a, b) => a - b), name = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  fill($('#gExp'), h('option', { value: 'all' }, 'All expiries'), ex.map((t, i) => h('option', { value: t }, name(t) + (i ? '' : ' (next)')))); if ([...$('#gExp').options].some(o => o.value === keep)) $('#gExp').value = keep; drawGamma();
}
function drawGamma() {
  if (!book) return; const v = $('#gExp').value, rows = v === 'all' ? book.rows : book.rows.filter(r => r.expiry === +v), g = gammaByStrike(rows, book.spot, book.at), near = g.list.filter(x => Math.abs(x.K / book.spot - 1) <= 0.2), c = h('div'), usd = n => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (!g.list.length) return fill($('#gammaOut'), h('div', { class: 'note' }, 'Nobody holds options for this expiry.'));
  fill($('#gammaOut'), h('div', { class: 'metrics' }, metric(book.cur + ' price', usd(book.spot)), metric('Net gamma for a 1% move', compact(g.net), g.net > 0 ? 'good' : 'bad'), metric('Call wall', usd(g.callWall)), metric('Put wall', usd(g.putWall))),
    h('p', {}, g.net > 0 ? 'Net gamma is positive. Hedging tends to sell rallies and buy dips, which calms the price.' : 'Net gamma is negative. Hedging tends to chase the move, which makes swings larger.'),
    h('div', { class: 'panel stack' }, h('h3', {}, `Net gamma by strike, within 20% of the price`), c), h('p', { class: 'muted small' }, `Read at ${new Date(book.at).toLocaleTimeString()} from ${rows.length.toLocaleString('en-US')} options. Nobody publishes who holds what, so this uses the common assumption that dealers are long calls and short puts.`));
  near.length ? barChart(c, { values: near.map(x => x.net), labels: near.map(x => usd(x.K)), label: 'Net gamma in dollars for a 1% move, by strike', fmt: compact }) : fill(c, h('p', { class: 'muted' }, 'No strikes this close to the price.'));
}
$('#gammaForm').onsubmit = e => { e.preventDefault(); loadGamma(); }; $('#gCur').onchange = loadGamma; $('#gExp').onchange = drawGamma;

// ---------- form ----------
const srcUi = () => { const v = $('#source').value; $('#csvBox').hidden = v !== 'csv'; $('#simBox').hidden = v !== 'sim'; };
$('#source').onchange = () => { srcUi(); $('#mult').value = $('#source').value === 'btc' ? 0.1 : 5; };
$('#gex').onchange = async e => {
  const f = e.target.files[0]; if (!f) { S.gexText = null; return; }
  try { const t = await f.text(), n = new E.Gex().load(t); S.gexText = t; if ($('#chop').value === '') $('#chop').value = 1; toast(`${n} days of gamma exposure loaded.`); } catch (x) { S.gexText = null; e.target.value = ''; toast(x.message); }
};
$('#preset').onclick = () => { $('#direction').value = 'SHORT'; $('#stop').value = 0.5; $('#target').value = 1; $('#maxOrb').value = 30; $('#chop').value = 1; $('#dirgex').checked = false; run(); };
$('#form').onsubmit = e => { e.preventDefault(); run(); };
srcUi();
tabs($('.tabs'), id => { if (id === 'spread') spread(); if (id === 'gamma' && !book) loadGamma(); });
run();
