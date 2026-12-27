if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, decimal, h, fill, toast, download, again } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { barChart, linesChart } from '../assets/lib/chart.js';
import { ahead } from './ahead.js';
import { qrcode } from '../assets/vendor/qrcode.mjs';
import * as C from './store.js';
import { openLink } from './store.js';   // by its name, so that a browser with an older store.js says so and assets/fresh.js repairs the page
import { T } from './i18n.js';
import { COUNTRIES, G, LANGS, forgotText, fromPhone, homeCode, known, missText, pick, soonText, ticketText } from './guest.js';
import * as P from './prints.js';
import { planner } from './plan-page.js';
import { front } from './front.js'; import { QUICK, heard as reads, noted, only, recall, tap as note } from './ask.js';
import { charges, owes } from './drawer.js'; import { gaps, room, shelfAt, shelves, suits, toggle } from './shelves.js'; import { missing } from './missing.js'; import { seeker } from './missing-page.js'; import { tally } from './tally.js';
import { choose, intake, priceList, tillBox, verdict } from './till-page.js';
import { bell, hour, tone, waiting as staying } from './last.js';
import { scan } from './scan.js';
import { sampleNight, guest, rush, tick, step as nextStep, TASKS, GUIDE } from './practice.js';
import * as D from './pair.js';
import * as Pix from './photos.js'; import { printSlip } from './slip.js';
import { eveningOf, forgotten, nightOf, nights as allNights, overview, topHour, trim, median as mid } from './nights.js';

const KEY = 'getmycoat:v1', PRACTICE = 'getmycoat:practice', THEME = 'getmycoat:theme', LANG = 'getmycoat:lang', GUEST = 'getmycoat:guest', DRAFT = 'getmycoat:draft', BASE = location.origin + location.pathname;
/** A practice night lives in this tab only, under its own key. The venue's own coats are not read or written while it runs. */
const practising = () => { try { return !!sessionStorage.getItem(PRACTICE); } catch { return false; } }; let practice = practising();
/** What was typed for a coat and not saved yet. */
const typed = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT)) || {}; } catch { return {}; } };
/** What the venue keeps on this device, also while a practice night runs. */
const own = () => { try { const s = localStorage.getItem(KEY); return s ? C.readBackup(s) : C.fresh(); } catch { return C.fresh(); } }, load = () => { if (!practice) return own(); try { return C.readBackup(sessionStorage.getItem(PRACTICE)); } catch { return C.fresh(); } };
let st = load(), lang = (() => { try { return localStorage.getItem(LANG); } catch { return null; } })() || (/^el\b/i.test(navigator.language || '') ? 'el' : 'en'), view = 'desk', stopCam = null, draft = typed(), listF = { q: '', show: 'active' };
const t = k => T[lang][k] ?? T.en[k] ?? k, app = $('#app');
let link = null, pending = null, asked = 0, theirs = new Set();
/** What is typed for a coat but not saved yet stays when the page is loaded again or left by mistake. Only its photo does not. */
const hold = () => { const { shot, ...d } = draft; try { sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch { /* then it is typed again */ } };
addEventListener('pagehide', hold); document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });
/** Saves first and only then shows the change, so the screen never claims something the device did not keep. */
function commit(r) { if (!r.ok) { toast(t(r.error), 6000); return null; } if (practice) { try { sessionStorage.setItem(PRACTICE, JSON.stringify(r.state)); } catch { /* the practice night then ends with a reload */ } sweep(st, r.state); st = r.state; return r.item || true; } const old = st, next = D.stamp(old, r.state); if (!keep(next)) return null; tell(old, next); return next.items.find(i => i.id === r.item?.id) || r.item || true; }
/** When the device is full, the oldest nights keep their numbers and drop their lists. A coat of tonight is worth more than those. */
function keep(next) { for (const lists of [60, 24, 8, 0]) try { const s = lists < 60 ? { ...next, past: trim(next.past, lists) } : next; localStorage.setItem(KEY, JSON.stringify(s)); sweep(st, s); st = s; return true; } catch { /* once more with less */ } toast(t('saveFail'), 6000); return false; }
const tell = (old, next) => { if (link?.up) for (const m of D.news(old, next)) link.send(m); };
const some = s => s.items.length > 0 || s.past.length > 0 || !!s.settings.venue;
// When another tab has erased everything, a guest who was only typed here goes too.
addEventListener('storage', e => { if (e.key === KEY && !practice) { const old = st; st = load(); tell(old, st); if (some(old) && !some(st)) { draft = {}; hold(); draw(); } else arrived(); } });
/** The second tap of a double tap, and one that comes just when the other device moves a list, would land on the next coat. It was not meant for that one and does nothing. */
let tap = { at: -1e4 }, moved = -1e4;
addEventListener('click', e => { const now = performance.now(), again = now - tap.at < 500 && !tap.on.isConnected && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 40; if (again) tap.at = now; else tap = { at: now, on: e.target, x: e.clientX, y: e.clientY }; if (again || (now - moved < 400 && e.target.closest('.bringing,.coats,.rack'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
/** Once the page is drawn anew the keyboard goes on from the coat that was pressed, or from the title, and a screen reader says where that is. */
const land = i => { if (document.activeElement !== document.body) return; const to = (i && $(`.coat[data-id="${CSS.escape(i.id)}"] .give`, app)) || $('h1', app); if (to?.tagName === 'H1') to.tabIndex = -1; to?.focus({ preventScroll: true }); };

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
function thumb(i) { const b = h('button', { class: 'thumb', type: 'button', 'aria-label': t('shotOf').replace('{n}', i.hanger), onclick: () => look(i) }, icon(ICON.camera)); photo(i.id).then(u => { if (u) fill(b, h('img', { src: u, alt: '' })); }); return b; }
/** The photo in its full size, with what helps to compare it with the coat. */
async function look(i) {
  const box = h('div', { class: 'stack' }, h('p', { class: 'muted' }, t('shotWait'))), d = h('dialog', { class: 'panel photo' }, h('div', { class: 'stack' }, h('h3', {}, t('shotOf').replace('{n}', i.hanger)), box, (i.note || i.pieces > 1) && h('p', {}, [i.note, pcs(i)].filter(Boolean).join(' · ')), h('div', { class: 'row' }, btn(t('done'), () => d.close(), 'primary')))); let mine = null;
  d.addEventListener('close', () => { d.remove(); if (mine) URL.revokeObjectURL(mine); }); document.body.append(d); d.showModal(); let u = await photo(i.id); if (!u) { const b = await farPhoto(i.id); if (b) u = mine = URL.createObjectURL(b); } if (!d.isConnected) { if (mine) URL.revokeObjectURL(mine); return; }
  fill(box, u ? h('img', { src: u, alt: t('shotOf').replace('{n}', i.hanger) }) : h('div', { class: 'note' }, t(link?.up ? 'shotGone' : st.pair ? 'shotFar' : 'shotGone')));
}
/** A button that opens the camera of a phone, or a file on a computer. */
const camera = (label, use, cls = '') => h('label', { class: 'btn filebtn ' + cls }, h('input', { type: 'file', accept: 'image/*', capture: 'environment', onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { use(await Pix.shrink(f)); } catch { toast(t('shotBad'), 5000); } } }), label);

const clock = ms => new Date(ms).toLocaleTimeString(lang === 'el' ? 'el-GR' : 'en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), date = ms => new Date(ms).toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
/** The hour of tonight, and the day of anything older. */
const when = ms => (Date.now() - ms > 54e6 ? date(ms) : clock(ms)), tel = p => p && `${p.slice(0, -4)} ${p.slice(-4)}`;
const cash = n => { try { return new Intl.NumberFormat(lang === 'el' ? 'el-GR' : 'en-IE', { style: 'currency', currency: st.settings.currency }).format(n); } catch { return n.toFixed(2); } };
const btn = (label, onclick, cls = '', extra = {}) => h('button', { class: 'btn ' + cls, type: 'button', onclick, ...extra }, label);
const icon = d => h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d }));
/** The paper ticket: the half for the hanger, the half for the guest, and between them the holes where it tears. */
const paper = (top, low, cls = '') => h('div', { class: `ticket paper ${cls}` }, h('div', { class: 'half stub' }, top), h('div', { class: 'half' }, low));
const metric = (k, v, sub) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), sub && h('div', { class: 'k sub' }, sub));
function qr(text, level = 'M') { const q = qrcode(0, level); q.addData(text); q.make(); const n = q.getModuleCount(), m = 2; let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + m} ${y + m}h1v1h-1z`; return h('div', { class: 'qr' }, h('svg', { viewBox: `0 0 ${n + 2 * m} ${n + 2 * m}`, role: 'img', 'aria-label': 'QR', 'shape-rendering': 'crispEdges' }, h('path', { d, fill: '#000' }))); }
const plain = () => ({ copied: t('copiedText'), copy: t('copyText'), done: t('done') });
async function copy(s, own) { const say = own || { copied: t('copied'), copy: t('copy'), done: t('done') }; try { await navigator.clipboard.writeText(s); toast(say.copied); } catch { const f = h('input', { value: s, readonly: true, 'aria-label': say.copy }), d = h('dialog', { class: 'panel' }, h('div', { class: 'stack' }, f, btn(say.done, () => d.close()))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); f.select(); } }
/** Asks inside the page instead of through a browser dialog. What cannot be undone does not wait under the Enter key. */
function ask(text, yes, onYes, danger) { const d = h('dialog', { class: 'panel' }, h('div', { class: 'stack' }, h('p', {}, text), h('div', { class: 'row' }, btn(yes, () => { d.close(); onYes(); }, danger ? 'danger' : 'primary'), btn(t('keep'), () => d.close(), '', { autofocus: danger })))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); }

// ---------- guest screens ----------
/** A guest reads the page in the language of their phone and can pick another one. */
let speaks = (() => { try { const l = localStorage.getItem(GUEST); if (known(l)) return l; } catch { /* the phone decides */ } return pick(navigator.languages?.length ? navigator.languages : [navigator.language]); })();
$('#glang').onchange = e => { speaks = e.target.value; try { localStorage.setItem(GUEST, speaks); } catch { /* only this visit */ } guestPage(guestPage.now); };
/** `x` is what the link says, and after that also what the guest has typed. So another language and "Change number" bring the same page again, with everything on it. */
function guestPage(x) {
  guestPage.now = x; const g = G[speaks]; document.title = 'GetMyCoat'; document.documentElement.lang = speaks; app.dir = g.rtl ? 'rtl' : 'ltr'; fill($('#glang'), LANGS.map(l => h('option', { value: l, selected: l === speaks, lang: l }, G[l].name)));
  const when = ms => new Date(ms).toLocaleString(g.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', numberingSystem: 'latn' }), venue = x.venue && h('p', { class: 'venue', dir: 'auto' }, x.venue);
  if (x.kind === 'cut') return fill(app, paper([h('h1', {}, g.cut[0])], [h('p', {}, g.cut[1])]));
  if (x.kind === 'ticket') return fill(app, paper([venue, h('h1', {}, g.ticket), h('p', { class: 'muted' }, g.no), h('div', { class: x.also ? 'big many' : 'big' }, [x.hanger, ...(x.also || [])].join(', '))], [qr(location.href), h('p', {}, h('b', {}, g.show)), x.until && h('p', {}, g.by.replace('{h}', x.until)), h('p', { class: 'muted small' }, `${g.taken}: ${when(x.at)}`, x.pieces > 1 && [h('br'), `${g.pieces}: ${x.pieces}`]), h('div', { class: 'row' }, navigator.share && btn(g.share, () => navigator.share({ title: 'GetMyCoat', url: location.href }).catch(() => {})), btn(g.copy, () => copy(location.href, g)))]));
  if (x.tel) return fill(app, paper([venue, h('h1', {}, g.desk)], [qr(C.requestLink(BASE, { phone: x.tel, name: x.name.trim(), lang: speaks })), h('p', { class: 'mono', dir: 'ltr' }, x.tel), btn(g.change, () => { x.tel = ''; guestPage(x); $('#tel').focus(); })]));
  const names = (() => { try { const d = new Intl.DisplayNames([g.locale], { type: 'region' }); return c => d.of(c); } catch { return c => c; } })(), home = homeCode(navigator.languages?.[0] || navigator.language, x.country), all = Object.entries(COUNTRIES).map(([c, n]) => [names(c), String(n), c]).sort((a, b) => a[0].localeCompare(b[0], g.locale));
  if (x.country && !all.some(c => c[1] === x.country)) all.unshift(['', x.country, '']); const chosen = all.find(c => c[1] === (x.code || home) && c[2] !== 'CA') || all[0];
  const err = h('div', { 'aria-live': 'polite' }), code = h('select', { 'aria-label': g.cc, autocomplete: 'tel-country-code' }, all.map(c => h('option', { value: c[1], selected: c === chosen }, `+${c[1]}${c[0] ? ` ${c[0]}` : ''}`))), p = h('input', { id: 'tel', type: 'tel', autocomplete: 'tel-national', inputmode: 'tel', required: true, dir: 'ltr', value: x.typed || '' }), n = h('input', { autocomplete: 'given-name', maxlength: 60, value: x.name || '' }), hint = () => { p.placeholder = code.value === '30' ? '69XXXXXXXX' : ''; }, keep = () => { Object.assign(x, { typed: p.value, code: code.value, name: n.value }); hint(); }; hint();
  const form = h('form', { class: 'fields', oninput: keep, onsubmit: e => { e.preventDefault(); keep(); const tel = C.guestPhone(p.value, code.value); if (!tel) return fill(err, h('div', { class: 'note bad' }, g.bad)); x.tel = tel; guestPage(x); land(); } }, h('div', {}, h('label', { class: 'f', for: 'tel' }, g.phone), h('div', { class: 'tel', dir: 'ltr' }, code, p)), h('label', { class: 'f' }, g.who, n), err, h('button', { class: 'btn primary lg' }, g.make));
  fill(app, paper([venue, h('h1', {}, g.drop), h('p', { class: 'muted' }, g.dropS)], [form], 'form'));
}

// ---------- desk ----------
/** The coats on the ticket of this one that still hang here, and the words that name the others. */
const inside = i => C.together(st, i).filter(x => x.status === 'active'), pcs = i => i.pieces > 1 && `${i.pieces} ${t('pieces').toLowerCase()}`, hangers = l => l.map(x => x.hanger).join(', '), withs = i => { const l = inside(i).filter(x => x.id !== i.id); return l.length > 0 && t('also').replace('{n}', hangers(l)); };
/** What a number is called: the name of its shelf, or "Hanger". And the words for one that is free. */
const spot = n => shelfAt(st.settings, n)?.n ?? t('hangerNo'), freeAt = n => { const k = shelfAt(st.settings, n); return put(k ? 'freeOwn' : 'freeOne', { n, k: k?.n }); };
/** The coat as it is at this moment. A card that a scan has brought does not follow what the other device does. */
const asKept = i => st.items.find(x => x.id === i.id) || i;
/** Says which coats went out, and takes that back when it was a mistake: in most lists the row is gone by then. */
function gave(l, word = l.length > 1 ? 'outs' : 'out') { toast([h('span', {}, put(word, { n: hangers(l) })), btn(t('undo'), () => { let s = st; for (const i of l) { const r = C.undo(s, i.id); if (!r.ok) return busy(r, i); s = i.want ? C.want(r.state, [i.id], i.want).state : r.state; } $('.toast')?.remove(); if (commit({ ok: true, state: s })) { draw(); land(l[0]); } }, 'sm')], 6000); }
/** Why a ticket brings no coat any more: when it left, and whether anybody showed the ticket for it. */
const whyNot = (i, out = t('alreadyOut')) => (i.status !== 'collected' ? t('notActive') : [out, put('goneAt', { t: `${date(i.out)}, ${clock(i.out)}` }), i.bare && t('goneBare')].filter(Boolean).join(' '));
/** The guest is back with the same ticket: the coats hang again, and the desk reads on which hangers. */
function rehang(l) {
  const r = C.hangAgain(st, l.map(i => i.id)); if (!r.ok) { busy(r, l[0]); return null; } if (!commit(r)) return null; const other = r.items.filter(x => x.hanger !== l.find(i => i.id === x.id).hanger);
  toast(other.length ? other.map(x => put('againOn', { a: l.find(i => i.id === x.id).hanger, b: x.hanger }) + (x.was ? ' ' + put('movedT', { n: x.was }) : '')).join(' ') : put(r.items.length > 1 ? 'agains' : 'againOk', { n: hangers(r.items) }), other.length ? 9000 : 5000); return r.items[0];
}
const busy = (r, i) => toast(r.error === 'hangerBusy' ? put('undoBusy', { n: i.hanger }) : t(r.error), 6000);
/** What somebody has to bring, one card for each coat, in the order they hang. */
function bringing(after) {
  const l = C.wanted(st); return l.map(i => { const wait = Math.floor((Date.now() - i.want) / 6e4); return h('div', { class: `bring${i.first ? ' first' : ''}` }, h('div', { class: 'no' }, i.hanger), i.shot && thumb(i), h('div', { class: 'what' }, h('div', {}, [i.was && t('wasNo').replace('{n}', i.was), i.kind, i.note, pcs(i), i.name].filter(Boolean).join(' · ')), h('div', { class: 'small muted' }, [i.first && t('firstIn'), wait > 0 && t('waits').replace('{n}', wait), withs(i), owes(i) && t('unpaid')].filter(Boolean).join(' · '))),
    h('div', { class: 'row' }, btn(t('giveBack'), () => { if (commit(C.giveBack(st, i.id))) { did('fetch'); after(); land(); gave([i]); } }, 'primary'), btn(icon(ICON.close), () => { if (commit(C.unwant(st, [i.id]))) { after(); land(); } }, 'round', { title: `${t('offList')}, ${spot(i.hanger).toLowerCase()} ${i.hanger}` }))); });
}
/** The same list on a page of its own, for a screen that hangs next to the coats. */
function rail() { const box = h('div', { class: 'bringing large' }), put = () => { const l = bringing(put); fill(box, l.length ? l : h('div', { class: 'panel empty' }, h('p', {}, t('noList')))); }; fill(app, head(t('listH')), h('div', { class: 'stack' }, box, h('p', { class: 'muted small' }, t('listS'), ' ', !practice && t('listTwo')), h('div', { class: 'row' }, h('a', { class: 'btn', href: '#desk' }, t('desk'))))); put(); rail.fresh = put; }
setInterval(() => { if (document.hidden) return; const now = $('.now'); if (now) now.textContent = stamp(); if (view === 'rack' && !app.contains(document.activeElement)) rack.fresh?.(); if (view === 'fetch' && app.querySelector('.bringing')) rail.fresh(); if (view === 'desk' && $('.take', app) && rings() !== desk.rang) steady(); }, 3e4);
/** While a line is waiting, every ticket that is scanned goes on the list and the camera stays on. */
let line = false;
const list = (l, after, open) => [h('div', { class: 'thr' }, ['colN', 'colWho', 'colAt'].map(k => h('div', {}, t(k)))), l.map(i => coat(i, after, open))];
/** One coat. Its number stands on a paper tag as long as it hangs, and in an empty outline once it is gone. */
function coat(i, after = draw, open = false) {
  const act = r => { const it = commit(r); if (it) { if (it.id === seen.scan && it.status === 'collected') did('scan'); if (seen.find && it.status === 'collected' && it.id !== seen.scan) did('find'); after(it); land(it); } return it; }, on = i.status === 'active', n = `${spot(i.hanger)} ${i.hanger}`, who = [i.name, i.phone && h('span', { class: 'num' }, tel(i.phone))].filter(Boolean), what = [i.kind, i.note].filter(Boolean).join(' · ');
  const row = h('div', { class: `coat${on ? '' : ' off'}${open ? ' open' : ''}${i.shot ? ' shot' : ''}`, 'data-id': i.id }, h('div', { class: 'n' }, i.hanger), h('div', { class: 'who' }, i.shot && thumb(i), h('div', {}, h('div', {}, who.length ? who.flatMap((x, k) => (k ? [' · ', x] : x)) : (i.far ? h('span', { class: 'muted' }, t('farWho')) : what || '—')), h('div', { class: 'small muted' }, [i.was && t('wasNo').replace('{n}', i.was), (who.length || i.far) && what, pcs(i), withs(i), owes(i) && i.status !== 'cancelled' && t('unpaid'), on && i.lost && put('missSince', { t: when(i.lost) }).replace(/\.$/, ''), on && i.told && put('toldAt', { t: when(i.told) })].filter(Boolean).join(' · ')))),
    h('div', { class: 'at' }, h('span', {}, when(on ? i.in : i.out)), h('span', { class: 'small' }, t(on ? (i.lost ? 'missOn' : 'on') : i.status === 'collected' ? 'given' : 'cancelled'))),
    on ? [btn(t('giveBack'), () => { const was = asKept(i); if (act(C.giveBack(st, i.id))) gave([was]); }, 'give'), btn(icon(ICON.dots), e => e.currentTarget.setAttribute('aria-expanded', row.classList.toggle('open')), 'round dots', { 'aria-label': `${t('moreB')}, ${n}`, 'aria-expanded': open }),
      h('div', { class: 'extra' }, btn(t('openTicket'), () => visit(i), 'sm'), !i.lost && btn(t(i.want ? 'offList' : 'toList'), () => { if (commit(i.want ? C.unwant(st, [i.id]) : C.want(st, inside(i).map(x => x.id)))) { after(i); land(i); } }, 'sm', { 'aria-pressed': !!i.want }), !i.lost && i.phone && Date.now() - i.in > 36e5 && btn(t('remind'), () => remind(i, () => after(i)), 'sm'), btn(t(i.lost ? 'missAgain' : 'missB'), () => { location.hash = `#lost=${i.id}`; }, 'sm'))] : btn(t(i.status === 'collected' ? 'hangAgain' : 'undo'), () => { if (i.status === 'collected') { const it = rehang([i]); if (it) { after(it); land(it); } return; } const r = C.undo(st, i.id); if (r.ok) act(r); else busy(r, i); }, 'give'));
  return row;
}
/** Buttons that open a ready message in the phone's own apps. `opened` hears that one was, after the press has done its work. */
const send = (i, msg, cls = '', opened = null) => { if (practice) return h('p', { class: 'small muted' }, t('pNoSend')); const num = i.phone.replace(/\D/g, ''), onclick = opened && (() => setTimeout(opened)); return [num && h('a', { class: 'btn ' + cls, href: `sms:+${num}?&body=${encodeURIComponent(msg)}`, onclick }, t('sms')), num && h('a', { class: 'btn', href: `https://wa.me/${num}?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener noreferrer', onclick }, t('whatsapp')), navigator.share && btn(t('share'), () => navigator.share({ title: 'GetMyCoat', text: msg }).then(() => opened?.()).catch(() => {}))]; };
/** Lets the desk pick the language of the messages to a guest. It starts with the language of the guest's phone, or of the country of the number. */
const tongue = (i, change) => h('label', { class: 'f' }, t('msgLang'), h('select', { onchange: e => { const it = commit(C.speak(st, i.id, e.target.value)); if (it) { i = it; change(e.target.value); } } }, LANGS.map(l => h('option', { value: l, selected: l === (i.lang || lang) }, G[l].name))));
/** What the guest reads: that the desk closes soon, that the coat stayed here, or one of the three about a coat that was not on its hanger. */
const MISS = ['sorry', 'swap', 'back'], letter = (what, coats, i, l) => (MISS.includes(what) ? (x, s, y) => missText(what, x, s, y) : what === 'soon' ? soonText : forgotText)({ ...i, hanger: hangers(coats) || i.hanger }, st, l), wrote = l => commit(C.tell(st, l.map(x => x.id)));
function remind(i, after = () => {}, what = tone(st, i)) { did('remind'); let l = i.lang || lang; const box = h('div', { class: 'stack' }), say = () => { const one = MISS.includes(what), msg = letter(what, one ? [i] : inside(i), i, l); fill(box, h('p', { class: 'msg', dir: G[l].rtl ? 'rtl' : 'ltr' }, msg), h('div', { class: 'row' }, send(i, msg, 'primary', () => { if (i.status !== 'active' || wrote(one ? [i] : inside(i))) after(); }), btn(t('done'), () => d.close()))); }, d = h('dialog', { class: 'panel' }, h('div', { class: 'stack' }, h('h3', {}, `${t('msgH')}, ${spot(i.hanger).toLowerCase()} ${i.hanger}`), !MISS.includes(what) && choose(t('msgQ'), [['soon', t('msgSoon')], ['forgot', t('remindH')]], what, v => { what = v; say(); }), tongue(i, v => { l = v; say(); }), box, h('p', { class: 'small muted' }, t('remindS')))); say(); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); }
/** The page of a ticket has an address, so a reload, the other language and a change from another tab leave it on the screen while a guest scans it. */
const visit = i => { location.hash = `#coat=${i.id}`; }, called = () => st.items.find(x => x.id === location.hash.slice(6));
function ticket(i = called()) {
  if (!i) { view = 'desk'; return desk(); } const all = C.together(st, i), many = all.length > 1, name = many ? t('asRack') : spot(i.hanger), full = C.ticketOf(st, i), url = C.ticketLink(BASE, full, st), sending = h('div', { class: 'row' }), words = () => G[st.items.find(x => x.id === i.id)?.lang || lang], onPaper = () => printSlip({ coats: all, venue: st.settings.venue, until: st.settings.until, g: words(), code: () => qr(url), desk: G[lang].locale, stays: t('slipStays') }), say = l => fill(sending, send(i, ticketText({ ...i, hanger: many ? hangers(all) : i.hanger }, st, url, l)), btn(t('copy'), () => copy(url)), btn(t('slip'), onPaper)), back = () => location.replace('#desk'); say(i.lang || lang);
  const paidBtn = h('div', { class: 'row' }), paid = () => {
    const cards = st.settings.cards, l = C.together(st, i).filter(x => x.price > 0), due = l.filter(owes), m = due.length ? due : l, sum = cash(m.reduce((s, x) => s + x.price, 0)), hows = [...new Set(l.map(x => t(x.how === 'card' ? 'byCard' : 'byCash').toLowerCase()))].join(', ');
    // Cash that was card, or the other way round, is put right with the button beside it. Off and on again would be a new payment, on the night of today.
    const mark = (label, how = '', on = due.length > 0) => btn(label, () => { commit(C.payAll(st, m.map(x => x.id), on, Date.now(), how)); again(paidBtn, paid); }, 'paid', { 'aria-pressed': !on }), ways = l => [['', 'byCash'], ['card', 'byCard']].filter(([how]) => l.some(x => !x.paid || (x.how || '') !== how)).map(([how, k]) => mark(t(k), how, true));
    fill(paidBtn, l.length > 0 && (!due.length ? [mark([icon(ICON.check), `${t('paid')} ${sum}${cards ? `, ${hows}` : ''}`]), cards && ways(l)] : cards ? [h('span', {}, `${t('markPaid')} ${sum}:`), ways(due)] : mark(`${t('markPaid')} ${sum}`)));
  }; paid();
  const pic = h('div', { class: 'row' }), drawPic = () => { const x = st.items.find(y => y.id === i.id); fill(pic, x.shot && thumb(x), camera(t(x.shot ? 'shotAgain' : 'shotAdd'), async b => { if (await keepPhoto(i.id, b)) drawPic(); }), x.shot && btn(t('shotDrop'), () => { forget([i.id]); photos().drop([i.id]).catch(() => {}); commit(C.mark(st, i.id, false)); drawPic(); })); }; drawPic(); ticket.pic = drawPic;
  document.title = `${name} ${hangers(all)} · GetMyCoat`; fill(app, h('div', { class: 'made' }, paper([st.settings.venue && h('p', { class: 'venue', dir: 'auto' }, st.settings.venue), h('p', { class: 'muted', 'aria-hidden': 'true' }, name), h('h1', { class: many ? 'big many' : 'big' }, h('span', { class: 'sr' }, `${name} `), many ? hangers(all) : i.hanger)], [qr(url), h('p', {}, t('guestScan'))]),
    h('div', { class: 'stack' }, btn(t('next'), back, 'primary lg next'), btn(t('oneMore'), () => { draft = { party: C.partyOf(i), phone: i.phone, name: i.name, lang: i.lang, paid: asKept(i).paid, how: asKept(i).how }; back(); }, 'lg'), h('h2', { class: 'h3' }, t('sendH')), sending, i.phone && !practice && tongue(i, say), h('div', { class: 'row rule' }, paidBtn, pic), h('div', { class: 'rule' }, btn(many ? t('cancelOne').replace('{n}', i.hanger) : t('cancel'), () => { if (commit(C.cancel(st, i.id))) { back(); gave([i], 'gone'); } }, 'danger')))));
  // Only for a coat taken this moment. Who opens its page later, loads it again or goes back to it gets no second ticket.
  if (ticket.fresh === i.id && st.settings.slip) onPaper(); ticket.fresh = '';
}
/** A coat that is not on its hanger. Its page has an address too, so that a second person can go on looking after a reload. */
function lost(i = called()) {
  if (!i) { view = 'desk'; return desk(); }
  lost.fresh = seeker({ t, put, btn, lang, app, head, when, tel, thumb, state: () => st, venue: () => st.settings.venue, stamp: ms => `${date(ms)}, ${clock(ms)}`, copy: s => copy(s, plain()), write: (x, what, after = () => {}) => remind(x, after, what), mark: x => commit(C.lose(st, x.id)), reach: (x, tel) => commit(C.reach(st, x.id, tel)),
    found: x => { const was = x.lost && commit(C.turnUp(st, x.id)); location.replace('#desk'); setTimeout(() => { desk.scanned({ kind: 'hanger', hanger: x.hanger }); if (was) toast([h('span', {}, put('missOk', { n: x.hanger })), x.phone && btn(t('missTell'), () => remind(st.items.find(y => y.id === x.id), () => {}, 'back'))], 12000); }); } }, i);
}
function halt() { stopCam?.(); stopCam = null; }
/** What a guest of the practice night says, at the place where the desk answers. */
const talk = at => practice && says?.at === at && h('p', { class: 'says', role: 'status' }, says.text);
/** Whether the lesser fields are open. They stay as the person at the desk left them. */
let fold = false;
function desk() {
  const same = draft.party ? st.items.filter(x => C.partyOf(x) === draft.party && x.status !== 'cancelled') : []; if (!same.length) delete draft.party;
  /** A number from a shelf says what the thing is. */
  const told = () => { const k = shelfAt(st.settings, draft.hanger); if (k && k.n !== draft.kind) { draft.kind = k.n; what.draw(); offer(); } else whose(); }; if (draft.hanger != null) draft.kind = shelfAt(st.settings, draft.hanger)?.n ?? draft.kind;
  const fullBox = h('div'), offer = () => { const n = C.nextHanger(st, draft.kind), k = shelves(st.settings).find(x => x.n === draft.kind); if (draft.hanger != null && !suits(st.settings, draft.hanger, draft.kind)) draft.hanger = null; if (draft.hanger == null) hg.value = n ?? ''; fill(fullBox, n == null && h('div', { class: 'note warn' }, k ? put('shelfFull', { n: k.n, a: k.from, b: k.to }) : t('full'))); whose(); };
  const hgL = h('label', { class: 'f', for: 'hanger' }), whose = () => { const k = shelfAt(st.settings, hg.value); hgL.textContent = k ? `${k.n}, ${k.from}–${k.to}` : t('hanger'); };
  const hg = h('input', { id: 'hanger', type: 'number', inputmode: 'numeric', min: 1, value: draft.hanger ?? '', oninput: e => { draft.hanger = e.target.value; }, onchange: () => told() }), step = d => { hg.value = Math.max(1, (+hg.value || 0) + d); draft.hanger = hg.value; told(); }, what = intake({ st, t, cash, draft, picked: () => offer() }); offer();
  const f = (k, type, attrs = {}) => h('input', { type, value: draft[k] ?? '', oninput: e => { draft[k] = e.target.value; }, ...attrs });
  const shotBox = h('div', { class: 'shotform' }), drawShot = () => { const u = draft.shot && URL.createObjectURL(draft.shot); fill(shotBox, u && h('img', { src: u, alt: t('shotTake'), onload: () => URL.revokeObjectURL(u) }), h('div', { class: 'stack' }, h('div', { class: 'row' }, camera(t(u ? 'shotAgain' : 'shotTake'), b => { draft.shot = b; drawShot(); }, u ? 'sm' : ''), u && btn(t('shotDrop'), () => { delete draft.shot; drawShot(); }, 'sm')), u && h('p', { class: 'small muted' }, t('shotS')))); }; drawShot();
  /** The name of a guest who scanned the poster stands in the line that opens the lesser fields, so that the button to save stays on the screen. */
  const named = () => { $('summary', more).textContent = draft.name && !more.open ? t('more').replace(/^[^,]+/, x => `${x}: ${draft.name}`) : t('more'); };
  /** The words that tell most coats apart. Each press writes one into the note, or takes it out again. */
  const words = QUICK.map(r => { const w = r[lang === 'el' ? 'el' : 'en']; return [h('button', { type: 'button', class: 'pick', onclick: () => { draft.note = field.value = note(field.value, w); press(); } }, w), w]; }), press = () => { for (const [b, w] of words) b.setAttribute('aria-pressed', noted(field.value, w)); };
  const field = f('note', 'text', { placeholder: t('notePh'), autocomplete: 'off', maxlength: 120, oninput: e => { draft.note = e.target.value; press(); } }); press();
  const more = h('details', { open: fold || !!(draft.note || draft.shot || draft.pieces > 1), ontoggle: () => named() }, h('summary', { onclick: () => { fold = !more.open; } }, t('more')), h('div', { class: 'fields' }, h('div', { class: 'fields two' }, h('label', { class: 'f' }, t('name'), f('name', 'text', { autocomplete: 'off', maxlength: 60 })), h('label', { class: 'f' }, t('pieces'), f('pieces', 'number', { min: 1, max: 20, value: draft.pieces ?? 1 }))), h('label', { class: 'f' }, t('note'), field), h('div', { class: 'picks', role: 'group', 'aria-label': t('noteQ') }, words.map(([b]) => b)), shotBox));
  named(); const take = h('form', { class: 'ticket blank take', autocomplete: 'off', onsubmit: e => { e.preventDefault(); const it = commit(C.checkIn(st, { hanger: hg.value, phone: draft.phone, name: draft.name || '', note: draft.note || '', pieces: draft.pieces || 1, paid: draft.paid, how: draft.how, kind: draft.kind, lang: draft.phone ? draft.lang || fromPhone(C.phone(draft.phone, st.settings.country), lang) : '', party: draft.party })); if (it) { const shot = draft.shot; draft = {}; did('take'); if (!practice) navigator.storage?.persist?.(); if (shot) keepPhoto(it.id, shot).then(ok => ok && view === 'ticket' && ticket.pic()); ticket.fresh = it.id; visit(it); } } },
    h('div', { class: 'half stub' }, h('h2', {}, t('checkin')), talk('take'), same.length > 0 && h('div', { class: 'note same' }, `${t('sameAs')}: ${(same.length > 1 ? t('asRack') : spot(same[0].hanger)).toLowerCase()} ${hangers(same)}`, ' ', btn(t('apart'), () => { draft = {}; draw(); }, 'sm')), fullBox, hgL, h('div', { class: 'step' }, btn(icon(ICON.less), () => step(-1), '', { 'aria-label': '−1' }), hg, btn(icon(ICON.more), () => step(1), '', { 'aria-label': '+1' }))),
    h('div', { class: 'half' }, h('label', { class: 'f' }, t('phone'), f('phone', 'tel', { inputmode: 'tel', autocomplete: 'off' })), more, what, h('button', { class: 'btn primary lg' }, t('save'))));
  // The keys of a phone cover the lower half of the screen, so while somebody types in the search it goes up, and the coat stands between it and the keys.
  const hits = h('div'), lay = (...kids) => { fill(hits, kids); hits.className = `coats hits${hits.querySelectorAll('.coat').length === 1 ? ' one' : ''}`; }, heard = h('p', { class: 'sr', role: 'status' }), camBox = h('div'), q = h('input', { id: 'find', type: 'search', autocomplete: 'off', placeholder: t('findPh'), 'aria-label': t('findL'), onkeydown: e => { if (e.key === 'Enter') q.blur(); }, oninput: () => { seen.find = !!q.value.trim(); theirs = new Set(); look(); if (q.value && matchMedia('(pointer:coarse)').matches) q.scrollIntoView({ block: 'start' }); if (link?.up && q.value.trim() && !summed(q.value)) link.send({ t: 'find', n: ++asked, q: q.value.trim().slice(0, 80) }); } });
  /** What this device finds, and then what the other one found by a name or a number that only it has. */
  const look = () => { const sum = summed(q.value); if (sum) return show(sum.l, sum.find, sum); const l = C.search(st, q.value); show([...l, ...st.items.filter(i => theirs.has(i.id) && !l.includes(i))], q.value); };
  const show = (l, text, sum) => { heard.textContent = sum ? sum.say : !text ? '' : l.length ? put('found', { n: l.length }) : t('none'); const [line, others] = sum ? [sum.line] : text ? reading(text, l, x => { q.value = x; look(); q.focus(); }) : []; lay(line, !text || sum && !l.length ? null : l.length ? [l.slice(0, 8).map(i => coat(i, () => { q.value = ''; draw(); })), l.length > 8 && h('a', { class: 'btn', href: '#items', onclick: () => { listF = { q: text, show: '' }; } }, `${t('seeAll')} (${l.length})`)] : h('p', { class: 'muted' }, t('noneTry')), others); };
  const camBtn = btn('', async () => {
    if (stopCam) { halt(); fill(camBox); label(); return; } const v = h('video'); fill(camBox, h('div', { class: 'stack' }, h('div', { class: 'cam' }, v), h('p', { class: 'small muted' }, t('aim')))); label(true); let lastBad = 0, lastOne = '';
    try { stopCam = await scan(v, s => { const x = C.readLink(s); if (!x && D.readPair(s)?.kind === 'invite') { stopCam = null; location.hash = s.slice(s.indexOf('#') + 1); return true; } if (!x || x.kind === 'drop') { if (Date.now() - lastBad > 3000) { lastBad = Date.now(); toast(t('notOurs')); } return false; } if (line && x.kind !== 'request') { if (s !== lastOne) { lastOne = s; queue(x); } return false; } stopCam = null; navigator.vibrate?.(60); fill(camBox); label(); found(x); return true; }); } catch { stopCam = null; fill(camBox, h('div', { class: 'note bad' }, t('noCam'))); label(); }
  }, 'lg'), label = on => fill(camBtn, icon(on ? ICON.close : ICON.scan), t(on ? 'stop' : 'scan')); label();
  /** What a code stands for, once its coats are marked: the guest has held up their ticket. */
  const opened = x => { const r = C.opened(st, x); if (r?.coats.some(y => !y.shown)) commit(C.shown(st, r.coats.map(y => y.id))); return r; };
  /** One code of the line: all its coats go on the list, and the next one can be held up at once. */
  const queue = x => { const r = opened(x), l = r?.coats || []; if (!l.length) return toast(!r ? t('unknown') : r.gone ? whyNot(r.gone) : freeAt(x.hanger), 6000); if (l.some(y => !y.want)) { if (!commit(C.want(st, l.map(y => y.id)))) return; navigator.vibrate?.(60); steady(); } toast(put('onList', { n: hangers(l) }), 4000); };
  const inLine = h('label', { class: 'check' }, h('input', { type: 'checkbox', autocomplete: 'off', checked: line, onchange: e => { line = e.target.checked; } }), t('line')), toForm = () => $('.take')?.scrollIntoView({ block: 'start' });
  /** What was typed in the search goes, or the next change on the other device would put its coats back in the place of the scanned ones. */
  const scanned = x => {
    q.value = '';
    if (x.kind === 'request') { draft = C.asked(draft, x, st.settings.country); draw(); toForm(); if (!says) toast(t('reqRead'), 5000); return; } const r = opened(x); if (!r) return lay(h('div', { class: 'note bad' }, t('unknown')));
    const { coats: l, gone } = r, all = hangers(l); if (!l.length && !gone) { draft.hanger = hg.value = x.hanger; told(); toForm(); return toast(`${freeAt(x.hanger)} ${t('freeH')}`, 5000); } if (x.id) seen.scan = l.length === 1 ? l[0].id : x.id;
    const again = () => { scanned(x); desk.fresh(); }, left = x.id ? C.together(st, l[0] || gone).filter(y => y.status === 'collected') : [];
    if (!l.length) return lay(h('div', { class: 'note bad' }, whyNot(gone)), left.length > 0 && h('div', { class: 'group' }, h('p', {}, t('againS')), left.length > 1 && h('div', { class: 'row' }, btn(put('againAll', { n: left.length }), () => { if (rehang(left)) { again(); land(); } }))), left.length > 1 ? left.map(y => coat(y, again)) : coat(gone, again)); if (l.length === 1) return lay(gone && h('div', { class: 'note warn' }, `${gone.status === 'collected' ? whyNot(gone, put('out', { n: gone.hanger })) : put('gone', { n: gone.hanger })} ${t('restOf')}`), coat(l[0]), left.map(y => coat(y, again)));
    lay(h('div', { class: 'group' }, x.id ? [h('p', {}, h('b', {}, put('onTicket', { n: l.length, l: all }))), h('div', { class: 'row' }, btn(put('giveAll', { n: l.length }), () => { const were = l.map(asKept); if (commit(C.giveAll(st, l.map(y => y.id)))) { did('scan'); draw(); land(); gave(were); } }, 'primary'), btn(t('toLists'), () => { if (commit(C.want(st, l.map(y => y.id)))) { draw(); land(); } }))] : h('div', { class: 'note warn' }, put('clash', { n: x.hanger }))), l.map(y => coat(y, again)), left.map(y => coat(y, again)));
  };
  /** What was scanned, brought to where it can be seen. */
  const found = x => { scanned(x); if (hits.firstChild) hits.scrollIntoView({ block: 'center' }); };
  desk.scanned = found; const stats = h('div', { class: 'stats four' }), coats = h('div', { class: 'panel coats' }), top = h('div'), bring = h('div');
  /** Draws what the other device can change, and leaves the form, the search and the camera alone. */
  desk.fresh = () => { const last = [...st.items].sort((a, b) => (b.out || b.in) - (a.out || a.in)).slice(0, 8), s = C.stats(st); desk.rang = rings(); fill(top, head(t('desk'), st.settings.venue), late(), ringing(), unfound(), D.clashes(st).map(n => h('div', { class: 'note warn', role: 'alert' }, t('clash').replace('{n}', n))), (a => a?.full && a.full - Date.now() < 36e5 && h('div', { class: 'note warn' }, fullAt(a)))(ahead(st))); fill(stats, metric(t('kInside'), s.inside), metric(t('kFree'), s.free, shelves(st.settings).length > 0 && room(st).slice(1).map(k => [h('span', {}, `${k.n}: ${k.free}`), ' '])), metric(t('kReturned'), s.returned), metric(t('kTotal'), s.total)); if (draft.hanger == null) offer(); if (q.value.trim()) look(); const l = bringing(() => desk.fresh()); fill(bring, l.length > 0 && h('div', { class: 'panel stack listed' }, talk('bring'), h('div', { class: 'row between' }, h('div', {}, h('h2', {}, `${t('listH')} (${l.length})`), h('p', { class: 'small muted' }, t('listS'))), h('a', { class: 'btn sm', href: '#fetch' }, t('listBig'))), h('div', { class: 'bringing' }, l)));
    fill(coats, h('div', { class: 'coats-h' }, h('h2', { class: 'h3' }, t('coatsH')), h('div', { class: 'row' }, h('a', { class: 'btn sm', href: '#rack' }, t('asRack')), st.items.length > 8 && h('a', { class: 'btn sm', href: '#items', onclick: () => { listF = { q: '', show: '' }; } }, `${t('seeAll')} (${st.items.length})`))), last.length ? list(last) : h('div', { class: 'empty' }, h('p', {}, t('empty')), !practice && h('p', {}, h('a', { class: 'btn sm', href: '#practice' }, t('pStart'))))); };
  fill(app, top, stats, bring, h('div', { class: 'deskgrid' }, take, h('div', { class: 'stack' }, h('div', { class: 'panel stack find' }, h('h2', {}, t('find')), talk('give'), camBtn, camBox, q, heard, hits, inLine), coats))); desk.fresh();
}
/** Draws what has changed without moving what somebody is using: the list of what to bring stands above the form and the camera, and grows. */
function steady() { const form = $('.take', app), at = form.getBoundingClientRect().top; desk.fresh(); if (scrollY || form.contains(document.activeElement)) scrollBy({ top: form.getBoundingClientRect().top - at, behavior: 'instant' }); }
const both = () => h('nav', { class: 'seg noprint', 'aria-label': t('items') }, [['items', 'asList'], ['rack', 'asRack']].map(([v, k]) => h('a', { href: '#' + v, 'aria-current': view === v ? 'page' : null }, t(k))));
/** The rail as a picture. Press a number to see its coat, to take one there, or to move one. `onRail` lives outside, so a change from the other device does not close what is open. Who opens the page anew begins anew: a coat that somebody wanted to move before must not go to the next free hanger that is pressed. */
const onRail = { n: 0, move: '', page: -1 };
function rack() {
  onRail.n = 0; onRail.move = '';
  const PAGE = matchMedia('(max-width:860px)').matches ? 100 : 300;   // a phone has room for five hangers side by side
  const legend = h('p', { class: 'legend' }), chips = h('div', { class: 'picks' }), grid = h('div', { class: 'rack' }), more = h('div'), foot = h('div', { class: 'rack-foot' }), cells = new Map();
  const pages = () => Math.ceil(st.settings.hangers / PAGE), moving = () => C.active(st).find(i => i.id === onRail.move), ages = ['free0', 'age1', 'age2', 'age3'];
  const cell = (s, hit) => { const mates = st.items.find(i => i.status === 'active' && i.hanger === onRail.n), same = mates && s.n !== onRail.n && s.coats.some(i => C.partyOf(i) === C.partyOf(mates));
    const b = h('button', { type: 'button', class: [`a${s.age}`, s.off && 'off', s.n === onRail.n && 'sel', same && 'same', s.coats.length > 1 && 'two', hit && !hit.has(s.n) && 'dim'].filter(Boolean).join(' ') || null, tabindex: s.n === onRail.n ? 0 : -1, 'aria-pressed': s.n === onRail.n, 'aria-label': s.age ? `${s.n}, ${t(ages[s.age])}${s.want ? `, ${t('listed')}` : ''}${s.lost ? `, ${t('missOn').toLowerCase()}` : ''}` : s.off ? put('skipOne', { n: s.n }) : freeAt(s.n), onclick: () => press(s) }, s.n, s.want && h('i')); cells.set(s.n, b); return b; };
  const press = s => { const m = moving(); if (m && s.off) return toast(put('skipOne', { n: s.n })); if (m && !s.coats.length) { const from = m.hanger, r = commit(C.move(st, m.id, s.n)); if (r) { onRail.move = ''; onRail.n = s.n; toast(put('moved', { a: from, b: s.n }) + (r.was ? ' ' + put('movedT', { n: r.was }) : ''), 9000); render(); cells.get(s.n)?.focus({ preventScroll: true }); } return; } onRail.move = ''; onRail.n = onRail.n === s.n ? 0 : s.n; render(); cells.get(s.n)?.focus({ preventScroll: true }); clear(); };
  /** The card at the bottom must not cover the number that was pressed. */
  const clear = () => { const b = cells.get(onRail.n)?.getBoundingClientRect(), f = foot.firstElementChild?.getBoundingClientRect(); if (b && f && b.bottom + 12 > f.top) scrollBy({ top: b.bottom + 60 - f.top, behavior: 'instant' }); };
  const back = n => { render(); cells.get(n)?.focus({ preventScroll: true }); };
  /** Takes a number out of use, or back into it. A list that gets too long stays as it was. */
  const rest = n => { const skip = toggle(st.settings, n); if (skip != null && commit({ ok: true, state: { ...st, settings: { ...st.settings, skip } } })) back(n); };
  const render = () => {
    const total = st.settings.hangers, all = C.slots(st, 1, total), out = C.beyond(st).map(n => C.slots(st, n, n)[0]), own = shelves(st.settings).map(k => ({ k, l: C.slots(st, k.from, k.to) })), hook = l => l.filter(s => !shelfAt(st.settings, s.n)), every = [...hook(all), ...own.flatMap(x => x.l), ...out], m = moving(), q = listF.q.trim(), hit = q ? new Set(C.search(st, q).filter(i => i.status === 'active').map(i => i.hanger)) : null; if (!m) onRail.move = '';
    if (onRail.page < 0 || onRail.page >= pages()) onRail.page = Math.min(pages() - 1, Math.floor(((C.nextHanger(st) || 1) - 1) / PAGE)); cells.clear();
    fill(legend, ages.map((k, a) => h('span', {}, h('i', { class: `a${a}` }), t(k), ' ', h('b', {}, every.filter(s => s.age === a && !s.off).length))), every.some(s => s.off) && h('span', {}, h('i', { class: 'off' }), t('skipL'), ' ', h('b', {}, every.filter(s => s.off).length)), h('span', {}, h('i', { class: 'mark' }), t('listed'), ' ', h('b', {}, C.wanted(st).length)));
    fill(chips, pages() > 1 && [Array.from({ length: pages() }, (_, p) => { const a = p * PAGE, b = Math.min(total, a + PAGE); return h('button', { type: 'button', class: 'pick', 'aria-pressed': p === onRail.page, onclick: () => { onRail.page = p; onRail.n = 0; render(); } }, `${a + 1}–${b}`, h('small', { class: 'after' }, ` ${hook(all.slice(a, b)).filter(s => s.age).length}`)); }), own.map(({ k, l }, i) => h('button', { type: 'button', class: 'pick', onclick: () => more.children[i].scrollIntoView() }, `${k.n} ${k.from}–${k.to}`, h('small', { class: 'after' }, ` ${l.filter(s => s.age).length}`)))]);
    grid.classList.toggle('moving', !!m); fill(grid, hook(all.slice(onRail.page * PAGE, (onRail.page + 1) * PAGE)).map(s => cell(s, hit))); const part = (name, l, on = '') => h('div', { class: 'part-of' }, h('p', { class: 'small muted' }, name), h('div', { class: `rack${on}${m ? ' moving' : ''}` }, l.map(s => cell(s, hit)))); fill(more, own.map(({ k, l }) => part(`${k.n}, ${k.from}–${k.to}`, l, ' shelf')), out.length > 0 && part(put('beyond', { n: total }), out));
    // One number of every rail can be reached with Tab, and the arrows go on from there.
    for (const r of [grid, ...more.querySelectorAll('.rack')]) if (![...r.children].some(b => b.tabIndex === 0)) r.firstElementChild?.setAttribute('tabindex', 0);
    const s = onRail.n && C.slots(st, onRail.n, onRail.n)[0], close = () => btn(icon(ICON.close), () => { const { n } = onRail; onRail.n = 0; onRail.move = ''; back(n); }, 'round', { 'aria-label': t('closeX') });
    fill(foot, q && !hit.size ? h('div', { class: 'panel row between' }, t('none')) : m ? h('div', { class: 'panel row between' }, h('b', {}, t('moveQ').replace('{n}', m.hanger)), btn(t('stay'), () => { onRail.move = ''; back(m.hanger); }, 'sm')) : !s ? null : s.off ? h('div', { class: 'panel row between' }, h('b', {}, put('skipOne', { n: s.n })), h('div', { class: 'row' }, btn(t('skipOn'), () => rest(s.n), 'primary sm'), close())) : !s.coats.length ? h('div', { class: 'panel row between' }, h('b', {}, freeAt(s.n)), h('div', { class: 'row' }, btn(t('skipOff'), () => rest(s.n), 'sm'), btn(t(shelfAt(st.settings, s.n) ? 'putHere' : 'hangHere'), () => { draft.hanger = s.n; onRail.n = 0; location.hash = '#desk'; }, 'primary sm'), close())) : h('div', { class: 'panel coats' }, s.coats.map(i => coat(i, () => { if (!C.active(st).some(x => x.hanger === onRail.n)) onRail.n = 0; render(); })), h('div', { class: 'row between rack-more' }, h('span', { class: 'small muted' }, C.together(st, s.coats[0]).length > 1 && t('onTicket').replace('{n}', C.together(st, s.coats[0]).length).replace('{l}', hangers(C.together(st, s.coats[0])))), h('div', { class: 'row' }, s.coats.map(i => btn(t('moveB'), () => { onRail.move = i.id; back(i.hanger); }, 'sm')), close()))));
  };
  const walk = e => { const at = +e.target.textContent, rail = e.target.closest('.rack'), l = rail ? [...rail.children] : [], wide = l.filter(b => b.offsetTop === l[0].offsetTop).length, step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: wide, ArrowUp: -wide }[e.key], to = step && at && cells.get(at + step); if (!to || to.parentElement !== rail) return; e.preventDefault(); e.target.tabIndex = -1; to.tabIndex = 0; to.focus(); }; for (const x of [grid, more]) x.addEventListener('keydown', walk);
  fill(app, head(t('items')), both(), h('div', { class: 'stack' }, h('div', { class: 'row seek' }, h('input', { type: 'search', autocomplete: 'off', placeholder: t('findPh'), 'aria-label': t('findL'), value: listF.q, oninput: e => { listF.q = e.target.value; const l = listF.q.trim() ? C.search(st, listF.q).filter(i => i.status === 'active') : []; onRail.n = l.length === 1 ? l[0].hanger : 0; if (onRail.n && onRail.n <= st.settings.hangers) onRail.page = Math.floor((onRail.n - 1) / PAGE); render(); } })), legend, chips, h('div', { class: 'panel' }, grid, more), foot)); render(); rack.fresh = render;
}
/** How the search read what a guest remembers, which stands above the coats, and what stands under them: one press for those of that time with nothing noted, which it cannot rule out. */
function reading(text, l, find) {
  const r = recall(text, st); if (!r || (!r.whole && l.length > r.coats.length)) return []; const say = reads(r, t, lang), n = r.blank.length;
  return [h('p', { class: 'small muted reading' }, say[0].toUpperCase() + say.slice(1) + (l.length && !r.whole ? `. ${t('askNear')}` : '')), n > 0 && h('p', { class: 'others' }, btn(put(r.gone ? 'askBlankOut' : 'askBlank', { n }), () => find(only(r, st, t('askNoNote'))), 'sm'))];
}
/** A question about the numbers, such as "how many are still here": its answer as a line, and the coats that were counted. A single word can also be in a note or a name, so its coats stay in the list. */
function summed(text, loose) {
  const a = tally(text, st, { lang, cash, loose, heard: r => reads(r, t, lang) }); if (!a) return null; const find = a.find || (/\s/.test(text.trim()) ? '' : text);
  return { ...a, find, l: find && !loose ? C.search(st, find) : [], line: h('p', { class: 'note tally' }, h('b', {}, a.say), a.sub && [' ', a.sub]) };
}
function items() {
  const how = h('div'), others = h('div'), find = x => { listF.q = field.value = x; render(); }, box = h('div', { class: 'panel coats' }), told = h('p', { class: 'sr', role: 'status' }), draws = () => {
    const sum = summed(listF.q), all = sum ? sum.l : listF.q.trim() ? C.search(st, listF.q) : [...st.items].sort((a, b) => a.hanger - b.hanger), l = all.filter(i => !listF.show || i.status === listF.show);
    const [line, more] = sum ? [sum.line] : listF.q.trim() ? reading(listF.q, all, find) : []; fill(how, line); fill(others, more); fill(box, sum && !all.length ? null : l.length ? list(l) : h('div', { class: 'empty stack' }, h('p', {}, t(st.items.length ? 'none' : 'empty')), all.length > 0 && h('p', {}, btn(`${t('seeAll')} (${all.length})`, () => { listF.show = states.value = ''; render(); land(); }, 'sm')))); if (sum) told.textContent = sum.say; return sum ? null : l.length;
  }, render = () => { const n = draws(); if (n != null) told.textContent = put('found', { n }); }, states = h('select', { 'aria-label': t('whichL'), autocomplete: 'off', onchange: e => { listF.show = e.target.value; render(); } }, [['active', 'onlyIn'], ['collected', 'onlyOut'], ['', 'all']].map(([v, k]) => h('option', { value: v, selected: listF.show === v }, t(k)))), field = h('input', { type: 'search', autocomplete: 'off', placeholder: t('findPh'), 'aria-label': t('findL'), value: listF.q, oninput: e => { listF.q = e.target.value; render(); } });
  fill(app, head(t('items')), both(), h('div', { class: 'stack' }, h('div', { class: 'row seek' }, field, states), told, how, box, others)); draws(); items.fresh = draws;
}
/** Says something with the numbers put in. */
const put = (k, o) => Object.entries(o).reduce((s, [n, v]) => s.replaceAll(`{${n}}`, v), t(k)), fullAt = a => put('aFull', { t: clock(a.full), n: a.free });
/** A night that nobody closed, with a button that closes it where it ended. */
function late() {
  const f = forgotten(st); if (!f) return null; const o = { d: date(new Date(f.day + 'T12:00')) };
  return h('div', { class: 'note warn row between' }, h('span', {}, put('lateN', o)), btn(t('lateB'), () => ask([put('lateQ', o), !st.settings.keepPhones && t('closeQ2')].filter(Boolean).join(' '), t('yesClose'), () => { if (commit({ ok: true, state: C.closeNight(st, f.at) })) { toast(t('closed')); draw(); land(); } }), 'sm'));
}
/** Coats that are not on their hangers and nobody has found yet. */
const unfound = () => missing(st).map(i => h('div', { class: 'note warn row between' }, h('span', {}, put('missDesk', { n: i.hanger, t: when(i.lost) })), h('a', { class: 'btn sm', href: `#lost=${i.id}` }, t('missAgain'))));
/** Shortly before and after closing: how many coats are still here, and the way to write to their owners. */
const rings = () => { const b = bell(st); return b ? String(b.over) : ''; }, ringing = () => { const b = bell(st); return b && h('div', { class: 'note warn row between' }, h('span', {}, put(b.over ? 'bellOver' : 'bellSoon', { t: b.until, n: b.n })), view !== 'last' && h('a', { class: 'btn sm', href: '#last' }, t('lastH'))); };
/** Everybody whose coat is still here, each with a message in their own language. `saying` is the message for the coats of tonight; one from an earlier night was left here, whatever the clock says. */
let saying = '';
function last() {
  const body = h('div', { class: 'stack' }); fill(app, head(t('lastH')), body);
  last.fresh = () => {
    const all = staying(st), now = all.filter(g => !g.old), some = all.filter(g => g.to), far = all.filter(g => !g.to && g.far), none = now.filter(g => !g.to && !g.far), what = saying || tone(st, now[0]?.coats[0] || { in: 0 }, Date.now(), 'soon'), g = G[lang], nums = hangers(none.flatMap(x => x.coats)), { until } = st.settings;
    const aloud = [g.soon, until && `${g.by.replace('{h}', until)}.`, none.length <= 20 && put('lastNums', { l: nums })].filter(Boolean).join(' ');
    fill(body, ringing(), unfound(), !all.length && h('div', { class: 'panel empty' }, h('p', {}, t('lastNone'))),
      now.some(x => x.to) && h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('lastAll')), choose(t('msgQ'), [['soon', t('msgSoon')], ['forgot', t('remindH')]], what, v => { saying = v; again(app, last.fresh); }), h('p', { class: 'msg' }, letter(what, now.find(x => x.to).coats, now.find(x => x.to).to, lang)), !until && what === 'soon' && h('p', { class: 'small' }, t('lastSet'), ' ', h('a', { href: '#settings' }, t('settings')))),
      some.length > 0 && h('div', { class: 'panel coats' }, h('div', { class: 'coats-h' }, h('h2', { class: 'h3' }, put('lastTo', { n: some.length })), h('p', { class: 'small muted' }, put('lastDone', { a: some.filter(x => x.done).length, b: some.length }))), some.map(x => guestRow(x, x.old ? 'forgot' : what)), h('p', { class: 'small muted under' }, t('remindS'))),
      far.length > 0 && h('p', { class: 'note' }, put('lastFar', { l: hangers(far.flatMap(x => x.coats)) })),
      none.length > 0 && h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, put('lastNo', { n: none.length })), h('p', { class: 'muted' }, t('lastNoS')), h('p', { class: 'msg' }, aloud), h('div', { class: 'row' }, btn(t('copyText'), () => copy(aloud, plain())))),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: '#desk' }, t('desk')), h('a', { class: 'btn', href: '#night' }, t('night'))));
  }; last.fresh();
}
/** One guest on that page. The buttons open the message at once; the third one shows it first, to change its language or its words. */
function guestRow({ coats, to: i, old, told: at, done }, what) {
  const l = i.lang || lang, num = i.phone.replace(/\D/g, ''), msg = encodeURIComponent(letter(what, coats, i, l)), onclick = () => setTimeout(() => { if (wrote(coats)) last.fresh(); }), more = () => remind(i, () => last.fresh(), what);
  return h('div', { class: `call${done ? ' done' : ''}`, 'data-id': i.id }, h('div', { class: 'nums' }, coats.map(x => h('span', { class: 'n' }, x.hanger))), h('div', { class: 'who' }, h('div', {}, [i.name, i.phone && h('span', { class: 'num' }, tel(i.phone))].filter(Boolean).flatMap((x, k) => (k ? [' · ', x] : x))), h('div', { class: 'small muted' }, [G[l].name, old && t('askFlag').before, done && put('toldAt', { t: when(at) })].filter(Boolean).join(' · '))),
    h('div', { class: 'row' }, practice ? btn(t('msgH'), more) : [h('a', { class: 'btn', href: `sms:+${num}?&body=${msg}`, onclick }, t('sms')), h('a', { class: 'btn', href: `https://wa.me/${num}?text=${msg}`, target: '_blank', rel: 'noopener noreferrer', onclick }, t('whatsapp')), btn(icon(ICON.dots), more, 'round dots', { 'aria-label': `${t('msgH')}, ${hangers(coats)}` })]));
}
/** What the rest of tonight looks like, from its own pace and from earlier nights. */
function coming() {
  const a = ahead(st); if (!a) return null; const u = a.usual, chart = h('div', { style: 'min-height:220px' }), box = h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('aheadH')), a.full && h('div', { class: 'note warn' }, fullAt(a)), h('p', {}, put(a.pace.minutes === 1 ? 'aPaceOne' : 'aPace', { m: a.pace.minutes, a: a.pace.in, b: a.pace.out }), ' ', u?.total && [put('aCome', { p: Math.round(u.share * 100) }), ' ', h('strong', {}, put('aTotal', { n: u.total.mid, a: u.total.low, b: u.total.high }))], ' ', u?.half && u.most && put('aLeave', { h: clock(u.half), m: clock(u.most) })),
    a.series?.length > 2 && [h('div', { class: 'row between' }, h('h3', { class: 'h4' }, t('aHang')), h('p', { class: 'keys small muted' }, h('span', {}, h('i', { class: 'k1' }), t('aNow')), h('span', {}, h('i', { class: 'k2' }), t('aUsual')))), chart], h('p', { class: 'muted small' }, u ? put(u.same ? 'aSame' : 'aAll', { n: u.nights }) : t('aNone')));
  if (a.series?.length > 2) linesChart(chart, { series: [{ name: t('aUsual'), color: 'var(--s2)', values: a.series.map(x => x.usual) }, { name: t('aNow'), color: 'var(--s1)', values: a.series.map(x => x.now) }], labels: a.series.map(x => clock(x.t)), label: t('aHang'), fmt: v => String(Math.round(v)), height: 220 }); return box;
}
function night() {
  const s = C.stats(st), c = h('div'), money = night.till = tillBox({ state: () => st, paid: () => C.stats(st), t, cash, commit, paired: !!st.pair && !practice }), left = C.active(st).sort((a, b) => a.hanger - b.hanger), all = left.length > 8 && h('a', { class: 'btn sm', href: '#items', onclick: () => { listF = { q: '', show: 'active' }; } }, t('seeAll')); fill(app, head(t('night')), which(), h('div', { class: 'stack' }, late(), ringing(), h('div', { class: 'stats' }, metric(t('kTotal'), s.total), metric(t('kReturned'), s.returned), metric(t('kMoney'), cash(s.paid)), metric(t('kUnpaid'), s.unpaid)), h('div', { class: 'grid2' }, coming(), s.series.length > 1 && h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('byHour')), c)),
    h('div', { class: 'grid2' }, money?.box, h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('closeT')), talk('close'), h('p', { class: 'muted' }, t('closeS'), ' ', !st.settings.keepPhones && t('closeQ2')), h('div', { class: 'row' }, btn(t('close'), () => ask([t('closeQ'), !st.settings.keepPhones && t('closeQ2'), counted()].filter(Boolean).join(' '), t('yesClose'), () => { if (commit({ ok: true, state: C.closeNight(st) })) { did('close'); toast(t('closed')); draw(); jumpTo(0); land(); } }), 'primary'),
      btn(t('csv'), () => download(`getmycoat-${practice ? 'practice-' : ''}${eveningOf(st)}.csv`, toCsv([['hanger', 'ticket', 'status', 'in', 'out', 'what', 'pieces', 'paid', 'paid_by', 'price', 'ticket_shown', 'name', 'phone', 'note'], ...st.items.map(i => [i.hanger, C.ticketOf(st, i).hanger, i.status, new Date(i.in).toISOString(), i.out ? new Date(i.out).toISOString() : '', i.kind || '', i.pieces, i.paid ? 'yes' : 'no', i.paid ? i.how || 'cash' : '', i.price, i.shown ? 'yes' : i.bare ? 'no' : '', i.name, i.phone, i.note])]), 'text/csv'))))),
    left.length > 0 && h('div', { class: 'panel coats' }, h('div', { class: 'coats-h' }, h('h2', { class: 'h3' }, `${t('leftH')} (${left.length})`), h('div', { class: 'row' }, h('a', { class: 'btn sm', href: '#last' }, t('lastH')), all)), talk('left'), list(left.slice(0, 8), draw, true))));
  if (s.series.length > 1) barChart(c, { values: s.series.map(x => x[1]), labels: s.series.map(x => clock(x[0])), label: t('byHour'), fmt: v => String(Math.round(v)), height: 300 });
}
/** What the question before closing says about the drawer. */
const counted = () => { const x = C.drawer(st); return !charges(st) || !(x.cash || x.start) ? '' : x.off == null ? t('tillNot') : verdict(t, cash, x.off); };
const which = () => h('nav', { class: 'seg noprint', 'aria-label': t('nightsH') }, [['night', 'night'], ['nights', 'nightsH'], ['plan', 'planH']].map(([v, k]) => h('a', { href: '#' + v, 'aria-current': view === v ? 'page' : null }, t(k))));
/** A question about the nights, such as "busiest Saturday in December". */
let asking = '';
function askNights() {
  const box = h('div', { role: 'status' }), field = h('input', { type: 'search', autocomplete: 'off', placeholder: t('askNightPh'), value: asking, oninput: () => { asking = field.value; tell(); } }), tell = () => fill(box, !asking.trim() ? null : summed(asking, true)?.line || h('p', { class: 'muted small' }, t('askNightNo')));
  tell(); return h('div', { class: 'stack asked' }, h('label', { class: 'f' }, t('askNight'), field), box);
}
/** Every night together. The numbers come from the coats on this device, and the page says from how many nights. */
function nights() {
  const L = lang === 'el' ? 'el-GR' : 'en-GB', all = allNights(st), o = overview(all), num = (v, d = 0) => v.toLocaleString(L, { maximumFractionDigits: d }), hr = k => (k == null ? '–' : `${String(k).padStart(2, '0')}:00`), long = d => { const s = new Date(2023, 0, 1 + d).toLocaleDateString(L, { weekday: 'long' }); return s[0].toUpperCase() + s.slice(1); }, on = day => date(new Date(day + 'T12:00')), span = m => (m == null ? '–' : m < 60 ? `${Math.round(m)} ${t('min')}` : `${Math.floor(m / 60)} ${t('hrs')} ${Math.round(m % 60)} ${t('min')}`), fact = (k, v, sub) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), sub && h('div', { class: 'k sub' }, sub));
  if (!o) return fill(app, head(t('nightsH')), which(), h('div', { class: 'panel empty' }, h('p', {}, t('nNone')), !practice && h('p', {}, h('a', { class: 'btn sm', href: '#practice' }, t('pStart')))));
  const top = Math.max(...o.days.flatMap(d => Object.values(d.hours)), 0), chart = h('div'), shown = all.filter(n => n.over).slice(0, 40).reverse(), places = room(st).reduce((s, x) => s + x.total, 0), tight = all.filter(n => n.peak >= places * 0.9).sort((a, b) => b.peak - a.peak)[0], cards = all.some(n => n.card > 0), drawers = all.some(n => n.off != null), tips = all.some(n => n.tips > 0), th = (k, r = true) => h('th', { class: r ? 'r' : null, scope: 'col' }, t(k)), td = v => h('td', { class: 'r' }, v);
  fill(app, head(t('nightsH')), which(), h('div', { class: 'stack' }, h('p', { class: 'muted' }, put(o.nights > 1 ? 'nBasis' : 'nBasis1', { n: num(o.nights), a: on(o.first), b: on(o.last) })), askNights(),
    h('div', { class: 'stats' }, fact(t('nEach'), num(o.each), `${t('nBest')} ${num(o.best.coats)}, ${on(o.best.day)}`), fact(t('nTop'), hr(o.top), t('nTopS')), fact(t('nStay'), span(o.stay), t('nStayS')), fact(t('kMoney'), cash(o.paid), `${t('nLeft')} ${num(o.left)} ${t('of')} ${num(o.coats)}`)),
    tight && h('div', { class: 'note warn' }, t('nTight').replace('{d}', on(tight.day)).replace('{n}', num(tight.peak)).replace('{h}', num(places))),
    o.days.length > 0 && h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('nWhen')), h('p', { class: 'muted' }, t('nWhenS')), h('div', { class: 'tw flat' }, h('table', { class: 'heat' }, h('thead', {}, h('tr', {}, h('th', {}, h('span', { class: 'sr' }, t('nDay'))), o.columns.map(k => h('th', { scope: 'col' }, String(k).padStart(2, '0'))))), h('tbody', {}, o.days.map(d => h('tr', {}, h('th', { scope: 'row' }, long(d.d)), o.columns.map(k => { const v = d.hours[k] || 0; return h('td', { style: `--v:${top ? (v / top * 45).toFixed(0) : 0}%`, title: `${long(d.d)} ${hr(k)}: ${num(v, 1)}` }, v ? num(v, v < 10 ? 1 : 0) : ''); }))))))),
    o.days.length > 0 && h('div', { class: 'stack' }, h('h2', { class: 'h3' }, t('nExpect')), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, th('nDay', false), th('nNights'), th('nEach'), th('nTop'), th('nPeak'), th('nRush'))), h('tbody', {}, o.days.map(d => h('tr', {}, h('td', {}, long(d.d)), td(num(d.nights)), td(num(d.coats)), td(hr(d.top)), td(num(d.peak)), td(num(d.rush))))))), h('p', { class: 'muted' }, t('nExpectS'))),
    shown.length > 1 && h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('nChart')), chart),
    h('div', { class: 'stack' }, h('h2', { class: 'h3' }, t('past')), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, th('nNight', false), th('took'), th('nTop'), th('nPeak'), th('nStay'), th('kMoney'), cards && th('nCard'), drawers && th('nTill'), tips && th('nTips'), th('left'))), h('tbody', {}, all.filter(n => n.over).map(n => h('tr', {}, h('td', {}, on(n.day)), td(num(n.coats)), td(n.bare ? '–' : hr(topHour(n.hours))), td(n.bare ? '–' : num(n.peak)), td(n.bare ? '–' : span(mid(n.stays))), td(cash(n.paid)), cards && td(n.card ? cash(n.card) : '–'), drawers && td(n.off == null ? '–' : n.off ? `${n.off > 0 ? '+' : '−'}${cash(Math.abs(n.off))}` : t('nRight')), tips && td(n.tips ? cash(n.tips) : '–'), td(num(n.left))))))), h('div', { class: 'row' }, btn(t('csv'), () => download(`getmycoat-${practice ? 'practice-' : ''}nights.csv`, toCsv([['night', 'coats', 'pieces', 'first_coat', 'busiest_hour', 'most_at_once', 'typical_stay_minutes', 'paid', 'by_card', 'drawer_off', 'not_paid', 'left_behind', 'tips'], ...all.map(n => (n.bare ? [n.day, n.coats, '', '', '', '', '', n.paid, n.card || 0, n.off ?? '', '', n.left, n.tips || 0] : [n.day, n.coats, n.pieces, clock(n.first), hr(topHour(n.hours)), n.peak, mid(n.stays) ?? '', n.paid, n.card || 0, n.off ?? '', n.unpaid, n.left, n.tips || 0]))]), 'text/csv'))))));
  if (shown.length > 1) barChart(chart, { values: shown.map(n => n.coats), labels: shown.map(n => new Date(n.day + 'T12:00').toLocaleDateString(L, { day: 'numeric', month: 'short' })), label: t('nChart'), fmt: v => num(v) });
}
const plan = () => planner({ st, t, lang, app, head, which, btn, cash, practice: !!practice, copy: s => copy(s, plain()) });
const prints = () => h('nav', { class: 'seg noprint', 'aria-label': t('print') }, [['poster', 'poster'], ['numbers', 'tagsH']].map(([v, k]) => h('a', { href: '#' + v, 'aria-current': view === v ? 'page' : null }, t(k))));
const poster = () => P.poster(lang, BASE), numbers = () => P.numbers(lang, BASE);
function settings() {
  const S = st.settings, set = (k, v) => commit({ ok: true, state: { ...st, settings: { ...st.settings, [k]: v } } }), inp = (k, type, conv = x => x, attrs = {}) => h('label', { class: 'f' }, t(k), (type === 'decimal' ? decimal : a => h('input', { type, ...a }))({ value: S[k], onchange: e => { const v = e.target.unread || e.target.validity.badInput ? null : conv(e.target.value); if (v == null) { e.target.value = st.settings[k]; return; } set(k, v); }, ...attrs })), int = (lo, hi) => v => (Number.isFinite(+v) && +v >= lo && +v <= hi ? Math.round(+v) : null);
  fill(app, head(t('settings')), h('div', { class: 'grid2 set' }, h('div', { class: 'panel fields' }, h('h2', { class: 'h3' }, t('placeH')), inp('venue', 'text', v => v.trim().slice(0, 40), { maxlength: 40 }), h('div', { class: 'fields two' }, inp('hangers', 'number', int(1, 99999)), inp('price', 'decimal', v => (+v >= 0 && +v < 1e4 ? Math.round(+v * 100) / 100 : null), { money: true, min: 0, max: 9999.99 }), h('label', { class: 'f' }, t('currency'), h('select', { onchange: e => set('currency', e.target.value) }, ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'CHF'].map(c => h('option', { selected: S.currency === c }, c)))), inp('country', 'text', v => (/^\d{1,3}$/.test(v.replace(/\D/g, '')) ? v.replace(/\D/g, '') : null), { inputmode: 'numeric' })), inp('skip', 'text', v => { const l = gaps(v); if (l == null) toast(t('skipBad'), 6000); return l; }, { value: S.skip || '', autocomplete: 'off', maxlength: 200, placeholder: '17, 40-45' }), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: S.cards, onchange: e => set('cards', e.target.checked) }), t('cards')), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: S.slip, onchange: e => set('slip', e.target.checked) }), t('slipAuto')), h('p', { class: 'small muted' }, t('slipAutoS')), h('div', { class: 'fields two' }, inp('until', 'time', hour)), h('p', { class: 'small muted' }, t('untilS')), inp('pickup', 'text', v => v.trim().slice(0, 30), { maxlength: 30 }), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: S.keepPhones, onchange: e => set('keepPhones', e.target.checked) }), t('keepPhones'))),
    h('div', { class: 'panel stack' }, priceList({ state: () => st, t, btn, cross: () => icon(ICON.close), set: l => set('kinds', l) })),
    !practice && h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('pairH')), h('p', { class: 'muted' }, t('pairS')), st.pair && h('p', {}, light(), ' ', t(link?.up ? 'pairOn' : 'pairOff')), h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#pair' }, t('pairB')))),
    practice ? h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('backup')), h('p', { class: 'muted' }, t('pBackup'))) : h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('backup')), h('p', { class: 'muted' }, t('where')), 'standalone' in navigator && !navigator.standalone && h('p', { class: 'note' }, t('whereIos')), h('div', { class: 'row' }, btn(t('export'), () => download(`getmycoat-backup-${nightOf(Date.now())}.json`, JSON.stringify(st), 'application/json'))), h('label', { class: 'f' }, t('import'), h('input', { type: 'file', accept: '.json,application/json', onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let s; try { s = C.readBackup(await f.text()); } catch { return toast(t('badBackup')); } const go = async () => { part(); delete s.pair; const have = new Set(await Pix.kept.ids().catch(() => [])); s.items = s.items.map(i => (i.shot && !have.has(i.id) ? { ...i, shot: false } : i)); if (commit({ ok: true, state: s })) { toast(t('imported')); draw(); } }; st.items.length || st.past.length ? ask(t('replaceQ'), t('replace'), go) : go(); } })), btn(t('wipe'), () => ask(t('wipeQ'), t('wipe'), () => { part(); draft = {}; hold(); if (commit({ ok: true, state: C.fresh() })) draw(); }, true), 'danger'))));
}

// ---------- practice night ----------
const seen = { scan: '', find: false }; let says = null, steps = false, carried = null;
function did(task) { if (!practice || st.practice?.done.includes(task)) return; commit({ ok: true, state: tick(st, task) }); if (task !== 'fetch') says = null; banner(); if (!nextStep(st)) toast(t('pAll'), 6000); }
/** Starts a night with made-up guests, or goes on with the one that the front page has shown. */
function startPractice() { const from = carried; carried = null; if (!practice) part(); if (!practice || from) { practice = true; draft = {}; says = null; commit({ ok: true, state: from || sampleNight(Date.now(), lang) }); } if (location.hash === '#desk') { view = 'desk'; draw(); jumpTo(0); } else location.replace('#desk'); }
/** Throws the practice night away and goes back to the coats of the venue. */
function endPractice() { practice = false; draft = {}; says = null; seen.scan = ''; seen.find = false; try { sessionStorage.removeItem(PRACTICE); } catch { /* it was never kept */ } st = load(); banner(); }
function walkUp(kind) {
  const speak = (at, text) => { says = { at, text }; draft = {}; seen.find = false; seen.scan = ''; view = 'desk'; if (location.hash !== '#desk') history.replaceState(null, '', '#desk'); draw(); };
  if (kind === 'rush') { const ids = rush(st); if (!ids.length) return toast(t('pNobody')); const who = [...new Set(st.items.filter(i => ids.includes(i.id)).map(C.partyOf))]; let next = C.shown(st, ids).state || st; for (const [k, one] of who.entries()) next = C.want(next, next.items.filter(i => ids.includes(i.id) && C.partyOf(i) === one).map(i => i.id), Date.now() - (who.length - k) * 45e3).state; commit({ ok: true, state: next }); speak('bring', t('pSayRush')); }
  else { const g = guest(st, kind, lang); if (!g) return toast(t('pNobody')); speak(kind === 'new' ? 'take' : 'give', kind === 'lost' ? put(g.note ? 'pSaySeen' : 'pSayLost', { n: g.digits, what: g.note, at: g.at && clock(g.at) }) : t(kind === 'new' ? 'pSayNew' : 'pSayBack')); if (kind === 'new') desk.scanned({ kind: 'request', phone: g.phone, name: g.name }); else if (kind === 'back') desk.scanned({ kind: 'ticket', id: g.id }); }
  const s = $('.says'); if (s) { s.scrollIntoView({ block: 'start' }); s.tabIndex = -1; s.focus({ preventScroll: true }); }
}
/** Brings what a step needs: the right guest, or the page where it is done. */
function show(k) { if (GUIDE[k][0] !== '#') return walkUp(GUIDE[k]); says = { at: k === 'close' ? 'close' : 'left', text: t(k === 'close' ? 'pSayClose' : 'pSayRemind'), v: GUIDE[k].slice(1) }; if (location.hash === GUIDE[k]) route(); else location.hash = GUIDE[k]; }
/** One step at a time. The others, and every guest, are behind "All steps". */
function banner() {
  const box = $('#practice'); box.hidden = !practice; if (!practice) return fill(box); const done = st.practice?.done || [], now = nextStep(st), open = btn(t('pAllS'), () => { steps = !steps; banner(); $('#practice [aria-expanded]').focus(); }, 'plain', { 'aria-expanded': steps });
  fill(box, h('div', { class: 'practice' }, h('p', {}, h('span', { class: 'small' }, h('b', {}, t('pT')), now && `, ${put('pStep', { n: done.length + 1, m: TASKS.length })}`), h('strong', {}, now ? t('pTask')[now] : t('pAll'))), now && btn(t('pGo')[now], () => show(now), 'go'), open, btn(t('pEnd'), () => { endPractice(); const to = st.items.length || st.settings.venue ? '#desk' : '#home'; if (location.hash === to) route(); else location.hash = to; }, 'plain'),
    steps && h('div', { class: 'p-all' }, h('ol', { class: 'p-tasks' }, TASKS.map(k => h('li', { class: done.includes(k) ? 'done' : '' }, icon(done.includes(k) ? ICON.check : ICON.todo), t('pTask')[k], done.includes(k) && h('span', { class: 'sr' }, ` (${t('done').toLowerCase()})`)))),
      h('div', { class: 'row' }, h('span', { class: 'small' }, t('pWho')), ['new', 'back', 'lost', 'rush'].map(k => btn(t('pGuest')[k], () => walkUp(k), 'sm'))), h('p', { class: 'small' }, t('pS')))));
}

// ---------- a second device ----------
const light = () => h('span', { class: `light${link?.up ? ' on' : ''}`, 'aria-hidden': 'true' }), INVITING = 'getmycoat:inviting';
/** Ends the connection from this side. The coats stay. */
function part() { const l = link; link = null; if (l) l.close(); awake(false); }
const awake = D.lamp();
document.addEventListener('visibilitychange', () => { if (link?.up) awake(true); });
// Safari grants this only in a tap, and the connection opens without one. So the next tap asks again.
addEventListener('click', () => { if (link?.up) awake(true); }, true);
/** Shows a change that came from the other device without taking the page away from the person who uses it. */
let waitingFor = 0;
function arrived() { if (practice) return; const n = C.wanted(st).length; if (n > waitingFor) navigator.vibrate?.([80, 60, 80]); waitingFor = n; moved = performance.now(); if (view === 'fetch') rail.fresh(); else if (view === 'last') last.fresh(); else if (view === 'desk' && $('#hanger')) steady(); else if (view === 'items' && items.fresh) items.fresh(); else if (view === 'rack' && rack.fresh) rack.fresh(); else if (view === 'night') { if (app.contains(document.activeElement) && document.activeElement.matches('input')) night.till?.fresh(); else draw(); } }
/** `me` is 0 on the device that shows the first code and 1 on the one that joins. */
function connect(me, onLost) {
  const l = new D.Link({
    open() { link = l; pending = null; try { localStorage.removeItem(INVITING); } catch { /* it was never kept */ } l.send(D.hello(st, l.id)); awake(true); navigator.vibrate?.(60); toast(t('pairUp'), 4000); if (location.hash === '#desk') { view = 'desk'; draw(); } else location.replace('#desk'); },
    message(x) {
      if (x.t === 'hello') { const r = D.greet(st, x, l.id, me); if (keep(r.state)) { if (r.late) l.send(r.late); if (r.reply) l.send(r.reply === 'hello' ? D.hello(st, l.id) : D.coats(st)); if (r.reply === 'items' && x.met) toast(t('farClosed'), 5000); arrived(); } return; }
      if (x.t === 'find' && typeof x.q === 'string') return l.send({ t: 'found', n: x.n, ids: C.search(st, x.q.slice(0, 80)).slice(0, 8).map(i => i.id) });
      if (x.t === 'found') { if (x.n === asked && Array.isArray(x.ids)) { theirs = new Set(x.ids); arrived(); } return; }
      if (x.t === 'photo?' && typeof x.id === 'string') { photos().get(x.id).then(async b => l.send({ t: 'photo', id: x.id, data: b && !practice ? await Pix.writePhoto(b) : null })).catch(() => l.send({ t: 'photo', id: x.id, data: null })); return; }
      if (x.t === 'photo') return waiting.get(x.id)?.(Pix.readPhoto(x.data));
      const next = D.hear(st, x); if (next !== st && keep(next)) { if (x.t === 'close') toast(t('farClosed'), 5000); arrived(); }
    },
    lost(was) { if (link === l) link = null; awake(false); if (l.quiet) return; if (was) { toast(t('pairLost'), 7000); arrived(); } else onLost(); },
  }); pending = l; return l;
}
function pair(note) {
  if (practice) endPractice(); const box = h('div', { class: 'panel pairing' }), cam = h('div', { class: 'cam' }), msg = h('div', { 'aria-live': 'polite' }), say = (k, cls = 'bad') => fill(msg, h('div', { class: 'note ' + cls }, t(k)));
  fill(app, head(t('pairH')), h('div', { class: 'stack' }, box, h('p', { class: 'muted small' }, t('pairPriv')), h('p', { class: 'muted small' }, t('pairOdd'))));
  if (!globalThis.RTCPeerConnection) return fill(box, h('p', {}, t('pairNo')));
  if (link?.up) return fill(box, h('p', { class: 'big-line' }, light(), ' ', t('pairOn')), h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#desk' }, t('desk')), btn(t('pairEnd'), () => ask(t('pairEndQ'), t('pairEnd'), () => { part(); const { pair: _, ...rest } = st; if (keep(rest)) draw(); }, true), 'danger')));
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
  frame('customer'); document.title = 'GetMyCoat'; if (practice) endPractice(); const mine = (() => { try { const [id, at] = (localStorage.getItem(INVITING) || '').split(' '); return id === x.id && Date.now() - at < 6e5; } catch { return false; } })(), box = h('div', { class: 'panel pairing' }), n = C.active(st).length; fill(app, box);
  if (mine) return fill(box, h('h1', {}, t('joinT')), h('p', {}, t('pairSame'))); if (!globalThis.RTCPeerConnection) return fill(box, h('p', {}, t('pairNo')));
  let tries = 0; const go = async () => { part(); fill(box, h('h1', {}, t('joinT')), h('p', { class: 'muted' }, t('pairWait'))); const l = connect(1, () => { if (box.isConnected && ++tries < 8) go(); else fill(box, h('h1', {}, t('joinT')), h('div', { class: 'note bad' }, t('pairFail')), btn(t('joinB'), () => { tries = 0; go(); }, 'primary')); });
    try { const url = await l.join(BASE, x); if (box.isConnected && !l.up) fill(box, h('h1', {}, x.venue || t('joinT')), qr(url, 'L'), h('p', { class: 'big-line' }, t('joinShow')), btn(t('copy'), () => copy(url), 'sm')); } catch { l.close(); fill(box, h('div', { class: 'note bad' }, t('pairFail'))); } };
  fill(box, x.venue && h('p', { class: 'venue' }, x.venue), h('h1', {}, t('joinT')), h('p', {}, t('joinS')), n > 0 && st.pair?.id !== x.id && h('div', { class: 'note warn' }, t('joinHave').replace('{n}', n)), h('p', { class: 'muted small' }, t('pairPriv')), btn(t('joinB'), go, 'primary lg'));
}

// ---------- the page a venue sees first ----------
const home = () => { document.title = t('docT'); front({ st, own: practice ? own() : st, practice, t, lang, app, base: BASE, qr, paper, coat, btn, icon, carry: s => { carried = s; }, leave: () => { if (practice) endPractice(); }, open: s => { if (practice) endPractice(); if (commit({ ok: true, state: { ...st, settings: { ...st.settings, ...s } } })) location.hash = 'desk'; } }); };

// ---------- frame ----------
const VIEWS = { __proto__: null, desk, items, night, poster, settings }, EXTRA = { __proto__: null, pair, nights, plan, numbers, rack, ticket, lost, last, fetch: rail }, NAMES = { night: 'navN', poster: 'navPr' }, UNDER = { ticket: 'desk', lost: 'desk', fetch: 'desk', rack: 'items', nights: 'night', last: 'night', plan: 'night', numbers: 'poster', pair: 'settings' };
const ICON = { desk: 'M12 8V7a2 2 0 1 1 2-2M12 8 4 14.5A1.4 1.4 0 0 0 5 17h14a1.4 1.4 0 0 0 1-2.5Z', items: 'M4 6h16M4 12h16M4 18h16', night: 'M5 20V11M12 20V4M19 20v-6', poster: 'M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7Z', settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10', camera: 'M4 8h3l2-3h6l2 3h3v11H4ZM12 9.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z', dots: 'M5 12h.01M12 12h.01M19 12h.01', close: 'M6 6l12 12M18 6 6 18', less: 'M6 12h12', more: 'M12 6v12M6 12h12', check: 'M5 12.5 9.5 17 19 7.5', todo: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z', moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4' };
P.setup({ t: k => t(k), btn, qr, app, copy, state: () => st, save: print => commit({ ok: true, state: { ...st, settings: { ...st.settings, print } } }), tab: () => prints(), head: x => head(x) });
/** What two parts of the first page were called in their address up to 3.151.0. */
const WAS = { __proto__: null, features: 'how', pricing: 'cost' };
const jumpTo = top => scrollTo({ top, behavior: 'instant' }), stamp = () => `${date(Date.now())}, ${clock(Date.now())}`;
const head = (title, place) => { document.title = `${title} · GetMyCoat`; return h('div', { class: 'dash noprint' }, h('h1', {}, title), h('p', {}, place && h('span', { class: 'place' }, place), st.pair && !practice && h('a', { class: 'far', href: '#pair', title: t(link?.up ? 'pairOn' : 'pairOff') }, light(), ' ', link?.up ? '2' : t('pairOff'), h('span', { class: 'sr' }, link?.up ? ` ${t('pairOn')}` : '')), h('span', { class: 'now' }, stamp()))); };
/** Each of the two buttons at the end of the bar shows what a press brings. */
function ends() { const dark = document.documentElement.dataset.theme === 'dark', a = $('#lang'), b = $('#theme'), [short, code, name] = lang === 'el' ? ['EN', 'en', 'English'] : ['ΕΛ', 'el', 'Ελληνικά']; a.textContent = short; a.lang = code; a.setAttribute('aria-label', name); fill(b, icon(dark ? ICON.sun : ICON.moon)); b.setAttribute('aria-label', t(dark ? 'themeL' : 'theme')); }
/** Header, footer and labels. The front page and a guest's ticket have no desk menu. */
function frame(kind) {
  halt(); if (pending) { const l = pending; pending = null; l.close(); } const guests = kind === 'guest'; if (kind === 'app') banner(); else $('#practice').hidden = true; document.documentElement.lang = lang; app.className = 'wrap'; app.removeAttribute('dir'); $('#glang').hidden = !guests; $('#up').hidden = $('#lang').hidden = $('#theme').hidden = guests; document.body.toggleAttribute('data-app', kind === 'app'); document.body.toggleAttribute('data-guest', guests); for (const k of ['title', 'aria-label']) $('#up').setAttribute(k, t('projects')); $('#nav').setAttribute('aria-label', t('menu')); ends();
  const jump = (id, k) => h('a', { href: '#home', onclick: e => { e.preventDefault(); const to = $('#' + id), x = $('h2', to); to.scrollIntoView(); x.tabIndex = -1; x.focus({ preventScroll: true }); } }, t(k));
  fill($('#nav'), kind === 'app' ? Object.keys(VIEWS).map(v => h('a', { href: '#' + v, 'aria-current': (UNDER[view] || view) === v ? 'page' : null, onclick: e => { if (location.hash === '#' + v) { e.preventDefault(); view = v; draw(); land(); } } }, icon(ICON[v]), t(NAMES[v] || v))) : kind === 'home' ? [jump('how', 'navH'), jump('cost', 'navP'), jump('asked', 'navQ')] : null);
  fill($('#foot'), guests ? h('div', {}, h('span', {}, 'GetMyCoat')) : h('div', {}, h('span', {}, `GetMyCoat. ${t('install')}`), h('nav', { 'aria-label': 'GetMyCoat' }, h('a', { href: '#home' }, t('home')), h('a', { href: '../#getmycoat' }, t('about')), h('a', { href: '../' }, t('projects')))));
}
function draw() { if (view === 'home') { frame('home'); return home(); } frame('app'); (VIEWS[view] || EXTRA[view] || desk)(); }
function route() {
  for (const d of document.querySelectorAll('dialog')) d.close();   // a question goes with its page
  const p = D.readPair(location.hash); if (p?.kind === 'invite') return join(p); if (p) { frame('customer'); return fill(app, h('div', { class: 'panel pairing' }, h('p', {}, t('pairWrong')))); }
  const x = openLink(location.hash);
  if (x) { const ours = st.items.length || st.settings.venue; if (x.kind === 'request' || (x.kind === 'hanger' && ours) || (x.kind === 'ticket' && st.items.find(i => i.id === x.id))) { history.replaceState(null, '', '#desk'); view = 'desk'; draw(); return desk.scanned(x); } if (x.kind === 'hanger') { view = 'home'; return draw(); } frame('guest'); return guestPage(x); }
  let v = location.hash.slice(1); if (v === 'practice') return startPractice(); if (/^(coat|lost)=/.test(v)) { v = called() ? (v.startsWith('coat') ? 'ticket' : 'lost') : 'desk'; if (v === 'desk') history.replaceState(null, '', '#desk'); } if (says && v !== (says.v || 'desk')) says = null; view = VIEWS[v] || EXTRA[v] ? v : v !== 'home' && (st.items.length || st.settings.venue) ? 'desk' : 'home'; draw(); jumpTo(0); if (WAS[v]) $('#' + WAS[v])?.scrollIntoView(); $($('.listed') && Object.values(draft).some(Boolean) ? '.take' : '.made')?.scrollIntoView({ block: 'start' }); if (says) $('.says')?.scrollIntoView({ block: 'center' }); if (route.ran) land(); route.ran = true;
}
$('#lang').onclick = () => { lang = lang === 'el' ? 'en' : 'el'; try { localStorage.setItem(LANG, lang); } catch { /* only this visit */ } const y = scrollY; route(); jumpTo(y); };
$('#theme').onclick = () => { const dark = document.documentElement.dataset.theme !== 'dark'; if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme; $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); try { localStorage.setItem(THEME, dark ? 'dark' : 'light'); } catch { /* only this visit */ } ends(); };
addEventListener('hashchange', route); route();
/** Safari brings a page back as it was left: without the coats that were taken since, which the next one would write over, and with empty fields. So everything is read again. */
addEventListener('pageshow', e => { if (!e.persisted) return; practice = practising(); st = load(); draft = typed(); const y = scrollY; route(); jumpTo(y); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
