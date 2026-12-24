import { $, h, fill, toast } from '../assets/lib/dom.js';
import { NO_ANSWER, SMALL_RULES, cut, passages, promptFor, smallPrompt, sums, trial } from './answer.js';
import { chapters, sections, urlOf } from './docs.js';
import { EVERYDAY } from './everyday.js';
import * as find from './find.js';
import { inEnglish, inGreek } from './greek.js';
import { COUNTED, HELD, PROJECT, TUNED } from './questions.js';
import { load, repoOf } from './repo.js';

const out = $('#out'), box = $('#question'), nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, away = { rel: 'noopener' }, FASTAPI = 'FastAPI', START = PROJECT[3][0];
let docs = null, fastapi = null, turn = 0;
const wait = text => fill(out, h('div', { class: 'row muted' }, h('span', { class: 'spin' }), ' ', text)), bad = text => fill(out, h('div', { class: 'note bad' }, text)), breath = () => new Promise(r => setTimeout(r, 20));

/** A line of text in which the names of code stand between backticks. */
const text = s => s.split(/(`[^`]+`)/).map((t, i) => (i % 2 ? h('code', {}, t.slice(1, -1)) : t));
const draw = (blocks, numbers) => blocks.map(b => { if (b.kind === 'code') return h('pre', {}, b.text); const n = numbers?.get(b); return h('p', { class: b.kind === 'li' ? 'li' : null }, text(b.text), n && h('sup', { class: 'muted' }, ` [${n}]`)); });
const link = (s, words = s.heading) => { const u = docs.link(s); return u ? h('a', { href: u, ...away, target: docs.local ? '_blank' : null }, text(words)) : text(words); };
const where = s => `${s.heading === s.title ? s.title : `${s.title} › ${s.heading}`}${s.page && !s.heading.startsWith(s.named) ? `, ${s.named.toLowerCase()} ${s.page}` : ''}`;
/** One section: its text up to a point, the rest on request. */
const shown = (s, numbers) => { const { first, rest } = cut(s.blocks); return [draw(first, numbers), rest.length > 0 && h('details', {}, h('summary', {}, 'The rest of this section'), h('div', { class: 'stack doc' }, draw(rest)))]; };

/** The words of a question as they were written, for the stems that the ranking works with. */
const written = (question, stems) => [...new Set((question.match(find.WORD) || []).filter(w => stems.includes(find.asks(w)[0])))];
const quoted = l => l.map(w => `“${w}”`).join(l.length === 2 ? ' and ' : ', ');

function answer() {
  const question = box.value.trim().slice(0, 300), mine = ++turn; if (!docs || !question) return; const english = inGreek(docs.finder.df) ? null : inEnglish(question), asked = english ?? question, hits = docs.finder.search(asked, 4), c = docs.finder.covers(asked, hits), lost = written(asked, c.missing);
  const q = new URLSearchParams(docs.repo ? { repo: docs.repo, q: question } : { q: question }); if (!docs.local) history.replaceState(null, '', '?' + q);
  if (!hits.length) return fill(out, h('div', { class: 'panel stack' }, h('h2', {}, question), h('p', {}, NO_ANSWER), h('p', { class: 'muted small' }, /[a-z]/i.test(question) ? 'No page has a word of this question.' : 'The documentation is in English. Ask in English as well.')));
  const [best, ...others] = hits, list = passages(hits.slice(0, 3), docs.link), numbers = new Map(list.map(x => [x.block, x.n])), s = best.section, also = best.more.filter(x => x !== best.code);
  // Chrome keeps a language model on some devices. Only there does the part that writes with it have to be loaded.
  const own = h('div', { hidden: true }); if (c.sure && 'LanguageModel' in globalThis) import('../tsearch/writer.js').then(({ writer }) => { if (mine === turn) { own.hidden = false; own.append(writer({ rules: SMALL_RULES, prompt: smallPrompt(asked, list), list, more: question, live: () => mine === turn })); } }).catch(() => {});
  fill(out,
    h('article', { class: 'panel stack doc' }, h('h2', {}, question), english && h('p', { class: 'muted small' }, `This documentation is in English, so these words were searched: ${english}.`),
      !c.sure && h('div', { class: 'note' }, h('b', {}, NO_ANSWER), lost.length ? ` The nearest page does not speak of ${quoted(lost)}. It is below, in case it helps.` : ' The nearest page is below, in case it helps.'),
      own,
      h('h3', {}, link(s, where(s))), shown(s, numbers),
      best.code && [h('h3', {}, link(best.code, where(best.code))), shown(best.code, numbers)],
      also.length > 0 && h('p', { class: 'small muted' }, 'On the same page: ', also.map((x, i) => [i > 0 && ', ', link(x)])),
      h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => copy(promptFor(docs.name, question, hits.slice(0, 3), docs.link)) }, 'Copy the question with its sources'), h('span', { class: 'muted small' }, 'to paste into Claude, with the rules of the first version'))),
    others.length > 0 && [h('h3', {}, 'Other pages that may help'), others.map(x => h('details', { class: 'panel' }, h('summary', {}, h('span', {}, text(where(x.section)))), h('div', { class: 'stack doc', style: 'margin-top:10px' }, h('p', { class: 'small' }, link(x.section, 'Open the page')), shown(x.section, numbers), x.code && [h('h3', {}, link(x.code)), shown(x.code, numbers)])))],
    h('p', { class: 'muted small' }, `Word for word from ${docs.about}. Which section is shown is decided by the words of the question, in this browser. The question is not sent anywhere.`));
}
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copied. Paste it into Claude.'); } catch { fill($('#copied') || out.appendChild(h('div', { id: 'copied' })), h('label', { class: 'f' }, 'The browser did not allow copying. Take it from here:', h('textarea', { rows: 10, readonly: true, value: t }))); } }

const place = n => (n === null ? '' : n === 1 ? 'first' : n ? `${n}${n === 2 ? 'nd' : 'rd'}` : 'not in three'), metric = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
async function test() {
  turn++; wait('Asking the questions'); await breath(); const d = await first(), one = new find.First(d.raw.pages), sets = [['Never looked at while the ranking was made', HELD], ['The project’s own eight', PROJECT], ['Used to make the ranking', TUNED]].map(([name, l]) => ({ name, l: trial(l, d.finder, one, find) })), held = sums(sets[0].l), all = sums(sets.flatMap(x => x.l)); history.replaceState(null, '', location.pathname + '#results');
  const page = path => h('a', { href: urlOf({ path }, d.raw), ...away }, path.replace(/\.md$/, ''));
  fill(out, h('h2', {}, 'How often it finds the right page'), h('p', { class: 'muted' }, `${all.asked + all.none} questions in a user’s words, each with the page of FastAPI’s documentation that holds the answer, chosen by hand. The first version is the keyword search of episode 1. Both were run just now in your browser.`),
    h('dl', { class: 'metrics', style: 'margin:0' }, metric('Right page first, first version', `${held.firstTop} of ${held.asked}`), metric('Right page first, now', `${held.nowTop} of ${held.asked}`), metric('Among the first three, first version', `${held.firstThree} of ${held.asked}`), metric('Among the first three, now', `${held.nowThree} of ${held.asked}`)),
    h('p', { class: 'small muted' }, `These four count only the ${held.asked} questions that were kept aside until the ranking was done. Of them ${held.silent} got “${NO_ANSWER}” although the page exists; for ${held.near} of them it is the nearest page, which is shown below that line. Of the ${held.none} questions there that the documentation cannot answer, ${held.talked === 0 ? 'none got' : many(held.talked, 'got', 'got')} an answer all the same. Some things were changed after the first count, which gave ${COUNTED[0]} and ${COUNTED[1]}: links no longer count as words, “two” also means several, a heading “What is …” answers such a question, a page about testing comes later unless the question is about tests, and a few more words are known to mean the same.`),
    sets.map(({ name, l }) => [h('h3', {}, name), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['Question', 'Now', 'Answered', 'First version', 'Right page'].map(t => h('th', {}, t)))), h('tbody', {}, l.map(x => h('tr', {}, h('td', {}, h('button', { class: 'linkish', type: 'button', onclick: () => ask(x.question) }, x.question)), h('td', {}, x.want ? h('span', { class: `tag ${x.now === 1 ? 'good' : x.now ? 'warn' : 'bad'}` }, place(x.now)) : ''), h('td', {}, x.sure === Boolean(x.want) ? (x.sure ? 'yes' : 'no, rightly') : h('span', { class: 'tag bad' }, x.sure ? 'yes, wrongly' : 'no')), h('td', {}, place(x.first)), h('td', { class: 'small' }, x.want ? page(x.want[0]) : 'the docs have none'))))))]),
    h('p', { class: 'small muted' }, 'In episode 1 Claude wrote the answers from the five sections that the first version found. Read by hand, of the eight answers two were full, three partial, two missing although the documentation has them, and one rightly said that it did not know. ', h('a', { href: 'https://github.com/theoko/llm-app-build/tree/main/runs', ...away }, 'The recorded run'), '. The present page has not been graded that way: it shows the documentation itself.'));
}

function ask(q) { box.value = q; (async () => { if (docs !== fastapi) use(await first()); answer(); scrollTo({ top: 0 }); })(); }
const made = (raw, more, all = sections(raw.pages, raw.code)) => ({ raw, all, count: raw.pages?.length, finder: new find.Finder(all, more.local ? EVERYDAY : []), n: all.length, ...more });
async function first() { if (fastapi) return fastapi; const r = await fetch(new URL('../assets/vendor/fastapi-docs/docs.json', import.meta.url), { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`the server answered ${r.status}`); const raw = await r.json(); return (fastapi = made(raw, { name: FASTAPI, link: s => urlOf(s, raw), about: `the documentation of FastAPI, version ${raw.commit.slice(0, 7)}, MIT License`, licence: { note: 'Written by Sebastián Ramírez and contributors, MIT License.', file: new URL('../assets/vendor/fastapi-docs/LICENSE', import.meta.url) } })); }
function use(d) { docs = d; fill($('#which'), h('b', {}, d.name), h('span', { class: 'muted' }, `, ${many(d.count, d.local ? 'file' : 'page')} in ${many(d.n, 'section')}`), d.note && h('span', { class: 'muted' }, `. ${d.note}`)); $('#back').hidden = d === fastapi; $('#examples').hidden = d !== fastapi; }
async function repository(input, folder = '') {
  const r = repoOf(input); if (!r) return toast('Write owner/name, such as pallets/flask, or paste its address on GitHub.'); if (folder) r.folder = folder.replace(/^\/+|\/+$/g, ''); const name = `${r.owner}/${r.repo}`, mine = ++turn;
  try {
    wait(`Reading ${name}`); const got = await load(r, { signal: AbortSignal.timeout(120000), said: (n, of) => mine === turn && wait(`Reading ${name}: ${nf(n)} of ${nf(of)} files`) }); if (mine !== turn) return; wait('Sorting what was read'); await breath(); const raw = { pages: got.pages, source: `https://github.com/${name}`, commit: r.ref };
    use(made(raw, { name, repo: [name, r.ref !== 'HEAD' ? `tree/${r.ref}` : '', r.folder].filter(Boolean).join('/'), link: s => urlOf(s, raw), about: `the Markdown files of ${name} on GitHub, read just now`, note: [got.left && `${nf(got.left)} more files were left out, so give a folder to narrow it down`, got.failed && `${many(got.failed, 'file')} did not load`, got.partial && 'GitHub gave only a part of the list of files'].filter(Boolean).join('. ') }, chapters(sections(raw.pages)))); return true;
  } catch (e) { if (mine === turn) bad(`${name} was not read: ${e.name === 'TimeoutError' ? 'it took too long' : e.message}.`); }
}
const ready = () => { if (box.value.trim()) return answer(); fill(out, h('div', { class: 'empty' }, docs.count === 1 || !docs.local ? `${docs.name} is read. Ask something about it.` : `${nf(docs.count)} files are read. Ask something about them.`)); box.focus(); };

$('#form').addEventListener('submit', e => { e.preventDefault(); if (!docs) return toast('The documentation is still loading.'); if (!box.value.trim()) return toast('Write a question.'); answer(); });
$('#examples').append(...PROJECT.map(([q]) => h('button', { class: 'linkish', type: 'button', onclick: () => ask(q) }, q)));
$('#test').addEventListener('click', () => test().then(() => out.scrollIntoView({ block: 'start' })).catch(e => bad(`The test did not run: ${e.message}.`)));
const connect = async () => { turn++; const { claudePage } = await import('./claude-page.js'); claudePage(out, async () => (await first()).raw, () => box.value.trim().slice(0, 300) || START); history.replaceState(null, '', location.pathname + '#connect'); };
$('#claude').addEventListener('click', () => connect().then(() => out.scrollIntoView({ block: 'start' })).catch(e => bad(`This part did not load: ${e.message}.`)));
$('#github').addEventListener('submit', async e => { e.preventDefault(); if (await repository($('#repo').value, $('#folder').value)) { box.value = ''; ready(); } });
let opened = new Map();
/** A PDF of the visitor can be opened at the page that answers. Other files are only shown as text: a web page of theirs must not run as a part of this site. */
const sheet = s => { const f = opened.get(s.path); if (!f || !s.page || !/\.pdf$/i.test(s.path)) return ''; f.url ||= URL.createObjectURL(new Blob([f.file], { type: 'application/pdf' })); return `${f.url}#page=${s.page}`; };
async function mine(e) {
  const l = [...e.target.files].map(file => ({ file, path: file.webkitRelativePath || file.name, size: file.size, bytes: async () => new Uint8Array(await file.arrayBuffer()) })), folder = l[0]?.path.includes('/') ? l[0].path.split('/')[0] : ''; e.target.value = ''; if (!l.length) return; const now = ++turn; wait('Reading your files');
  try {
    const { readAll } = await import('./own.js'), got = await readAll(l, { said: (n, of) => now === turn && wait(`Reading your files: ${nf(n)} of ${nf(of)}`) }); if (now !== turn) return; const why = got.bad.map(x => `${x.path}: ${x.why}`); if (!got.all.length) return bad(why.length ? `No text could be read. ${why.slice(0, 3).join(' ')}` : 'There is no document among these files.');
    for (const f of opened.values()) if (f.url) URL.revokeObjectURL(f.url); opened = new Map(l.map(f => [f.path, f])); history.replaceState(null, '', location.pathname);
    use(made({}, { name: got.count === 1 ? got.all[0].title : folder || 'Your files', count: got.count, local: true, link: sheet, about: 'your files, which stay on this device', saved: got.count === 1 ? got.all[0].title : folder || 'the files', note: [got.left && `${many(got.left, 'more file')} left out, because there are too many`, why.length > 0 && `Not read: ${why.slice(0, 5).join(' ')}${why.length > 5 ? ` And ${why.length - 5} more.` : ''}`].filter(Boolean).join('. ') }, got.all)); box.value = ''; ready();
  } catch (x) { if (now === turn) bad(`Your files were not read: ${x.message}.`); }
}
for (const id of ['files', 'dir']) $('#' + id).addEventListener('change', mine);
const take = async () => { if (!docs) return toast('The documentation is still loading.'); turn++; const d = docs, { takePage } = await import('./take-page.js'); takePage(out, { name: d.name, about: d.saved || d.about.replace(', read just now', ''), all: d.all, link: d.link, greek: inGreek(d.finder.df), everyday: Boolean(d.local), repo: d.repo, licence: d.licence, questions: d === fastapi ? PROJECT.slice(0, 3).map(x => x[0]) : [] }); };
$('#take').addEventListener('click', () => take().then(() => out.scrollIntoView({ block: 'start' })).catch(e => bad(`This part did not load: ${e.message}.`)));
$('#back').addEventListener('click', async () => { use(await first()); box.value = START; answer(); });
const q = new URLSearchParams(location.search); box.value = (q.get('q') || '').slice(0, 300);
try { if (q.get('repo')) { if (await repository(q.get('repo').slice(0, 200))) ready(); } else { wait('Loading the documentation'); use(await first()); if (location.hash === '#results') await test(); else if (location.hash === '#connect') await connect(); else { box.value ||= START; answer(); } } } catch (e) { bad(`The documentation did not load: ${e.message}. Try again in a while.`); }
