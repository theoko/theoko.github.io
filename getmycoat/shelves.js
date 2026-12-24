// Things with numbers of their own, such as bags on a shelf from 501 to 550. Coats never get those numbers, and the shelf is counted apart from the hangers. No DOM here.
const active = st => st.items.filter(i => i.status === 'active'), wide = s => s.to - s.from + 1;
/** The things of the settings that have numbers of their own: [{ n, p, from, to }]. */
export const shelves = settings => (settings.kinds || []).filter(k => k.from);
/** The thing whose number this is, or nothing when it is one for a coat. */
export const shelfAt = (settings, n) => shelves(settings).find(k => n >= k.from && n <= k.to);
/** The lowest free number for a thing. Of two paired devices one offers the odd numbers first and the other the even ones, so they do not pick the same one at the same moment. */
export function nextFree(st, kind = '') {
  const s = shelves(st.settings).find(k => k.n === kind), [a, b] = s ? [s.from, s.to] : [1, st.settings.hangers], used = new Set(active(st).map(i => i.hanger));
  const free = ok => { for (let n = a; n <= b; n++) if (!used.has(n) && ok(n) && (s || !shelfAt(st.settings, n))) return n; return null; };
  return (st.pair && free(n => n % 2 !== st.pair.me)) ?? free(() => true);
}
/** How many places there are and how many are free: the hangers first, with an empty name, then every shelf. */
export function room(st) {
  const S = st.settings, l = shelves(S), on = active(st), lost = l.reduce((s, k) => s + Math.max(0, Math.min(k.to, S.hangers) - k.from + 1), 0), place = (n, total, used) => ({ n, total, used, free: Math.max(0, total - used) });
  return [place('', Math.max(0, S.hangers - lost), on.filter(i => !shelfAt(S, i.hanger)).length), ...l.map(k => ({ ...place(k.n, wide(k), new Set(on.map(i => i.hanger).filter(n => n >= k.from && n <= k.to)).size), from: k.from, to: k.to }))];
}
/** Whether a number is one of those that this thing gets. A coat may have any number that is on no shelf, also one above the hangers. */
export const suits = (settings, n, kind = '') => { const at = shelfAt(settings, +n), s = shelves(settings).find(k => k.n === kind); return s ? at?.n === s.n : !at; };
