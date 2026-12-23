// Two devices, one list of coats. They talk to each other over the venue's Wi-Fi, and two scanned codes replace a server.
// The first half is plain rules without a browser. The class at the end is the connection itself.
import { active, closeNight, newId } from './store.js';
import { kinds } from './drawer.js';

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
/** Marks what a change touched with its time, so the later of two changes wins on both devices. */
export function stamp(old, next, now = Date.now()) { const was = new Map(old.items.map(i => [i.id, i])); if (next.items.every(i => was.get(i.id) === i)) return next; return { ...next, items: next.items.map(i => (was.get(i.id) === i ? i : { ...i, u: Math.max(now, (was.get(i.id)?.u || 0) + 1) })) }; }
/** A coat as the other device gets it. The guest's name and number stay where the coat was taken; `far` says that there is one. `shot` says that there is a photo, which only goes over when somebody there asks to see it. */
export const outward = i => ({ id: i.id, hanger: i.hanger, note: i.note, pieces: i.pieces, paid: i.paid, price: i.price, in: i.in, out: i.out, status: i.status, u: i.u || i.in, far: !!(i.phone || i.name), shot: !!i.shot, ...(i.party && { party: i.party }), ...(i.paidAt && { paidAt: i.paidAt }), ...(i.paid && { how: i.how || 'cash' }), ...(i.kind && { kind: i.kind }), ...(i.shown && { shown: true }), ...(i.bare && { bare: true }), ...(i.want && { want: i.want }), ...(i.was && { was: i.was }) });
const num = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
const sane = i => i && typeof i.id === 'string' && i.id.length < 40 && Number.isInteger(i.hanger) && num(i.hanger, 1, 99999) && ['active', 'collected', 'cancelled'].includes(i.status) && num(i.in, 1, 9e15) && num(i.u, 1, 9e15) && (i.out == null || num(i.out, 1, 9e15));
const ID = /^[\w-]{1,40}$/, RANK = { active: 0, cancelled: 1, collected: 2 };
/** What the coat is, when it is not a coat. A device with an older version says nothing about it. */
const kindOf = (x, mine) => (typeof x.kind === 'string' ? x.kind.trim().slice(0, 24) : mine?.kind || '');
export function merge(st, list) {
  const by = new Map(st.items.map(i => [i.id, i])); let n = 0;
  for (const x of Array.isArray(list) ? list : []) { if (!sane(x)) continue; const mine = by.get(x.id), at = mine && (mine.u || mine.in); if (mine && (at > x.u || (at === x.u && RANK[mine.status] >= RANK[x.status]))) continue; n++;
    by.set(x.id, { id: x.id, hanger: x.hanger, phone: mine?.phone || '', name: mine?.name || '', note: String(x.note || '').slice(0, 120), pieces: num(x.pieces, 1, 20) ? Math.round(x.pieces) : 1, paid: !!x.paid, price: num(x.price, 0, 1e4) ? x.price : 0, in: x.in, out: x.out ?? null, status: x.status, u: x.u, far: mine ? !!mine.far : !!x.far, shot: typeof x.shot === 'boolean' ? x.shot : !!mine?.shot, ...(Number.isInteger(x.was) && num(x.was, 1, 99999) && { was: x.was }), ...(x.paid && num(x.paidAt, 1, 9e15) && { paidAt: x.paidAt }), ...(x.paid && (typeof x.how === 'string' ? x.how : mine?.how) === 'card' && { how: 'card' }), ...(kindOf(x, mine) && { kind: kindOf(x, mine) }), ...((x.shown === true || mine?.shown) && { shown: true }), ...(x.status === 'collected' && x.bare === true && { bare: true }), ...(mine?.lang && { lang: mine.lang }), ...(ID.test(x.party || mine?.party || '') && { party: x.party || mine.party }), ...(x.status === 'active' && num(x.want, 1, 9e15) && { want: x.want }) }); }
  return n ? { ...st, items: [...by.values()] } : st;
}
/** From a night that is closed here, only the coats that carried over still matter. */
const still = (st, list) => { const have = new Set(st.items.map(i => i.id)); return Array.isArray(list) ? list.filter(x => have.has(x?.id)) : []; };
/** Hangers that hold two coats, which can happen when both devices worked alone for a while. */
export function clashes(st) { const n = new Map(); for (const i of active(st)) n.set(i.hanger, (n.get(i.hanger) || 0) + 1); return [...n].filter(x => x[1] > 1).map(x => x[0]).sort((a, b) => a - b); }
const SHARED = ['venue', 'hangers', 'price', 'currency', 'country', 'pickup', 'kinds', 'cards'];
export const settingsOf = st => Object.fromEntries(SHARED.map(k => [k, st.settings[k]]));
function dress(st, s) { if (!s || typeof s !== 'object') return st; const ok = { venue: v => typeof v === 'string' && v.length <= 40, pickup: v => typeof v === 'string' && v.length <= 30, hangers: v => Number.isInteger(v) && num(v, 1, 99999), price: v => num(v, 0, 9999.99), currency: v => /^[A-Z]{3}$/.test(v), country: v => /^\d{1,3}$/.test(v), kinds: Array.isArray, cards: v => typeof v === 'boolean' }; return { ...st, settings: { ...st.settings, ...Object.fromEntries(SHARED.filter(k => ok[k](s[k])).map(k => [k, k === 'kinds' ? kinds(s[k]) : s[k]])) } }; }
/**
 * What the first words of the other device mean for this one. `id` names the pair, and `me` is 0 on the device that showed the first code and 1 on the other.
 * Returns the new state and what to send back: the coats, or a new hello when the other one is a night behind. On a first meeting the second device takes the night and the
 * settings of the first. Later the newer night wins, because one of them closed it.
 */
export function greet(st, x, id, me) {
  const known = st.pair?.id === id && x.met === true; let s = { ...st, pair: { id, me } }; if (!num(x.night, 1, 9e15)) return { state: st };
  if (!known) { if (me === 1) s = dress({ ...s, night: { started: x.night } }, x.settings); return { state: merge(s, x.items), reply: 'items' }; }
  if (x.night < st.night.started) return { state: merge(s, still(st, x.items)), reply: 'hello' }; const behind = x.night > st.night.started; if (behind) s = closeNight(s, x.night);
  return { state: merge(me === 1 ? dress(s, x.settings) : s, x.items), reply: behind && 'items' };
}
/** Any later message. */
export function hear(st, x) {
  if (x.t === 'items') return merge(st, x.night === st.night.started ? x.items : still(st, x.items)); if (x.t === 'settings') return dress(st, x.settings); if (x.t === 'close' && num(x.at, 1, 9e15) && x.at > st.night.started) return closeNight(st, x.at); return st;
}
export const coats = st => ({ t: 'items', night: st.night.started, items: st.items.map(outward) });
export const hello = (st, id) => ({ t: 'hello', met: st.pair?.id === id, night: st.night.started, settings: settingsOf(st), items: st.items.map(outward) });
/** What to send after a change on this device. */
export function news(old, next) {
  const out = []; if (next.night.started !== old.night.started) out.push({ t: 'close', at: next.night.started }); const was = new Map(old.items.map(i => [i.id, i])), l = next.items.filter(i => was.get(i.id) !== i && (i.u || 0) !== (was.get(i.id)?.u || 0)); if (l.length) out.push({ t: 'items', night: next.night.started, items: l.map(outward) });
  if (SHARED.some(k => old.settings[k] !== next.settings[k])) out.push({ t: 'settings', settings: settingsOf(next) }); return out;
}

// ---------- the connection ----------
const gathered = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const end = () => { clearTimeout(t); ok(); }, t = setTimeout(end, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') end(); }); });
const PART = 60000;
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
