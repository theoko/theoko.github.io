// The yield curve: what the U.S. government pays for ten years next to what it pays for two, day by day and month by month.
// Pure functions: the collector, the page and the tests share them.

/** Where the collector finds the yields: series of release H.15 of the Federal Reserve, through DBnomics. */
export const SERIES = { two: 'RIFLGFCY02_N.B', ten: 'RIFLGFCY10_N.B', bill: 'RIFLGFCM03_N.B' };
const r2 = x => Math.round(x * 100) / 100, months = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + +b.slice(5, 7) - +a.slice(5, 7);

/**
 * The file that the page reads. s: { two, ten, bill }, each a Map day → percent.
 * now and ago hold the last day that all three have, and the last such day of a year before. rows: [month, average gap of ten and two years], for months with at least ten days.
 */
export function curveOf(s) {
  const days = [...s.ten.keys()].filter(d => s.two.has(d)).sort(), all = days.filter(d => s.bill.has(d)), at = d => d && { day: d, two: s.two.get(d), ten: s.ten.get(d), bill: s.bill.get(d) }, last = all.at(-1); if (!last) return null;
  const by = new Map(); for (const d of days) { const m = d.slice(0, 7), x = by.get(m) || by.set(m, [0, 0]).get(m); x[0] += s.ten.get(d) - s.two.get(d); x[1]++; }
  const year = `${+last.slice(0, 4) - 1}${last.slice(4)}`; return { now: at(last), ago: at(all.findLast(d => d <= year)) || null, rows: [...by].filter(([, x]) => x[1] >= 10).map(([m, x]) => [m, r2(x[0] / x[1])]) };
}

/** The times when ten years paid less than two. A pause of under a year does not start a new one. Each has its first and last month below zero, how many months were below, and the lowest. */
export function dips(rows) {
  const out = []; for (const [m, v] of rows) { if (v >= 0) continue; const old = out.at(-1); if (old && months(old.to, m) <= 12) { old.to = m; old.n++; if (v < old.low) old.low = v; } else out.push({ from: m, to: m, n: 1, low: v }); } return out;
}

/** Each dip with the recession that came next, and how many months after the first month below zero it began. recessions: [peak, trough] as months; a recession begins the month after its peak. A dip that began inside a recession or has no recession after it gets null. */
export function followed(list, recessions) {
  return list.map((d, i) => { const r = recessions.find(([p]) => months(d.from, p) >= 0), next = list[i + 1]; return { ...d, start: r && !(next && months(next.from, r[0]) >= 0) ? r[0] : null, lag: r && !(next && months(next.from, r[0]) >= 0) ? months(d.from, r[0]) : null }; });
}
