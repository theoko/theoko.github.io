// The put finder: puts under what insiders paid, with odds from how much each share moved over the last year.
import { decimal, h, fill, unread } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js'; import { moves as loadMoves } from './gauge-page.js'; import { marketDay } from '../assets/lib/day.js';
import { finder, put, LEVELS } from './puts.js';
import { ask, leapsFile } from './results-live.js'; import { record, warn } from './results.js';

const usd = (v, d = 2) => v.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }), pc = (x, d = 0) => `${(100 * x).toFixed(d)}%`, short = v => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v / 1e3)}K`);
const day = s => new Date(s + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const FILTERS = [
  ['days', 'Ends in', [[7, '1 week'], [14, '2 weeks'], [30, '30 days'], [45, '45 days'], [90, '90 days']]],
  ['risk', 'Risk to end under it', Object.entries(LEVELS).map(([k, l]) => [k, l[0]])],
  ['min', 'Insiders bought at least', [[25000, '$25K'], [100000, '$100K'], [1000000, '$1M']]],
  ['filed', 'Filed in the last', [[5, '5 trading days'], [10, '10 trading days'], [20, '20 trading days']]],
  ['sort', 'Order', [['who', 'Most insiders'], ['week', 'Highest return'], ['calm', 'Calmest shares']]],
];
const ORDER = { who: (a, b) => b.g.who.length - a.g.who.length || b.g.v - a.g.v, week: (a, b) => b.week - a.week, calm: (a, b) => a.m[0] - b.m[0] };
const set = { days: 30, risk: 'mid', min: 100000, filed: 10, sort: 'who' }, bids = new Map(); // what was typed for a put stays when the cards are drawn again
let turn = 0;

/** What the bid of a broker says next to the movement of the last year. */
function verdict(x, m) {
  if (x.implied == null) return 'No movement explains that bid. Check the strike and the date.';
  const vol = m[0] / 100, says = `The bid expects ${pc(x.implied)} movement`;
  if (x.implied > vol * 1.05) return `${says}, more than last year’s ${m[0]}%. You are paid more than last year justifies, often because news is coming.`;
  if (x.implied < vol * 0.95) return `${says}, less than last year’s ${m[0]}%. You are paid less than last year justifies.`;
  return `${says}, about what last year showed.`;
}
function card({ g, m, K }, { title }) {
  const S = g.p, at = `${g.t}|${K}|${set.days}`, bid = decimal({ placeholder: 'none', value: bids.get(at) ?? '', 'aria-label': `Bid at your broker for the $${K} put on ${g.t}` }), box = h('div', { class: 'stack' });
  const draw = () => {
    const b = +bid.value > 0 ? +bid.value : null, x = put({ S, K, vol: m[0] / 100, days: set.days, bid: b });
    const figures = [[`Strike, ${pc(x.under)} lower`, usd(K, K % 1 ? 2 : 0)], [b ? 'You get' : 'Worth about', usd(x.get)], ['Return a week', pc(x.week, 2)], ['Ends under it', pc(x.odds)]];
    fill(box, h('div', { class: 'putfig' }, figures.map(([k, v]) => h('div', {}, h('small', {}, k), h('b', {}, v)))),
      h('p', { class: 'muted small' }, `For one contract you set aside ${usd(x.cash, 0)} and lose money under ${usd(x.even)}. Its price swings by about ${m[0]}% in a year, up and down.`), (b || bid.unread) && h('p', { class: 'small' }, unread(bid) || verdict(x, m)));
  };
  bid.addEventListener('input', () => { bids.set(at, bid.value); draw(); }); draw();
  const due = h('p', { class: 'due small muted' }, 'Asking the SEC when its next results are due'), S0 = 1 - K / S;
  (Number.isInteger(g.k) ? results(g.k) : Promise.resolve([])).then(([a, file]) => { const w = a ? warn({ next: a.next, past: record(file, g.t, a.days), today: marketDay(), days: set.days, under: S0 }) : { inside: null, text: 'The SEC did not say when its next results are due.' }; due.textContent = w.text; due.classList.toggle('muted', !w.inside); due.classList.toggle('soon', Boolean(w.inside)); });
  return h('article', { class: 'card' }, h('div', { class: 'card-header' }, h('div', {}, h('a', { class: 'symbol', href: '#company=' + encodeURIComponent(g.t || g.c) }, g.t), h('p', {}, title(g.c))), h('div', { class: 'price-info' }, h('b', {}, usd(S)), h('small', {}, 'what they paid'))),
    h('div', { class: 'card-body' }, h('div', {}, `${g.who.length} ${g.who.length === 1 ? 'insider' : 'insiders'} bought ${short(g.v)}.`), box, due, h('div', { class: 'grow' }), h('label', { class: 'f bid' }, 'Bid at your broker', bid),
      h('div', { class: 'card-foot' }, h('span', { class: 'muted small' }, `Filed ${g.last}`), h('a', { href: `#options=${S.toFixed(2)},${K},${m[0]},${set.days}` }, 'Open in Options'))));
}
/** The answers for the cards that are shown, four companies at a time. */
let line = [], timer = 0; const results = k => new Promise(ok => { line.push([k, ok]); clearTimeout(timer); timer = setTimeout(() => { const l = line; line = []; const file = leapsFile(); ask(l.map(x => x[0]), async (k, a) => { const f = await file; for (const [n, ok] of l) if (n === k) ok([a, f]); }); }, 30); });
const about = moves => h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, 'Where the numbers come from'),
  h('p', {}, `These are not market quotes, because quotes for stock options cannot be shown here for free. Each put is priced with the Black-Scholes formula from two things: how much the share moved between ${day(moves.days[0])} and ${day(moves.days.at(-1))}, in closing prices ${moves.source ? `from ${moves.source}` : 'that the SEC publishes'}, and what the insiders paid, taken as today’s price.`),
  h('p', {}, 'So use it as a yardstick. Look up the same put at your broker and type its bid. The card then says whether the market pays more or less than last year’s movement justifies.'),
  h('p', {}, h('a', { href: '#backtest=puts' }, 'Did these odds hold?'), ' Five years of insider purchases with a put sold on each one.'),
  h('p', {}, 'You choose the risk and the page finds the strike. The chance of being at a loss at some point before the end is larger than the chance of ending there. Results can move a share far more than a normal month, so each card says whether they are expected before the put ends and how far the share went on the last ones. '), h('p', {}, 'That day is an estimate from the day a year ago. The move goes from the last price before the results to the first one after them. ' + (moves.source ? '' : 'The SEC prints a price for about every second day, so it often covers two or three days. ') + 'Not investment advice.'));

/** tools: { title, more, edition, groups(n), fail }, where groups gives the purchases of the last n filing days by company, and edition changes when newer data was collected. */
export async function puts(host, tools) {
  if (host.firstChild) { if (+host.dataset.of !== tools.edition) { host.dataset.of = tools.edition; host.again(); } return; }
  const out = h('div', { class: 'stack' }); host.dataset.of = tools.edition; host.again = () => run(true);
  const pick = ([k, name, l]) => h('label', { class: 'f' }, name, h('select', { onchange: e => { const v = e.target.value; set[k] = typeof set[k] === 'number' ? +v : v; run(); } }, l.map(([v, t]) => h('option', { value: v, selected: String(set[k]) === String(v) }, t))));
  fill(host, h('div', { class: 'panel filters' }, FILTERS.map(pick)), out);
  let ready = false; async function run(again) {
    const mine = ++turn, still = again && ready; let groups, moves; ready = false;   // ready: what stands there fits the filters
    try { [groups, moves] = await Promise.all([tools.groups(set.filed), loadMoves()]); } catch { if (mine !== turn) return; ready = still; tools.fail(out, 'The filings or the price history did not load. Check your connection and try again.', still); return; }
    if (mine !== turn) return; ready = true;
    const bought = groups.filter(g => g.t && g.v >= set.min), l = finder(bought, moves, { days: set.days, risk: set.risk }).sort(ORDER[set.sort]);
    fill(out, h('p', { class: 'muted' }, `${l.length} of the ${bought.length} companies whose insiders bought. ${bought.length > l.length ? 'The rest cost under $3, have too few prices in the last year, changed too much, or have a put worth less than 5 cents.' : ''}`),
      l.length ? tools.more(l, 12, x => card(x, tools), still && out) : h('div', { class: 'panel empty' }, 'Nothing fits. Try a later date, a higher risk or a smaller purchase.'), about(moves));
  }
  run();
}
