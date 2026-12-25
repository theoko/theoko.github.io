// What gold, oil, coffee, wheat and other goods cost on the world market, month by month from 1960, out of the “Monthly Prices” sheet of the World Bank's Pink Sheet. No network here.
// The sheet has a row for every month (“2026M11”) and a column for every price, with its name in one row and its unit, such as ($/bbl), in the next.
const COLUMNS = {
  brent: [/^crude oil, brent/, 'bbl'], wti: [/^crude oil, wti/, 'bbl'], gaseu: [/^natural gas, europe/, 'mmbtu'], gasus: [/^natural gas, us/, 'mmbtu'], coal: [/^coal, australian/, 'mt'],
  gold: [/^gold/, 'troy oz'], silver: [/^silver/, 'troy oz'], platinum: [/^platinum/, 'troy oz'], copper: [/^copper/, 'mt'], aluminium: [/^alumini?um/, 'mt'], nickel: [/^nickel/, 'mt'], zinc: [/^zinc/, 'mt'], lead: [/^lead/, 'mt'], tin: [/^tin/, 'mt'], iron: [/^iron ore/, 'dmtu'],
  arabica: [/^coffee, arabica/, 'kg'], robusta: [/^coffee, robusta/, 'kg'], cocoa: [/^cocoa/, 'kg'], tea: [/^tea, avg/, 'kg'], sugar: [/^sugar, world/, 'kg'], wheat: [/^wheat, us hrw/, 'mt'], maize: [/^maize/, 'mt'], rice: [/^rice, thai 5/, 'mt'], soybeans: [/^soybeans/, 'mt'], sunflower: [/^sunflower oil/, 'mt'], palm: [/^palm oil/, 'mt'],
  banana: [/^bananas?, us/, 'kg'], orange: [/^oranges?/, 'kg'], beef: [/^beef/, 'kg'], chicken: [/^chicken/, 'kg'], lamb: [/^lamb/, 'kg'], cotton: [/^cotton/, 'kg'], rubber: [/^rubber, rss3/, 'kg'], urea: [/^urea/, 'mt'],
};
const text = x => String(x ?? '').replace(/\s+/g, ' ').trim().toLowerCase(), month = x => { const m = /^(\d{4})m(\d\d)$/.exec(text(x)); return m && +m[2] >= 1 && +m[2] <= 12 ? `${m[1]}-${m[2]}` : ''; };
const next = m => (m.endsWith('-12') ? `${+m.slice(0, 4) + 1}-01` : `${m.slice(0, 5)}${String(+m.slice(5) + 1).padStart(2, '0')}`);
/** { from: '1960-01', to: '2026-11', of: { gold: [35.27, …] } }: US dollars, one number for each month, null for a month without a price. A column whose unit is not the expected one is left out, because every number of it would be wrong. say: hears of such columns. */
export function goodsTable(rows, say = () => {}) {
  const head = rows.findIndex(r => (r || []).some(x => /^gold/.test(text(x))) && (r || []).some(x => /^crude oil, brent/.test(text(x)))); if (head < 0) throw Error('no row with the names of the goods');
  const names = [...rows[head]].map(text), units = [...(rows[head + 1] || [])].map(x => text(x).replace(/[()]/g, '')), first = rows.findIndex((r, i) => i > head && month(r?.[0])), from = month(rows[first]?.[0]); if (!from) throw Error('no months under the names');
  const at = {}; for (const [id, [re, unit]] of Object.entries(COLUMNS)) { const i = names.findIndex(n => re.test(n)); if (i < 0) { say(`no column for ${id}`); continue; } if (units[i] !== `$/${unit}`) { say(`${names[i]} is in ${units[i] || 'no unit'}, not in $/${unit}`); continue; } at[id] = i; }
  const of = Object.fromEntries(Object.keys(at).map(id => [id, []])); let to = '';
  for (const r of rows.slice(first)) { const m = month(r?.[0]); if (!m) continue; if (to && m !== next(to)) throw Error(`${m} comes after ${to}`); to = m; for (const [id, i] of Object.entries(at)) { const v = typeof r[i] === 'number' ? r[i] : parseFloat(text(r[i]).replace(/,(?=\d{3}\b)/g, '')); of[id].push(v > 0 ? +v.toPrecision(v >= 1000 ? 6 : 4) : null); } }
  for (const id of Object.keys(of)) if (!of[id].some(Boolean)) delete of[id]; return { from, to, of };
}
const MUST = ['brent', 'wti', 'gaseu', 'gasus', 'gold', 'silver', 'copper', 'wheat', 'arabica', 'cocoa'];
/** The average of a year, for the check below. */
const mean = (d, id, year) => { const i = (year - +d.from.slice(0, 4)) * 12, l = d.of[id].slice(i, i + 12).filter(Boolean); return l.reduce((a, b) => a + b, 0) / l.length; };
/** What is wrong with a table, or an empty text. Two years that everybody knows, gold in 2011 and oil in 2008, tell whether the columns are the right ones. today: “2026-12-24”. */
export function wrongGoods(d, today, old = null) {
  const last = d.of.gold?.length || 0, months = (+today.slice(0, 4) - +d.to.slice(0, 4)) * 12 + +today.slice(5, 7) - +d.to.slice(5, 7); if (months < 0) return `the last month is ${d.to}`; if (months > 3) return `it ends in ${d.to}`; if (old && d.to < old.to) return `it ends in ${d.to}, before the one that is here`;
  if (last < 700 || !d.from.endsWith('-01')) return `only ${last} months`; const gone = MUST.filter(id => !d.of[id]?.at(-1)); if (gone.length) return `no price of ${gone.join(', ')} in the last month`; if (Object.keys(d.of).length < 28) return `only ${Object.keys(d.of).length} goods`;
  for (const [id, year, v] of [['gold', 2011, 1569], ['brent', 2008, 97.6]]) { const is = mean(d, id, year); if (!(Math.abs(is / v - 1) < .03)) return `${id} in ${year} is ${is.toFixed(1)} instead of ${v}`; } return '';
}
/** Whether a month that is over is missing, so that asking again makes sense. */
export const goodsDue = (to, today) => next(to) < today.slice(0, 7);
