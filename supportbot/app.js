if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { dayOf as today } from '../assets/lib/day.js';
import { $, $$, download, h, fill, toast } from '../assets/lib/dom.js';
import { NO_ANSWER, SMALL_RULES, cut, passages, promptFor, smallPrompt, sums, trial } from './answer.js';
import { calendar, dayOf, days, orderOf } from './calendar.js';
import { chapters, sections, urlOf } from './docs.js';
import { EVERYDAY } from './everyday.js';
import { KINDS_IN_WORDS, facts, fold, lead } from './facts.js';
import { comparing, kindOf, signing } from './contract.js';
import { NOTES, TITLES, whole } from './whole.js';
import * as find from './find.js';
import { inEnglish, inGreek } from './greek.js';
import { COUNTED, HELD, PROJECT, TUNED } from './questions.js';
import { reply } from './reply.js';
import { asksFor, load, repoOf } from './repo.js';
import { stage } from './stage.js';

const out = $('#out'), box = $('#question'), form = $('#form'), show = $('#show'), told = $('#told'), pages = stage($('#stage')), nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, away = { rel: 'noopener' }, START = box.defaultValue;
let docs = null, fastapi = null, loading = null, kept = false, turn = 0, at = location.search;
/** Writes the question and its project into the address. `at` is what stands there, which tells Back from a link to another part of this page. A question after another one is a step of its own for Back. */
const put = said => { const s = new URLSearchParams(said).toString(), had = new URLSearchParams(location.search).get('q'); history[had && said.q && had !== said.q ? 'pushState' : 'replaceState'](null, '', location.pathname + (s && '?' + s) + (PAGES[location.hash.slice(1)] ? location.hash : '')); at = location.search; };
const busy = text => h('div', { class: 'answer row muted' }, h('span', { class: 'spin' }), ' ', text), breath = () => new Promise(r => setTimeout(r, 20));
/** The light over the answer: 'on' when a page answers, 'dim' for the nearest one, 'off' without any. */
const light = (kind, hits = []) => { show.dataset.light = kind; pages.light(hits); };
const wait = text => { light('off'); told.textContent = ''; fill(out, busy(text)); }, bad = text => { light('off'); told.textContent = ''; fill(out, h('div', { class: 'answer bad', role: 'alert' }, text)); };

/** The words of the question that a section speaks of, each with what stands there for it: the word itself, or others that mean the same. */
const heard = (asked, s) => { const has = new Set(s.blocks.filter(b => b.kind !== 'code').flatMap(b => find.words(b.text, docs.finder.whole))); return find.asks(asked).map(w => [w, has.has(w) ? [w] : docs.finder.same(w).filter(o => has.has(o))]).filter(x => x[1].length); };
const marked = (t, on) => { const l = []; let at = 0; for (const m of t.matchAll(find.WORD)) if (find.words(m[0], docs.finder.whole).some(w => on.has(w))) { l.push(t.slice(at, m.index), h('mark', {}, m[0])); at = m.index + m[0].length; } return [...l, t.slice(at)]; };
/** The layer behind the field has the same text, gives the field its height, and marks the words that the answer has. */
const echo = on => fill($('#ghost'), on ? marked(box.value, on) : box.value, '\u200b');
/** A line of text in which the names of code stand between backticks. */
const text = (s, on) => s.split(/(`[^`]+`)/).map((t, i) => (i % 2 ? h('code', {}, t.slice(1, -1)) : on ? marked(t, on) : t));
const draw = (blocks, on, numbers) => blocks.map(b => { if (b.kind === 'code') return h('pre', {}, b.text); const n = numbers?.get(b); return h('p', { class: b.kind === 'li' ? 'li' : null }, text(b.text, on), n && h('sup', {}, ` [${n}]`)); });
const link = (s, words = s.heading, more) => { const u = docs.link(s); return u ? h('a', { href: u, ...away, target: docs.local ? '_blank' : null }, text(words), more) : text(words); };
const leaf = s => s.page && !s.heading.startsWith(s.named) && `${s.named.toLowerCase()} ${s.page}`, where = s => [s.heading === s.title ? s.title : `${s.title} › ${s.heading}`, leaf(s)].filter(Boolean).join(', ');
/** One section: its text up to a point, the rest on request. A short one stands there large. */
const shown = (s, asked, numbers) => { const { first, rest } = cut(s.blocks), on = new Set(heard(asked, s).flatMap(x => x[1])); return [h('div', { class: 'doc part', style: `--n:${first.reduce((n, b) => n + b.text.length, 0)}` }, draw(first, on, numbers)), rest.length > 0 && h('details', {}, h('summary', {}, 'The rest of this section'), h('div', { class: 'doc' }, draw(rest, on)))]; };
/** The figure that a question asks for, with its sentence word for word and the place where that stands. The part below has the sentence as well, so a short part needs only the figure above it, and one that is hardly more than the sentence nothing at all. */
const figure = (items, s, asked) => { const all = s.blocks.reduce((n, b) => n + b.text.length, 0), long = all > 300, l = items.filter(x => x.kind !== 'text' || x.section !== s || all > 1.5 * x.text.length); return l.length > 0 && h('div', { class: 'fact' }, l.map(x => { const at = x.value ? x.text.indexOf(x.value) : -1, here = x.section === s; return h('div', {}, x.value && h('p', { class: 'value' }, x.value), (long || !here || !x.value || l.length > 1) && h('p', { class: x.value ? null : 'rule' }, at < 0 ? marked(x.text, new Set(find.asks(asked))) : [x.text.slice(0, at), h('mark', {}, x.value), x.text.slice(at + x.value.length)]), !here && h('p', { class: 'small muted' }, link(x.section, where(x.section))), x.kind === 'date' && toCalendar([{ ...x, values: [x.value] }], 'Save it for your calendar')); })); };
/** A button that saves the dates of some sentences as a file for the calendar, and what is left out of it. Nothing when none of them names a day that is still to come. */
const toCalendar = (items, words) => {
  const greek = inGreek(docs.finder.df), now = today(), order = orderOf((docs.facts ||= facts(docs.all)).find(x => x.kind === 'date')?.items || [], greek), { list, past, unclear } = days(items, { today: now, greek, order }); if (!list.length) return null; const every = list.some(x => x.each);
  return h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => download(`${docs.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'dates'}.ics`, calendar(list, { name: docs.name, today: now, where }), 'text/calendar') }, words || `Save ${list.length === 1 ? 'the date' : `${nf(list.length)} dates`} for your calendar`), h('span', { class: 'muted small' }, [every && 'What comes every month is put in for a year.', past > 0 && `${many(past, 'date')} in the past ${past === 1 ? 'is' : 'are'} left out.`, unclear > 0 && `${many(unclear, 'date')} without a clear day ${unclear === 1 ? 'is' : 'are'} left out.`].filter(Boolean).join(' ')));
};
const leads = () => h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: 'M8 16 16 8M9.5 8H16v6.5' }));

/** The words of a question as they were written, for the stems that the ranking works with. */
const written = (question, stems) => [...new Set((question.match(find.WORD) || []).filter(w => stems.includes(find.asks(w)[0])))];
const quoted = l => l.map(w => `“${w}”`).join(l.length === 2 ? ' and ' : ', ');
/** How much there is to look through, in words. A single file is told by its parts. */
const amount = d => (d.count > 1 ? many(d.count, d.local ? 'file' : 'page') : many(d.n, 'part'));
/** The line over the sheets. A screen reader hears the heading of the answer with it. */
const tell = (line, s) => fill(told, line, s && h('span', { class: 'vh' }, ` ${s.heading.replace(/`/g, '')}`));

/** A question about all of a document, such as "what is this about?": a list of its own sentences. */
function overall(r, asked) {
  const greek = inGreek(docs.finder.df), place = s => (docs.count > 1 ? where(s) : s.heading !== s.title && s.heading), first = r.of === 'about';
  echo(new Set()); light(r.total ? 'on' : 'off'); tell(''); const row = x => { const at = x.value ? x.text.indexOf(x.value) : -1, over = place(x.section); return h('li', {}, x.value && at < 0 && [h('b', {}, x.value), '. '], at < 0 ? x.text : [x.text.slice(0, at), h('b', {}, x.value), x.text.slice(at + x.value.length)], over && over !== x.value && over !== x.text && h('span', { class: 'small muted' }, ' ', link(x.section, over))); };
  fill(out, h('article', { class: 'answer whole' }, h('h2', {}, TITLES.en[r.of]), r.total > 0 ? h('ul', { lang: greek ? 'el' : null }, r.items.map(row)) : h('p', {}, NOTES.en.none), r.total > r.items.length && h('p', { class: 'muted small' }, NOTES.en.more(nf(r.total - r.items.length))), r.of === 'dates' && toCalendar(r.items.map(x => ({ ...x, values: x.value.split(', ') }))), r.total > 0 && h('p', { class: 'muted small' }, first ? NOTES.en.first : NOTES.en.form)),
    r.total > 0 && h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => copy(promptFor(docs.name, asked, r.items.slice(0, 12).map(x => ({ section: x.section, more: [], code: null })).filter((x, i, l) => l.findIndex(y => y.section === x.section) === i), docs.link)) }, 'Copy it for Claude'), h('span', { class: 'muted small' }, 'with these passages and the rule to use nothing else')));
}
/** An answer that was counted from the rows of a table. */
function counted(r) { echo(new Set()); light(r.op === 'unknown' ? 'off' : 'on'); tell(''); fill(out, docs.grid.tableAnswer(r, { ask: own, copy, today: today(), text: docs.sheets ? null : () => { answer(false, true); up(); } })); }
/** Asks the files that are open. */
const own = q => { box.value = q; answer(); up(); };
/** `example` is the first question, which nobody asked: it leaves the address alone and says what FastAPI is. `inText` passes over the tables. */
function answer(example = false, inText = false) {
  const question = box.value.trim().slice(0, 300), mine = ++turn; if (!docs || !question) return; const grid = docs.tables?.length > 0 && !inText && docs.grid.askTables(question, docs.tables, today()); if (grid && (grid.op !== 'unknown' ? docs.sheets || !grid.lost.length : docs.sheets)) return counted(grid); if (docs.sheets && !inText && /about|overview|αφορ|περιεχ|τι ειναι|τι εχει/.test(question.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())) return overview(); if (beside() && comparing(question)) { location.hash = '#side'; return overview(); } if (docs.local && !docs.sheets && signing(question)) { const f = paper(question); if (f) return signs(f, /\p{Script=Greek}/u.test(question)); } const sum = docs.local && whole(question, docs.all); if (sum) return overall(sum, question); const english = inGreek(docs.finder.df) ? null : inEnglish(question), asked = english ?? question, found = docs.finder.search(asked, 4), said = docs.local ? reply(question, docs.finder, found, asked) : [], hits = said.length ? lead(found, said[0].section) : found, known = docs.finder.covers(asked, hits), lost = written(asked, said.length ? said[0].missing : known.missing), c = { sure: said.length ? !lost.length : known.sure }; if (docs.sheets && !inText && !c.sure) return counted(docs.grid.missed(question, docs.tables));
  if (!docs.local && !example) put(docs.repo ? { repo: docs.repo, q: question } : { q: question });
  echo(new Set([hits[0]?.section, hits[0]?.code].filter(Boolean).flatMap(x => heard(asked, x).map(w => w[0])))); light(!hits.length ? 'off' : c.sure ? 'on' : 'dim', hits); if (!hits.length) { tell(docs.finder.sections.length === 1 ? 'It has no word of this question.' : `None of the ${amount(docs)} has a word of this question.`); return fill(out, h('article', { class: 'answer' }, h('h2', {}, NO_ANSWER), h('p', { class: 'muted' }, /[a-z]/i.test(question) || inGreek(docs.finder.df) ? 'Try other words, or ask another document.' : 'The documentation is in English. Ask in English as well.'))); }
  tell(docs.n < 2 ? '' : !c.sure ? `Nothing fits well. This is the nearest of ${amount(docs)}.` : example ? `FastAPI is a toolkit for programmers. Of its ${amount(docs)}, this one fits best.` : `Of ${amount(docs)}, this one fits best.`, hits[0].section);
  const [best, ...others] = hits, list = passages(hits.slice(0, 3), docs.link), numbers = new Map(list.map(x => [x.block, x.n])), s = best.section, also = best.more.filter(x => x !== best.code), over = [s.heading !== s.title && s.title, docs.local && s.path !== s.title && s.path, leaf(s)].filter(Boolean).join(', ');
  // Chrome keeps a language model on some devices. Only there does the part that writes with it have to be loaded.
  const own = h('div', { class: 'written', hidden: true }); if (c.sure && 'LanguageModel' in globalThis) import('../tsearch/writer.js').then(({ writer }) => { if (mine === turn) { own.hidden = false; own.append(writer({ rules: SMALL_RULES, prompt: smallPrompt(asked, list), list, more: question, live: () => mine === turn })); } }).catch(() => {});
  fill(out,
    h('article', { class: 'answer', lang: inGreek(docs.finder.df) ? 'el' : null }, !c.sure && h('p', { class: 'unsure' }, said.length ? h('b', {}, `The nearest part does not speak of ${quoted(lost)}.`) : h('b', {}, NO_ANSWER), said.length ? ' This is what it says.' : lost.length ? ` The nearest page does not speak of ${quoted(lost)}. It is below, in case it helps.` : ' The nearest page is below, in case it helps.'), english && h('p', { class: 'muted small' }, `This documentation is in English, so these words were searched: ${english}.`), said.length > 0 && figure(said, s, asked), own,
      over && h('p', { class: 'over' }, text(over)), h('h2', {}, link(s, s.heading, leads())), shown(s, asked, numbers),
      best.code && [h('h3', {}, link(best.code)), shown(best.code, asked, numbers)],
      also.length > 0 && h('p', { class: 'small muted' }, 'On the same page: ', also.map((x, i) => [i > 0 && ', ', link(x)]))),
    h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => copy(promptFor(docs.name, question, hits.slice(0, 3), docs.link)) }, 'Copy it for Claude'), h('span', { class: 'muted small' }, 'with these passages and the rule to use nothing else')),
    others.length > 0 && h('section', { class: 'others' }, h('h3', {}, 'Other pages that may help'), others.map(x => h('details', {}, h('summary', {}, h('span', {}, text(where(x.section)))), h('div', {}, docs.link(x.section) && h('p', { class: 'small' }, link(x.section, 'Open the page')), shown(x.section, asked, numbers), x.code && [h('h4', {}, link(x.code)), shown(x.code, asked, numbers)])))),
    h('p', { class: 'muted small' }, `Word for word from ${docs.about}${docs === fastapi ? `, ${amount(docs)} in ${many(docs.n, 'section')}` : ''}. The words of the question decide which part is shown. That happens in this browser, and the question is not sent anywhere.`));
}
/** What a document says in figures, for whoever has just opened it: a fold for each kind, every line word for word with its place. */
const ROWS = 40;
const inside = d => {
  const l = d.facts ||= facts(d.all), place = s => [d.count > 1 ? where(s) : s.heading !== s.title && s.heading, d.count < 2 && leaf(s)].filter(Boolean).join(', '); if (!l.length) return null;
  const list = () => [`# ${d.name}: periods, dates, amounts and rules`, ...l.flatMap(({ kind, items }) => ['', `## ${KINDS_IN_WORDS[kind]}`, '', ...items.map(x => `- ${x.values.length ? `**${x.values.join(', ')}**: ` : ''}${x.text}${place(x.section) ? ` (${place(x.section)})` : ''}`)])].join('\n').replace(/`/g, '');
  const row = x => { let from = 0; const said = x.values.map(v => { const at = x.text.indexOf(v, from), l = [x.text.slice(from, at), h('b', {}, v)]; from = at + v.length; return l; }); return h('li', {}, said, x.text.slice(from), place(x.section) && h('span', { class: 'small muted' }, ' ', link(x.section, place(x.section)))); };
  return h('section', { class: 'others inside' }, h('h3', {}, 'What it says'), l.map(({ kind, items }) => { const box = h('ul', {}); return h('details', { ontoggle: e => { if (e.target.open && !box.firstChild) box.append(...items.slice(0, ROWS).map(row), ...(items.length > ROWS ? [h('li', { class: 'muted' }, `${nf(items.length - ROWS)} more are in the copied list.`)] : [])); } }, h('summary', {}, h('span', {}, KINDS_IN_WORDS[kind], ' ', h('small', { class: 'muted' }, nf(items.length)))), h('div', { lang: inGreek(d.finder.df) ? 'el' : null }, box, kind === 'date' && toCalendar(items))); }), h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => copy(list(), 'Copied.') }, 'Copy it all as a list'), h('span', { class: 'muted small' }, 'Found by their form, so look at the document before you rely on it.')));
};
async function copy(t, done = 'Copied. Paste it into Claude.') { try { await navigator.clipboard.writeText(t); toast(done); } catch { fill($('#copied') || out.appendChild(h('div', { id: 'copied' })), h('label', { class: 'f' }, 'The browser did not allow copying. Take it from here:', h('textarea', { rows: 10, readonly: true, value: t }))); } }

// ---------- how good is it ----------
const place = n => (n === null ? '' : n === 1 ? 'first' : n ? `${n}${n === 2 ? 'nd' : 'rd'}` : 'not in three');
/** One sheet for each question, the good ones first: pink for the right page in first place, a line around it for the second and third, grey for none. */
const tally = (name, l) => { const top = l.filter(n => n === 1).length, three = l.filter(Boolean).length; return h('div', { class: 'tally' }, h('h3', {}, name), h('div', { 'aria-hidden': 'true' }, l.map((_, i) => h('i', { class: i < top ? 'hit' : i < three ? 'near' : null }))), h('p', {}, h('b', {}, `${top} of ${l.length}`), ` in first place, ${three} among the first three`)); };
let tested = false;
async function test(page) {
  if (tested) return; const top = h('header', { class: 'hello' }, h('h1', { tabindex: -1 }, 'How good ', h('i', {}, 'is it?')), h('p', { class: 'sub' }, `${PROJECT.length + TUNED.length + HELD.length} questions in a user’s words, each with the page of FastAPI’s documentation that holds the answer, chosen by hand. They run in your browser each time this page opens.`)); fill(page, top, busy('Asking the questions')); await breath();
  const d = await first(), one = new find.First(d.raw.pages), sets = [['Never looked at while the ranking was made', HELD], ['The eight that the project began with', PROJECT], ['Used to make the ranking', TUNED]].map(([name, l]) => ({ name, l: trial(l, d.finder, one, find) })), held = sums(sets[0].l), kept = sets[0].l.filter(x => x.want);
  const at = path => h('a', { href: urlOf({ path }, d.raw), ...away }, path.replace(/\.md$/, ''));
  fill(page, top, h('section', { class: 'band' }, h('div', {}, h('h2', {}, 'Is the right page first?'), h('p', {}, `Only the ${held.asked} questions that were kept aside until the ranking was done count here.`)), h('div', { class: 'stack' }, tally('A plain keyword search, the first version', kept.map(x => x.first)), tally('Now', kept.map(x => x.now)))),
    h('section', { class: 'band' }, h('div', {}, h('h2', {}, 'Does it know when it does not know?')), h('div', { class: 'stack' }, h('p', {}, `Of these ${held.asked}, ${held.silent} got “${NO_ANSWER}” although the page exists. For ${held.near} of them it is the nearest page, which is shown below that line. Of the ${held.none} questions there that the documentation cannot answer, ${held.talked === 0 ? 'none got' : many(held.talked, 'got', 'got')} an answer all the same.`), h('p', { class: 'muted small' }, `Some things were changed after the first count, which gave ${COUNTED[0]} and ${COUNTED[1]}: links no longer count as words, “two” also means several, a heading “What is …” answers such a question, a page about testing comes later unless the question is about tests, and a few more words are known to mean the same.`))),
    h('section', { class: 'band' }, h('div', {}, h('h2', {}, 'Every question'), h('p', {}, 'Press one to see its answer.')), h('div', { class: 'folds' }, sets.map(({ name, l }) => h('details', {}, h('summary', {}, h('span', {}, name, h('small', {}, many(l.length, 'question')))), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['Question', 'Now', 'Answered', 'First version', 'Right page'].map(t => h('th', {}, t)))), h('tbody', {}, l.map(x => h('tr', {}, h('td', {}, h('button', { class: 'linkish', type: 'button', onclick: () => ask(x.question) }, x.question)), h('td', {}, x.want ? h('span', { class: `tag ${x.now === 1 ? 'good' : x.now ? 'warn' : 'bad'}` }, place(x.now)) : ''), h('td', {}, x.sure === Boolean(x.want) ? (x.sure ? 'yes' : 'no, rightly') : h('span', { class: 'tag bad' }, x.sure ? 'yes, wrongly' : 'no')), h('td', {}, place(x.first)), h('td', { class: 'small' }, x.want ? at(x.want[0]) : 'the docs have none')))))))))),
    h('section', { class: 'band' }, h('div', {}, h('h2', {}, 'The first version')), h('p', { class: 'muted' }, 'It was a Python program, and Claude wrote the answers from the five sections that it found. Read by hand, of its eight answers two were full, three partial, two missing although the documentation has them, and one rightly said that it did not know. ', h('a', { href: 'https://github.com/theoko/llm-app-build/tree/main/runs', ...away }, 'The recorded run'), '. This page has not been graded that way: it shows the documentation itself.'))); tested = true;
}

// ---------- which document ----------
/** The top of the answer in sight: beside the question, or on a phone under it. */
const up = () => { if (matchMedia('(max-width:999px)').matches) { box.blur(); form.scrollIntoView(); } else scrollTo(0, 0); };
const failed = e => bad(`The documentation did not load: ${e.message}. Try again in a while.`);
function ask(q) { box.value = q; (async () => { if (docs !== fastapi || !docs) use(await first()); if (PAGES[location.hash.slice(1)]) { history.pushState(null, '', location.pathname); here(true); } answer(); up(); })().catch(failed); }
const made = (raw, more, all = sections(raw.pages, raw.code)) => ({ raw, all, count: raw.pages?.length, finder: new find.Finder(all, more.local ? EVERYDAY : []), n: all.length, ...more });
/** The documentation of FastAPI, fetched once. After a failure the next question tries it again. */
const first = () => (loading ||= (async () => { const r = await fetch(new URL('../assets/vendor/fastapi-docs/docs.json', import.meta.url), { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`the server answered ${r.status}`); const raw = await r.json(); return (fastapi = made(raw, { name: 'FastAPI', link: s => urlOf(s, raw), about: `the documentation of FastAPI, version ${raw.commit.slice(0, 7)}, MIT License`, licence: { note: 'Written by Sebastián Ramírez and contributors, MIT License.', file: new URL('../assets/vendor/fastapi-docs/LICENSE', import.meta.url) } })); })().catch(e => { loading = null; throw e; }));
function use(d) {
  docs = d; pages.show(d.all); const own = d !== fastapi; $('#examples').hidden = $('#more').hidden = own; $('#which').hidden = !own; fill($('#which')); if (own) fill($('#which'), h('b', {}, d.name), d.sheets && d.count === 1 ? `, ${many(d.tables.reduce((n, t) => n + t.n, 0), 'row')}` : `, ${many(d.count, d.local ? 'file' : 'page')} in ${many(d.n, 'section')}`, d.note && `. ${d.note}`, d.local && ['. ', h('button', { class: 'linkish', type: 'button', onclick: () => { box.value = ''; ready(true); up(); } }, 'What it says'), ' · ', against()]);
  $('#back').setAttribute('aria-pressed', !own); for (const [id, on] of [['#files', d.local && !d.folder], ['#dir', d.folder]]) $(id).parentNode.classList.toggle('on', Boolean(on)); $('#project').classList.toggle('on', Boolean(d.repo));
}
async function repository(input, folder = '') {
  const r = repoOf(input); if (!r) return toast('Write owner/name, such as pallets/flask, or paste its address on GitHub.'); if (folder) r.folder = folder.replace(/^\/+|\/+$/g, ''); const name = `${r.owner}/${r.repo}`, mine = ++turn;
  try {
    wait(`Reading ${name}`); const got = await load(r, { signal: AbortSignal.timeout(120000), said: (n, of) => mine === turn && wait(`Reading ${name}: ${nf(n)} of ${nf(of)} files`) }); if (mine !== turn) return; wait('Sorting what was read'); await breath(); const raw = { pages: got.pages, source: `https://github.com/${name}`, commit: r.ref };
    use(made(raw, { name, repo: [name, r.ref !== 'HEAD' ? `tree/${r.ref}` : '', r.folder].filter(Boolean).join('/'), link: s => urlOf(s, raw), about: `the documentation of ${name} on GitHub, read just now`, note: [got.left && `${nf(got.left)} more files were left out, so give a folder to narrow it down`, got.failed && `${many(got.failed, 'file')} did not load`, got.partial && 'GitHub gave only a part of the list of files'].filter(Boolean).join('. ') }, chapters(sections(raw.pages)))); return true;
  } catch (e) { if (mine === turn) bad(`${name} was not read: ${e.name === 'TimeoutError' ? 'it took too long' : e.message}.`); }
}
/** `fresh` is a document that somebody has just chosen: the old question goes, unless it was asked while the document was still being read. */
const ready = fresh => { if (fresh) put(docs.repo ? { repo: docs.repo } : {}); if (fresh && !kept) box.value = ''; kept = false; if (box.value.trim()) return answer(); overview(); };
/** What was read, before the first question: how much it is, the columns of its tables and what it says in figures. */
const overview = () => { light('off'); echo(); tell(docs.n < 2 || docs.sheets ? '' : `These are the ${amount(docs)}.`); fill(out, h('div', { class: 'answer' }, h('h2', {}, docs.count === 1 || !docs.local ? `${docs.name} is read.` : `${nf(docs.count)} files are read.`), h('p', { class: 'muted' }, `Ask something about ${docs.count === 1 || !docs.local ? 'it' : 'them'}.`))); if (docs.local) { const papers = docs.sheets ? [] : contracts(); if (papers.length) $('.answer', out).append(h('p', {}, papers.length > 1 ? `${nf(papers.length)} of them read like ${papers.every(f => f.kind === 'quote') ? 'quotes' : 'contracts'}. ` : `It reads like a ${papers[0].kind === 'quote' ? 'quote' : 'contract'}. `, 'See what to look at twice, what is missing and what to ask.'), h('div', { class: 'row' }, papers.slice(0, 6).map(f => h('button', { class: 'btn sm', type: 'button', onclick: () => { signs(f); up(); } }, papers.length > 1 ? f.name : f.kind === 'quote' ? 'Before you accept it' : 'Before you sign it')))); if (beside()) $('.answer', out).append(h('div', { class: 'row' }, h('a', { class: 'btn sm', href: '#side' }, 'Put them side by side'), docs.count === 2 && against('btn sm'))); if (docs.tables?.length) out.append(docs.grid.tableAbout(docs.tables, { ask: own, today: today() })); const mine = turn, l = !docs.sheets && inside(docs); if (l && mine === turn) out.append(l); } box.focus(); };

form.addEventListener('submit', e => { e.preventDefault(); if (!box.value.trim()) return toast('Write a question.'); if ($('.spin', out)) { kept = true; return toast('Still reading. Your question is answered as soon as that is done.'); } if (!docs) return ask(box.value); answer(); up(); });
box.addEventListener('input', () => echo()); box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
// Whoever comes into the field wants to ask something else: what stands there is chosen, so that typing replaces it.
box.addEventListener('focus', () => setTimeout(() => box.select()));
// Firefox keeps what was chosen before, and takes a press on chosen words for a new place of the cursor.
box.addEventListener('mousedown', () => { if (document.activeElement !== box) box.setSelectionRange(0, 0); });
$('#eight').append(...PROJECT.map(([q]) => h('button', { class: 'linkish', type: 'button', onclick: () => ask(q) }, q))); for (const b of $$('[data-q]')) b.addEventListener('click', () => ask(b.textContent));
$('#project').addEventListener('click', e => { const f = $('#github'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden); if (!f.hidden) $('#repo').focus(); });
$('#github').addEventListener('submit', async e => { e.preventDefault(); if (await repository($('#repo').value, $('#folder').value)) { $('#github').hidden = true; $('#project').setAttribute('aria-expanded', false); ready(true); } });
let opened = new Map();
/** The way to a comparison: of the two files that are open, or of the one that is open with another version of it, which is chosen now. */
const against = (look = 'linkish') => {
  if (docs.count === 2) return h('button', { class: look, type: 'button', onclick: () => { const [a, b] = [...new Set(docs.all.map(s => s.path))].map(p => file(p, docs.all.filter(s => s.path === p), opened.get(p)?.file.lastModified)); compared(a, b); } }, 'Compare the two'); if (docs.count !== 1) return null;
  const pick = h('input', { class: 'vh', type: 'file', accept: $('#files').accept, tabindex: -1, 'aria-hidden': 'true', onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const now = ++turn, had = docs; wait(`Reading ${f.name}`); up(); try { const { read } = await import('./own.js'), all = await read(f.name, new Uint8Array(await f.arrayBuffer())); if (now === turn && docs === had) compared(file(had.all[0].path, had.all, opened.get(had.all[0].path)?.file.lastModified), file(f.name, all, f.lastModified)); } catch (x) { if (now === turn) bad(`${f.name} was not read: ${x.message}`); } } });
  return [h('button', { class: look, type: 'button', onclick: () => pick.click() }, 'Compare with another version'), pick];
};
const file = (path, all, at = 0) => ({ name: path.split('/').pop(), all, at, el: inGreek(new Map(all.flatMap(s => s.blocks.flatMap(b => find.words(b.text))).map(w => [w, 1]))) });
/** The file that was changed last is taken for the newer version, and of two from the same moment the one whose name comes later. Two of the same name are told apart by that. */
async function compared(a, b) {
  const now = ++turn, bare = x => x.name.replace(/\.\w+$/, ''), [old, late] = (Math.abs(a.at - b.at) < 2000 ? bare(a).localeCompare(bare(b), 'en', { numeric: true }) : a.at - b.at) > 0 ? [b, a] : [a, b]; if (old.name === late.name) { old.name += ' (older)'; late.name += ' (newer)'; } wait('Comparing the two'); up(); await breath(); const { versionsPage } = await import('./versions-page.js'); if (now !== turn) return;
  versionsPage(out, old, late, { copy, where: s => [s.heading !== s.title && s.heading, leaf(s)].filter(Boolean).join(', '), back: () => { box.value = ''; ready(true); up(); } }); $('.answer', out).focus({ preventScroll: true });
}
/** The files that read like a contract, the one that does most first. */
const contracts = () => (docs.papers ||= [...new Set(docs.all.map(s => s.path))].slice(0, 60).map(p => ({ ...file(p, docs.all.filter(s => s.path === p)), path: p })).map(f => ({ ...f, greek: f.el, ...kindOf(f.all) })).filter(f => f.like).sort((a, b) => b.sure - a.sure));
/** The contract that a question about signing means: the one that it names, or the first. When nothing reads like one, a single file is taken only if the question speaks of a contract. */
function paper(question) {
  const l = contracts(), q = fold(question); if (l.length) return l.find(f => fold(f.name).split(/[^\p{L}\p{N}]+/u).some(w => w.length > 3 && !/^(?:contract|agreement|pdf|docx)$/.test(w) && q.includes(w))) || l[0];
  const paths = new Set(docs.all.map(s => s.path)); return paths.size === 1 && /\b(?:sign|contract|lease|agreement)|υπογρα|συμβολαι|συμφωνητικ|συμβασ|μισθωτηρι/.test(q) ? (f => ({ ...f, greek: f.el, ...kindOf(f.all) }))(file([...paths][0], docs.all)) : null;
}
/** A contract before it is signed. `el` says whether the page speaks Greek. */
async function signs(doc, el = doc.greek) {
  const now = ++turn; echo(new Set()); light('on'); tell(''); const { contractPage } = await import('./contract-page.js'); if (now !== turn) return;
  contractPage(out, doc, { el, copy, today: today(), where: s => (s.page ? leaf(s) : ''), dates: list => download(`${doc.name.replace(/\.\w+$/, '')}.ics`, calendar(list, { name: doc.name, today: today() }), 'text/calendar'), back: () => { box.value = ''; ready(true); up(); } }); $('.answer', out).focus({ preventScroll: true });
}
/** A PDF of the visitor can be opened at the page that answers. Other files are only shown as text: a web page of theirs must not run as a part of this site. */
const sheet = s => { const f = opened.get(s.path); if (!f || !s.page || !/\.pdf$/i.test(s.path)) return ''; f.url ||= URL.createObjectURL(new Blob([f.file], { type: 'application/pdf' })); return `${f.url}#page=${s.page}`; };
async function mine(e) { const l = [...e.target.files]; e.target.value = ''; if (l.length) await opens(l); }
/** Reads the files that somebody chose, or the made-up one. `words` are said beside their name. */
async function opens(files, words = '') {
  const l = files.map(file => ({ file, path: file.webkitRelativePath || file.name, size: file.size, bytes: async () => new Uint8Array(await file.arrayBuffer()) })), folder = l[0]?.path.includes('/') ? l[0].path.split('/')[0] : '', now = ++turn; wait('Reading your files'); up();
  try {
    const { TABLES, readAll } = await import('./own.js'), got = await readAll(l, { said: (n, of) => now === turn && wait(`Reading your files: ${nf(n)} of ${nf(of)}`) }); if (now !== turn) return; const why = got.bad.map(x => `${x.path}: ${x.why}`); if (!got.all.length) return bad(why.length ? `No text could be read. ${why.slice(0, 3).join(' ')}` : 'There is no document among these files.');
    for (const f of opened.values()) if (f.url) URL.revokeObjectURL(f.url); opened = new Map(l.map(f => [f.path, f]));
    const grid = got.tables.length ? await import('./table-box.js') : null; if (now !== turn) return; const sheets = grid && got.all.every(s => TABLES.test(s.path)) && new Set(got.all.map(s => s.path)).size === got.count, title = sheets ? got.all[0].path.split('/').pop() : got.all[0].title;
    use(made({}, { tables: got.tables, grid, sheets, name: got.count === 1 ? title : folder || 'Your files', count: got.count, local: true, folder, link: sheet, about: 'your files, which stay on this device', saved: got.count === 1 ? title : folder || 'the files', note: [words, got.left && `${many(got.left, 'more file')} left out, because there are too many`, why.length > 0 && `Not read: ${why.slice(0, 5).join(' ')}${why.length > 5 ? ` And ${why.length - 5} more.` : ''}`].filter(Boolean).join('. ') }, got.all)); ready(true);
  } catch (x) { if (now === turn) bad(`Your files were not read: ${x.message}.`); }
}
for (const id of ['files', 'dir']) $('#' + id).addEventListener('change', mine); $('#open').addEventListener('click', () => $('#files').click());
$('#made-up').addEventListener('click', async () => { try { const { NAME, example } = await import('./table-example.js'); await opens([new File([example()], NAME, { type: 'text/csv' })], 'These sales are made up, to try it with'); } catch (x) { failed(x); } });
$('#lease').addEventListener('click', async () => { try { const { NAME, example } = await import('./contract-example.js'); kept = false; await opens([new File([example()], NAME, { type: 'text/markdown' })], 'This lease is made up, to try it with'); const l = contracts(); if (l.length) signs(l[0]); } catch (x) { failed(x); } });
$('#back').addEventListener('click', () => first().then(d => { use(d); box.value = START; put({}); answer(true); }, failed));

// ---------- pages, light and dark ----------
const connect = async page => { const { claudePage } = await import('./claude-page.js'); claudePage(page, async () => (await first()).raw, () => box.value.trim().slice(0, 300) || START); };
const take = async page => { if (docs && page.of === docs) return; if (!docs) { fill(page, busy('Loading the documentation')); await began; if (!docs) use(await first()); } const d = docs, { takePage } = await import('./take-page.js'); takePage(page, { name: d.name, tables: Boolean(d.tables?.length), about: d.saved || d.about.replace(', read just now', ''), all: d.all, link: d.link, greek: inGreek(d.finder.df), everyday: Boolean(d.local), repo: d.repo, licence: d.licence, questions: d === fastapi ? PROJECT.slice(0, 3).map(x => x[0]) : [] }); page.of = d; };
/** The open files as papers for the page that puts them side by side, or none when there are too many or too few. */
const beside = () => (docs?.local && !docs.sheets && docs.count > 1 && docs.count < 7 ? docs : null);
const apart = async page => { const d = beside(); if (page.of && (!d || page.of === d)) return; const { paper, sidePage } = await import('./side-page.js'); page.of = d || 'none'; sidePage(page, { papers: d ? [...new Set(d.all.map(s => s.path))].map(p => paper(p, d.all.filter(s => s.path === p))) : [], accept: $('#files').accept, copy, save: download, where: s => leaf(s) || '', today: today() }); };
const PAGES = { __proto__: null, take, side: apart, connect, results: test };
let open = '';
/** Shows the page that the address names. What stands on the others stays there. */
async function here(moved = false) {
  const name = location.hash.slice(1), at = PAGES[name] ? name : 'ask', page = $(`[data-page=${at}]`); if (at === open) return; open = at; for (const s of $$('[data-page]')) s.hidden = s !== page; for (const a of $$('#links a')) if (a.hash === `#${at}`) { a.setAttribute('aria-current', 'page'); a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 40; } else a.removeAttribute('aria-current');
  if (moved) scrollTo(0, 0); try { await PAGES[at]?.(page); } catch (e) { fill(page, h('p', { class: 'note bad', role: 'alert' }, `This part did not load: ${e.message}. Try again in a while.`)); } if (moved) $('h1', page)?.focus({ preventScroll: true });
}
const root = document.documentElement, system = matchMedia('(prefers-color-scheme:light)'), look = t => { root.dataset.theme = t; $('#theme').setAttribute('aria-label', `Switch to the ${t === 'light' ? 'dark' : 'light'} theme`); $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim(); pages.draw(); };
look(root.dataset.theme); $('#theme').addEventListener('click', () => { const t = root.dataset.theme === 'light' ? 'dark' : 'light'; look(t); try { localStorage.setItem('supportbot:theme', t); } catch { /* private window: lasts for this page */ } }); system.addEventListener('change', () => { try { if (localStorage.getItem('supportbot:theme')) return; } catch { /* no storage, no choice */ } look(system.matches ? 'light' : 'dark'); });

const q = new URLSearchParams(location.search); // Whoever was quicker than this page keeps the words.
const early = box.value === START ? '' : box.value; box.value = (q.get('q') || '').slice(0, 300) || early || (q.get('repo') ? '' : START); echo();
const began = (async () => { try { if (q.get('repo') && await repository(q.get('repo').slice(0, 200))) return ready(); use(await first()); if ($('.answer.bad')) return; box.value ||= START; answer(!q.get('q') && !kept); kept = false; } catch (e) { failed(e); } })();
for (const e of ['hashchange', 'popstate']) addEventListener(e, () => here(true)); here();
// Back and Forward bring the question that the address names, and its document. What the visitor's own files answer is in no address.
addEventListener('popstate', () => {
  const to = docs && !docs.local && asksFor(location.search, at, docs.repo, START); at = location.search; if (to?.load) return location.reload();
  if (to && to.q !== box.value.trim()) { box.value = to.q; answer(to.example); }
});
