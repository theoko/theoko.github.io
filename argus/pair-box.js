// Two phrases side by side in the panel "Is it growing?".
import { h, fill } from '../assets/lib/dom.js';
import { linesChart } from '../assets/lib/chart.js';
import { ERRORS } from './engine.js';
import { PLACES, show } from './trend.js';
import { pairHeadline, pairSays, pairs, side } from './pair.js';

/** The first phrase keeps the colour of its bars. The other line is as dark as the text, so that nobody needs the colours to tell them apart. */
const COLORS = ['var(--chart-up)', 'var(--fg)'];
/** The field for the second phrase. `go` gets what was typed, and `more` stands behind the button. */
export function pairForm(phrase, second, go, more) {
  const input = h('input', { type: 'text', maxlength: 80, value: second, placeholder: 'another phrase', 'aria-label': `Compare “${phrase}” with`, autocomplete: 'off' });
  return h('form', { class: 'row versus', onsubmit: e => { e.preventDefault(); const t = input.value.replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim(); if (t) go(t); else input.focus(); } }, h('span', { class: 'small muted' }, 'Compare with'), input, h('button', { class: 'btn sm', type: 'submit' }, 'Compare'), more);
}
/** The three places with both phrases in each: { nodes, draw }. The charts need their hosts in the page, so `draw` comes after. */
export function pairView(names, r, s) {
  const found = pairs(r, s), hosts = [];
  const card = ([id, p]) => {
    const c = h('div'), key = h('p', { class: 'key' }), both = [r[id], s[id]], bad = both.find(x => x?.error), none = both.map((x, i) => (x?.none ? `“${names[i]}”: ${x.none}` : '')).filter(Boolean); if (r[id]?.rows && s[id]?.rows) hosts.push([id, p, c, key]);
    return h('div', { class: 'stack' }, h('h4', {}, p.name), h('p', { class: 'small muted' }, p.unit[0].toUpperCase() + p.unit.slice(1)), bad ? h('p', { class: 'small bad' }, `${p.source} did not answer: ${(ERRORS[bad.error] || bad.error).toLowerCase()}.${bad.error === 'used_up' ? '' : ' Press Compare again.'}`) : none.length ? none.map(t => h('p', { class: 'small' }, t)) : [key, c, h('p', { class: 'small' }, pairSays(id, found[id], names))]);
  };
  const nodes = [h('p', { class: 'trend-line', role: 'status' }, Object.keys(found).length ? pairHeadline(found, names) : 'There is nothing to compare.'), h('div', { class: 'trend-grid' }, Object.entries(PLACES).map(card))];
  return { nodes, draw: () => { for (const [id, p, c, key] of hosts) {
    const d = side(r[id].rows, s[id].rows), v = [d.a, d.b], put = i => { const k = i ?? Math.max(0, d.years.findLastIndex(y => y < new Date().getUTCFullYear())); fill(key, h('span', {}, String(d.years[k])), names.map((n, j) => h('span', {}, h('span', { style: `color:${COLORS[j]}`, 'aria-hidden': 'true' }, '● '), n, ' ', h('b', {}, v[j][k] == null ? 'no number' : show(v[j][k]))))); };
    put(null); linesChart(c, { series: names.map((n, j) => ({ name: n, short: '', color: COLORS[j], values: v[j] })), labels: d.years.map(String), label: `${p.name}: ${names.join(' and ')}, ${p.unit}, ${d.years[0]} to ${d.years.at(-1)}`, fmt: show, height: 170, onAt: put });
  } } };
}
