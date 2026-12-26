// What could be done with a trade while it is open: a stop that moves, a set hour to leave, no target. Every way gets the same entries. No DOM.
import { DEFAULTS, aims, hhmm, leave } from './engine.js';
import { range } from './range.js';

/** From here on a stop or a target is none at all: that is how the form writes "no stop". */
const NONE = 0.5;
const traded = results => results.filter(r => r.result === 'TRADED'), sum = l => l.reduce((a, b) => a + b, 0), mean = l => (l.length ? sum(l) / l.length : 0);
/** The hours that the page compares, New York time. */
export const HOURS = [660, 720, 780, 840, 900];
/** The first and the last minute that can be asked for: the rule gets in until 10:15 and is out by 15:55. */
export const FIRST = 620, LAST = 950;

/** What a rule risks in a trade, as a share of the price. Without a stop it is half of the way to the target. */
export const risk = cfg => (cfg.stopPct < NONE ? cfg.stopPct : cfg.targetPct < NONE ? cfg.targetPct / 2 : DEFAULTS.stopPct);
/** How far ahead a trade has to be before its stop goes to the entry, when nobody says: as far as it risks, or half of the way to a target that is nearer. */
export const ahead = cfg => (risk(cfg) < cfg.targetPct ? risk(cfg) : cfg.targetPct / 2);
/** The ways that the page compares with the rule: { free } has no target, { even } moves the stop to the entry once the trade is that far ahead, { trail } keeps it that far behind the best price, { out } leaves at that minute. */
export function ways(cfg = DEFAULTS) {
  const r = risk(cfg); return [{ free: true }, ...[0.5, 1, 1.5].map(k => k * r).filter(x => x < cfg.targetPct - 1e-12).map(even => ({ even })), { trail: r }, { trail: r / 2 }, { trail: r, free: true }, ...HOURS.map(out => ({ out }))];
}
const deepest = l => { let c = 0, peak = 0, low = 0; for (const v of l) { c += v; peak = Math.max(peak, c); low = Math.min(low, c - peak); } return low; };
const spread = l => { const m = mean(l); return l.length > 1 ? Math.sqrt(sum(l.map(x => (x - m) ** 2)) / (l.length - 1)) : 0; };

/** What the same entries make in each way. The first row is the rule itself. `more` is what a trade makes on top of the rule, `ci` the 95% range of that, `far` how many standard errors it is away from nothing, and `other` how many trades ended with another result. A way that ends every trade like a row before it is left out. */
export function compare(days, results, cfg = DEFAULTS, list = ways(cfg)) {
  const t = traded(results), cut = Math.ceil(t.length / 2), seen = new Set();
  const made = way => t.map(r => leave(days.get(r.date), r.entryMin, { e: r.entry, long: r.direction === 'LONG', ...aims(r, cfg) }, cfg, way).dollars), own = made(null), rows = [];
  for (const way of [null, ...list]) {
    const d = way ? made(way) : own, key = d.join(); if (seen.has(key) && list.length > 1) continue; seen.add(key);
    const on = d.map((v, i) => v - own[i]), sd = spread(on), more = mean(on);
    rows.push({ way, n: t.length, avg: mean(d), total: sum(d), wins: d.filter(v => v > 0).length, fall: deepest(d), first: mean(d.slice(0, cut)), second: mean(d.slice(cut)), other: on.filter(v => Math.abs(v) > 0.005).length, more, ci: sd > 0 ? range(more, sd, t.length) : null, far: sd > 0 ? Math.abs(more) / (sd / Math.sqrt(t.length)) : 0 });
  }
  return { rows, n: t.length, cut: t[cut]?.date || null };
}
/** What the rows say: the best way besides the rule, how many beat it, whether the best one did so by more than the best of that many does by luck, and what became of the one that led in the first half. */
export function readWays({ rows, n }) {
  const [own, ...others] = rows; if (!others.length) return null;
  const top = key => others.reduce((a, b) => (b[key] > a[key] ? b : a)), best = top('avg'), early = rows.reduce((a, b) => (b.first > a.first ? b : a));
  return { own, best, of: others.length, better: others.filter(x => x.avg > own.avg).length, sure: n >= 20 && best.more > 0 && best.far > 3, early: n > 1 ? early : null };
}

export const share = (v, el) => `${String(+(v * 100).toFixed(3)).replace('.', el ? ',' : '.')}%`;
/** A way in words, as they follow "with": "a stop that follows 0.5% behind the best price". The Greek ones bring their own word for that, because "without" is one of them. */
export function named(way, el = false) {
  const L = (en, gr) => (el ? gr : en), l = [];
  if (way.trail) l.push(L(`a stop that follows ${share(way.trail)} behind the best price`, `με στοπ που ακολουθεί ${share(way.trail, true)} πίσω από την καλύτερη τιμή`));
  if (way.even) l.push(L(`the stop moved to the entry once ${share(way.even)} ahead`, `με το στοπ στην τιμή εισόδου μόλις το κέρδος φτάσει το ${share(way.even, true)}`));
  if (way.out) l.push(L(`an exit at ${hhmm(way.out)}`, `με έξοδο στις ${hhmm(way.out)}`)); if (way.free) l.push(L('no target', 'χωρίς στόχο'));
  return l.join(L(' and ', ' και '));
}
