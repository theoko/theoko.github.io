// What a venue prints: the poster, four cards for tables, and the numbers for the hangers. Every page is an A4 sheet drawn to scale on the screen.
import { h, fill, again } from '../assets/lib/dom.js';
import { G, LANGS } from './guest.js';
import { dropLink, hangerLink } from './store.js'; import { shelves } from './shelves.js';

export const MOST = 600, SIZES = { s: { across: 5, down: 13 }, m: { across: 3, down: 7 }, l: { across: 2, down: 4 } };
/** The numbers of each sheet, in reading order. */
export function sheets(from, to, size) { const { across, down } = SIZES[size], per = across * down, out = []; for (let a = from; a <= to; a += per) out.push(Array.from({ length: Math.min(per, to - a + 1) }, (_, i) => a + i)); return out; }
/** What the form holds, made safe: whole numbers from 1 to 99999, the right way round and not more than fit in one go. */
export function range(from, to) { const a = Math.round(+from), b = Math.round(+to); return a >= 1 && b >= a && b <= 99999 && b - a < MOST ? [a, b] : null; }
export const DEFAULTS = lang => ({ langs: lang === 'en' ? ['en'] : [lang, 'en'], form: 'a4', price: false, until: true });
/** The saved choice, without anything this version does not know. */
export function choice(saved, lang) { const d = DEFAULTS(lang), l = Array.isArray(saved?.langs) ? [...new Set(saved.langs)].filter(x => LANGS.includes(x)).slice(0, 6) : []; return { langs: l.length ? l : d.langs, form: saved?.form === 'cards' ? 'cards' : 'a4', price: !!saved?.price, until: saved?.until !== false }; }

let t, btn, qr, state, save, tab, app, head, copy, tags = null;
export function setup(tools) { ({ t, btn, qr, state, save, tab, app, head, copy } = tools); }
const paper = () => h('style', {}, '@page{size:A4;margin:0}'), dir = l => (G[l].rtl ? 'rtl' : 'ltr');
const money = (n, currency, l) => { try { return new Intl.NumberFormat(G[l].locale, { style: 'currency', currency, numberingSystem: 'latn' }).format(n); } catch { return n.toFixed(2); } };

/** What guests pay, with the things that cost something else in the words of the venue. What is free is for the staff to know. */
const cost = (g, S, l) => h('p', { class: 'cost' }, `${g.each}: `, h('b', {}, money(S.price, S.currency, l)), (S.kinds || []).filter(k => k.p > 0).map(k => [' · ', h('span', { dir: 'auto' }, k.n), ' ', h('b', {}, money(k.p, S.currency, l))]));
/** Until when things can be picked up, if the settings say it. */
const by = (S, l) => S.until && h('p', { class: 'cost' }, G[l].by.replace('{h}', S.until));
function sheet({ langs, price, until }, S, link) {
  const [a, ...rest] = langs, g = G[a]; return h('section', { class: `a4 post${rest.length > 2 ? ' many' : rest.length ? '' : ' solo'}`, lang: a, dir: dir(a) }, S.venue && h('p', { class: 'venue', dir: 'auto' }, S.venue), h('h2', {}, g.h), qr(link), h('ol', {}, g.steps.map(s => h('li', {}, h('span', {}, s)))), price && cost(g, S, a), until && by(S, a),
    rest.length > 0 && h('div', { class: 'also' }, rest.map(l => h('div', { lang: l, dir: dir(l) }, h('b', {}, G[l].h), rest.length < 3 && h('span', {}, G[l].dropS)))));
}
const card = ({ langs, price, until }, S, link) => h('div', { class: `a6${langs.length > 3 ? ' many' : ''}` }, S.venue && h('p', { class: 'venue', dir: 'auto' }, S.venue), h('h2', { lang: langs[0], dir: dir(langs[0]) }, G[langs[0]].h), qr(link), h('p', { lang: langs[0], dir: dir(langs[0]) }, G[langs[0]].dropS), price && cost(G[langs[0]], S, langs[0]), until && by(S, langs[0]), langs.length > 1 && h('div', { class: 'also' }, langs.slice(1).map(l => h('b', { lang: l, dir: dir(l) }, G[l].h))));

export function poster(lang, base) {
  const S = state().settings, c = choice(S.print, lang), link = dropLink(base, state()), show = h('div', { class: 'sheets' }), set = patch => { Object.assign(c, patch); save({ ...c }); paint(); };
  const paint = () => fill(show, c.form === 'cards' ? h('section', { class: 'a4 cards4' }, [0, 1, 2, 3].map(() => card(c, state().settings, link))) : sheet(c, state().settings, link));
  const picks = h('div', { class: 'picks', role: 'group', 'aria-label': t('pLangs') }), order = () => fill(picks, LANGS.map(l => { const at = c.langs.indexOf(l); return h('button', { type: 'button', class: 'pick', lang: l, 'aria-pressed': at >= 0, disabled: (at < 0 && c.langs.length >= 6) || (at >= 0 && c.langs.length === 1), onclick: () => { set({ langs: at >= 0 ? c.langs.filter(x => x !== l) : [...c.langs, l] }); order(); picks.querySelector(`[lang=${l}]`)?.focus(); } }, at >= 0 && c.langs.length > 1 && h('small', {}, at + 1), G[l].name); }));
  order(); paint(); const radio = (v, k) => h('label', { class: 'check' }, h('input', { type: 'radio', name: 'form', checked: c.form === v, onchange: () => set({ form: v }) }), t(k));
  fill(app, paper(), head(t('poster')), tab(), h('div', { class: 'printing' }, h('div', { class: 'panel stack noprint' }, h('p', { class: 'muted' }, t('posterNote')), h('div', { class: 'f' }, h('span', {}, t('pLangs')), picks, h('p', { class: 'small muted' }, t('pLangsS'))), h('div', { class: 'row' }, radio('a4', 'pOne'), radio('cards', 'pFour')), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: c.price, onchange: e => set({ price: e.target.checked }) }), t('pPrice')), S.until && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: c.until, onchange: e => set({ until: e.target.checked }) }), t('pUntil')), !S.venue && h('p', { class: 'note' }, t('pVenue'), ' ', h('a', { href: '#settings' }, t('settings'))), h('div', { class: 'row' }, btn(t('print'), () => print(), 'primary'), btn(t('copy'), () => copy(link)))), show));
}

export function numbers(lang, base) {
  const S = state().settings; tags ||= { from: 1, to: Math.min(S.hangers, MOST), size: 'm', half: false }; const show = h('div', { class: 'sheets' }), say = h('p', { class: 'small muted', 'aria-live': 'polite' }), go = btn(t('print'), () => print(), 'primary'), en = lang === 'en' ? null : 'en';
  const one = n => { const own = h('div', { class: 'own' }, tags.size !== 's' && h('i', { class: 'hole', 'aria-hidden': 'true' }), h('b', {}, n), qr(hangerLink(base, n))); return tags.half && tags.size !== 's' ? h('div', { class: 'peg two' }, own, h('div', { class: 'gone' }, S.venue && h('small', { dir: 'auto' }, S.venue), h('b', {}, n), h('small', {}, G[lang].keep), en && h('small', {}, G.en.keep))) : h('div', { class: 'peg' }, own); };
  const paint = () => {
    const r = range(tags.from, tags.to); go.disabled = !r; if (!r) { fill(show); fill(say, h('span', { class: 'note bad' }, t('tBad').replace('{n}', MOST))); return; }
    const l = sheets(...r, tags.size); fill(say, t('tSheets').replace('{n}', r[1] - r[0] + 1).replace('{p}', l.length), l.length > 1 ? ' ' + t('tFirst') : '');
    fill(show, l.map((ns, i) => h('section', { class: `a4 tags ${tags.size}${i ? ' later' : ''}` }, ns.map(one))));
  };
  const num = (k, label) => h('label', { class: 'f' }, t(label), h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 99999, value: tags[k], oninput: e => { tags[k] = e.target.value; clearTimeout(numbers.wait); numbers.wait = setTimeout(paint, 250); } })), parts = shelves(S).length > 0 && h('div', { class: 'picks', role: 'group', 'aria-label': t('tagsH') }, [{ n: t('coatK'), from: 1, to: S.hangers }, ...shelves(S)].map(k => h('button', { type: 'button', class: 'pick', onclick: () => { Object.assign(tags, { from: k.from, to: Math.min(k.to, k.from + MOST - 1) }); again(app, () => numbers(lang, base)); } }, `${k.n} ${k.from}–${k.to}`))), half = h('input', { type: 'checkbox', checked: tags.half, disabled: tags.size === 's', onchange: e => { tags.half = e.target.checked; paint(); } });
  fill(app, paper(), head(t('tagsH')), tab(), h('div', { class: 'printing' }, h('div', { class: 'panel stack noprint' }, h('p', { class: 'muted' }, t('tagsS')), parts, h('div', { class: 'fields two' }, num('from', 'tFrom'), num('to', 'tTo')), h('label', { class: 'f' }, t('tSize'), h('select', { onchange: e => { tags.size = e.target.value; half.disabled = tags.size === 's'; paint(); } }, Object.entries(SIZES).map(([k, v]) => h('option', { value: k, selected: tags.size === k }, t('tSizes')[k].replace('{n}', v.across * v.down))))), h('label', { class: 'check' }, half, t('tHalf')), say, h('div', { class: 'row' }, go)), show)); paint();
}
