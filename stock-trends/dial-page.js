// The dial that reads the market on the first page and a share on its own page, the field that finds a share, and the map of shares from fear to greed.
import { $, h, fill } from '../assets/lib/dom.js';
import { mount } from '../assets/lib/chart.js';
import { title } from './daily.js';
import { onDial } from './glance.js';
import { called, shown, spoken, suggest, swarm, swell, toneOf, wordOf } from './dial.js'; import { asks, begins, lead } from './asking.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden, link = t => '#company=' + encodeURIComponent(t), name = r => called(r.t, r.c.split(';')[0], title), reads = r => `${name(r)}: ${r.score}, ${wordOf(r.score).toLowerCase()}`;

/** One dial for the whole app. It moves from page to page and turns from its last reading to the next one. when: the day of the reading, in words. marks: other readings on the same scale, as hollow dots: { v, name }. */
export function instrument() {
  const ticks = Array.from({ length: 101 }, (_, i) => { const [x, y] = onDial(i, 1); return h('line', { class: toneOf(i), x1: x * 226, y1: y * 226 }); }), hand = h('path', { d: 'M0 -216L6 -203H-6Z', class: 'inst-hand' }), dots = h('g', {}), num = h('b', {}, '–'), word = h('span', {}, ''), day = h('small', {}, ''), below = h('dl', { class: 'inst-marks' });
  const face = h('div', { class: 'inst-face', role: 'img' }, h('svg', { viewBox: '-292 -292 584 304', 'aria-hidden': 'true' }, ticks, dots, hand), h('div', { class: 'inst-read' }, num, word, day)), node = h('div', { class: 'inst' }, face, h('div', { class: 'inst-ends', 'aria-hidden': 'true' }, h('span', {}, 'Fear'), h('span', {}, 'Greed')), below); let now = 50, run = 0;
  const draw = v => {
    ticks.forEach((t, i) => { const s = swell(i, v), r = 254 + 30 * s, [x, y] = onDial(i, r); t.setAttribute('x2', x); t.setAttribute('y2', y); t.setAttribute('stroke-opacity', v == null ? .3 : Math.max(toneOf(i) === toneOf(v) ? .72 : .34, s).toFixed(2)); });
    hand.setAttribute('transform', `rotate(${((v ?? 50) - 50) * 1.8})`); hand.setAttribute('visibility', v == null ? 'hidden' : 'visible'); num.textContent = v == null ? '–' : shown(v);
  };
  draw(null);
  return { node, set({ value = null, marks = [], label, rough, when = '' }) {
    const me = ++run, from = now, start = performance.now(), known = marks.filter(m => Number.isFinite(m.v)); word.textContent = value == null ? '' : wordOf(value) + (rough ? ', roughly' : ''); word.className = value == null ? '' : 'ink-' + toneOf(value); day.textContent = value == null ? '' : when; face.setAttribute('aria-label', value == null ? label : `${label}${when ? ` ${when}` : ''}: ${rough ? 'about ' : ''}${shown(value)} of 100, ${wordOf(value).toLowerCase()}`);
    fill(dots, known.map(m => { const [cx, cy] = onDial(m.v, 238); return h('circle', { cx, cy, r: 6, class: 'inst-dot' }); })); fill(below, known.map(m => h('div', {}, h('dt', {}, m.name), h('dd', {}, shown(m.v), h('span', {}, wordOf(m.v))))));
    if (value == null) return draw(null); now = value; if (still()) return draw(value);
    const step = t => { if (me !== run) return; const k = Math.min(1, (t - start) / 900), at = from + (value - from) * (1 - (1 - k) ** 4); now = at; draw(k < 1 ? at : value); if (k < 1) requestAnimationFrame(step); else now = value; }; draw(from); requestAnimationFrame(step);
  } };
}

let saying; /** Tells a screen reader what changed, once and after a pause, so that it does not talk at every key. */
export const tell = (text, wait = 500) => { clearTimeout(saying); saying = setTimeout(() => { $('#told').textContent = text; }, wait); };
let on; /** Whether a ticker has a page here. The filings and the reports of the funds also name shares that have left the exchange. Until the list is there every ticker counts. */
export const listed = t => !on || on.has(String(t).replace(/[./]/g, '-')), known = l => { on = new Set(l.map(x => x[0])); };
/** A ticker that leads to its page, or only the ticker when it has none. */
export const ticker = t => (listed(t) ? h('a', { class: 't', href: link(String(t).replace(/[./]/g, '-')) }, t) : h('strong', {}, t));

let made = 0; const LOST = 'The list of companies did not load. Reload the page to try again.';
/**
 * A field that finds a listed company by its ticker, its name or what people call it, and shows its number while you type. Enter and the button open the first line of the list, but never a line that is only near what was typed.
 * What stands in the list is what opens, also when a file comes late and would sort it anew. A question that is no company stands there as a line of its own.
 * names(): every listed company as [ticker, number at the SEC, name]. gauges(): see gauge-page.js. owners(ms): waits so long for a function that says how many large managers own a ticker. ask: { go(q), knows(q, far) }, which opens the answer to a question, and says whether words that are no company name a person or a fund whose trades are here, with `far` also an insider. Without a button it is the small field of the bar.
 */
export function finder({ names, gauges, owners, ask, label = 'Stock or question', hint = label, button = 'Look it up' }) {
  const id = 'find' + ++made, near = q => `Nothing is called “${q}”. Did you mean one of these?`, none = q => `Nothing here is called “${q}”.`, list = h('ul', { class: 'find-list', role: 'listbox', id, 'aria-label': 'Companies', hidden: true, onmousedown: e => e.preventDefault(), onpointerdown: () => { held = true; }, onpointerup: () => { setTimeout(() => { held = false; }, 400); }, onpointercancel: () => { held = false; } }), box = h('input', { type: 'search', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id, 'aria-autocomplete': 'list', 'aria-label': label, placeholder: hint, autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'go' }), said = h('p', { class: 'find-said', role: 'status' }); let at = -1, turn = 0, late, lines = [], drawn = '', held = false;
  const say = t => { clearTimeout(late); if (!t) said.textContent = ''; else late = setTimeout(() => { said.textContent = t; }, 500); };
  const close = () => { turn++; list.hidden = true; at = -1; drawn = ''; held = false; say(''); box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); }, go = t => { const said = box.value.trim(); box.value = ''; close(); box.blur(); location.hash = link(t); history.replaceState({ said }, ''); }; // the page of the share names the others that the word fits
  const answer = q => { box.value = ''; close(); box.blur(); ask.go(q); }, open = l => (l.ask ? answer(l.ask) : go(l.t));
  const mark = i => { const l = [...list.children]; at = (i + l.length) % l.length; l.forEach((o, k) => o.setAttribute('aria-selected', k === at)); box.setAttribute('aria-activedescendant', l[at].id); l[at].scrollIntoView({ block: 'nearest' }); };
  const find = async (q, ms) => { const own = owners(ms), all = await names(), exact = all.some(x => x[0] === q.toUpperCase().replace(/[./]/g, '-')); const l = suggest(all, q, await (exact ? owners(0) : own)); return ask ? lead(q, l, !asks(q) && !(l.length && !l[0].near) && q.length > 3 && await ask.knows(q)) : l; };
  async function look() {
    const me = ++turn, q = box.value.trim(); if (!q) return close(); at = -1; box.removeAttribute('aria-activedescendant'); // who types on has left the marked line
    const draw = async ms => {
      let l, g; try { [l, g] = await Promise.all([find(q, ms), gauges().catch(() => null)]); } catch { return void (me === turn && say(LOST)); } if (me !== turn || document.activeElement !== box || at >= 0 || held) return;
      if (!l.length) { list.hidden = true; drawn = ''; box.setAttribute('aria-expanded', 'false'); return say(ask && begins(q) ? '' : none(q)); } say(l[0].near ? near(q) : ''); show(l, g, q);
    };
    await draw(1000); if (me === turn && !await owners(0) && await owners(15000) && me === turn) draw(0);
  }
  function show(l, g, q) {
    lines = l; at = -1; drawn = q; box.removeAttribute('aria-activedescendant'); fill(list, l.map(({ t, c, ask: asked }, i) => { if (asked) return h('li', { role: 'option', id: `${id}-${i}`, 'aria-selected': 'false', 'aria-label': `Answer to: ${asked}`, onclick: () => answer(asked) }, h('b', {}, 'Ask'), h('span', {}, asked)); const r = g?.get(t), said = called(t, c, title), n = said === t ? spoken(title(c)) : said; return h('li', { role: 'option', id: `${id}-${i}`, 'aria-selected': 'false', 'aria-label': `${t}, ${n}${r ? `, ${r.score}, ${wordOf(r.score).toLowerCase()}` : ''}`, onclick: () => go(t) }, h('b', {}, t), h('span', {}, n === t ? '' : n), r && h('i', { class: 'pill ' + toneOf(r.score) }, r.score)); })); list.hidden = false; box.setAttribute('aria-expanded', 'true');
  }
  box.addEventListener('input', look); box.addEventListener('blur', close); box.addEventListener('focus', () => { look(); names().catch(() => {}); owners(0); if (button && innerWidth < 700) box.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' }); });
  box.addEventListener('keydown', e => { if (list.hidden) return; if (e.key === 'Escape') { e.preventDefault(); return close(); } if (!/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); mark(at < 0 ? (e.key === 'ArrowDown' ? 0 : -1) : at + (e.key === 'ArrowDown' ? 1 : -1)); });
  const send = async e => {
    e.preventDefault(); if (at >= 0) return open(lines[at]); const q = box.value.trim(), page = location.hash; if (!q) return box.focus(); clearTimeout(late); const ready = !list.hidden && drawn === q; if (ready && !lines[0].near) return open(lines[0]);
    const me = ++turn; said.textContent = 'Looking it up'; let l = lines, g; if (!ready) try { [l, g] = await Promise.all([find(q, 5000), gauges().catch(() => null)]); } catch { return void (me === turn && (said.textContent = LOST)); }
    const here = () => me === turn && location.hash === page; if (!here()) return; if (l.length && !l[0].near) return open(l[0]); const person = q.includes(' ') && await ask?.knows(q, true); if (!here()) return; if (person) return answer(q);
    if (!l.length) return void (said.textContent = none(q)); said.textContent = near(q); box.focus(); if (!ready) show(l, g, q);
  };
  return h('form', { class: 'finder', role: 'search', onsubmit: send }, h('div', { class: 'find-row' }, h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('circle', { cx: 11, cy: 11, r: 6.5 }), h('path', { d: 'M16 16l4.5 4.5' })), box, button && h('button', { class: 'btn primary', type: 'submit' }, button)), h('div', { class: 'find-drop' }, said, list)); // what it says stands over the list, never behind it
}
/** One number on a line from fear to greed. */
export const scale = (v, rough, today) => h('div', { class: 'gbar' }, h('b', {}, v), h('span', { class: 'scale', 'aria-hidden': 'true' }, h('i', { class: toneOf(v), style: `left:${v}%` })), h('small', {}, wordOf(v) + (today ? ', today' : rough ? ', roughly' : '')));
/** A share as a word with its number. */
export const pill = r => h('a', { class: 'share ' + toneOf(r.score), href: link(r.t), title: reads(r) }, r.t, h('b', {}, r.score));

const LINES = [0, 25, 45, 55, 75, 100], ZONES = [[0, 25, 'Extreme fear'], [25, 45, 'Fear'], [45, 55, 'Neutral'], [55, 75, 'Greed'], [75, 100, 'Extreme greed']];
/** Every share stands at its number, from fear on the left to greed on the right. */
export function shareMap(host, list) {
  mount(host, w => {
    const high = w < 640 ? 44 : 36, size = t => t.length * 8.3 + 22, l = swarm(list, w, size), rows = Math.max(...l.map(x => x.row)) + 1, y = rows * high + 14, foot = w < 640 ? 46 : 34;
    return h('div', { class: 'map', style: `height:${y + foot}px` }, LINES.map(v => h('i', { class: 'map-line', style: `left:${v}%;height:${y}px` })), ZONES.map(([a, b, t]) => h('span', { class: 'map-zone ink-' + toneOf(a), style: `left:${a}%;width:${b - a}%` }, t)),
      h('ul', {}, l.map(x => h('li', { style: `left:${x.x}px;bottom:${x.row * high + foot + 6}px;width:${size(x.t)}px` }, h('a', { class: 'dotword ' + toneOf(x.score), href: link(x.t), title: reads(x) }, x.t)))));
  });
}
