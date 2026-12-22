// What all U.S. shares cost, measured against the economy and against what companies earn, from the Financial Accounts of the Federal Reserve (Z.1). No DOM and no network here: the collector and the page both use it.
/** The series that the page needs, by their codes in the Financial Accounts. */
export const SERIES = { shares: 'LM883164115.Q', gdp: 'FU086902005.Q', worth: 'LM103164105.Q', profit: 'FA106060005.Q', tax: 'FA106231005.Q' };
const YEARS = 10, SPAN = 4 * YEARS, sum = l => l.reduce((s, x) => s + x, 0), nextQuarter = q => (q.endsWith('4') ? `${+q.slice(0, 4) + 1}-Q1` : q.slice(0, 6) + (+q[6] + 1));
/** One series of a table of the release: a date column like 1952:Q1, a column for each series, ND where nothing is known. The oldest years have one row, a fourth quarter that holds the whole year, and are left out. */
export function column(csv, code) {
  const [head, ...rows] = csv.trim().split(/\r?\n/).map(l => l.split(',').map(x => x.replace(/"/g, ''))), at = head.indexOf(code), out = new Map(); if (at < 1) return out;
  for (const r of rows) { const m = r[0].match(/^(\d{4}):Q([1-4])$/), v = Number(r[at]); if (m && r[at] !== '' && Number.isFinite(v)) out.set(`${m[1]}-Q${m[2]}`, v); }
  for (const q of [...out.keys()]) if (q.endsWith('4') && !out.has(q.slice(0, 6) + 3)) out.delete(q); return out;
}
/** [quarter, public shares, GDP of the last four quarters, all shares of nonfinancial companies, their yearly profit after tax], in billions of dollars. The release counts GDP in millions for each quarter. It starts where every quarter is known. */
export function rowsOf(s) {
  const out = [], bn = v => Math.round(v / 1000);
  for (const q of [...s.shares.keys()].sort()) {
    const year = [q]; while (year.length < 4) { const [y, n] = [+year[0].slice(0, 4), +year[0][6]]; year.unshift(n > 1 ? `${y}-Q${n - 1}` : `${y - 1}-Q4`); }
    if (!year.every(k => s.gdp.has(k)) || ![s.worth, s.profit, s.tax].every(m => m.has(q))) { out.length = 0; continue; } if (out.length && nextQuarter(out.at(-1)[0]) !== q) out.length = 0;
    out.push([q, bn(s.shares.get(q)), bn(sum(year.map(k => s.gdp.get(k)))), bn(s.worth.get(q)), bn(s.profit.get(q) - s.tax.get(q))]);
  }
  return out;
}
/** For each quarter: shares against GDP, the price of a year of profits at the share of GDP they had over ten years, and how the value of all public shares grew each year over the ten years after it. */
export function history(rows) {
  return rows.map(([q, shares, gdp, worth], i) => {
    const past = rows.slice(i - SPAN + 1, i + 1), part = i >= SPAN - 1 ? sum(past.map(r => r[4] / r[2])) / SPAN : null, then = rows[i + SPAN];
    return { q, ratio: shares / gdp, years: part > 0 ? worth / (part * gdp) : null, after: then ? (then[1] / shares) ** (1 / YEARS) - 1 : null };
  });
}
/** Four equal groups of quarters, from the cheapest to the dearest, with what came after them. */
export function groups(list, n = 4) {
  const l = list.filter(r => r.after != null).sort((a, b) => a.ratio - b.ratio); if (l.length < n * 4) return [];
  return Array.from({ length: n }, (_, k) => { const g = l.slice(Math.round(k * l.length / n), Math.round((k + 1) * l.length / n)), v = g.map(r => r.after).sort((a, b) => a - b); return { from: g[0].ratio, to: g.at(-1).ratio, n: g.length, low: v[0], mid: v[v.length >> 1], high: v.at(-1) }; });
}
/** The share of the other quarters in which the value stood lower. */
export const above = (list, key, v) => { const l = list.filter(r => r[key] != null).map(r => r[key]); return l.length < 2 ? null : l.filter(x => x < v).length / (l.length - 1); };
export const endOf = q => new Date(Date.UTC(+q.slice(0, 4), +q[6] * 3, 0)).toISOString().slice(0, 10);
/** Where the last ratio stands today when all shares moved like the S&P 500 since the end of that quarter. `closes` holds [day, close]. Null when the closes do not reach back that far. */
export function today(last, closes = []) { const end = endOf(last.q), then = closes.filter(c => c[0] <= end).at(-1), now = closes.at(-1); if (!then || !now || now[0] <= end || Date.parse(end) - Date.parse(then[0]) > 6 * 864e5) return null; const move = now[1] / then[1]; return { day: now[0], move: move - 1, ratio: last.ratio * move }; }
