// Day by day: what was filed on each trading day, one page for each, and the feed that brings them to a reader.
import { h, fill, toast, download } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { daysOf, dayText, longDay } from './daily.js';

const SEEN = 'stock-trends:day', FEED = 'https://theoko.github.io/data/stock-trends/feed.xml';
/** The collector writes the days down once. Without that file they are made here from the filings, which takes many requests. */
let all; export const dropDays = () => { all = null; }; const days = () => (all ||= (async () => {
  const made = await loadData('stock-trends/days.json').catch(() => null); if (made?.length) return made; const index = await loadData('stock-trends/index.json'), get = f => loadData('stock-trends/' + f), files = async k => Object.fromEntries((await Promise.all(index[k].slice(0, 34).map(d => get(`${k}/${d}.json`).then(l => [d, l], () => null)))).filter(Boolean));
  const [insiders, holders, congress, news, highs] = await Promise.all([files('insiders'), files('holders'), get('congress.json').then(d => d.filings, () => ({})), get('news.json').then(d => d.official, () => []), get('highs.json').catch(() => ({}))]); const l = daysOf({ insiders, holders, congress, news, highs, open: index.partial }); if (!l.length) throw new Error('none'); return l;
})().catch(e => { all = null; throw e; }));
const seen = () => { try { return localStorage.getItem(SEEN) || ''; } catch { return ''; } }, was = seen(), see = d => { if (d > seen()) try { localStorage.setItem(SEEN, d); } catch { /* private window: every day stays unmarked */ } };
const copy = (text, said, name) => navigator.clipboard.writeText(text).then(() => toast(said), () => download(name, text)), wait = t => h('div', { class: 'row muted' }, h('span', { class: 'spin' }), t), sorry = 'The filings did not load. Reload the page to try again.';
const feed = () => h('div', { class: 'feed' }, h('p', { class: 'small' }, 'Every trading day can come to you. Paste this address into any feed reader.'), h('div', { class: 'row' }, h('a', { class: 't mono small', href: FEED }, FEED.replace('https://', '')), h('button', { class: 'btn sm', type: 'button', onclick: () => copy(FEED, 'The feed address is on the clipboard.', 'feed.txt') }, 'Copy the address')));

const gist = b => { const of = (id, word) => { const p = b.parts.find(p => p.id === id); return p && `${word} ${p.lines.slice(0, 3).map(l => l.name).join(', ')}.`.replace(/\.\.$/, '.'); }; return [b.title + '.', of('buys', 'Most in'), of('many', 'Several insiders at'), of('house', 'House reports from')].filter(Boolean).join(' '); };

/** The last days as a list, for the foot of the brief. Days that came since the last visit are marked. */
export function dayList() {
  const list = h('div', {}, wait('Reading the last days')), box = h('div', { class: 'block', id: 'days' }, h('h2', { class: 'sect' }, 'Day by day'), list, feed());
  days().then(l => { fill(list, h('ul', { class: 'lines' }, l.slice(0, 10).map(b => h('li', {}, h('a', { class: 't', href: '#brief=' + b.day }, longDay(b.day)), was && b.day > was && h('span', { class: 'tag good new' }, 'New'), h('small', {}, gist(b)))))); see(l[0].day); }, () => fill(list, h('p', { class: 'muted' }, sorry)));
  return box;
}

let turn = 0;
export async function dayPage(host, day, { fail }) {
  const mine = ++turn; if (host.dataset.day !== day) { fill(host, h('div', { class: 'panel' }, wait('Reading the filings'))); host.dataset.day = day; } let l; try { l = await days(); } catch { if (mine === turn) fail(host, sorry); return; } if (mine !== turn) return;
  const i = l.findIndex(b => b.day === day), b = l[i], go = (x, name) => x && h('a', { class: 'btn', href: '#brief=' + x.day }, name), all = h('a', { class: 'btn', href: '#brief' }, 'Today’s brief');
  if (!b) return void fill(host, h('div', { class: 'narrow' }, h('header', { class: 'hero' }, h('h1', {}, 'No filings here for this day'), h('p', {}, `The days on file go from ${longDay(l.at(-1).day)} to ${longDay(l[0].day)}. Weekends and holidays have none.`)), h('div', { class: 'row' }, go(l[0], 'The last day'), all)));
  see(l[0].day);
  fill(host, h('div', { class: 'narrow' }, h('header', { class: 'hero' }, h('h1', {}, longDay(b.day)), h('p', {}, b.title + '.', b.open && ' This day is not complete. The SEC gives out the full list late in the evening, New York time.'), h('div', { class: 'row', style: 'margin-top:14px' }, go(l[i + 1], '← Day before'), go(l[i - 1], 'Day after →'), h('button', { class: 'btn', type: 'button', onclick: () => copy(dayText(b), 'This day is on the clipboard.', `filings-${b.day}.txt`) }, 'Copy'), all)),
    b.parts.map(p => h('div', { class: 'block', 'data-part': p.id }, h('h2', { class: 'sect' }, p.name), p.about && h('p', { class: 'muted small', style: 'margin-bottom:12px' }, p.about), h('ul', { class: 'lines' }, p.lines.map(x => h('li', {}, p.id === 'news' ? [h('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.text), h('small', {}, x.name)] : [x.to ? h('a', { class: 't', href: '#company=' + encodeURIComponent(x.to) }, x.name) : h('b', {}, x.name), x.of && ` ${x.of}`, h('small', {}, x.text + '. ', h('a', { href: x.url, target: '_blank', rel: 'noopener' }, 'Filing'))]))))),
    h('p', { class: 'muted small' }, 'Made from public filings alone: SEC Forms 4, 13D and 13G, the reports of the House Clerk, and the offices’ own announcements. Sales under $100,000 are not collected.'), h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'As a feed'), feed())));
}
