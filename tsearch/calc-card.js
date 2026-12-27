// The card of a calculator: fields that anybody can change, and the result under them while they type. calculators.js has the fields and the sums. Nothing that is written here leaves the page.
import { decimal, fill, h, unread } from '../assets/lib/dom.js';
import { form, work } from './calculators.js'; import { tongue } from './tongue.js';

export const calcCard = ({ say, big, note }) => ({
  calc: (q, box, go) => {
    const { t } = tongue(q.el), today = new Date().toLocaleDateString('sv'), { name, fields, asks, note: about } = form(q.id, q.el, today), inputs = {}, before = h('div', { class: 'in-say' }), out = big(), after = h('div', {}), result = h('div', { role: 'status' }, before, out, after); let last = 0, next = '';
    const field = f => {
      const same = { name: f.key, autocomplete: 'off', oninput: () => { clearTimeout(last); last = setTimeout(show, 120); }, onchange: show };
      return f.kind === 'pick' ? h('select', { ...same, oninput: null }, f.list.map(([code, en, gr]) => h('option', { value: code, selected: code === f.value }, `${q.el ? gr : en} (${code})`))) : f.kind === 'date' ? h('input', { type: 'date', ...same, value: f.value, max: f.past ? today : '9999-12-31', min: '0001-01-01' }) : f.kind === 'text' ? h('input', { type: 'text', ...same, value: f.value, spellcheck: 'false', autocapitalize: 'off' }) : decimal({ ...same, value: f.value, min: f.min, max: f.max, signed: f.signed, money: f.kind === 'money' });
    };
    const wrong = () => { for (const f of fields) { const i = inputs[f.key], text = f.kind === 'number' || f.kind === 'money' ? unread(i) : ''; if (text) return text; if (i.value !== '' && i.checkValidity && !i.checkValidity()) return i.validationMessage; if (f.whole && +i.value % 1) return t('Write a whole number.', 'Γράψε ακέραιο αριθμό.'); } return ''; };
    function show() {
      const no = wrong(), r = !no && work(q.id, Object.fromEntries(fields.map(f => [f.key, inputs[f.key].value])), q.el, today), empty = fields.some(f => inputs[f.key].value === '');
      next = r?.ask || ''; out.hidden = !r; fill(before, r ? (r.first ? r.lines : '') : no || (empty ? t('Fill in all the fields.', 'Συμπλήρωσε όλα τα πεδία.') : t('This cannot be worked out.', 'Αυτό δεν υπολογίζεται.'))); fill(out, r ? r.answer : ''); fill(after, r && !r.first ? r.lines.map(x => say(x)) : '', r?.note ? note(r.note) : '');
    }
    const grid = h('div', { class: `in-blanks${fields.length === 1 ? ' one' : asks ? '' : ' few'}`, onkeydown: e => { if (asks && e.key === 'Enter' && !e.isComposing && e.target.tagName === 'INPUT') { show(); if (next) go(next); } } }, fields.map(f => h('label', {}, f.label, inputs[f.key] = field(f)))); show();
    if (asks) return [name, grid, before, h('div', { class: 'acts' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { show(); if (next) go(next); } }, t('Show', 'Δείξε'))), note(about)];
    return [name, grid, result, note(about ? `${about} ` : '', t('Change what stands in the fields and the result follows. It stays on this page.', 'Άλλαξε τα στοιχεία και το αποτέλεσμα αλλάζει μαζί. Μένουν σε αυτή τη σελίδα.'))];
  },
});
