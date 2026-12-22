// How much was written about a phrase, year by year: papers, Hacker News stories and views of its Wikipedia page. No DOM here, so tests can import it.
import { get } from './engine.js';

const E = encodeURIComponent, BACK = 9, APART = 5;
/** The years that are shown, the running one last. */
export const span = (now = new Date()) => Array.from({ length: BACK + 1 }, (_, i) => now.getUTCFullYear() - BACK + i);
const clean = q => q.replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim(), at = y => Date.UTC(y, 0, 1) / 1000, failed = r => { throw new Error(r.error); };
const perYear = j => new Map((j.group_by || []).map(g => [+g.key, +g.count]));

/** Rows of { y, v, n }: v is what is drawn, n how many things were counted. */
export const papers = (some, all, years) => years.map(y => { const n = some.get(y) || 0, of = all.get(y) || 0; return { y, n, v: of ? (n / of) * 1e5 : 0 }; });
/** Views a month, on average. A year without any month is left out, because the page may not have existed. */
export const views = (items, years) => { const m = new Map(); for (const x of items || []) { const y = +String(x.timestamp).slice(0, 4), a = m.get(y) || [0, 0]; m.set(y, [a[0] + x.views, a[1] + 1]); } return years.filter(y => m.has(y)).map(y => ({ y, n: m.get(y)[0], v: m.get(y)[0] / m.get(y)[1] })); };

export const PLACES = {
  papers: { name: 'Papers', unit: 'of every 100,000 papers of that year', source: 'OpenAlex', counted: true, ask: async (q, years, o) => { const url = f => `https://api.openalex.org/works?${f}group_by=publication_year`, [some, all] = await Promise.all([get(url(`filter=${E(`title_and_abstract.search:"${q}"`)}&`), o), whole(url(''), o)]); return some.ok ? papers(perYear(some.data), all, years) : failed(some); } },
  stories: { name: 'Hacker News', unit: 'stories in that year', source: 'Hacker News', counted: true, ask: async (q, years, o) => { const r = await Promise.all(years.map(y => get(`https://hn.algolia.com/api/v1/search?query=${E(`"${q}"`)}&tags=story&hitsPerPage=0&numericFilters=${E(`created_at_i>=${at(y)},created_at_i<${at(y + 1)}`)}`, o))), bad = r.find(x => !x.ok); if (bad) failed(bad); return years.map((y, i) => ({ y, n: r[i].data.nbHits, v: r[i].data.nbHits })); } },
  views: { name: 'Wikipedia', unit: 'views a month of its page', source: 'Wikimedia', ask: async (q, years, o, lang) => {
    const p = await get(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageprops&ppprop=disambiguation&titles=${E(q[0].toUpperCase() + q.slice(1))}`, o); if (!p.ok) failed(p); const page = p.data.query?.pages?.[0]; if (!page || page.missing || page.invalid || page.pageprops) return { none: page?.pageprops ? 'Wikipedia has several pages with this name.' : 'Wikipedia has no page with this name.' };
    const r = await get(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${lang}.wikipedia/all-access/user/${E(page.title.replace(/ /g, '_'))}/monthly/${years[0]}010100/${years.at(-1)}123100`, o); return r.ok ? { rows: views(r.data.items, years), page: page.title } : r.error === 'not_found' ? { none: 'Wikimedia has no views for its page yet.' } : failed(r);
  } },
};
let every = null;
/** How many papers there are of each year. Asked once, since every phrase is measured against it. */
async function whole(url, o) { every ??= get(url, o).then(r => (r.ok ? perYear(r.data) : failed(r))); try { return await every; } catch (e) { every = null; throw e; } }
export const forgetAll = () => { every = null; };

/** The last full year against five years before. Few things counted say little, so the step has to be larger than chance. */
export function change(rows, counted, now = new Date()) {
  const y = now.getUTCFullYear() - 1, a = rows.find(r => r.y === y - APART), b = rows.find(r => r.y === y); if (!a || !b) return { way: 'none', from: y - APART, to: y }; const out = { from: a.y, to: b.y, a, b, times: a.v > 0 ? b.v / a.v : null };
  if (counted && a.n + b.n < 20) return { ...out, way: 'few' }; if (!a.v || !b.v) return { ...out, way: a.v < b.v ? 'up' : a.v > b.v ? 'down' : 'few' };
  const step = Math.abs(Math.log(out.times)), least = Math.max(Math.log(1.2), counted ? 1.96 * Math.sqrt(1 / a.n + 1 / b.n) : 0); return { ...out, way: step < least ? 'same' : b.v > a.v ? 'up' : 'down' };
}
const num = v => (v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 100 ? String(Math.round(v)) : v === 0 ? '0' : String(+v.toPrecision(2))), many = t => (t >= 10 ? String(Math.round(t)) : t.toFixed(1).replace(/\.0$/, ''));
export const show = num;
/** One sentence for one place. */
export function says(c) {
  if (c.way === 'none') return `Nothing to compare: there is no number for ${c.from}.`; if (c.way === 'few') return 'Too few to say whether it grows.'; const by = `${num(c.b.v)} in ${c.to}, ${num(c.a.v)} in ${c.from}`; if (c.way === 'same') return `${by}. About the same.`; if (!c.times) return `${by}.`;
  return `${by}. ${c.times > 1 ? `${many(c.times)} times as many.` : `Down by ${Math.round((1 - c.times) * 100)}%.`}`;
}
/** The line on top. found: { id: change }. */
export function headline(found) {
  const l = way => Object.entries(found).filter(([, c]) => c.way === way).map(([id]) => ({ papers: 'papers', stories: 'Hacker News', views: 'Wikipedia views' })[id]), up = l('up'), down = l('down'), same = l('same'), and = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);
  if (up.length && !down.length && !same.length) return `More than five years ago: ${and(up)}.`; if (down.length && !up.length && !same.length) return `Less than five years ago: ${and(down)}.`; if (!up.length && !down.length) return same.length ? `About the same as five years ago: ${and(same)}.` : 'Too little is written about it to say.';
  return [up.length && `Up in ${and(up)}`, down.length && `down in ${and(down)}`, same.length && `level in ${and(same)}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) + ', compared with five years ago.';
}
/** Asks every place about one phrase. A place that does not answer has an error and does not stop the others. */
export async function trend(phrase, { now = new Date(), lang = 'en', ...o } = {}) {
  const q = clean(phrase), years = span(now), out = {}; if (!q) return out; await Promise.all(Object.entries(PLACES).map(async ([id, p]) => { try { const r = await p.ask(q, years, o, lang), rows = Array.isArray(r) ? r : r.rows; out[id] = rows ? { rows, page: r.page, change: change(rows, p.counted, now) } : { none: r.none }; } catch (e) { out[id] = { error: e.message }; } })); return out;
}
