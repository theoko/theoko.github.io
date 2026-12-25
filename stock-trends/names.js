// Which listed company a name means. The list of the SEC has every company under the name it files with, often several times, once for each of its tickers. No DOM here.
import { plain } from '../assets/lib/alike.js';

/** Names that people use and the SEC does not. */
export const CALLED = {
  google: 'GOOGL', alphabet: 'GOOGL', facebook: 'META', disney: 'DIS', chase: 'JPM', jpmorgan: 'JPM', 'jp morgan': 'JPM', 'jp morgan chase': 'JPM', 'jpmorgan chase': 'JPM', tsmc: 'TSM', 'taiwan semiconductor': 'TSM', kfc: 'YUM', 'mcdonald': 'MCD', exxon: 'XOM', 'exxon mobil': 'XOM', att: 'T', 'p g': 'PG', 'procter gamble': 'PG', 'procter and gamble': 'PG',
  'j j': 'JNJ', 'johnson and johnson': 'JNJ', 'eli lilly and company': 'LLY', raytheon: 'RTX', snapchat: 'SNAP', square: 'XYZ', delta: 'DAL', supermicro: 'SMCI', 'super micro': 'SMCI', hims: 'HIMS', 'united health': 'UNH', 'ford motor': 'F', amd: 'AMD', ibm: 'IBM', gm: 'GM', ge: 'GE', ups: 'UPS', arm: 'ARM', hp: 'HPQ', 'hewlett packard': 'HPQ', 'coca cola': 'KO', citi: 'C', spacex: 'SPCX', vertex: 'VRTX', emerson: 'EMR', hartford: 'HIG', prudential: 'PRU', apollo: 'APO', rockwell: 'ROK', xcel: 'XEL',
};
/** Is this one of those names? */
export const nicknamed = name => Object.hasOwn(CALLED, flat(name));
/** What a company's name may end with without being another company: "nvidia" is NVIDIA CORP, and "target" is not Target Hospitality. */
const TAIL = /^(?:inc|corp|corporation|co|company|companies|cos|ltd|limited|plc|holdings?|group|nv|sa|se|ag|as|ab|spa|lp|llc|com|de|new|the|trust|class|platforms?|technolog(?:y|ies)|international|industries|enterprises|brands|motors?|systems|incorporated|stores|worldwide|global|entertainment|markets|wholesale|automotive|communications|uk|[a-z]|\d)$/;
/** Small letters without accents, "Lowe's" as one word, and spaces for all other signs. */
export const flat = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’'](?=s\b)/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** The list with the words of each name, worked out once. */
const kept = new WeakMap(), listOf = all => kept.get(all) || (kept.set(all, all.map(x => { const s = flat(x[2]); return { x, s: ` ${s} `, w: s.split(' ') }; })), kept.get(all));
const shortest = l => l.reduce((a, b) => (!a || b[2].length < a[2].length ? b : a), null);
/** Of a company with several tickers the one at home: SHEL and not RYDAF, JPM and not the notes that it sells. Of two as short, the one that is not a foreign share. */
export const home = (all, x) => x && all.filter(y => y[1] === x[1]).reduce((a, b) => (b[0].length < a[0].length || (b[0].length === a[0].length && /^.{4}F$/.test(a[0]) && !/^.{4}F$/.test(b[0])) ? b : a));

/**
 * The row [ticker, number at the SEC, name] of a company named in a sentence, or null. Of the name everything must fit, because a word more is another company.
 * A ticker counts when it is typed in capitals or when "odd" says that it is no word.
 */
export function firmOf(all, name, typed = '', odd = () => false) {
  const n = flat(name); if (!n) return null; const sym = n.replace(/ /g, '-').toUpperCase(), up = new RegExp(`(?<![\\p{L}\\p{N}])${sym.replace('-', '[-. ]')}(?![\\p{L}\\p{N}])`, 'u').test(typed), by = t => all.find(x => x[0] === t) || null;
  if (sym.length < 7 && up && by(sym)) return by(sym); if (Object.hasOwn(CALLED, n) && by(CALLED[n])) return by(CALLED[n]); if (sym.length < 7 && odd(n) && by(sym)) return by(sym);
  const parts = n.split(' '); return home(all, shortest(listOf(all).filter(({ w }) => { const at = w[0] === 'the' && parts[0] !== 'the' ? 1 : 0; return parts.every((p, i) => w[at + i] === p) && w.slice(at + parts.length).every(y => TAIL.test(y)); }).map(o => o.x)));
}
/** The company whose ticker was typed, or null. */
export const byTicker = (all, q) => { const sym = String(q || '').toUpperCase().trim().replace(/[\s./]+/g, '-'); return all.find(x => x[0] === sym) || null; };
/** One company from what somebody typed into a box for companies: its ticker, its name, the start of its name or a part of it. Of several names the shortest one wins, so "apple" finds Apple Inc. */
export function findCompany(all, q) {
  const n = flat(q); if (!n) return null; const exact = byTicker(all, q) || firmOf(all, q); if (exact) return exact;
  const pick = fits => home(all, shortest(listOf(all).filter(o => fits(o.s)).map(o => o.x))), fits = part => pick(s => s.includes(part)), starts = part => pick(s => s.startsWith(part));
  return starts(` ${n} `) || starts(` ${n}`) || (n.length > 2 && (fits(` ${n} `) || fits(` ${n}`) || fits(n))) || null;
}

const STATES = Object.fromEntries('AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC District of Columbia,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,PR Puerto Rico,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming'.split(',').map(s => [s.slice(3).toLowerCase(), s.slice(0, 2)]));
/** Two tickers of one company, for the names in the table above. */
const TWIN = { GOOGL: 'GOOG', 'BRK-B': 'BRK-A' };
/**
 * Does a row of a table fit what somebody typed into its search box? All the words have to be in it, in any order and without minding accents.
 * A name that people use finds the row by its ticker as well, "google" those of GOOGL, and the name of a state finds the members of the House by their district, such as TX12.
 */
export function has(q, ...fields) {
  const n = flat(q); if (!String(q || '').trim()) return true; const f = fields.map(x => String(x ?? '')), all = plain(f.join(' ')); if (plain(q).trim().split(/\s+/).every(w => all.includes(w))) return true;
  const t = Object.hasOwn(CALLED, n) ? CALLED[n] : null, st = STATES[n]; return Boolean((t && f.some(x => x === t || x === TWIN[t])) || (st && f.some(x => x.slice(0, 2) === st && /^[A-Z]{2}\d\d$/.test(x))));
}
