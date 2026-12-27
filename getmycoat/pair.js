// Two devices, one list of coats. They talk to each other over the venue's Wi-Fi, and two scanned codes replace a server.
// The first half is plain rules without a browser. The class at the end is the connection itself.
import { active, closeNight, done, newId, recount } from './store.js'; import { merge as mergeFinds, outward as findsOf } from './finds.js';
import { kinds } from './drawer.js'; import { hour } from './last.js'; import { gaps } from './shelves.js';

// ---------- what the codes hold ----------
const b64 = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), unb64 = s => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
const enc = o => b64(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))), dec = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(unb64(s), c => c.charCodeAt(0))));
const line = (sdp, k) => new RegExp(`^a=${k}:(.*)$`, 'm').exec(sdp)?.[1].trim() || '';
/** A connection description is over a thousand characters. A code needs only the parts that differ: two secrets, the fingerprint and the addresses. */
export function squeeze(sdp) {
  const all = [...sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gim)].map(m => [m[1], +m[2]]), v4 = all.filter(a => !a[0].includes(':')), fp = line(sdp, 'fingerprint').replace(/^sha-256 /i, '').split(':');
  if (fp.length !== 32) throw new Error('fingerprint'); return [line(sdp, 'ice-ufrag'), line(sdp, 'ice-pwd'), b64(fp.map(x => String.fromCharCode(parseInt(x, 16))).join('')), ...(v4.length ? v4 : all).slice(0, 4)];
}
/** Writes the whole description again from those parts. Null when a part is not what it should be, because the code came from outside. */
export function stretch(p, type) {
  if (!Array.isArray(p) || p.length < 4 || p.length > 7) return null; const [user, pass, fp, ...at] = p, word = /^[A-Za-z0-9+/]+$/; let hex; try { hex = [...unb64(fp)].map(c => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()); } catch { return null; }
  if (!word.test(user) || !word.test(pass) || hex.length !== 32 || !at.every(a => Array.isArray(a) && /^[\w.:-]{3,64}$/.test(a[0]) && Number.isInteger(a[1]) && a[1] > 0 && a[1] < 65536)) return null;
  return ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', ...at.map((a, i) => `a=candidate:${i + 1} 1 udp ${2113937151 - i * 256} ${a[0]} ${a[1]} typ host`), `a=ice-ufrag:${user}`, `a=ice-pwd:${pass}`, `a=fingerprint:sha-256 ${hex.join(':')}`, `a=setup:${type === 'offer' ? 'actpass' : 'active'}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ''].join('\r\n');
}
/** The first device shows #p=…, the second answers with #q=…. Both go after the #, so no server sees them, and neither says anything about a guest. */
export const inviteLink = (base, { id, venue, sdp }) => `${base}#p=${enc([id, venue.slice(0, 40), squeeze(sdp)])}`;
export const answerLink = (base, { id, sdp }) => `${base}#q=${enc([id, squeeze(sdp)])}`;
export function readPair(s) {
  const m = /#([pq])=([\w-]+)$/.exec(String(s).trim()); if (!m) return null; try { const a = dec(m[2]), offer = m[1] === 'p', sdp = stretch(a[offer ? 2 : 1], offer ? 'offer' : 'answer'); return sdp && typeof a[0] === 'string' ? { kind: offer ? 'invite' : 'answer', id: a[0].slice(0, 24), venue: offer ? String(a[1] || '').slice(0, 40) : '', sdp } : null; } catch { return null; }
}

// ---------- one list ----------
/**
 * What can change on a coat, in parts that have nothing to do with each other. While the connection is gone, one device may take the money and the other one hand the coat over.
 * So the later change of each part counts, not the later copy of the whole coat.
 */
const PARTS = [i => [RANK[i.status], i.out ?? 0, i.status === 'collected' && !!i.bare], i => [!!i.paid, (i.paid && i.paidAt) || 0, !!i.paid && i.how === 'card'], i => [i.hanger, i.was || 0], i => [(i.status === 'active' && i.want) || 0, (i.status === 'active' && i.lost) || 0], i => [i.note, i.pieces, i.price, i.kind || '', i.party || '', !!i.shot]];
const RANK = { active: 0, cancelled: 1, collected: 2 }, same = (a, b, k) => JSON.stringify(PARTS[k](a)) === JSON.stringify(PARTS[k](b));
/** When each part changed last. A device with an older version only knows one moment for the whole coat. */
const times = i => (Array.isArray(i.at) && i.at.length === PARTS.length && i.at.every(t => num(t, 1, i.u)) ? i.at : PARTS.map(() => i.u || i.in));
/**
 * Marks what a change touched with its time. A change always gets a later time than what it changed, also when the clocks of the two devices do not agree.
 * What happens tonight did not happen before the night began. A clock that says so is behind that of the device which began it, so the beginning of the night stands instead.
 */
export function stamp(old, next, now = Date.now()) {
  const was = new Map(old.items.map(i => [i.id, i])); if (next.items.every(i => was.get(i.id) === i)) return next; const night = next.night?.started, behind = now < night; let n = 0;
  return { ...next, items: next.items.map(i => {
    const w = was.get(i.id); if (w === i) return i; if (!w) return { ...i, u: Math.max(now, 1), ...(behind && { in: night + ++n, u: night + n }) }; const at = times(w), t = Math.max(now, (w.u || 0) + 1, ...at.map(x => x + 1)), kept = PARTS.map((_, k) => same(w, i, k));
    return { ...i, u: t, at: at.map((x, k) => (kept[k] ? x : t)), ...(behind && !kept[0] && i.status !== 'active' && { out: night + 1 }), ...(behind && !kept[1] && i.paid && { paidAt: night + 1 }) };
  }) };
}
/** A coat as the other device gets it. The guest's name and number stay where the coat was taken; `far` says that there is one. `shot` says that there is a photo, which only goes over when somebody there asks to see it. */
export const outward = i => ({ id: i.id, hanger: i.hanger, note: i.note, pieces: i.pieces, paid: i.paid, price: i.price, in: i.in, out: i.out, status: i.status, u: i.u || i.in, far: !!(i.phone || i.name), shot: !!i.shot, ...(i.at && { at: i.at }), ...(i.party && { party: i.party }), ...(i.paidAt && { paidAt: i.paidAt }), ...(i.paid && { how: i.how || 'cash' }), ...(i.kind && { kind: i.kind }), ...(i.shown && { shown: true }), ...(i.bare && { bare: true }), ...(i.want && { want: i.want }), ...(i.lost && { lost: i.lost }), ...(i.was && { was: i.was }) });
const num = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
const sane = i => i && typeof i.id === 'string' && i.id.length < 40 && Number.isInteger(i.hanger) && num(i.hanger, 1, 99999) && ['active', 'collected', 'cancelled'].includes(i.status) && num(i.in, 1, 9e15) && num(i.u, 1, 9e15) && (i.out == null || num(i.out, 1, 9e15));
const ID = /^[\w-]{1,40}$/;
/** A coat of the other device with only what can be true. What an older version does not say is taken from the copy that is here. */
const clean = (x, mine) => ({ id: x.id, hanger: x.hanger, note: String(x.note || '').slice(0, 120), pieces: num(x.pieces, 1, 20) ? Math.round(x.pieces) : 1, paid: !!x.paid, price: num(x.price, 0, 1e4) ? x.price : 0, in: x.in, out: x.out ?? null, status: x.status, u: x.u, at: times(x), far: !!x.far, shot: typeof x.shot === 'boolean' ? x.shot : !!mine?.shot, shown: x.shown === true, bare: x.status === 'collected' && x.bare === true, was: Number.isInteger(x.was) && num(x.was, 1, 99999) ? x.was : 0, paidAt: x.paid && num(x.paidAt, 1, 9e15) ? x.paidAt : 0, how: x.paid && (typeof x.how === 'string' ? x.how : mine?.how) === 'card' ? 'card' : '', kind: typeof x.kind === 'string' ? x.kind.trim().slice(0, 24) : mine?.kind || '', party: typeof x.party === 'string' && ID.test(x.party) ? x.party : mine?.party || '', want: x.status === 'active' && num(x.want, 1, 9e15) ? x.want : 0, lost: x.status === 'active' && num(x.lost, 1, 9e15) ? x.lost : 0 });
/** One coat out of two copies: part by part the later one. When both changed in the same moment, both devices still have to choose the same. Gives back `mine` itself when the other copy says nothing new. */
function blend(mine, other) {
  const x = clean(other, mine), a = mine && times(mine), later = k => !mine || x.at[k] > a[k] || (x.at[k] === a[k] && JSON.stringify(PARTS[k](x)) > JSON.stringify(PARTS[k](mine))), [life, money, place, call, rest] = PARTS.map((_, k) => (later(k) ? x : mine)), shown = x.shown || !!mine?.shown;
  if (mine && [life, money, place, call, rest].every(i => i === mine) && shown === !!mine.shown) return mine; const at = PARTS.map((_, k) => (mine ? Math.max(a[k], x.at[k]) : x.at[k])), u = Math.max(x.u, mine?.u || 0), { status } = life;
  return { id: x.id, hanger: place.hanger, phone: mine?.phone || '', name: mine?.name || '', note: rest.note, pieces: rest.pieces, paid: money.paid, price: rest.price, in: mine?.in ?? x.in, out: life.out ?? null, status, u, ...(at.some(t => t !== u) && { at }), far: mine ? !!mine.far : x.far, shot: !!rest.shot, ...(place.was && { was: place.was }), ...(money.paidAt && { paidAt: money.paidAt }), ...(money.how === 'card' && { how: 'card' }), ...(rest.kind && { kind: rest.kind }), ...(shown && { shown }), ...(status === 'collected' && life.bare && { bare: true }), ...(mine?.lang && { lang: mine.lang }), ...(mine?.told && { told: mine.told }), ...(rest.party && { party: rest.party }), ...(status === 'active' && call.want && { want: call.want }), ...(status === 'active' && call.lost && { lost: call.lost }) };
}
/** Puts the coats of the other device into the list. A coat that left before this night began goes to the closed night in which it left. With `first` the closed nights stay as they are, because the two devices did not share them. */
export function merge(st, list, first = false) {
  const here = new Map(st.items.map(i => [i.id, i])), before = new Map(), after = new Map(); for (const p of st.past) for (const i of p.items || []) if (!before.has(i.id)) before.set(i.id, i);
  for (const x of Array.isArray(list) ? list : []) { if (!sane(x)) continue; const was = after.get(x.id) || here.get(x.id) || before.get(x.id), now = blend(was, x); if (now !== was) after.set(x.id, now); }
  if (!after.size) return st; let past = st.past; const put = new Map();
  for (const [id, now] of after) {
    const was = here.get(id) || before.get(id), out = now.out ?? now.in, home = done(now, st.night.started) ? past.findIndex(p => !p.sums && out > p.from && out <= p.to) : -1; if (!first) past = past.map(p => recount(p, was, now));
    if (home >= 0) { here.delete(id); put.set(id, home); } else if (was || !done(now, st.night.started)) here.set(id, now);
  }
  if (past !== st.past) past = past.map((p, k) => { const l = p.items || [], in_ = [...after.values()].filter(i => put.get(i.id) === k); return in_.length || l.some(i => after.has(i.id)) ? { ...p, items: [...l.filter(i => !after.has(i.id)), ...in_] } : p; });
  return { ...st, items: [...here.values()], past };
}
/** Hangers that hold two coats, which can happen when both devices worked alone for a while. */
export function clashes(st) { const n = new Map(); for (const i of active(st)) n.set(i.hanger, (n.get(i.hanger) || 0) + 1); return [...n].filter(x => x[1] > 1).map(x => x[0]).sort((a, b) => a - b); }
const SHARED = ['venue', 'hangers', 'price', 'currency', 'country', 'pickup', 'until', 'skip', 'kinds', 'cards'];
export const settingsOf = st => Object.fromEntries(SHARED.map(k => [k, st.settings[k]]));
function dress(st, s) { if (!s || typeof s !== 'object') return st; const ok = { venue: v => typeof v === 'string' && v.length <= 40, pickup: v => typeof v === 'string' && v.length <= 30, until: v => v === hour(v), skip: v => typeof v === 'string' && v === gaps(v), hangers: v => Number.isInteger(v) && num(v, 1, 99999), price: v => num(v, 0, 9999.99), currency: v => /^[A-Z]{3}$/.test(v), country: v => /^\d{1,3}$/.test(v), kinds: Array.isArray, cards: v => typeof v === 'boolean' }; return { ...st, settings: { ...st.settings, ...Object.fromEntries(SHARED.filter(k => ok[k](s[k])).map(k => [k, k === 'kinds' ? kinds(s[k]) : s[k]])) } }; }
/** The night closes at the moment the other device says. */
const shut = (st, at) => stamp(st, closeNight(st, at), at);
/**
 * What the first words of the other device mean for this one. `id` names the pair, and `me` is 0 on the device that showed the first code and 1 on the other.
 * Returns the new state and what to send back: the coats, or a new hello when the other one is a night behind. On a first meeting the second device takes the night and the
 * settings of the first. Later the newer night wins, because one of them closed it. `late` holds the coats of the nights that were closed here while the other one was away:
 * without them it would believe that a coat still hangs which left long ago.
 */
export function greet(st, x, id, me) {
  const known = st.pair?.id === id && x.met === true; if (!num(x.night, 1, 9e15)) return { state: st }; let s = { ...st, pair: { id, me, night: known ? st.pair.night ?? st.night.started : me === 1 ? x.night : st.night.started } };
  s = mergeFinds(s, x); if (!known) { if (me === 1) s = dress({ ...s, night: { started: x.night } }, x.settings); return { state: merge(s, x.items, true), reply: 'items' }; }
  const behind = x.night > st.night.started, since = num(x.since, 1, 9e15) ? x.since : x.night; if (behind) s = shut(s, x.night); s = merge(me === 1 && x.night >= st.night.started ? dress(s, x.settings) : s, x.items);
  const nights = s.past.filter(p => p.to > since), old = nights.length ? [...s.items.filter(i => i.status !== 'active'), ...nights.flatMap(p => p.items || [])] : [], late = old.length ? { t: 'items', night: s.night.started, items: old.map(outward), upto: s.night.started } : null;
  return { state: s, reply: behind ? 'items' : x.night < st.night.started && 'hello', ...(late && { late }) };
}
/** Any later message. */
export function hear(st, x) {
  if (x.t === 'items') { const s = mergeFinds(merge(st, x.items), x); return s.pair && num(x.upto, 1, 9e15) && x.upto !== s.pair.night ? { ...s, pair: { ...s.pair, night: x.upto } } : s; } if (x.t === 'settings') return dress(st, x.settings); if (x.t === 'close' && num(x.at, 1, 9e15) && x.at > st.night.started) return shut(st, x.at); return st;
}
export const coats = st => ({ t: 'items', night: st.night.started, items: st.items.map(outward), ...findsOf(st) });
/** `since` is the last night of which this device knows everything. */
export const hello = (st, id) => ({ t: 'hello', met: st.pair?.id === id, night: st.night.started, since: st.pair?.night ?? st.night.started, settings: settingsOf(st), items: st.items.map(outward), ...findsOf(st) });
/** What to send after a change on this device. */
export function news(old, next) {
  const out = []; if (next.night.started !== old.night.started) out.push({ t: 'close', at: next.night.started }); const was = new Map(old.items.map(i => [i.id, i])), l = next.items.filter(i => was.get(i.id) !== i && (i.u || 0) !== (was.get(i.id)?.u || 0)), found = findsOf(next, old); if (l.length || found.finds || found.asks) out.push({ t: 'items', night: next.night.started, items: l.map(outward), ...found });
  if (SHARED.some(k => old.settings[k] !== next.settings[k])) out.push({ t: 'settings', settings: settingsOf(next) }); return out;
}

// ---------- the connection ----------
const gathered = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const end = () => { clearTimeout(t); ok(); }, t = setTimeout(end, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') end(); }); });
const PART = 60000;
/** Keeps the screen on while the two are connected, because a phone that sleeps ends the connection. One lock at a time: a tap on the name of a field makes two clicks, and each of them asks. One that is granted when nobody wants it any more is given back. */
export function lamp(wake = globalThis.navigator?.wakeLock, seen = () => document.visibilityState === 'visible') {
  let lock = null, asked = false, wanted = false; const off = l => l?.release().catch(() => {});
  return async on => {
    wanted = on; if (!on) { off(lock); lock = null; return; } if (asked || (lock && !lock.released) || !seen()) return;
    asked = true; try { const l = await wake?.request('screen'); if (wanted) lock = l; else off(l); } catch { /* the browser said no, and the next tap asks again */ } asked = false;
  };
}
/** on.open(), on.message(object), on.lost(). There is no outside server in it, so both devices must be on the same network. */
export class Link {
  constructor(on) { this.on = on; this.up = false; this.over = false; this.pc = new RTCPeerConnection({ iceServers: [] }); this.pc.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(this.pc.connectionState)) this.drop(); }); }
  use(ch) { this.ch = ch; let parts = ''; ch.onopen = () => { this.up = true; this.on.open(); }; ch.onclose = () => this.drop(); ch.onmessage = e => { if (typeof e.data !== 'string') return; parts += e.data.slice(1); if (parts.length > 5e6) return this.close(); if (e.data[0] === '+') return; const s = parts; parts = ''; let x; try { x = JSON.parse(s); } catch { return; } if (x && typeof x === 'object') this.on.message(x); }; }
  async invite(base, venue, id = newId()) { this.use(this.pc.createDataChannel('coats')); await this.pc.setLocalDescription(await this.pc.createOffer()); await gathered(this.pc); this.id = id; return inviteLink(base, { id, venue, sdp: this.pc.localDescription.sdp }); }
  async accept(x) { if (x.id !== this.id || this.pc.signalingState !== 'have-local-offer') return false; await this.pc.setRemoteDescription({ type: 'answer', sdp: x.sdp }); return true; }
  async join(base, x) { this.id = x.id; this.pc.addEventListener('datachannel', e => this.use(e.channel)); await this.pc.setRemoteDescription({ type: 'offer', sdp: x.sdp }); await this.pc.setLocalDescription(await this.pc.createAnswer()); await gathered(this.pc); return answerLink(base, { id: x.id, sdp: this.pc.localDescription.sdp }); }
  /** Long lists go in parts: every part but the last starts with a plus. */
  send(o) { if (!this.up) return; const s = JSON.stringify(o); try { for (let i = 0; i < s.length || !i; i += PART) this.ch.send((i + PART < s.length ? '+' : '.') + s.slice(i, i + PART)); } catch { this.drop(); } }
  drop() { if (this.over) return; this.over = true; const was = this.up; this.up = false; try { this.pc.close(); } catch { /* it is closed already */ } this.on.lost(was); }
  close() { this.quiet = true; this.drop(); }
}
