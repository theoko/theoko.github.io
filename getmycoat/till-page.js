// The till on the page of the night, the choice of thing and payment at the desk, and the price list in the settings. The rules are in drawer.js.
import { decimal, h, fill, again } from '../assets/lib/dom.js';
import { CASH, MOST, byKind, charges, cents, entries, kinds, pile, priceOf, till } from './drawer.js';

const say = (t, k, o = {}) => Object.entries(o).reduce((s, [n, v]) => s.replace(`{${n}}`, v), t(k));
/** One of a few buttons, for a hand that has no time for a menu. The buttons stay where they are, so a quick second press on another one is not taken for a double tap. */
export function choose(label, options, on, use) { const box = h('div', { class: 'picks', role: 'group', 'aria-label': label }, options.map(([v, text]) => h('button', { type: 'button', class: 'pick', 'aria-pressed': v === on, onclick: e => { for (const b of box.children) b.setAttribute('aria-pressed', b === e.currentTarget); use(v); } }, text))); return box; }

/** What comes in and how it is paid. `draft` is the coat that somebody fills in. `picked` hears which thing it is, and `draw` of the box shows the draft again. */
export function intake({ st, t, cash, draft, picked = () => {} }) {
  const S = st.settings, pay = h('div'), box = h('div', { class: 'fields' });
  const drawPay = () => { const p = priceOf(S, draft.kind || ''); if (!p) return fill(pay, S.kinds.length > 0 && h('p', { class: 'small muted' }, t('noCharge')));
    fill(pay, S.cards ? h('div', { class: 'f' }, h('span', {}, cash(p)), choose(t('paid'), [['', t('unpaid')], ['cash', t('byCash')], ['card', t('byCard')]], draft.paid ? draft.how || 'cash' : '', v => { draft.paid = !!v; draft.how = v; })) : h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: draft.paid, onchange: e => { draft.paid = e.target.checked; } }), `${t('paid')} ${cash(p)}`)); };
  box.draw = () => { fill(box, S.kinds.length > 0 && h('div', { class: 'f' }, h('span', {}, t('kindQ')), choose(t('kindQ'), [['', t('coatK')], ...S.kinds.map(k => [k.n, k.n])], draft.kind || '', v => { draft.kind = v; drawPay(); picked(v); })), pay); drawPay(); }; box.draw(); return box;
}

const counts = { night: 0, how: {}, open: false };
/** What should be in the drawer and what is. `fresh` counts again without touching a field in which somebody types. */
export function tillBox({ state, paid, t, cash, commit, paired }) {
  if (!charges(state())) return null; const S = state().settings, box = h('div', { class: 'panel stack' }), out = h('div', { class: 'stack' }), list = CASH[S.currency] || CASH.EUR; if (counts.night !== state().night.started) Object.assign(counts, { night: state().night.started, how: {}, open: false });
  const keep = (k, v) => { const st = state(), next = entries({ ...st.night.till, [k]: v }); commit({ ok: true, state: { ...st, settings: k === 'start' ? { ...st.settings, float: next.start ?? 0 } : st.settings, night: { ...st.night, till: next } } }); fresh(); };
  const now = () => till(state().night, state().settings, paid()), field = (k, v) => decimal({ money: true, min: 0, max: 999999, value: v ?? '', onchange: e => { if (e.target.validity.valid) keep(k, e.target.value); e.target.value = entries(state().night.till)[k] ?? ''; } });
  const a = now(), count = field('count', a.count), start = field('start', a.start || ''), took = field('out', a.out || ''), pieces = h('div', { class: 'fields coins' }, list.map(v => h('label', { class: 'f' }, cash(v), h('input', { type: 'number', inputmode: 'numeric', step: 1, min: 0, value: counts.how[v] ?? '', oninput: e => { counts.how[v] = e.target.value; const some = Object.values(counts.how).some(x => x !== ''); count.value = some ? pile(counts.how) : ''; keep('count', count.value); } }))));
  /** What is too much may be tips. After the press the button is gone, so the field of the count takes the keyboard again. */
  const press = (text, v) => h('button', { type: 'button', class: 'btn sm', onclick: () => { keep('tips', v); if (document.activeElement === document.body) count.focus({ preventScroll: true }); } }, text);
  const fresh = () => {
    const x = now(), l = byKind(state());
    fill(out, h('p', {}, say(t, x.out ? 'tillDueOut' : 'tillDue', { d: cash(x.due), s: cash(x.start), c: cash(x.cash), o: cash(x.out) }), x.card > 0 && [' ', say(t, 'tillCard', { n: cash(x.card) })]), x.off != null && h('div', { class: `note${x.off < 0 ? ' bad' : x.off > 0 ? ' warn' : ''}`, role: 'status' }, verdict(t, cash, x.off)),
      (x.off > 0 || x.tips > 0) && h('div', { class: 'row' }, x.tips > 0 && h('span', {}, say(t, 'tillTips', { n: cash(x.tips) })), x.off > 0 && press(t(x.tips ? 'tipsMore' : 'tipsAre'), cents((x.tips || 0) + x.off)), x.tips > 0 && press(t('tipsNot'), '')),
      l.length > 1 && h('p', { class: 'muted small' }, l.map(k => `${k.n || t('coatK')} ${k.count}${k.paid ? `, ${cash(k.paid)}` : ''}`).join(' · ')));
  };
  fill(box, h('h2', { class: 'h3' }, t('tillH')), h('div', { class: 'fields two' }, h('label', { class: 'f' }, t('tillStart'), start), h('label', { class: 'f' }, t('tillOut'), took), h('label', { class: 'f whole' }, t('tillCount'), count)), out, h('details', { open: counts.open, ontoggle: e => { counts.open = e.target.open; } }, h('summary', {}, t('tillNotes')), h('p', { class: 'muted small' }, t('tillNotesS')), pieces), paired && h('p', { class: 'muted small' }, t('tillTwo')));
  fresh(); return { box, fresh };
}
export const verdict = (t, cash, off) => (off ? say(t, off < 0 ? 'tillShort' : 'tillOver', { n: cash(Math.abs(off)) }) : t('tillOk'));

/** The list of things with a price of their own. */
export function priceList({ state, t, btn, cross, set }) {
  const box = h('div', { class: 'stack' }), rows = state().settings.kinds.map(k => ({ ...k, own: !!k.from })); let bad = false, clash = '';
  const save = () => { const l = kinds(rows.map(r => ({ n: r.n, p: r.p === '' ? NaN : +r.p, ...(r.own && { from: r.from, to: r.to }) }))); bad = l.length < rows.filter(r => r.n.trim()).length; clash = rows.find(r => r.own && (r.from || r.to) && l.some(k => k.n === r.n.trim() && !k.from))?.n.trim() || ''; set(l); note(); }, hint = h('div', { 'aria-live': 'polite' }), note = () => fill(hint, (bad || clash) && h('p', { class: 'note warn' }, bad ? t('kindBad') : say(t, 'ownBad', { n: clash })));
  const edge = (r, k, label) => h('label', { class: 'f' }, t(label), h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 99999, value: r[k] ?? '', onchange: e => { r[k] = e.target.value === '' ? '' : +e.target.value; save(); } }));
  /** Starts a shelf after the hangers and after every other shelf, at the next round number. */
  const start = r => { const a = Math.ceil(Math.max(state().settings.hangers, ...rows.map(x => +x.to || 0)) / 100) * 100 + 1; if (!r.from && a + 49 <= 99999) Object.assign(r, { from: a, to: a + 49 }); };
  const draw = () => fill(box, h('h2', { class: 'h3' }, t('kindsH')), h('p', { class: 'muted' }, t('kindsS')), rows.length > 0 && h('div', { class: 'kind small muted', 'aria-hidden': 'true' }, h('span', {}, t('kindN')), h('span', {}, t('kindP'))), rows.map((r, i) => h('div', { class: 'thing' }, h('div', { class: 'kind' }, h('input', { value: r.n, maxlength: 24, 'aria-label': t('kindN'), placeholder: t('kindPh'), onchange: e => { r.n = e.target.value; save(); } }), decimal({ money: true, min: 0, max: 9999.99, value: r.p, 'aria-label': t('kindP'), onchange: e => { if (!e.target.validity.valid) { e.target.value = r.p; return; } r.p = e.target.value === '' ? '' : cents(+e.target.value); save(); } }), btn(cross(), () => { rows.splice(i, 1); save(); again(box, draw); }, 'round', { 'aria-label': say(t, 'kindDrop', { n: r.n || i + 1 }) })), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: r.own, onchange: e => { r.own = e.target.checked; if (r.own) start(r); save(); again(box, draw); } }), t('ownNo')), r.own && h('div', { class: 'fields two' }, edge(r, 'from', 'tFrom'), edge(r, 'to', 'tTo')))), h('div', { class: 'add' }, hint, rows.length < MOST && btn(t('kindAdd'), () => { rows.push({ n: '', p: '' }); draw(); [...box.querySelectorAll('input[maxlength]')].at(-1)?.focus(); })));
  draw(); return box;
}
