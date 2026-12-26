// Companies whose names share a word, such as the many that are called United. The ones that most funds hold come first. No DOM here.
import { byTicker, findCompany, firmOf, flat, home } from './names.js';

/** From the shares of the funds file, which stand in the order of how many managers hold them: the place of a ticker, 0 for the first and Infinity for one that is not among them. */
export function placeOf(shares) { const at = new Map(shares.map((s, i) => [s.k, i])); return t => at.get(t) ?? Infinity; }

/**
 * Every listed company with the typed words next to each other in its name, once each under its main ticker: [ticker, number at the SEC, name].
 * A word may also be the start of a longer one, as in UnitedHealth. Names that begin so stand before the others, and of each kind first the ones that most funds hold and then the shorter names.
 */
export function sharing(all, q, place = () => Infinity) {
  const n = flat(q), found = new Map(); if (n.replace(/ /g, '').length < 3) return [];
  for (const x of all) { const s = ` ${flat(x[2]).replace(/^the /, '')} `, at = s.indexOf(` ${n}`); if (at < 0 || found.has(x[1])) continue; const whole = s.includes(` ${n} `); if (at && !whole) continue; found.set(x[1], { x, first: at === 0, whole, size: s.length }); }
  const l = [...found.values()].map(o => { const x = home(all, o.x); return { ...o, x, at: place(x[0]) }; }), known = o => (o.at < Infinity ? 0 : 1);
  return l.sort((a, b) => known(a) - known(b) || b.first - a.first || (a.at === b.at ? 0 : a.at - b.at) || b.whole - a.whole || a.size - b.size || (a.x[0] < b.x[0] ? -1 : a.x[0] > b.x[0] ? 1 : 0)).map(o => o.x);
}
/** One company for what was typed. When the words fit several and none exactly, the one that most funds hold: "united" is UnitedHealth and not a small company with a shorter name. BRK alone is the share of Berkshire Hathaway that most funds hold. */
export function companyOf(all, q, place = () => Infinity) {
  const exact = byTicker(all, q) || firmOf(all, q); if (exact) return exact;
  const first = sharing(all, q, place)[0], sym = flat(q).replace(/ /g, '-').toUpperCase(), kinds = all.filter(x => x[0].startsWith(`${sym}-`));
  return (first && place(first[0]) < Infinity ? first : findCompany(all, q)) || kinds.sort((a, b) => Math.min(place(a[0]), 1e9) - Math.min(place(b[0]), 1e9))[0] || null;
}
/** What to offer while somebody types: the ticker itself, the companies with the word in their names, the other tickers that begin so and then every other name with these letters in it. */
export function offered(all, q, place = () => Infinity) {
  const sym = q.trim().toUpperCase().replace(/[\s./]+/g, '-'), tick = all.filter(x => x[0].startsWith(sym)).sort((a, b) => (a[0] === sym ? -1 : b[0] === sym ? 1 : 0) || Math.min(place(a[0]), 1e9) - Math.min(place(b[0]), 1e9) || a[0].length - b[0].length);
  const exact = tick[0]?.[0] === sym ? [tick[0]] : [], names = sharing(all, q, place), has = names.length > 0 && place(names[0][0]) < Infinity;
  return [...new Set([...exact, ...(has ? [] : tick), ...names, ...tick, ...all.filter(x => x[2].toUpperCase().includes(q.trim().toUpperCase()))])];
}
