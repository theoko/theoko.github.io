import { $, $$, h, fill, toast, getJson, compact } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { Engine, mark, sentences } from './engine.js';
import { tokens, words } from './text.js';
import { between, findProjects, followUp } from './answers.js';
import { tied, whole } from './ties.js';
import { asks, meant, unread } from './deep.js';
import { mostGreek } from './most.js';
import { pairIn } from './which.js';
import { theme, icon, nf, pictures, filings } from './chrome.js';
import { howMade } from '../stock-trends/sales.js';
import { MiniMap } from './mini.js';
import { beyond, langOf } from './beyond.js';
import { meantBy, named, nameLike } from './namesake.js';
import { phrase } from './phrase.js';
import { siteAsk } from './site.js';
import { firmOf } from '../stock-trends/names.js';
import { MONEY, firmFor, maybe, pageOf as firmPage, shareOf } from './firm.js';
import { SOURCES as FILM, rank, clock } from './videos.js';

// The ways to search stand in the page, so that they are there from the first moment.
const CATS = $$('.cat-btn').map(b => [b.dataset.cat, b.textContent]);
let E = null, cat = 'web', query = '', turn = 0, waiting = null, talk = [], mine = null;
const out = $('#results'), qHome = $('#q-home'), qRes = $('#q-res');
const pieces = (s, q) => mark(s, q).map(([t, m]) => (m ? h('b', {}, t) : t)), ext = { target: '_blank', rel: 'noopener' };
const open = d => (d.own ? mine?.opens(d, query) || {} : d.note ? { href: '?note=' + encodeURIComponent(d.note), onclick: e => { if (plain(e)) { e.preventDefault(); go({ note: d.note }); } } } : { href: d.url, ...ext });
const plain = e => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button), short = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t), bare = t => t.split(' — ')[0];
const kind = d => (d.own ? d.kind || 'your file' : d.note ? 'note' : d.time && edited(d.time) ? 'web · ' + edited(d.time) : 'web'), where = d => (d.own ? mine?.place(d) || 'your files' : d.note ? 'teddy › notes › ' + d.note : `${d.el ? 'el' : 'en'}.wikipedia.org/wiki/` + d.t.replace(/ /g, '_'));
const chip = i => h('button', { class: 'kg-chip', type: 'button', onclick: () => go({ q: bare(E.docs[i].t), cat: 'web' }) }, short(bare(E.docs[i].t), 34));
const nothing = (title, ...more) => h('div', { id: 'noresults' }, h('h2', { class: 'h5' }, title), more.map(m => h('p', {}, m)));
const meta = (...t) => h('div', { class: 'meta' }, ...t), fails = what => nothing(`${what} did not answer.`, 'Check your connection, wait a moment and search again.');

// ---------- the cards that answer ----------
// They are most of the code of this page, and the home does not need them. A question fetches them at once, the first letter typed does too, and otherwise they come after the index.
let card, compareCard, deepCard, factCard, whoCard, listCard, nutritionCard, tieCard, whetherCard, fetched = null;
function replies() {
  if (fetched) return fetched; const there = new Set($$('link[rel=modulepreload]').map(l => l.getAttribute('href'))); for (const u of JSON.parse($('#later')?.textContent || '[]')) if (!there.has(u)) document.head.append(h('link', { rel: 'modulepreload', href: u }));
  fetched = import('./replies.js').then(m => { ({ card, compareCard, deepCard, factCard, whoCard, listCard, nutritionCard, tieCard, whetherCard } = m); }); fetched.catch(() => { fetched = null; }); return fetched;
}
/** Runs the search that waits for the index or for the cards. While one of them is missing it waits on. */
const resume = () => { if (waiting) go(waiting, false); };

// ---------- the large index ----------
/** All of the Greek Wikipedia and the best known pages of the English one. It is asked over the network, after the index of this page has answered. */
let far = null, edited = () => ''; const large = () => (far ||= import('./far-page.js').then(m => { edited = m.edited; return new m.Large(E); }).catch(e => { far = null; throw e; }));
/** Asks it, and gives { l, w }: the index and what it found, or null. While somebody types it waits a moment. */
const widen = (q, plain, live, told) => { const own = told.textContent; told.textContent = own + '. Looking through the large index…'; return new Promise(r => setTimeout(r, typed() / 3)).then(() => (live() ? large() : null)).then(async l => { const w = l && live() ? await l.search(q, { plain }) : null; if (!w || !live()) return null; told.textContent = w.hits.length ? w.told : own; return { l, w }; }).catch(e => { console.warn(e); if (live()) told.textContent = own + `. The large index did not answer, so these are the best of the ${nf(E.base)} pages that came with this page.`; return null; }); };

// ---------- moving around ----------
function go({ q = '', cat: c = cat, note = '', file = '', at = 0 }, push = true) {
  waiting = null;
  const p = new URLSearchParams(); if (note) p.set('note', note); else if (file) { p.set('file', file); if (at) p.set('at', at); if (q) p.set('q', q); } else { if (q) p.set('q', q); if ((q && c !== 'web') || c === 'files') p.set('cat', c); } const url = location.pathname + (p.size ? '?' + p : ''); if (push && url !== location.pathname + location.search) history.pushState(null, '', url);
  cat = CATS.some(x => x[0] === c) ? c : 'web'; query = q.trim(); if (file) cat = 'files'; const home = !query && !note && !file && cat !== 'files'; $('#home').hidden = !home; $('#results-view').hidden = home; if (document.activeElement !== qRes) qRes.value = query; closeLists();
  for (const b of $$('.res-tab')) { const on = b.dataset.cat === cat && !note; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  if (home) { document.title = 'teddy'; qHome.value = ''; if (push) qHome.focus({ preventScroll: true }); living(); scrollTo(0, 0); return; } mini?.stop(); document.title = (note ? 'note' : query || 'your files') + ' · teddy';
  if (!(E && card) && cat !== 'maps' && cat !== 'forums' && cat !== 'news' && cat !== 'videos' && cat !== 'projects') { waiting = { q, cat, note, file, at }; if (!card) replies().then(resume, () => { if (waiting) fill(out, fails('A part of this page')); }); if (note || file || !query || !card) quick = null; else answer(); fill(out, cat === 'web' && quick?.el, h('div', { class: 'wait' }, E ? 'One moment…' : 'Loading the index. Your search runs in a moment…')); return; }
  const now = ++turn, live = () => now === turn; if (push) scrollTo(0, 0); if (note) return showNote(note); if (cat === 'files') return own(live, file, at); ({ web: () => web(live), ai: () => ai(), images: () => images(live), videos: () => videos(live), notes: () => web(live, d => d.note), news: () => news(live), forums: () => forums(live), finance: () => finance(live), projects: () => projects(), maps: () => maps(live) })[cat]();
}
const fromUrl = () => { const p = new URLSearchParams(location.search); go({ q: p.get('q') || '', cat: p.get('cat') || 'web', note: p.get('note') || '', file: p.get('file') || '', at: Math.max(0, parseInt(p.get('at'), 10) || 0) }, false); };
addEventListener('popstate', fromUrl);

// ---------- web and notes ----------
let quick = null;
/** The card that answers the search itself. It is kept while the index loads, so nothing is asked twice. */
function answer() { if (quick?.q !== query || !quick.el?.childNodes.length) { const q = query; quick = { q, ...(card(q, x => go({ q: x, cat: 'web' }), () => query === q && !!quick?.el?.isConnected) || {}) }; } return quick; }
function web(live, only, plain = false) {
  const own = only ? {} : answer(), site = !only && !own.settled && !plain ? bySite(query) : null, settled = !!own.settled || !!site?.sure, vs = !only && !settled && !plain && compareCard(E, query, beside), whole = () => { const how = live() && asks(query); return how && deepCard(query, how, pagesOf(hits, how), null, { live }); }, fact = !only && !settled && !plain && !vs && (whetherCard(E, query, { open, live, wait: typed(), other: whole }) || nutritionCard(E, query, { open, follow: d => follow(d), other: whole }) || listCard(E, query, { open, follow: d => follow(d), other: whole }) || factCard(E, query, { open, follow: d => follow(d), found: () => r.by, other: whole })), mood = !only && !settled && !plain && /\bfear\W+(and\W+)?greed\b/i.test(query); plain ||= settled;
  const t0 = performance.now(), two = vs && pairIn(query); let r = E.search(two ? two.a + ' ' + two.b : query, { limit: 400, plain }), asked = ''; const better = plain || vs || mood ? null : E.suggest(query);
  if (better && better !== words(query).join(' ')) { const r2 = E.search(better, { limit: 400 }); if (r2.hits.length && r2.hits[0].score > (r.hits[0]?.score || 0) * 0.8) { asked = query; r = r2; } }
  const now = asked ? better : query, all = r.hits.filter(x => (only ? only(x.d) : mine || !x.d.own)), found = only ? [] : all.filter(x => x.d.own && x.parts.words > 0.25), ms = performance.now() - t0, tie = !only && !vs && !settled && !mood && tied(E, now), rel = tie?.rel; let hits = all.filter(x => !x.d.own), q = r.marks; const sure = hits[0] && !(all[0].d.own && !r.exact) && (r.exact || r.by || hits[0].parts.words > 0.3);
  const guess = own.guess && phrase(now, texts(hits)); // a card that took one thing that pages write about for a question is left out
  const list = h('div', {}), more = h('button', { class: 'more', type: 'button', onclick: () => rows() }, 'more results'); let n = 0; const rows = () => { list.append(...hits.slice(n, n + 15).map(x => row(x.d, q))); n += 15; more.hidden = n >= hits.length; }; rows(); const said = h('div', { class: 'said' });
  /** The page that a fact leads to comes first, and the overview and the panel beside it are about that page. */
  let led = null; const isIt = (x, d) => x.d === d || (x.d.i === d.i && d.i >= 0), follow = d => { led = d; if (!live() || (hits[0] && isIt(hits[0], d)) || n > 15) return; const hit = hits.find(x => isIt(x, d)) || { d, score: hits[0]?.score || 1, parts: { words: 1 } }; hits = [hit, ...hits.filter(x => x !== hit)]; fill(list); n = 0; rows(); if (!tie && !deeper) fill(said, overview(E.overview({ ...r, about: d.i, hits: hits.filter(x => !x.d.far) }, 8), q)); left.parentNode?.querySelector('.kpanel')?.replaceWith(panel(d, live)); };
  const count = () => (hits.length ? `About ${nf(hits.length)} ${hits.length === 1 ? 'result' : 'results'} (${Math.max(0.001, ms / 1000).toFixed(3)}s)` : 'No results'), none = h('div', {}), told = meta(count());
  /** A ticker is in no text. The pages about its company stand in for it. */
  const instead = d => { if (hits.length || !none.isConnected) return; r = E.search(d.t, { limit: 400 }); q = r.marks; hits = r.hits.filter(x => !x.d.own); told.textContent = count(); fill(list); n = 0; rows(); none.replaceWith(list, more); fill(said, overview(E.overview({ ...r, about: d.i }, 8), q)); left.parentNode.append(panel(d, live)); };
  const who = !fact && !only && !settled && !vs && !mood && whoCard(r.by, now, open), alone = l => (who && l?.length === 1 && l[0].s === r.by[0].s ? null : l); // the overview does not repeat the one sentence of the answer
  const cards = h('div', {}), below = h('div', {}), left = h('div', { class: 'main' }, told,
    asked && h('div', { class: 'corrected' }, 'Showing results for ', h('b', {}, better), '. ', h('button', { class: 'linkish', type: 'button', onclick: () => exact(asked, only) }, `Search instead for “${asked}”`)),
    !vs && !r.by && r.found.length > 0 && h('div', { class: 'corrected' }, r.found.map((f, i) => [i ? ', ' : '', `“${f.name}” read as `, h('b', {}, bare(E.docs[f.i].t))]), '. ', h('button', { class: 'linkish', type: 'button', onclick: () => exact(query, only) }, 'Search for the words as typed')),
    !guess && own.el, !site?.thing && site?.el, cards, fact || who, settled || mood ? null : vs ? vs : said, site?.thing && site.el, below, found.length > 0 && inFiles(found, q), hits.length ? [list, more] : !settled && !vs && !found.length && (none.append(nothing(`Nothing in here matches “${now}”.`, ['Try other words, ask ', h('button', { class: 'linkish', type: 'button', onclick: () => go({ q: query, cat: 'news' }) }, 'the news'), ', ', h('button', { class: 'linkish', type: 'button', onclick: () => go({ q: query, cat: 'forums' }) }, 'the forums'), ' or ', h('button', { class: 'linkish', type: 'button', onclick: () => go({ q: query, cat: 'maps' }) }, 'the map of the world'), '.']), !only && further(now, live, [], () => wide)), none));
  const how = !only && !settled && !mood && !vs && !tie && !fact && !who && asks(now), deeper = how && !(r.exact && how.kind === 'is') && how, lost = only || plain || vs || mood || tie || fact || who || better || r.exact || r.found.length ? [] : deeper ? unread(mostGreek(query), w => E.absent(w)) : words(mostGreek(query)).filter(w => E.absent(w));
  /** No page here is called so. One word of a page is not what the page is about, so nothing beside the results says it is. */
  const orphan = !only && !plain && !(own.el && !guess) && !vs && !mood && !tie && !fact && !who && !how && !asked && !r.exact && !r.found.length && !lost.length && hits.length > 0 && nameLike(now) && !meantBy(now, hits[0].d, texts(hits));
  const wide = only || settled || mood || vs ? null : widen(asked ? now : query, plain, live, told);
  // Its pages go in where they belong. A row that says the same as before stays the element that it was, and the page that a fact led to stays first.
  wide?.then(x => {
    if (!x?.w.hits.length || n > 15) return; const { l, w } = x, first = hits[0]?.d.t, had = new Map([...list.children].map((el, i) => [hits[i].d.t, el])), top = (led && w.hits.find(h => isIt(h, led))) || w.hits[0]; hits = [top, ...w.hits.filter(h => h !== top)]; q = [...new Set([...q, ...w.marks])];
    fill(list, hits.slice(0, 15).map(h => (!h.d.far && !edited(h.d.time) && had.get(h.d.t)) || row(h.d, q))); n = 15; more.hidden = n >= hits.length; if (none.isConnected) none.replaceWith(list, more); if (top.d.t === first && left.parentNode?.querySelector('.kpanel')) return;
    if (orphan && !w.called && tokens(now).length === 1) return; if (!tie && !deeper && !fact && !who) fill(said, overview(w.engine.overview({ ...w, hits: w.raw }, 8), q)); const side = top.d.far ? l.panel(top.d, { live, open, go: t => go({ q: t, cat: 'web' }) }) : panel(top.d, live), old = left.parentNode?.querySelector('.kpanel'); if (old) old.replaceWith(side); else left.parentNode?.append(side);
  });
  if (!settled && !mood && !vs) { const seen = !tie && !fact?.alone && all.length > 1 && overview(alone(E.overview({ ...r, hits: all }, 8)), q); fill(said, tie ? relationCard(tie, now, live) : deeper ? deepCard(now, deeper, pagesOf(hits, deeper).filter(t => !lost.length || tokens(t).some(w => q.includes(w))), lost.length ? hits.length > 0 && further(now, live, lost, () => wide) : seen, { live, wait: typed() }) : lost.length && hits.length ? further(now, live, lost, () => wide) : seen); }
  fill(out, h('div', { class: 'split' }, left, !only && !settled && !vs && !mood && !lost.length && sure && !(orphan && tokens(now).length === 1) && panel(hits[0].d, live)));
  if (orphan) wide.then(x => (live() && !x?.w.called ? named(now) : null)).then(p => { if (!live() || !p) return; const d = !p.many && E.docs.find(x => !x.note && !x.own && x.t === p.t); if (d) follow(d); else if (p.many) below.prepend(called(p, now)); else cards.prepend(called(p, now)); }).catch(() => {});
  if (!only) { const p = findProjects(now); if (p.length) cards.append(...p.map(projectCard)); if (!MONEY.test(query)) firmHere(query, hits, asked).then(async x => { if (!x || !live()) return; const f = await filings(); if (!live()) return; (x.at === 'top' ? cards : below).append(companyCard(f, about(f, x.row), x.at === 'below')); const d = x.at === 'top' && pageOf(x.row[2]); if (d) instead(d); }).catch(() => {}); else filings().then(f => { if (!live()) return; const firm = company(f, query), c = firm ? companyCard(f, firm) : mood && moodCard(); if (c) cards.append(c); const d = firm && pageOf(firm.name); if (!d) return; instead(d); if (hits.length && /\b(?:stock|shares?)\b/i.test(query) && words(d.t).join(' ').startsWith(words(query).filter(w => !/^(?:stocks?|shares?|price|today|now|the|of|current)$/.test(w)).join(' '))) follow(d); }, () => {}); }
}
function exact(q, only) { query = q; const now = ++turn; web(() => now === turn, only, true); }
/** What the visitor's own files say, over the pages of teddy. */
function inFiles(hits, q) { const l = mine.group(hits); return h('div', { class: 'own-box' }, h('div', { class: 'ov-label' }, '✦ IN YOUR FILES'), l.slice(0, 3).map(x => fileRow(x, q)), l.length > 3 && h('button', { class: 'linkish', type: 'button', onclick: () => go({ q: query, cat: 'files' }) }, `All ${nf(l.length)} in your files`)); }
const fileRow = (x, q) => h('div', {}, row(x.d, q), x.more.length > 0 && !x.list && h('div', { class: 'own-more' }, 'Also ', x.more.slice(0, 5).map((m, i) => [i > 0 && ', ', h('a', mine.opens(m.d, query), m.d.page ? `page ${m.d.page}` : short(m.d.t.split(' › ').slice(1).join(' › ') || `part ${m.d.at + 1}`, 36))]), x.more.length > 5 && ` and ${x.more.length - 5} more`));
const row = (d, q) => h('div', { class: 'result' }, h('div', { class: 'url' }, where(d)), h('h2', {}, h('a', open(d), pieces(d.t, q)), ' ', h('span', { class: 'chip-cat' }, '· ' + kind(d)), d.e && [' ', h('a', { class: 'el', lang: 'el', href: 'https://el.wikipedia.org/wiki/' + encodeURIComponent(d.e.replace(/ /g, '_')), ...ext }, d.e)]), h('div', { class: 'snip' }, pieces(E.snippet(d, q, 260), q)));
/** Is it a word that no page has? */
const unknown = w => !tokens(w).some(t => E.pages(t).length);
/** The card for a question that the data of this site answers. `sure` means that pages about its words would only stand in the way of the answer, `thing` that the pages know these words as one thing, so that the card comes after them. */
const texts = hits => hits.slice(0, 60).map(x => `${x.d.t}. ${x.d.b}`);
function bySite(q) {
  const ask = siteAsk(q); if (!ask || ask.kind === 'insiders') return null; const el = h('div', { class: 'overview instant', role: 'region', 'aria-label': 'Answer from this site', hidden: true });
  import('./site-card.js').then(m => m.show(el, ask, { query: q, odd: unknown, pageOf })).catch(() => el.remove()); const thing = ask.kind === 'events' && (E.titles.as(q) != null || (!ask.city && phrase(q, texts(E.search(q, { limit: 60 }).hits)))); return { el, thing, sure: !thing && ['events', 'food', 'version'].includes(ask.kind) };
}
/** The page of Wikipedia that is called as the search, when none here is. */
function called(p, q) { const el = langOf(q) === 'el', say = (en, gr) => (el ? gr : en); return h('div', { class: 'overview', lang: el ? 'el' : 'en' }, h('div', { class: 'ov-label' }, say('✦ FROM WIKIPEDIA, JUST NOW', '✦ ΑΠΟ ΤΗ ΒΙΚΙΠΑΙΔΕΙΑ, ΜΟΛΙΣ ΤΩΡΑ')), h('div', { class: 'ov-text' }, h('a', { href: p.url, ...ext }, h('b', {}, p.t)), p.many ? say(' can mean several things, and Wikipedia has a list of them.', ' σημαίνει πολλά πράγματα, και η Βικιπαίδεια έχει τη λίστα τους.') : [' · ', p.b]), h('div', { class: 'ov-note' }, say(`No page here is called “${q}”, so Wikipedia was asked for the one that is. Its text is CC BY-SA. The results have the word in them and may be about something else.`, `Καμία σελίδα εδώ δεν λέγεται «${q}», γι’ αυτό ρωτήθηκε η Βικιπαίδεια για τη δική της. Το κείμενό της έχει άδεια CC BY-SA. Τα αποτελέσματα έχουν τη λέξη μέσα τους και μπορεί να μιλούν για κάτι άλλο.`))); }
/** What Wikipedia has now for words that are on no page here. It is asked only then, when the large index does not have them either, and the page says so. `lost` names those words when others of the search were found. */
function further(q, live, lost = [], wide = () => null) {
  const box = h('div', {}), marks = tokens(q), at = p => p.url.replace(/^https:\/\//, '').replace(/\/wiki\/.*/, '/wiki/') + p.t.replace(/ /g, '_');
  const missing = lost.length > 0 && `No page here has ${lost.map(w => `“${w}”`).join(' or ')}, so the results below are about the other words. `, about = l => (lost.length ? l.filter(p => lost.some(w => words(p.t + ' ' + p.b).includes(w))).sort((a, b) => lost.some(w => words(b.t).includes(w)) - lost.some(w => words(a.t).includes(w))).slice(0, 3) : l);
  const need = lost.length ? lost : words(mostGreek(q)).filter(w => E.absent(w)); Promise.resolve().then(wide).then(x => { if (!live()) return; if (x?.l.has(x.w, need)) return box.remove(); fill(box, meta(`Asking Wikipedia for “${q}”…`)); return beyond(q).then(async l => about(l).length || !lost.length ? about(l) : about(await beyond(lost.join(' ')))).then(l => { if (!live()) return; if (!l.length) return fill(box, meta(missing, 'Wikipedia, asked just now, has nothing for it either.')); fill(box, meta(missing, `Wikipedia, asked just now, has ${l.length === 1 ? 'this page' : 'these pages'} for “${q}”. The texts are its opening sentences, CC BY-SA.`), l.map(p => h('div', { class: 'result' }, h('div', { class: 'url' }, at(p)), h('h2', {}, h('a', { href: p.url, ...ext }, pieces(p.t, marks)), ' ', h('span', { class: 'chip-cat' }, '· live')), h('div', { class: 'snip' }, pieces(p.b, marks))))); }, () => { if (live()) fill(box, meta(missing, 'Wikipedia was asked too and did not answer.')); }); });
  return box;
}
/** Sentences taken from the pages, each with the number of its source. The second half opens on request, as in the original. */
function overview(picked, q, label = '✦ TEDDY OVERVIEW') {
  if (!picked?.length) return null; { const one = new Map(), id = d => (d.own ? d.url || d.file + d.t : d.i); picked = picked.map(p => { const k = id(p.d); if (!one.has(k)) one.set(k, p.d); return { ...p, d: one.get(k) }; }); } const vis = picked.slice(0, 4), rest = picked.slice(4), src = [...new Set(picked.map(p => p.d))], first = new Set(vis.map(p => p.d)), say = l => l.map(p => [pieces(p.s, q), h('a', { class: 'ov-cite', title: p.d.t, ...open(p.d) }, src.indexOf(p.d) + 1), ' ']), source = d => h('a', { class: 'ov-src', ...open(d) }, `${src.indexOf(d) + 1} · ${short(bare(d.t), 44)}`);
  const more = rest.length > 0 && h('span', { hidden: true }, say(rest)), extra = src.filter(d => !first.has(d)).map(source), note = h('div', { class: 'ov-note' }), told = n => fill(note, `Every sentence comes from the ${n === 1 ? 'page' : n + ' pages'} cited above, word for word. Nothing is generated.`); extra.forEach(e => { e.hidden = true; }); told(first.size);
  const btn = rest.length > 0 && h('button', { class: 'ov-deeper', type: 'button', 'aria-expanded': 'false', onclick: () => { const on = more.hidden; more.hidden = !on; extra.forEach(e => { e.hidden = !on; }); btn.setAttribute('aria-expanded', on); fill(btn, on ? 'show less ▴' : 'dive deeper ▾'); told(on ? src.length : first.size); } }, 'dive deeper ▾');
  return h('div', { class: 'overview' }, h('div', { class: 'ov-label' }, label), h('div', { class: 'ov-text' }, say(vis), more), h('div', { class: 'ov-sources' }, [...first].map(source), extra), btn, note);
}
/** What a comparison borrows from this page: how a name opens, and the line that says how the two connect. */
const beside = { open: d => ({ href: '?q=' + encodeURIComponent(bare(d.t)), onclick: e => { if (plain(e)) { e.preventDefault(); go({ q: bare(d.t), cat: 'web' }); } } }), below: (a, b) => { const { path, shared } = between(E, a, b, sentences), map = path && h('a', { href: `graph.html?path=${encodeURIComponent(E.docs[a].t)}|${encodeURIComponent(E.docs[b].t)}`, style: 'text-decoration:underline' }, 'See the path on the map'); return h('div', { class: 'vs-link' }, path?.length > 2 ? ['They connect through ', path.slice(1, -1).map(chip), ' '] : path ? ['Their pages link to each other. ', shared.length > 0 && ['Both also link to ', shared.slice(0, 4).map(chip), ' ']] : 'No chain of links joins them in this index.', map); } };
/** A question that is still being typed waits a moment before Wikipedia is asked. */
const typed = () => (document.activeElement === qRes ? 900 : 0);
/** The titles of the first pages of a search, as the Wikipedia of the question's language has them. */
const pagesOf = (hits, { el }) => hits.slice(0, 3).filter(x => !x.d.note && !x.d.own).map(x => (el ? x.d.e : x.d.t)).filter(Boolean);
/** How two things are related: what their pages say of each other, read on Wikipedia now, and below it the chain of links between them in this index, when it has both. */
function relationCard({ x, y, rel }, question, live) {
  const chain = h('div', { style: 'margin-top:14px' }), note = h('div', {}), show = (r, quote) => { const l = linked(r); l.quote.hidden ||= !quote; fill(chain, l.text); fill(note, l.note); }; if (rel) show(rel, true);
  // A name that this index did not know may be one of its pages after all, once Wikipedia has said which page it is.
  const said = tieCard(question, x, y, { live, wait: typed(), found: t => { const [a, b] = [t.a, t.b].map(p => whole(E, p.title)); if (rel) show(rel, !t.direct.length); else if (a != null && b != null && a !== b) show(between(E, a, b, sentences), !t.direct.length); } });
  return h('div', { class: 'overview' }, h('div', { class: 'ov-label' }, '✦ HOW THEY CONNECT'), h('div', { class: 'ov-text' }, said, chain), note);
}
function linked({ a, b, path, shared, quote }) {
  const name = i => bare(E.docs[i].t), step = i => h('button', { class: 'kg-chip' + (i === a || i === b ? ' end' : ''), type: 'button', onclick: () => go({ q: name(i), cat: 'web' }) }, name(i));
  const own = h('p', { hidden: !quote, style: 'margin:10px 0 0' }, quote && [quote.s, h('a', { class: 'ov-cite', title: quote.d.t, ...open(quote.d) }, '1')]);
  return { quote: own, text: [path ? (path.length === 2 ? [h('b', {}, name(a)), ' and ', h('b', {}, name(b)), ' are linked directly.'] : [h('b', {}, name(a)), ' reaches ', h('b', {}, name(b)), ` in ${path.length - 1} steps.`]) : [`No chain of links joins `, h('b', {}, name(a)), ' and ', h('b', {}, name(b)), ' in this index.'],
    path && h('div', { class: 'path' }, path.map((i, n) => [n > 0 && h('i', { 'aria-hidden': 'true' }, '→'), step(i)])), own, shared.length > 0 && path?.length !== 3 && h('p', { style: 'margin:10px 0 0' }, 'Both link to ', shared.map(chip))],
    note: h('div', { class: 'ov-note' }, 'The chain comes from the links between the pages of this index. ', path && h('a', { href: `graph.html?path=${encodeURIComponent(E.docs[a].t)}|${encodeURIComponent(E.docs[b].t)}`, style: 'text-decoration:underline' }, 'See the path on the map')) };
}
function panel(d, live) {
  const nb = E.nb[d.i].slice().sort((x, y) => E.ix.pr[y] - E.ix.pr[x]).slice(0, 8), about = h('span', {}, d.note ? 'from the teddy library' : 'en.wikipedia.org'), box = h('aside', { class: 'kpanel' }, h('h2', { class: 'h5' }, bare(d.t)), h('div', { class: 'src' }, about, ` · rank #${nf(E.rank(d.i))} · ${E.nb[d.i].length} links`), h('div', { class: 'lead' }, short(sentences(d.b)[0] || d.b, 330)), h('div', { class: 'acts' }, h('a', open(d), 'read it'), h('a', { href: 'graph.html?focus=' + encodeURIComponent(d.t) }, 'see it on the map')),
    nb.length > 0 && h('div', { class: 'rel' }, h('div', { class: 'rel-h' }, 'RELATED IN GRAPH'), nb.map(chip)), h('div', { class: 'ov-note' }, 'Pages this one links to, or that link to it, among the pages teddy has read.'));
  if (!d.note) pictures([d.t]).then(m => { const p = m.get(d.t); if (!live()) return; if (p.src) box.prepend(h('img', { src: p.src, alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() })); if (p.about) fill(about, p.about); }, () => {}); return box;
}

// ---------- AI: a conversation made of the pages ----------
function ai() {
  const last = talk.at(-1); if (last?.asked !== query) { const full = followUp(query, last?.topic), r = E.search(full, { limit: 60 }), tie = tied(E, full), rel = tie?.rel, fix = E.suggest(full), use = !tie && !r.hits.length && fix ? E.search(fix, { limit: 60 }) : r, top = use.hits[0]?.d;
    talk.push({ asked: query, vs: !!pairIn(query), topic: rel ? E.docs[rel.a].t : top && !top.own ? bare(top.t) : last?.topic, r: use, tie, full, deep: !tie && !pairIn(query) && asks(meant(query, last?.topic)), ask: meant(query, last?.topic) }); if (talk.length > 12) talk.shift(); }
  const answer = t => (t.vs && compareCard(E, t.asked, beside)) || (t.yes ??= whetherCard(E, t.ask, { open, other: () => rest(t) })) || rest(t), rest = t => (t.tie ? (t.card ??= relationCard(t.tie, t.full)) : t.deep ? (t.card ??= deepCard(t.ask, t.deep, gap(t).length ? [] : pagesOf(t.r.hits, t.deep), plainly(t))) : plainly(t));
  const gap = t => (t.deep && !t.r.exact && !t.r.found.length ? unread(t.ask, w => E.absent(w)) : []), named = l => l.map(w => `“${w}”`).join(' or ');
  const plainly = t => (gap(t).length ? h('div', { class: 'overview' }, h('div', { class: 'ov-text' }, `None of my pages has ${named(gap(t))}.`)) : overview(E.overview(t.r, 7), t.r.q, '✦ TEDDY') || h('div', { class: 'overview' }, h('div', { class: 'ov-text' }, t.r.hits.length ? ['I have pages near this, but none with a sentence that answers it: ', t.r.hits.slice(0, 5).map(x => chip(x.d.i))] : 'I have read nothing about that yet. Try other words, or the NEWS and FORUMS tabs.')));
  const input = h('input', { type: 'text', 'aria-label': 'Ask a follow-up', placeholder: 'Ask a follow-up…', autocomplete: 'off' }), form = h('form', { class: 'chat-follow', onsubmit: e => { e.preventDefault(); if (input.value.trim()) go({ q: input.value, cat: 'ai' }); } }, input, h('button', { class: 'btn', type: 'submit' }, 'ask'));
  const turns = talk.map(t => [h('div', { class: 'chat-q' }, t.asked), h('div', { class: 'chat-a' }, (t.deep ? t.ask : t.full) !== t.asked && meta(`read as “${t.deep ? t.ask : t.full}”`), answer(t), t.r.hits[0] && !t.r.hits[0].d.own && h('div', { style: 'margin:8px 0 14px' }, E.nb[t.r.hits[0].d.i].slice(0, 4).map(chip)))]);
  fill(out, meta('✦ a conversation with the pages. Answers are quoted from them, with their sources.'), turns, form); $$('.chat-q', out).at(-1)?.scrollIntoView({ block: 'start' }); scrollBy(0, -130); if (matchMedia('(hover:hover)').matches) input.focus({ preventScroll: true });
}

// ---------- the other tabs ----------
async function images(live) {
  const hits = E.search(query, { limit: 90 }).hits.filter(x => !x.d.own && !x.d.note).slice(0, 50); if (!hits.length) return fill(out, nothing(`No pictures for “${query}”.`)); fill(out, meta('looking for pictures…'));
  try { const m = await pictures(hits.map(x => x.d.t)); if (!live()) return; const l = hits.filter(x => m.get(x.d.t).src); fill(out, meta(`${l.length} pictures from Wikipedia. Each one opens the page it belongs to, where its author and license are.`), h('div', { class: 'img-grid' }, l.map(({ d }) => { const p = m.get(d.t); return h('div', { class: 'img-card' }, h('a', { href: d.url, ...ext }, h('img', { src: p.src, alt: d.t, loading: 'lazy', referrerpolicy: 'no-referrer', onerror: e => e.target.closest('.img-card').remove() })), h('a', { class: 'cap', href: d.url, ...ext }, d.t), h('div', { class: 'src' }, p.about)); }))); } catch { if (live()) fill(out, fails('Wikipedia')); }
}
/** Shows each source as it answers. One that fails is named, and the others stay. */
async function videos(live) {
  const lists = [], failed = [], ids = Object.keys(FILM), draw = () => {
    if (!live()) return; const l = rank(ids.flatMap(id => lists.filter(x => x.id === id)), query).slice(0, 60), wait = ids.length - lists.length - failed.length, names = x => ids.filter(id => x.includes(id)).map(id => FILM[id].name).join(', ').replace(/, ([^,]*)$/, ' and $1');
    if (!l.length && !wait) return fill(out, failed.length === ids.length ? fails('The video sites') : nothing(`No videos about “${query}”.`, 'These sources hold free videos only. One or two plain words find the most.', failed.length > 0 && `${names(failed)} did not answer.`));
    fill(out, meta(l.length ? `${l.length} free videos from ${names([...new Set(l.map(v => v.id))])}` : 'looking for free videos…', wait > 0 && l.length > 0 && ', and still looking', failed.length > 0 && `. ${names(failed)} did not answer`), h('div', { class: 'img-grid vids' }, l.map(v => h('div', { class: 'img-card' }, h('button', { class: 'shot', type: 'button', 'aria-label': `Play ${v.title}`, onclick: () => play(v) }, v.thumb && h('img', { src: v.thumb, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() }), v.length && h('span', {}, clock(v.length))), h('a', { class: 'cap', href: v.url, ...ext }, short(v.title, 90)), h('div', { class: 'src' }, [v.site || FILM[v.id].name, v.year].filter(Boolean).join(' · '))))));
  };
  draw(); await Promise.all(ids.map(id => getJson(FILM[id].url(query), { timeout: 15000 }).then(j => lists.push({ id, list: FILM[id].read(j) }), () => failed.push(id)).then(draw)));
}
/** Plays inside the page. Nothing loads from the video's own site before this. */
function play(v) {
  const d = h('dialog', { class: 'player' }, h('div', { class: 'p-head' }, h('b', {}, v.title), h('button', { class: 'kg-chip', type: 'button', onclick: () => d.close() }, 'close')),
    v.play.files ? h('video', { controls: true, autoplay: true, playsinline: true, poster: v.thumb || null }, v.play.files.map(f => h('source', { src: f.src, type: f.type }))) : h('iframe', { src: v.play.frame, title: v.title, sandbox: 'allow-scripts allow-same-origin allow-popups', allow: 'fullscreen; autoplay', allowfullscreen: true, referrerpolicy: 'no-referrer' }),
    h('p', {}, [v.by && `By ${short(v.by, 90)}`, v.licence, v.year].filter(Boolean).join(' · '), ' ', h('a', { href: v.url, ...ext }, `Open on ${v.site || FILM[v.id].name}`)));
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal();
}
/** Two sources: Hacker News answers at once with links of the last month, GDELT covers the world's press but may take half a minute. */
async function news(live) {
  const q = /\s/.test(query) ? `"${query.replace(/"/g, '')}"` : query, press = h('div', {}, meta('asking GDELT, the archive of the world’s press. It can take half a minute…')), shared = h('div', {}); fill(out, press, shared);
  const day = s => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), story = (url, title, from, when, more) => h('div', { class: 'result' }, h('div', { class: 'url' }, from, h('span', { style: 'color:var(--muted)' }, `· ${day(when)}${more ? ' · ' + more : ''}`)), h('h2', {}, h('a', { href: url, ...ext }, title)));
  const month = Math.floor(Date.now() / 1000) - 30 * 86400;
  const links = getJson('https://hn.algolia.com/api/v1/search?' + new URLSearchParams({ query, tags: 'story', hitsPerPage: '15', numericFilters: 'created_at_i>' + month }), { timeout: 12000 }).then(j => { const l = (j.hits || []).filter(x => x.url && x.title); if (live() && l.length) fill(shared, meta(`${l.length} links shared on Hacker News in the last month`), l.map(x => story(x.url, x.title, new URL(x.url).hostname.replace(/^www\./, ''), x.created_at, `▲ ${x.points | 0}`))); return l.length; }).catch(() => 0);
  try {
    const j = await getJson('https://api.gdeltproject.org/api/v2/doc/doc?' + new URLSearchParams({ query: `${q} sourcelang:${/[α-ωά-ώ]/i.test(query) ? 'greek' : 'english'}`, mode: 'artlist', maxrecords: '40', sort: 'hybridrel', timespan: '14d', format: 'json' }), { timeout: 35000 }); if (!live()) return; const seen = new Set(), l = (j.articles || []).filter(a => { const k = words(a.title).slice(0, 8).join(' '); return a.title && !seen.has(k) && seen.add(k); });
    if (l.length) return fill(press, meta(`${l.length} stories of the last two weeks, from GDELT`), l.map(a => story(a.url, a.title.replace(/\s+([,.:;!?'’%])/g, '$1'), a.domain, a.seendate.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d).*/, '$1-$2-$3T$4:$5Z'), a.sourcecountry)));
    fill(press, await links ? meta('GDELT has nothing on this from the last two weeks.') : nothing(`No news about “${query}” in the last two weeks.`, 'Shorter searches find more.'));
  } catch { const n = await links; if (live()) fill(press, n ? meta('GDELT did not answer this time.') : nothing('The news archive did not answer.', 'GDELT takes one question every few seconds. Wait a moment and try again.'), h('button', { class: 'more', type: 'button', onclick: () => go({ q: query, cat: 'news' }) }, 'ask GDELT again')); }
}
async function forums(live) {
  fill(out, meta('searching Hacker News…')); try { const j = await getJson('https://hn.algolia.com/api/v1/search?' + new URLSearchParams({ query, tags: 'story', hitsPerPage: '25' }), { timeout: 12000 }); if (!live()) return; const l = j.hits || [], talkUrl = x => 'https://news.ycombinator.com/item?id=' + encodeURIComponent(x.objectID);
    fill(out, l.length ? [meta(`${l.length} threads, live from Hacker News`), l.map(x => h('div', { class: 'hn-row' }, h('a', { class: 'hn-title', href: x.url || talkUrl(x), ...ext }, x.title || '(untitled)'), h('div', { class: 'hn-meta' }, `▲ ${x.points | 0} · by ${x.author} · `, h('a', { href: talkUrl(x), ...ext }, `${x.num_comments | 0} comments`), ` · ${(x.created_at || '').slice(0, 10)}`)))] : nothing(`No Hacker News threads for “${query}”.`)); } catch { if (live()) fill(out, fails('Hacker News')); }
}
const projectCard = p => p.shut ? h('div', { class: 'project', style: 'transform:none;box-shadow:none;border-color:var(--line)' }, h('b', {}, '✦ ' + p.name), p.about, ' ', h('small', {}, 'private, so there is no link')) : h('a', { class: 'project', ...(p.repo ? { href: `https://github.com/theoko/${p.repo}`, ...ext } : { href: `../${p.id}/` }) }, h('b', {}, '✦ ' + p.name), p.about, ' ', h('small', {}, p.repo ? `github.com/theoko/${p.repo}` : `theoko.github.io/${p.id}`));
function projects() {
  const l = findProjects(query, true), all = /^(all )?(your |my )?projects?$/i.test(query), count = (n, what) => `${n} ${n === 1 ? 'project' : 'projects'} ${what}`, here = x => x.filter(p => p.id), code = x => x.filter(p => p.repo), shut = x => x.filter(p => p.shut), show = x => [here(x).length > 0 && [meta(count(here(x).length, 'on this site')), here(x).map(projectCard)], code(x).length > 0 && [meta(count(code(x).length, 'public on GitHub, as code')), code(x).map(projectCard)], shut(x).length > 0 && [meta(count(shut(x).length, 'private, by name only')), shut(x).map(projectCard)]];
  fill(out, all || !l.length ? [!all && meta('No project matches. These are all of them.'), show(findProjects('', true))] : show(l));
}

const money = r => (r.v != null ? compact(r.v) : r.lo ? `${compact(r.lo)}${r.hi ? '–' + compact(r.hi) : '+'}` : ''), edgar = u => 'https://www.sec.gov/Archives/edgar/data/' + u.replace(/\/(\d{10})-(\d\d)-(\d{6})\.txt$/, '/$1$2$3/$1-$2-$3-index.htm');
const pageOf = name => firmPage(E, name);
/** Filings about one ticker or company name. A ticker must match whole. */
function company(f, q) {
  const ask = siteAsk(q), w = words(q).filter(x => !/^(stock|stocks|share|shares|insider|insiders|ticker|price|fear|greed|and|index)$/.test(x)), sym = w.join('').toUpperCase(), t = f.tickers.find(x => x[0] === sym) || firmOf(f.tickers, ask?.kind === 'insiders' ? ask.name : w.join(' '), q, unknown) || (w.join('').length > 3 && !/^(?:markets?|exchanges?|split|splits|options?|brokers?|futures|trading|capital)$/.test(w.join(' ')) && f.tickers.find(x => (' ' + words(x[2]).join(' ') + ' ').startsWith(' ' + w.join(' ') + ' '))); return t && w.length ? about(f, t) : null;
}
/** What the filings have on one company of the list. */
function about(f, t) {
  return { t: t[0], name: t[2], last: f.insiders.filter(r => r.t === t[0] && r.p > 0 && r.d).sort((a, b) => (a.d < b.d ? 1 : -1))[0], rows: [...[...f.insiders, ...f.away].filter(r => r.t === t[0]).map(r => ({ buy: !!r.b, who: r.o, role: r.r, how: howMade([r]), amt: money(r), day: r.d, url: edgar(r.u), src: 'SEC Form 4' })), ...f.congress.filter(r => r.ticker === t[0]).map(r => ({ buy: r.side === 'Buy', who: r.name, role: `House, ${r.dist}`, amt: money(r), day: r.date, url: `https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/${r.year}/${r.id}.pdf`, src: 'House report' }))].sort((a, b) => (a.day < b.day ? 1 : -1)) };
}
let listed = null, owned = null; const saved = (name, turn) => loadData(name).then(turn);
/** The company that a search without a word about shares may mean, and where its card belongs, or null. The word itself comes first: "coffee" is the drink, whatever companies carry the name. */
async function firmHere(q, hits, slip) {
  if (!maybe(E, q, hits[0]?.d)) return null; const [all, held] = await Promise.all([listed ||= saved('stock-trends/tickers.json', l => l).catch(e => { listed = null; throw e; }), owned ||= saved('funds/index.json', shareOf).catch(() => { owned = null; return new Map(); })]); return firmFor(E, q, hits, all, held, !!slip);
}
const finRow = r => h('div', { class: 'fin' }, h('span', { class: 'badge ' + (r.buy ? 'buy' : 'sell') }, r.buy ? 'bought' : 'sold'), h('a', { href: r.url, ...ext }, r.t ? h('b', {}, r.t + ' ') : null, r.who), h('span', { class: 'amt' }, r.amt), h('span', { class: 'sub' }, [r.role, r.how, r.day, r.src].filter(Boolean).join(' · ')));
/** Fear and greed of one company, once its prices are there. Nothing when they are not known. */
function moodLine(t, found) {
  const box = h('div', { class: 'ov-text', hidden: true }); import('../stock-trends/gauge-page.js').then(m => m.fearOf(t)).then(r => { if (!r) return; box.hidden = false; found?.(); fill(box, h('b', {}, `Fear and greed ${r.score} of 100, ${r.band.toLowerCase()}. `), `${r.price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} on ${r.day}, ${r.below > -0.005 ? 'its highest price of the year' : `${Math.round(-100 * r.below)}% under its highest price of the year`}. `, h('a', { href: '../stock-trends/#sentiment=fear', style: 'text-decoration:underline' }, 'What this means')); }, () => {}); return box;
}
/** Fear and greed without a company. */
const moodCard = () => { const to = (at, t) => h('a', { href: '../stock-trends/' + at, style: 'text-decoration:underline' }, t); return h('div', { class: 'overview' }, h('div', { class: 'ov-label' }, '✦ FEAR AND GREED'), h('div', { class: 'ov-text' }, 'Stock Trends has the number for ', to('#cycle', 'the whole market'), ' and one for ', to('#sentiment=fear', 'each company'), '.')); };
/** `quiet`: the card is an aside, so it stays away while it has nothing to say. */
function companyCard(f, c, quiet) { const el = h('div', { class: 'overview', hidden: !!quiet && !c.last && !c.rows.length }, h('div', { class: 'ov-label' }, `✦ ${c.t} · ${c.name}`), c.last && h('div', { class: 'ov-text' }, h('b', {}, `${c.last.p.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} a share `), `on ${c.last.d}, when ${c.last.o} ${c.last.b ? 'bought' : 'sold'}. It is the latest price in the filings on this site.`), moodLine(c.t, () => { el.hidden = false; }), c.rows.length ? c.rows.slice(0, 3).map(finRow) : h('div', { class: 'ov-text' }, 'No insider or House trades in the filings on this site.'), h('div', { class: 'ov-note' }, `Insider filings from ${f.from} to ${f.to}, House reports of the last 120 days. `, h('button', { class: 'linkish', type: 'button', onclick: () => go({ q: c.t, cat: 'finance' }) }, 'All of them'), ' · ', h('a', { href: '../stock-trends/', style: 'text-decoration:underline' }, 'Stock Trends'))); return el; }
async function finance(live) {
  fill(out, meta('reading the filings…')); let f; try { f = await filings(); } catch { if (live()) fill(out, fails('The filings')); return; } if (!live()) return; const c = company(f, query), w = words(query);
  const loose = c ? [] : [...[...f.insiders, ...f.away].filter(r => w.every(x => words(`${r.t} ${r.c} ${r.o}`).includes(x))).map(r => ({ t: r.t, buy: !!r.b, who: `${r.c} · ${r.o}`, role: r.r, how: howMade([r]), amt: money(r), day: r.d, url: edgar(r.u), src: 'SEC Form 4' })), ...f.congress.filter(r => w.every(x => words(`${r.ticker} ${r.asset} ${r.name}`).includes(x))).map(r => ({ t: r.ticker, buy: r.side === 'Buy', who: `${r.name} · ${short(r.asset || '', 60)}`, role: `House, ${r.dist}`, amt: money(r), day: r.date, url: `https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/${r.year}/${r.id}.pdf`, src: 'House report' }))], rows = c ? c.rows : loose;
  const pages = E ? E.search(query + ' finance').hits.filter(x => x.d.note && x.parts.words > 0.25).slice(0, 5) : [];
  fill(out, h('a', { class: 'project', href: 'rankings.html' }, h('b', {}, '✦ company rankings'), 'Which companies come up most in the filings of the last days.'), meta(c ? `${c.name} (${c.t}): ${rows.length} trade${rows.length === 1 ? '' : 's'} reported` : `${rows.length} trade${rows.length === 1 ? '' : 's'} reported`), rows.slice(0, 60).map(finRow), !rows.length && nothing(`No filing on this site mentions “${query}”.`, `Insider filings cover ${f.from} to ${f.to}, House reports the last 120 days. Try a ticker, a company or a person.`), pages.length > 0 && [h('div', { class: 'meta', style: 'margin-top:26px' }, 'From the notes'), pages.map(x => row(x.d, words(query)))], h('div', { class: 'ov-note' }, 'Not investment advice.'));
}
let leaf = null, world = null; const leaflet = () => (leaf ||= new Promise((ok, no) => { document.head.append(h('link', { rel: 'stylesheet', href: '../assets/vendor/leaflet/leaflet.css' })); const s = h('script', { src: '../assets/vendor/leaflet/leaflet.js' }); s.onload = () => ok(window.L); s.onerror = () => { leaf = null; no(new Error('leaflet')); }; document.head.append(s); }));
async function maps(live) {
  fill(out, meta('searching OpenStreetMap…')); try {
    const [l, L] = await Promise.all([getJson('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ format: 'jsonv2', limit: '8', q: query }), { timeout: 12000 }), leaflet()]); if (!live()) return; world?.remove(); world = null; const box = h('div', { id: 'osm-map' }), list = h('div', {}); fill(out, meta(l.length ? `${l.length} ${l.length === 1 ? 'place' : 'places'} from OpenStreetMap` : 'OpenStreetMap'), box, list); const m = (world = L.map(box)); L.Icon.Default.imagePath = '../assets/vendor/leaflet/images/'; L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(m);
    if (!l.length) { m.setView([30, 10], 2); return fill(list, nothing(`No place called “${query}” was found.`)); } const pins = l.map(p => L.circleMarker([+p.lat, +p.lon], { radius: 9, color: '#fff', weight: 2, fillColor: '#2f7fd6', fillOpacity: 1 }).addTo(m).bindPopup(h('span', {}, p.display_name))); if (l.length === 1 || l[0].importance > 0.5) { const b = l[0].boundingbox?.map(Number); b ? m.fitBounds([[b[0], b[2]], [b[1], b[3]]]) : m.setView([+l[0].lat, +l[0].lon], 13); } else m.fitBounds(L.latLngBounds(l.map(p => [+p.lat, +p.lon])), { padding: [34, 34] });
    fill(list, l.map((p, i) => h('button', { class: 'osm-hit', type: 'button', onclick: () => { m.setView([+p.lat, +p.lon], 14); pins[i].openPopup(); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, h('b', {}, p.name || p.display_name.split(',')[0]), h('span', {}, p.display_name))));
  } catch { if (live()) fill(out, fails('OpenStreetMap')); }
}

// ---------- a note from the library ----------
function showNote(slug) {
  const d = E.docs.find(x => x.note === slug); if (!d) return fill(out, nothing('This note is not in the library.')); document.title = bare(d.t) + ' · teddy'; const parts = d.b.split('\n\n'), gloss = parts.find(p => p.startsWith('Glossary:')), terms = gloss ? [...gloss.slice(9).matchAll(/([A-Z][^:.]{1,44}): (.+?)(?=\s[A-Z][^:.]{1,44}: |$)/g)] : [], [head, ...tail] = d.t.split(' — ');
  fill(out, h('article', { class: 'note-page' }, h('div', { class: 'crumb' }, 'teddy › notes'), h('h2', {}, head), tail.length > 0 && h('p', { style: 'color:var(--ink-2)' }, tail.join(' — ')), parts.filter(p => p !== gloss).map(p => h('p', {}, p)), gloss && (terms.length ? h('dl', {}, terms.map(m => [h('dt', {}, m[1]), h('dd', {}, m[2])])) : h('p', {}, gloss)),
    h('div', { class: 'acts', style: 'margin:18px 0 4px' }, h('a', { href: 'graph.html?focus=' + encodeURIComponent(d.t) }, '✦ see it on the map')), E.nb[d.i].length > 0 && [h('div', { class: 'rel-h kp', style: 'color:var(--violet);font-size:.72rem;font-weight:600;letter-spacing:.7px;margin-top:16px' }, 'GOES WITH'), E.nb[d.i].map(chip)], h('div', { class: 'ov-note', style: 'margin-top:18px' }, d.src.length ? ['A note from the library that teddy was built with. Its sources: ', d.src.map((t, i) => [i > 0 && ', ', h('a', { href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')), style: 'text-decoration:underline', ...ext }, t)]), '.'] : 'A note from the library that teddy was built with. It names no source, so check anything you mean to rely on.')));
}

// ---------- your own files ----------
let shelf = null; const line = () => { const n = mine?.count() || 0; fill($('#files-line'), n ? `${nf(n)} ${n === 1 ? 'file' : 'files'} of yours can be searched here, and only here` : 'add your PDFs, notes, books and bookmarks and search them too. They never leave this browser'); };
/** The part of the page for own files is loaded when somebody has some or wants to add them. */
const library = () => (shelf ||= import('./files-page.js').then(m => m.library({ E, go, plain, pieces, out, changed: () => { line(); talk = []; if (cat === 'files' && !$('#results-view').hidden) go({ cat: 'files', q: query }, false); else if (mine?.count()) go({ cat: 'files' }); } })).then(l => { mine = l; line(); return l; }).catch(e => { shelf = null; throw e; }));
async function own(live, file, at) {
  if (!mine) fill(out, h('div', { class: 'wait' }, 'Opening your files…')); let l; try { l = await library(); } catch { if (live()) fill(out, fails('The part for your files')); return; } if (!live()) return; if (file) return l.show(file, at, query); if (!query) return l.manage();
  const t0 = performance.now(), r = E.search(query, { limit: 3000, plain: true }), hits = l.group(r.hits.filter(x => x.d.own)), ms = performance.now() - t0; let n = 0; const list = h('div', {}), more = h('button', { class: 'more', type: 'button', onclick: () => rows() }, 'more results'), rows = () => { list.append(...hits.slice(n, n + 20).map(x => fileRow(x, r.q))); n += 20; more.hidden = n >= hits.length; }; rows();
  const all = h('button', { class: 'linkish', type: 'button', onclick: () => go({ cat: 'files' }) }, l.count() ? 'See or add files' : 'Add files'); fill(out, meta(hits.length ? `${nf(hits.length)} ${hits.length === 1 ? 'result' : 'results'} in your files (${Math.max(0.001, ms / 1000).toFixed(3)}s). ` : '', all), hits.length ? [overview(E.overview({ ...r, hits: r.hits.filter(x => x.d.own) }, 6), r.q, '✦ FROM YOUR FILES'), list, more] : l.count() ? nothing(`Nothing in your files matches “${query}”.`, ['Try other words, or ', h('button', { class: 'linkish', type: 'button', onclick: () => go({ q: query, cat: 'web' }) }, 'the pages of teddy'), '.']) : nothing('You have not added a file yet.', 'Add your PDFs, notes, books or bookmarks and search them here. They stay in this browser.'));
}
$('#files-tile').onclick = () => go({ cat: 'files' });
let deep = 0; const hasFiles = e => [...(e.dataTransfer?.types || [])].includes('Files'), end = () => { deep = 0; document.documentElement.classList.remove('drop'); }; addEventListener('dragenter', e => { if (hasFiles(e)) { deep++; document.documentElement.classList.add('drop'); } }); addEventListener('dragleave', e => { if (hasFiles(e) && --deep <= 0) end(); }); addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
addEventListener('drop', e => { if (!hasFiles(e)) return; e.preventDefault(); end(); if (!E) return void toast('The index is still loading. Try again in a moment.'); const had = e.dataTransfer; if (mine) return void mine.dropped(had); const kept = { items: [...had.items].map(i => { const x = i.webkitGetAsEntry?.(); return { webkitGetAsEntry: () => x }; }), files: [...had.files] }; library().then(l => l.dropped(kept), () => toast('The part for your files did not load.')); });

// ---------- search boxes ----------
const lists = []; const closeLists = () => lists.forEach(f => f());
function complete(input, list, pick) {
  let sel = -1, items = []; const close = () => { list.classList.remove('open'); sel = -1; items = []; }, paint = () => [...list.children].forEach((b, i) => b.classList.toggle('sel', i === sel)); lists.push(close);
  input.addEventListener('input', () => { items = E ? E.complete(input.value, 8) : []; sel = -1; if (!items.length) return close(); fill(list, items.map(t => { const i = E.titles.as(t), n = i == null ? 0 : E.nb[i].length; return h('div', { class: 'ac-item', onmousedown: e => { e.preventDefault(); pick(t); } }, h('span', { style: 'display:flex;align-items:center;gap:9px;min-width:0' }, icon('search'), h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, t)), h('span', { class: 'freq' }, `${n} links`)); })); list.classList.add('open'); });
  input.addEventListener('keydown', e => { if (!items.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; paint(); } else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); pick(items[sel]); } else if (e.key === 'Escape') { e.stopPropagation(); close(); } }); input.addEventListener('blur', () => setTimeout(close, 120));
}
for (const box of [qHome, qRes]) box.addEventListener('input', () => { replies().catch(() => {}); if (E) large().then(l => l.start()).catch(() => {}); }, { once: true }); complete(qHome, $('#ac-home'), t => go({ q: bare(t), cat: qHome.dataset.cat || 'web' })); complete(qRes, $('#ac-res'), t => { qRes.blur(); go({ q: bare(t) }); });
$('#res-form').onsubmit = e => { e.preventDefault(); const q = qRes.value; qRes.blur(); if (q.trim()) go({ q }); };
// Results follow the typing on the tabs that are answered inside the page. The live services are asked only on Enter.
let typing = 0; qRes.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => { const q = qRes.value.trim(); if (q.length > 1 && (cat === 'web' || cat === 'notes' || cat === 'files') && document.activeElement === qRes) { const url = '?' + new URLSearchParams(cat === 'web' ? { q } : { q, cat }); history.replaceState(null, '', url); const l = $('#ac-res').classList.contains('open'); go({ q }, false); if (l) $('#ac-res').classList.add('open'); } }, 260); });
const small = matchMedia('(max-width:560px)'), ask = () => { qHome.placeholder = small.matches ? 'Ask anything…' : 'Ask anything: a topic, a question, a name'; }; ask(); small.addEventListener('change', ask);
$$('.cat-btn').forEach(btn => { const c = btn.dataset.cat; btn.onclick = () => { if (qHome.value.trim()) return go({ q: qHome.value, cat: c }); cat = c; if (c === 'projects') return go({ q: 'projects', cat: c }); if (c === 'files') return go({ cat: c }); qHome.placeholder = { ai: 'Ask a question, then a follow-up', images: 'Pictures of…', videos: 'Videos about…', notes: 'Search the library of notes', news: 'What happened with…', forums: 'What people say about…', finance: 'A ticker, a company or a person', maps: 'A place, a street, a city' }[c] || 'Ask anything…'; qHome.dataset.cat = c; $$('.cat-btn').forEach(b => b.classList.toggle('on', b === btn && c !== 'web')); qHome.focus(); }; });
$('#home-form').onsubmit = e => { e.preventDefault(); go({ q: qHome.value, cat: qHome.dataset.cat || 'web' }); };
fill($('#res-tabs'), CATS.map(([c, t]) => h('button', { class: 'res-tab', type: 'button', role: 'tab', 'data-cat': c, onclick: () => go({ q: qRes.value || query, cat: c }) }, t))); $$('#try a').forEach(a => { a.onclick = e => { if (plain(e)) { e.preventDefault(); go({ q: a.textContent, cat: 'web' }); } }; });
$('.mini-logo').onclick = e => { if (plain(e)) { e.preventDefault(); go({ cat: 'web' }); } };
addEventListener('keydown', e => { const typingNow = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName); if (e.key === '/' && !typingNow && !e.metaKey && !e.ctrlKey) { e.preventDefault(); ($('#home').hidden ? qRes : qHome).focus(); } else if (e.key === 'Escape' && $('#home').hidden && !$('dialog[open]')) go({ cat: 'web' }); });

// ---------- start ----------
theme(); let mini = null, living = () => {}; fromUrl();
const ready = loadData('tsearch/words.json').catch(() => null); Promise.all([loadData('tsearch/docs.json'), loadData('tsearch/index.json')]).then(async ([d, ix]) => {
  E = await Engine.build(d.docs, ix, { ready }); const notes = d.docs.filter(x => x[3]).length, when = new Date(d.updated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); fill($('#stats'), `${nf(d.docs.length)} pages indexed`); import('./far-page.js').then(async m => { const now = await m.standing(); fill($('#stats'), `${nf(now.pages)} pages indexed, from Wikipedia as it was at ${m.clock(new Date(now.at))}`); }).catch(e => console.warn(e)); fill($('#mapline'), `${nf(d.docs.length)} pages and ${nf(ix.edges.length / 2)} connections. See how every idea in here connects to the others`);
  fill($('#corpus'), `${nf(d.docs.length - notes)} Wikipedia articles (opening section, CC BY-SA)${notes ? ` and ${nf(notes)} notes from the original library` : ''}, read on ${when}.`); living = () => (mini ||= new MiniMap($('#mini'), ix)).start(); if (!$('#home').hidden) living();
  const lib = E.docs.filter(x => x.note), day = Math.floor(Date.now() / 864e5), pick = lib[(day * 7919) % (lib.length || 1)]; if (pick) { fill($('#lucky-line'), bare(pick.t)); Object.assign($('#lucky'), { href: '?note=' + pick.note, onclick: e => { if (plain(e)) { e.preventDefault(); go({ note: pick.note }); } } }); } else $('#lucky').hidden = true;
  let some = null; try { some = localStorage.getItem('teddy-files'); } catch { /* private window */ } resume(); replies().catch(() => {});
  if (some) library().then(() => { if (!$('#results-view').hidden && query && (cat === 'web' || cat === 'ai')) { talk = []; go({ q: query, cat }, false); } }, () => {});
}).catch(e => { console.error(e); fill($('#stats'), 'the index did not load. Check your connection and reload the page'); if (waiting) fill(out, fails('The index')); });
