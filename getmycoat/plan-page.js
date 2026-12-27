// The page "Plan a night": how many people the desk needs, half hour by half hour.
import { h, fill } from '../assets/lib/dom.js';
import { linesChart } from '../assets/lib/chart.js';
import { earlier } from './ahead.js';
import { median } from './nights.js';
import { KINDS, SPEED, pace, past, plan } from './plan.js'; import { room } from './shelves.js';
let form = null; const clip = (v, a, b, or) => (Number.isFinite(+v) && v !== '' ? Math.min(b, Math.max(a, Math.round(+v))) : or), pad = n => String(n).padStart(2, '0'), minutes = s => { const m = /^(\d\d):(\d\d)$/.exec(s); return m ? +m[1] * 60 + +m[2] : null; }, hhmm = m => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };
/** The form as it starts: from the nights on this device when there are three of them, otherwise a usual club night. */
export function start(nights, now, until = '') {
  const own = nights.length >= 3, first = own && median(nights.map(n => { const d = new Date(Math.min(...n.items.map(i => i.in))); return ((d.getHours() * 60 + d.getMinutes()) - 7 * 60 + 1440) % 1440; }));
  return { night: now, kind: own ? 'own' : 'club', coats: own ? Math.round(median(nights.map(n => n.coats))) : 200, open: own ? hhmm(Math.round((first + 7 * 60) / 15) * 15) : '22:00', end: until || '04:00', limit: 5, ...SPEED, come: KINDS.club.come, go: KINDS.club.go };
}
/** What the planner gets from the form. The night has to be between one and sixteen hours long. */
export function ask(f, nights) { const a = minutes(f.open), b = minutes(f.end), length = a == null || b == null ? null : (b - a + 1440) % 1440; return { coats: f.coats, in: f.in, out: f.out, limit: f.limit, ...(f.kind === 'own' ? { past: past(nights) } : { ...KINDS[f.kind], come: f.come, go: f.go, length: length == null || length < 60 || length > 960 ? KINDS[f.kind].length : length }) }; }
/** The shifts as text, for a message to the people who work that night. */
export const asText = (r, f, t) => [t('planH'), ...r.shifts.map(s => `${hhmm(minutes(f.open) + s.from)}–${hhmm(minutes(f.open) + s.to)}: ${s.people} ${t(s.people === 1 ? 'planOne' : 'planMany')}`)].join('\n');

export function planner({ st, t, lang, app, head, which, btn, cash, copy, practice }) {
  const nights = earlier(st).slice(0, 12); const { until } = st.settings, have = room(st)[0].total; if (!form || form.practice !== practice || form.until !== until || (form.kind === 'own' && nights.length < 3)) form = { ...start(nights, undefined, until), practice, until };
  const put = (k, o) => Object.entries(o).reduce((s, [n, v]) => s.replaceAll(`{${n}}`, v), t(k)), L = lang === 'el' ? 'el-GR' : 'en-GB', num = (v, d = 0) => v.toLocaleString(L, { maximumFractionDigits: d }), mins = v => (v < 1 ? t('planMinute') : put('planMinutes', { n: num(Math.ceil(v)) })), known = pace(nights), out = h('div', { class: 'stack', 'aria-live': 'polite' });
  const field = (label, el) => h('label', { class: 'f' }, label, el), number = (k, a, b) => h('input', { type: 'number', inputmode: 'numeric', min: a, max: b, value: form[k], onchange: e => { form[k] = clip(e.target.value, a, b, form[k]); e.target.value = form[k]; run(); } }), time = k => h('input', { type: 'time', value: form[k], onchange: e => { if (minutes(e.target.value) == null) e.target.value = form[k]; else { form[k] = e.target.value; run(); } } });
  const inputs = h('form', { class: 'panel fields', onsubmit: e => e.preventDefault() }); let turn = 0;
  function ui() {
    const own = form.kind === 'own';
    fill(inputs, h('div', { class: 'fields two' }, h('label', { class: 'f whole' }, t('planKind'), h('select', { onchange: e => { form.kind = e.target.value; if (KINDS[form.kind]) Object.assign(form, { come: KINDS[form.kind].come, go: KINDS[form.kind].go }); ui(); run(); inputs.querySelector('select').focus(); } }, nights.length >= 3 && h('option', { value: 'own', selected: own }, put('planOwn', { n: nights.length })), ['club', 'show'].map(k => h('option', { value: k, selected: form.kind === k }, t(k === 'club' ? 'planClub' : 'planShow'))))), field(t('planCoats'), number('coats', 10, 3000)),
      field(t(own ? 'planFirst' : 'planOpen'), time('open')), !own && field(t('planEnd'), time('end')), field(t('planLimit'), h('select', { onchange: e => { form.limit = +e.target.value; run(); } }, [2, 3, 5, 10, 15].map(n => h('option', { value: n, selected: form.limit === n }, put('planMinutes', { n })))))),
      h('details', {}, h('summary', {}, t('planMore')), h('div', { class: 'stack' }, h('div', { class: 'fields two' }, field(t('planIn'), number('in', 3, 300)), field(t('planOut'), number('out', 3, 300)), !own && field(t('planCome'), number('come', 5, 600)), !own && field(t(form.kind === 'show' ? 'planGoShow' : 'planGoClub'), number('go', 5, 600))), h('p', { class: 'muted small' }, known.in || known.out ? put('planPace', { a: known.in ?? '–', b: known.out ?? '–' }) : t('planGuess')))));
  }
  /** A large night takes a moment, so the page is drawn first. */
  function run() { const mine = ++turn; if (!out.firstChild) fill(out, h('p', { class: 'muted' }, t('planBusy'))); setTimeout(() => { if (mine === turn && out.isConnected) show(plan(ask(form, nights))); }, 30); }
  function show(r) {
    const o = minutes(form.open), at = m => hhmm(o + m), chart = h('div'), fact = (k, v, sub) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v), sub && h('div', { class: 'k sub' }, sub)), busy = r.shifts.filter(s => s.people === r.people), few = r.short && r.fewer > form.limit;
    fill(out, h('div', { class: 'stats' }, fact(t('planTop'), num(r.people), busy.map(s => `${at(s.from)}–${at(s.to)}`).slice(0, 2).join(', ')), fact(t('planHours'), num(r.hours, 1), t('planHoursS')), fact(t('planHang'), num(r.hang), `${num(have)} ${t('planHave')}`), st.settings.price > 0 && fact(t('planMoney'), cash(form.coats * st.settings.price), `${num(form.coats)} × ${cash(st.settings.price)}`)),
      r.hang > have && h('div', { class: 'note warn' }, put('planTight', { n: num(r.hang), h: num(have) })), !r.enough && h('div', { class: 'note bad' }, put('planNever', { n: num(r.people), m: mins(r.wait), l: num(form.limit) })),
      h('div', { class: 'grid2' }, h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, t('planShifts')), h('div', { class: 'tw flat' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('planWhen')), h('th', { scope: 'col', class: 'r' }, t('planPeople')))), h('tbody', {}, r.shifts.map(s => h('tr', {}, h('td', {}, `${at(s.from)}–${at(s.to)}`), h('td', { class: 'r' }, num(s.people))))))),
        r.enough && h('p', {}, h('strong', {}, put('planWait', { m: mins(r.wait) })), ' ', r.fewer != null && put('planFewer', { m: mins(r.fewer) }), ' ', r.one != null && put('planAlone', { m: mins(r.one) })), h('div', {}, btn(t('planCopy'), () => copy(asText(r, form, t))))),
      h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h2', { class: 'h3' }, t('planLine')), few && h('p', { class: 'keys small muted' }, h('span', {}, h('i', { class: 'k1' }), t('planThis')), h('span', {}, h('i', { class: 'k2' }), t('planLess')))), chart)), h('p', { class: 'muted small' }, put(form.kind === 'own' ? 'planHowOwn' : 'planHow', { n: r.runs, k: nights.length })));
    linesChart(chart, { series: [...(few ? [{ name: t('planLess'), short: t('planLessS'), color: 'var(--s2)', values: r.short.map(x => x.n) }] : []), { name: t('planThis'), short: t('planThisS'), color: 'var(--s1)', values: r.line.map(x => x.n) }], labels: r.line.map(x => at(x.t)), label: t('planLine'), fmt: v => String(Math.round(v)), height: 220 });
  }
  ui(); fill(app, head(t('planH')), which(), h('div', { class: 'stack planner' }, h('p', { class: 'muted' }, t('planS')), inputs, out)); run();
}
