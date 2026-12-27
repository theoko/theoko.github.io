// What the days themselves do, whatever a rule makes of them: when the highest and the lowest price come, which half hour moves most, how often a gap closes. Next to it the same days with a coin that turns every bar up or down, because much that looks like a habit of the market is one of any price that wanders. No DOM.
import { rng } from './data.js';

const OPEN = 570, SLOT = 30, SLOTS = 13, HALF = OPEN + SLOT, HOUR = OPEN + 60, LAST = 900;
/** Further back than this the session before is not "the day before" any more, as in prior.js. */
const APART = 5, number = iso => Date.parse(iso + 'T00:00:00Z') / 864e5, mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null), sign = (a, b) => Math.sign(b - a);
/** A gap smaller than this share of the price is left out: the price crosses it by itself in the first minutes. */
export const GAP = 0.001;
/** Part of the day's range, from either end, in which a close counts as near it. */
export const NEAR = 0.2;

/** A whole session: it begins at the open, ends near the close and has enough bars for its half hours. */
const whole = bars => bars.length >= SLOTS && bars[0].min <= OPEN + 5 && bars.at(-1).min >= LAST + 15;
function ends(bars) {
  let hi = bars[0], lo = bars[0]; for (const b of bars) { if (b.h > hi.h) hi = b; if (b.l < lo.l) lo = b; }
  return { o: bars[0].o, c: bars.at(-1).c, h: hi.h, l: lo.l, hiAt: hi.min, loAt: lo.min };
}
/** Every bar of the day turned over or not by `coin`, as in a mirror: how far it goes stays, which way it goes is chance. The first price stays too. */
export function turned(bars, coin) {
  let p = bars[0].o, was = bars[0].o; const out = [];
  for (const b of bars) {
    const flip = coin() < 0.5, k = (from, to) => (flip ? from / to : to / from), o = p * k(was, b.o), c = o * k(b.o, b.c), x = o * k(b.o, b.h), y = o * k(b.o, b.l);
    out.push({ min: b.min, o, c, h: Math.max(x, y), l: Math.min(x, y) }); p = c; was = b.c;
  }
  return out;
}

/** The habits that are counted: true or false for a day, null for a day that cannot tell. `mins` is the length of the opening range, `last` the ends of the day before and `run` the way that day went. */
function traits(bars, e, mins, last) {
  const at = min => { let c = null; for (const b of bars) { if (b.min >= min) break; c = b.c; } return c; }, edge = OPEN + mins, first = at(edge), late = at(LAST), way = sign(e.o, e.c), start = sign(e.o, first), same = (a, b) => (a && b ? a === b : null);
  let top = -Infinity, low = Infinity, up = false, down = false, broke = 0, back = false, home = false, met = null; const gap = last && e.o / last.c - 1, open = gap != null && Math.abs(gap) >= GAP;
  for (const b of bars) {
    if (open && !met && (gap > 0 ? b.l <= last.c : b.h >= last.c)) met = b;
    if (b.min < edge) { top = Math.max(top, b.h); low = Math.min(low, b.l); continue; }
    if (b.h > top) up = true; if (b.l < low) down = true; if (b.l <= e.o && b.h >= e.o) home = true;
    if (!broke) broke = b.c > top ? 1 : b.c < low ? -1 : 0; else if (broke > 0 ? b.c <= top : b.c >= low) back = true;
  }
  const place = e.h > e.l ? (e.c - e.l) / (e.h - e.l) : null, over = last && e.h > last.h, under = last && e.l < last.l;
  return {
    up: way ? way > 0 : null, first: same(start, way), rest: same(start, sign(first, e.c)), last: same(sign(e.o, late), sign(late, e.c)), home,
    high: e.hiAt < HOUR, low: e.loAt < HOUR, early: e.hiAt < HOUR || e.loAt < HOUR, end: place == null ? null : place >= 1 - NEAR || place <= NEAR,
    both: up && down, none: !up && !down, fail: broke ? back : null, held: broke ? (broke > 0 ? e.c > top : e.c < low) : null,
    fill: open ? !!met : null, over: last ? over : null, under: last ? under : null, inside: last ? !over && !under : null, outside: last ? over && under : null, again: last ? same(last.way, way) : null,
  };
}
/** Chance leaves this many standard deviations about once in 370 times, so that with all the habits below hardly one of them does (5 of 100 cases). */
const FAR = 3, band = (p, n) => { const half = FAR * Math.sqrt(p * (1 - p) / n); return [Math.max(0, p - half), Math.min(1, p + half)]; };
/** The keys of the habits in the order of the page. */
export const KEYS = ['up', 'first', 'rest', 'last', 'again', 'early', 'high', 'low', 'home', 'end', 'both', 'none', 'fail', 'held', 'fill', 'over', 'under', 'inside', 'outside'];

const kept = new WeakMap(), tries = n => Math.min(40, Math.max(6, Math.ceil(12000 / Math.max(n, 1))));
/**
 * What the days did: { n, from, to, traits: { key: { p, n, coin, band, real } }, slots, opening, size, night, rows, week }. `coin` is the same share on the same days with a coin for every bar, `band` how far from it so many days get by chance, and `real` tells whether these days are outside of it.
 * `mins` is the length of the opening range. Kept for as long as the prices are. Null with fewer than 20 whole sessions.
 */
export function habits(days, mins = 15) {
  const had = kept.get(days) || new Map(); if (had.has(mins)) return had.get(mins); kept.set(days, had);
  const list = []; let last = null;
  for (const [date, bars] of days) { if (!whole(bars)) continue; const e = ends(bars), no = number(date), near = last && no - last.no <= APART ? last : null; list.push({ date, bars, e, last: near }); last = { ...e, no, way: sign(e.o, e.c) }; }
  const out = list.length < 20 ? null : { n: list.length, from: list[0].date, to: list.at(-1).date, mins, ...counted(list, mins), opening: opening(list, mins), size: size(list), night: night(list), rows: streaks(list), week: week(list) }; had.set(mins, out); return out;
}
function counted(list, mins) {
  const sum = () => ({ yes: Object.fromEntries(KEYS.map(k => [k, 0])), all: Object.fromEntries(KEYS.map(k => [k, 0])), hi: Array(SLOTS).fill(0), lo: Array(SLOTS).fill(0) }), real = sum(), coin = sum(), slot = min => Math.min(SLOTS - 1, Math.max(0, Math.floor((min - OPEN) / SLOT))), toss = rng(11), times = tries(list.length);
  const add = (s, bars, e, last) => { const t = traits(bars, e, mins, last); for (const k of KEYS) if (t[k] != null) { s.all[k]++; if (t[k]) s.yes[k]++; } s.hi[slot(e.hiAt)]++; s.lo[slot(e.loAt)]++; };
  const wide = Array.from({ length: SLOTS }, () => []), rose = Array(SLOTS).fill(0), moved = Array(SLOTS).fill(0);
  for (const { bars, e, last } of list) {
    add(real, bars, e, last); for (let i = 0; i < times; i++) { const b = turned(bars, toss); add(coin, b, ends(b), last); }
    const parts = Array.from({ length: SLOTS }, () => []); for (const b of bars) parts[slot(b.min)].push(b);
    parts.forEach((l, i) => { if (!l.length) return; const x = ends(l); wide[i].push((x.h - x.l) / x.o); if (x.c !== x.o) { moved[i]++; if (x.c > x.o) rose[i]++; } });
  }
  return {
    traits: Object.fromEntries(KEYS.map(k => { const n = real.all[k], p = n ? real.yes[k] / n : null, by = coin.all[k] ? coin.yes[k] / coin.all[k] : null, room = n && by != null ? band(by, n) : null; return [k, { p, n, coin: by, band: room, real: n >= 20 && !!room && (p < room[0] || p > room[1]) }]; })),
    slots: wide.map((l, i) => ({ min: OPEN + i * SLOT, wide: mean(l), high: real.hi[i] / list.length, low: real.lo[i] / list.length, coin: (coin.hi[i] + coin.lo[i]) / (2 * list.length * times), rose: moved[i] ? rose[i] / moved[i] : null, n: l.length })),
  };
}
/** The opening range itself: how wide it is, how much of the day's way that is, and on which side the price closed outside of it first. */
function opening(list, mins) {
  const wide = [], part = [], broke = { up: 0, down: 0, none: 0 }, edge = OPEN + mins; let most = { v: 0 };
  for (const { date, bars, e } of list) {
    let hi = -Infinity, lo = Infinity, way = 'none'; for (const b of bars) { if (b.min < edge) { hi = Math.max(hi, b.h); lo = Math.min(lo, b.l); } else if (b.c > hi || b.c < lo) { way = b.c > hi ? 'up' : 'down'; break; } }
    const v = (hi - lo) / e.o; wide.push(v); if (e.h > e.l) part.push((hi - lo) / (e.h - e.l)); if (v > most.v) most = { v, date }; broke[way]++;
  }
  return { mean: mean(wide), last14: mean(wide.slice(-14)), part: mean(part), most, ...broke };
}
/** How far a day goes. `true14` is the average true range of the last 14 days, which also counts the way from the last close. */
function size(list) {
  const wide = list.map(d => (d.e.h - d.e.l) / d.e.o), full = list.map(d => (d.last ? Math.max(d.e.h, d.last.c) - Math.min(d.e.l, d.last.c) : d.e.h - d.e.l)), way = list.map(d => Math.abs(d.e.c / d.e.o - 1)), i = wide.indexOf(Math.max(...wide)), sorted = [...wide].sort((a, b) => a - b), tail = full.slice(-14), price = list.at(-1).e.c;
  return { mean: mean(wide), mid: (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.ceil((sorted.length - 1) / 2)]) / 2, way: mean(way), most: { v: wide[i], date: list[i].date }, last14: mean(wide.slice(-14)), true14: mean(tail) / price, points14: mean(tail) };
}
/** What came while the exchange was shut and what came while it was open, both compounded, over the days whose day before is here. */
function night(list) {
  const l = list.filter(d => d.last), sum = f => Math.expm1(l.reduce((s, d) => s + Math.log(f(d)), 0)), up = f => l.filter(d => f(d) > 1).length / l.length, shut = d => d.e.o / d.last.c, open = d => d.e.c / d.e.o; if (!l.length) return null;
  const part = f => { const v = l.map(d => f(d) - 1), m = mean(v), sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(v.length - 1, 1)); return { total: sum(f), up: up(f), mean: m, sd, far: sd > 0 ? Math.abs(m) / (sd / Math.sqrt(v.length)) : 0 }; };
  return { n: l.length, shut: part(shut), open: part(open) };
}
/** Days in a row: the longest of each kind with its last day, and what the next day did after at least `k` of them. */
function streaks(list) {
  const best = { up: { n: 0 }, down: { n: 0 } }, after = {}; let way = 0, n = 0, prev = 0;
  for (const d of list) {
    const now = sign(d.e.o, d.e.c); if (!d.last) { way = 0; n = 0; }
    if (way && now) for (let k = 1; k <= Math.min(n, 9); k++) { const x = after[`${way > 0 ? 'up' : 'down'}${k}`] ||= { n: 0, up: 0 }; x.n++; if (now > 0) x.up++; }
    n = now && now === way ? n + 1 : now ? 1 : 0; way = now; const b = best[now > 0 ? 'up' : 'down']; if (now && n > b.n) Object.assign(b, { n, date: d.date });
    prev = now;
  }
  return { ...best, after, now: { way: prev, n } };
}
/** Monday to Friday: how often each rose, how far it went from the open to the close and between its ends. */
function week(list) {
  return [1, 2, 3, 4, 5].map(k => { const l = list.filter(d => new Date(d.date + 'T12:00Z').getUTCDay() === k), v = l.map(d => d.e.c / d.e.o - 1), m = mean(v), sd = v.length > 1 ? Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)) : 0; return { day: k - 1, n: l.length, up: l.length ? v.filter(x => x > 0).length / l.length : null, mean: m, far: sd > 0 ? Math.abs(m) / (sd / Math.sqrt(v.length)) : 0, wide: mean(l.map(d => (d.e.h - d.e.l) / d.e.o)) }; });
}
