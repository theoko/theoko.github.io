import { $, h, fill, toast, download, safeUrl } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { GROUPS, filter, groupName, hostOf, month, moves, ranked, regions, since, table } from './logic.js';
import { picksOf } from './site.js';
import { siteView } from './view.js';

const out = $('#out'), nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, FILES = 'https://raw.githubusercontent.com/InternetHealthReport/crux-top-lists-country/main/data/country/gr/';
const long = m => new Date(m + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const TITLE = document.title;
let data = null, rows = [], report = null, picks = [];
const picked = () => ({ text: $('#text').value, place: $('#place').value, about: $('#about').value, sure: $('#sure').checked });

/** Two years as small bars, the higher the group the taller the bar. */
const strip = r => h('span', { class: 'strip', role: 'img', 'aria-label': `${data.months.length} months: ${groupName(r.group)} ${since(r.codes, data.months)}`, title: `${groupName(r.group)} ${r.codes.length > 1 ? since(r.codes, data.months) : ''}` }, [...r.codes].map(c => h('i', { style: `--h:${+c ? Math.round((GROUPS.length + 1 - c) / GROUPS.length * 100) : 0}%` })));
const site = r => h('div', { class: 'site' }, h('a', { href: safeUrl('https://' + r.domain), rel: 'noopener' }, r.name), h('span', { class: 'muted small' }, [r.name !== r.domain && r.domain, r.year && `founded ${r.year}`, r.from === 'n' && 'known from its address alone'].filter(Boolean).map(x => x + ' · '), more(r)));
/** The link to the months of one site. With others on the page already, it stands next to them. */
const more = r => h('a', { class: 'muted', href: '?site=' + r.domain, 'aria-label': `More about ${r.name}`, onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show([r]); } }, 'more');
const COLS = [{ h: 'Rank', v: r => r.rank, r: 1 }, { h: 'Site', v: r => r.name, c: site }, { h: 'Group', v: r => r.group || 9, c: r => [groupName(r.group), data.world && r.world > 0 && h('div', { class: 'muted small' }, `${groupName(r.world)} worldwide`)] }, { h: 'Place or subject', v: r => r.place || r.about || null, c: r => [r.place, r.about].filter(Boolean).join(', ') }, { h: 'Two years', v: r => r.all, c: strip }];
const metric = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
const moved = (title, l, say) => l.length > 0 && h('div', { class: 'panel stack', style: 'gap:10px' }, h('h3', {}, title), h('ul', { class: 'small', style: 'margin:0;padding-left:18px' }, l.slice(0, 12).map(r => h('li', {}, h('a', { href: safeUrl('https://' + r.domain), rel: 'noopener' }, r.name), h('span', { class: 'muted' }, ` ${say(r)}`)))), l.length > 12 && h('p', { class: 'muted small' }, `and ${nf(l.length - 12)} more`));

/** Other sites at the top of the page, as a step that the back button undoes. */
function show(l) { picks = l; draw(true); const at = $('#one'); if (at) { at.focus({ preventScroll: true }); at.scrollIntoView({ block: 'nearest' }); } }

function draw(step = false) {
  if (!data) return; const o = picked(), l = filter(rows, o), m = moves(l), by = r => many(Math.max(1, Math.round(Math.abs(r.by))), 'group');
  fill(out, picks.length > 0 && siteView(rows, data, picks, { set: show, strip, toast }),
    h('dl', { class: 'metrics', style: 'margin:0' }, metric('News sites', nf(l.length)), metric('In the top 1,000', nf(l.filter(r => r.group === 1).length)), metric('Of one place', nf(l.filter(r => r.place).length)), metric('Month', long(data.month))),
    h('div', { class: 'row between' }, h('p', { class: 'muted small', style: 'max-width:44rem' }, 'The report puts sites in groups and does not say who is first inside one. The rank is the average group of the last 12 months. ' + (data.world ? 'Where that is the same, the site in the higher group of the worldwide report comes first. Sites with the same numbers share a rank.' : 'Sites with the same average share a rank.')), l.length > 0 && h('button', { class: 'btn sm', onclick: () => download(`greece-news-sites-${data.month}.csv`, toCsv(table(l, data)), 'text/csv') }, 'Save as a spreadsheet')),
    dataTable(COLS, l, { limit: 50, empty: 'No site fits. Take a wider place, or look the address up at the side.' }),
    (m.up.length > 0 || m.down.length > 0 || m.fresh.length > 0) && [h('h2', {}, 'Changed in a year'), h('p', { class: 'muted small' }, 'The last three months next to the same three a year before.'), h('div', { class: 'grid2' }, moved('Opened more', m.up, r => `up ${by(r)}, now ${groupName(r.group)}`), moved('Opened less', m.down, r => `down ${by(r)}, now ${groupName(r.group)}`), moved('Not in the report a year ago', m.fresh, r => `now ${groupName(r.group)}`))],
    h('details', {}, h('summary', {}, 'What these numbers are'), h('div', { class: 'stack small muted', style: 'gap:10px;margin-top:10px' },
      h('p', {}, 'Once a month Google publishes which sites are opened most in Chrome, per country. Visits from Safari, Firefox and from apps are not in it, so the order is about people who use Chrome and share their usage with Google. It counts pages that were opened, not people.'),
      h('p', {}, `The list has ${nf(rows.filter(r => r.from === 's').length)} sites put together by hand, ${nf(rows.filter(r => r.from === 'r').length)} that were picked by reading the names of the most opened sites, ${nf(rows.filter(r => r.from === 'w').length)} more from Wikidata, and ${nf(rows.filter(r => r.from === 'n').length)} that are among the top 10,000 in Greece and have an address like a news site. Nobody has read those last ones, so some may be something else.`),
      h('p', {}, 'A place is read from the address in most cases. A paper of a town with another kind of name stands without a place. It is not a judgment of what a site writes.'), h('p', {}, `Collected ${data.updated.slice(0, 10)}. Months: ${data.months[0]} to ${data.month}.`))),
  );
  const q = new URLSearchParams(Object.entries({ q: o.text.trim(), place: o.place, about: o.about }).filter(x => x[1])), one = picks.length ? 'site=' + picks.map(r => r.domain).join(',') : '', to = [q, one].map(String).filter(Boolean).join('&'); history[step ? 'pushState' : 'replaceState'](null, '', to ? '?' + to : location.pathname); document.title = picks.length ? `${picks.map(r => r.name).join(', ')}: Greece news sites` : TITLE;
}

const option = (v, t) => h('option', { value: v }, t);
function lists() {
  $('#place').append(option('-', `the whole country (${nf(rows.filter(r => !r.place).length)})`), ...regions(rows).map(g => h('optgroup', { label: g.name }, option(g.name, `${g.name}, all (${g.n})`), g.places.filter(p => p[0] !== g.name).map(([p, n]) => option(p, `${p} (${n})`)))));
  const by = {}; for (const r of rows) if (r.about) by[r.about] = (by[r.about] || 0) + 1; $('#about').append(option('-', 'news of every kind'), ...Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => option(k, `${k} (${n})`)));
}
function read() {
  const q = new URLSearchParams(location.search), has = (s, v) => [...s.options].some(o => o.value === v); $('#text').value = (q.get('q') || '').slice(0, 80); for (const k of ['place', 'about']) $('#' + k).value = has($('#' + k), q.get(k)) ? q.get(k) : ''; picks = picksOf(rows, q.get('site'));
}

async function whole() { const r = await fetch(`${FILES}${data.month.replace('-', '')}.csv.gz`, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`GitHub answered ${r.status}`); return month(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()); }
$('#look').addEventListener('submit', async e => {
  e.preventDefault(); const box = $('#found'), d = hostOf($('#site').value); if (!data) return toast('The list is still loading.'); if (!d) return toast('Write the address of a site, such as example.gr.');
  try { if (!report) { fill(box, h('div', { class: 'row muted small' }, h('span', { class: 'spin' }), ' Reading the report')); report = await whole(); } } catch (x) { return fill(box, h('div', { class: 'note bad' }, `The report did not load: ${x.message}.`)); }
  const g = report.get(d), known = rows.find(r => r.domain === d), inside = [...report.keys()].filter(k => k.endsWith('.' + d)).slice(0, 5); fill(box, h('div', { class: 'note' }, h('b', {}, d), g ? ` is in the ${groupName(g)} of Greece in ${long(data.month)}, among ${nf(report.size)} sites.` : ` is not among the ${nf(report.size)} sites that enough people in Greece opened in ${long(data.month)}.`, known && [` On the list it has rank ${known.rank}. `, h('button', { class: 'btn sm', type: 'button', onclick: () => show([known]) }, 'Its two years')], inside.length > 0 && ` Inside it: ${inside.map(k => `${k} (${groupName(report.get(k))})`).join(', ')}.`));
});
$('#form').addEventListener('submit', e => { e.preventDefault(); draw(); }); for (const id of ['place', 'about', 'sure']) $('#' + id).addEventListener('change', () => draw()); let typing = 0; $('#text').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(draw, 180); });
try { data = await loadData('greek-news/index.json'); rows = ranked(data); lists(); read(); draw(); addEventListener('popstate', () => { read(); draw(); }); } catch (e) { data = null; fill(out, h('div', { class: 'note bad' }, `The list did not load: ${e.message}. Try again in a while.`)); }
