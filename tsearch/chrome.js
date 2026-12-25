// Parts that every page of tSearch shares: the light and dark switch, icons, live pictures from Wikipedia and the filings data.
import { $, h, fill, getJson } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { counted } from '../stock-trends/market.js';
const ICON = { sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 2.5v2m0 15v2M2.5 12h2m15 0h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4', moon: 'M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z', close: 'M6 6l12 12M18 6 6 18' };
export const icon = (name, more = ICON) => h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: more[name] }));
export const nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`;
/** A day as people write it: Dec 9, 2026. */
export const date = d => new Date(d.slice(0, 10) + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
/** Light or dark as the system has it, until somebody chooses. `then` runs after every change. */
export function theme(then) {
  let own = false; try { own = !!localStorage.getItem('teddy-theme'); } catch { /* storage is blocked */ }
  const root = document.documentElement, b = $('.theme-toggle'), system = matchMedia('(prefers-color-scheme:light)'), paint = () => { const dark = root.dataset.theme !== 'light'; fill(b, icon(dark ? 'sun' : 'moon')); b.setAttribute('aria-label', dark ? 'Switch to the light theme' : 'Switch to the dark theme'); $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim(); then?.(); };
  const set = t => { root.dataset.theme = t; paint(); }; system.addEventListener('change', () => { if (!own) set(system.matches ? 'light' : 'dark'); });
  b.addEventListener('click', () => { own = true; set(root.dataset.theme === 'light' ? 'dark' : 'light'); try { localStorage.setItem('teddy-theme', root.dataset.theme); } catch { /* private window: the choice lasts for this page */ } }); paint();
}
/** A field on a map that offers names while somebody types. offers(text) gives [{ id, name, color }], done(id) runs for the one that was pressed or entered. */
export function finder(input, list, offers, done) {
  let items = [], sel = 0; const close = () => { list.hidden = true; items = []; input.setAttribute('aria-expanded', false); input.removeAttribute('aria-activedescendant'); };
  const paint = () => [...list.children].forEach((x, n) => { x.setAttribute('aria-selected', n === sel); if (n === sel) { x.scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', x.id); } });
  const take = x => { input.value = x.name.split(' — ')[0]; close(); input.blur(); done(x.id); if (document.activeElement === document.body) $('#sheet h2,#note button')?.focus({ preventScroll: true }); };
  input.addEventListener('input', () => { items = offers(input.value); sel = 0; if (!items.length) return close(); fill(list, items.map((x, n) => h('div', { class: 'gs-item', role: 'option', id: `${list.id}-${n}`, onmousedown: e => e.preventDefault(), onclick: () => take(x) }, h('span', { class: 'dot', style: `background:${x.color}` }), x.name))); list.hidden = false; input.setAttribute('aria-expanded', true); paint(); });
  input.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); input.blur(); } else if (!items.length) return; else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; paint(); } else if (e.key === 'Enter') { e.preventDefault(); take(items[sel]); } });
  input.addEventListener('blur', () => setTimeout(close, 150));
}
// On a phone the pages stand in a row that can be pushed sideways. The open one should be in sight. (A test reads the filings without a page.)
if (globalThis.document) $('.site-nav [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
const seen = new Map();
/** Picture and one-line description for up to 50 article titles, asked from Wikipedia when they are needed. */
export async function pictures(titles, size = 480) {
  const ask = titles.filter(t => !seen.has(t)).slice(0, 50); if (ask.length) {
    const j = await getJson('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', prop: 'pageimages|description', piprop: 'thumbnail', pithumbsize: size, pilimit: '50', redirects: '1', titles: ask.join('|') }), { timeout: 9000 }), back = new Map((j.query?.redirects || []).map(r => [r.to, r.from]));
    for (const p of j.query?.pages || []) for (const t of [p.title, back.get(p.title)]) if (t) seen.set(t, { src: p.thumbnail?.source || '', about: p.description || '' }); for (const t of ask) if (!seen.has(t)) seen.set(t, { src: '', about: '' });
  } return new Map(titles.map(t => [t, seen.get(t) || { src: '', about: '' }]));
}
let fil; /** Everything the Stock Trends collector has saved lately, in one place. Insider trades count as they do on Stock Trends: once when several holders report the same shares, and not at all at a price that cannot be right. `away` holds purchases that were not made on the market. */
export const filings = () => (fil ||= (async () => {
  const ix = await loadData('stock-trends/index.json'), days = (kind, n) => Promise.all(ix[kind].slice(0, n).map(d => loadData(`stock-trends/${kind}/${d}.json`).then(l => l.map(x => ({ ...x, f: d })), () => []))).then(l => l.flat()), [found, holders, house, tickers, highs] = await Promise.all([days('insiders', 10), days('holders', 10), loadData('stock-trends/congress.json'), loadData('stock-trends/tickers.json'), loadData('stock-trends/highs.json').catch(() => ({}))]);
  const { rows: insiders, away } = counted(found, highs); return { updated: ix.updated, from: ix.insiders.slice(0, 10).at(-1), to: ix.insiders[0], insiders, away, holders, tickers, congress: Object.entries(house.filings).flatMap(([id, f]) => f.trades.map(t => ({ ...t, id, name: f.name, dist: f.district, filed: f.filed, year: f.year }))) };
})().catch(e => { fil = null; throw e; }));
