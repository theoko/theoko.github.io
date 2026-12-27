// Things with numbers of their own, such as bags on a shelf from 501 to 550. Coats never get those numbers, and the shelf is counted apart from the hangers. No DOM here.
const active = st => st.items.filter(i => i.status === 'active'), wide = s => s.to - s.from + 1;
const LAST = 99999, MOST = 40, read = new Map();
/** The numbers that are not in use, for example a broken hanger or those of the staff, as somebody types them: "17, 40-45". Put in order and joined, or null when it is no such list. */
export function gaps(text) {
  const l = []; for (const x of String(text ?? '').replace(/(\d)\s*(?:[-–—]|to|έως|ως)\s*(?=\d)/gu, '$1-').split(/[\s,;]+(?:(?:and|και)\s+)?/u).filter(Boolean)) { const m = /^(\d{1,5})(?:-(\d{1,5}))?$/.exec(x); if (!m) return null; const [a, b] = [+m[1], +(m[2] ?? m[1])].sort((x, y) => x - y); if (a < 1 || b > LAST) return null; l.push([a, b]); }
  const out = []; for (const [a, b] of l.sort((x, y) => x[0] - y[0])) { const p = out.at(-1); if (p && a <= p[1] + 1) p[1] = Math.max(p[1], b); else out.push([a, b]); } return out.length > MOST ? null : out.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(', ');
}
/** Whether a number is one of those. */
export function idle(settings, n) { const s = settings.skip || ''; if (!s) return false; let l = read.get(s); if (!l) read.set(s, l = s.split(', ').map(x => x.split('-').map(Number))); return l.some(([a, b = a]) => n >= a && n <= b); }
/** The same list with one number more, or without it. */
export function toggle(settings, n) {
  if (!idle(settings, n)) return gaps(`${settings.skip || ''}, ${n}`); return gaps(settings.skip.split(', ').flatMap(x => { const [a, b = a] = x.split('-').map(Number); return n < a || n > b ? [x] : [a < n && `${a}-${n - 1}`, n < b && `${n + 1}-${b}`].filter(Boolean); }).join(', '));
}
/** The things of the settings that have numbers of their own: [{ n, p, from, to }]. */
export const shelves = settings => (settings.kinds || []).filter(k => k.from);
/** The thing whose number this is, or nothing when it is one for a coat. */
export const shelfAt = (settings, n) => shelves(settings).find(k => n >= k.from && n <= k.to);
/** The lowest free number for a thing. Of two paired devices one offers the odd numbers first and the other the even ones, so they do not pick the same one at the same moment. */
export function nextFree(st, kind = '') {
  const s = shelves(st.settings).find(k => k.n === kind), [a, b] = s ? [s.from, s.to] : [1, st.settings.hangers], used = new Set(active(st).map(i => i.hanger));
  const free = ok => { for (let n = a; n <= b; n++) if (!used.has(n) && ok(n) && !idle(st.settings, n) && (s || !shelfAt(st.settings, n))) return n; return null; };
  return (st.pair && free(n => n % 2 !== st.pair.me)) ?? free(() => true);
}
/** How many places there are and how many are free: the hangers first, with an empty name, then every shelf. A number that is not in use is no place, unless something hangs on it all the same. */
export function room(st) {
  const S = st.settings, l = shelves(S), on = active(st), lost = l.reduce((s, k) => s + Math.max(0, Math.min(k.to, S.hangers) - k.from + 1), 0), taken = new Set(on.map(i => i.hanger)), out = (a, b, ok) => { let c = 0; if (S.skip) for (let n = a; n <= b; n++) if (ok(n) && !taken.has(n) && idle(S, n)) c++; return c; }, place = (n, total, used) => ({ n, total, used, free: Math.max(0, total - used) });
  return [place('', Math.max(0, S.hangers - lost - out(1, S.hangers, n => !shelfAt(S, n))), on.filter(i => !shelfAt(S, i.hanger)).length), ...l.map(k => ({ ...place(k.n, wide(k) - out(k.from, k.to, () => true), new Set(on.map(i => i.hanger).filter(n => n >= k.from && n <= k.to)).size), from: k.from, to: k.to }))];
}
/** Whether a number is one of those that this thing gets. A coat may have any number that is on no shelf, also one above the hangers. */
export const suits = (settings, n, kind = '') => { const at = shelfAt(settings, +n), s = shelves(settings).find(k => k.n === kind); return s ? at?.n === s.n : !at; };
