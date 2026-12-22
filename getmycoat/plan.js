// How many people the desk needs on a night: the page plays the night many times, coat by coat, and counts how long people wait. No DOM here.
import { median } from './nights.js';
const MIN = 6e4, BLOCK = 30, MOST = 12;
/** What is known about a night before it has happened. come and go: within how many minutes nine in ten arrive and leave. after: people leave after the end, as from a show, and not before it. */
export const KINDS = { show: { come: 60, go: 20, after: true, length: 180 }, club: { come: 150, go: 90, after: false, length: 360 } };
export const SPEED = { in: 25, out: 20 };
/** The same luck every time, so that the same plan gives the same answer. */
const dice = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** A moment between 0 and w, most often around p. */
const peak = (r, w, p) => (r < p ? w * Math.sqrt(r * p) : w * (1 - Math.sqrt((1 - r) * (1 - p))));
/** One coat of a made-up night: when it comes and when it goes, in minutes after the doors open. */
function visit({ come, go, after, length }, r) {
  const i = r() < 0.9 ? peak(r(), Math.min(come, length), 0.5) : Math.min(come, length) + r() * Math.max(0, length * 0.6 - come), late = after ? length + peak(r(), go, 0.25) : Math.max(0, length - go) + peak(r(), Math.min(go, length), 0.75);
  return [i, Math.max(i + 5, r() < 0.9 ? late : i + r() * Math.max(5, (after ? length : length - go) - i))];
}
/** Earlier nights as pairs of [came, went], in minutes after the first coat of each. A coat nobody fetched stays out of the line. */
export const past = nights => nights.map(n => { const first = Math.min(...n.items.map(i => i.in)); return n.items.map(i => [(i.in - first) / MIN, i.out ? (i.out - first) / MIN : null]).filter(([, o]) => o == null || o < 16 * 60); }).filter(l => l.length >= 10);
/** One night: every handing over in the order in which people come to the desk. Each takes about as long as the speed says, some half as long and some one and a half times. */
function night(o, seed) {
  const r = dice(seed), own = o.past?.length ? o.past[Math.floor(r() * o.past.length)] : null, l = []; let on = [];
  for (let n = 0; n < o.coats; n++) { const [a, b] = own ? own[Math.floor(r() * own.length)].map(x => (x == null ? null : Math.max(0, x + (r() - 0.5) * 4))) : visit(o, r); l.push([a, o.in * (0.5 + r()) / 60, 0]); on.push([a, 1]); if (b != null) { const out = Math.max(b, a + 1); l.push([out, o.out * (0.5 + r()) / 60, 1]); on.push([out, -1]); } }
  on.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let k = 0, top = 0; for (const [, d] of on) { k += d; if (k > top) top = k; } return { jobs: l.sort((a, b) => a[0] - b[0]), top };
}
/** Plays one night with the people of each half hour. Returns how long every job waited. */
function play(jobs, staff, until = Infinity) {
  const free = new Float64Array(MOST), at = t => staff[Math.min(staff.length - 1, Math.floor(t / BLOCK))], waits = new Float64Array(jobs.length);
  for (let n = 0; n < jobs.length && jobs[n][0] < until; n++) { const [t, work] = jobs[n]; let best = Infinity, who = 0; for (let j = 0; j < MOST; j++) { let s = Math.max(free[j], t); while (j >= at(s)) { const next = (Math.floor(s / BLOCK) + 1) * BLOCK; if (next > staff.length * BLOCK) { s = Infinity; break; } s = next; } if (s < best) { best = s; who = j; } if (best === t) break; } if (best === Infinity) { best = t + 999; } else free[who] = best + work; waits[n] = best - t; }
  return waits;
}
const most = (l, q) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0; };
/** People at the desk for each half hour, as few as keep the wait within `limit` minutes on nine nights in ten, and what that night looks like.
 * o: { coats, in, out (seconds for a coat), limit, and either past or come, go, after, length }. */
export function plan(o) {
  const runs = Math.max(20, Math.min(60, Math.round(1.2e4 / o.coats))), nights = Array.from({ length: runs }, (_, i) => night(o, 1000 + i * 7919)), end = Math.max(...nights.map(n => n.jobs.at(-1)[0])), blocks = Math.ceil((end + 1) / BLOCK) + 1, staff = Array(blocks).fill(MOST);
  const longest = (staff, b) => most(nights.map(n => { const w = play(n.jobs, staff, b == null ? Infinity : (b + 1) * BLOCK); let m = 0; for (let i = 0; i < w.length; i++) { const x = Math.floor(n.jobs[i][0] / BLOCK); if ((b == null || x === b) && w[i] > m) m = w[i]; } return m; }), 0.9);
  // From the start of the night to its end: the fewest people for this half hour, with plenty of them later on.
  for (let b = 0; b < blocks; b++) { let low = 1, high = MOST; while (low < high) { staff[b] = low < 4 ? low : (low + high) >> 1; if (longest(staff, b) <= o.limit) high = staff[b]; else low = staff[b] + 1; } staff[b] = low; }
  // Nobody goes home for half an hour, so a short dip between two busier times is filled.
  for (let b = 1; b < blocks - 1; b++) for (const w of [1, 2]) { const next = Math.min(blocks - 1, b + w), low = Math.min(staff[b - 1], staff[next]); if (low > staff[b]) for (let x = b; x < next; x++) staff[x] = Math.max(staff[x], low); }
  const shifts = []; for (let b = 0; b < blocks - 1; b++) { const s = shifts.at(-1); if (s && s.people === staff[b]) s.to += BLOCK; else shifts.push({ from: b * BLOCK, to: (b + 1) * BLOCK, people: staff[b] }); }
  const top = Math.max(...staff), few = staff.map(k => (k === top && top > 1 ? k - 1 : k)), out = { shifts, people: top, hours: shifts.reduce((n, s) => n + s.people * (s.to - s.from) / 60, 0), wait: longest(staff), fewer: top > 1 ? longest(few) : null, one: top > 2 ? longest(staff.map(() => 1)) : null, hang: Math.round(most(nights.map(n => n.top), 0.9)), runs, enough: longest(staff) <= o.limit };
  return { ...out, line: line(nights, staff), short: top > 1 ? line(nights, few) : null };
}
/** How many people stand in line every ten minutes, on a night that is worse than nine others. */
function line(nights, staff) {
  const step = 10, n = (staff.length - 1) * BLOCK / step + 1, all = nights.map(x => { const w = play(x.jobs, staff), d = new Int32Array(n + 2); x.jobs.forEach(([t], i) => { const a = Math.ceil(t / step), b = Math.ceil((t + w[i]) / step); if (b > a) { d[Math.min(a, n)]++; d[Math.min(b, n + 1)]--; } }); let k = 0; return Array.from({ length: n }, (_, i) => (k += d[i])); }); return Array.from({ length: n }, (_, i) => ({ t: i * step, n: most(all.map(x => x[i]), 0.9) }));
}
/** The desk's own speed: the middle time from one coat to the next in the fastest quarter of an hour of each night. null when no night had ten coats in one. */
export function pace(nights) {
  const one = side => { const l = nights.map(n => { const t = n.items.map(i => i[side]).filter(Number.isFinite).sort((a, b) => a - b); let best = 0, at = 0; for (let a = 0, b = 0; b < t.length; b++) { while (t[b] - t[a] >= 15 * MIN) a++; if (b - a + 1 > best) { best = b - a + 1; at = a; } } return best >= 10 ? (t[at + best - 1] - t[at]) / 1000 / (best - 1) : null; }).filter(x => x != null); return l.length ? Math.round(median(l)) : null; };
  return { in: one('in'), out: one('out') };
}
