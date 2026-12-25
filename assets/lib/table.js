// A sortable table that shows the first rows and grows on request.
import { h, fill } from './dom.js';
/** cols: { h: heading, v: row => sort value, c: row => cell content (default v), r: right-align } */
export function dataTable(cols, rows, { limit = 50, sort = null, desc = true, empty = 'Nothing matches.' } = {}) {
  if (!rows.length) return h('div', { class: 'panel empty' }, empty);
  let by = sort, down = desc, shown = limit;
  const box = h('div', { class: 'stack' });
  const draw = () => {
    const list = by == null ? rows : [...rows].sort((a, b) => { const x = cols[by].v(a), y = cols[by].v(b); const c = x == null ? (y == null ? 0 : 1) : y == null ? -1 : typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)); return x == null || y == null ? c : down ? -c : c; });
    const head = cols.map((c, i) => h('th', { class: c.r ? 'r' : '', 'aria-sort': by === i ? (down ? 'descending' : 'ascending') : null }, h('button', { class: 'th', onclick: () => { if (by === i) down = !down; else { by = i; down = typeof c.v(rows[0]) === 'number' || /date|filed|posted/i.test(c.h); } draw(); box.querySelectorAll('button.th')[i].focus(); } }, c.h, by === i ? (down ? ' ↓' : ' ↑') : '')));
    fill(box, h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, head)), h('tbody', {}, list.slice(0, shown).map(r => h('tr', {}, cols.map(c => h('td', { class: c.r ? 'r' : '' }, (c.c || c.v)(r)))))))),
      list.length > shown && h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { const first = shown; shown += 100; draw(); const row = box.querySelectorAll('tbody tr')[first]; if (row) { row.tabIndex = -1; row.focus(); } } }, `Show more (${(list.length - shown).toLocaleString('en-US')} left)`)));
  };
  draw(); return box;
}
