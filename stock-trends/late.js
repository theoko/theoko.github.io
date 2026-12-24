// Trades of House members that were already old when they were reported. The law allows 45 days, and now and then one report brings up years at once. Such trades say nothing about what members buy now. No DOM.
export const OLD = 90;
/** Days between a trade and its report, or null when the report gives no day for the trade or one that comes after the report itself. */
export function lag(t) { const n = t.date && t.filed ? Math.round((Date.parse(t.filed) - Date.parse(t.date)) / 864e5) : null; return n == null || Number.isNaN(n) || n < 0 ? null : n; }
/** Whether a trade counts for what members do now: reported within 90 days, or without a day that says otherwise. */
export const timely = t => !(lag(t) > OLD);
/** The old trades of a list and the report with the most of them: { n, first: the day of the oldest, top: { name, filed, url, n } }. null when there is none. */
export function oldOnes(trades) {
  const l = trades.filter(t => lag(t) > OLD); if (!l.length) return null; const by = new Map(); for (const t of l) { const k = `${t.name}|${t.filed}`, g = by.get(k) || { name: t.name, filed: t.filed, url: t.url, n: 0 }; g.n++; by.set(k, g); }
  return { n: l.length, first: l.reduce((a, t) => (t.date < a ? t.date : a), l[0].date), top: [...by.values()].sort((a, b) => b.n - a.n)[0] };
}
const num = n => n.toLocaleString('en-US'), month = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
/** The same in words: "2,857 of them had been made more than 90 days before, 2,852 of these in one report by Sam Sample, back to August 2019." */
export function oldWords(trades) {
  const o = oldOnes(trades); if (!o) return ''; const whole = o.n === o.top.n, much = o.n > 1 && o.top.n > o.n / 2;
  return `${o.n === trades.length ? (o.n === 1 ? 'It' : 'All of them') : `${num(o.n)} of them`} had been made more than ${OLD} days before${much ? `, ${whole ? 'all' : num(o.top.n)} of these in one report by ${o.top.name}` : ''}, back to ${month(o.first)}.`;
}
