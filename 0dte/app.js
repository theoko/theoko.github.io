if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, decimal, h, fill, toast, download, pct, unread } from '../assets/lib/dom.js';
import { share as exact } from './manage.js';
import { lineChart, barChart, candleChart } from '../assets/lib/chart.js';
import { toCsv } from '../assets/lib/csv.js';
import { chain, gammaByStrike, gammaProfile } from '../assets/lib/deribit.js';
import { loadData } from '../assets/lib/data.js';
import * as E from './engine.js';
import { coin, halves } from './luck.js';
import { simulate, candles, saved, newest, volatility, cause, MARKETS } from './data.js'; import { about } from './calendar.js';
import { recall, remember, forget } from './keep.js';
import { fair, parts, stepFor, walk } from './years.js';
import { unpack } from './history.js';
import * as homePage from './home-page.js';
import * as forward from './forward-page.js';
import * as replay from './replay-page.js';
import * as rulesPage from './rules-page.js';
import * as movesPage from './moves-page.js';
import * as livePage from './live-page.js'; import * as exitsPage from './exits-page.js'; import * as insteadPage from './instead-page.js';
import * as link from './link.js'; import * as runsPage from './runs-page.js'; import * as askBox from './ask-box.js'; import * as newsPage from './news-page.js'; import * as priorPage from './prior-page.js'; import * as habitsPage from './habits-page.js'; import { clean, words } from './prior.js'; import { newsOn, notice } from './news.js';
import { byCalm, spacing } from './rules.js'; import { compact, money, price } from './live.js';

const S = { bars: null, days: null, lost: '', label: '', notes: null, gexText: null, results: null, cfg: null, key: '', sub: {} };
/** The number in a field of the form. While what stands there is none, the last one that counted does, and never zero in its place. What was typed stays in the field, marked. */
const FIELDS = ['#stop', '#target', '#mult', '#cost', '#maxOrb', '#chop', '#seed'], fine = id => $(id).validity.valid && !$(id).unread, first = id => (id === '#mult' && $('#sizeUnit').value !== 'cash' ? '5' : $(id).defaultValue);
let good = {}, warned = null; const num = id => { const v = fine(id) ? $(id).value : good[id] ?? first(id); return v === '' ? null : +v; };
/** A number counts from when somebody leaves its field or the test runs. The live page reads the form every second, also while a number is typed or deleted, and what stands there then is none to go back to. */
const hold = () => { for (const id of FIELDS) if (fine(id)) good[id] = $(id).value; };
for (const id of FIELDS) { $(id).addEventListener('change', hold); $(id).addEventListener('input', () => warned?.remove()); }
/** The fields that hold no number, and what counts in the place of each. */
const amiss = () => FIELDS.filter(id => !fine(id) && !$(id).parentNode.hidden).map(id => { const v = num(id); return `“${$(id).closest('label').firstChild.data.split(':')[0]}”: ${$(id).validationMessage} Until then ${v == null ? 'there is no limit' : `${v} counts`}.`; });
const RESULT = { TRADED: 'Traded', NO_BREAKOUT: 'No breakout', GEX_FILTERED: 'Skipped: gamma', FILTERED: 'Skipped: filter' };
/** The download keeps the word that it always had, so that sheets which count by it go on working. */
const FILED = { ...RESULT, GEX_FILTERED: 'Skipped: GEX' };

/** The four choices of what came before the day. */
const PRIOR = ['gap', 'before', 'trend', 'pace'];
/** The form as link.js writes it into the address. */
const rule = () => { const n = id => `${num(id) ?? ''}`; return { market: $('#source').value, span: $('#span').value, seed: n('#seed'), direction: $('#direction').value, stop: n('#stop'), target: n('#target'), mult: n('#mult'), sizeUnit: $('#sizeUnit').value, cost: n('#cost'), fill: $('#fill').value, maxOrb: n('#maxOrb'), orbUnit: $('#orbUnit').value, chop: n('#chop'), dirgex: $('#dirgex').checked, skipnews: $('#skipnews').checked, ...Object.fromEntries(PRIOR.map(id => [id, $(`#${id}`).value])) }; };
/** The address follows the rule, so that it can be kept, sent and loaded again. */
const address = () => { const q = link.write(rule()); if (location.search !== q) history.replaceState(history.state, '', location.pathname + q + location.hash); };
/** Opens the settings of a link. What it names and this page does not take is said, and the first setting counts there. */
function linked() {
  const l = link.read(location.search); if (!l) return; const { set, odd } = l; $('#source').value = set.market;
  for (const id of ['span', 'seed', 'direction', 'stop', 'target', 'mult', 'sizeUnit', 'cost', 'fill', 'maxOrb', 'orbUnit', 'chop', ...PRIOR]) $(`#${id}`).value = set[id]; for (const id of ['dirgex', 'skipnews']) $(`#${id}`).checked = set[id];
  $('#priors').open = PRIOR.some(id => set[id]); srcUi(); if (odd.length) S.tell = `This page does not take what the link says about: ${odd.join(', ')}. The usual setting counts there.`;
}
function config() {
  const prior = clean({ gap: $('#gap').value, day: $('#before').value, trend: $('#trend').value, pace: $('#pace').value }), chop = num('#chop'), cap = num('#maxOrb') || null, pct = $('#orbUnit').value === 'pct', cash = $('#sizeUnit').value === 'cash';
  return { ...E.DEFAULTS, direction: $('#direction').value || null, stopPct: num('#stop') / 100, targetPct: num('#target') / 100, maxOrbRange: pct ? null : cap, maxOrbPct: pct && cap ? cap / 100 : null,
    chopThreshold: chop == null ? Infinity : chop * 1e9, directionalGex: $('#dirgex').checked, ...($('#skipnews').checked && { skipNews: true }), ...(prior && { prior }), ...(cash ? { cash: num('#mult') } : { multiplier: num('#mult') }), costPerTrade: num('#cost') || 0, fill: $('#fill').value };
}
/** Everything that the form asks for. */
const asks = () => JSON.stringify([config(), ['#source', '#span', '#seed', '#zone'].map(id => $(id).value)]);
function gex(cfg) { const g = new E.Gex(cfg); if (S.gexText) g.load(S.gexText); return g; }

/** Reads the picked bars. Throws STALE when another source was picked while these were loading, so an answer that comes late never replaces a newer one. */
const STALE = new Error('Another source was picked.');
async function loadBars(status, again = false) {
  const src = $('#source').value, file = $('#csv').files[0];
  const key = src === 'csv' ? `csv:${file?.name}:${file?.size}:${file?.lastModified}:${$('#zone').value}` : src === 'sim' ? 'sim:' + num('#seed') : `${src}:${$('#span').value}`;
  S.want = key; if (S.key === key && S.bars && !S.kept && !again) return; if (S.load?.key !== key) { const p = readBars(key, src, file, status, again).finally(() => { if (S.load?.p === p) S.load = null; }); S.load = { key, p }; } return S.load.p; // two pages that ask for the same prices share one download
}
async function readBars(key, src, file, status, again) {
  const now = Date.now(); let bars, label, notes = null, kept = null;
  if (src === 'csv') {
    if (!file) throw new Error('Choose a file first.');
    const zone = $('#zone').value, F = await import('./files.js'), got = F.readBars(await F.textOf(file), { zone });
    ({ bars, notes } = got); label = `prices in your file ${file.name}`;
  } else if (src === 'sim') { bars = simulate({ sessions: 500, seed: num('#seed') || 1 }); label = 'simulated prices, random by construction'; }
  else {
    const keep = await recall(src), had = keep.size, days = +$('#span').value; let r, last = Date.now();
    const onProgress = (p, pause) => { if (S.want === key) status(`${pause ? 'The exchange stopped answering. Trying again in a moment. ' : ''}Loading prices, ${Math.round(p * 100)}%`); if (Date.now() - last > 6000) { last = Date.now(); remember(src, keep); } };
    try { r = await candles({ market: src, days, now, keep, onProgress }); } catch (e) { if (keep.size !== had) remember(src, keep); if (S.want !== key) throw STALE; if (again) throw e; r = kept = saved({ market: src, days, now, keep }); if (!r) throw e; }
    if (keep.size !== had) remember(src, keep).then(ok => { $('#forget').hidden = !ok; }); else $('#forget').hidden = !had; bars = r.bars; label = `${MARKETS[src].name} prices from ${r.source.split(' ')[0]}${kept ? ' that this device kept, because no exchange answered' : ''}`;
  }
  if (S.want !== key) throw STALE; S.bars = bars; S.read = now; S.label = label; S.notes = notes; S.all = E.groupDays(bars); const first = [...S.all.values()].find(d => d.length > 1); S.step = first ? spacing(first) : 5; S.key = key; S.live = MARKETS[src] ? src : null; S.kept = kept; S.mute = false;
}

const busy = (host, text) => fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), h('span', {}, text)));
/** A large number with its name over it and a line under it. */
const stat = (k, v, d, cls) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), d && h('div', { class: 'd ' + (cls || '') }, d));
const day = (d, o) => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC', ...o }), fromTo = (a, b) => `${day(a, a.slice(0, 4) === b.slice(0, 4) ? {} : { year: 'numeric' })} to ${day(b, { year: 'numeric' })}`;
/** What the numbers of a page rest on, in one small line, with the way to change it. */
const change = () => h('button', { class: 'link', type: 'button', onclick: () => $('#data').showModal() }, 'Change the data');
const basis = (dates, each = '') => h('p', { class: 'muted small' }, `Based on ${homePage.many(dates.length, S.live ? 'full trading day' : 'day')} of ${S.label}, ${fromTo(dates[0], dates.at(-1))}${each}. ${taken()}`, change());
/** What a file was taken for, above all in which time zone. It cannot be seen in the numbers when that is wrong. */
const taken = () => (S.notes ? `How it was read: ${S.notes.join('; ')}. ` : '');
const today = () => E.nyParts(Date.now()).date;
/** Why there is no session today, or which news there is. Nothing on a plain day. */
const shut = () => (S.live ? about(today()) + (newsOn(today()).length ? notice(today()) : '') : '');
/** The same for the first screen, where nobody has read yet which market this is. */
const drawnFrom = () => h('p', { class: 'muted small' }, h('span', { id: 'shut' }, shut()), S.kept ? [`No exchange answered. These are the ${S.kept.sessions} full trading days of ${MARKETS[S.live].name} prices that this device kept, up to ${day(S.kept.last)}. `, h('button', { class: 'link', type: 'button', onclick: run }, 'Try again'), ' ']
  : S.live ? [S.mute && `No exchange has answered since ${day(E.nyParts(S.read).date)}, ${E.hhmm(E.nyParts(S.read).min)}, so this is how it stood then. This page asks again every minute. `, `Drawn from ${S.label.replace(' from ', ' on ')}, which are free to show. S&P 500 prices are licensed. `] : `Drawn from ${S.label}. `, change());
const grid = (head, rows) => h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, head.map(x => h('th', { class: x.r ? 'r' : null }, x.t ?? x)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => h('td', { class: head[i]?.r ? 'r' : null }, typeof c === 'number' ? c.toLocaleString('en-US') : c)))))));
/** A source that does not answer: what it said, and a way to ask it again. */
const silent = (text, again) => h('div', { class: 'note row between' }, text, h('button', { class: 'btn sm', type: 'button', onclick: again }, 'Try again'));
const chart = (title, host) => h('div', { class: 'stack' }, h('h3', {}, title), host);
const atEnd = x => x.classList.toggle('end', x.scrollLeft + x.clientWidth > x.scrollWidth - 4);
/** Tabs inside a page. A tab is drawn when it is opened, so its charts know their width. */
function sub(name, tabs) {
  const list = tabs.filter(Boolean);
  const step = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], to = d && bar.children[([...bar.children].indexOf(e.target) + d + list.length) % list.length]; if (to) { show(to.dataset.s); to.focus(); } };
  const box = h('div', { class: 'page', role: 'tabpanel' }), bar = h('div', { class: 'tabs', role: 'tablist', onkeydown: step }, list.map(([id, label]) => h('button', { type: 'button', role: 'tab', 'data-s': id, onclick: () => show(id) }, label)));
  const show = id => {
    S.sub[name] = id; for (const b of bar.children) { const on = b.dataset.s === id, at = b.offsetLeft - bar.offsetLeft; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && (at < bar.scrollLeft || at + b.offsetWidth > bar.scrollLeft + bar.clientWidth - 40)) bar.scrollLeft = at - 40; }
    atEnd(bar); const [, label, put] = list.find(x => x[0] === id); box.setAttribute('aria-label', label); fill(box); put(box);
  };
  return { nodes: [bar, box], open: () => show(list.some(x => x[0] === S.sub[name]) ? S.sub[name] : list[0][0]) };
}
const hbars = rows => { const top = Math.max(...rows.map(r => r[1]), 1); return h('div', { class: 'hbars' }, rows.map(([k, n, t]) => h('div', {}, h('span', {}, k), h('div', { class: `b ${k.startsWith('Stop') ? 'lost' : k.startsWith('Target') ? 'won' : ''}`, style: `width:${n / top * 100}%` }), h('span', { class: 'num' }, t ?? n)))); };

const OUT = { backtest: '#out', sets: '#setsOut', spread: '#spreadOut', moves: '#movesOut', replay: '#replayOut', forward: '#fwdOut' };
let page = 'home';
const HOME = document.title, title = () => (page === 'home' ? HOME : `${$(`[data-panel=${page}] h1`).textContent} · 0DTE Research Lab`);
/** Puts the keyboard, and with it a screen reader, on a heading. */
const land = el => { el.tabIndex = -1; el.focus({ preventScroll: true }); };
/** A link can ask for one part of the backtest: the form, the answer or one of the views. Once that part is there it comes into sight and gets the keyboard. */
const askFor = at => { S.at = at; if (at !== 'setup' && at !== 'answer') S.sub.backtest = at; };
function arrive() {
  const at = page === 'backtest' && S.at, to = at && $({ setup: '#setup summary', answer: '#out h2' }[at] || '#out [role=tab][aria-selected=true]'); if (!to) return;
  S.at = null; if (at === 'setup') $('#setup').open = true; (at === 'answer' ? $('#out') : to.parentNode).scrollIntoView(); if (at === 'answer') land(to); else to.focus({ preventScroll: true });
}
/** Draws the page that is in front. The others draw themselves when they are opened. `still`: only a new bar came in. */
function paint(still) {
  S.drawn = today(); if (S.lost && OUT[page] && page !== 'forward') return fill($(OUT[page]), h('div', { class: 'note' }, S.lost), instead());
  if (S.lost && page === 'home') { const old = h('section', { class: 'page' }); Promise.all(Object.keys(MARKETS).map(lastReading)).then(l => l.some(Boolean) && fill(old, l.filter(Boolean), onceADay()), () => {}); return homePage.fail(S.lost, instead(), old); }
  return ({ home: () => { homePage.draw(S, still); }, backtest: () => S.results && render(), sets: () => rulesPage.draw($('#setsOut'), S), spread, moves: () => movesPage.draw($('#movesOut'), S), replay: () => replay.draw($('#replayOut'), S), forward: () => forward.draw($('#fwdOut')), rules: sources, gamma: () => (book ? drawGamma() : loadGamma()), live: livePage.open,
    legs: () => import('./legs-page.js').then(m => m.draw($('#legsOut'), { stat, grid, busy, chart, silent }), () => fill($('#legsOut'), h('div', { class: 'note' }, 'This page did not load. Reload it to try again.'))) })[page]();
}
/** The rule on every session. `days` and `results` hold those that were over when the prices were read, and all pages count from them: a page that stays open past the close has only a part of that day. A session that still runs stands only in `all` and `rows`, for the first screen. */
function work() { const over = E.closed(S.all, S.read); S.days = over.size ? over : S.all; S.rows = E.runBacktest(S.all, gex(S.cfg), S.cfg); S.results = S.rows.filter(r => S.days.has(r.date)); }
async function run() {
  hold(); warned?.remove(); const odd = amiss(), told = [S.tell, ...odd].filter(Boolean).join(' '); S.tell = ''; if (told) toast(told, 9000); warned = odd.length ? $('.toast') : null;
  const say = t => { homePage.wait(t); if (OUT[page]) busy($(OUT[page]), t); }, again = S.results || S.lost; S.lost = ''; S.asks = asks(); address(); $('#ruleNow').textContent = rules(config()); say('Asking for prices'); $('#said').textContent = 'Loading prices';
  try { await loadBars(say); S.cfg = config(); work(); } catch (e) { if (e === STALE) return; S.lost = live() ? `The exchanges that this page asks do not answer (${e.message.replace('No exchange answered: ', '')}). The rule still works on simulated prices or on your own file.` : e.message; }
  $('#fileSaid').textContent = $('#source').value === 'csv' ? S.lost || taken() : ''; const drawn = !['gamma', 'live', 'legs'].includes(page) && paint();
  // What was pressed may have gone with the old results.
  if (again && document.activeElement === document.body) land((page === 'home' || !S.lost) && $('[data-panel]:not([hidden]) h2') || $('[data-panel]:not([hidden]) h1')); else $('#said').textContent = OUT[page] ? (S.lost ? 'No prices came.' : 'The results are there.') : ''; return drawn;
}
/** Two pages speak of today: how far the price may go, and which session a test would begin with. On another day they are drawn again. */
const OF_TODAY = ['moves', 'forward'];
/** A page that stays open would go on telling of an old moment. With live prices it asks for the bars that have closed since. Until they come everything stays as it is, and the first screen says so. */
async function refresh() {
  const note = $('#shut'), said = shut(); if (note && note.textContent !== said) note.textContent = said;   // it can stay open over a holiday too
  if (OF_TODAY.includes(page) && S.results && !document.hidden && S.drawn !== today()) await paint(true);
  const b = S.bars?.at(-1), [d, m] = newest(Date.now()); if (!S.live || !S.results || S.load || S.lost || document.hidden || Date.now() - (S.tried || 0) < 6e4 || (b.date === d ? b.min >= m : b.date > d)) return;
  S.tried = Date.now(); try { await loadBars(() => {}, true); } catch (e) { if (e === STALE) return; S.mute = true; } const last = () => [...S.days.keys()].at(-1), was = last(); work(); if (page === 'home' || (OUT[page] && page !== 'replay' && last() !== was)) paint(true);
}
const ownFile = () => { $('#csv').value = ''; pickSource('csv'); $('#csv').click(); };
const pickSource = v => { $('#source').value = v; $('#source').onchange(); };
/** What to do when no exchange answers, for example behind a firewall, or when a file cannot be read. The same file would fail again, so there the first way leads back to the live prices. The field is emptied first, because a file that was repaired under its old name is no change to it. `src` is the source that failed: after a file was asked for and none was chosen, “Try again” goes back to it. */
const instead = (src = $('#source').value) => h('div', { class: 'row' }, live() ? h('button', { class: 'btn', type: 'button', onclick: () => ($('#source').value === src ? run() : pickSource(src)) }, 'Try again') : h('button', { class: 'btn', type: 'button', onclick: () => pickSource(S.live || 'BTC') }, 'Use live prices'), h('button', { class: 'btn', type: 'button', onclick: () => pickSource('sim') }, 'Use simulated prices'), h('button', { class: 'btn', type: 'button', onclick: ownFile }, 'Open your own file'));

function render() {
  const s = E.summarize(S.results), traded = S.results.filter(r => r.result === 'TRADED'), dates = [...S.days.keys()], c = S.cfg, [made, chance, why] = homePage.answer(s), short = live() && $('#span').value !== '1826' && dates.length < 240;
  const top = [h('div', { class: 'row between' }, basis(s.days ? S.results.map(r => r.date) : dates), h('button', { class: 'btn sm', type: 'button', onclick: exportCsv }, 'Download the results')), c.fill === 'level' && h('div', { class: 'note' }, 'These trades start at the edge of the range, a price that is gone once the bar has closed past it. Expect results that you could not have had.')];
  if (!s.days) return fill($('#out'), top, h('div', { class: 'note' }, 'No session had enough bars between 9:30 and 9:44 New York time. Check the time zone of your file.'));
  top.push(h('div', { class: 'answer' }, h('h2', { class: 'big' }, made, ' ', h('i', {}, chance)), h('p', { class: 'muted' }, s.trades || !clash(c) ? why : 'Two of your filters exclude each other. Without a gamma file, gamma is estimated from the opening range: low after a wide one, high after a narrow one. So the gamma limit lets only wide ranges through, and the cap only narrow ones. Clear one of the two, or load a gamma file.'),
    short && h('p', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { $('#span').value = '1826'; askFor('answer'); run(); } }, 'Test 5 years'), h('span', { class: 'muted small' }, 'About 1,250 days, loaded once and kept on this device.'))));
  if (s.trades) top.push(h('div', { class: 'stats' }, stat('Trades', s.trades.toLocaleString('en-US'), `on ${homePage.many(s.days, 'day')}`), stat('Profit in total', money(s.total), `after ${money(s.trades * c.costPerTrade)} of costs`), stat('Trades won', pct(s.winRate), `${money(s.avgWin, 2)} on average`), stat('Average trade', money(s.avg, 2), `a lost one ${money(s.avgLoss, 2)}`), stat('Deepest fall', money(s.maxDrawdown), `worst trade ${money(Math.min(...traded.map(t => t.dollars)), 2)}`)));
  const t = sub('backtest', [
    ['overview', 'Summary', box => {
      const eq = h('div'), each = h('div'), pl = h('div'), months = new Map(), share = (l, n) => l.map(([k, v]) => [RESULT[k] || k, v, `${v.toLocaleString('en-US')} (${pct(v / n, 0)})`]); for (const x of traded) months.set(x.date.slice(0, 7), (months.get(x.date.slice(0, 7)) || 0) + x.dollars);
      fill(box, h('div', { class: 'grid2' }, chart(`What happened on ${homePage.many(s.days, 'day')}`, hbars(share(E.tally(S.results, 'result'), s.days))), s.trades > 0 && chart('How the trades ended', [hbars(share(E.tally(traded, 'reason'), s.trades)), traded.some(t => /wall/.test(t.reason)) && h('p', { class: 'muted small' }, `A wall is a price where the hedging of option dealers is expected to stop the move. The rule gets out just before it.${traded.some(t => t.gexSource === 'proxy' && / wall$/.test(t.reason)) ? ' Without a gamma file for the day the wall is an estimate: 60% of an average day’s range outside the opening range.' : ''}`)])),
        s.trades > 0 && [h('div', { class: 'grid2' }, chart('Added up, trade by trade', eq), chart('Each trade', each)), months.size > 1 && chart('Month by month', pl), h('div', { class: 'stats few' }, stat('Profit factor', s.profitFactor == null ? '—' : s.profitFactor.toFixed(2), 'dollars won for each dollar lost'), stat('Sharpe ratio', sharpe(s), 'average result against its ups and downs, per year, days without a trade included'))]);
      if (!s.trades) return;
      lineChart(eq, { values: s.equity, labels: traded.map(x => E.when(x.date)), label: `Cumulative profit and loss, ending at ${money(s.total)}`, fmt: v => money(v), height: 280 });
      homePage.eachTrade(each, traded, 280);
      if (months.size > 1) barChart(pl, { values: [...months.values()], labels: [...months.keys()].map(E.when), label: 'Profit and loss by month', fmt: v => money(v) });
    }],
    ['trial', 'Verdict', box => rulesPage.trial(box, S, gex)], ['trades', 'Every trade', box => fill(box, log(S.results))], dates.length > 130 && ['years', 'Through time', years], s.trades > 0 && ['exits', 'Stop and target', box => exitsPage.draw(box, S, { grid })], s.trades > 0 && ['options', 'With an option', box => insteadPage.draw(box, S, { grid })], ['sweep', 'Other settings', sweep], ['news', 'News days', box => newsPage.trades(box, S, { grid })], ['before', 'What came before', box => priorPage.draw(box, S, { grid })], ['habits', 'What days do', box => habitsPage.draw(box, S, { grid })], ['luck', 'Luck check', luck], s.trades > 0 && ['runs', 'How bad it can get', box => runsPage.draw(box, S, { grid, stat, chart })],
    ['chart', 'One day', box => { const l = S.results.filter(x => x.orbHigh != null), pick = h('select', { onchange: () => showDay(l[+pick.value]) }, l.map((x, i) => h('option', { value: i }, `${E.when(x.date)}: ${RESULT[x.result].toLowerCase()}`)).reverse()); fill(box, l.length ? [h('label', { class: 'f short' }, 'Session', pick), h('div', { id: 'day' })] : h('div', { class: 'note' }, 'No session to draw.')); if (l.length) { const i = S.pick && l.findIndex(x => x.date === S.pick); pick.value = i >= 0 && i != null ? i : l.length - 1; showDay(l[+pick.value]); } }]]);
  fill($('#out'), top, t.nodes); t.open(); arrive();
}
const sharpe = s => s.sharpe?.toFixed(2).replace('-', '−') ?? '—';
/** The limit on gamma and the cap on the range work against each other when gamma is only estimated from the range. */
const clash = c => !S.gexText && Number.isFinite(c.chopThreshold) && !!(c.maxOrbRange || c.maxOrbPct);
/** The settings in words. */
const rules = c => [`follow a break ${{ SHORT: 'down only', LONG: 'up only' }[c.direction] || 'up or down'}`, `stop ${exact(c.stopPct)}`, `target ${exact(c.targetPct)}`, c.maxOrbRange && `range up to ${c.maxOrbRange} points`, c.maxOrbPct && `range up to ${pct(c.maxOrbPct, 2)} of the price`, c.directionalGex && 'only with the sign of gamma', Number.isFinite(c.chopThreshold) && `net gamma up to $${c.chopThreshold / 1e9} billion`, c.skipNews && 'not on days with news', ...words(c.prior)].filter(Boolean).join(', ') + '.';
/** Every session, narrowed by what is chosen. */
function log(all) {
  const box = h('div', { class: 'stack' }), whole = E.summarize(all), F = E.logFilters(all), on = S.log ||= { result: new Set(['TRADED']) }, has = new Map(F.map(([k, , l]) => [k, new Set(l.map(x => x[0]))])), clear = h('button', { class: 'btn sm', type: 'button', onclick: () => { S.log = null; const x = log(all); host.replaceWith(x); x.querySelector('button').focus(); } }, 'Clear');
  for (const [k, v] of Object.entries(on)) for (const x of v) if (!has.get(k)?.has(x)) v.delete(x); // an older run may have had results that this one has not
  const counts = {}, count = (key, v) => key + ' ' + v, row = ([key, label, options]) => h('div', { class: 'row pick', role: 'group', 'aria-label': label }, h('span', { class: 'k' }, label), options.map(([v, n]) => h('button', { class: 'btn sm', type: 'button', 'aria-pressed': !!on[key]?.has(v), onclick: e => { const s = on[key] ||= new Set(); s.has(v) ? s.delete(v) : s.add(v); e.currentTarget.setAttribute('aria-pressed', s.has(v)); put(); } }, `${key === 'result' ? RESULT[v] : v} `, counts[count(key, v)] = h('small', {}, n))));
  const put = () => {
    for (const [k, , l] of F) { const n = E.logCounts(all, on, k); for (const [v] of l) counts[count(k, v)].textContent = n.get(v) || 0; }
    const l = E.pickLog(all, on), s = E.summarize(l), part = s.trades > 0 && s.trades < whole.trades, eq = h('div'); clear.hidden = !Object.entries(on).some(([k, v]) => v.size && !(k === 'result' && v.size === 1 && v.has('TRADED')));
    fill(box, s.trades > 0 && h('div', { class: 'stats' }, stat('Trades shown', s.trades.toLocaleString('en-US'), part ? `of ${whole.trades.toLocaleString('en-US')}` : ''), stat('Profit in total', money(s.total)), stat('Trades won', pct(s.winRate), part ? `${pct(whole.winRate)} of all trades` : ''), stat('Average trade', money(s.avg, 2), part ? `${money(whole.avg, 2)} for all trades` : '')),
      part && [h('div', { class: 'note' }, 'You chose this part after seeing the results, so a better number here proves little. Turn it into a rule, then test it on other days.'), s.trades > 1 && eq], l.length ? table(l) : h('div', { class: 'note' }, 'Nothing fits these choices.'));
    if (part && s.trades > 1) { const t = l.filter(x => x.result === 'TRADED'); lineChart(eq, { values: s.equity, labels: t.map(x => E.when(x.date)), label: `Cumulative profit and loss of the trades shown, ending at ${money(s.total)}`, fmt: v => money(v), height: 200 }); }
  };
  const host = h('div', { class: 'stack' }, h('div', { class: 'stack' }, F.map(row), clear), box); queueMicrotask(put); return host;
}

const candleKey = () => h('p', { class: 'muted small' }, 'Light bars closed higher than they opened, dark ones lower.');
/** Opens the backtest on the candles of one session. */
const openDay = d => { S.pick = d; askFor('chart'); };
/** The table of sources on the page How it works. */
function sources() {
  const host = $('#sources'), put = () => { const last = S.all && [...S.all.keys()].at(-1); fill(host, grid(['Source', 'What it is', 'Now', { t: 'Rows', r: 1 }, 'Up to'], [
    ['Prices', S.bars ? `${S.label[0].toUpperCase()}${S.label.slice(1)}${S.live ? ', a bar for every 5 minutes' : S.notes ? `. ${taken()}` : ''}` : 'Five-minute bars', S.bars ? 'Loaded' : S.lost ? 'No answer' : 'Loading', S.bars?.length.toLocaleString('en-US') ?? '', last ? E.when(last) : ''],
    ['Gamma in the backtest', S.gexText ? 'Your file, applied to the next session' : 'Estimated from the size of the opening range', S.gexText ? 'Loaded' : 'Estimated', S.gexText ? new E.Gex().load(S.gexText).toLocaleString('en-US') : '', ''],
    ['Open options', 'Deribit, an options exchange', book ? 'Loaded' : book === null ? 'Loading' : 'No answer', book ? heldBy(book.rows) : '', book ? readAt() : '']]), h('p', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => $('#data').showModal() }, 'Change the data'))); };
  put(); if (book === null && !S.asked) { S.asked = 1; loadGamma().then(put); }
}

function table(rows) {
  const open = t => { if (t.orbHigh == null) return; openDay(t.date); render(); };
  const body = h('tbody'), LIMIT = 40, all = [...rows].reverse(), at = m => E.hhmm(m + S.step), fig = x => price(x).replace('-', '−');   // a time is the end of a bar, as everywhere on these pages
  const put = n => fill(body, all.slice(0, n).map(t => h('tr', { class: 'click', tabindex: 0, onclick: () => open(t), onkeydown: e => e.key === 'Enter' && open(t) },
    h('td', {}, E.when(t.date)), h('td', { class: 'r ' + (t.dollars > 0 ? 'good' : t.dollars < 0 ? 'bad' : '') }, t.result === 'TRADED' ? money(t.dollars, 2) : ''), h('td', {}, t.result === 'TRADED' ? t.reason : t.result === 'NO_BREAKOUT' ? RESULT.NO_BREAKOUT : `Skipped: ${homePage.skipped(t, S.cfg)}`), h('td', {}, t.direction === 'LONG' ? 'Long' : t.direction === 'SHORT' ? 'Short' : ''), h('td', { class: 'r' }, t.entry == null ? '' : `${fig(t.entry)} at ${at(t.entryMin)}`), h('td', { class: 'r' }, t.exit == null ? '' : `${fig(t.exit)} at ${at(t.exitMin)}`), h('td', { class: 'r' }, t.result === 'TRADED' ? fig(t.points) : ''))));
  put(LIMIT);
  const more = all.length > LIMIT && h('button', { class: 'btn sm', type: 'button', onclick: e => { put(all.length); e.target.remove(); body.children[LIMIT].focus(); } }, `Show all ${all.length.toLocaleString('en-US')} rows`);
  return h('div', { class: 'stack' }, h('p', { class: 'muted small' }, 'Select a day to see it bar by bar. Long trades gain when the price rises, short ones when it falls. Times are the end of a bar, in the download its start. Entries and the end of the day are at its close, a stop or a target somewhere inside it.'), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Date'), h('th', { class: 'r' }, 'Profit'), h('th', {}, 'How it ended'), h('th', {}, 'Side'), ['Entry', 'Exit', 'Points'].map(x => h('th', { class: 'r' }, x)))), body)), more);
}

function levels(t) { return [{ v: t.orbHigh, name: 'Range high' }, { v: t.orbLow, name: 'Range low' }, t.tp && { v: t.tp, name: 'Target' }, t.sl && { v: t.sl, name: 'Stop' }].filter(Boolean); }
function showDay(t) {
  const c = h('div', { class: 'candles' });
  fill($('#day'), h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, day(t.date, { weekday: 'long', month: 'long', year: 'numeric' })), h('span', { class: 'muted small' }, `${t.result !== 'TRADED' ? RESULT[t.result] : `${t.direction === 'LONG' ? 'Long' : 'Short'}, ${t.reason.toLowerCase()}, ${money(t.dollars, 2)}`}.${t.gexSource === 'file' ? ` Net gamma ${compact(t.netGex)}, from your file.` : Number.isFinite(S.cfg.chopThreshold) || S.cfg.directionalGex ? ` For your filter net gamma counts as ${compact(t.netGex)}, an estimate from the size of the range.` : ''}`)), c, candleKey()));
  candleChart(c, { bars: S.days.get(t.date), levels: levels(t), marks: t.entryMin ? [{ min: t.entryMin, v: t.entry, name: 'Entry' }, { min: t.exitMin, v: t.exit, name: 'Exit' }] : [], label: `Session of ${E.when(t.date)}`, fmt: price, time: b => E.hhmm(b.min) });
}

function exportCsv() {
  const cols = ['date', 'result', 'direction', 'orbHigh', 'orbLow', 'netGex', 'gexSource', 'entryMin', 'entry', 'exitMin', 'exit', 'reason', 'points', 'dollars', 'gap', 'dayBefore', 'fromAverage'], share = v => (v == null ? '' : +v.toFixed(6));
  download('orb-backtest.csv', toCsv([cols, ...S.results.map(r => cols.map(c => c === 'gap' ? share(r.prior?.gap) : c === 'dayBefore' ? share(r.prior?.day) : c === 'fromAverage' ? share(r.prior?.trend) : c.endsWith('Min') ? E.hhmm(r[c]) : c === 'result' ? FILED[r[c]] : r[c]))]), 'text/csv');
}

// ---------- sweep ----------
async function sweep(host) {
  busy(host, 'Running every variation'); await new Promise(r => setTimeout(r, 30));
  const c = config(), rows = [...E.sweepGrid(c), ...E.otherRanges(c, S.step)].map(v => ({ ...v, s: E.summarize(E.runBacktest(S.days, gex(v.cfg), v.cfg)) })).sort((a, b) => (b.s.sharpe ?? -99) - (a.s.sharpe ?? -99));
  if (S.sub.backtest !== 'sweep') return;
  fill(host, h('p', { class: 'muted' }, 'The same days with one setting changed at a time, sorted by the Sharpe ratio. It is for a year, and a day without a trade counts as zero. The best row is usually partly luck, so read the order as a question and not as an answer.'),
    grid(['One change', ...['Total', 'Average', 'Trades', 'Trades won', 'Deepest fall', 'Profit factor', 'Sharpe ratio'].map(t => ({ t, r: 1 }))], rows.map(({ label, s }) => [label === 'Your settings' ? h('b', {}, label) : label, money(s.total), money(s.avg, 2), s.trades, s.trades ? pct(s.winRate) : '—', money(s.maxDrawdown), s.profitFactor?.toFixed(2) ?? '—', sharpe(s)])));
}

// ---------- luck ----------
async function luck(host) {
  busy(host, 'Tossing coins'); await new Promise(r => setTimeout(r, 30)); const c = { ...S.cfg, fill: 'close' }, k = coin(S.days, E.runBacktest(S.days, gex(c), c), c), w = halves(S.days, gex, c, { least: 8 }); if (S.sub.backtest !== 'luck') return;
  const box = h('div', { class: 'plain' }), avg = s => (s.trades ? money(s.avg, 2) : '—'), { made } = homePage;
  fill(host, S.cfg.fill === 'level' && h('div', { class: 'note' }, 'Both checks enter at the close of the bar that broke out, a price you could have had. So the totals differ from the other tabs.'),
    h('h3', {}, 'Would a coin have done as well?'), !k ? h('div', { class: 'note' }, 'Fewer than 5 trades. Loosen the filters or load more days.') : [
      h('p', {}, `The rule picked the side of ${k.n.toLocaleString('en-US')} trades and ${made(k.real)}. Here a coin picks the side of the same trades, ${k.runs.toLocaleString('en-US')} times over. Nine times in ten the coin ended between ${money(k.low)} and ${money(k.high)}.`), box,
      h('div', { class: 'note' + (k.p <= 0.05 ? ' good' : '') }, `${pct(k.p, k.p < 0.1 ? 1 : 0)} of the coin runs did at least as well. ${k.p <= 0.05 ? 'A coin rarely does this well. That is a reason to test more days, not a proof.' : 'A coin does this well often enough, so the direction rule shows no edge on these days.'}`)],
    h('h3', {}, 'Does the best setting stay best?'), !w ? h('div', { class: 'note' }, 'This needs at least 40 sessions, and a setting with at least 8 trades in the first half.') : [
      h('p', {}, `Before ${E.when(w.cut)}, the best of the ${w.rows.length} settings was “${w.best.label}”: it ${made(w.best.first.avg, 2)} a trade. From that day on `, w.best.second.trades ? `it ${made(w.best.second.avg, 2)} a trade and came in as number ${w.rank} of ${w.of}.` : 'it did not trade.'),
      grid(['Setting', { t: 'Average before', r: 1 }, { t: 'Average after', r: 1 }, { t: 'Trades before', r: 1 }, { t: 'Trades after', r: 1 }], [...w.rows].sort((a, b) => b.first.avg - a.first.avg).map(r => [r === w.best ? h('b', {}, r.label) : r.label, avg(r.first), avg(r.second), r.first.trades, r.second.trades])),
      h('p', { class: 'muted' }, 'A real edge keeps most of its size on days it was not chosen on. Many settings share the same trades, so close rows are not separate proof.')]);
  if (!k) return; const bins = E.histogram([...k.totals, k.real], 41), at = bins.findIndex(b => k.real <= b.to);
  barChart(box, { values: bins.map(b => b.n), labels: bins.map(b => money((b.from + b.to) / 2)), label: `Totals of ${k.runs.toLocaleString('en-US')} coin runs. The rule ${made(k.real)}`, fmt: v => (Number.isInteger(v) ? v.toLocaleString('en-US') : ''), height: 300, mark: { i: at < 0 ? bins.length - 1 : at, name: 'The rule' } });
}

// ---------- through time ----------
async function years(host) {
  busy(host, 'Running every quarter'); await new Promise(r => setTimeout(r, 30)); const c = S.cfg, dates = [...S.days.keys()], step = stepFor(dates), l = parts(S.results, step), w = walk(S.days, gex, c, { least: 15 }), a = h('div'), b = h('div'), avg = s => (s.trades ? money(s.total / s.trades, 2) : '—'); if (S.sub.backtest !== 'years') return;
  const { whole, thin } = fair(l), good = whole.filter(x => x.s.total > 0).length, some = whole.length, name = { year: 'years', quarter: 'quarters', month: 'months' }[step];
  fill(host, h('h3', {}, 'Your settings through time'), h('p', {}, `They made money in ${good} of ${some} ${name}. An edge that is real shows up in most of them, not in one good stretch.${thin.length ? ` ${thin.map(x => E.when(x.part)).join(' and ')} ${thin.length > 1 ? 'have' : 'has'} too few trades to count.` : ''}`), a,
    grid([step[0].toUpperCase() + step.slice(1), ...['Total', 'Average', 'Trades', 'Trades won', 'Deepest fall', 'Sessions'].map(t => ({ t, r: 1 }))], l.map(({ part, s }) => [E.when(part), money(s.total), avg(s), s.trades, s.trades ? pct(s.winRate) : '—', money(s.maxDrawdown), s.days])),
    h('h3', {}, 'What if you had picked the best setting every quarter?'), !w ? h('div', { class: 'note' }, 'This needs at least six quarters of data. Pick three years or more under “Change the data”.') : [
      h('p', {}, `Before each quarter, the best of ${w.of} settings over the four quarters behind it is chosen, and then traded for three months. Nothing from the quarter itself is used to choose.`), b,
      h('div', { class: 'note' + (w.chosen.total > Math.max(0, w.own.total) ? ' good' : '') }, `Choosing by the past ${homePage.made(w.chosen.total)} in ${homePage.many(w.chosen.trades, 'trade')}. Keeping your settings ${homePage.made(w.own.total)} in ${w.own.trades.toLocaleString('en-US')}. ${w.chosen.total <= 0 ? 'What was best last year did not stay good, which is the usual end of a sweep.' : w.chosen.total > w.own.total ? 'The past helped here. See the coin test before you believe it.' : 'Changing the settings did not help.'}`),
      grid(['Quarter', { t: 'Result', r: 1 }, { t: 'Your settings', r: 1 }, 'Chosen setting', { t: 'Average before', r: 1 }, { t: 'Trades', r: 1 }], [...w.rows].reverse().map(r => [r.part, money(r.now.total), money(r.own.total), r.label ?? 'None had 15 trades', r.before == null ? '—' : money(r.before, 2), r.now.trades]))]);
  barChart(a, { values: l.map(x => x.s.total), labels: l.map(x => E.when(x.part)), label: `Profit and loss by ${step}`, fmt: v => money(v), height: 280, every: l.length <= 12 ? 1 : undefined });
  if (w) { let t = 0; lineChart(b, { values: w.rows.map(r => (t += r.now.total)), labels: w.rows.map(r => r.part), label: `Cumulative result of the chosen settings, ending at ${money(w.chosen.total)}`, fmt: v => money(v), height: 260 }); }
}

// ---------- 3:30 spread ----------
const CUSHIONS = [0, 0.001, 0.0025, 0.005], WIDTH = 0.0095, IDX = 25 / 7000, signed = (x, d = 3) => `${x >= 0 ? '+' : '−'}${pct(Math.abs(x), d)}`, below = c => (c ? `${pct(c, 2)} below` : 'At the price'), ask = { cushion: 0.25, width: 0.95, credit: 20 };
async function spread() {
  const host = $('#spreadOut'); if (!S.bars) { busy(host, 'Loading bars'); try { await loadBars(t => busy(host, t)); } catch (e) { return e === STALE ? undefined : fill(host, h('div', { class: 'note' }, e.message), instead()); } }
  const late = E.lateReturns(S.days), r = late.map(x => x.ret); if (r.length < 5) return fill(host, h('div', { class: 'note' }, 'These bars have no 3:30 PM New York price, so the spread cannot be tested.'));
  const x = E.lateStats(r), t = sub('spread', [
    ['dist', 'How far it moves', box => {
      const a = h('div', { class: 'plain' }), b = h('div', { class: 'plain' }), bins = E.histogram(r, Math.min(40, Math.max(8, Math.round(r.length / 3)))), c = E.byCushion(r, CUSHIONS);
      fill(box, h('div', { class: 'grid2' }, chart('From 3:30 to 4:00: sessions by size of the move', a), chart('How often the price held, by how far below it the strike was', b)), grid(['Strike you sell', { t: 'Days it held', r: 1 }, { t: 'Days in all', r: 1 }, { t: 'Share', r: 1 }], c.map(y => [below(y.c), y.wins, y.n, pct(y.rate)])));
      barChart(a, { values: bins.map(y => y.n), labels: bins.map(y => signed((y.from + y.to) / 2, 2)), label: 'Sessions by size of the move from 3:30 to the close', fmt: v => (Number.isInteger(v) ? String(v) : ''), height: 300 }); barChart(b, { values: c.map(y => y.rate * 100), labels: c.map(y => (y.c ? pct(y.c, 2) : '0%')), read: i => `${below(c[i].c)}  ${pct(c[i].rate)}`, label: 'Share of sessions that closed above the strike, by how far it stood below the price', fmt: v => `${Math.round(v * 10) / 10}%`, height: 300, every: 1 });
    }],
    ['week', 'By weekday', box => { const w = E.byWeekday(late, 0.0025), c = h('div', { class: 'plain' }); fill(box, h('p', { class: 'muted' }, 'Sessions that closed above a strike 0.25% below the 3:30 price. A few sessions per weekday are too few to choose a day by.'), c, grid(['Day', { t: 'Sessions', r: 1 }, { t: 'It held', r: 1 }], w.map(y => [y.day, y.n, pct(y.rate)]))); barChart(c, { values: w.map(y => y.rate * 100), labels: w.map(y => y.day.slice(0, 3)), label: 'How often the price held, by weekday', fmt: v => `${Math.round(v)}%`, height: 260, every: 1 }); }],
    ['news', 'News days', box => newsPage.late(box, late, S, { grid })],
    ['exp', 'Break-even', box => fill(box, h('p', { class: 'muted' }, `What you would have to be paid for the wins to cover the losses, from the prices alone. It is counted for a gap between the strikes of ${pct(WIDTH, 2)} of the price.`), h('div', { class: 'grid2' }, [0.0025, 0.005].map(c => { const y = E.spreadExpectancy(r, c, WIDTH), idx = E.spreadExpectancy(r, c, IDX).breakeven; return h('div', { class: 'panel stack' }, h('h3', {}, `${pct(c, 2)} below the price`), h('div', { class: 'stats' }, stat('Ends below the strike', pct(y.pBreach)), stat('Pay needed to break even', pct(y.breakeven), 'of the gap between the strikes')), h('p', { class: 'muted' }, `With 25 points between the strikes, on an S&P 500 at 7,000, it is ${pct(idx)}, or ${money(idx * 2500)} of the $2,500.`)); })), h('p', { class: 'muted' }, `A narrower gap needs a larger share, and 25 points on an S&P 500 at 7,000 are only ${pct(IDX, 2)} of the price. The numbers for them assume that the index moves as these prices did. If you are offered more than the pay needed, the trade was worth more than it cost on these days, before commissions. Under “Your price” you can set a gap of your own.`))],
    S.live && ['priced', 'At option prices', priced(late)],
    ['mine', 'Your price', box => {
      const res = h('div', { class: 'page' }), inp = (k, label, a) => h('label', { class: 'f' }, label, decimal({ value: ask[k], ...a, oninput: e => { ask[k] = e.target.value === '' ? NaN : +e.target.value; go(); } })), go = () => { const c = ask.cushion / 100, w = ask.width / 100, cr = ask.credit / 100, odd = unread(box); if (odd) return fill(res, h('div', { class: 'note' }, odd)); if (!(w > 0) || !(c >= 0) || !(cr >= 0)) return fill(res, h('div', { class: 'note' }, 'Fill in all three numbers.')); const y = E.spreadExpectancy(r, c, w), ev = y.ev(cr); fill(res, h('div', { class: 'stats' }, stat('Ends below the short strike', pct(y.pBreach)), stat('Full loss', pct(y.pMax)), stat('Pay needed to break even', pct(y.breakeven), 'of the gap'), stat('Average result', `${ev >= 0 ? '+' : '−'}${pct(Math.abs(ev))}`, 'of the gap, at your price', ev > 0 ? 'good' : 'bad'))); };
      fill(box, h('div', { class: 'grid2' }, inp('cushion', 'Strike you sell: % below the price', { min: 0 }), inp('width', 'Gap between the strikes, % of the price', { min: 0.05 }), inp('credit', 'What you are paid, % of the gap', { min: 0, max: 100 })), res, h('p', { class: 'muted' }, 'This knows only where the price ended. What you are really paid, the spread and commissions decide whether the trade is worth taking. ', h('a', { href: '#legs' }, 'See what a spread pays right now'))); go();
    }]]);
  const near = E.byCushion(r, [0.0025])[0];
  fill(host, basis(late.map(x => x.date), ', each with a price at 3:30'), h('div', { class: 'answer' }, h('h2', { class: 'big' }, `On ${near.wins.toLocaleString('en-US')} of ${near.n.toLocaleString('en-US')} days `, h('i', {}, 'the price held.')), h('p', { class: 'muted' }, 'It ended above a strike 0.25% below the price of 3:30. Whether that is enough depends on what you are paid for the other days.')), h('div', { class: 'stats' }, stat('Average move until 4:00', signed(x.mean)), stat('One day in twenty fell', signed(x.p5), 'or more'), stat('Worst day', signed(x.worst))), t.nodes); t.open();
}

/** The spread sold at a price that comes from Deribit's volatility index, session by session. */
const priced = late => async box => {
  const mkt = S.live, id = mkt + ':vol'; busy(box, 'Loading the volatility index'); let vols; try { vols = await recall(id); const had = vols.size; await volatility({ market: mkt, days: late.map(x => x.date), keep: vols, onProgress: p => S.sub.spread === 'priced' && busy(box, `Loading the volatility index, ${Math.round(p * 100)}%`) }); if (vols.size !== had) remember(id, vols); } catch (e) { return fill(box, silent(`Deribit did not answer: ${cause(e)}.`, () => priced(late)(box))); }
  if (S.sub.spread !== 'priced' || S.live !== mkt) return; const all = [0.0025, 0.005].map(c => [c, E.pricedSpread(late, vols, c, WIDTH)]), one = all[0][1]; if (!one || one.n < 10) return fill(box, h('div', { class: 'note' }, 'Fewer than 10 of these sessions have a volatility reading. The index starts in March 2021.'));
  const a = h('div'), sure = one.ci[0] > 0 || one.ci[1] < 0, share = x => signed(x, 2).replace('+', ''); let t = 0;
  fill(box, h('h3', {}, 'What the spread would have brought in'), h('p', {}, `Each day at 3:30 PM the spread is priced from a volatility index and settled at the 4:00 PM price. ${one.n.toLocaleString('en-US')} sessions have a reading (Deribit’s index for ${MARKETS[mkt].name}).`),
    grid(['Strike you sell', { t: 'Left over', r: 1 }, { t: '95% range', r: 1 }, { t: 'Average pay', r: 1 }, { t: 'Average loss', r: 1 }], all.map(([c, x]) => [below(c), share(x.net), `${share(x.ci[0])} to ${share(x.ci[1])}`, pct(x.credit, 2), pct(x.loss, 2)])), h('p', { class: 'muted small' }, `All amounts are shares of the gap between the strikes, here ${pct(WIDTH, 2)} of the price, before costs.`), chart(`Left over, added up, strike ${below(0.0025).toLowerCase()} the price`.replace('below the price', 'below'), a),
    h('div', { class: 'note' + (sure && one.net > 0 ? ' good' : '') }, `${sure ? (one.net > 0 ? 'At this price the seller kept something on average.' : 'At this price the seller lost on average.') : 'The range includes zero, so at this price neither side had a clear edge.'} The index looks thirty days ahead, and a real half-hour option has its own price. Read this as a yardstick for the price you are offered.`), rulesPage.calm(byCalm(late.map(x => ({ date: x.date, ret: x.ret })), vols, 0.0025, l => E.pricedSpread(l, vols, 0.0025, WIDTH)), below(0.0025).toLowerCase()));
  lineChart(a, { values: one.rows.map(r => (t += r.net) * 100), labels: one.rows.map(r => E.when(r.date)), label: 'Sum of what was left over each day, in percent of the gap', fmt: v => `${Math.round(v)}%`, height: 280 });
};

// ---------- forward test ----------
askBox.setup({ S, config, num, live: () => live(), run, test: c => E.runBacktest(S.days, gex(c), c), show: (view, day) => { if (view === 'file') return ownFile(); if (['rules', 'live', 'legs', 'moves', 'gamma'].includes(view)) { location.hash = view; return; } if (day) openDay(day); else askFor(view); render(); } });
homePage.setup({ config, openDay, drawnFrom, basis, ask: askFor });
forward.setup({ state: S, stat, grid, busy, rules, change, instead, ask: askFor });
movesPage.setup({ stat, grid, busy, basis, change, silent });
replay.setup({ basis, change });
livePage.setup({ stat, grid, busy, rules, config, change, candleKey, ask: askFor, title, market: () => $('#source').value }); livePage.wire();
rulesPage.setup({ grid, busy, rules, basis, ask: askFor, run: cfg => E.runBacktest(S.days, gex(cfg), cfg), preset: () => { askFor('trial'); $('#preset').click(); } });

// ---------- gamma map ----------
let book = null;
/** How many options somebody holds. The exchange also lists those without a single open contract. */
const heldBy = rows => rows.filter(r => r.oi > 0).length.toLocaleString('en-US');
const readAt = () => `${new Date(book.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' ', '\u00a0')} your time`;
const dollars = n => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
const gammaStats = (cur, x) => h('div', { class: 'stats' }, stat('Net gamma', compact(x.net), x.net > 0 ? 'hedging calms the price' : 'hedging speeds the price up'), stat('Changes sign at', x.flip == null ? '—' : dollars(x.flip), x.flip == null ? 'not within 25%' : `${signed(x.flip / x.price - 1, 1)} from here`), x.callWall === x.putWall ? stat('Both walls', dollars(x.callWall), `${signed(x.callWall / x.price - 1, 1)}, most calls and most puts at one price`) : [stat('Call wall', dollars(x.callWall), signed(x.callWall / x.price - 1, 1)), stat('Put wall', dollars(x.putWall), signed(x.putWall / x.price - 1, 1))], stat('Price', dollars(x.price), MARKETS[cur].name));
const onceADay = () => h('p', { class: 'muted small' }, 'This site reads the open options on Deribit once a day and keeps the result. With positive net gamma, hedging tends to sell rallies and buy dips. With negative, it tends to chase the move.');
/** The last daily reading that this site has collected, for when the exchange itself does not answer. Null when there is none. */
async function lastReading(cur) {
  const x = unpack(await loadData('gamma/index.json'), cur).at(-1); if (!x) return null; const day = new Date(x.date + 'T00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return h('div', { class: 'stack' }, h('h3', {}, `Options on ${MARKETS[cur].name}, last read on ${day}`), gammaStats(cur, x));
}
async function loadGamma() {
  const cur = $('#gCur').value; busy($('#gammaOut'), 'Loading open options from Deribit');
  const late = () => cur !== $('#gCur').value;   // the other currency was picked while this one was on its way
  try { const got = await chain(cur); if (late()) return; book = { cur, ...got }; } catch (e) { if (late()) return; book = undefined; const old = h('div', { class: 'stack' }); fill($('#gammaOut'), silent(`Deribit did not send its open options: ${cause(e)}.`, loadGamma), old); return lastReading(cur).then(x => x && fill(old, x, onceADay()), () => {}); }
  const keep = $('#gExp').value, ex = [...new Set(book.rows.map(r => r.expiry))].sort((a, b) => a - b), name = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  fill($('#gExp'), h('option', { value: 'all' }, 'on any day'), ex.map((t, i) => h('option', { value: t }, name(t) + (i ? '' : ' (next)')))); if ([...$('#gExp').options].some(o => o.value === keep)) $('#gExp').value = keep; drawGamma();
}
function drawGamma() {
  if (!book) return; const v = $('#gExp').value, rows = v === 'all' ? book.rows : book.rows.filter(r => r.expiry === +v), g = gammaByStrike(rows, book.spot, book.at), near = g.list.filter(x => Math.abs(x.K / book.spot - 1) <= 0.2), usd = dollars, short = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  if (!g.list.length) return fill($('#gammaOut'), h('div', { class: 'note' }, 'Nobody holds options for this expiry.'));
  const prof = gammaProfile(rows, book.spot, book.at), t = sub('gamma', [
    ['strike', 'By strike', box => { const c = h('div', { class: 'signed' }); fill(box, chart('Net gamma by strike, within 20% of the price', c)); near.length ? barChart(c, { values: near.map(x => x.net), labels: near.map(x => usd(x.K)), label: 'Net gamma in dollars for a 1% move, by strike', fmt: compact, height: 320 }) : fill(c, h('p', { class: 'muted' }, 'No strikes this close to the price.')); }],
    ['expiry', 'By end date', box => { const l = [...new Set(book.rows.map(r => r.expiry))].sort((a, b) => a - b).map(e => ({ e, g: gammaByStrike(book.rows.filter(r => r.expiry === e), book.spot, book.at) })).filter(x => x.g.list.length), c = h('div', { class: 'signed' }); fill(box, chart('Net gamma by the day the options end', c), grid(['Options that end', { t: 'Net gamma', r: 1 }, { t: 'Call wall', r: 1 }, { t: 'Put wall', r: 1 }], l.map(x => [short(x.e), compact(x.g.net), usd(x.g.callWall), usd(x.g.putWall)]))); barChart(c, { values: l.map(x => x.g.net), labels: l.map(x => short(x.e)), label: 'Net gamma in dollars for a 1% move, by expiry', fmt: compact, height: 280 }); }],
    ['move', 'If the price moves', box => { const c = h('div'); fill(box, h('p', {}, prof.flip == null ? `Within 25% of the price, net gamma stays ${g.net > 0 ? 'positive' : 'negative'}.` : `Net gamma changes sign at about ${usd(prof.flip)}, ${pct(Math.abs(prof.flip / book.spot - 1), 1)} ${prof.flip > book.spot ? 'above' : 'below'} the price. ${g.net > 0 ? 'Past that, hedging would start to chase the move.' : 'Past that, hedging would start to calm the price.'}`), chart('Net gamma at other prices', c), h('p', { class: 'muted small' }, 'The same open options, counted again as if the price stood elsewhere right now.')); lineChart(c, { values: prof.points.map(x => x.net), labels: prof.points.map(x => usd(x.p)), label: 'Net gamma in dollars for a 1% move, at other prices', fmt: compact, height: 320 }); }],
    ['time', 'Over time', async box => {
      busy(box, 'Loading the daily readings'); let l; try { l = unpack(await loadData('gamma/index.json'), book.cur); } catch { return fill(box, h('div', { class: 'note' }, 'The daily readings did not load. Reload the page to try again.')); } if (S.sub.gamma !== 'time') return;
      if (!l.length) return fill(box, h('div', { class: 'note' }, 'No reading yet. One is taken every day.')); const day = d => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), a = h('div'), b = h('div');
      fill(box, h('p', { class: 'muted' }, `Deribit answers only for the present moment, so this site takes one reading a day and keeps it. ${l.length === 1 ? `The first is from ${day(l[0].date)}. The lines start with the second.` : `${l.length} days since ${day(l[0].date)}, all expiries together.`}`), l.length > 1 && h('div', { class: 'grid2' }, chart('Net gamma, 1% move', a), chart('The price on those days', b)),
        grid(['Date', { t: 'Price', r: 1 }, { t: 'Net gamma', r: 1 }, { t: 'Changes sign at', r: 1 }, { t: 'Call wall', r: 1 }, { t: 'Put wall', r: 1 }], [...l].reverse().slice(0, 60).map(x => [E.when(x.date), usd(x.price), compact(x.net), x.flip ? usd(x.flip) : '—', usd(x.callWall), usd(x.putWall)])));
      if (l.length > 1) { const labels = l.map(x => E.when(x.date)); lineChart(a, { values: l.map(x => x.net), labels, label: 'Net gamma in dollars for a 1% move, by day', fmt: compact, height: 280 }); lineChart(b, { values: l.map(x => x.price), labels, label: 'Price at each reading', fmt: usd, height: 280, zero: false }); }
    }],
    ['mine', 'Your file', box => {
      if (!S.gexText) return fill(box, h('div', { class: 'note' }, 'You have not loaded a gamma file. It is a table with the columns date, net_gex, call_wall and put_wall, and its days then show here and feed the filters. ', h('a', { href: '#backtest', onclick: () => askFor('setup') }, 'Load one with the rule')));
      const m = new E.Gex(); m.load(S.gexText); const l = m.dates.map(d => m.rows.get(d)), a = h('div'), w = l.filter(x => x.cw > 0 && x.pw > 0).slice(-60), b = h('div'), avg = l.reduce((q, x) => q + x.net, 0) / l.length;
      fill(box, h('div', { class: 'stats' }, stat('Trading days', l.length), stat('Average net gamma', compact(avg)), stat('From', E.when(l[0].date)), stat('To', E.when(l.at(-1).date))), chart('Net gamma, day by day', a), w.length > 1 && chart('Distance between the walls, last 60 days', b), grid(['Date', { t: 'Net gamma', r: 1 }, { t: 'Call wall', r: 1 }, { t: 'Put wall', r: 1 }], [...l].reverse().slice(0, 60).map(x => [E.when(x.date), compact(x.net), x.cw > 0 ? x.cw : '—', x.pw > 0 ? x.pw : '—'])));
      lineChart(a, { values: l.map(x => x.net), labels: l.map(x => E.when(x.date)), label: 'Daily net gamma exposure', fmt: compact, height: 300 }); if (w.length > 1) lineChart(b, { values: w.map(x => x.cw - x.pw), labels: w.map(x => E.when(x.date)), label: 'Call wall minus put wall, in points', fmt: q => String(Math.round(q)) });
    }]]);
  fill($('#gammaOut'), h('p', { class: 'muted small' }, `Based on ${heldBy(rows)} open options on Deribit, read at ${readAt()}. Net gamma is in dollars for a move of 1%.`), h('div', { class: 'answer' }, h('h2', { class: 'big' }, 'Hedging now ', h('i', {}, g.net > 0 ? 'calms the price.' : 'makes moves larger.')), h('p', { class: 'muted' }, g.net > 0 ? 'Net gamma is above zero, so dealers tend to sell when the price rises and buy when it falls.' : 'Net gamma is below zero, so dealers tend to buy when the price rises and sell when it falls.'), h('p', { class: 'muted small' }, 'Nobody publishes who holds what, so this uses the common assumption that dealers are long calls and short puts.')), gammaStats(book.cur, { price: book.spot, net: g.net, flip: prof.flip, callWall: g.callWall, putWall: g.putWall }), t.nodes); t.open();
}
$('#gammaForm').onsubmit = e => { e.preventDefault(); loadGamma(); }; $('#gCur').onchange = loadGamma; $('#gExp').onchange = drawGamma;

// ---------- form ----------
const live = () => !!MARKETS[$('#source').value];
const srcUi = () => { const v = $('#source').value; $('#csvBox').hidden = $('#zoneBox').hidden = v !== 'csv'; $('#simBox').hidden = v !== 'sim'; $('#spanBox').hidden = !live(); };
/** Bitcoin and Ether have moved too far for points: the size is money and the cap a share of the price. An index keeps the units of the live engine. */
const units = () => { $('#mult').value = live() ? 10000 : 5; $('#sizeUnit').value = live() ? 'cash' : 'point'; $('#orbUnit').value = live() ? 'pct' : 'pts'; };
$('#source').onchange = () => { const was = $('#sizeUnit').value; srcUi(); if ((was === 'cash') !== live()) { units(); $('#maxOrb').value = ''; } livePage.restart(); if ($('#source').value !== 'csv' || $('#csv').files[0]) run(); };
$('#span').onchange = run; $('#data').onclose = e => { if (document.activeElement === document.body || e.target.contains(document.activeElement)) $$('[data-panel]:not([hidden]) button.link').find(b => b.textContent === 'Change the data')?.focus(); if ($('#source').value === 'csv' && !$('#csv').files[0] && S.key) pickSource(S.live || S.key.split(':')[0]); }; $('#forget').onclick = async () => { if (await forget()) { $('#forget').hidden = true; toast('The saved prices are deleted.'); } };
$('#csv').onchange = run; $('#zone').onchange = () => { if ($('#csv').files[0]) run(); }; $('#seed').onchange = run;
$('#gex').onchange = async e => {
  const f = e.target.files[0]; if (!f) { S.gexText = null; return; }
  try { const F = await import('./files.js'), t = F.plainGex(await F.textOf(f)), n = new E.Gex().load(t); S.gexText = t; if (num('#chop') == null) $('#chop').value = 1; toast(`${homePage.many(n, 'day')} of gamma exposure loaded.`); } catch (x) { S.gexText = null; e.target.value = ''; toast(x.message); }
};
$('#preset').onclick = () => { $('#direction').value = 'SHORT'; $('#stop').value = 0.5; $('#target').value = 1; units(); $('#maxOrb').value = live() ? 0.5 : 30; $('#chop').value = S.gexText ? 1 : ''; $('#dirgex').checked = $('#skipnews').checked = false; for (const id of PRIOR) $(`#${id}`).value = ''; S.at ||= 'answer'; if (!S.gexText) S.tell = 'The gamma limit stays off until you load a gamma file. The estimate calls gamma low only after a wide opening range, and the cap allows only narrow ones.'; run(); };
$('#share').onclick = async e => {
  hold(); address(); const url = `${location.origin}${location.pathname}${location.search}#backtest`, own = $('#source').value === 'csv' || S.gexText, b = e.currentTarget;
  try { await navigator.clipboard.writeText(url); toast(`Copied. The link opens this page with the same settings${own ? ', but without your file' : ''}.`, own ? 5000 : 3200); } catch { b.hidden = true; const f = h('input', { value: url, readonly: true, 'aria-label': 'Link to this rule' }); b.after(f); f.select(); }
};
$('#form').onsubmit = e => { e.preventDefault(); askFor('answer'); run(); };
srcUi(); linked();

// ---------- pages ----------
/** Every page has an address of its own. A page inside a group also shows the other pages of that group. An address nobody knows opens the first page. */
const left = {}; let went = false, moved = 0;   // how far down each page was read, and which link led away from it
for (const t of ['wheel', 'pointerdown', 'keydown']) addEventListener(t, () => { moved = Date.now(); }, { capture: true, passive: true });
/** With Back a page is where it was: it goes there once it is drawn, unless somebody has moved since. */
const back = (drawn, y, link) => { const here = page, t = Date.now(); Promise.resolve(drawn).then(() => { if (page !== here || moved > t) return; scrollTo(0, y); if (link) link.isConnected ? link.focus({ preventScroll: true }) : land($(`[data-panel=${page}] h1`)); }); };
addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (a) { went = true; left[page] = [scrollY, a]; } }, true);
function open(e) {
  let id = location.hash.slice(1); if (id === 'sweep') { askFor('sweep'); id = 'backtest'; history.replaceState(null, '', '#backtest'); } const all = $$('[data-panel]'), was = page; page = all.some(p => p.dataset.panel === id) ? id : 'home';
  if (page !== 'backtest') S.at = null; for (const p of all) p.hidden = p.dataset.panel !== page; document.title = title(); let lead = page;
  for (const g of $$('.parts')) { const mine = [...g.children].some(a => a.dataset.tab === page); g.hidden = !mine; if (mine) lead = g.children[0].dataset.tab; }
  for (const a of $$('[data-tab]')) a.dataset.tab === page ? a.setAttribute('aria-current', 'page') : a.dataset.tab === lead && a.closest('.site-bar') ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  for (const at of $$('.site-nav [aria-current]')) { const nav = at.parentNode; if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = at.offsetLeft - nav.offsetLeft - 24; }
  const [y, link] = (e && !went && left[page]) || [0]; went = false; if (e) $('#data').close();
  if (page !== was && !link) { scrollTo(0, 0); if (e) land($(`[data-panel=${page}] h1`)); } if (page !== 'replay') replay.pause(); if (page !== 'live') livePage.leave(); const drawn = S.results || S.lost || !OUT[page] ? paint() : busy($(OUT[page]), 'Loading prices'); arrive(); refresh();
  if (link) back(drawn, y, link); return drawn;
}
// A row or a table that goes on to the side fades at that edge (lab.css), until its end is reached.
addEventListener('scroll', e => e.target.classList && atEnd(e.target), true);
$('.skip').onclick = e => { e.preventDefault(); scrollTo(0, 0); land($(`[data-panel=${page}] h1`)); };
document.addEventListener('visibilitychange', refresh); setInterval(() => (page === 'home' || OF_TODAY.includes(page)) && refresh(), 3e4);
addEventListener('hashchange', open); $('[data-panel=home]').addEventListener('animationend', e => e.target.classList.remove('rise')); 
// After Back from another page of the site the browser looks for the old place before the prices are here, so this page keeps it itself.
const place = performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && history.state?.y, drawn = Promise.all([open(), run()]); if (place) back(drawn, place); addEventListener('pagehide', () => history.replaceState({ y: scrollY, good }, ''));
addEventListener('pageshow', e => { if (e.persisted) return; good = { ...history.state?.good }; hold(); if (asks() !== S.asks || amiss().length) { srcUi(); run(); } }); // Chrome puts what was typed before into the form only now, and what counted in the place of an odd text the page has kept itself
