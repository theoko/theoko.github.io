// How far the price goes in one session, next to how far options expected it to go. Pure functions, so tests can import them.
/** From 9:30 to 4:00, as a share of a year in which the market never closes. */
export const SESSION = 6.5 / 8760;
/** The average distance of a bell curve is this part of its standard deviation. It is also what a straddle at the money costs. */
export const HALF = Math.sqrt(2 / Math.PI);
export const expected = (vol, share = SESSION) => vol / 100 * Math.sqrt(share);
const mean = l => l.reduce((s, x) => s + x, 0) / l.length;
const cdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = 0.3989422804014327 * Math.exp(-x * x / 2) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
/** How often a bell curve ends within z of its middle, and how often a price that wanders has gone further than z at some moment. */
export const inside = z => 2 * cdf(z) - 1;
export const touched = z => { let s = 0; for (let k = 0; k < 40; k++) s += (k % 2 ? -1 : 1) / (2 * k + 1) * Math.exp(-((2 * k + 1) ** 2) * Math.PI ** 2 / (8 * z * z)); return 1 - 4 / Math.PI * s; };

/** One row for each session that has its first bar, a bar after 3 PM and a reading. move: from the open to the close, far: the furthest point on either side, both as shares of the open. z and reach: the same two in expected moves. */
export function moves(days, vols) {
  const out = []; for (const [date, bars] of days) {
    const day = bars.filter(b => b.min >= 570 && b.min < 960), a = day[0], b = day.at(-1), vol = vols.get(date); if (!(vol > 0) || a?.min !== 570 || b.min < 900) continue;
    const sigma = expected(vol), move = b.c / a.o - 1, far = Math.max(...day.map(x => x.h)) / a.o - 1, deep = 1 - Math.min(...day.map(x => x.l)) / a.o, most = Math.max(far, deep); out.push({ date, vol, sigma, move, far: most, z: move / sigma, reach: most / sigma });
  } return out;
}
/** The same for whole days, midnight to midnight UTC, with the last reading of an earlier day. `candles` are rows of [ms, o, h, l, c]. */
export function whole(candles, vols) {
  const known = [...vols.keys()].sort(), out = []; let i = 0; for (const [t, o, hi, lo, c] of candles) {
    const date = new Date(t).toISOString().slice(0, 10); while (i < known.length && known[i] < date) i++; if (!i || Date.parse(date) - Date.parse(known[i - 1]) > 4 * 864e5) continue; const vol = vols.get(known[i - 1]), sigma = expected(vol, 1 / 365), move = c / o - 1, far = Math.max(hi / o - 1, 1 - lo / o); out.push({ date, vol, sigma, move, far, z: move / sigma, reach: far / sigma });
  } return out;
}
/** The part of a day's movement, as squared distance, that fell into the session, over the days that both lists hold. A price that moves evenly gives 6.5 of 24 hours. */
export function held(rows, days) { const by = new Map(days.map(d => [d.date, d])), both = rows.filter(r => by.has(r.date)); return both.length < 20 ? null : { n: both.length, part: both.reduce((s, r) => s + r.move ** 2, 0) / both.reduce((s, r) => s + by.get(r.date).move ** 2, 0) }; }
/** The same sessions when the expected move of a whole day is shared out as the price really moves: `part` of it in the session, in place of 6.5 of 24 hours. */
export const shared = (rows, part) => { const k = Math.sqrt(part / (SESSION * 365)); return rows.map(r => ({ ...r, sigma: r.sigma * k, z: r.z / k, reach: r.reach / k })); };
/** The 95% range of a share, after Wilson, which also holds for few days and for shares near 0 or 1. */
export function wilson(p, n) { const z = 1.96, d = 1 + z * z / n, m = (p + z * z / (2 * n)) / d, e = z / d * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, m - e), Math.min(1, m + e)]; }
/** What the rows say together. in1, in2: closed within one and two expected moves. out: went further than one at some moment. kept: what the seller of a fair straddle kept on average, as a share of the price. size: real distance against the expected one. */
export function sum(rows) {
  const n = rows.length; if (!n) return null; const part = f => rows.filter(f).length / n, kept = rows.map(r => HALF * r.sigma - Math.abs(r.move)), k = mean(kept), sd = n > 1 ? Math.sqrt(kept.reduce((s, x) => s + (x - k) ** 2, 0) / (n - 1)) : 0, in1 = part(r => Math.abs(r.z) <= 1);
  return { n, in1, in1ci: wilson(in1, n), in2: part(r => Math.abs(r.z) <= 2), out: part(r => r.reach > 1), sigma: mean(rows.map(r => r.sigma)), wait: mean(rows.map(r => HALF * r.sigma)), real: mean(rows.map(r => Math.abs(r.move))), size: Math.sqrt(mean(rows.map(r => r.move ** 2)) / mean(rows.map(r => r.sigma ** 2))), kept: k, keptCi: [k - 1.96 * sd / Math.sqrt(n), k + 1.96 * sd / Math.sqrt(n)] };
}
/** Share of the sessions in each step of half an expected move, next to the share a bell curve puts there. The outer steps hold everything beyond them. */
export function shape(rows, edge = 3) {
  const out = []; for (let a = -edge; a < edge; a += 0.5) { const first = a === -edge, last = a + 0.5 === edge; out.push({ from: a, to: a + 0.5, n: rows.filter(r => (first || r.z >= a) && (last || r.z < a + 0.5)).length / (rows.length || 1), bell: (last ? 1 : cdf(a + 0.5)) - (first ? 0 : cdf(a)) }); } return out;
}
export const byYear = rows => [...new Set(rows.map(r => r.date.slice(0, 4)))].sort().map(y => ({ name: y, ...sum(rows.filter(r => r.date.startsWith(y))) }));
/** Three equal groups by the reading of the morning. */
export function byLevel(rows) { const l = [...rows].sort((a, b) => a.vol - b.vol), k = l.length / 3; return l.length < 60 ? [] : ['Calm', 'Middle', 'Wild'].map((name, i) => { const g = l.slice(Math.round(i * k), Math.round((i + 1) * k)); return { name, from: g[0].vol, to: g.at(-1).vol, ...sum(g) }; }); }
/** What part of the session is left at a minute of the New York day: all of it before the open and after the close. */
export const left = min => (min >= 570 && min < 960 ? (960 - min) / 390 : 1);
