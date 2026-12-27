// The end of the night: when the coat check closes, whose coat is still here and who has been written to. No DOM here.
const MIN = 6e4, BEFORE = 45 * MIN, GRACE = 30 * MIN, AFTER = 180 * MIN;
/** An hour as a time field gives it, "05:00". Anything else is no hour. */
export const hour = s => (/^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : '');
/** A coat that nobody can find is not one to come for. Its guest gets another message, from its own page. */
const here = st => st.items.filter(i => i.status === 'active' && !i.lost), tonight = (st, i) => i.in >= st.night.started;

/** The moment at which tonight ends: the first time the clock shows that hour after the first coat came. Null without an hour in the settings, and before the first coat. */
export function closing(st) {
  const until = hour(st.settings.until), first = Math.min(...st.items.filter(i => i.status !== 'cancelled' && tonight(st, i)).map(i => i.in)); if (!until || !Number.isFinite(first)) return null;
  const [h, m] = until.split(':').map(Number), d = new Date(first); d.setHours(h, m, 0, 0); if (d <= first) d.setDate(d.getDate() + 1); return +d;
}
/** What the desk should know shortly before and after that: { until, over, n }, with the number of tonight's coats that are still here. Null at any other time, and when all have gone. */
export function bell(st, now = Date.now()) { const at = closing(st), n = here(st).filter(i => tonight(st, i)).length; return at == null || !n || now < at - BEFORE || now > at + AFTER ? null : { until: st.settings.until, over: now >= at, n }; }
/**
 * Which message fits a coat: 'soon' while its owner is probably still in the house, 'forgot' for one that stayed behind.
 * Without an hour in the settings nobody but the desk can tell, so there it is `or`.
 */
export function tone(st, i, now = Date.now(), or = 'forgot') { if (!tonight(st, i)) return 'forgot'; const at = closing(st); return at == null ? or : now < at + GRACE ? 'soon' : 'forgot'; }
/** When a coat became one that was left: when the night in which it came was closed. */
const shut = (st, i) => (tonight(st, i) ? 0 : Math.min(...st.past.map(p => p.to).filter(t => t >= i.in), st.night.started));
/**
 * Whose coat is still here, ticket by ticket: { coats, to, far, old, told, done }. `to` is the coat that carries the phone number, `far` says that the number is on the other device.
 * `told` is when a message was opened, and `done` whether that was about this: one that was opened before closing is not the one about a forgotten coat. Who was not written to stands first, and tonight's guests before those of an earlier night.
 */
export function waiting(st) {
  const m = new Map(); for (const i of here(st)) { const k = i.party || i.id; m.set(k, [...(m.get(k) || []), i]); }
  return [...m.values()].map(l => { const coats = l.sort((a, b) => a.hanger - b.hanger), old = coats.every(i => !tonight(st, i)), told = Math.max(...coats.map(i => i.told || 0)); return { coats, to: coats.find(i => i.phone) || null, far: coats.some(i => i.far), old, told, done: told > Math.max(...coats.map(i => shut(st, i))) }; }).sort((a, b) => a.done - b.done || a.old - b.old || a.coats[0].hanger - b.coats[0].hanger);
}
