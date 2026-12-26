// The yield curve: what the U.S. government pays for each length of time, from the daily table of the Treasury, and what came after the times when ten years paid less than two.
// Pure functions: the collector, the page and the tests share them.

/** The lengths that the page draws, from one month to thirty years. The table has had some of them only since 2001. */
export const TERMS = ['1 Mo', '2 Mo', '3 Mo', '6 Mo', '1 Yr', '2 Yr', '3 Yr', '5 Yr', '7 Yr', '10 Yr', '20 Yr', '30 Yr'];
const TWO = TERMS.indexOf('2 Yr'), TEN = TERMS.indexOf('10 Yr'), r2 = x => Math.round(x * 100) / 100, LATER = 36;
const at = m => +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1, name = n => `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`;
/** The month n months after another one: 2026-11 and 2 is 2027-01. */
export const plus = (m, n) => name(at(m) + n);

/** The table of the Treasury: [day, percent for each of TERMS or null], the oldest day first. The columns are found by their names, because their number has grown over the years. */
export function daysOf(csv) {
  const [head, ...rows] = csv.trim().split(/\r?\n/).map(l => l.split(',').map(x => x.replace(/"/g, '').trim())), col = TERMS.map(t => head.indexOf(t)); if (head[0] !== 'Date' || col[TWO] < 0 || col[TEN] < 0) throw new Error('the table has other columns');
  return rows.flatMap(r => { const d = r[0].match(/^(\d\d)\/(\d\d)\/(\d{4})$/); return d ? [[`${d[3]}-${d[1]}-${d[2]}`, col.map(c => (c > 0 && r[c] !== '' && Number.isFinite(+r[c]) ? +r[c] : null))]] : []; }).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}
/** What the page reads: the last day, the last day at least a year before it, and for each month the average of ten years minus two. The running month counts from its tenth day on. */
export function curveOf(days) {
  const l = days.filter(([, v]) => v[TWO] != null && v[TEN] != null), now = l.at(-1); if (!now) return null; const year = `${+now[0].slice(0, 4) - 1}${now[0].slice(4)}`, by = new Map();
  for (const [d, v] of l) { const x = by.get(d.slice(0, 7)) || by.set(d.slice(0, 7), [0, 0]).get(d.slice(0, 7)); x[0] += v[TEN] - v[TWO]; x[1]++; }
  return { now, ago: l.findLast(([d]) => d <= year) || null, gaps: [...by].filter(([, x]) => x[1] >= 10).map(([m, x]) => [m, r2(x[0] / x[1])]) };
}
export const read = ([day, v]) => ({ day, bill: v[TERMS.indexOf('3 Mo')], two: v[TWO], ten: v[TEN] });

/** The times when ten years paid less than two. One that comes back within a year is the same one. Each has its first and last month below zero, how many months were below, and the lowest. */
export function dips(gaps) {
  const out = []; for (const [m, v] of gaps) { if (v >= 0) continue; const old = out.at(-1); if (old && at(m) - at(old.to) <= 12) { old.to = m; old.n++; old.low = Math.min(old.low, v); } else out.push({ from: m, to: m, n: 1, low: v }); } return out;
}
/** Unemployment in a month and its highest rate in the three years after. whole: all three years are known. jobs: Map month → percent. */
export function climb(jobs, m) {
  const v = jobs.get(m); if (v == null) return null; const later = Array.from({ length: LATER }, (_, i) => jobs.get(plus(m, i + 1))).filter(x => x != null); return later.length ? { now: v, high: Math.max(...later), whole: jobs.has(plus(m, LATER)) } : null;
}
/** How much the value of all public shares changed in the two years after the quarter of a month. shares: [[quarter, value]]. */
export function twoYears(shares, m) { const i = shares.findIndex(([q]) => q === `${m.slice(0, 4)}-Q${Math.ceil(+m.slice(5, 7) / 3)}`), b = shares[i + 8]; return i < 0 || !b ? null : b[1] / shares[i][1] - 1; }
/** The averages of these two numbers over some months, or over all of them to see what is usual. Months with less than three years behind them do not count for unemployment. */
export function usual(gaps, jobs, shares) {
  const mean = l => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : null), c = gaps.map(([m]) => climb(jobs, m)).filter(x => x?.whole), g = gaps.map(([m]) => twoYears(shares, m)).filter(x => x != null); return { climb: mean(c.map(x => x.high - x.now)), shares: mean(g) };
}
/** The last weekday whose yields the Treasury should have printed: it does so from about half past three in New York. */
export function expected(now = Date.now()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  let t = Date.parse(`${p.year}-${p.month}-${p.day}T12:00Z`) - (`${p.hour}:${p.minute}` < '15:30' ? 864e5 : 0);
  while (new Date(t).getUTCDay() % 6 === 0) t -= 864e5;
  return new Date(t).toISOString().slice(0, 10);
}
