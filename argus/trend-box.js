// The panel "Is it growing?" under a search in Argus.
import { h, fill } from '../assets/lib/dom.js';
import { barChart } from '../assets/lib/chart.js';
import { ERRORS } from './engine.js';
import { PLACES, headline, says, show, trend } from './trend.js';
import { pairForm, pairView } from './pair-box.js';

const kept = new Map(), WAY = { up: ['good', 'More'], down: ['bad', 'Less'], same: ['', 'Level'], few: ['', 'Too few'], none: ['', 'New'] };
/** m: the manifest of the search. Nothing is asked before the button is pressed. */
export function trendBox(m) {
  if (!m.phrases.length) return null; let phrase = m.phrases[0], second = ''; const lang = m.language || 'en', box = h('div', { class: 'panel stack trend' }), key = () => lang + ':' + phrase;
  const pick = () => m.phrases.length > 1 && h('div', { class: 'pills', role: 'group', 'aria-label': 'Phrase' }, m.phrases.slice(0, 8).map(p => h('button', { class: 'pill-b', type: 'button', 'aria-pressed': p === phrase, onclick: () => { phrase = p; second = ''; ask(); } }, p)));
  const versus = () => pairForm(phrase, second, t => { second = t; compare(); });
  const start = () => fill(box, h('div', { class: 'row between' }, h('div', {}, h('h3', {}, 'Is it growing?'), h('p', { class: 'small muted' }, `How much was written about “${phrase}” in each of the last ten years: papers, Hacker News and its Wikipedia page.`)), h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Count the years')));
  async function ask() {
    const k = key(), had = kept.get(k); if (!had) { fill(box, h('h3', {}, 'Is it growing?'), pick(), h('div', { class: 'row', role: 'status' }, h('span', { class: 'spin' }), `Counting “${phrase}”`)); kept.set(k, trend(phrase, { lang })); }
    const r = await kept.get(k); if (Object.values(r).some(x => x.error)) kept.delete(k); if (k === key()) draw(r);
  }
  const counted = p => { const k = lang + ':' + p; if (!kept.has(k)) kept.set(k, trend(p, { lang })); return kept.get(k).then(r => { if (Object.values(r).some(x => x.error)) kept.delete(k); return r; }); };
  async function compare() {
    const names = [phrase, second]; if (names[0].toLowerCase() === names[1].toLowerCase()) { second = ''; return ask(); }
    fill(box, h('h3', {}, 'Is it growing?'), pick(), h('div', { class: 'row', role: 'status' }, h('span', { class: 'spin' }), `Counting “${names[0]}” and “${names[1]}”`)); const [r, s] = await Promise.all(names.map(counted)); if (names[0] !== phrase || names[1] !== second) return;
    const v = pairView(names, r, s); fill(box, h('h3', {}, 'Is it growing?'), pick(), v.nodes, versus(), h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => { second = ''; ask(); } }, `Only “${names[0]}”`)), h('p', { class: 'small muted' }, `Both exactly as written. ${new Date().getUTCFullYear()} is not over yet, so the sentences use the year before. A phrase with more than one meaning counts all of them.`)); v.draw();
  }
  function draw(r) {
    const ok = Object.fromEntries(Object.entries(r).filter(([, x]) => x.change).map(([id, x]) => [id, x.change])), year = new Date().getUTCFullYear(), hosts = [];
    const card = ([id, p]) => { const x = r[id], c = h('div'), w = x.change && WAY[x.change.way]; if (x.rows?.some(q => q.v)) hosts.push([c, x.rows, p]); return h('div', { class: 'stack' }, h('div', { class: 'row between' }, h('h4', {}, p.name), w && h('span', { class: 'tag ' + w[0] }, w[1])), h('p', { class: 'small muted' }, p.unit[0].toUpperCase() + p.unit.slice(1), x.page && [', ', h('a', { href: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(x.page.replace(/ /g, '_'))}`, target: '_blank', rel: 'noopener noreferrer' }, x.page)]), x.error ? h('p', { class: 'small bad' }, `${p.source} did not answer: ${(ERRORS[x.error] || x.error).toLowerCase()}. Press the phrase or the button again.`) : x.none ? h('p', { class: 'small' }, x.none) : [c, h('p', { class: 'small' }, says(x.change))]); };
    fill(box, h('h3', {}, 'Is it growing?'), pick(), h('p', { class: 'trend-line', role: 'status' }, Object.keys(ok).length ? headline(ok) : 'There is nothing to compare.'), h('div', { class: 'trend-grid' }, Object.entries(PLACES).map(card)), Object.values(r).some(x => x.error) && h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: ask }, 'Ask again')),
      h('p', { class: 'small muted' }, `For “${phrase}”, exactly as written. ${year} is not over yet. Papers are a share, because the index of papers itself grows every year. A word can also be common for another reason, so look at what the results say.`), versus());
    for (const [c, rows, p] of hosts) barChart(c, { values: rows.map(q => q.v), labels: rows.map(q => String(q.y)), label: `${p.name}: ${p.unit}, ${rows[0].y} to ${rows.at(-1).y}`, fmt: show, height: 170 });
  }
  if (kept.has(key())) ask(); else start(); return box;
}
