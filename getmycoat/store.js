// Coat-check rules and state. No DOM in here, so the rules can be tested on their own.
import { nightOf, trim } from './nights.js'; import { fits } from '../assets/lib/alike.js';
import { cents, entries, kinds, owes, priceOf, shut, till } from './drawer.js';
import { known } from './guest.js';
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const newId = () => b64(crypto.getRandomValues(new Uint8Array(12)));
export const DEFAULTS = { venue: '', hangers: 300, price: 3, currency: 'EUR', country: '30', keepPhones: false, pickup: '', kinds: [], cards: false, float: 0 };
export const fresh = () => ({ v: 1, settings: { ...DEFAULTS }, night: { started: Date.now() }, items: [], past: [] });

/** How the numbers of a country look after its code, where a digit too many or too few is sure to be a slip: North America, Greece and Cyprus. */
const WHOLE = { 1: /^[2-9]\d{9}$/, 30: /^[26]\d{9}$/, 357: /^\d{8}$/ };
const whole = s => { const c = Object.keys(WHOLE).find(c => s.startsWith(c)); return c && !WHOLE[c].test(s.slice(c.length)) ? null : '+' + s; };
/** Phones in Arabic and Persian may type digits of their own. */
const latinDigits = s => String(s || '').replace(/[٠-٩۰-۹]/g, c => c.codePointAt(0) & 15);
/** National or international number -> "+30…", or null. A number without + or 00 belongs to the country of the venue. */
export function phone(raw, country) {
  let s = latinDigits(raw).replace(/[^\d+]/g, ''); if (!s) return null; const plus = /^(\+|00)/.test(s), c = String(country || '').replace(/\D/g, ''); s = s.replace(/^\+|^00/, '').replace(/\+/g, '');
  if (plus) return /^\d{8,15}$/.test(s) ? whole(s) : null; if (!c) return /^\d{10,15}$/.test(s) ? '+' + s : null; const n = c === '7' && /^8\d{10}$/.test(s) ? s.slice(1) : s.replace(/^0+/, '');
  if (WHOLE[c]) return whole(n.startsWith(c) && WHOLE[c].test(n.slice(c.length)) ? n : c + n); return n.length < 7 || n.length > 13 ? null : n.length >= 10 && n.startsWith(c) && n.length >= 8 + c.length ? '+' + n : '+' + c + n;
}
/** The number a guest types next to a country code. A Greek one has to be a mobile, which always starts with 69. */
export function guestPhone(raw, code) { const abroad = /^\s*(\+|00)/.test(String(raw || '')), n = abroad || String(code || '').replace(/\D/g, '') ? phone(raw, code) : null; return n && !abroad && n.startsWith('+30') && !n.startsWith('+3069') ? null : n; }
export const active = st => st.items.filter(i => i.status === 'active');
/** The lowest free hanger. Of two paired devices one offers the odd numbers first and the other the even ones, so they do not pick the same hanger at the same moment. */
export function nextHanger(st) { const used = new Set(active(st).map(i => i.hanger)), free = ok => { for (let n = 1; n <= st.settings.hangers; n++) if (!used.has(n) && ok(n)) return n; return null; }; return (st.pair && free(n => n % 2 !== st.pair.me)) ?? free(() => true); }
/** The ticket of a coat as the guest gets it: the first hanger, the others next to it, and the pieces of all of them. */
export function ticketOf(st, i) { const l = together(st, i), a = l[0] || i; return l.length < 2 ? a : { ...a, pieces: l.reduce((s, x) => s + x.pieces, 0), also: l.slice(1).map(x => x.hanger) }; }
/** Every change returns { ok, state, item } or { ok: false, error } and leaves the old state untouched. */
export function checkIn(st, { hanger, phone: p, name = '', note = '', pieces = 1, paid = false, lang = '', party = '', kind = '', how = '' }, now = Date.now()) {
  const n = Number(hanger), tel = p ? phone(p, st.settings.country) : ''; if (!Number.isInteger(n) || n < 1 || n > 99999) return { ok: false, error: 'badHanger' }; if (p && !tel) return { ok: false, error: 'badPhone' };
  if (active(st).some(i => i.hanger === n)) return { ok: false, error: 'hangerBusy' };
  const item = { id: newId(), hanger: n, phone: tel, name: name.trim().slice(0, 60), note: note.trim().slice(0, 120), pieces: Math.max(1, Math.min(20, Math.round(+pieces) || 1)), paid: !!paid, price: priceOf(st.settings, kind), in: now, out: null, status: 'active', ...(known(lang) && { lang }), ...(party && { party }), ...(st.settings.kinds?.some(k => k.n === kind) && { kind }), ...(paid && how === 'card' && { how }) };
  return { ok: true, item, state: { ...st, items: [...st.items, item] } };
}
/** Marks coats whose ticket somebody has held up. A coat that leaves without that keeps `bare`, so that the desk can say so when the ticket turns up later. */
export const shown = (st, ids) => each(st, ids, i => (i.shown || i.status !== 'active' ? i : { ...i, shown: true }));
const change = (st, id, need, patch, whole) => { const it = st.items.find(i => i.id === id); if (!it) return { ok: false, error: 'unknown' }; if (need && it.status !== need) return { ok: false, error: it.status === 'collected' ? 'alreadyOut' : 'notActive', item: it }; const item = whole ? patch(it) : { ...it, ...patch(it) }; return { ok: true, item, state: { ...st, items: st.items.map(i => (i.id === id ? item : i)) } }; };
/** A coat that is no longer waiting for anybody. The mark goes away completely, so a list that never used it stays as it was. */
const calm = ({ want, ...i }) => i, over = (st, id, status, now) => { const r = change(st, id, 'active', () => ({ status, out: now })); if (!r.ok || !r.item.want) return r; const item = calm(r.item); return { ...r, item, state: { ...r.state, items: r.state.items.map(i => (i.id === id ? item : i)) } }; };
export const giveBack = (st, id, now = Date.now()) => { const it = st.items.find(i => i.id === id), r = over(st, id, 'collected', now); if (!r.ok || it.shown) return r; const item = { ...r.item, bare: true }; return { ...r, item, state: { ...r.state, items: r.state.items.map(i => (i.id === id ? item : i)) } }; };
export const cancel = (st, id, now = Date.now()) => over(st, id, 'cancelled', now);
/** What the coats of one ticket share: the id of the first one. A coat that hangs alone is its own ticket. */
export const partyOf = i => i.party || i.id;
/** Every coat on the ticket of this one, the first one first. Cancelled ones are not on it. */
export const together = (st, i) => st.items.filter(x => partyOf(x) === partyOf(i) && x.status !== 'cancelled').sort((a, b) => a.in - b.in || a.hanger - b.hanger);
const each = (st, ids, patch) => { const on = new Set(ids), hit = []; const items = st.items.map(i => { if (!on.has(i.id)) return i; const x = patch(i); if (x !== i) hit.push(x); return x; }); return hit.length ? { ok: true, items: hit, state: { ...st, items } } : { ok: false, error: 'alreadyOut' }; };
/** Gives back every coat of the list that is still inside. */
export const giveAll = (st, ids, now = Date.now()) => each(st, ids, i => (i.status === 'active' ? { ...calm(i), status: 'collected', out: now, ...(!i.shown && { bare: true }) } : i));
/** Paid or not, and `how` is 'card' when it did not go into the drawer. A coat that is paid later than it came keeps the moment, because the money belongs to the night it was paid on. */
const pay = ({ paidAt, how: _, ...i }, paid, now, how) => ({ ...i, paid, ...(paid && { paidAt: now }), ...(paid && how === 'card' && { how }) });
/** Marks a list of coats. What is paid already keeps its moment, and only cash or card can still change. */
export const payAll = (st, ids, paid, now = Date.now(), how = '') => each(st, ids, i => (i.paid !== paid ? pay(i, paid, now, how) : !paid || !i.price || (i.how || '') === how ? i : pay(i, true, i.paidAt ?? i.in, how)));
/** Puts coats on the list of what somebody has to bring. One that is on it already keeps its place in the line. */
export const want = (st, ids, now = Date.now()) => each(st, ids, i => (i.status === 'active' && !i.want ? { ...i, want: now } : i));
export const unwant = (st, ids) => each(st, ids, i => (i.want ? calm(i) : i));
/** The list in the order the coats hang, so that one walk along the rail is enough. `first` marks the ticket that has waited longest, when there is a difference. */
export function wanted(st) { const l = active(st).filter(i => i.want).sort((a, b) => a.hanger - b.hanger), times = l.map(i => i.want), longest = Math.min(...times), told = longest !== Math.max(...times); return l.map(i => ({ ...i, first: told && i.want === longest })); }
/** The rail as a picture: what hangs on every number from `from` to `to`. `age` is 0 for a free one, then 1 under an hour, 2 up to three hours and 3 for longer. */
export function slots(st, from, to, now = Date.now()) { const on = new Map(); for (const i of active(st)) on.set(i.hanger, [...(on.get(i.hanger) || []), i]); return Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => { const n = from + k, coats = on.get(n) || [], hours = coats.length ? (now - Math.min(...coats.map(i => i.in))) / 36e5 : -1; return { n, coats, age: hours < 0 ? 0 : hours < 1 ? 1 : hours < 3 ? 2 : 3, want: coats.some(i => i.want) }; }); }
/** Numbers in use that are higher than the hangers of the venue, for example a coat with a number of its own. */
export const beyond = st => [...new Set(active(st).map(i => i.hanger))].filter(n => n > st.settings.hangers).sort((a, b) => a - b);
/** Puts a coat on another hanger. The guest's ticket opens it by its id, so it stays good, but it still says the first number: `was` keeps that one. */
export function move(st, id, hanger) {
  const n = Number(hanger), it = st.items.find(i => i.id === id); if (!Number.isInteger(n) || n < 1 || n > 99999) return { ok: false, error: 'badHanger' }; if (active(st).some(i => i.id !== id && i.hanger === n)) return { ok: false, error: 'hangerBusy' };
  return change(st, id, 'active', ({ was, ...i }) => { const first = was || i.hanger; return { ...i, hanger: n, ...(first !== n && { was: first }) }; }, true);
}
export const togglePaid = (st, id, now = Date.now()) => change(st, id, null, i => pay(i, !i.paid, now), true);
/** Whether there is a photo of the coat. The photo itself is kept apart, in photos.js. */
export const mark = (st, id, shot) => change(st, id, null, () => ({ shot }));
/** The language of the messages to this guest. */
export const speak = (st, id, lang) => change(st, id, null, () => ({ lang: known(lang) ? lang : 'en' }));
export function undo(st, id) {
  const it = st.items.find(i => i.id === id); if (it && it.status !== 'active' && active(st).some(i => i.hanger === it.hanger)) return { ok: false, error: 'hangerBusy' }; const r = change(st, id, null, ({ bare, ...i }) => ({ ...i, status: 'active', out: null }), true);
  return r.ok && it.out <= st.night.started ? { ...r, state: { ...r.state, past: st.past.map(p => recount(p, it, r.item)) } } : r;
}
/** Finds by hanger number, by the end or the beginning of the phone number, or by the name as it sounds, in Greek or Latin letters. */
export function search(st, q) { q = q.trim(); if (!q) return []; const d = q.replace(/\D/g, ''); return st.items.filter(i => (/^\d+$/.test(q) && (i.hanger === +q || i.was === +q)) || (d.length >= 4 && (i.phone.endsWith(d) || /^\+\d{0,3}$/.test(i.phone.split(d)[0]))) || (d.length >= 10 && i.phone.includes(d.slice(-10))) || (!/^[\d\s+]+$/.test(q) && fits(i.name + ' ' + i.note, q))).sort((a, b) => (a.status === 'active' ? 0 : 1) - (b.status === 'active' ? 0 : 1) || b.in - a.in); }
/** The numbers of this night. A coat that stayed from an earlier one is inside, but it was neither taken nor paid tonight: that night has counted it. */
export function stats(st, now = Date.now()) {
  const l = st.items.filter(i => i.status !== 'cancelled'), here = t => t >= st.night.started, took = l.filter(i => i.paid && here(i.paidAt ?? i.in)), sum = x => cents(x.reduce((s, i) => s + i.price, 0)), card = sum(took.filter(i => i.how === 'card')), came = l.filter(i => here(i.in)), hours = new Map(), k = t => { const d = new Date(t); d.setMinutes(0, 0, 0); return +d; }; for (const i of came) { hours.set(k(i.in), (hours.get(k(i.in)) || 0) + 1); } const ks = [...hours.keys()].sort((a, b) => a - b), series = []; if (ks.length) for (let t = ks[0]; t <= Math.min(k(now), ks[0] + 48 * 36e5); t += 36e5) series.push([t, hours.get(t) || 0]);
  return { inside: l.filter(i => i.status === 'active').length, total: came.length, returned: l.filter(i => i.status === 'collected' && !(i.out <= st.night.started)).length, paid: sum(took), card, cash: cents(sum(took) - card), unpaid: l.filter(owes).length, free: Math.max(0, st.settings.hangers - active(st).length), series };
}
/** The till of tonight. */
export const drawer = st => till(st.night, st.settings, stats(st));
/**
 * What a coat adds to a closed night: whether it came, was given back or stayed, and its money. One that was cancelled in time adds nothing.
 * These are the numbers of closeNight(), read from the times of the coat, so they can be put right when something about that night is learned later.
 */
function worth(p, i) {
  const out = i?.out ?? i?.in; if (!i || (i.status === 'cancelled' && out <= p.to)) return [0, 0, 0, 0]; const gone = i.status !== 'active' && out <= p.to;
  const during = t => t >= p.from && t <= p.to; return [during(i.in), gone && out > p.from, i.in <= p.to && !gone, i.paid && during(i.paidAt || i.in) && (i.price || 0)].map(Number);
}
/** The same closed night after one coat turned out to be different. What somebody counted in the drawer stays as it was counted. */
export function recount(p, was, now) { if (p.sums) return p; const a = worth(p, was), d = worth(p, now).map((v, k) => v - a[k]); return d.some(Boolean) ? { ...p, total: p.total + d[0], returned: p.returned + d[1], left: Math.max(0, p.left + d[2]), paid: cents(p.paid + d[3]) } : p; }
/** A coat that nothing happened to after a moment, and that was gone by then. Only such a coat belongs to a closed night; one that is paid later stays, because its money is of the later night. */
export const done = (i, t) => i.status !== 'active' && Math.max(i.in, i.out || 0, (i.paid && i.paidAt) || 0) <= t;
/** A coat as it was at a moment: what left or was paid later was still there and still open. */
const asOf = (i, t) => { const x = i.status !== 'active' && i.out > t ? { ...i, status: 'active', out: null } : i; return x.paid && x.paidAt > t ? { ...x, paid: false } : x; };
/** Closes the night at a moment, which can be earlier than the present. Phone numbers and names go unless the venue chose to keep them. Coats still inside carry over, and so does every coat that came or left after that moment. */
export function closeNight(st, now = Date.now()) {
  const gone = i => done(i, now), here = { ...st, items: st.items.filter(i => i.in <= now).map(i => asOf(i, now)) }, s = stats(here, now), left = active(here).length, last = Math.max(...here.items.flatMap(i => [i.in, i.out || 0]).filter(t => t >= st.night.started && t <= now), 0), money = shut(st.night, st.settings, s, nightOf(last || now)), scrub = i => (st.settings.keepPhones ? i : { ...i, phone: '', name: '' });
  return { ...st, night: { started: now }, items: st.items.filter(i => !gone(i)).map(i => (i.want && i.want <= now ? calm(i) : i)), past: trim([{ from: st.night.started, to: now, total: s.total, returned: s.returned, left, paid: s.paid, ...(money && { till: money }), items: st.items.filter(gone).map(scrub) }, ...st.past]) };
}

const enc = o => b64(new TextEncoder().encode(JSON.stringify(o))), dec = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
/** What travels in a customer's link, after the # so it never reaches a server: ticket id, hanger, venue and time, and the other hangers of the same ticket. No phone number. */
export const ticketLink = (base, it, st) => `${base}#t=${enc([it.id, it.hanger, st.settings.venue.slice(0, 40), Math.round(it.in / 1000), it.pieces, ...(it.also?.length ? [it.also] : [])])}`;
export const dropLink = (base, st) => `${base}#d=${enc([st.settings.venue.slice(0, 40), st.settings.country])}`;
export const requestLink = (base, { phone: p, name, lang }) => `${base}#r=${enc([p, name.slice(0, 60), ...(lang ? [lang] : [])])}`;
/** What stands on a printed number: it opens that hanger on the device of the desk and says nothing about a guest. */
export const hangerLink = (base, n) => `${base}#h=${n}`;
/** Reads a scanned code or an opened link. Returns { kind: 'ticket' | 'drop' | 'request' | 'hanger', … } or null. */
export function readLink(s) {
  const tag = String(s).match(/#h=(\d{1,5})$/); if (tag) return +tag[1] ? { kind: 'hanger', hanger: +tag[1] } : null; const m = String(s).match(/#([tdr])=([\w-]+)$/); if (!m) return null; try { const a = dec(m[2]); if (!Array.isArray(a)) return null;
    if (m[1] === 't' && typeof a[0] === 'string' && Number.isInteger(a[1])) return { kind: 'ticket', id: a[0], hanger: a[1], venue: String(a[2] || ''), at: a[3] * 1000, pieces: a[4] || 1, ...(Array.isArray(a[5]) && a[5].some(Number.isInteger) && { also: a[5].filter(Number.isInteger).slice(0, 19) }) }; if (m[1] === 'd') return { kind: 'drop', venue: String(a[0] || ''), country: String(a[1] || '').replace(/\D/g, '') }; if (m[1] === 'r' && typeof a[0] === 'string') return { kind: 'request', phone: a[0], name: String(a[1] || ''), ...(known(a[2]) && { lang: a[2] }) }; } catch { /* not ours */ } return null;
}
/** Accepts a backup only if it has the right shape. */
export function readBackup(text) { const s = JSON.parse(text); if (s?.v !== 1 || !Array.isArray(s.items) || !Array.isArray(s.past) || !s.items.every(i => typeof i.id === 'string' && Number.isInteger(i.hanger) && ['active', 'collected', 'cancelled'].includes(i.status) && Number.isFinite(i.in))) throw new Error('shape'); return { ...fresh(), ...s, night: { started: Number.isFinite(s.night?.started) ? s.night.started : Math.min(Date.now(), ...s.items.map(i => i.in)), ...(s.night?.till && { till: entries(s.night.till) }) }, settings: { ...DEFAULTS, ...s.settings, kinds: kinds(s.settings?.kinds) }, items: s.items.map(i => ({ note: '', pieces: 1, price: 0, out: null, ...i, name: String(i.name || ''), phone: String(i.phone || '') })) }; }
