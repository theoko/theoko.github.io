// The page a venue sees first. Its ticket is a real one, from a practice night that stays in memory until somebody goes on with it.
import { decimal, h, fill } from '../assets/lib/dom.js';
import * as C from './store.js';
import { G, LANGS } from './guest.js';
import { sampleNight, turn } from './practice.js';

/** What somebody has typed into the form and not sent, because the page is drawn anew in another language. It goes once the settings under it, `over`, are saved anew. */
let wrote = {}, over;
const GAP = 30, path = (d, cls) => h('path', { d, class: cls });
/** The rail behind the ticket: one shape for each hanger of the night, in the shades of the page "Rail". A free hanger is bare wire. */
function closet(st) {
  const all = C.slots(st, 1, Math.min(120, st.settings.hangers)); return h('svg', { class: 'closet', viewBox: `0 0 ${all.length * GAP} 240`, preserveAspectRatio: 'xMinYMin slice', 'aria-hidden': 'true' }, all.map(({ n, age, coats: [i] }) => {
    const x = (n - 0.5) * GAP; if (!i) return path(`M${x} 0V13L${x - 9} 26H${x + 9}L${x} 13`, 'wire'); const k = [...i.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7), w = 17 + k % 6, l = 126 + (k >>> 4) % 84;
    return [path(`M${x} 0V14`, 'wire'), path(`M${x} 12C${x + 5} 12 ${x + w - 2} 21 ${x + w} 42L${x + w + 2} ${l}Q${x} ${l + 7} ${x - w - 2} ${l}L${x - w} 42C${x - w + 2} 21 ${x - 5} 12 ${x} 12Z`, `a${age}`), h('rect', { x: x - 4, y: 17, width: 8, height: 12, rx: 1.5, class: 'tab' })];
  }));
}
/** The coat that arrives when the ticket is torn. */
const coatDrawn = () => h('svg', { class: 'wear', viewBox: '0 0 400 480', 'aria-hidden': 'true' }, path('M168 20C150 34 98 48 76 68 54 88 44 150 34 236L20 370C19 379 24 384 32 385L64 388C72 389 76 385 77 378L92 240 96 462C130 476 270 476 304 462L308 240 323 378C324 385 328 389 336 388L368 385C376 384 381 379 380 370L366 236C356 150 346 88 324 68 302 48 250 34 232 20 216 34 184 34 168 20Z', 'cloth'), path('M168 20 150 78 200 196 250 78 232 20M200 196V471M92 240 99 128M308 240 301 128M116 332 158 324M284 332 242 324', 'seam'), [224, 274, 324, 374].map(y => h('circle', { cx: 214, cy: y, r: 4.5, class: 'button' })));

export function front({ st, own, practice, t, lang, app, base, qr, paper, coat, btn, icon, open, carry, leave }) {
  const when = (ms, o) => new Date(ms).toLocaleString(lang === 'el' ? 'el-GR' : 'en-GB', { hourCycle: 'h23', ...o }), clock = ms => when(ms, { hour: '2-digit', minute: '2-digit' });
  let now = turn({ st: practice && C.nextHanger(st) ? st : sampleNight(Date.now(), lang) }); const first = now.item, link = C.ticketLink(base, first, now.hung), place = now.st.settings.venue;
  const rail = h('div', { class: 'rail' }), scene = h('div', { class: 'scene paper' }), tell = h('p', { role: 'status' }), quiet = h('a', { class: 'quiet', href: '#practice', onclick: () => carry(now.st) }, t(practice ? 'goOn' : 'pStart')), on = h('a', { class: 'btn', href: '#practice', hidden: true, onclick: () => carry(now.st) }, t('goOn'));
  const say = () => { fill(tell, t('say')[now.at].replace('{n}', now.item.hanger)); fill(rail, h('i'), closet(now.st)); };
  /** A new ticket on the hook. The button on its perforation always says what comes next. */
  function hang(again) {
    const { item, hung } = now, tear = btn(t('checkin'), () => { now = turn(now); if (now.at === 'ready') return hang(true); scene.dataset.at = now.at; tear.textContent = t(now.at === 'out' ? 'giveBack' : 'again'); stamp.textContent = `${t('given')} ${clock(Date.now())}`; on.hidden = false; quiet.textContent = t('goOn'); say(); }, 'tear'), stamp = h('span', { class: 'stamp', 'aria-hidden': 'true' });
    scene.dataset.at = 'ready'; fill(scene, coatDrawn(), h('div', { class: 'hand', 'aria-hidden': 'true' }, h('span', {}, clock(item.in)), h('b', {}, G[lang].ticket), h('p', {}, t('show'))),
      h('div', { class: 'hung' }, h('div', { class: 'leaf' }, h('div', { class: 'half stub' }, h('p', { class: 'row between' }, h('span', { class: 'venue' }, place), h('span', {}, clock(item.in))), h('div', { class: 'big' }, item.hanger), h('p', { class: 'row between' }, h('span', {}, t('hangerNo')), h('span', {}, when(item.in, { weekday: 'short', day: 'numeric', month: 'short' }))))),
        h('div', { class: 'leaf torn' }, h('div', { class: 'half' }, qr(C.ticketLink(base, item, hung)), h('p', {}, t('hangerNo'), h('b', {}, item.hanger)))), stamp), h('svg', { class: 'hook', viewBox: '0 0 24 28', 'aria-hidden': 'true' }, path('M6.6 8.2A5.5 5.5 0 1 1 13.8 12.2C12.4 12.9 12 13.8 12 15.4V27')), tear);
    say(); if (again) tear.focus({ preventScroll: true });
  }
  hang();
  const guestSees = h('div', { class: 'piece' }), langs = h('div', { class: 'picks', role: 'group', 'aria-label': t('s2l') }), speak = l => { const g = G[l]; fill(guestSees, h('div', { lang: l, dir: g.rtl ? 'rtl' : 'ltr' }, paper([h('p', { class: 'venue' }, place), h('b', {}, g.ticket), h('div', { class: 'big' }, first.hanger)], [qr(link), h('p', {}, g.show)], 'mini'))); fill(langs, LANGS.map(x => h('button', { type: 'button', class: 'pick', lang: x, 'aria-pressed': x === l, onclick: () => { speak(x); langs.querySelector(`[lang=${x}]`).focus(); } }, G[x].name))); };
  speak(lang === 'el' ? 'en' : 'el');
  const still = (...kids) => h('div', { class: 'piece', inert: true, 'aria-hidden': 'true' }, kids), pieces = [still(h('div', { class: 'ticket blank' }, h('div', { class: 'half stub' }, h('span', {}, t('hanger')), h('div', { class: 'step' }, h('span', { class: 'btn' }, icon('M6 12h12')), h('span', { class: 'big' }, first.hanger), h('span', { class: 'btn' }, icon('M12 6v12M6 12h12')))), h('div', { class: 'half' }, h('span', { class: 'btn primary lg' }, t('save'))))), guestSees, still(h('div', { class: 'coats hits one' }, coat({ ...first, note: t('notePh') })))];
  const part = (id, title, ...kids) => h('section', { class: `part ${id}`, id }, h('div', {}, h('h2', {}, title), kids)), list = (title, l, d, cls) => h('div', {}, h('h3', {}, title), h('ul', { class: cls }, l.map(x => h('li', {}, icon(d), x))));
  const saved = JSON.stringify(['venue', 'hangers', 'price'].map(k => own.settings[k])); if (saved !== over) { wrote = {}; over = saved; }
  // A number stands in the field already. With 2,50 typed in front of a 3 it says 2,503, and that is no price for a coat.
  const S = { ...own.settings, ...wrote }, says = k => ({ value: S[k], oninput: e => { wrote[k] = e.target.validity.badInput ? own.settings[k] : e.target.value; } }), most = Math.max(999.99, own.settings.price);
  const venue = h('input', { ...says('venue'), maxlength: 40, autocomplete: 'organization' }), hangers = h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 99999, ...says('hangers') }), price = decimal({ money: true, min: 0, max: most, value: S.price, text: wrote.text, oninput: e => { wrote.price = e.target.value; wrote.text = e.target.unread; } }), field = (k, el) => h('label', { class: 'f' }, t(k), el);
  const start = h('form', { onsubmit: e => { e.preventDefault(); wrote = {}; const n = Math.round(+hangers.value), p = +price.value; open({ venue: venue.value.trim().slice(0, 40), ...(n >= 1 && n <= 99999 && { hangers: n }), ...(price.value !== '' && p >= 0 && p < 1e4 && { price: Math.round(p * 100) / 100 }) }); } }, paper([field('venue', venue), h('div', { class: 'fields two' }, field('hangers', hangers), field('price', price))], [h('button', { class: 'btn primary lg' }, t('goB'))], 'form'));
  app.className = 'wide'; fill(app,
    h('section', { class: 'hello front' }, h('div', { class: 'copy' }, h('h1', { class: 'rise' }, t('heroT')[0], h('br'), h('i', {}, t('heroT')[1])), h('p', { class: 'sub rise', style: '--i:1' }, t('heroS')), h('div', { class: 'row rise', style: '--i:2' }, h('a', { class: 'btn primary', href: '#desk', onclick: leave }, t('heroA')), quiet)), h('div', { class: 'stage' }, rail, scene, h('div', { class: 'tell' }, tell, on))),
    part('how', t('navH'), h('ol', { class: 'steps' }, ['s1', 's2', 's3'].map((k, i) => h('li', {}, pieces[i], h('h3', {}, h('b', {}, i + 1), t(k)[0]), h('p', {}, t(k)[1]), i === 1 && langs)))),
    part('cost', t('navP'), h('div', { class: 'free' }, h('div', {}, h('p', { class: 'big' }, t('free')), h('p', {}, t('p1a')), h('p', { class: 'muted' }, t('p1b'))), list(t('p1'), t('p1l'), 'M5 12.5 9.5 17 19 7.5'), h('div', {}, list(t('p2'), t('p2l'), 'M6 12h12', 'muted'), h('p', { class: 'muted small' }, t('p2a'))))),
    part('asked', t('navQ'), h('div', { class: 'qs' }, t('qs').map(([q, a]) => h('details', {}, h('summary', {}, q), h('p', {}, a))))),
    part('start', t('goT'), h('p', { class: 'sub' }, t('goS')), start));
}
