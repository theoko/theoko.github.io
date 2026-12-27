// A coat that is not on its hanger: where to look first, and which guest may have left with it. No DOM here.
import { plain } from '../assets/lib/alike.js'; import { look } from './ask.js'; import { shelfAt } from './shelves.js';
const MIN = 6e4, SOON = 4 * MIN, TURN = { 0: '0', 1: '1', 6: '9', 8: '8', 9: '6' };

/** The numbers that are easily taken for this one: { digits } with two of its digits in the other order, { turned } with the tag upside down. */
export function alike(n) {
  const s = String(n), digits = new Set(); for (let a = 0; a < s.length; a++) for (let b = a + 1; b < s.length; b++) { const l = [...s]; [l[a], l[b]] = [l[b], l[a]]; if (l[0] !== '0') digits.add(+l.join('')); } digits.delete(n);
  const l = [...s].reverse().map(c => TURN[c]), turned = l.every(Boolean) && l[0] !== '0' ? +l.join('') : n; return { digits: [...digits].sort((a, b) => a - b), turned: turned === n || digits.has(turned) ? null : turned };
}

/** What a text says about how a coat looks, without the words for the piece of clothing: people call the same thing a coat and a jacket. */
const looks = text => [...new Set(plain(text || '').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(look).filter(r => r && !r.wear))];
const COLOURS = new Set('black white grey red burgundy blue green khaki yellow orange pink purple brown beige gold silver colourful'.split(' ')), colours = l => l.filter(r => COLOURS.has(r.en));
/** Two descriptions that name colours and share none of them. */
const clash = (a, b) => { const x = colours(a), y = colours(b); return x.length > 0 && y.length > 0 && !x.some(r => y.includes(r)); };

/** How much each reason says. A coat that was given back without its ticket was checked by nobody, which says something only where the desk scans most tickets. */
const WEIGHT = { party: 4, was: 4, digits: 3, turned: 3, beside: 3, together: 3, close: 1, bare: 2 };
/**
 * `look`: the numbers to look at first, [{ n, why, coats }], with what hangs there now. `who`: coats that were given back after this one came, [{ item, why, same }], the likeliest first.
 * `since` counts all the coats that left after it came. `there` is what hangs in its place, in the words of the desk: whoever that belongs to has the missing one.
 */
export function trail(st, i, there = '', now = Date.now()) {
  const S = st.settings, near = new Map(), say = (n, why) => { if (n === i.hanger && why !== 'was') return; if (n < 1 || (n > S.hangers && !shelfAt(S, n) && !st.items.some(x => x.hanger === n))) return; const l = near.get(n) || []; if (!l.includes(why)) near.set(n, [...l, why]); };
  if (i.was) say(i.was, 'was'); const { digits, turned } = alike(i.hanger); for (const n of digits) say(n, 'digits'); if (turned) say(turned, 'turned'); for (const d of [-1, 1]) say(i.hanger + d, 'beside'); for (const d of [-2, 2]) say(i.hanger + d, 'close');
  // Two coats that were taken within minutes may have changed hangers. Only the two nearest in time on each side, or a rush would name half the rail.
  const mates = x => (x.party || x.id) === (i.party || i.id), others = st.items.filter(x => x.id !== i.id && x.status !== 'cancelled'), then = others.filter(x => !mates(x) && Math.abs(x.in - i.in) <= SOON), side = f => then.filter(x => f(x.in - i.in)).sort((a, b) => Math.abs(a.in - i.in) - Math.abs(b.in - i.in)).slice(0, 2);
  const twin = new Set([...side(d => d < 0), ...side(d => d >= 0)]); for (const x of twin) say(x.hanger, 'together');
  const weigh = why => why.reduce((s, k) => s + WEIGHT[k], 0), hang = n => others.filter(x => x.status === 'active' && x.hanger === n);
  const list = [...near].map(([n, why]) => ({ n, why, coats: hang(n) })).sort((a, b) => weigh(b.why) - weigh(a.why) || Math.abs(a.n - i.hanger) - Math.abs(b.n - i.hanger));
  const mine = looks(`${i.note} ${i.kind || ''}`), seen = looks(there), left = others.filter(x => x.status === 'collected' && x.out > i.in && x.out <= now), odd = left.filter(x => x.bare).length <= Math.max(3, left.length / 5), numbers = new Set(near.keys());
  const who = left.map(x => {
    const theirs = looks(`${x.note} ${x.kind || ''}`), same = theirs.filter(r => mine.includes(r)), fit = theirs.filter(r => seen.includes(r)), why = [];
    if (mates(x)) why.push('party'); else { if (numbers.has(x.hanger)) why.push(...near.get(x.hanger).filter(k => k !== 'together')); if (twin.has(x)) why.push('together'); } if (x.bare && odd) why.push('bare');
    const score = weigh(why) + Math.min(2, same.length) * 2 - (!fit.length && clash(mine, theirs) ? 3 : 0) + (!seen.length || !theirs.length ? 0 : fit.length ? 6 + 2 * fit.length : clash(seen, theirs) ? -8 : -4); return { item: x, why, same, fit, score };
  }).filter(x => x.score >= 2).sort((a, b) => b.score - a.score || b.item.out - a.item.out).slice(0, 6).map(({ score, ...x }) => x);
  return { look: list, who, since: left.length };
}
/** Coats that nobody has found yet, the one that is missing longest first. */
export const missing = st => st.items.filter(i => i.status === 'active' && i.lost).sort((a, b) => a.lost - b.lost);
