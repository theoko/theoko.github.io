import { $, h, fill, toast, download } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { barChart } from '../assets/lib/chart.js';
import { qrcode } from '../assets/vendor/qrcode.mjs';
import * as C from './store.js';
import { T } from './i18n.js';
import { COUNTRIES, G, LANGS, forgotText, fromPhone, homeCode, known, pick, ticketText } from './guest.js';
import * as P from './prints.js';
import { scan } from './scan.js';
import { sampleNight, guest, tick, TASKS } from './practice.js';
import * as D from './pair.js';
import * as Pix from './photos.js';
import { nights as allNights, overview, topHour, median as mid } from './nights.js';

const KEY = 'getmycoat:v1', PRACTICE = 'getmycoat:practice', THEME = 'getmycoat:theme', LANG = 'getmycoat:lang', GUEST = 'getmycoat:guest', BASE = location.origin + location.pathname;
/** A practice night lives in this tab only, under its own key. The venue's own coats are not read or written while it runs. */
let practice = (() => { try { return !!sessionStorage.getItem(PRACTICE); } catch { return false; } })();
const load = () => { try { const s = practice ? sessionStorage.getItem(PRACTICE) : localStorage.getItem(KEY); return s ? C.readBackup(s) : C.fresh(); } catch { return C.fresh(); } };
let st = load(), lang = (() => { try { return localStorage.getItem(LANG); } catch { return null; } })() || (/^el\b/i.test(navigator.language || '') ? 'el' : 'en'), view = 'desk', stopCam = null, draft = {}, listF = { q: '', show: 'active' };
const t = k => T[lang][k] ?? T.en[k] ?? k, app = $('#app');
let link = null, pending = null, asked = 0, theirs = new Set();
/** Saves first and only then shows the change, so the screen never claims something the device did not keep. */
function commit(r) { if (!r.ok) { toast(t(r.error)); return null; } if (practice) { try { sessionStorage.setItem(PRACTICE, JSON.stringify(r.state)); } catch { /* the practice night then ends with a reload */ } sweep(st, r.state); st = r.state; return r.item || true; } const old = st, next = D.stamp(old, r.state); if (!keep(next)) return null; tell(old, next); return next.items.find(i => i.id === r.item?.id) || r.item || true; }
function keep(next) { try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { toast(t('saveFail'), 6000); return false; } sweep(st, next); st = next; return true; }
const tell = (old, next) => { if (link?.up) for (const m of D.news(old, next)) link.send(m); };
addEventListener('storage', e => { if (e.key === KEY && !practice) { const old = st; st = load(); tell(old, st); if (!stopCam) draw(); } });

// ---------- photos of coats ----------
const spare = Pix.loose(), photos = () => (practice ? spare : Pix.kept), urls = new Map();
const forget = ids => { for (const id of ids) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } };
/** Erases the photos of coats that left the list. */
function sweep(old, next) { const ids = Pix.gone(old, next); if (ids.length) { forget(ids); photos().drop(ids).catch(() => {}); } }
/** The address of a photo on this device, or nothing when it is on the other one. */
async function photo(id) { if (!urls.has(id)) { const b = await photos().get(id).catch(() => null); if (!b) return null; if (!urls.has(id)) urls.set(id, URL.createObjectURL(b)); } return urls.get(id); }
async function keepPhoto(id, blob) { try { await photos().put(id, blob); forget([id]); commit(C.mark(st, id, true)); return true; } catch { toast(t('shotFail'), 5000); return false; } }
const waiting = new Map();
/** Asks the other device for a photo that it took. */
const farPhoto = id => new Promise(ok => { if (!link?.up) return ok(null); const end = b => { clearTimeout(late); waiting.delete(id); ok(b); }, late = setTimeout(() => end(null), 8000); waiting.set(id, end); link.send({ t: 'photo?', id }); });
/** The small picture next to a coat. On the device that did not take it, a sign that there is one. */
function thumb(i) { const b = h('button', { class: 'thumb', type: 'button', 'aria-label': t('shotOf').replace('{n}', i.hanger), onclick: () => look(i) }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: 'M4 8h3l2-3h6l2 3h3v11H4z', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }), h('circle', { cx: 12, cy: 13, r: 3.4, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6 }))); photo(i.id).then(u => { if (u) fill(b, h('img', { src: u, alt: '' })); }); return b; }
/** The photo in its full size, with what helps to compare it with the coat. */
async function look(i) {
  const box = h('div', { class: 'stack' }, h('p', { class: 'muted' }, t('shotWait'))), d = h('dialog', { class: 'panel photo' }, h('div', { class: 'stack' }, h('h3', {}, t('shotOf').replace('{n}', i.hanger)), box, [i.note, i.pieces > 1 && `${i.pieces} ${t('pieces').toLowerCase()}`].filter(Boolean).length > 0 && h('p', {}, [i.note, i.pieces > 1 && `${i.pieces} ${t('pieces').toLowerCase()}`].filter(Boolean).join(' · ')), h('div', { class: 'row' }, btn(t('done'), () => d.close(), 'primary')))); let mine = null;
  d.addEventListener('close', () => { d.remove(); if (mine) URL.revokeObjectURL(mine); }); document.body.append(d); d.showModal(); let u = await photo(i.id); if (!u) { const b = await farPhoto(i.id); if (b) u = mine = URL.createObjectURL(b); } if (!d.isConnected) { if (mine) URL.revokeObjectURL(mine); return; }
  fill(box, u ? h('img', { src: u, alt: t('shotOf').replace('{n}', i.hanger) }) : h('div', { class: 'note' }, t(link?.up ? 'shotGone' : st.pair ? 'shotFar' : 'shotGone')));
}
/** A button that opens the camera of a phone, or a file on a computer. */
const camera = (label, use, cls = '') => h('label', { class: 'btn filebtn ' + cls }, h('input', { type: 'file', accept: 'image/*', capture: 'environment', onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { use(await Pix.shrink(f)); } catch { toast(t('shotBad'), 5000); } } }), label);

const clock = ms => new Date(ms).toLocaleTimeString(lang === 'el' ? 'el-GR' : 'en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), date = ms => new Date(ms).toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const cash = n => { try { return new Intl.NumberFormat(lang === 'el' ? 'el-GR' : 'en-IE', { style: 'currency', currency: st.settings.currency }).format(n); } catch { return n.toFixed(2); } };
const btn = (label, onclick, cls = '', extra = {}) => h('button', { class: 'btn ' + cls, type: 'button', onclick, ...extra }, label);
const metric = (k, v) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v));
function qr(text, level = 'M') { const q = qrcode(0, level); q.addData(text); q.make(); const n = q.getModuleCount(), m = 2; let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + m} ${y + m}h1v1h-1z`; return h('div', { class: 'qr' }, h('svg', { viewBox: `0 0 ${n + 2 * m} ${n + 2 * m}`, role: 'img', 'aria-label': 'QR', 'shape-rendering': 'crispEdges' }, h('path', { d, fill: '#000' }))); }
async function copy(s, own) { const say = own || { copied: t('copied'), copy: t('copy'), done: t('done') }; try { await navigator.clipboard.writeText(s); toast(say.copied); } catch { const f = h('input', { value: s, readonly: true, 'aria-label': say.copy }), d = h('dialog', { class: 'panel', style: 'color:inherit;width:min(92vw,460px)' }, h('div', { class: 'stack' }, f, btn(say.done, () => d.close()))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); f.select(); } }
/** Asks inside the page instead of through a browser dialog. */
function ask(text, yes, onYes, danger) { const d = h('dialog', { class: 'panel', style: 'color:inherit;max-width:420px' }, h('div', { class: 'stack' }, h('p', {}, text), h('div', { class: 'row' }, btn(yes, () => { d.close(); onYes(); }, danger ? 'danger' : 'primary'), btn(t('keep'), () => d.close())))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); }

// ---------- guest screens ----------
/** A guest reads the page in the language of their phone and can pick another one. */
let speaks = (() => { try { const l = localStorage.getItem(GUEST); if (known(l)) return l; } catch { /* the phone decides */ } return pick(navigator.languages?.length ? navigator.languages : [navigator.language]); })();
$('#glang').onchange = e => { speaks = e.target.value; try { localStorage.setItem(GUEST, speaks); } catch { /* only this visit */ } route(); };
function guestPage(x) {
  const g = G[speaks]; document.title = 'GetMyCoat'; document.documentElement.lang = speaks; app.dir = g.rtl ? 'rtl' : 'ltr'; fill($('#glang'), LANGS.map(l => h('option', { value: l, selected: l === speaks, lang: l }, G[l].name)));
  const when = ms => new Date(ms).toLocaleString(g.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', numberingSystem: 'latn' }), venue = x.venue && h('p', { class: 'label', dir: 'auto', style: 'text-transform:none' }, x.venue);
  if (x.kind === 'ticket') return fill(app, h('div', { class: 'ticket stub' }, venue, h('h1', {}, g.ticket), h('div', {}, h('p', { class: 'muted' }, g.no), h('div', { class: 'big' }, x.hanger)), h('div', { class: 'cut' }), qr(location.href), h('p', { class: 'muted' }, `${g.taken}: ${when(x.at)}`, x.pieces > 1 && [h('br'), `${g.pieces}: ${x.pieces}`]), h('p', {}, g.show), h('div', { class: 'row', style: 'justify-content:center' }, navigator.share && btn(g.share, () => navigator.share({ title: 'GetMyCoat', url: location.href }).catch(() => {})), btn(g.copy, () => copy(location.href, g)))));
  const names = (() => { try { const d = new Intl.DisplayNames([g.locale], { type: 'region' }); return c => d.of(c); } catch { return c => c; } })(), home = homeCode(navigator.languages?.[0] || navigator.language, x.country), all = Object.entries(COUNTRIES).map(([c, n]) => [names(c), String(n), c]).sort((a, b) => a[0].localeCompare(b[0], g.locale));
  if (x.country && !all.some(c => c[1] === x.country)) all.unshift(['', x.country, '']); const chosen = all.find(c => c[1] === (x.code || home) && c[2] !== 'CA') || all[0];
  const err = h('div', { 'aria-live': 'polite' }), code = h('select', { 'aria-label': g.cc, autocomplete: 'tel-country-code' }, all.map(c => h('option', { value: c[1], selected: c === chosen }, `+${c[1]}${c[0] ? ` ${c[0]}` : ''}`))), p = h('input', { id: 'tel', type: 'tel', autocomplete: 'tel-national', inputmode: 'tel', required: true, dir: 'ltr', value: x.typed || '' }), n = h('input', { autocomplete: 'given-name', maxlength: 60, value: x.name || '' }), hint = () => { p.placeholder = code.value === '30' ? '69XXXXXXXX' : ''; }; code.onchange = hint; hint();
  const form = h('form', { class: 'fields', style: 'width:100%;text-align:start', onsubmit: e => { e.preventDefault(); const tel = C.guestPhone(p.value, code.value); if (!tel) return fill(err, h('div', { class: 'note bad' }, g.bad)); fill(app, h('div', { class: 'ticket' }, venue, h('h1', {}, g.desk), qr(C.requestLink(BASE, { phone: tel, name: n.value.trim(), lang: speaks })), h('p', { class: 'mono', dir: 'ltr' }, tel), btn(g.change, () => guestPage({ ...x, typed: p.value, code: code.value, name: n.value })))); } }, h('div', {}, h('label', { class: 'f', for: 'tel' }, g.phone), h('div', { class: 'tel', dir: 'ltr' }, code, p)), h('label', { class: 'f' }, g.who, n), err, h('button', { class: 'btn primary lg' }, g.make));
  fill(app, h('div', { class: 'ticket' }, venue, h('h1', {}, g.drop), h('p', { class: 'muted' }, g.dropS), form));
}

// ---------- desk ----------
const list = (l, after) => [h('div', { class: 'thr' }, ['colN', 'colWho', 'colAt', 'colSt'].map(k => h('div', {}, t(k)))), l.map(i => coat(i, after))];
function coat(i, after = draw) {
  const act = r => { const it = commit(r); if (it) { if (it.id === seen.scan && it.status === 'collected') did('scan'); if (seen.find && it.status === 'collected' && it.id !== seen.scan) did('find'); after(it); } }, on = i.status === 'active';
  return h('div', { class: 'coat' }, h('div', { class: 'n' }, i.hanger), h('div', { class: i.shot ? 'who shot' : 'who' }, i.shot && thumb(i), h('div', {}, h('div', {}, [i.name, i.phone].filter(Boolean).join(' · ') || h('span', { class: 'muted' }, i.far ? t('farWho') : '—')), h('div', { class: 'small muted' }, [i.note, i.pieces > 1 && `${i.pieces} ${t('pieces').toLowerCase()}`, !i.paid && i.status !== 'cancelled' && t('unpaid')].filter(Boolean).join(' · ')))),
    h('div', { class: 'at' }, clock(on ? i.in : i.out)), h('div', { class: 'st' }, h('span', { class: `pill${on ? ' on' : ''}` }, t(on ? 'on' : i.status === 'collected' ? 'given' : 'cancelled'))),
    h('div', { class: 'row' }, on ? [btn(t('giveBack'), () => { act(C.giveBack(st, i.id)); toast(`${t('hangerNo')} ${i.hanger}: ${t('given').toLowerCase()}`); }, 'primary sm'), btn(t('openTicket'), () => ticket(i), 'sm'), i.phone && Date.now() - i.in > 36e5 && btn(t('remind'), () => remind(i), 'sm')] : btn(t('undo'), () => act(C.undo(st, i.id)), 'sm')));
}
/** Buttons that open a ready message in the phone's own apps. */
const send = (i, msg) => { if (practice) return h('p', { class: 'small muted' }, t('pNoSend')); const num = i.phone.replace(/\D/g, ''); return [num && h('a', { class: 'btn primary', href: `sms:+${num}?&body=${encodeURIComponent(msg)}` }, t('sms')), num && h('a', { class: 'btn', href: `https://wa.me/${num}?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener noreferrer' }, t('whatsapp')), navigator.share && btn(t('share'), () => navigator.share({ title: 'GetMyCoat', text: msg }).catch(() => {}))]; };
/** Lets the desk pick the language of the messages to a guest. It starts with the language of the guest's phone, or of the country of the number. */
const tongue = (i, change) => h('label', { class: 'f' }, t('msgLang'), h('select', { onchange: e => { const it = commit(C.speak(st, i.id, e.target.value)); if (it) { i = it; change(e.target.value); } } }, LANGS.map(l => h('option', { value: l, selected: l === (i.lang || lang) }, G[l].name))));
function remind(i) { did('remind'); const box = h('div', { class: 'stack' }), say = l => { const msg = forgotText(i, st, l); fill(box, h('p', { class: 'msg', dir: G[l].rtl ? 'rtl' : 'ltr' }, msg), h('div', { class: 'row' }, send(i, msg), btn(t('done'), () => d.close()))); }, d = h('dialog', { class: 'panel', style: 'color:inherit;width:min(92vw,460px)' }, h('div', { class: 'stack' }, h('h3', {}, `${t('remindH')}, ${t('hangerNo').toLowerCase()} ${i.hanger}`), tongue(i, say), box, h('p', { class: 'small muted' }, t('remindS')))); say(i.lang || lang); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); }
function ticket(i, first) {
  view = 'ticket'; halt(); const url = C.ticketLink(BASE, i, st), sending = h('div', { class: 'row', style: 'justify-content:center' }), say = l => fill(sending, send(i, ticketText(i, st, url, l)), btn(t('copy'), () => copy(url))); say(i.lang || lang);
  const paidBtn = h('span'), paid = () => { const x = st.items.find(y => y.id === i.id); fill(paidBtn, btn(x.paid ? `✓ ${t('paid')} ${cash(x.price)}` : `${t('markPaid')} ${cash(x.price)}`, () => { commit(C.togglePaid(st, i.id)); paid(); }, 'sm', { 'aria-pressed': x.paid })); }; paid();
  const pic = h('div', { class: 'stack shotbox' }), drawPic = () => { const x = st.items.find(y => y.id === i.id); fill(pic, x.shot && thumb(x), h('div', { class: 'row', style: 'justify-content:center' }, camera(t(x.shot ? 'shotAgain' : 'shotAdd'), async b => { if (await keepPhoto(i.id, b)) drawPic(); }, 'sm'), x.shot && btn(t('shotDrop'), () => { forget([i.id]); photos().drop([i.id]).catch(() => {}); commit(C.mark(st, i.id, false)); drawPic(); }, 'sm'))); }; drawPic(); if (first) first.then(ok => ok && drawPic());
  fill(app, h('div', { class: 'ticket stub' }, st.settings.venue && h('p', { class: 'label' }, st.settings.venue), h('div', {}, h('p', { class: 'muted' }, t('hangerNo')), h('div', { class: 'big' }, i.hanger)), h('div', { class: 'cut' }), qr(url), h('p', { class: 'muted' }, t('customerScan')), sending, i.phone && !practice && tongue(i, say), paidBtn, pic, btn(t('next'), () => { view = 'desk'; draw(); }, 'primary lg'), btn(t('cancel'), () => { if (commit(C.cancel(st, i.id))) { view = 'desk'; draw(); } }, 'sm danger')));
}
function halt() { stopCam?.(); stopCam = null; }
function desk() {
  const next = C.nextHanger(st), hg = h('input', { id: 'hanger', type: 'number', inputmode: 'numeric', min: 1, value: draft.hanger ?? next ?? '', oninput: e => { draft.hanger = e.target.value; } }), step = d => { hg.value = Math.max(1, (+hg.value || 0) + d); draft.hanger = hg.value; };
  const f = (k, type, attrs = {}) => h('input', { type, value: draft[k] ?? '', oninput: e => { draft[k] = e.target.value; }, ...attrs }), paid = h('input', { type: 'checkbox', checked: draft.paid, onchange: e => { draft.paid = e.target.checked; } });
  const shotBox = h('div', { class: 'shotform' }), drawShot = () => { const u = draft.shot && URL.createObjectURL(draft.shot); fill(shotBox, u && h('img', { src: u, alt: t('shotTake'), onload: () => URL.revokeObjectURL(u) }), h('div', { class: 'stack' }, h('div', { class: 'row' }, camera(t(u ? 'shotAgain' : 'shotTake'), b => { draft.shot = b; drawShot(); }, u ? 'sm' : ''), u && btn(t('shotDrop'), () => { delete draft.shot; drawShot(); }, 'sm')), u && h('p', { class: 'small muted' }, t('shotS')))); }; drawShot();
  const take = h('form', { class: 'panel fields', onsubmit: e => { e.preventDefault(); const it = commit(C.checkIn(st, { hanger: hg.value, phone: draft.phone, name: draft.name || '', note: draft.note || '', pieces: draft.pieces || 1, paid: draft.paid, lang: draft.phone ? draft.lang || fromPhone(C.phone(draft.phone, st.settings.country), lang) : '' })); if (it) { const shot = draft.shot; draft = {}; did('take'); if (!practice) navigator.storage?.persist?.(); ticket(it, shot && keepPhoto(it.id, shot)); } } }, h('h2', {}, t('checkin')), next == null && h('div', { class: 'note warn' }, t('full')), h('label', { class: 'f', for: 'hanger' }, t('hanger')), h('div', { class: 'step' }, btn('−', () => step(-1), '', { 'aria-label': '−1' }), hg, btn('+', () => step(1), '', { 'aria-label': '+1' })), h('label', { class: 'f' }, t('phone'), f('phone', 'tel', { inputmode: 'tel', autocomplete: 'off' })), h('div', { class: 'fields two' }, h('label', { class: 'f' }, t('name'), f('name', 'text', { autocomplete: 'off', maxlength: 60 })), h('label', { class: 'f' }, t('pieces'), f('pieces', 'number', { min: 1, max: 20, value: draft.pieces ?? 1 }))), h('label', { class: 'f' }, t('note'), f('note', 'text', { placeholder: t('notePh'), autocomplete: 'off', maxlength: 120 })), shotBox, h('label', { class: 'check' }, paid, `${t('paid')} ${cash(st.settings.price)}`), h('button', { class: 'btn primary lg' }, t('save')));
  const hits = h('div'), camBox = h('div'), q = h('input', { id: 'find', type: 'search', placeholder: t('findPh'), 'aria-label': t('findPh'), oninput: () => { seen.find = !!q.value.trim(); theirs = new Set(); look(); if (link?.up && q.value.trim()) link.send({ t: 'find', n: ++asked, q: q.value.trim().slice(0, 40) }); } });
  /** What this device finds, and then what the other one found by a name or a number that only it has. */
  const look = () => { const l = C.search(st, q.value); show([...l, ...st.items.filter(i => theirs.has(i.id) && !l.includes(i))], q.value); };
  const show = (l, text) => fill(hits, !text ? null : l.length ? l.slice(0, 8).map(i => coat(i, () => { q.value = ''; draw(); })) : h('p', { class: 'muted' }, t('none')));
  const camBtn = btn(t('scan'), async () => {
    if (stopCam) { halt(); fill(camBox); camBtn.textContent = t('scan'); return; } const v = h('video'); fill(camBox, h('div', { class: 'stack' }, h('div', { class: 'cam' }, v), h('p', { class: 'small muted' }, t('aim')))); camBtn.textContent = t('stop'); let lastBad = 0;
    try { stopCam = await scan(v, s => { const x = C.readLink(s); if (!x && D.readPair(s)?.kind === 'invite') { stopCam = null; location.hash = s.slice(s.indexOf('#') + 1); return true; } if (!x || x.kind === 'drop') { if (Date.now() - lastBad > 3000) { lastBad = Date.now(); toast(t('notOurs')); } return false; } stopCam = null; navigator.vibrate?.(60); fill(camBox); camBtn.textContent = t('scan'); scanned(x); return true; }); } catch { stopCam = null; fill(camBox, h('div', { class: 'note bad' }, t('noCam'))); camBtn.textContent = t('scan'); }
  }, 'lg');
  const scanned = x => { if (x.kind === 'hanger') { const on = C.active(st).find(y => y.hanger === x.hanger); if (on) return fill(hits, coat(on)); draft.hanger = hg.value = x.hanger; return toast(t('freeH').replace('{n}', x.hanger), 5000); } if (x.kind === 'request') { draft = { ...draft, phone: x.phone, name: x.name, lang: x.lang }; draw(); toast(t('reqRead'), 5000); return; } const i = st.items.find(y => y.id === x.id); if (!i) return fill(hits, h('div', { class: 'note bad' }, t('unknown'))); seen.scan = i.id; fill(hits, i.status !== 'active' && h('div', { class: 'note bad' }, t(i.status === 'collected' ? 'alreadyOut' : 'notActive')), coat(i)); };
  desk.scanned = scanned; const stats = h('div', { class: 'stats' }), coats = h('div', { class: 'panel coats' }), top = h('div');
  /** Draws what the other device can change, and leaves the form, the search and the camera alone. */
  desk.fresh = () => { const last = [...st.items].sort((a, b) => (b.out || b.in) - (a.out || a.in)).slice(0, 8), s = C.stats(st); fill(top, head(t('dash')), D.clashes(st).map(n => h('div', { class: 'note warn', role: 'alert' }, t('clash').replace('{n}', n)))); fill(stats, metric(t('kInside'), s.inside), metric(t('kReturned'), s.returned), metric(t('kTotal'), s.total), metric(t('kFree'), s.free)); if (draft.hanger == null) hg.value = C.nextHanger(st) ?? ''; if (q.value.trim()) look();
    fill(coats, h('div', { class: 'coats-h' }, h('h3', {}, t('coatsH')), st.items.length > 8 && h('a', { class: 'btn sm', href: '#items' }, `${t('seeAll')} (${st.items.length})`)), last.length ? list(last) : h('div', { class: 'empty' }, h('p', {}, t('empty')), !practice && btn(t('pStart'), startPractice, 'sm'))); };
  fill(app, top, stats,
    h('div', { class: 'deskgrid' }, take, h('div', { class: 'panel stack' }, h('h2', {}, t('find')), camBtn, camBox, q, h('div', { class: 'coats' }, hits))), coats); desk.fresh();
}
function items() {
  const box = h('div', { class: 'panel coats' }), render = () => { let l = listF.q ? C.search(st, listF.q) : [...st.items].sort((a, b) => a.hanger - b.hanger); if (listF.show) l = l.filter(i => i.status === listF.show); fill(box, l.length ? list(l) : h('div', { class: 'empty' }, t(st.items.length ? 'none' : 'empty'))); };
  fill(app, head(t('items')), h('div', { class: 'stack' }, h('div', { class: 'row' }, h('input', { type: 'search', style: 'max-width:340px', placeholder: t('findPh'), 'aria-label': t('search'), value: listF.q, oninput: e => { listF.q = e.target.value; render(); } }), h('select', { style: 'max-width:180px', 'aria-label': t('all'), onchange: e => { listF.show = e.target.value; render(); } }, [['active', 'onlyIn'], ['collected', 'onlyOut'], ['', 'all']].map(([v, k]) => h('option', { value: v, selected: listF.show === v }, t(k))))), box)); render(); items.fresh = render;
}
function night() {
  const s = C.stats(st), c = h('div'); const left = C.active(st).sort((a, b) => a.hanger - b.hanger); fill(app, head(t('night')), which(), h('div', { class: 'stack' }, h('div', { class: 'stats', style: 'margin:0' }, metric(t('kTotal'), s.total), metric(t('kReturned'), s.returned), metric(t('kMoney'), cash(s.paid)), metric(t('kUnpaid'), s.unpaid)), s.series.length > 1 && h('div', { class: 'panel stack' }, h('h3', {}, t('byHour')), c),
    h('div', { class: 'row' }, btn(t('csv'), () => download(`getmycoat-${practice ? 'practice-' : ''}${new Date(st.night.started).toISOString().slice(0, 10)}.csv`, toCsv([['hanger', 'status', 'in', 'out', 'pieces', 'paid', 'price', 'name', 'phone', 'note'], ...st.items.map(i => [i.hanger, i.status, new Date(i.in).toISOString(), i.out ? new Date(i.out).toISOString() : '', i.pieces, i.paid ? 'yes' : 'no', i.price, i.name, i.phone, i.note])]), 'text/csv')), btn(t('close'), () => ask(`${t('closeQ')} ${st.settings.keepPhones ? '' : t('closeQ2')}`, t('yesClose'), () => { if (commit({ ok: true, state: C.closeNight(st) })) { did('close'); toast(t('closed')); draw(); } }), 'danger')),
    left.length > 0 && h('div', { class: 'panel coats' }, h('div', { class: 'coats-h' }, h('h3', {}, t('leftH')), h('span', { class: 'num' }, left.length)), list(left)),));
  if (s.series.length > 1) barChart(c, { values: s.series.map(x => x[1]), labels: s.series.map(x => clock(x[0])), label: t('byHour'), fmt: v => String(Math.round(v)) });
}
const which = () => h('nav', { class: 'seg noprint', 'aria-label': t('nightsH') }, [['night', 'night'], ['nights', 'nightsH']].map(([v, k]) => h('a', { href: '#' + v, 'aria-current': view === v ? 'page' : null }, t(k))));
/** Every night together. The numbers come from the coats on this device, and the page says from how many nights. */
function nights() {
  const L = lang === 'el' ? 'el-GR' : 'en-GB', all = allNights(st), o = overview(all), num = (v, d = 0) => v.toLocaleString(L, { maximumFractionDigits: d }), hr = k => (k == null ? '–' : `${String(k).padStart(2, '0')}:00`), long = d => { const s = new Date(2023, 0, 1 + d).toLocaleDateString(L, { weekday: 'long' }); return s[0].toUpperCase() + s.slice(1); }, on = day => date(new Date(day + 'T12:00')), span = m => (m == null ? '–' : m < 60 ? `${Math.round(m)} ${t('min')}` : `${Math.floor(m / 60)} ${t('hrs')} ${Math.round(m % 60)} ${t('min')}`), fact = (k, v, sub) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), sub && h('div', { class: 'k sub' }, sub));
  if (!o) return fill(app, head(t('nightsH')), which(), h('div', { class: 'panel empty' }, h('p', {}, t('nNone')), !practice && h('p', {}, h('a', { href: '#practice' }, t('pStart')), ' ', t('pTry'))));
  const top = Math.max(...o.days.flatMap(d => Object.values(d.hours)), 0), chart = h('div'), shown = all.filter(n => n.over).slice(0, 40).reverse(), tight = all.filter(n => n.peak >= st.settings.hangers * 0.9).sort((a, b) => b.peak - a.peak)[0], th = (k, r = true) => h('th', { class: r ? 'r' : null, scope: 'col' }, t(k)), td = v => h('td', { class: 'r' }, v);
  fill(app, head(t('nightsH')), which(), h('div', { class: 'stack' }, h('p', { class: 'muted' }, t('nBasis').replace('{n}', num(o.nights)).replace('{a}', on(o.first)).replace('{b}', on(o.last))),
    h('div', { class: 'stats', style: 'margin:0' }, fact(t('nEach'), num(o.each), `${t('nBest')} ${num(o.best.coats)}, ${on(o.best.day)}`), fact(t('nTop'), hr(o.top), t('nTopS')), fact(t('nStay'), span(o.stay), t('nStayS')), fact(t('kMoney'), cash(o.paid), `${t('nLeft')} ${num(o.left)} ${t('of')} ${num(o.coats)}`)),
    tight && h('div', { class: 'note warn' }, t('nTight').replace('{d}', on(tight.day)).replace('{n}', num(tight.peak)).replace('{h}', num(st.settings.hangers))),
    o.days.length > 0 && h('div', { class: 'panel stack' }, h('h3', {}, t('nWhen')), h('p', { class: 'muted' }, t('nWhenS')), h('div', { class: 'tw flat' }, h('table', { class: 'heat' }, h('thead', {}, h('tr', {}, h('th', {}, h('span', { class: 'sr' }, t('nDay'))), o.columns.map(k => h('th', { scope: 'col' }, String(k).padStart(2, '0'))))), h('tbody', {}, o.days.map(d => h('tr', {}, h('th', { scope: 'row' }, long(d.d)), o.columns.map(k => { const v = d.hours[k] || 0; return h('td', { style: `--v:${top ? (v / top * 70).toFixed(0) : 0}%`, title: `${long(d.d)} ${hr(k)}: ${num(v, 1)}` }, v ? num(v, v < 10 ? 1 : 0) : ''); }))))))),
    o.days.length > 0 && h('div', { class: 'stack' }, h('h3', {}, t('nExpect')), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, th('nDay', false), th('nNights'), th('nEach'), th('nTop'), th('nPeak'), th('nRush'))), h('tbody', {}, o.days.map(d => h('tr', {}, h('td', {}, long(d.d)), td(num(d.nights)), td(num(d.coats)), td(hr(d.top)), td(num(d.peak)), td(num(d.rush))))))), h('p', { class: 'muted' }, t('nExpectS'))),
    shown.length > 1 && h('div', { class: 'panel stack' }, h('h3', {}, t('nChart')), chart),
    h('div', { class: 'stack' }, h('h3', {}, t('past')), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, th('nNight', false), th('took'), th('nTop'), th('nPeak'), th('nStay'), th('kMoney'), th('left'))), h('tbody', {}, all.filter(n => n.over).map(n => h('tr', {}, h('td', {}, on(n.day)), td(num(n.coats)), td(n.bare ? '–' : hr(topHour(n.hours))), td(n.bare ? '–' : num(n.peak)), td(n.bare ? '–' : span(mid(n.stays))), td(cash(n.paid)), td(num(n.left))))))), h('div', { class: 'row' }, btn(t('csv'), () => download(`getmycoat-${practice ? 'practice-' : ''}nights.csv`, toCsv([['night', 'coats', 'pieces', 'first_coat', 'busiest_hour', 'most_at_once', 'typical_stay_minutes', 'paid', 'not_paid', 'left_behind'], ...all.map(n => (n.bare ? [n.day, n.coats, '', '', '', '', '', n.paid, '', n.left] : [n.day, n.coats, n.pieces, clock(n.first), hr(topHour(n.hours)), n.peak, mid(n.stays) ?? '', n.paid, n.unpaid, n.left]))]), 'text/csv'))))));
  if (shown.length > 1) barChart(chart, { values: shown.map(n => n.coats), labels: shown.map(n => new Date(n.day + 'T12:00').toLocaleDateString(L, { day: 'numeric', month: 'short' })), label: t('nChart'), fmt: v => num(v) });
}
const prints = () => h('nav', { class: 'seg noprint', 'aria-label': t('print') }, [['poster', 'poster'], ['numbers', 'tagsH']].map(([v, k]) => h('a', { href: '#' + v, 'aria-current': view === v ? 'page' : null }, t(k))));
const poster = () => P.poster(lang, BASE), numbers = () => P.numbers(lang, BASE);
function settings() {
  const S = st.settings, set = (k, v) => commit({ ok: true, state: { ...st, settings: { ...st.settings, [k]: v } } }), inp = (k, type, conv = x => x, attrs = {}) => h('label', { class: 'f' }, t(k), h('input', { type, value: S[k], onchange: e => { const v = conv(e.target.value); if (v == null) { e.target.value = st.settings[k]; return; } set(k, v); }, ...attrs })), int = (lo, hi) => v => (Number.isFinite(+v) && +v >= lo && +v <= hi ? Math.round(+v) : null);
  fill(app, head(t('settings')), h('div', { class: 'grid2' }, h('div', { class: 'panel fields' }, inp('venue', 'text', v => v.trim().slice(0, 40), { maxlength: 40 }), h('div', { class: 'fields two' }, inp('hangers', 'number', int(1, 99999)), inp('price', 'number', v => (+v >= 0 && +v < 1e4 ? Math.round(+v * 100) / 100 : null), { step: 'any', min: 0 }), h('label', { class: 'f' }, t('currency'), h('select', { onchange: e => set('currency', e.target.value) }, ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'CHF'].map(c => h('option', { selected: S.currency === c }, c)))), inp('country', 'text', v => (/^\d{1,3}$/.test(v.replace(/\D/g, '')) ? v.replace(/\D/g, '') : null), { inputmode: 'numeric' })), inp('pickup', 'text', v => v.trim().slice(0, 30), { maxlength: 30 }), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: S.keepPhones, onchange: e => set('keepPhones', e.target.checked) }), t('keepPhones'))),
    !practice && h('div', { class: 'panel stack' }, h('h3', {}, t('pairH')), h('p', { class: 'muted' }, t('pairS')), st.pair && h('p', {}, light(), ' ', t(link?.up ? 'pairOn' : 'pairOff')), h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#pair' }, t('pairB')))),
    practice ? h('div', { class: 'panel stack' }, h('h3', {}, t('backup')), h('p', { class: 'muted' }, t('pBackup'))) : h('div', { class: 'panel stack' }, h('h3', {}, t('backup')), h('p', { class: 'muted' }, t('where')), h('div', { class: 'row' }, btn(t('export'), () => download(`getmycoat-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(st), 'application/json'))), h('label', { class: 'f' }, t('import'), h('input', { type: 'file', accept: '.json,application/json', onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let s; try { s = C.readBackup(await f.text()); } catch { return toast(t('badBackup')); } const go = async () => { part(); delete s.pair; const have = new Set(await Pix.kept.ids().catch(() => [])); s.items = s.items.map(i => (i.shot && !have.has(i.id) ? { ...i, shot: false } : i)); if (commit({ ok: true, state: s })) { toast(t('imported')); draw(); } }; st.items.length || st.past.length ? ask(t('replaceQ'), t('replace'), go) : go(); } })), btn(t('wipe'), () => ask(t('wipeQ'), t('wipe'), () => { part(); if (commit({ ok: true, state: C.fresh() })) draw(); }, true), 'danger'))));
}

// ---------- practice night ----------
const seen = { scan: '', find: false }; let says = '';
function did(task) { if (!practice || st.practice?.done.includes(task)) return; commit({ ok: true, state: tick(st, task) }); banner(); if (TASKS.every(k => st.practice.done.includes(k))) toast(t('pAll'), 6000); }
function startPractice() { if (!practice) { part(); practice = true; draft = {}; says = ''; commit({ ok: true, state: sampleNight(Date.now(), lang) }); } if (location.hash === '#desk') { view = 'desk'; draw(); scrollTo(0, 0); } else location.replace('#desk'); }
/** Throws the practice night away and goes back to the coats of the venue. */
function endPractice() { practice = false; draft = {}; says = ''; seen.scan = ''; seen.find = false; try { sessionStorage.removeItem(PRACTICE); } catch { /* it was never kept */ } st = load(); banner(); }
function walkUp(kind) {
  const g = guest(st, kind, lang); if (!g) return toast(t('pNobody')); view = 'desk'; if (location.hash !== '#desk') history.replaceState(null, '', '#desk'); draft = {}; seen.find = false; seen.scan = ''; says = kind === 'lost' ? t('pSayLost').replace('{n}', g.digits) : t(kind === 'new' ? 'pSayNew' : 'pSayBack'); draw();
  if (kind === 'new') desk.scanned({ kind: 'request', phone: g.phone, name: g.name }); else if (kind === 'back') desk.scanned({ kind: 'ticket', id: g.id }); $(kind === 'new' ? '#hanger' : '#find')?.scrollIntoView({ block: 'center' });
}
function banner() {
  const box = $('#practice'); box.hidden = !practice; if (!practice) return fill(box); const done = st.practice?.done || [];
  fill(box, h('div', { class: 'practice' }, h('div', { class: 'p-top' }, h('p', {}, h('b', {}, t('pT')), ' ', t('pS')), btn(t('pEnd'), () => { endPractice(); const to = st.items.length || st.settings.venue ? '#desk' : '#home'; if (location.hash === to) route(); else location.hash = to; }, 'sm')),
    h('ol', { class: 'p-tasks' }, TASKS.map(k => h('li', { class: done.includes(k) ? 'done' : '' }, h('span', { 'aria-hidden': 'true' }, done.includes(k) ? '✓' : '○'), t('pTask')[k], done.includes(k) && h('span', { class: 'sr' }, ` (${t('done').toLowerCase()})`)))),
    h('div', { class: 'row' }, h('span', { class: 'small muted' }, t('pWho')), ['new', 'back', 'lost'].map(k => btn(t('pGuest')[k], () => walkUp(k), 'sm'))), says && h('p', { class: 'p-says', role: 'status' }, says)));
}

// ---------- a second device ----------
const light = () => h('span', { class: `light${link?.up ? ' on' : ''}`, 'aria-hidden': 'true' }), INVITING = 'getmycoat:inviting';
/** Ends the connection from this side. The coats stay. */
function part() { const l = link; link = null; if (l) l.close(); awake(false); }
let lock = null; async function awake(on) { try { if (!on) { await lock?.release(); lock = null; } else if (document.visibilityState === 'visible') lock = await navigator.wakeLock?.request('screen'); } catch { /* the screen may then sleep, which ends the connection */ } }
document.addEventListener('visibilitychange', () => { if (link?.up) awake(true); });
/** Shows a change that came from the other device without taking the page away from the person who uses it. */
function arrived() { if (practice) return; if (view === 'desk' && desk.fresh && app.querySelector('#hanger')) desk.fresh(); else if (view === 'items' && items.fresh) items.fresh(); else if (view === 'night') draw(); }
/** `me` is 0 on the device that shows the first code and 1 on the one that joins. */
function connect(me, onLost) {
  const l = new D.Link({
    open() { link = l; pending = null; try { localStorage.removeItem(INVITING); } catch { /* it was never kept */ } l.send(D.hello(st, l.id)); awake(true); navigator.vibrate?.(60); toast(t('pairUp'), 4000); if (location.hash === '#desk') { view = 'desk'; draw(); } else location.replace('#desk'); },
    message(x) {
      if (x.t === 'hello') { const r = D.greet(st, x, l.id, me); if (keep(r.state)) { if (r.reply) l.send(r.reply === 'hello' ? D.hello(st, l.id) : D.coats(st)); if (r.reply === 'items' && x.met) toast(t('farClosed'), 5000); arrived(); } return; }
      if (x.t === 'find' && typeof x.q === 'string') return l.send({ t: 'found', n: x.n, ids: C.search(st, x.q.slice(0, 40)).slice(0, 8).map(i => i.id) });
      if (x.t === 'found') { if (x.n === asked && Array.isArray(x.ids)) { theirs = new Set(x.ids); arrived(); } return; }
      if (x.t === 'photo?' && typeof x.id === 'string') { photos().get(x.id).then(async b => l.send({ t: 'photo', id: x.id, data: b && !practice ? await Pix.writePhoto(b) : null })).catch(() => l.send({ t: 'photo', id: x.id, data: null })); return; }
      if (x.t === 'photo') return waiting.get(x.id)?.(Pix.readPhoto(x.data));
      const next = D.hear(st, x); if (next !== st && keep(next)) { if (x.t === 'close') toast(t('farClosed'), 5000); arrived(); }
    },
    lost(was) { if (link === l) link = null; awake(false); if (l.quiet) return; if (was) { toast(t('pairLost'), 7000); arrived(); } else onLost(); },
  }); pending = l; return l;
}
function pair(note) {
  if (practice) endPractice(); const box = h('div', { class: 'panel ticket pairing' }), cam = h('div', { class: 'cam' }), msg = h('div', { 'aria-live': 'polite' }), say = (k, cls = 'bad') => fill(msg, h('div', { class: 'note ' + cls }, t(k)));
  fill(app, head(t('pairH')), h('div', { class: 'stack' }, box, h('p', { class: 'muted small' }, t('pairPriv')), h('p', { class: 'muted small' }, t('pairOdd'))));
  if (!globalThis.RTCPeerConnection) return fill(box, h('p', {}, t('pairNo')));
  if (link?.up) return fill(box, h('p', { class: 'big-line' }, light(), ' ', t('pairOn')), h('div', { class: 'row', style: 'justify-content:center' }, h('a', { class: 'btn primary', href: '#desk' }, t('desk')), btn(t('pairEnd'), () => ask(t('pairEndQ'), t('pairEnd'), () => { part(); const { pair: _, ...rest } = st; if (keep(rest)) draw(); }, true), 'danger')));
  if (note) say(note); part(); const l = connect(0, () => { if (box.isConnected) { frame('app'); pair('pairFail'); } }), code = h('div', {}, h('p', { class: 'muted' }, t('pairAllow'))), paste = h('input', { 'aria-label': t('pairPaste'), placeholder: '…#q=', autocomplete: 'off', spellcheck: 'false' }); let url = '';
  const take = async s => { const x = D.readPair(s); if (x?.kind !== 'answer') { say('pairBad'); return false; } try { if (await l.accept(x)) { fill(msg); return true; } } catch { /* said below */ } say('pairBad'); return false; };
  fill(box, h('p', {}, h('b', {}, '1. '), t('pair1')), code, h('p', {}, h('b', {}, '2. '), t('pair2')), cam, msg, h('details', {}, h('summary', {}, t('pairNoCam')), h('div', { class: 'stack' }, h('div', { class: 'row' }, btn(t('copy'), () => url && copy(url))), h('label', { class: 'f' }, t('pairPaste'), paste), btn(t('pairUse'), () => take(paste.value), 'primary'))));
  const gone = () => !box.isConnected;
  (async () => {
    // The camera comes first: once it is allowed, the code holds the address of this device, which more networks accept than a hidden one.
    // Someone who leaves the browser's question unanswered gets the code all the same after eight seconds.
    const v = h('video'); let last = ''; fill(cam, v); const camera = (async () => { try { const stop = await scan(v, s => { const x = D.readPair(s); if (x?.kind !== 'answer' || s === last) return false; last = s; take(s).then(ok => { if (ok) { stop(); fill(cam); } }); return false; }); if (gone()) return stop(); stopCam = stop; } catch { cam.className = 'note'; fill(cam, t('noCamPair')); const other = $('details', box); if (other) other.open = true; } })();
    await Promise.race([camera, new Promise(r => setTimeout(r, 8000))]); if (gone()) return;
    try { url = await l.invite(BASE, st.settings.venue, st.pair?.id); } catch { if (!gone()) say('pairNo'); return; } if (gone()) return; try { localStorage.setItem(INVITING, `${l.id} ${Date.now()}`); } catch { /* only a safeguard */ } fill(code, qr(url, 'L'));
  })();
}
/** The second device opened the link of the first. */
function join(x) {
  frame('customer'); document.title = 'GetMyCoat'; if (practice) endPractice(); const mine = (() => { try { const [id, at] = (localStorage.getItem(INVITING) || '').split(' '); return id === x.id && Date.now() - at < 6e5; } catch { return false; } })(), box = h('div', { class: 'ticket pairing' }), n = C.active(st).length; fill(app, box);
  if (mine) return fill(box, h('h1', {}, t('joinT')), h('p', {}, t('pairSame'))); if (!globalThis.RTCPeerConnection) return fill(box, h('p', {}, t('pairNo')));
  let tries = 0; const go = async () => { part(); fill(box, h('h1', {}, t('joinT')), h('p', { class: 'muted' }, t('pairWait'))); const l = connect(1, () => { if (box.isConnected && ++tries < 8) go(); else fill(box, h('h1', {}, t('joinT')), h('div', { class: 'note bad' }, t('pairFail')), btn(t('joinB'), () => { tries = 0; go(); }, 'primary')); });
    try { const url = await l.join(BASE, x); if (box.isConnected && !l.up) fill(box, h('h1', {}, x.venue || t('joinT')), qr(url, 'L'), h('p', { class: 'big-line' }, t('joinShow')), btn(t('copy'), () => copy(url), 'sm')); } catch { l.close(); fill(box, h('div', { class: 'note bad' }, t('pairFail'))); } };
  fill(box, x.venue && h('p', { class: 'label' }, x.venue), h('h1', {}, t('joinT')), h('p', {}, t('joinS')), n > 0 && st.pair?.id !== x.id && h('div', { class: 'note warn' }, t('joinHave').replace('{n}', n)), h('p', { class: 'muted small' }, t('pairPriv')), btn(t('joinB'), go, 'primary lg'));
}

// ---------- the page a venue sees first ----------
function home() {
  const demo = { hanger: 25 }, el = lang === 'el', S = { ...st, settings: { ...st.settings, venue: st.settings.venue || (el ? 'Χώρο μας' : 'our venue'), pickup: st.settings.pickup || '11:00 - 15:00' } }, card = k => { const [i, a, b] = t(k); return h('div', { class: 'card' }, h('div', { class: 'ico', 'aria-hidden': 'true' }, i), h('h3', {}, a), h('p', {}, b)); }, thread = h('div', { class: 'thread' });
  const lines = s => s.split('\n').map(x => h('div', {}, x)), says = [[1, () => [t('hello')]], [0, () => [...lines(ticketText(demo, S, '', lang)).filter((_, i) => i !== 2), qr(BASE + '#home')]], ['day', () => t('tomorrow')], [0, () => lines(forgotText(demo, { settings: { ...S.settings, venue: '' } }, lang))], [1, () => [t('thanks')]]];
  const say = ([who, f]) => { thread.append(who === 'day' ? h('div', { class: 'day' }, f()) : h('div', { class: `bub${who ? ' me' : ''}` }, f())); };
  let k = 0; const tick = () => { if (!thread.isConnected) return; say(says[k++]); if (k < says.length) setTimeout(tick, 1500); }; if (matchMedia('(prefers-reduced-motion:reduce)').matches) says.forEach(say); else setTimeout(tick, 250);
  const venue = h('input', { value: st.settings.venue, maxlength: 40, autocomplete: 'organization' }), hangers = h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 99999, value: st.settings.hangers }), price = h('input', { type: 'number', inputmode: 'decimal', min: 0, max: 9999, step: 'any', value: st.settings.price });
  const start = h('form', { class: 'start', onsubmit: e => { e.preventDefault(); if (practice) endPractice(); const n = Math.round(+hangers.value), p = +price.value; if (commit({ ok: true, state: { ...st, settings: { ...st.settings, venue: venue.value.trim().slice(0, 40), hangers: n >= 1 && n <= 99999 ? n : st.settings.hangers, price: price.value !== '' && p >= 0 && p < 1e4 ? Math.round(p * 100) / 100 : st.settings.price } } })) location.hash = 'desk'; } }, h('label', { class: 'f' }, t('venue'), venue), h('div', { class: 'fields two' }, h('label', { class: 'f' }, t('hangers'), hangers), h('label', { class: 'f' }, t('price'), price)), h('button', { class: 'btn primary lg' }, t('goB')));
  const price2 = (name, amount, small, l, cls, cta) => h('div', { class: `pricec ${cls}` }, h('h3', {}, name), h('div', { class: 'amount' }, amount, small && [' ', h('small', {}, small)]), h('ul', {}, l.map(x => h('li', {}, x))), cta);
  const band = (id, title, grey, ...kids) => h('section', { class: `band${grey ? ' grey' : ''}`, id }, h('div', {}, h('h2', {}, title), kids));
  app.className = 'wide'; fill(app,
    h('section', { class: 'hero' }, h('div', {}, h('div', {}, h('h1', {}, t('heroT')), h('p', { class: 'subtitle' }, t('heroS')), h('div', { class: 'cta' }, h('a', { class: 'btn primary', href: '#desk' }, t('heroA')), btn(t('heroB'), () => $('#how').scrollIntoView(), 'outline')), h('p', { class: 'try' }, h('a', { href: '#practice' }, t('pStart')), ' ', t('pTry'))), h('div', { class: 'phone', role: 'img', 'aria-label': t('f3')[1] }, h('div', { class: 'phone-top' }, h('span', {}, '9:31'), h('span', {}, '5G')), h('div', { class: 'phone-who' }, h('span', {}, '←'), 'GetMyCoat'), thread))),
    band('features', t('whyT'), false, h('div', { class: 'cards' }, ['f1', 'f2', 'f3', 'f4'].map(card))),
    band('how', t('howT'), true, h('div', { class: 'cards' }, ['s1', 's2', 's3'].map((x, i) => h('div', { class: 'stepc' }, h('b', {}, i + 1), h('h3', {}, t(x)[0]), h('p', {}, t(x)[1]))))),
    band('pricing', t('prT'), false, h('div', { class: 'prices' }, price2(t('p1'), '0€', t('p1a'), t('p1l'), 'featured', h('a', { class: 'btn primary', href: '#desk' }, t('goB'))), price2(t('p2'), t('p2a'), '', t('p2l'), ''))),
    band('start', t('goT'), true, h('p', { class: 'lead' }, t('goS')), start));
}

// ---------- frame ----------
const VIEWS = { desk, items, night, poster, settings }, EXTRA = { pair, nights, numbers }, ICON = { desk: 'M12 8V7a2 2 0 1 1 2-2M12 8 4 14.5A1.4 1.4 0 0 0 5 17h14a1.4 1.4 0 0 0 1-2.5Z', items: 'M4 6h16M4 12h16M4 18h16', night: 'M5 20V11M12 20V4M19 20v-6', poster: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2v2h-2ZM18 18h2v2h-2ZM18 14h2M14 18v2', settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4' };
P.setup({ t: k => t(k), btn, qr, app, copy, state: () => st, save: print => commit({ ok: true, state: { ...st, settings: { ...st.settings, print } } }), tab: () => prints(), head: x => head(x) });
const head = title => h('div', { class: 'dash noprint' }, h('h1', {}, title), h('span', {}, st.pair && !practice && h('a', { class: 'far', href: '#pair', title: t(link?.up ? 'pairOn' : 'pairOff') }, light(), ' ', link?.up ? '2' : t('pairOff'), h('span', { class: 'sr' }, link?.up ? ` ${t('pairOn')}` : '')), `${date(Date.now())}, ${clock(Date.now())}`));
/** Header, footer and labels. The landing page and a customer's ticket have no desk menu. */
function frame(kind) {
  halt(); if (pending) { const l = pending; pending = null; l.close(); } const guests = kind === 'guest'; if (guests || kind === 'customer') $('#practice').hidden = true; else banner(); document.documentElement.lang = lang; app.className = 'wrap'; app.removeAttribute('dir'); $('#glang').hidden = !guests; $('#lang').hidden = $('#theme').hidden = guests; document.body.toggleAttribute('data-app', kind === 'app'); $('#lang').textContent = lang === 'el' ? 'English' : 'Ελληνικά'; $('#theme').textContent = t(document.documentElement.dataset.theme === 'dark' ? 'themeL' : 'theme');
  const jump = (id, k) => h('a', { href: '#home', onclick: e => { e.preventDefault(); $('#' + id).scrollIntoView(); } }, t(k)), icon = d => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, h('path', { d }));
  fill($('#nav'), kind === 'app' ? Object.keys(VIEWS).map(v => h('a', { href: '#' + v, 'aria-current': view === v || (view === 'ticket' && v === 'desk') || (view === 'nights' && v === 'night') || (view === 'numbers' && v === 'poster') ? 'page' : null, onclick: e => { if (location.hash === '#' + v) { e.preventDefault(); view = v; draw(); } } }, icon(ICON[v]), t(v))) : kind === 'home' ? [jump('features', 'navF'), jump('how', 'navH'), jump('pricing', 'navP'), h('a', { class: 'btn primary', href: '#desk' }, t('goB'))] : null);
  fill($('#foot'), guests ? h('div', {}, h('span', {}, 'GetMyCoat')) : h('div', {}, h('span', {}, `GetMyCoat. ${t('install')}`), h('nav', { 'aria-label': 'GetMyCoat' }, h('a', { href: '#home' }, t('home')), h('a', { href: '../#getmycoat' }, t('about')), h('a', { href: '../' }, t('projects')))));
}
function draw() { if (view === 'home') { frame('home'); return home(); } frame('app'); (VIEWS[view] || EXTRA[view] || desk)(); }
function route() {
  const p = D.readPair(location.hash); if (p?.kind === 'invite') return join(p); if (p) { frame('customer'); return fill(app, h('div', { class: 'ticket' }, h('p', {}, t('pairWrong')))); }
  const x = C.readLink(location.hash);
  if (x) { const ours = st.items.length || st.settings.venue; if (x.kind === 'request' || (x.kind === 'hanger' && ours) || (x.kind === 'ticket' && st.items.find(i => i.id === x.id))) { history.replaceState(null, '', '#desk'); view = 'desk'; draw(); return desk.scanned(x); } if (x.kind === 'hanger') { view = 'home'; return draw(); } frame('guest'); return guestPage(x); }
  const v = location.hash.slice(1); if (v === 'practice') return startPractice(); if (v !== 'desk') says = ''; view = VIEWS[v] || EXTRA[v] ? v : v !== 'home' && (st.items.length || st.settings.venue) ? 'desk' : 'home'; draw(); scrollTo(0, 0);
}
$('#lang').onclick = () => { lang = lang === 'el' ? 'en' : 'el'; try { localStorage.setItem(LANG, lang); } catch { /* only this visit */ } route(); };
$('#theme').onclick = () => { const dark = document.documentElement.dataset.theme !== 'dark'; if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme; try { localStorage.setItem(THEME, dark ? 'dark' : 'light'); } catch { /* only this visit */ } $('#theme').textContent = t(dark ? 'themeL' : 'theme'); };
addEventListener('hashchange', route); route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
