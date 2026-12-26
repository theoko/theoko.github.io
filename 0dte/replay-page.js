// The page "Your Turn": trade a past session as it unfolds, then see what the rules did on that day.
import { h, fill, toast, pct } from '../assets/lib/dom.js';
import { candleChart, linesChart } from '../assets/lib/chart.js';
import { buildOrb, hhmm, when } from './engine.js';
import { skipped } from './home-page.js';
import { price } from './live.js';
import { share } from './manage.js';
import { clean, dealt, enter, hide, mark, pick, playable, ruled, score, verdict } from './replay.js';

const KEY = '0dte:replay', read = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return []; } }, write = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { toast('This browser does not keep data here, so your score is lost when you close the page.'); } };
const sign = x => (x > 0 ? '+' : x < 0 ? '−' : '') + (Math.abs(x) * 100).toFixed(2) + '%', color = x => (x > 0 ? 'good' : x < 0 ? 'bad' : ''), day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
/** Closer than this, two results are the same. */
const LEVEL = 0.0002;
const YOU = 'var(--accent)', THEM = 'var(--ref)', dot = c => h('span', { class: 'dot', 'aria-hidden': 'true', style: `background:${c}` });
let tools; export const setup = t => { tools = t; };
/** What a session was dealt from. New bars of today do not end a session that somebody is playing. */
const from = () => S.key + JSON.stringify(S.cfg);
let S, host, G = null, timer = 0, speed = 500, wired = false, memory = null;
const rounds = () => (memory ??= read()), market = () => S.live || S.key.slice(0, 200), here = () => rounds().filter(r => r.m === market());
const stop = () => { clearInterval(timer); timer = 0; };
/** Called when the page is left, so no session runs on unseen. */
export const pause = () => { if (timer) { stop(); draw(host, S); } };

function deal() {
  stop(); const l = playable(S.days, S.cfg), d = pick(l, here().map(r => r.d)); if (!d) { G = { none: true }; return; }
  const bars = S.days.get(d); G = { from: from(), cfg: S.cfg, d, bars, step: bars[1].min - bars[0].min || 1, view: hide(bars), orb: buildOrb(bars, S.cfg), shown: dealt(bars, S.cfg), pos: null, out: null, over: false };
}
function next(n = 1) {
  if (!G || G.over) return; G.shown = Math.min(G.bars.length, G.shown + n);
  if (G.pos && !G.out) { const m = mark(G.bars, G.shown, G.pos, G.cfg); if (!m.open) { G.out = m; stop(); } } if (G.shown >= G.bars.length) finish(); else paint();
}
function open(side) { if (!G || G.over || G.pos || G.bars[G.shown - 1].min >= G.cfg.eodClose) return; G.pos = enter(G.bars, G.shown, side, G.cfg); paint(); }
function close() { if (!G?.pos || G.out) return; G.out = { ...mark(G.bars, G.shown, G.pos, G.cfg), open: false, reason: 'You closed it' }; paint(); }
function finish() {
  stop(); G.shown = G.bars.length; if (G.pos && !G.out) G.out = mark(G.bars, G.shown, G.pos, G.cfg); G.over = true; G.rule = S.results.find(r => r.date === G.d); G.did = ruled(G.rule, G.cfg);
  memory = [...rounds().filter(r => !(r.m === market() && r.d === G.d)), { d: G.d, m: market(), y: G.out?.made || 0, r: G.did, s: G.pos?.side || null }].slice(-1000); write(memory); const held = host.contains(document.activeElement); draw(host, S); if (held) host.querySelector('#rpKeys button').focus({ preventScroll: true });
}
const play = () => { if (timer) stop(); else if (G && !G.over) timer = setInterval(() => next(), speed); paint(); };

function levels() { const o = G.bars[0].o, p = v => (G.over ? v : (v / o - 1) * 100); return [{ v: p(G.orb.high), name: 'Range high' }, { v: p(G.orb.low), name: 'Range low' }, ...(G.pos ? [{ v: p(G.pos.e), name: 'You are in' }, { v: p(G.pos.tp), name: 'Target' }, { v: p(G.pos.sl), name: 'Stop' }] : [])].map(l => (G.over && l.name === 'You are in' ? { ...l, name: 'Your entry' } : l)); }
/** Draws the table itself: chart, state and buttons. The score below only changes after a session. */
function paint() {
  const box = host.querySelector('#rpTable'); if (!box) return; const live = G.pos && !G.out ? mark(G.bars, G.shown, G.pos, G.cfg) : null, now = G.bars[G.shown - 1], c = h('div', { class: 'candles' }), late = now.min >= G.cfg.eodClose, o = G.bars[0].o, view = v => (G.over ? v : (v / o - 1) * 100);
  const state = G.over ? null : live ? [h('b', {}, G.pos.long ? 'You are long. ' : 'You are short. '), h('span', { class: color(live.made) }, sign(live.made)), ' after costs, if you close now.'] : G.out ? [h('b', {}, `${G.out.reason}. `), h('span', { class: color(G.out.made) }, sign(G.out.made)), ' after costs. The rest of the day is still to come.'] : late ? 'It is too late to open a trade.' : 'You have no trade. One is allowed per day, and none is fine too.';
  const btn = (label, key, on, o = {}) => h('button', { class: 'btn' + (o.main ? ' primary' : ''), type: 'button', disabled: !!o.off, onclick: on, title: `Key: ${key}` }, label);
  fill(box, h('div', { class: 'row between' }, h('h2', { class: 'h3' }, G.over ? day(G.d) : `A past session, ${hhmm(now.min + G.step)}`), !G.over && h('span', { class: 'muted small' }, `${G.shown} of ${G.bars.length} bars`)), c, state && h('p', { role: 'status' }, state));
  // The buttons are only built again when they change, so the keyboard keeps its place while the session runs.
  const keys = host.querySelector('#rpKeys'), kind = [G.d, G.over, !!G.pos, !!G.out, late, !!timer].join(); host.querySelector('#rpSpeed').hidden = G.over; if (keys.dataset.kind !== kind) { const was = keys.contains(document.activeElement) && document.activeElement.title; keys.dataset.kind = kind;
    fill(keys, G.over ? btn('Next session', 'N', again, { main: true }) : [G.pos ? !G.out && btn('Close the trade', 'C', close, { main: true }) : [btn('Buy', 'B', () => open('LONG'), { off: late }), btn('Sell short', 'S', () => open('SHORT'), { off: late })], btn('Next bar', 'right arrow', () => next()), btn(timer ? 'Pause' : 'Play', 'space', play), btn('Show the rest', 'End', () => next(999))]); if (was) ([...keys.children].find(b => b.title === was) || keys.querySelector('button')).focus(); }
  const theirs = G.over && G.rule?.result === 'TRADED' ? [{ min: G.rule.entryMin, v: G.rule.entry, name: 'The rule went in' }, { min: G.rule.exitMin, v: G.rule.exit, name: 'The rule went out' }] : [];
  const marks = [...theirs.map(k => ({ ...k, color: THEM, r: 7 })), G.pos && { min: G.pos.min, v: view(G.pos.e), name: 'Your entry', color: YOU }, G.out && { min: G.out.exitMin, v: view(G.out.exit), name: 'Your exit', color: YOU }].filter(Boolean);
  candleChart(c, { bars: (G.over ? G.bars : G.view).slice(0, G.shown), slots: Math.min(G.bars.length, Math.max(30, G.shown + 10)), levels: levels(), marks, label: G.over ? `Session of ${when(G.d)}` : `A past session until ${hhmm(now.min + G.step)}`, time: b => hhmm(b.min), fmt: G.over ? price : v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + '%' });
}
function again() { deal(); draw(host, S); }

function result() {
  const r = G.rule, y = G.out?.made || 0, d = y - G.did, said = Math.abs(d) < LEVEL ? 'You and the rule ended level.' : d > 0 ? 'You did better than the rule.' : 'The rule did better.';
  const rule = r?.result === 'TRADED' ? [`The rule ${r.direction === 'LONG' ? 'bought' : 'sold short'} at ${hhmm(r.entryMin + G.step)} and left at ${hhmm(r.exitMin + G.step)} (${r.reason.toLowerCase()}): `, h('b', { class: color(G.did) }, sign(G.did)), `. Its trade is blue in the chart${G.pos ? ', yours is amber' : ''}.`] : `The rule did not trade${r?.result === 'NO_BREAKOUT' ? ', because no bar closed outside the opening range in time' : r ? `, because ${skipped(r, G.cfg)}` : ''}.`;
  return h('div', { class: 'answer' }, h('h2', { class: 'big' }, said), h('p', { class: 'muted' }, G.pos ? ['You ', G.pos.long ? 'bought' : 'sold short', ` at ${hhmm(G.pos.min + G.step)} and left at ${hhmm(G.out.exitMin + G.step)}: `, h('b', { class: color(y) }, sign(y)), '. '] : 'You stayed out. ', rule));
}
function tally() {
  const l = here(), s = score(l), v = verdict(s), g = s.gap, c = h('div'), per = g && `${sign(g.mean)} a day, and with ${s.n} days the true gap may be anything from ${sign(g.lo)} to ${sign(g.hi)}`;
  const say = { few: `${5 - s.n} more ${5 - s.n === 1 ? 'session' : 'sessions'} before the page compares you with the rule.`, luck: `The gap is ${per}. That is not enough to tell from luck.`, better: `The gap is ${per}. So far you beat the rule by more than luck explains. Whether that lasts, only days to come can say.`, worse: `The gap is ${per}. So far the rule beats you by more than luck explains.` }[v];
  const K = (k, x, d, cls) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (cls || '') }, x), d && h('div', { class: 'd' }, d));
  const node = h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, 'You against the rule'), h('div', { class: 'stats' }, K('Sessions played', s.n), K([dot(YOU), 'You'], sign(s.you), 'all sessions added up', color(s.you)), K([dot(THEM), 'The rule'], sign(s.rules), 'on the same days', color(s.rules)), K('Your trades', s.traded, s.traded ? `${pct(s.won / s.traded, 0)} made money` : 'none yet')), h('p', {}, say), s.n > 1 && c,
    h('p', { class: 'small muted' }, 'Percent of the money in each trade, after the costs set in the backtest. Your score stays in this browser. ', h('button', { class: 'link', type: 'button', onclick: () => { memory = rounds().filter(r => r.m !== market()); write(memory); again(); toast('Your score starts again.'); } }, 'Start again')));
  if (s.n > 1) { let a = 0, b = 0; const you = [0, ...l.map(r => (a += r.y) * 100)], rules = [0, ...l.map(r => (b += r.r) * 100)]; linesChart(c, { series: [{ name: 'You', values: you, color: 'var(--accent)' }, { name: 'The rule', values: rules, color: THEM }], labels: ['Start', ...l.map((_, i) => `Session ${i + 1}`)], label: 'You and the rule, added up session by session', fmt: x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1) + '%', height: 240 }); }
  return node;
}

/** state: the page's own S, with days, results, cfg and key once the candles are there. */
export function draw(to, state) {
  host = to; S = state; if (!S.results) { fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), h('span', {}, 'Loading prices'))); return; }
  if (!wired) { wired = true; addEventListener('keydown', key); }
  if (!G || G.from !== from()) deal();
  if (G.none) { fill(host, h('div', { class: 'note' }, playable(S.days, S.cfg).length ? 'You have played every session of this data. Pick another market or a longer time, or start again. ' : 'This data has no whole session from 9:30 to 16:00 New York time. ', tools.change()), here().length > 0 && tally()); return; }
  fill(host, G.over && result(), h('div', { class: 'panel stack' }, h('div', { class: 'stack', id: 'rpTable' }), h('div', { class: 'row rp-keys' }, h('span', { id: 'rpKeys' }), h('label', { class: 'f', id: 'rpSpeed' }, 'Speed', h('select', { onchange: e => { speed = +e.target.value; if (timer) { stop(); play(); } } }, [[900, 'Slow'], [500, 'Normal'], [180, 'Fast']].map(([v, t]) => h('option', { value: v, selected: v === speed }, t)))))), here().length > 0 && tally(), h('p', { class: 'muted small' }, `Each bar is five minutes: the thin line goes from the lowest to the highest price, the thick part from the first to the last. Light ones closed higher, dark ones lower. The rule waits for one that closes outside the opening range. You can do what you want: one trade a day, with the same stop (${share(G.cfg.stopPct)}), target (${share(G.cfg.targetPct)}) and costs. The date and the price stay hidden until the end, so that memory does not help.`.replace('five minutes', `${G.step} minute${G.step === 1 ? '' : 's'}`)), tools.basis([...S.days.keys()]), S.key.startsWith('sim') && h('p', { class: 'muted small' }, 'These sessions are random, so nobody can beat them except by luck.'));
  paint();
}
function key(e) {
  if (!host || host.closest('[hidden]') || !G || G.none || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,select,textarea') || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(), on = e.target.closest?.('button,summary,a');
  const f = G.over ? { n: again }[k] : { b: () => open('LONG'), s: () => open('SHORT'), c: close, arrowright: () => next(), end: () => next(999), ' ': on ? null : play }[k]; if (f) { e.preventDefault(); f(); }
}
