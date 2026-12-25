// The panel "Something missing?" under a search in Argus.
import { h, fill } from '../assets/lib/dom.js';
import { TONE } from './notes.js';
import { ERRORS, SOURCES, excerpt, shorten } from './engine.js';
import { find, own, why } from './missed.js';
import { when } from './past.js';

const HEAD = 'Something missing?', held = new Map();
/** m: the manifest of the search. on: { at, results, marks, keep(result), change(fix) }; at is the time of the search. Nothing is asked before a link is sent. */
export function missedBox(m, on) {
  const box = h('div', { class: 'panel stack who missed' }), out = h('div', { class: 'stack' }), was = held.get(m.name) || { link: '', r: null }; held.set(m.name, was);
  const input = h('input', { type: 'text', inputmode: 'url', value: was.link, placeholder: 'https://', 'aria-label': 'Link', autocomplete: 'off', spellcheck: 'false', oninput: e => { was.link = e.target.value; } }), go = h('button', { class: 'btn sm', type: 'submit' }, 'Why was it missed?');
  const ask = async e => {
    e.preventDefault(); const link = was.link.trim(); if (!link) return input.focus(); go.disabled = true; was.r = null; fill(out, h('div', { class: 'row', role: 'status' }, h('span', { class: 'spin' }), 'Looking it up')); const r = await find(/^[a-z]+:/i.test(link) ? link : `https://${link}`, m); go.disabled = false; was.r = { ...r, link: /^[a-z]+:/i.test(link) ? link : `https://${link}` }; draw();
  };
  const keepB = (x, name = 'Keep it') => { const v = on.marks()[x.key]?.v; return v === 'keep' ? h('span', { class: 'tag good' }, 'Kept') : h('button', { class: 'btn sm', type: 'button', onclick: () => { on.keep(x); draw(); } }, name); };
  const turn = fix => { was.turned = on.at; on.change(fix); };
  function draw() {
    const r = was.r; if (!r) return fill(out);
    if (!r.ok) return fill(out, h('p', { class: 'small bad' }, `${ERRORS[r.error] || r.error}.`));
    if (!r.item) { const x = own(r.link, m), t = h('input', { type: 'text', placeholder: 'Title', 'aria-label': 'Title', maxlength: 240 }), kept = on.marks()[x.key]?.v === 'keep'; return fill(out, h('p', {}, 'None of the open sources knows this address, so no search here can bring it.'), kept ? h('div', { class: 'row' }, h('span', { class: 'tag good' }, 'Kept'), on.marks()[x.key].title) : h('form', { class: 'row', onsubmit: e => { e.preventDefault(); if (!t.value.trim()) return t.focus(); on.keep(own(r.link, m, null, t.value)); draw(); } }, t, h('button', { class: 'btn sm', type: 'submit' }, 'Keep it under this title'))); }
    const x = r.item, w = why(x, m, on.results()), left = on.marks()[x.key]?.v === 'drop', change = (fix, name) => h('button', { class: 'btn sm', type: 'button', onclick: () => turn(fix) }, name);
    fill(out, h('div', { class: 'stack found' }, h('div', { class: 'row between' }, h('span', { class: 'meta' }, `${SOURCES[x.source].name}${x.date ? `, ${when(x)}` : ''}`), keepB(own(x.url, m, x))), h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.title), x.notes?.length > 0 && h('p', { class: 'notes' }, x.notes.map(n => h('span', { class: `tag ${TONE[n.k] || ''}` }, n.text))), h('p', { class: 'small muted' }, shorten(excerpt(x.full || x.about, m.phrases), 260))),
      left ? h('p', {}, 'It was found, and you left it out. It is under “Left out”.') : w.at ? h('p', {}, h('b', {}, `It is there, at place ${w.at.toLocaleString('en-US')} of ${on.results().length.toLocaleString('en-US')}.`), ' It may be folded under another result about the same thing.')
        : w.reasons.length ? h('ul', { class: 'reasons' }, w.reasons.map(q => h('li', {}, h('span', {}, q.say), q.press && change(q.fix, q.press), q.names?.length > 0 && h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Also search for'), q.names.map(n => h('button', { class: 'pill', type: 'button', onclick: () => turn({ phrase: n }) }, `+ ${n}`))))))
          : was.turned === on.at ? h('p', {}, h('b', {}, 'Now your subject asks for it.'), ' Press Search to see what it brings now.') : h('p', {}, `Your subject asks for it, so nothing has to change. A search takes the first ${m.perSource} results of ${SOURCES[x.source].name} for each phrase, and this one comes later. “Is this everything?” reads on.`));
  }
  fill(box, h('div', {}, h('h3', {}, HEAD), h('p', { class: 'small muted' }, 'Paste a link that should be here. Argus looks it up at OpenAlex, Crossref, GitHub, Stack Overflow, Wikipedia or the Internet Archive when it is theirs, and at Hacker News otherwise. It says what in your subject kept it out, and you can keep it.')), h('form', { class: 'row ask-link', onsubmit: ask }, input, go), out); draw(); return box;
}
