// Which listed company a name means. The list of the SEC has every company under the name it files with, often several times, once for each of its tickers. No DOM here.

/** Names that people use and the SEC does not. */
const CALLED = {
  google: 'GOOGL', alphabet: 'GOOGL', facebook: 'META', disney: 'DIS', chase: 'JPM', jpmorgan: 'JPM', 'jp morgan': 'JPM', 'jp morgan chase': 'JPM', 'jpmorgan chase': 'JPM', tsmc: 'TSM', 'taiwan semiconductor': 'TSM', kfc: 'YUM', 'mcdonald': 'MCD', exxon: 'XOM', 'exxon mobil': 'XOM', att: 'T', 'p g': 'PG', 'procter gamble': 'PG', 'procter and gamble': 'PG',
  'j j': 'JNJ', 'johnson and johnson': 'JNJ', 'eli lilly and company': 'LLY', raytheon: 'RTX', snapchat: 'SNAP', square: 'XYZ', delta: 'DAL', supermicro: 'SMCI', 'super micro': 'SMCI', hims: 'HIMS', 'united health': 'UNH', 'ford motor': 'F', amd: 'AMD', ibm: 'IBM', gm: 'GM', ge: 'GE', ups: 'UPS', arm: 'ARM', hp: 'HPQ', 'hewlett packard': 'HPQ', 'coca cola': 'KO', citi: 'C', spacex: 'SPCX', vertex: 'VRTX', emerson: 'EMR', hartford: 'HIG', prudential: 'PRU', apollo: 'APO', rockwell: 'ROK', xcel: 'XEL',
};
/** What a company's name may end with without being another company: "nvidia" is NVIDIA CORP, and "target" is not Target Hospitality. */
const TAIL = /^(?:inc|corp|corporation|co|company|companies|cos|ltd|limited|plc|holdings?|group|nv|sa|se|ag|as|ab|spa|lp|llc|com|de|new|the|trust|class|platforms?|technolog(?:y|ies)|international|industries|enterprises|brands|motors?|systems|incorporated|stores|worldwide|global|entertainment|markets|wholesale|automotive|communications|uk|[a-z]|\d)$/;
/** Small letters without accents, "Lowe's" as one word, and spaces for all other signs. */
const flat = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’'](?=s\b)/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** The list with the words of each name, worked out once. */
const kept = new WeakMap(), listOf = all => kept.get(all) || (kept.set(all, all.map(x => { const s = flat(x[2]); return { x, s: ` ${s} `, w: s.split(' ') }; })), kept.get(all));
const shortest = l => l.reduce((a, b) => (!a || b[2].length < a[2].length ? b : a), null);
/** Of a company with several tickers the one at home: SHEL and not RYDAF, JPM and not the notes that it sells. Of two as short, the one that is not a foreign share. */
const home = (all, x) => x && all.filter(y => y[1] === x[1]).reduce((a, b) => (b[0].length < a[0].length || (b[0].length === a[0].length && /^.{4}F$/.test(a[0]) && !/^.{4}F$/.test(b[0])) ? b : a));

/**
 * The row [ticker, number at the SEC, name] of a company named in a sentence, or null. Of the name everything must fit, because a word more is another company.
 * A ticker counts when it is typed in capitals or when "odd" says that it is no word.
 */
export function firmOf(all, name, typed = '', odd = () => false) {
  const n = flat(name); if (!n) return null; const sym = n.replace(/ /g, '-').toUpperCase(), up = new RegExp(`(?<![\\p{L}\\p{N}])${sym.replace('-', '[-. ]')}(?![\\p{L}\\p{N}])`, 'u').test(typed), by = t => all.find(x => x[0] === t) || null;
  if (sym.length < 7 && up && by(sym)) return by(sym); if (Object.hasOwn(CALLED, n) && by(CALLED[n])) return by(CALLED[n]); if (sym.length < 7 && odd(n) && by(sym)) return by(sym);
  const parts = n.split(' '); return home(all, shortest(listOf(all).filter(({ w }) => { const at = w[0] === 'the' && parts[0] !== 'the' ? 1 : 0; return parts.every((p, i) => w[at + i] === p) && w.slice(at + parts.length).every(y => TAIL.test(y)); }).map(o => o.x)));
}
/** One company from what somebody typed into a box for companies: its ticker, its name, the start of its name or a part of it. Of several names the shortest one wins, so "apple" finds Apple Inc. */
export function findCompany(all, q) {
  const n = flat(q), sym = String(q || '').toUpperCase().trim().replace(/[\s./]+/g, '-'); if (!n) return null; const exact = all.find(x => x[0] === sym) || firmOf(all, q); if (exact) return exact;
  const pick = fits => home(all, shortest(listOf(all).filter(o => fits(o.s)).map(o => o.x))), fits = part => pick(s => s.includes(part)), starts = part => pick(s => s.startsWith(part));
  return starts(` ${n} `) || starts(` ${n}`) || (n.length > 2 && (fits(` ${n} `) || fits(` ${n}`) || fits(n))) || null;
}
