// Parts that every teddy page shares: the light and dark switch, icons, live pictures from Wikipedia and the filings data.
import { $$, h, fill, getJson } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { counted } from '../stock-trends/market.js';
const ICON = { search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14', dark: 'M9 2c-1.05 0-2.05.16-3 .46 4.06 1.27 7 5.06 7 9.54s-2.94 8.27-7 9.54c.95.3 1.95.46 3 .46 5.52 0 10-4.48 10-10S14.520 2 9 2', light: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M11 1h2v3h-2zm0 19h2v3h-2zM1 11h3v2H1zm19 0h3v2h-3zM4.2 5.600l1.400-1.400 2.100 2.100-1.400 1.400zm12.100 12.100 1.400-1.400 2.100 2.100-1.400 1.400zM5.600 19.800l-1.400-1.400 2.100-2.100 1.400 1.400zM17.700 7.700l-1.400-1.400 2.100-2.100 1.400 1.400z' };
export const icon = name => h('svg', { class: 'ic', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: ICON[name] }));
export const nf = n => n.toLocaleString('en-US');
export function theme() {
  const root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)'), on = () => (root.getAttribute('data-theme') || (dark.matches ? 'dark' : 'light')) === 'dark';
  const paint = () => { for (const b of $$('.theme-toggle')) { fill(b, icon(on() ? 'light' : 'dark'), h('span', {}, on() ? 'light' : 'dark')); b.setAttribute('aria-label', on() ? 'Switch to light theme' : 'Switch to dark theme'); } };
  for (const b of $$('.theme-toggle')) b.addEventListener('click', () => { const t = on() ? 'light' : 'dark'; root.setAttribute('data-theme', t); try { localStorage.setItem('teddy-theme', t); } catch { /* private window: the choice lasts for this page */ } paint(); }); dark.addEventListener('change', paint); paint();
}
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
