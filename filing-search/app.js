if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, h, add, again, fill, toast, download, safeUrl } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { BEFORE, SAMPLE } from './sample.js';
import { before, changeTable, changes, differ } from './changes.js';
import { textOf } from './open.js';
import { openSubject, subjectsBox } from './subjects-box.js';
import { figuresBox } from './figures-box.js';
import { family, wantsTime } from './quarters.js';
import { showLine, timeAnswer, timeBox } from './quarters-box.js';
import { asked, lookFor, others, partQuestion, reply } from './ask.js';
import { answerBox } from './ask-box.js';
import { briefBox } from './brief-box.js';
import { isClaim } from './claims.js';
import { claimsBox, claimsForm } from './claims-box.js';
import { limits, marked, near, next, phrases, read, search, table } from './search.js';
import { counted, facts, many, nf, reason, sheet } from './view.js';

/** The open filings: { name, period, doc, own }. The made-up one leaves when a real one comes. */
let files = [], at = 0;
/** The sentences that stand lifted, with their slips. The ones that come new are seen coming out. */
let lifted = new Map();
const options = () => ({ phrases: phrases($('#phrase').value), max: +$('#max').value, need: $('#need').value });

function put(name, source, own = true) {
  const doc = read(source), label = doc.company || name.replace(/\.(html?|txt|xml|pdf|docx)$/i, ''); if (!doc.blocks.length) return `${name}: no text in it.`;
  if (doc.blocks.length < 300 && /<title>\s*Inline (?:XBRL )?Viewer\s*</i.test(source.slice(0, 9000))) return `${name}: this is the SEC’s viewer without the report in it. Choose Menu there, then Open as HTML, and save that page.`;
  if (own) files = files.filter(f => f.own); const old = files.findIndex(f => f.name === label && f.period === doc.period), f = { name: label, period: doc.period, doc, own }; if (old >= 0) files[old] = f; else files.push(f); at = old >= 0 ? old : files.length - 1;
}
/** Two made-up quarters of one company, so that the page can show both the filter and the comparison. */
const example = () => { put('example', BEFORE, false); put('example', SAMPLE, false); };
/** The phrase of the example means nothing in a report that somebody opens. The sheet shows that report on one page instead, until there is a question. */
const clear = () => { const p = $('#phrase'); if (!files[at].own && p.value === p.defaultValue) p.value = ''; };
async function open(list) {
  clear(); const bad = []; for (const f of list) {
    if (f.size > 40e6) { bad.push(`${f.name}: larger than 40 MB.`); continue; } $('#told').textContent = `Reading ${f.name} …`; await new Promise(r => setTimeout(r, 40));
    try { const e = put(f.name, await textOf(f.name, new Uint8Array(await f.arrayBuffer()))); if (e) bad.push(e); } catch (e) { bad.push(`${f.name}: ${e.message}`); }
  }
  draw(); $('#wrong').textContent = bad.join('\n'); if (bad.length < list.length) top();
}
/** To the top, where the filing that was just opened has its name. */
const top = () => { $('#begin').open = false; scrollTo(0, 0); $(files[at].own ? '#mine h1' : '#sheet').focus({ preventScroll: true }); };

const inked = (s, l) => marked(s, l).map(([t, k]) => (k ? h(k === 'phrase' ? 'u' : 'mark', {}, t) : t));
/** A table row keeps its columns. Its numbers often stand there without a "$", because the table says what they are in. Without `l` nothing is marked. */
const cells = (s, l) => { const [name, ...rest] = s.split(' | '); return [h('span', {}, l ? inked(name, l) : name), h('span', { class: 'figures' }, rest.map(c => h('span', {}, !l ? c : /\d/.test(c) && !/\p{L}/u.test(c) ? h('mark', {}, c) : inked(c, l))))]; };
const raise = x => h('button', { class: 'quiet', type: 'button', onclick: () => { const s = $('#max'); s.value = [...s.options].map(o => +o.value).find(v => v > x.length) || 0; draw(); (lifted.get(x.s) || s).focus(); } }, 'Raise the limit');
function slip(x, l, i) {
  const el = h('div', { class: was.has(x.s) ? 'cut' : 'cut new', style: `--n:${x.length};--i:${Math.min(i, 6)}` }, h('div', { class: 'slip', tabindex: -1 }, h('span', { class: 'vh' }, 'Kept: '), h('p', { class: x.row ? 'cells' : '' }, x.row ? cells(x.s, l) : inked(x.s, l)), h('small', {}, facts(x).join(' · ')))); lifted.set(x.s, el.firstChild); return el;
}
const printed = ({ row, print }, l) => h('p', { class: row ? 'print cells' : 'print' }, print.map(x => (x.s ? [h('small', { class: 'why' }, reason(x), x.why === 'long' && raise(x)), h('span', { class: 'named' }, row ? cells(x.s, l) : inked(x.s, l)), ' '] : row ? cells(x) : x + ' ')));
const place = (head, before = '') => { const [a, ...b] = head.split(' › '); return h('h3', {}, b.length > 0 && a !== before.split(' › ')[0] && h('small', {}, a), b.join(' › ') || a); };
const passage = (x, l) => h('div', { class: 'gone' }, h('p', { class: x.row ? 'cells' : '' }, x.row ? cells(x.s, l) : inked(x.s, l)), x.then && h('p', {}, 'The sentence after it has an amount: ', inked(x.then, [])), h('small', {}, [x.why !== 'other' && reason({ ...x, then: '' }), x.head, ...facts(x)].filter(Boolean).join(' · ')));
/** The first 40 of them, and a button for the next hundred. */
function some(l, one) {
  const box = h('div', { class: 'some' }), b = h('button', { class: 'btn', type: 'button', onclick: () => more() }); let n = 0;
  const more = () => { const part = l.slice(n, n + (n ? 100 : 40)).map((x, i) => one(x, n ? 0 : i, l[n + i - 1])), first = n && part.flat().find(x => x?.nodeType); b.remove(); add(box, part); n += part.length; if (n < l.length) { b.textContent = l.length - n > 100 ? `Show 100 of the other ${nf(l.length - n)}` : `Show the other ${l.length - n}`; box.append(b); } if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); } }; more(); return box;
}

/** What changed in the text since the report before. Worked out once for each pair of reports. What is open stays open when the page draws itself again. */
const pairs = new WeakMap(), seen = { only: false, open: new Set(), all: new Set() };
function compared(f, old) { const k = pairs.get(f.doc) || new Map(); pairs.set(f.doc, k); if (!k.has(old.doc)) k.set(old.doc, changes(old.doc, f.doc)); return k.get(old.doc); }
const words = l => l.map(([t, k], i) => [i > 0 && ' ', k === 'new' ? h('ins', {}, t) : k === 'gone' ? h('del', {}, t) : t]);
const KINDS = [['fresh', 'New sentences', 'Nothing like them stands in the report before.'], ['gone', 'Sentences that are gone', 'They stood in the report before, and nothing like them stands in this one.'], ['reworded', 'Reworded', 'Bold words are new, struck ones are gone.'], ['numbers', 'The same words with other numbers or dates', 'Bold ones are of this report, struck ones of the report before.']];
function since(f, old, l) {
  const c = compared(f, old), body = h('div', { class: 'folds' }), find = x => !seen.only || !l.length || search({ blocks: [{ s: `${x.s} ${x.was || ''}`, row: false }] }, { phrases: l, max: 0, need: '' }).length > 0, box = h('input', { type: 'checkbox', checked: seen.only, disabled: !l.length, onchange: () => { seen.only = box.checked; put(); } });
  const kind = ([k, title, text]) => {
    const got = c[k].filter(find), inside = h('div', {}), write = () => { const most = seen.all.has(k) ? got.length : 12; fill(inside, h('p', {}, text), got.slice(0, most).map(x => h('div', { class: 'gone', tabindex: -1 }, h('p', {}, x.was ? words(differ(x.was, x.s)) : x.s), x.head && h('small', {}, x.head))), got.length > most && h('button', { class: 'btn', type: 'button', onclick: () => { seen.all.add(k); write(); inside.children[most + 1].focus({ preventScroll: true }); } }, `Show all ${nf(got.length)}`)); };
    const d = h('details', { open: seen.open.has(k), ontoggle: () => { seen.open[d.open ? 'add' : 'delete'](k); if (d.open && !inside.childNodes.length) write(); } }, h('summary', {}, `${title} (${nf(got.length)})`), inside); if (d.open) write(); return got.length > 0 && d;
  };
  const put = () => fill(body, KINDS.map(kind), KINDS.every(([k]) => !c[k].some(find)) && h('p', {}, seen.only && l.length ? 'No sentence with the phrase changed.' : 'No sentence changed.')); put();
  return h('section', { class: 'part', id: 'since' }, h('div', {}, h('h2', { tabindex: -1 }, `What changed in the text since ${old.period}`), h('p', {}, `The text of both reports, held against each other. ${many(c.same, 'sentence')} of 40 characters or more ${c.same === 1 ? 'stands' : 'stand'} in both without a change. The numbers of the tables stand in a part of their own.`), !f.own && h('p', {}, 'The report of the quarter before is made up as well. ', h('button', { class: 'quiet', type: 'button', onclick: () => { at = files.indexOf(old); draw(); top(); } }, 'Look at it')),
    h('label', { class: 'check' }, box, 'Only sentences with the phrase'), h('button', { class: 'btn', type: 'button', onclick: () => download('filing-changes.csv', toCsv(changeTable(c)), 'text/csv') }, 'Save as a spreadsheet', h('span', { class: 'vh' }, ', the changes'))), body);
}
/** In its place when no earlier report of the company is open: the way to one, or to a later one that is. */
function alone(f) {
  const later = files.find(x => before(files, x) === f); if (!later && !(f.own && f.period)) return null;
  return h('section', { class: 'part', id: 'since' }, h('div', {}, h('h2', {}, 'What changed since the quarter before')), later ? h('div', {}, h('p', {}, `This is the earlier of the two reports. What changed stands in the one of ${later.period}.`), h('button', { class: 'btn', type: 'button', onclick: () => { at = files.indexOf(later); draw(); $('#since').scrollIntoView(); $('#since h2').focus({ preventScroll: true }); } }, 'Show what changed')) : h('div', {}, h('p', {}, 'Open the report of the quarter before as well, and this page shows which sentences are new, gone or reworded, what changed in the numbers since then, and its sales, profit and cash over time.'), h('button', { class: 'btn', type: 'button', onclick: () => { $('#begin').open = true; scrollTo(0, 0); $('#begin>summary').focus({ preventScroll: true }); } }, 'Open another filing')));
}

/** A part that opens. It stays as somebody left it while the phrase changes. */
function fold(id, title, kids, open) { const d = $('#' + id); d.hidden = !kids; if (!kids) return; $('summary', d).textContent = title; fill(d.lastElementChild, kids); if (open) d.open = true; }

/** Opens a subject further down and goes there. */
const goTo = id => { openSubject(id); draw(); const d = $(`#subject-${id}`); if (d) { d.scrollIntoView(); $('summary', d).focus({ preventScroll: true }); } };
/** The answer to a question, or what the report says to a sentence with numbers. The bare name of a line, such as "inventories", is looked for as a phrase and gets its number as well. */
/** Is the report wanted on one page? With a question for it, and for an own report also before the first question. */
const inShort = q => q?.id === 'all'; let greek = false, last = '';
function answer(q, f, w, over) {
  const box = $('#answer'), said = $('#phrase').value; if (isClaim(said)) { box.hidden = false; $('#tips').hidden = true; box.lang = 'en'; return fill(box, claimsBox(said, f.doc, named(f))); } const r = over || (q && reply(q, f.doc)), own = files.filter(x => x.own), show = Boolean(r) && (r.found || !q.bare) && !inShort(q); box.hidden = !show; $('#tips').hidden = show; box.lang = q?.el ? 'el' : 'en';
  fill(box, show && answerBox(q, r, { same: !over && own.length > 1 && r.found ? others(q, own) : [], open: goTo }), show && over && h('p', {}, h('button', { class: 'quiet', type: 'button', onclick: () => { showLine(w, over); draw(); const s = $('#time'); if (s) { s.scrollIntoView(); $('h2', s).focus({ preventScroll: true }); } } }, w.el ? 'Δες το σε διάγραμμα' : 'See it as a chart')));
}
if (/^el\b/i.test(navigator.language || '')) $('#tips button:last-of-type').textContent = 'Πόσα μετρητά έχει;'; for (const b of $$('#tips button')) b.addEventListener('click', () => { $('#phrase').value = b.textContent; draw(); });

const named = f => [f.name, f.period].filter(Boolean).join(', '), recheck = claimsForm($('#claims'), () => ({ doc: files[at].doc, name: named(files[at]), own: files[at].own }));
let was = new Map(), all = []; const save = h('button', { class: 'btn', type: 'button', onclick: () => download('filing-search.csv', toCsv(table(all)), 'text/csv') }, 'Save as a spreadsheet');
function draw() {
  const w = wantsTime($('#phrase').value, files[at].name), over = w && timeAnswer(w, family(files, files[at]), files[at].own), q = over ? w.q : asked($('#phrase').value, files[at].name), o = options(); if (q && !q.bare) o.phrases = lookFor(q, files[at].doc); const l = o.phrases; all = files.map(f => ({ ...f, hits: search(f.doc, o) })); const f = all[at], kept = f.hits.filter(x => !x.why), left = f.hits.filter(x => x.why), more = next(f.hits), other = near(f.doc, l), old = before(files, files[at]); was = lifted; lifted = new Map(); if (was.size) $('#sheet').className = '';
  const cut = partQuestion(f.doc); $('#parts').hidden = !cut; if (cut) $('#parts').textContent = cut; $('#hello').hidden = f.own; $('#mine').hidden = !f.own; $('#begin>summary').textContent = f.own ? 'Open another filing' : 'Open a filing'; $('#begin>summary').classList.toggle('primary', !f.own);
  if (f.own) fill($('#mine'), f.period && h('p', { class: 'eyebrow' }, `Period ended ${f.period}`), h('h1', { class: 'display', tabindex: -1 }, f.name), all.length > 1 && h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Company'), h('th', { class: 'r' }, 'Sentences'), h('th', { class: 'r' }, 'Kept'), h('th', {}, h('span', { class: 'vh' }, 'Remove')))), h('tbody', {}, all.map((x, i) => h('tr', {}, h('td', {}, h('button', { class: 'th', type: 'button', 'aria-label': [x.name, x.period].filter(Boolean).join(', '), 'aria-current': i === at || null, onclick: () => again($('#mine'), () => { at = i; draw(); }) }, x.name), x.period && h('small', {}, x.period)), h('td', { class: 'r' }, nf(x.hits.length)), h('td', { class: 'r' }, nf(x.hits.filter(y => !y.why).length)), h('td', { class: 'r' }, h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Remove ${[x.name, x.period].filter(Boolean).join(', ')}`, onclick: () => drop(i) }, h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: 'M7 7l10 10M17 7 7 17' })))))))));
  $('#told').textContent = q && !q.bare && !f.hits.length ? '' : l.length ? counted(f.hits, l) : 'Write a phrase to look for, several with commas between them, or a question.'; answer(q, f, w, over); $('#limit').hidden = !(f.own && more); if (more) { const n = left.filter(x => x.why === 'long').length; fill($('#limit'), `The limit of ${nf(o.max)} characters drops ${many(n, 'sentence')} with an amount. ${n === 1 ? 'It' : 'The shortest'} has ${nf(more.length)}. `, raise(more)); }
  const one = inShort(q) || (f.own && !$('#phrase').value.trim()); const said = $('#phrase').value; if (inShort(q) && !q.bare && said !== last) greek = q.el; last = said; $('#tips button').hidden = one;
  fill($('#sheet'), one ? briefBox(f.doc, { name: named(f), el: greek, own: f.own, old, fresh: () => compared(f, old).fresh, open: goTo, turn: () => { greek = !greek; draw(); $('.brief .over .quiet').focus({ preventScroll: true }); } }) : f.own ? [h('h2', { class: 'vh' }, 'Kept sentences'), kept.length ? some(kept, (x, i, p) => [x.head && x.head !== p?.head && place(x.head, p?.head), slip(x, l, i)]) : h('p', { class: 'empty' }, q && !q.bare && !f.hits.length ? 'No sentence to lift out for this question.' : !l.length ? 'Nothing to look for yet.' : f.hits.length ? 'The phrase is there, and no sentence passes the filter. Look at what was left out.' : 'Try fewer words, or another word for the same thing.')]
    : [h('p', { class: 'made-up' }, 'This filing is made up, and so is every number in it.'), sheet(f.doc, f.hits, other).map((x, i) => (x.head ? (x.head === f.name ? h('h2', {}, x.head) : i ? place(x.head) : h('p', {}, x.head)) : x.more ? h('p', { class: 'print' }, `${many(x.more, 'table row')} without the phrase. `, h('a', { href: '#figures' }, 'What changed in them')) : x.kept ? slip(x.kept, l, lifted.size) : printed(x, l)))]);
  fill($('#after'), kept.length > 0 && h('p', {}, 'Read each sentence before you use its number. A sentence with several amounts often names a total and its parts, and the same event can be told for a quarter in one place and for the year so far in another.')); save.hidden = !all.some(x => x.hits.length); (f.own ? $('.acts') : $('#after')).append(save);
  fold('left', `Left out by the filter (${nf(left.length)})`, left.length > 0 && some(left, x => passage(x, l)), !kept.length);
  fold('near', `The same words in another order (${nf(other.length)})`, other.length > 0 && [h('p', {}, 'These have every word of your phrase, but not the phrase. A filter by phrase never sees them.'), some(other, x => passage(x, l))], !f.hits.length);
  fold('limits', 'What each limit would keep', f.hits.some(x => x.why !== 'bare') && h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Longest sentence'), h('th', { class: 'r' }, 'Kept'))), h('tbody', {}, limits(f.hits).map(x => h('tr', {}, h('td', {}, x.max ? `under ${nf(x.max)} characters` : 'no limit', x.max === o.max && ' (now)'), h('td', { class: 'r' }, nf(x.kept)))))));
  $('#rest').hidden = !$$('#rest>details').some(d => !d.hidden);
  const figures = figuresBox(f.doc, old), time = timeBox(family(files, files[at]), f.own), ways = [['#subjects', 'what else it says'], time && ['#time', 'its numbers over time'], figures && ['#figures', 'what changed in the numbers'], old && ['#since', 'what changed in the text']].filter(Boolean); fill($('#more'), subjectsBox(f.doc, old), time, figures, old ? since(f, old, l) : alone(files[at]));
  recheck(); $('#ways').hidden = !f.own; fill($('#ways'), 'Further down: ', ways.map(([href, text], i) => [i > 0 && (i === ways.length - 1 ? ' and ' : ', '), h('a', { href }, text)]), '.');
}
const drop = i => again($('#mine'), () => { files.splice(i, 1); at = Math.max(0, Math.min(i < at ? at - 1 : at, files.length - 1)); draw(); });

$('#form').addEventListener('submit', e => { e.preventDefault(); draw(); }); for (const id of ['need', 'max']) $('#' + id).addEventListener('change', draw); let typing = 0; $('#phrase').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(draw, 250); });
$('#files').addEventListener('change', e => { open([...e.target.files]); e.target.value = ''; });
$('#pasted').addEventListener('submit', e => { e.preventDefault(); const t = $('#text'); if (!t.value.trim()) return toast('Paste the text of a filing first.'); clear(); const bad = put('Pasted text', t.value); if (bad) return toast(bad); t.value = $('#wrong').textContent = ''; draw(); top(); });
/** The list of the SEC with [ticker, number, name] of every listed company, the finder that Stock Trends uses and the shares in the order of how many funds hold them. It loads when somebody goes to the box. */
const data = name => import('../assets/lib/data.js').then(m => m.loadData(name)), held = () => Promise.all([data('funds/index.json'), import('../stock-trends/funds.js')]).then(([j, m]) => m.unpackFunds(j).shares).catch(() => []);
let firms = null; const list = () => (firms ||= Promise.all([data('stock-trends/tickers.json'), import('../stock-trends/same.js'), held()]).catch(() => { firms = null; return null; })); $('#ticker').addEventListener('focus', list);
$('#edgar').addEventListener('submit', async e => {
  const say = (...l) => { fill($('#firm'), l); }; e.preventDefault(); const typed = $('#ticker').value.trim(); if (!typed) return say('Write a company, a ticker such as TGT, or a CIK number.'); say('Looking it up …'); const known = /^\d{1,10}$/.test(typed) ? null : await list(), hit = known && known[1].companyOf(known[0], typed, known[1].placeOf(known[2])), t = hit ? String(hit[1]) : typed.toUpperCase();
  if (!hit && !/^[A-Z0-9.-]{1,10}$/.test(t)) return say(known ? `No listed company is called “${typed}”. Write its ticker or its CIK number.` : 'The list of companies did not load. Write a ticker, such as TGT, or a CIK number.');
  const url = safeUrl(`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${encodeURIComponent(t)}&type=10-Q&dateb=&owner=include&count=40`); say(hit ? `${hit[2]}, ${hit[0]}. ` : '', 'No new tab? ', h('a', { href: url, target: '_blank', rel: 'noopener' }, 'Open the list here'), '. For a whole year there are ', h('a', { href: safeUrl(url.replace('type=10-Q', 'type=10-K')), target: '_blank', rel: 'noopener' }, 'its yearly reports'), ', called 10-K.'); window.open(url, '_blank', 'noopener');
});
addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); }); addEventListener('drop', e => { if (e.dataTransfer?.files.length) { e.preventDefault(); open([...e.dataTransfer.files]); } });
/** Light or dark as the system has it, until somebody chooses. */
const KEY = 'filing-search:theme', root = document.documentElement, system = matchMedia('(prefers-color-scheme:light)'), look = t => { root.dataset.theme = t; $('#theme').setAttribute('aria-label', `Switch to the ${t === 'light' ? 'dark' : 'light'} theme`); $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim(); };
look(root.dataset.theme); $('#theme').addEventListener('click', () => { const t = root.dataset.theme === 'light' ? 'dark' : 'light'; look(t); try { localStorage.setItem(KEY, t); } catch { /* private window: lasts for this page */ } }); system.addEventListener('change', () => { try { if (localStorage.getItem(KEY)) return; } catch { /* no storage, no choice */ } look(system.matches ? 'light' : 'dark'); });
example(); draw();
