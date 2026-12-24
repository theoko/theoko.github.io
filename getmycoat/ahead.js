// The rest of tonight: how fast coats come and go, when the hangers run out at that pace, and what earlier nights did from this hour on. Counted from the coats on this device. No DOM here.
import { median, nightOf, weekday } from './nights.js'; import { room, shelfAt } from './shelves.js';
const MIN = 6e4, HOUR = 60 * MIN, STEP = 15 * MIN, good = i => i && i.status !== 'cancelled' && Number.isFinite(i.in);
const startOf = day => { const [y, m, d] = day.split('-').map(Number); return +new Date(y, m - 1, d, 7); }, clip = (x, a, b) => Math.min(b, Math.max(a, x));
/** Coats that hang at a moment. */
const inside = (l, t) => l.reduce((n, i) => n + (i.in <= t && !(i.out && i.out <= t) ? 1 : 0), 0);

/** Earlier nights with their coats: [{ day, coats, items }], the newest first. A night with fewer than ten coats says nothing. */
export function earlier(st, now = Date.now()) {
  const m = new Map(), tonight = nightOf(now); for (const p of st.past) for (const i of Array.isArray(p.items) ? p.items : []) if (good(i) && nightOf(i.in) !== tonight) { const d = nightOf(i.in); if (!m.has(d)) m.set(d, new Map()); m.get(d).set(i.id, i); }
  return [...m].map(([day, l]) => ({ day, items: [...l.values()], coats: l.size })).filter(n => n.coats >= 10).sort((a, b) => (a.day < b.day ? 1 : -1));
}
/** The nights to compare with: the same weekday when there are three of them, otherwise all of them. */
export function like(st, now = Date.now()) { const all = earlier(st, now), d = weekday(nightOf(now)), same = all.filter(n => weekday(n.day) === d); return same.length >= 3 ? { same: true, nights: same.slice(0, 12) } : all.length >= 3 ? { same: false, nights: all.slice(0, 12) } : null; }

/** { came, inside, free, pace: { minutes, in, out }, full, usual }. full: the moment when no hanger is left at the pace of the last half hour, only when that is less than three hours away. */
export function ahead(st, now = Date.now()) {
  // Two devices share the beginning of the night, and the clock of this one may still be before it. Then the night has no beginning that could leave a coat out.
  const day = nightOf(now), l = st.items.filter(good), begun = st.night.started <= now ? st.night.started : 0, mine = l.filter(i => nightOf(i.in) === day && i.in >= begun), hang = l.filter(i => i.status === 'active').length, free = room(st)[0].free, first = Math.min(...mine.map(i => i.in)); if (!mine.length) return null;
  const minutes = clip(Math.round((now - first) / MIN), 1, 30), since = now - minutes * MIN, came = mine.filter(i => i.in > since || minutes < 30).length, went = l.filter(i => i.out && i.out > since).length, hook = i => !shelfAt(st.settings, i.hanger), coats = mine.filter(i => hook(i) && (i.in > since || minutes < 30)).length, net = (coats - l.filter(i => hook(i) && i.out && i.out > since).length) / minutes, left = net > 0 ? free / net : Infinity;
  const out = { came: mine.length, inside: hang, free, pace: { minutes, in: came, out: went }, full: minutes >= 10 && coats >= 5 && left <= 180 ? now + left * MIN : null, usual: null }, k = like(st, now); if (!k) return out;
  // The made-up nights of the practice are at night, and somebody may practise at noon, so there the first coats are laid on top of each other.
  if (st.practice) k.nights = k.nights.map(n => { const by = first - startOf(day) - (Math.min(...n.items.map(i => i.in)) - startOf(n.day)); return { ...n, items: n.items.map(i => ({ ...i, in: i.in + by, out: i.out && i.out + by })) }; });
  const at = now - startOf(day), share = k.nights.map(n => n.items.filter(i => i.in - startOf(n.day) <= at).length / n.coats), mid = median(share), low = Math.min(...share), high = Math.max(...share), guess = s => Math.round(mine.length / s);
  // Early in the evening a few coats more or less would double the guess, so it waits until earlier nights had a quarter of their coats.
  const gone = q => { const t = k.nights.map(n => { const o = n.items.filter(i => i.out).map(i => i.out - startOf(n.day)).sort((a, b) => a - b); return o.length >= n.coats * q ? o[Math.ceil(n.coats * q) - 1] : null; }).filter(x => x != null); return t.length * 2 > k.nights.length ? startOf(day) + median(t) : null; };
  out.usual = { same: k.same, nights: k.nights.length, share: mid, total: low >= 0.25 && mid < 0.98 ? { mid: guess(mid), low: guess(high), high: guess(low) } : null, half: gone(0.5), most: gone(0.9) }; out.series = series(k.nights, l, day, now); return out;
}
/** Coats on the hangers every quarter of an hour: tonight up to now, and the middle of the earlier nights. */
function series(nights, l, day, now) {
  const from = Math.min(...nights.map(n => Math.min(...n.items.map(i => i.in - startOf(n.day)))), ...l.filter(i => nightOf(i.in) === day).map(i => i.in - startOf(day))), to = Math.max(now - startOf(day), ...nights.map(n => Math.max(...n.items.map(i => Math.min(i.out || i.in, startOf(n.day) + 24 * HOUR) - startOf(n.day)))));
  const s = []; for (let t = Math.floor(from / STEP) * STEP; t <= to + STEP && s.length < 97; t += STEP) s.push({ t: startOf(day) + t, usual: median(nights.map(n => inside(n.items, startOf(n.day) + t))), now: startOf(day) + t <= now ? inside(l, startOf(day) + t) : null });
  // One forgotten coat, handed out the next morning, would make the night look twice as long.
  const top = Math.max(...s.map(x => x.usual)); while (s.length > 3 && s.at(-1).now == null && s.at(-2).now == null && s.at(-2).usual <= top * 0.05) s.pop(); return s;
}
