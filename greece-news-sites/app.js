if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, h, fill, toast, download } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { answerBox, nothing } from './ask-box.js';
import { close, fits, say } from './ask.js';
import { filter, groupName, hostOf, month, moves, ranked, regions, since, table } from './logic.js';
import { withFacts } from './facts.js';
import { isLinks, linksOf, whose } from './links.js';
import { hand, isMessage, unread } from './checking.js';
import { linksBox, verdict } from './links-box.js';
import { kept, mine, toggle } from './mine.js';
import { picksOf } from './site.js';
import { groups, hung, many, named, nf, outside, shares, siteView, span, strip, tongue } from './view.js';

const FILES = 'https://raw.githubusercontent.com/InternetHealthReport/crux-top-lists-country/main/data/country/gr/', TITLE = document.title;
let data = null, rows = [], list = [], share = null, report = null, picks = [];
/** What the front shows, the address it wrote, and where somebody was in the list when a site was opened. */
let shown = '', at = '', left = 0, pressed = null, typing = 0;
/** A whole message stands in the field: it is not written into the address. */
let pasted = false;
const picked = () => ({ text: $('#text').value, place: $('#place').value, about: $('#about').value, sure: $('#sure').checked });

/** A name opens its page here. The site itself opens from its address, see outside(). */
const link = r => h('a', { href: '?site=' + r.domain, lang: tongue(r.name), onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show([r]); } }, r.name);
const COLS = [{ h: 'Rank', v: r => r.rank, c: r => span(r.rank, share.get(r.rank)) }, { h: 'Site', v: r => r.name, c: r => [link(r), h('div', { class: 'small' }, outside(r), [r.year && `founded ${r.year}`, r.from === 'n' && 'listed only for its address'].filter(Boolean).map(x => ' · ' + x))] }, { h: 'Group', v: r => r.group || 9, c: r => [h('div', {}, groupName(r.group)), data.world && r.world > 0 && h('div', { class: 'small' }, `${groupName(r.world)} worldwide`)] }, { h: 'Place or subject', v: r => r.place || r.about || null, c: r => [r.place, r.about].filter(Boolean).join(', ') }, { h: 'Two years', v: r => r.all, c: r => [strip(r, data.months), h('div', { class: 'small' }, since(r.codes, data.months).replace(/\d{4}-\d\d/, named))] }];
const moved = (title, l, say) => l.length > 0 && h('div', {}, h('h3', {}, title, ' ', h('span', {}, nf(l.length))), runs(l.slice(0, 8), say), l.length > 8 && h('details', {}, h('summary', {}, `${nf(l.length - 8)} more`), runs(l.slice(8), say)));
const runs = (l, say) => h('ul', {}, l.map(r => h('li', {}, link(r), strip(r, data.months), h('span', {}, say(r)))));

/** Other sites at the top of the page, or none, as a step that the back button undoes. */
function show(l) { clearTimeout(typing); picks = l; draw(true); if (l.length) { scrollTo(0, 0); $('#one h1').focus({ preventScroll: true }); } }

/** The names on their lines. The first time they swing into place, after that they just hang there. */
function hang(l) {
  const names = hung(l, share, link, shown ? '' : ' first'), n = $$('ul li', names).length;
  fill($('#wall'), l.length ? [names, l.length > n && h('a', { class: 'btn', href: '#list' }, `${nf(l.length - n)} more in the list`)]
    : $('#answer').hidden && nothing($('#text').value, close(rows, $('#text').value), { el: Boolean(tongue($('#text').value)), write, lookup }));
}
/** Another text in the field, as if somebody had written it. */
function write(text) { $('#text').value = text; draw(); }
function lookup(site) { $('#address').value = site; $('#look').requestSubmit(); $('#lookup').scrollIntoView(); }
/** The language of a text that holds a link: a link has none, so the browser's own counts too. */
const greek = text => Boolean(tongue(text)) || /^el/.test(navigator.language);
/** The sentences about one site, as an answer to "what is it". */
const tell = el => r => say(rows, data, fits(rows, { text: `${el ? 'τι είναι το' : 'what is'} ${r.domain}` }))?.lines || [];
/** The links of a message, each with whose address it is. The names below are then those of the sites it leads to, or all of them. */
function links(text) { const box = $('#answer'), el = greek(text), got = new Set(linksOf(text).map(l => whose(l, rows)).filter(w => w.kind === 'site').map(w => w.site)); box.hidden = false; box.lang = el ? 'el' : 'en'; fill(box, linksBox(text, rows, { el, tell: tell(el), show, lookup })); return got.size ? rows.filter(r => got.has(r)) : rows; }
/** Under what the links say, or instead of "no site fits": the way to the page that reads the whole message. */
function message(text, sent) {
  const box = $('#answer'), el = greek(text), t = (en, gr) => (el ? gr : en); if (!sent) { box.hidden = false; box.lang = el ? 'el' : 'en'; fill(box); }
  box.append(h('p', sent ? {} : { class: 'lead' }, sent ? t('There is more than a link in it.', 'Δεν έχει μόνο ένα link.') : t('This reads like a message, not like a search.', 'Αυτό μοιάζει με μήνυμα, όχι με αναζήτηση.')), h('div', { class: 'row' }, h('a', { class: 'btn', href: 'message.html', onclick: () => { hand(text); } }, t('Check the whole message', 'Έλεγξε όλο το μήνυμα'))));
}
/** A question gets its answer above the names, in the language it was asked in. */
function answer(f) { const box = $('#answer'), r = say(rows, data, f); box.hidden = !r; box.lang = f.q?.el ? 'el' : 'en'; fill(box, r && answerBox(r, { el: f.q.el, show, write, lookup })); }
/** The sites that were kept, above all others while nothing is asked: a press opens the site itself. */
function top(plain) { const l = plain ? mine(rows) : []; $('#mine').hidden = !l.length; fill($('#mine'), l.length > 0 && [h('h2', {}, 'Yours'), h('div', { class: 'row' }, l.map(r => outside(r, r.name, 'btn')))]); }
function keep(r) { const l = toggle(r.domain); toast(!l ? 'This browser does not save anything, so nothing was kept.' : l.includes(r.domain) ? `${r.name} is at the top of the list now, in this browser only.` : `${r.name} is no longer at the top.`); shown = ''; }
function front(o) {
  const own = new Set(kept()); for (const r of rows) r.kept = own.has(r.domain); const sent = isLinks(o.text, rows), long = sent && isMessage(o.text); let f = sent ? { rows: links(o.text) } : fits(rows, o); const odd = !sent && unread(o.text, f); pasted = sent || odd; if (odd) f = { rows };
  const l = list = f.rows, m = moves(l), n = f => nf(l.filter(f).length); if (!sent) answer(f); if (odd || long) message(o.text, sent); top(!o.text.trim() && !o.place && !o.about); hang(l);
  $('#told').textContent = l.length < rows.length ? (f.q?.el ? `${nf(l.length)} από ${nf(rows.length)} sites` : `${nf(l.length)} of ${many(rows.length, 'site')}`) : many(l.length, 'site'); $('#told').className = l.length < rows.length ? '' : 'all'; for (const id of ['save', 'said', 'how']) $('#' + id).hidden = !l.length;
  fill($('#said'), `${many(l.length, 'news site')}: ${n(r => r.group === 1)} in the top 1,000, ${n(r => r.place)} about one town or region. “Top 1,000” means the 1,000 most opened sites of any kind in Greece in ${named(data.month)}.`);
  fill($('#rows'), l.length > 0 && dataTable(COLS, l, { limit: 50 }));
  fill($('#moved'), m.up.length + m.down.length + m.fresh.length ? [moved('Opened more', m.up, r => `up ${groups(r)}, now ${groupName(r.group)}`), moved('Opened less', m.down, r => `down ${groups(r)}, now ${groupName(r.group)}`), moved('Not in the report a year ago', m.fresh, r => `now ${groupName(r.group)}`)] : h('p', { class: 'muted' }, 'None of these sites moved by a whole group.'));
}
function draw(step = false) {
  if (!data) return; const o = picked(), key = JSON.stringify(o), one = picks.length > 0, was = $('#front').hidden; if (key !== shown) { front(o); shown = key; }
  if (one) { if (!was) { left = scrollY; pressed = document.activeElement; } fill($('#site'), siteView(rows, data, picks, { set: show, link, toast, keep, isKept: r => kept().includes(r.domain) })); }
  $('#front').hidden = one; $('#one').hidden = !one; if (one) $('#front').classList.add('still'); else if (was) { scrollTo(0, left); if (pressed?.isConnected) pressed.focus({ preventScroll: true }); }
  const q = String(new URLSearchParams(Object.entries({ q: pasted ? '' : o.text.trim(), place: o.place, about: o.about }).filter(x => x[1]))), to = [q, one && 'site=' + picks.map(r => r.domain).join(',')].filter(Boolean).join('&');
  if (to !== location.search.slice(1)) history[step ? 'pushState' : 'replaceState'](null, '', to ? '?' + to : location.pathname); at = location.search; document.title = one ? `${picks.map(r => r.name).join(', ')}: Greece news sites` : TITLE;
  // From the page of a site these lead back to the list with the same choice.
  for (const a of $$('#parts a')) a.href = (q ? '?' + q : './') + a.hash; $('#back').href = q ? '?' + q : './';
}

const option = (v, t) => h('option', { value: v }, t);
function lists() {
  if (/^el/.test(navigator.language)) $('#text').placeholder = 'Καθημερινή, Χανιά, αθλητικά';
  $('#place').append(option('-', `not local (${nf(rows.filter(r => !r.place).length)})`), ...regions(rows).map(g => h('optgroup', { label: g.name }, option(g.name, `${g.name}, all (${g.n})`), g.places.filter(p => p[0] !== g.name).map(([p, n]) => option(p, `${p} (${n})`)))));
  const by = {}, from = k => nf(rows.filter(r => r.from === k).length); for (const r of rows) if (r.about) by[r.about] = (by[r.about] || 0) + 1; $('#about').append(option('-', `general news (${nf(filter(rows, { about: '-' }).length)})`), ...Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => option(k, `${k} (${n})`)));
  $('#month').textContent = named(data.month); $('#world').textContent = data.world ? 'Where that is the same, the site in the higher group of the worldwide report comes first. Sites with the same numbers share a rank.' : 'Sites with the same average share a rank.';
  $('#who').textContent = `${from('s')} sites were put together by hand, ${from('r')} were picked by hand out of the most opened sites of Greece, ${from('w')} more come from Wikidata, and ${from('n')} are here only because their address sounds like news. Nobody has opened those last ones, so some may be something else.`;
  $('#when').textContent = `Collected on ${new Date(data.updated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}. The months go from ${named(data.months[0])} to ${named(data.month)}. A new month comes in when Google has published it.`;
}
function read() {
  const q = new URLSearchParams(location.search), has = (s, v) => [...s.options].some(o => o.value === v); $('#text').value = (q.get('q') || '').slice(0, 80); for (const k of ['place', 'about']) $('#' + k).value = has($('#' + k), q.get(k)) ? q.get(k) : ''; picks = picksOf(rows, q.get('site'));
}

async function whole() { const r = await fetch(`${FILES}${data.month.replace('-', '')}.csv.gz`, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`GitHub answered ${r.status}`); return month(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()); }
$('#look').addEventListener('submit', async e => {
  e.preventDefault(); const box = $('#found'), d = hostOf($('#address').value); if (!data) return toast('The list is still loading.'); if (!d) return toast('Write the address of a site, such as example.gr.');
  try { if (!report) { fill(box, h('p', { class: 'row muted' }, h('span', { class: 'spin' }), ' Reading the report')); report = await whole(); } } catch (x) { return fill(box, h('p', { class: 'note bad' }, `The report did not load: ${x.message}.`)); }
  const el = greek(''), odd = linksOf($('#address').value).map(l => verdict(l, rows, { el, tell: tell(el) })).find(v => !['site', 'unknown'].includes(v.kind)), g = report.get(d), known = rows.find(r => r.domain === d), inside = [...report.keys()].filter(k => k.endsWith('.' + d)).slice(0, 5); fill(box, h('p', {}, h('b', {}, d), g ? ` is in the ${groupName(g)} of Greece in ${named(data.month)}, among ${nf(report.size)} sites.` : ` is not among the ${nf(report.size)} sites that enough people in Greece opened in ${named(data.month)}.`, inside.length > 0 && ` Inside it: ${inside.map(k => `${k} (${groupName(report.get(k))})`).join(', ')}.`), odd && h('p', { lang: el ? 'el' : null }, h('b', {}, odd.lead), ' ', odd.lines.join(' ')), known && h('p', {}, `On the list it has rank ${span(known.rank, share.get(known.rank))}. `, h('button', { class: 'btn', type: 'button', onclick: () => show([known]) }, 'See its two years')));
});
$('#form').addEventListener('submit', e => { e.preventDefault(); draw(); if (matchMedia('(pointer:coarse)').matches) $('#text').blur(); }); for (const id of ['place', 'about', 'sure']) $('#' + id).addEventListener('change', () => draw()); $('#text').addEventListener('paste', e => { const s = e.clipboardData?.getData('text') || ''; if (!/\n/.test(s.trim())) return; e.preventDefault(); const t = e.target; t.setRangeText(s.trim().replace(/\s+/g, ' '), t.selectionStart, t.selectionEnd, 'end'); draw(); });
$('#text').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(draw, 180); });
$('#save').addEventListener('click', () => download(`greece-news-sites-${data.month}.csv`, toCsv(table(list, data)), 'text/csv')); $('#back').addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show([]); });

/** Light or dark as the system has it, until somebody chooses. */
const KEY = 'greece-news-sites:theme', root = document.documentElement, system = matchMedia('(prefers-color-scheme:light)'), look = t => { root.dataset.theme = t; $('#theme').setAttribute('aria-label', `Switch to the ${t === 'light' ? 'dark' : 'light'} theme`); $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim(); };
look(root.dataset.theme); $('#theme').addEventListener('click', () => { const t = root.dataset.theme === 'light' ? 'dark' : 'light'; look(t); try { localStorage.setItem(KEY, t); } catch { /* private window: lasts for this page */ } }); system.addEventListener('change', () => { try { if (localStorage.getItem(KEY)) return; } catch { /* no storage, no choice */ } look(system.matches ? 'light' : 'dark'); });

try {
  const facts = loadData('greek-news/facts.json').catch(() => null); data = await loadData('greek-news/index.json'); rows = ranked(data); const soon = await Promise.race([facts, new Promise(ok => setTimeout(ok, 2500))]); if (soon) withFacts(rows, soon); else facts.then(f => { if (f) { withFacts(rows, f); shown = ''; draw(); } }); share = shares(rows); lists(); read(); for (const s of $$('.part')) s.hidden = false; draw(); document.getElementById(location.hash.slice(1))?.scrollIntoView();
  // An address with # leads to a part of the same page, and nothing has to be drawn for it.
  addEventListener('popstate', () => { if (location.search === at) return; read(); draw(); });
} catch (e) { data = null; for (const s of $$('.part')) s.hidden = true; $('#one').hidden = true; $('#front').hidden = false; fill($('#wall'), h('p', { class: 'note bad' }, `The list did not load: ${e.message}. Try again in a while.`)); }
