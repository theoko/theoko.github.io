// One session told the way the live engine tells it: what it knows, what it waits for, and why it did or did not trade. No DOM.
// Every decision comes from simulateDay and leave in engine.js, so this page and the backtest cannot disagree.
import { isSession, nextSession } from './calendar.js';
import { DEFAULTS, buildOrb, hhmm, leave, nyParts, simulateDay } from './engine.js';
import * as dom from '../assets/lib/dom.js';
import { KINDS, clock, known, newsName, newsOn } from './news.js'; import { against, told, words } from './prior.js';

export const BAR = 5, CLOSE = 960;
const share = (a, b) => a / b - 1;
export const price = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const signed = (x, d = 2) => { const t = (Math.abs(x) * 100).toFixed(d); return `${+t === 0 ? '' : x < 0 ? '−' : '+'}${t}%`; };
// The joiner after a minus keeps it on the line of its dollar sign. Without it a loss could read as a gain.
const held = f => (...a) => f(...a).replace('−', '−\u2060');
export const money = held(dom.money), compact = held(dom.compact);
export const cash = held(v => `${v < 0 ? '−' : '+'}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
export const big = held(v => `${v < 0 ? '−' : '+'}$${(Math.abs(v) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 })} million`);

const near = x => (x < 5e-5 ? 'less than 0.01%' : `${(100 * x).toFixed(2)}%`);
/** The moment of a minute of the New York day. */
export function at(date, min) { const ms = Date.parse(date + 'T00:00Z') + (min + 240) * 6e4; return nyParts(ms).min === min ? ms : ms + 36e5; }
/** Whether the session of a weekday goes on at this minute. `last` is the minute of its newest closed candle. It ends with the last candle and not with the clock, because without that candle nobody knows how it ended. */
export const runs = (min, last) => min >= 570 && (min < CLOSE || last < CLOSE - BAR);
/** The bar that is open now, from an exchange that sends single trades. It opens where the last closed bar ended: the first trade that was heard can be minutes into it, and a stop would seem to fill there. */
export const joined = (b, last) => (last?.min === b.min - BAR ? { ...b, o: last.c, h: Math.max(b.h, last.c), l: Math.min(b.l, last.c) } : b);
/** The next 9:30 in New York that opens a full session, in milliseconds. */
export function nextOpen(now) {
  const { date, min } = nyParts(now); return at(isSession(date) && min < 570 ? date : nextSession(date), 570);
}
/** 8,130 seconds are "2 h 15 min", 192 are "3:12". */
export function span(ms) { const s = Math.max(0, Math.round(ms / 1000)), m = Math.floor(s / 60); return m >= 2880 ? `${Math.floor(m / 1440)} days ${Math.floor(m % 1440 / 60)} h` : m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m}:${String(s % 60).padStart(2, '0')}`; }

/** Gamma for simulateDay. Without a reading no rule about gamma can say no, and the target is the plain one. */
const gammaOf = g => ({ metrics: () => (g ? { net: g.net, callWall: g.callWall, putWall: g.putWall, source: 'reading' } : { net: NaN, callWall: NaN, putWall: NaN, source: 'none' }) });

/**
 * bars: the closed bars of the day. forming: the bar that is open now, or null. min: the minute of the New York day, 960 or more when the session is over.
 * gamma: { net, callWall, putWall } read before the open, or null.
 * facts: what came before the day, from onDay in prior.js, or null.
 * before: the position of the call before this one. A position that ended while its bar was open stays ended that way: later the closed bar shows a stop and a target, but no longer which came first.
 * Returns { state, title, why, orb, trade, checks, log, next, price }. state is one of before, building, waiting, open, done.
 */
export function session({ date, bars, forming = null, min = CLOSE, cfg = DEFAULTS, gamma = null, facts = null, before = null }) {
  const news = newsOn(date), quiet = !!cfg.skipNews && news.length > 0, early = cfg.prior ? against(cfg.prior, facts) : null, stay = quiet ? `The rules skip days with news: ${newsName(date)}.` : early ? `The rules skip this day, because ${early}.` : '';
  const log = [], say = (m, text, kind = '') => log.push({ min: m, text, kind }), cutoff = cfg.noEntryAfter + BAR, all = forming ? [...bars, forming] : bars, last = all.at(-1);
  const out = { state: 'before', title: 'The session has not started', why: '', orb: null, trade: null, checks: [], log, next: { min: cfg.orbStart, text: 'The session opens' }, price: last?.c ?? null };
  if (!last) return out;

  const locked = min >= cfg.breakoutStart && (bars.at(-1)?.min ?? 0) + BAR >= cfg.breakoutStart, orb = out.orb = buildOrb(locked ? bars : all, cfg), open = all[0].o;
  say(cfg.orbStart, `Session open at ${price(open)}. Building the opening range.`);
  if (told(facts)) say(cfg.orbStart, told(facts));
  if (news.length) say(cfg.orbStart, `News today: ${newsText(news)}.`);
  if (gamma) say(cfg.orbStart, `Gamma before the open: ${big(gamma.net)} for a 1% move, ${gamma.callWall === gamma.putWall ? `both walls at ${price(gamma.callWall)}` : `call wall ${price(gamma.callWall)}, put wall ${price(gamma.putWall)}`}.`);
  for (const b of bars.filter(b => b.min >= cfg.orbStart && b.min + BAR < cfg.breakoutStart)) { const so = buildOrb(bars.filter(x => x.min <= b.min), cfg); say(b.min + BAR, `Range so far ${price(so.low)} to ${price(so.high)}.`); }
  if (!locked || !orb) {
    Object.assign(out, orb ? { state: 'building', title: 'Building the opening range', next: { min: cfg.breakoutStart, text: 'The range locks' } } : { state: 'done', title: 'No opening range', why: 'There are no prices for the first 15 minutes of this session.', next: null });
    out.checks = checks(out, { cfg, gamma, open, min, cutoff, r: null, wide: false, date, facts, early }); return out;
  }

  const width = orb.high - orb.low, wide = !!(cfg.maxOrbRange && width > cfg.maxOrbRange) || !!(cfg.maxOrbPct && width > cfg.maxOrbPct * open), cap = cfg.maxOrbPct ? `${+(cfg.maxOrbPct * 100).toFixed(2)}% of the price` : `${cfg.maxOrbRange} points`;
  say(cfg.breakoutStart, `Range locked: ${price(orb.low)} to ${price(orb.high)}, ${price(width)} wide, ${(100 * width / open).toFixed(2)}% of the price.`, 'key');
  if (wide) say(cfg.breakoutStart, `That is wider than the cap of ${cap}. No trade today, whatever breaks out.`, 'bad');
  if (quiet) say(cfg.breakoutStart, `The rules skip days with news, and today has ${newsName(date)}. No trade today, whatever breaks out.`, 'bad');
  else if (early) say(cfg.breakoutStart, `${stay} No trade today, whatever breaks out.`, 'bad');

  const r = simulateDay(bars, orb, gammaOf(gamma), date, cfg, facts), hit = r?.entryMin ?? null;
  for (const b of bars) {
    if (b.min < cfg.breakoutStart || b.min > cfg.noEntryAfter || (hit != null && b.min >= hit)) continue;
    const up = orb.high - b.c, down = b.c - orb.low; say(b.min + BAR, `The ${hhmm(b.min)} bar closed at ${price(b.c)}, inside the range, ${near(Math.min(up, down) / b.c)} ${up < down ? 'below the high' : 'above the low'}.`);
  }
  if (hit != null) say(hit + BAR, `Breakout: the ${hhmm(hit)} bar closed at ${price(bars.find(b => b.min === hit).c)}, ${r.direction === 'LONG' ? 'above the high' : 'below the low'}.`, 'key');

  if (r?.result === 'TRADED') trade(out, { r, bars, forming, cfg, say, before });
  else if (hit != null) {
    const long = r.direction === 'LONG', side = long ? 'Long' : 'Short';
    out.why = stay || (r.reason?.startsWith('Before: ') ? `The rules skip it, because ${r.reason.slice(8)}.` : r.result === 'GEX_FILTERED' ? `Net gamma of ${big(gamma.net)} is over the limit of ${big(cfg.chopThreshold)}.` : cfg.direction && r.direction !== cfg.direction ? `The rules take ${cfg.direction === 'SHORT' ? 'short' : 'long'} breakouts only.` : cfg.directionalGex && gamma && (long ? gamma.net < 0 : gamma.net > 0) ? `Gamma is ${gamma.net < 0 ? 'negative, and long trades need it positive' : 'positive, and short trades need it negative'}.` : `The opening range is wider than ${cap}.`);
    say(hit + BAR, `${side} skipped. ${out.why}`, 'bad'); Object.assign(out, { state: 'done', title: `${side} breakout skipped`, next: null });
  } else if (wide || stay) Object.assign(out, { state: 'done', title: 'No trade today', why: stay || `The opening range is wider than ${cap}.`, next: null });
  else if (bars.at(-1).min < cfg.noEntryAfter) Object.assign(out, { state: 'waiting', title: 'Waiting for a breakout', next: { min: cutoff, text: 'The last bar that can enter closes' } });
  else { say(cutoff, `No bar closed outside the range by ${hhmm(cutoff)}. Done for today.`, 'key'); Object.assign(out, { state: 'done', title: 'No breakout', why: `No bar closed outside the range by ${hhmm(cutoff)}.`, next: null }); }
  if (min >= CLOSE && bars.at(-1).min + BAR >= CLOSE) say(CLOSE, `Session closed at ${price(last.c)}, ${signed(share(last.c, open))} from the open.`);
  if (news.includes('fed') && min >= KINDS.fed.min) { say(KINDS.fed.min, 'The Fed’s decision was due at this minute.'); log.sort((a, b) => a.min - b.min); }
  out.checks = checks(out, { cfg, gamma, open, min, cutoff, r, wide, cap, width, date, facts, early });
  return out;
}

const newsText = kinds => kinds.map(k => `${KINDS[k].name} at ${clock(KINDS[k].min)}`).join(' and ');
/** The position: open and worth something else with every price, or closed. */
function trade(out, { r, bars, forming, cfg, say, before }) {
  const long = r.direction === 'LONG', side = long ? 'Long' : 'Short', far = r.entry * (1 + (long ? 1 : -1) * cfg.targetPct), wall = Math.abs(r.tp - far) > 1e-9, tpWhy = wall ? `Target at ${long ? 'call' : 'put'} wall` : 'Target';
  say(r.entryMin + BAR, `${side} at ${price(r.entry)}. Stop ${price(r.sl)}, target ${price(r.tp)}${wall ? `, just before the ${long ? 'call' : 'put'} wall` : ''}.`, 'key');
  let end = r, live = r.reason === 'Last bar' && (bars.at(-1).min + BAR < CLOSE);
  // The bar that is open now can already have touched the stop or the target. Its last price is not a close, so the clock alone ends nothing here.
  if (live && forming) { end = leave([...bars, forming], r.entryMin, { e: r.entry, long, tp: r.tp, sl: r.sl, tpWhy }, cfg); live = end.reason !== 'Stop' && end.reason !== tpWhy; }
  if (before && !before.open && before.since === r.entryMin + BAR && before.entry === r.entry) { end = { exit: before.exit, exitMin: before.until - BAR, reason: before.reason, dollars: before.dollars }; live = false; }
  const risk = Math.abs(r.entry - r.sl), t = out.trade = { long, side, entry: r.entry, sl: r.sl, tp: r.tp, wall, since: r.entryMin + BAR, open: live, exit: end.exit, until: end.exitMin + BAR, reason: end.reason, dollars: end.dollars, move: (long ? 1 : -1) * share(end.exit, r.entry), risks: (long ? 1 : -1) * (end.exit - r.entry) / risk };
  if (live) return Object.assign(out, { state: 'open', title: `${side} from ${price(t.entry)}`, why: `The rule ${t.long ? 'bought, so it gains when the price rises' : 'sold short, so it gains when the price falls'}.`, next: { min: cfg.eodClose + BAR, text: 'It closes at the latest' } });
  const why = t.reason === 'Stop' ? 'Stopped out' : t.reason === 'End of day' || t.reason === 'Last bar' ? 'Closed at the end of the day' : wall ? `Target reached at the ${long ? 'call' : 'put'} wall` : 'Target reached';
  say(t.until, `${why} at ${price(t.exit)}, ${cash(t.dollars)}.`, t.dollars > 0 ? 'good' : 'bad'); return Object.assign(out, { state: 'done', title: `${side}, closed: ${cash(t.dollars)}`, why: `${why} at ${price(t.exit)}.`, next: null });
}

/** Each rule on its own line: ok, no, wait, or off when it is not set. */
function checks(s, { cfg, gamma, min, cutoff, r, wide, cap, width, open, date, facts, early }) {
  const { orb, price: now } = s, out = [], add = (name, state, text) => out.push({ name, state, text }), building = s.state === 'building', side = r?.direction, late = s.state === 'done' && !side;
  if (!orb) return out;
  add('Opening range', building ? 'wait' : 'ok', building ? `${price(orb.low)} to ${price(orb.high)} so far, locks at ${hhmm(cfg.breakoutStart)}` : `${price(orb.low)} to ${price(orb.high)}`);
  if (!cfg.maxOrbRange && !cfg.maxOrbPct) add('Narrow enough', 'off', 'No cap is set'); else if (building) add('Narrow enough', 'wait', 'Known when the range locks'); else add('Narrow enough', wide ? 'no' : 'ok', `${(100 * width / open).toFixed(2)}% of the price, at most ${cap}`);
  add('A close outside it', side ? 'ok' : late ? 'no' : 'wait', side ? `${side === 'LONG' ? 'Above the high' : 'Below the low'} at ${hhmm(r.entryMin + BAR)}` : building ? `From ${hhmm(cfg.breakoutStart)} to ${hhmm(cutoff)}` : late ? `None by ${hhmm(cutoff)}` : now > orb.high || now < orb.low ? `The price is ${now > orb.high ? 'above' : 'below'} it now. The bar has to close there` : `Above ${price(orb.high)} (${signed(share(orb.high, now))}) or below ${price(orb.low)} (${signed(share(orb.low, now))}), by ${hhmm(cutoff)}`);
  add('The right side', !cfg.direction ? 'off' : !side ? 'wait' : side === cfg.direction ? 'ok' : 'no', !cfg.direction ? 'Both sides are taken' : `${cfg.direction === 'SHORT' ? 'Short' : 'Long'} breakouts only`);
  const news = newsOn(date); if (news.length || cfg.skipNews) add('News', !cfg.skipNews || !known(date) ? 'off' : news.length ? 'no' : 'ok', !known(date) ? 'The days of news are not known this far ahead' : news.length ? `${newsText(news)}${cfg.skipNews ? '. The rules skip such a day' : ', no rule is set'}` : 'None today');
  if (cfg.prior) { const no = early || (side && against(cfg.prior, facts, side)); add('The day before', no ? 'no' : side || !Object.values(cfg.prior).some(v => v === 'with' || v === 'against') ? 'ok' : 'wait', `${words(cfg.prior).map(t => t[0].toUpperCase() + t.slice(1)).join('. ')}. ${told(facts) || 'The days before are not known'}`.replace(/\.$/, '')); }
  const limit = Number.isFinite(cfg.chopThreshold), rule = [limit && `at most ${big(cfg.chopThreshold)}`, cfg.directionalGex && 'short below zero, long above'].filter(Boolean).join(', ');
  if (!gamma) add('Gamma', 'off', rule ? 'No reading for this day, so its rule is off' : 'No reading for this day');
  else add('Gamma', !rule ? 'off' : r?.result === 'GEX_FILTERED' || (side && cfg.directionalGex && (side === 'LONG' ? gamma.net < 0 : gamma.net > 0)) ? 'no' : (limit && gamma.net > cfg.chopThreshold) ? 'no' : side || !cfg.directionalGex ? 'ok' : 'wait', `${big(gamma.net)} before the open${rule ? `, ${rule}` : ', no rule is set'}`);
  return out;
}
