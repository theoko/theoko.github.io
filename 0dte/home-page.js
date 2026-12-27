// The page Overview: the newest session as one line with its first fifteen minutes marked, the rule in words, and what all sessions say.
import { $, h, fill, pct } from '../assets/lib/dom.js';
import { share as exact } from './manage.js';
import { barChart, mount } from '../assets/lib/chart.js';
import { axis, buildOrb, byCushion, hhmm, lateReturns, nyParts, summarize, when } from './engine.js';
import { money } from './live.js';
import { spacing } from './rules.js'; import { newsOn, notice } from './news.js'; import { words } from './prior.js';

const OPEN = 570, CLOSE = 960, TAG = 44; // TAG: room at the right for the names of the two lines, --tag in lab.css
export const many = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`, these = (n, one) => (n === 1 ? `this one ${one}` : `these ${many(n, one)}`);
const bar = step => `a bar (${many(step, 'minute')} of trading)`, cash = (v, d = Number.isInteger(v) ? 0 : 2) => money(v, d), plus = v => (v > 0 ? '+' : '') + cash(v), clock = m => hhmm(m).replace(/^0/, ''), date = (d, o) => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
let tools; export const setup = t => { tools = t; };
/** "made $5" or "lost $5", because nobody makes minus five dollars. */
export const made = (v, d = 0) => `${v < 0 ? 'lost' : 'made'} ${money(Math.abs(v), d)}`;

/** Why a filter skipped a day. */
export const skipped = (r, c) => (r.reason.startsWith('Before: ') ? r.reason.slice(8) : /^News/.test(r.reason) ? `it was a day with news (${r.reason.slice(10)})` : r.result === 'GEX_FILTERED' ? 'net gamma was over your limit' : /blocked/.test(r.reason) ? `the rule follows ${c.direction === 'SHORT' ? 'falls' : 'rises'} only` : /gamma/.test(r.reason) ? 'gamma pointed the other way' : 'the range was wider than your cap');
/** The minute of the New York day that the prices of a session reach, 960 once it is over. The clock on the wall does not count here, because a source can stop. */
export const reach = (S, d) => { const t = nyParts(S.read), b = S.all.get(d)?.findLast(b => b.min < CLOSE); return b && d === t.date && t.min < CLOSE ? b.min + S.step : CLOSE; };
/** One session in words: [title, sentences]. `row` is its line of the trade log, if it has one. `now` is the minute of the New York day that the prices reach, 960 or more once it is over. `step` is the length of a bar. */
export function told(row, cfg, { now = CLOSE, step = 5 } = {}) {
  const over = now >= CLOSE, at = m => clock(m + step), last = at(cfg.noEntryAfter), long = row?.direction === 'LONG', waits = ['The rule is waiting', `By ${clock(now)} the price had not ended ${bar(step)} outside the range. The rule waits for one until ${last}.`];
  if (!row) return over ? ['No opening range', 'There are no prices for the first fifteen minutes of this session.'] : now < cfg.breakoutStart ? ['The range is still forming', `The prices go up to ${clock(now)}. The rule only watches until ${clock(cfg.breakoutStart)}, then the high and the low are fixed.`] : waits;
  if (row.result === 'NO_BREAKOUT') return now >= cfg.noEntryAfter + step ? ['The rule stayed out', `The price never ended ${bar(step)} outside the range by ${last}. After that the rule takes no trade.`] : waits;
  const broke = `At ${at(row.entryMin)} the price ended ${bar(step)} ${long ? 'above' : 'below'} the range`; if (row.result !== 'TRADED') return ['The rule skipped this day', `${broke}, but ${skipped(row, cfg)}.`];
  const bought = `${broke}, so the rule ${long ? 'bought' : 'sold short, which pays when the price falls'}.`, v = row.dollars; if (!over && row.reason === 'Last bar') return ['The rule is in a trade', `${bought} At ${at(row.exitMin)} the trade was open, at ${plus(v)} after costs.`];
  const end = row.reason === 'Stop' ? `At ${at(row.exitMin)} it hit the stop, the level where the rule gives up.` : row.reason === 'Target' ? `At ${at(row.exitMin)} it reached the target, the level where the rule takes its profit.` : row.reason.startsWith('Target') ? `At ${at(row.exitMin)} it came close to a gamma wall, a price where hedging is expected to stop the move${row.gexSource === 'file' ? '' : ' (an estimate here)'}, so the rule got out.` : `At ${at(row.exitMin)} the day was over, so the trade was closed.`;
  return [v ? `The rule ${v > 0 ? 'made' : 'lost'} ${cash(Math.abs(v))} ${cfg.cash ? `on ${cash(cfg.cash)}` : `at ${cash(cfg.multiplier * cfg.contracts)} a point`}` : 'The rule broke even', `${bought} ${end}${cfg.costPerTrade ? ` Costs of ${cash(cfg.costPerTrade)} are included.` : ''}`];
}
/** What all sessions together say: [the money, what luck has to do with it, the reason]. `s` is the summary of a run. */
export function answer(s) {
  const n = many(s.days, 'day'); if (!s.trades) return ['It never traded', `on ${these(s.days, 'day')}.`, 'Nothing broke out in time, or the filters skipped every day.'];
  const even = !Math.round(s.total), all = even ? 'It broke even,' : `It ${made(s.total)},`, did = `On ${n} it traded ${s.trades === 1 ? 'once' : `${s.trades.toLocaleString('en-US')} times`}`; if (!s.ci) return [all, 'which says nothing yet.', `${did}, too little to judge.`];
  const [a, b] = s.ci, sure = a > 0 || b < 0, bad = s.avg < 0;
  return [all, even ? 'no more and no less.' : bad ? (sure ? 'more than bad luck explains.' : 'which bad luck could explain.') : sure ? 'more than luck explains.' : 'but luck could explain it.', `${did}. The average trade ${made(s.avg, 2)} after costs, and its true average may lie anywhere from ${cash(a, 2)} to ${cash(b, 2)} (the 95% range). ${sure ? (bad ? 'All of that is below zero.' : 'All of that is above zero. Try it on other days before you believe it.') : 'Zero is in there, so these days do not show that the rule works.'}`];
}

/** The day as one line. x is the time, on the same scale as the amber band and the hours in lab.css, and the pale shape goes from the low to the high of every bar. */
function picture(host, { bars, row, orb, step, running, label }) {
  const t = row?.result === 'TRADED' ? row : null, won = t && t.dollars > 0 ? 'won' : 'lost', atEnd = t && !/^(Stop|Target)/.test(t.reason), out = t && t.exitMin + (atEnd ? step : step / 2);
  mount(host, W => {
    const H = host.clientHeight, w = W - TAG, hi = Math.max(...bars.map(b => b.h)), lo = Math.min(...bars.map(b => b.l)), x = m => ((m - OPEN) / (CLOSE - OPEN) * w).toFixed(1), y = v => (26 + (hi - v) / (hi - lo || 1) * (H - 52)).toFixed(1), path = l => l.map(([m, v], i) => `${i ? 'L' : 'M'}${x(m)} ${y(v)}`).join('');
    const line = [[bars[0].min, bars[0].o], ...bars.map(b => [b.min + step, b.c])], reach = path([...bars.flatMap(b => [[b.min, b.h], [b.min + step, b.h]]), ...[...bars].reverse().flatMap(b => [[b.min + step, b.l], [b.min, b.l]])]) + 'Z', up = t && t.exit > t.entry;
    const name = (m, v, above, text) => h('text', { x: Math.max(30, Math.min(w - 34, x(m))), y: +y(v) + (above ? -14 : 25), 'text-anchor': 'middle' }, text), dot = (m, v, cls) => h('circle', { cx: x(m), cy: y(v), r: 5.5, class: cls });
    return h('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label },
      orb && [h('rect', { class: 'range', x: 0, width: w, y: y(orb.high), height: y(orb.low) - y(orb.high) }), [orb.high, orb.low].map(v => h('line', { class: 'edge', x1: 0, x2: w, y1: y(v), y2: y(v) })), h('text', { class: 'edge', x: w + 8, y: +y(orb.high) + (y(orb.low) - y(orb.high) < 14 ? -1 : 4) }, 'High'), h('text', { class: 'edge', x: w + 8, y: +y(orb.low) + (y(orb.low) - y(orb.high) < 14 ? 12 : 4) }, 'Low')],
      h('path', { class: 'reach', d: reach }), h('path', { class: 'price', d: path(line) }),
      t && [h('path', { class: `price ${won}`, d: path([[t.entryMin + step, t.entry], ...bars.filter(b => b.min > t.entryMin && b.min + step < out).map(b => [b.min + step, b.c]), [out, t.exit]]) }), dot(t.entryMin + step, t.entry), dot(out, t.exit, won), name(t.entryMin + step, t.entry, !up, `in ${clock(t.entryMin + step)}`), out > t.entryMin + step && name(out, t.exit, up, `${running ? 'at' : 'out'} ${clock(t.exitMin + step)}`)]);
  });
}

let seen = null, picked = null, shown = '';
/** The day to open with: today while its session runs, or else the newest one of the last five on which the rule traded, because only a trade shows what the rule does. */
export function opening(dates, results, today) { const last = dates.slice(-5), t = new Set(results.filter(r => r.result === 'TRADED').map(r => r.date)); return last.at(-1) === today ? today : last.findLast(d => t.has(d)) ?? last.at(-1); }
/** Puts one session on the first screen. The line is drawn when the prices arrive and when a day is picked, and not when the window changes its size or when a new bar comes in, `still`. */
function show(S, d, still) {
  $('#told').removeAttribute('aria-busy'); const bars = S.all.get(d).filter(b => b.min >= OPEN && b.min < CLOSE), row = S.rows.find(r => r.date === d), step = bars.length > 1 ? spacing(bars) : 5, t = nyParts(S.read), now = reach(S, d), [title, text] = told(row, S.cfg, { now, step }), plot = $('#plot'), made = row?.result === 'TRADED' && title.match(/^(The rule (?:made|lost) )(\S+)(.*)$/);
  const orb = bars.length > 0 && buildOrb(bars, S.cfg), long = date(d, { weekday: 'long', month: 'long', day: 'numeric', ...(d.slice(0, 4) !== t.date.slice(0, 4) && { year: 'numeric' }) });
  const key = [d, title, text, now < CLOSE, S.mute].join(); if (!still || key !== shown) fill($('#told'), h('p', { class: 'label' }, `${long}, New York time`), h('h2', {}, made ? [made[1], h('i', { class: row.dollars > 0 ? 'good' : 'bad' }, made[2]), made[3]] : title), h('p', { class: 'muted' }, `${text} `, now < CLOSE ? S.live && h('a', { href: '#live' }, 'Watch it live') : row && h('a', { href: '#backtest', onclick: () => tools.openDay(d) }, 'See the day bar by bar')), tools.drawnFrom()); shown = key;
  for (const b of $('#days').children) b.setAttribute('aria-pressed', b.value === d);
  if (!bars.length) { plot.replaceChildren(); return; } plot.classList.toggle('draw', !still); plot.onanimationend = () => plot.classList.remove('draw'); picture(plot, { bars, row, orb, step, running: now < CLOSE && row?.reason === 'Last bar', label: `The price on ${long}. ${title}. ${text}` });
}
function days(S) {
  const had = $('#days').contains(document.activeElement) && document.activeElement.value; fill($('#days'), [...S.all.keys()].slice(-5).map(d => { const r = S.rows.find(x => x.date === d), to = reach(S, d), today = to < CLOSE, open = today && r?.reason === 'Last bar', on = r?.result === 'TRADED' && !open, early = today && (!r || (r.result === 'NO_BREAKOUT' && to < S.cfg.noEntryAfter + S.step)); return h('button', { type: 'button', value: d, onclick: () => show(S, picked = d) }, h('span', {}, date(d, { month: 'short', day: 'numeric' })), h('b', { class: on ? (r.dollars > 0 ? 'good' : 'bad') : 'muted' }, on ? plus(Math.round(r.dollars)) : open ? 'open' : early ? 'waiting' : r && /FILTERED/.test(r.result) ? 'skipped' : 'no trade')); })); if (had) [...$('#days').children].find(b => b.value === had)?.focus();
}
/** The first screen while prices are on their way. Its parts keep their size, so nothing moves when they arrive. */
export function wait(text) { seen = null; $('#told').setAttribute('aria-busy', 'true'); const p = $('#plot'); p.replaceChildren(); p._w = 0; p.hidden = false; $('#days').replaceChildren(); fill($('#told'), h('p', { class: 'label' }, 'One moment'), h('h2', {}, 'Loading the newest session'), h('p', { class: 'muted' }, text)); }
/** Nobody sent prices: instead of the line the page offers what works without them. `more` stands under the rule. */
export function fail(message, ways, more) { wait(''); $('#plot').hidden = true; $('#told').removeAttribute('aria-busy'); fill($('#told'), h('p', { class: 'label' }, 'No line to draw'), h('h2', {}, 'No prices right now'), h('p', { class: 'muted' }, message), ways); below({}, more); }

const ways = [['#replay', 'Your turn', 'Trade a past session bar by bar, without knowing which day it is. Then see what the rule did.'], ['#live', 'Live session', 'Today’s session with the price as it moves, and what the rule makes of it.'], ['#forward', 'Forward test', 'Freeze the rule now. Only sessions that have not begun yet count, so nothing can be fitted to them.']];
function steps(c, step, news) {
  const side = { SHORT: 'below the low', LONG: 'above the high' }[c.direction] || 'above the high or below the low', act = { SHORT: 'Sell short, which pays when the price falls.', LONG: 'Buy.' }[c.direction] || 'Buy after a break up, sell short after a break down.', on = [c.maxOrbRange && `an opening range wider than ${c.maxOrbRange} points`, c.maxOrbPct && `an opening range wider than ${pct(c.maxOrbPct, 2)} of the price`, Number.isFinite(c.chopThreshold) && `net gamma above $${c.chopThreshold / 1e9} billion`, c.directionalGex && 'gamma that points the other way', c.skipNews && 'big news (a Fed decision, the CPI or the jobs report)'].filter(Boolean), first = words(c.prior);
  return [h('h2', { class: 'big' }, 'The rule, ', h('i', {}, 'step by step')), h('ol', { class: 'steps' }, [['9:30–9:44', 'Mark the range', 'Write down the highest and the lowest price of the first fifteen minutes. This is the opening range.'], [`9:45–${clock(c.noEntryAfter + step)}`, 'Wait for a break', `Wait for ${bar(step)} that closes ${side}. Traders call it an opening range breakout, or ORB.`], ['At once', 'Follow it', `${act} A stop ${exact(c.stopPct)} away ends a losing trade, a target ${exact(c.targetPct)} away ends a winning one.`], [clock(c.eodClose + step), 'Be out by the close', 'A trade that is still open is closed then. There is one trade a day at most.']].map(([time, name, text]) => h('li', {}, h('span', { class: 'label' }, time), h('h3', {}, name), h('p', { class: 'muted' }, text)))),
    h('div', { class: 'stack' }, h('p', { class: 'muted small' }, on.length ? `Days with ${on.join(' or ')} are skipped. ` : first.length ? '' : 'Four filters can skip days: after a very wide range, when option dealers hedge against every move (gamma exposure, GEX), when there is big news (a decision of the Fed on interest rates, consumer prices or the jobs report), or by what came before the day (the opening gap, the day before, the trend). All are off. ', first.length > 0 && `It trades ${first.join(', ')}. `, news, h('a', { href: '#backtest', onclick: () => tools.ask('setup') }, 'Change the rule')), h('p', { class: 'muted small' }, 'A trade can also end before its target, at a price where the hedging of option dealers is expected to stop the move (a gamma wall).'))];
}
/** Everything under the first screen. Without results the numbers wait, and the words are there. */
function below(S, more) {
  const s = S.results && summarize(S.results), late = S.days ? lateReturns(S.days).map(x => x.ret) : [], [c] = late.length ? byCushion(late, [0.0025]) : [], bars = h('div'), said = s && answer(s), traded = s ? S.results.filter(r => r.result === 'TRADED') : [], now = nyParts(Date.now()).date;
  fill($('#homeOut'), h('section', {}, steps(S.cfg || tools.config(), S.step || 5, S.live !== null && !newsOn(now).length && notice(now))), more,   // news of today stands on the first screen
     said && h('section', { class: 'said' }, h('div', {}, h('p', { class: 'eyebrow' }, 'So, does it work?'), h('h2', { class: 'big' }, said[0], ' ', h('i', {}, said[1])), h('p', { class: 'muted' }, said[2]), h('a', { class: 'btn', href: '#backtest', onclick: () => tools.ask('trades') }, 'See every trade'), S.results.length > 0 && tools.basis(S.results.map(r => r.date))), s.trades > 0 && h('figure', {}, h('figcaption', { class: 'muted small' }, `Each trade, ${S.cfg.cash ? `with ${cash(S.cfg.cash)} in it` : `at ${cash(S.cfg.multiplier)} a point`}`), bars)),
    h('section', { class: 'said' }, h('div', {}, h('p', { class: 'eyebrow' }, 'The second idea'), h('h2', { class: 'big' }, 'Sell the ', h('i', {}, 'last half hour'))), h('div', {}, h('p', {}, 'At 3:30 PM you sell a put spread, a bet that the price holds until 4:00. You are paid at once and keep the money if the price does not fall through a set level.', c && ` It ended above a level 0.25% below the price of 3:30 on ${c.wins.toLocaleString('en-US')} of ${these(c.n, 'day')}.`), h('div', { class: 'row' }, h('a', { class: 'btn', href: '#spread' }, 'See the spread'), h('a', { href: '#legs' }, 'What it pays right now')))),
    h('section', {}, h('h2', { class: 'big' }, 'Three ways ', h('i', {}, 'to go on')), h('ul', { class: 'ways' }, ways.map(([href, name, text]) => h('li', {}, h('a', { href }, h('h3', {}, name), h('span', { class: 'muted' }, text)))))));
  if (traded.length) eachTrade(bars, traded, 260);
}
/** Every trade as a bar. */
export const eachTrade = (host, traded, height) => barChart(host, { values: traded.map(x => x.dollars), labels: axis(traded.map(x => x.date)), read: i => `${when(traded[i].date)}  ${money(traded[i].dollars, 2)}`, label: `Profit and loss of ${many(traded.length, 'trade')}, one bar each`, fmt: v => money(v), height });
/** S: the page's own state, with days, results and cfg once the prices are there. `still`: a new bar came in while somebody may be reading. */
let upTo;
export function draw(S, still) {
  if (!S.results) return below(S); if (seen === S.rows) return; seen = S.rows; const all = [...S.all.keys()], last = S.results.at(-1)?.date;
  if (all.length) { days(S); show(S, all.slice(-5).includes(picked) ? picked : opening(all, S.rows, reach(S, all.at(-1)) < CLOSE && all.at(-1)), still); } if (!still || last !== upTo) below(S); upTo = last;
}
