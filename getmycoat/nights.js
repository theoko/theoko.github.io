import { cents, owes } from './drawer.js';
// What all the nights together say: when people come, how full it gets, how long coats stay. Counted from the coats on this device. No DOM here.
const HOUR = 36e5, MIN = 6e4, DAY = 864e5, SHIFT = 7, QUARTER = 15 * MIN;
const pad = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** A night runs from 7 in the morning to 7 the next, so a coat taken at 1 am belongs to the evening before. */
export function nightOf(ms) { const d = new Date(ms); if (d.getHours() < SHIFT) d.setDate(d.getDate() - 1); return ymd(d); }
/** The evening that the list of tonight belongs to. A night begins when the last one is closed, which is often after midnight, so the coats say which evening it is. */
export const eveningOf = st => nightOf(Math.max(st.night.started, ...st.items.map(i => i.in)));
const endOf = day => { const [y, m, d] = day.split('-').map(Number); return +new Date(y, m - 1, d + 1, SHIFT); };
export const weekday = day => new Date(day + 'T12:00').getDay();
/** The hours of a night in their own order: 7 in the morning first, 6 last. */
export const place = hour => (hour - SHIFT + 24) % 24;
export const median = l => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
const good = i => i && i.status !== 'cancelled' && Number.isFinite(i.in);

/** One summary for each night on which a coat was taken. `until` is the moment up to which coats that are still inside count. */
export function sums(items, until) {
  const l = items.filter(good), m = new Map(), times = new Map(), at = d => { if (!m.has(d)) m.set(d, { day: d, coats: 0, pieces: 0, paid: 0, card: 0, unpaid: 0, back: 0, left: 0, hours: {}, stays: [], first: Infinity, last: 0, peak: 0, peakAt: null, rush: 0, rushAt: null }); return m.get(d); };
  for (const i of l) {
    const n = at(nightOf(i.in)), hr = new Date(i.in).getHours(), over = endOf(n.day); if (!times.has(n)) times.set(n, []); times.get(n).push(i.in); n.coats++; n.pieces += i.pieces || 1; n.hours[hr] = (n.hours[hr] || 0) + 1; n.first = Math.min(n.first, i.in); n.last = Math.max(n.last, i.in); if (owes(i)) n.unpaid++;
    if (i.out && i.out <= over) { n.back++; n.stays.push(Math.max(0, Math.round((i.out - i.in) / MIN))); } else if (i.out || until >= over) n.left++;   // collected on another day, or never
  }
  // Money belongs to the night it was paid on. When no coat was taken on that one, it stays with the coat.
  for (const i of l) if (i.paid) { const n = m.get(nightOf(i.paidAt || i.in)) || m.get(nightOf(i.in)), v = Number(i.price) || 0; n.paid = cents(n.paid + v); if (i.how === 'card') n.card = cents(n.card + v); }
  // How many hung at the same time, coats of earlier nights included. A coat that leaves makes room before the next one comes.
  let on = 0; for (const [t, d] of l.flatMap(i => [[i.in, 1], ...(i.out ? [[i.out, -1]] : [])]).sort((a, b) => a[0] - b[0] || a[1] - b[1])) { on += d; const n = m.get(nightOf(t)); if (n && on > n.peak) { n.peak = on; n.peakAt = t; } }
  for (const [n, ins] of times) { ins.sort((a, b) => a - b); for (let a = 0, b = 0; b < ins.length; b++) { while (ins[b] - ins[a] >= QUARTER) a++; if (b - a + 1 > n.rush) { n.rush = b - a + 1; n.rushAt = ins[a]; } } }
  return [...m.values()].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
}
const add = (a, b) => { const hours = { ...a.hours }; for (const k in b.hours) hours[k] = (hours[k] || 0) + b.hours[k]; const top = b.peak > a.peak ? b : a, fast = b.rush > a.rush ? b : a; return { ...a, coats: a.coats + b.coats, pieces: a.pieces + b.pieces, paid: cents(a.paid + b.paid), card: cents((a.card || 0) + (b.card || 0)), unpaid: a.unpaid + b.unpaid, back: a.back + b.back, left: a.left + b.left, hours, stays: [...a.stays, ...b.stays], first: Math.min(a.first, b.first), last: Math.max(a.last, b.last), peak: top.peak, peakAt: top.peakAt, rush: fast.rush, rushAt: fast.rushAt }; };
/** Every night on this device, the newest first, with `over` when it was closed or its hours have passed. A practice night starts at any time of the day, so there only closing counts.
 * Read from the coats themselves where they are kept, from the saved summary where they are not, and only the totals where there is neither. */
export function nights(st, now = Date.now()) {
  const seen = new Map(), m = new Map(); for (const p of [...st.past].reverse()) for (const i of Array.isArray(p.items) ? p.items : []) if (good(i)) seen.set(i.id, i); for (const i of st.items) if (good(i)) seen.set(i.id, i);
  for (const n of sums([...seen.values()], now)) m.set(n.day, n);
  for (const p of st.past) {
    if (Array.isArray(p.sums)) { for (const n of p.sums) if (n && typeof n.day === 'string' && n.hours && Array.isArray(n.stays)) m.set(n.day, m.has(n.day) ? add(m.get(n.day), n) : n); }
    else if (!p.items?.length && p.total > 0 && p.total > p.left) { const day = nightOf(p.to - HOUR); if (!m.has(day)) m.set(day, { day, coats: p.total, back: p.returned, left: p.left, paid: p.paid, bare: true }); }
  }
  // What was counted in the drawer. Two events on one evening are one night, so what was missing or too much adds up.
  for (const p of st.past) { const n = p.till && m.get(p.till.day); if (n && Number.isFinite(p.till.off)) n.off = cents((n.off || 0) + p.till.off); if (n && p.till.tips > 0) n.tips = cents((n.tips || 0) + p.till.tips); if (n?.bare && p.till.card > 0) n.card = p.till.card; }
  // Whoever closes a night at four in the morning sees at once what still hangs, and not only after seven.
  return [...m.values()].map(n => { const over = !!n.bare || n.last < st.night.started || (!st.practice && endOf(n.day) <= now); return { ...n, over, left: over && !n.bare ? n.coats - n.back : n.left }; }).sort((a, b) => (a.day < b.day ? 1 : -1));
}
const BREAK = 4 * HOUR;
/** A night that nobody closed: { day, at }, or null. It ended with the last coat that came or went before a long break, if the break led into another night. */
export function forgotten(st, now = Date.now()) {
  const l = st.practice ? [] : st.items.filter(i => good(i) && i.in >= st.night.started), t = [...l.flatMap(i => [i.in, ...(i.out ? [i.out] : [])]).filter(x => x <= now).sort((a, b) => a - b), now], day = nightOf(t[0]);
  for (let k = t.length - 1; k > 0; k--) if (t[k] - t[k - 1] >= BREAK && nightOf(t[k]) !== day) return { day, at: t[k - 1] + 1 }; return null;
}
/** Old nights keep their summary and drop the list of coats, so the device does not fill up. */
export const trim = (past, lists = 60, most = 400) => past.slice(0, most).map((p, n) => (n < lists || p.sums || !p.items?.length ? p : { ...p, items: [], sums: sums(p.items, p.to + DAY) }));

const mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
/** The hour with the most coats, or null. */
export const topHour = hours => { const l = Object.entries(hours || {}).sort((a, b) => b[1] - a[1] || place(+a[0]) - place(+b[0])); return l.length ? +l[0][0] : null; };
/** The numbers of the page. Tonight counts only once it is closed or its hours are over, because half a night would pull every average down. */
export function overview(all) {
  const done = all.filter(n => n.over), full = done.filter(n => !n.bare); if (!done.length) return null;
  const coats = done.reduce((s, n) => s + n.coats, 0), sum = l => { const o = {}; for (const n of l) for (const k in n.hours) o[k] = (o[k] || 0) + n.hours[k]; return o; }, hours = sum(full), used = Object.keys(hours).map(k => place(+k)), from = Math.min(...used), to = Math.max(...used);
  const days = [1, 2, 3, 4, 5, 6, 0].map(d => ({ d, l: full.filter(n => weekday(n.day) === d) })).filter(x => x.l.length).map(({ d, l }) => { const o = sum(l); return { d, nights: l.length, coats: mean(l.map(n => n.coats)), top: topHour(o), peak: Math.max(...l.map(n => n.peak)), rush: Math.max(...l.map(n => n.rush)), hours: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v / l.length])) }; });
  return { nights: done.length, full: full.length, coats, each: coats / done.length, paid: done.reduce((s, n) => s + n.paid, 0), left: done.reduce((s, n) => s + n.left, 0), stay: median(full.flatMap(n => n.stays)), top: topHour(hours), days, columns: used.length ? Array.from({ length: to - from + 1 }, (_, i) => (from + i + SHIFT) % 24) : [], first: done.at(-1).day, last: done[0].day, best: done.reduce((a, n) => (n.coats > a.coats ? n : a)) };
}
