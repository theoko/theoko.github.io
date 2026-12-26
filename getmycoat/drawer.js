// The money of a night: things with a price of their own, cash or card, and what the drawer should hold when somebody counts it. No DOM here.
/** Adding prices such as 1.1 and 2.2 leaves crumbs behind the second digit. */
export const cents = v => Math.round(v * 100) / 100;
const money = (v, most = 999999) => (Number.isFinite(v) && v >= 0 && v <= most ? cents(v) : null);
export const MOST = 8;
/** Numbers of its own, from one to another, for a thing that does not hang between the coats. At most 500, and never one that another thing has already. */
const WIDE = 500, own = (k, out) => { const a = +k?.from, b = +k?.to; return k?.from !== '' && k?.to !== '' && Number.isInteger(a) && Number.isInteger(b) && a >= 1 && b <= 99999 && a <= b && b - a < WIDE && !out.some(o => o.from && a <= o.to && b >= o.from) ? { from: a, to: b } : null; };

/** The things of the settings that cost something else than a coat, as { n: name, p: price }, and { from, to } when it has numbers of its own. What has no name, a price that cannot be, or a name that is there already falls out. */
export function kinds(list) {
  const seen = new Set(), out = []; for (const k of Array.isArray(list) ? list : []) { const n = typeof k?.n === 'string' ? k.n.replace(/\s+/g, ' ').trim().slice(0, 24) : '', p = money(k?.p, 9999.99); if (!n || p == null || seen.has(n.toLowerCase()) || out.length === MOST) continue; seen.add(n.toLowerCase()); out.push({ n, p, ...own(k, out) }); } return out;
}
/** The price of a thing. A name that the settings no longer have costs what a coat costs. */
export const priceOf = (settings, kind) => settings.kinds?.find(k => k.n === kind)?.p ?? settings.price;
/** Whether the guest still has to pay. What costs nothing is never open. */
export const owes = i => !i.paid && i.price > 0;
/** A venue that takes no money at all needs no till. */
export const charges = st => st.settings.price > 0 || (st.settings.kinds || []).some(k => k.p > 0) || st.items.some(i => i.price > 0 && i.status !== 'cancelled');

/** Notes and coins, the largest first. */
export const CASH = {
  EUR: [500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01], USD: [100, 50, 20, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05, 0.01], GBP: [50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01],
  CAD: [100, 50, 20, 10, 5, 2, 1, 0.25, 0.1, 0.05], AUD: [100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05], CHF: [1000, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05],
};
/** What a number of each note and coin makes together. `how` is { 50: 3, 0.2: 7, … }. */
export const pile = how => cents(Object.entries(how).reduce((s, [v, n]) => s + (Number.isInteger(+n) && +n > 0 ? v * n : 0), 0));

/** The entries of a till from a backup or the page: only amounts that can be. */
export function entries(t) { const o = {}; for (const k of ['start', 'out', 'count', 'tips']) { const v = t?.[k] == null || t[k] === '' ? null : money(+t[k]); if (v != null) o[k] = v; } return o; }
/**
 * What the drawer should hold: the money of the start and what was paid in cash, less what somebody took out. `paid` holds { cash, card } of the night.
 * `off` is what the count has more (or, below zero, less) than that, and null until somebody has counted. Tips lie in the drawer and belong to the staff, so they are neither due nor too much.
 */
export function till(night, settings, paid) {
  const t = entries(night.till), start = t.start ?? money(settings.float) ?? 0, out = t.out || 0, tips = t.tips || 0, due = cents(start + paid.cash - out), count = t.count ?? null;
  return { start, out, cash: paid.cash, card: paid.card, due, count, ...(tips && { tips }), off: count == null ? null : cents(count - due - tips) };
}
/** What stays of it when the night closes, or nothing when nobody used it. `day` is the evening it belongs to. */
export function shut(night, settings, paid, day) { const t = till(night, settings, paid); return t.count == null && !t.out && !t.card && !t.tips ? null : { day, ...t }; }
/** What came tonight, thing by thing: how many and how much of it is paid. The coat has no name. */
export function byKind(st) { const m = new Map([['', { n: '', count: 0, paid: 0 }]]); for (const i of st.items) if (i.status !== 'cancelled' && i.in >= st.night.started) { const n = i.kind || ''; if (!m.has(n)) m.set(n, { n, count: 0, paid: 0 }); const k = m.get(n); k.count++; if (i.paid) k.paid = cents(k.paid + i.price); } return [...m.values()].filter(k => k.count); }
