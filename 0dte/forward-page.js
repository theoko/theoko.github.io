// The page Forward Test: freeze the rules, then watch the sessions that come after. The tests stay in this browser.
import { h, fill, toast, download, pct } from '../assets/lib/dom.js';
import { linesChart } from '../assets/lib/chart.js';
import { toCsv } from '../assets/lib/csv.js';
import { groupDays, when } from './engine.js';
import { made, many } from './home-page.js';
import { money, price } from './live.js';
import { candles, MARKETS } from './data.js';
import { recall, remember } from './keep.js';
import { LEAST, anyLuck, clean, firstFrom, firstSession, freeze, judge, odds, promise, replay, weeks } from './forward.js';

const KEY = '0dte:forward', read = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return []; } }, write = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch { toast('This browser does not keep data here, so the test is lost when you close the page.'); return false; } };
const day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), of100 = x => `${Math.round(x * 100)} of 100`;
const COLUMNS = ['date', 'result', 'direction', 'entry', 'exit', 'reason', 'dollars'];
let tools, least = LEAST[1], back = 0, turn = 0;
export const setup = t => { tools = t; };

const SAY = {
  waiting: () => 'Waiting for the first trade', early: (t, j) => `${many(t.least - j.n, 'trade')} to go before a verdict`,
  low: () => 'Below what the backtest promised', high: () => 'Above what the backtest promised', failed: () => '✕ Failed', unclear: () => 'Not enough to tell from luck', held: () => '✓ Held',
};
const MORE = {
  waiting: t => `The first session that counts is ${day(firstFrom(t.from))}. Come back after it, the page catches up on its own.`,
  early: () => 'The total is inside the range that the backtest would give. Nothing can be said yet.',
  low: () => 'Only 5 of 100 runs drawn from the trades of the backtest do this badly at this point. Whoever looks every day sees such a day more often than that, so the verdict still waits for the last trade.',
  high: () => 'Only 5 of 100 runs drawn from the trades of the backtest do this well at this point. Luck does it too, so the verdict still waits for the last trade.',
  failed: t => `After ${t.least} trades the rule made nothing. By the terms set at the start, the idea is rejected.`,
  unclear: (t, j) => `The rule made money, but less than ${money(j.odds.bar)}. Rules without any edge get this far too often to call it a result.`,
  held: (t, j) => `The rule made more than ${money(j.odds.bar)}, which rules without any edge do at most once in ten times. It is a good sign and not a proof.`,
};
/** One test: the numbers next to the promise, and the running total between the lines of the backtest. */
function card(t, j, extra) {
  const c = h('div'), was = t.was, box = h('article', { class: 'panel stack' }, h('div', { class: 'row between' }, h('div', {}, h('h3', {}, `Frozen before ${day(t.from)}`), h('p', { class: 'muted small' }, `${MARKETS[t.market]?.name || 'Loaded'} prices, `, tools.rules({ ...t.cfg, chopThreshold: t.cfg.chopThreshold ?? Infinity }))), h('span', { class: 'tag' }, SAY[j.state](t, j))),
    h('div', { class: 'bar-p', role: 'img', 'aria-label': `${j.n} of ${t.least} trades` }, h('i', { style: `width:${Math.min(100, j.n / t.least * 100)}%` })),
    h('div', { class: 'stats' }, tools.stat('Trades', `${j.n} of ${t.least}`, many(j.sessions, 'session')), tools.stat('Profit in total', j.n ? money(j.total) : '—', j.n && j.odds ? `${money(j.odds.low[j.n - 1])} to ${money(j.odds.high[j.n - 1])} expected` : ''), tools.stat('Average trade', j.n ? money(j.avg, 2) : '—', `${money(was.avg, 2)} in the backtest`), tools.stat('Trades won', j.n ? pct(j.winRate, 0) : '—', `${pct(was.winRate, 0)} in the backtest`)),
    h('p', {}, MORE[j.state](t, j)), j.n > 1 && j.odds && [c, h('p', { class: 'key small muted' }, [['var(--accent)', 'this test'], ['var(--ref)', 'middle of the backtest'], ['#737780', '90 of 100 runs stay between these']].map(([color, t]) => h('span', {}, h('i', { style: `background:${color}` }), t)))], extra);
  if (j.n > 1 && j.odds) { const o = j.odds, n = j.n, S = (name, short, color, values) => ({ name, short, color, values: values.slice(0, n) }); linesChart(c, { series: [S('95 of 100 runs stay below', '95% below', '#737780', o.high), S('Middle of the backtest', 'Backtest', 'var(--ref)', o.mid), S('5 of 100 runs stay below', '5% below', '#737780', o.low), S('This test', 'This test', 'var(--accent)', j.line)], labels: j.line.map((_, i) => `Trade ${i + 1}`), label: `Running total of the test, ${money(j.total)} after ${n} trades, between the lines of the backtest`, fmt: v => money(v), height: 260 }); }
  return box;
}
const log = j => { const l = j.results.filter(r => r.result === 'TRADED'); return l.length > 0 && h('details', {}, h('summary', {}, l.length === 1 ? 'Show the trade' : `Show the ${many(l.length, 'trade')}`), tools.grid(['Date', 'Side', { t: 'Entry', r: 1 }, { t: 'Exit', r: 1 }, 'Why it closed', { t: 'Profit', r: 1 }], [...l].reverse().slice(0, 200).map(r => [when(r.date), r.direction === 'LONG' ? 'Long' : 'Short', price(r.entry), price(r.exit), r.reason, h('span', { class: r.dollars >= 0 ? 'good' : 'bad' }, money(r.dollars, 2))]))); };

async function follow(t, host) {
  try {
    const keep = await recall(t.market), had = keep.size, days = Math.ceil((Date.now() - Date.parse(t.from + 'T00:00Z')) / 864e5) + 45, r = await candles({ market: t.market, days: Math.max(45, days), keep, onProgress: p => tools.busy(host, `Loading ${MARKETS[t.market].name} prices, ${Math.round(p * 100)}%`) }); if (keep.size !== had) remember(t.market, keep);
    const j = judge(t, groupDays(r.bars), Date.now()), drop = h('button', { class: 'btn sm', type: 'button', onclick: () => { if (!drop.dataset.sure) { drop.dataset.sure = 1; drop.textContent = 'Press again to remove'; return; } write(read().filter(x => x.id !== t.id)); draw(); place.querySelector('.btn')?.focus(); } }, 'Remove');
    host.replaceWith(card(t, j, [log(j), h('div', { class: 'row' }, j.results.length > 0 && h('button', { class: 'btn sm', type: 'button', onclick: () => download(`forward-${t.market}-${t.from}.csv`, toCsv([COLUMNS, ...j.results.map(r => COLUMNS.map(k => r[k]))]), 'text/csv') }, 'Download the sessions'), drop, h('span', { class: 'muted small' }, `${r.source}, up to the last finished session.${j.after ? ` ${many(j.after, 'later trade')} did not change the verdict.` : ''}`))]));
  } catch (e) { fill(host, h('div', { class: 'note' }, `${MARKETS[t.market].name}, frozen before ${day(t.from)}: ${e.message}. Nothing is lost, reload the page to try again.`)); }
}

/** The offer to freeze the rules and the market that are set now, with what a verdict can tell after 40, 100 or 200 trades. */
function offer(S, list) {
  const market = MARKETS[S.live] ? S.live : null, was = S.results && promise(S.results); if (!was) return h('div', { class: 'note' }, 'The backtest has no result yet. Open this page again when the prices are there.');
  const why = !market ? ['A test needs prices that keep coming, and a file or a simulation has none. ', tools.change()] : S.gexText ? 'A gamma file has no days after today. Reload the page without it to start a test.' : was.trades < 20 ? `The backtest has only ${many(was.trades, 'trade')} with these rules. Go further back or loosen the rules, so that there is something to compare with.` : list.length >= 12 ? 'Twelve tests are the most that fit. Remove one to start another.' : '';
  const rows = was.trades >= 5 ? LEAST.map(n => ({ n, o: odds(was.pnl, n), w: weeks(was, n) })) : [], start = () => { const l = read(), t = freeze({ id: Date.now().toString(36), market, cfg: S.cfg, results: S.results, least, now: Date.now() }); if (l.some(x => x.market === t.market && x.from === t.from && x.least === t.least && JSON.stringify(x.cfg) === JSON.stringify(t.cfg))) return toast('The same test is running already.'); write([t, ...l]); toast(`Frozen. The first session that counts is ${day(t.from)}.`); draw(); };
  return h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, 'Freeze the rule you have now'), h('p', { class: 'muted' }, `The rule now: ${tools.rules(S.cfg)} In the backtest from ${day(was.since)} to ${day(was.until)}${market ? `, on ${MARKETS[market].name} prices,` : ''} it ${made(was.avg, 2)} per trade over ${many(was.trades, 'trade')}. `, h('a', { href: '#backtest', onclick: () => tools.ask('setup') }, 'Change the rule')),
    was.trades >= 20 && was.avg <= 0 && h('div', { class: 'note' }, 'This rule already lost money in the backtest. A test will most likely say the same.'),
    rows.length > 0 && [h('p', { class: 'muted small' }, 'When should the verdict come? Fixing it now keeps you from stopping on a good day.'), tools.grid(['Verdict after', { t: 'Rules as good as the backtest pass', r: 1 }, { t: 'Rules without an edge pass', r: 1 }], rows.map(x => [h('label', { class: 'check' }, h('input', { type: 'radio', name: 'least', value: x.n, checked: least === x.n, onchange: () => { least = x.n; } }), `${x.n} trades${x.w ? `, about ${x.w > 60 ? `${(x.w / 52).toFixed(1)} years` : `${x.w} weeks`}` : ''}`), of100(x.o.kept), of100(x.o.luck)]))],
    why ? h('div', { class: 'note' }, why) : h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: start }, 'Freeze and start'), h('span', { class: 'muted small' }, `The first session that counts is ${day(firstSession(Date.now()))}.`)));
}
/** How it would have gone: the same thing with days that are already known. */
function past(S) {
  const dates = S.days ? [...S.days.keys()] : []; if (dates.length < 130) return h('div', { class: 'note' }, 'With a year of prices or more, you can also see how a test started in the past would have gone. ', tools.change());
  const cuts = [[63, '3 months ago'], [126, '6 months ago'], [252, 'a year ago'], [504, '2 years ago'], [756, '3 years ago']].filter(([n]) => dates.length > n + 40), out = h('div', { class: 'stack' }), show = i => { back = i; const from = dates.at(-cuts[i][0]), r = !S.gexText && replay(S.days, S.cfg, from, least, Date.now()); fill(out, r ? card({ ...r.test, market: S.live || '' }, r.now) : h('div', { class: 'note' }, S.gexText ? 'Not with a gamma file.' : 'Fewer than 10 trades came before that day, too few to promise anything.')); }, pick = h('select', { 'aria-label': 'Start of the replay', style: 'max-width:240px', onchange: e => show(+e.target.value) }, cuts.map(([, t], i) => h('option', { value: i, selected: i === Math.min(back, cuts.length - 1) }, `Frozen ${t}`)));
  queueMicrotask(() => show(Math.min(back, cuts.length - 1))); return h('section', { class: 'stack' }, h('h2', { class: 'h3' }, 'What if you had started earlier?'), h('p', { class: 'muted' }, 'A replay on days that are over. It shows how a test works and proves less than a real one, because today’s rules were chosen by someone who knew these days.'), pick, out);
}
let place;
/** Without prices there is nothing to freeze, and what went wrong stands in place of the offer. The tests ask their own exchange and stay in sight. */
export function draw(host = place) {
  place = host; if (!host || host.closest('[hidden]')) return; const mine = ++turn, S = tools.state, list = read(), slots = list.map(() => h('div')), n = list.length;
  fill(host, S.lost ? [h('div', { class: 'note' }, `${S.lost} A new test needs live prices up to today, so it can start when they load.`), tools.instead()] : offer(S, list), n > 0 && h('h2', { class: 'h3' }, n === 1 ? 'Your test' : `Your ${n} tests`), n > 1 && h('div', { class: 'note' }, `With ${n} tests of rules without any edge, the chance that at least one passes is up to ${of100(anyLuck(n))}. Count the ones that failed too.`), slots, !S.lost && past(S));
  slots.forEach(x => tools.busy(x, 'Loading prices')); (async () => { for (let i = 0; i < n && mine === turn; i++) await follow(list[i], slots[i]); })();
}
