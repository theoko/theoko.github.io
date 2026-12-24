// "Greece vs Portugal", "which is bigger, Crete or Cyprus", "how far is Athens from Sparta": the card that puts two subjects next to each other. compare.js and which.js have the rules, this file asks Wikipedia and Wikidata and draws.
import { h, fill, getJson, safeUrl } from '../assets/lib/dom.js';
import { sentences } from './engine.js';
import { words } from './text.js';
import { alike, besides, kindred, pairOf, pairUp, rowsOf, times, vague, wanted } from './compare.js';
import { distance, pairIn, settle } from './which.js';

const bare = t => t.replace(/\s*\([^)]*\)$/, ''), greek = s => /\p{Script=Greek}/u.test(s), ext = { target: '_blank', rel: 'noopener' };
export const api = (host, o) => getJson(`https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...o }), { timeout: 12000 });
const WANT = { prop: 'extracts|pageprops|description|pageimages|pageviews', pvipdays: '7', exintro: '1', explaintext: '1', exsentences: '2', exlimit: 'max', piprop: 'thumbnail', pithumbsize: '240', pilimit: 'max', ppprop: 'wikibase_item|disambiguation' };
const page = (wiki, p) => (p && !p.missing && p.pageprops && !('disambiguation' in p.pageprops) ? { wiki, title: p.title, about: p.description || '', text: p.extract || '', src: p.thumbnail?.source || '', id: p.pageprops.wikibase_item || '', read: Object.values(p.pageviews || {}).reduce((s, n) => s + (n || 0), 0) } : null);
/** The pages of one wiki that the names lead to. null for a name with several meanings or without a page. */
export async function look(wiki, names) { const { query: q } = await api(`${wiki}.wikipedia.org`, { action: 'query', titles: names.join('|'), redirects: '1', ...WANT }), step = (l, t) => l?.find(x => x.from === t)?.to || t; return names.map(n => { const t = step(q.redirects, step(q.normalized, n)), p = page(wiki, q.pages?.find(x => x.title === t)); return vague(p) ? null : p; }); }
/** Pages with this name in their title: the ones that Wikipedia offers first, and those that also mention the other subject. */
export async function among(wiki, name, other) {
  const ask = o => api(`${wiki}.wikipedia.org`, { action: 'query', redirects: '1', ...o, ...WANT }).then(j => (j.query?.pages || []).map(p => page(wiki, p)).filter(Boolean)); return (await Promise.all([ask({ generator: 'prefixsearch', gpssearch: name, gpslimit: '15' }), ask({ generator: 'search', gsrsearch: `intitle:"${name.replace(/"/g, '')}" ${bare(other)}`, gsrlimit: '15' })])).flat();
}
/** The page of each side, and what else each name can mean when that had to be looked up. */
async function find({ a, b }, pair) {
  const both = pair[0] && pair[1], own = (d, n) => d && (both || words(bare(d.t)).join() === words(n).join()), names = [a, b].map((n, i) => (own(pair[i], n) && !(greek(a) && greek(b) && !both) ? pair[i].t : n[0].toUpperCase() + n.slice(1))), wiki = names.map(n => (greek(n) ? 'el' : 'en')), out = wiki[0] === wiki[1] ? await look(wiki[0], names) : (await Promise.all(names.map((n, i) => look(wiki[i], [n])))).flat();
  const said = [a, b], one = wiki[0] === wiki[1], got = [[], []], asked = [], list = i => (asked[i] ||= among(wiki[i], said[i], out[1 - i]?.title || said[1 - i]).then(l => (got[i] = l))), end = p => ({ p, also: p.map((x, i) => (x ? besides(got[i], said[i], x) : [])) });
  if (!out[0] && !out[1]) { const l = await Promise.all([list(0), list(1)]), p = one && pairUp(...l, said); if (p) return end(p); }
  for (const i of [0, 1]) if (!out[i]) out[i] = kindred(await list(i), said[i], out[1 - i] || { title: said[1 - i], about: '' });
  // Two things of a different kind: perhaps one of the names was read wrongly, or both. "Nile vs Amazon" is about the river.
  if (out[0] && out[1] && one && out[0].about && out[1].about && !alike(out[0].about, out[1].about)) {
    for (const i of [1, 0]) { const p = kindred(await list(i).catch(() => []), said[i], out[1 - i], out[i]); if (p) { out[i] = p; return end(out); } }
    return end(pairUp(await list(0).catch(() => []), await list(1).catch(() => []), said, out) || out);
  }
  return end(out);
}
/** The rows, and for a question about the two its answer: { rows, told: { text, road? } or null }. */
async function facts(x, y, s) {
  if (!x.id || !y.id || x.id === y.id) return { rows: [], told: null }; const el = greek(s.a) && greek(s.b), ask = (ids, props) => api('www.wikidata.org', { action: 'wbgetentities', ids: ids.join('|'), props, ...(/labels/.test(props) && { languages: el ? 'el|en' : 'en' }) }), { entities: e } = await ask([x.id, y.id], s.ask ? 'claims|labels' : 'claims'), a = e?.[x.id]?.claims, b = e?.[y.id]?.claims, want = wanted(a, b), names = {};
  for (let i = 0; i < want.length; i += 50) for (const [k, v] of Object.entries((await ask(want.slice(i, i + 50), 'labels')).entities || {})) if (v.labels?.en) names[k] = v.labels.en.value;
  const [A, B] = [x, y].map(p => (el && e?.[p.id]?.labels?.el?.value) || e?.[p.id]?.labels?.en?.value || bare(p.title)), text = s.by ? settle(s, a, b, A, B, el) : ''; return { rows: rowsOf(a, b, names, [x.id, y.id]), told: s.ask === 'far' ? distance(a, b, A, B, el) : text ? { text } : null };
}
/** What is known about the two sides: the Wikipedia page of each (null when a name is not clear), what else each name can mean, the rows, and what answers a question about them. rows is null when Wikidata did not answer. */
export async function gather(s, pair) { const { p: [x, y], also } = await find(s, pair); return { x, y, also, ...(x && y ? await facts(x, y, s).catch(() => ({ rows: null, told: null })) : { rows: [], told: null }) }; }
const kept = new Map(), answer = (key, s, pair) => { if (!kept.has(key)) kept.set(key, gather(s, pair).then(r => { if (!r.rows) kept.delete(key); return r; }, e => { kept.delete(key); throw e; })); return kept.get(key); };

/** The card for a search that names two subjects, or null. tools: { open(doc), below(a, b) } where below() draws how the two pages connect. */
export function compareCard(engine, query, { open, below }) {
  const s = pairIn(query); if (!s) return null; const el = greek(s.a) && greek(s.b); let pair = pairOf(engine, s); if (s.loose && !(pair[0] && pair[1])) return null;
  const head = [h('div', { class: 'vs-side' }), h('div', { class: 'vs-side' })], table = h('div', { class: 'vs-rows' }, h('div', { class: 'ov-note' }, 'Asking Wikidata for facts that both have…')), note = h('div', { class: 'ov-note' }), link = h('div'), more = h('div'), said = h('div', { class: 'ov-text', role: 'status', ...(el && { lang: 'el' }) }), box = h('div', { class: 'overview vs' }, h('div', { class: 'ov-label' }, !s.ask ? '✦ SIDE BY SIDE' : el ? '✦ ΑΠΑΝΤΗΣΗ' : '✦ ANSWER'), said, h('div', { class: 'vs-head' }, head), table, link, more, note);
  const side = (i, p) => { const d = pair[i], name = d ? bare(d.t) : p ? bare(p.title) : [s.a, s.b][i], url = p ? safeUrl(`https://${p.wiki}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`) : null; const letter = () => h('span', { class: 'vs-none', 'aria-hidden': 'true' }, name[0].toUpperCase()); fill(head[i], p?.src ? h('img', { src: safeUrl(p.src), alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.replaceWith(letter()) }) : letter(), h('div', {}, h('h2', { class: 'h5' }, d ? h('a', open(d), name) : url ? h('a', { href: url, ...ext }, name) : name), p?.about && h('div', { class: 'src' }, p.about), h('p', {}, d ? sentences(d.b)[0] || '' : p ? sentences(p.text)[0] || p.text : ''))); };
  side(0); side(1);
  const NONE = { which: ['Wikidata has no figure for both that settles this.', 'Τα Wikidata δεν έχουν ένα στοιχείο και για τα δύο που να το λύνει.'], far: ['Wikidata does not say for both where on the Earth they are.', 'Τα Wikidata δεν λένε και για τα δύο πού βρίσκονται πάνω στη Γη.'], taste: ['No figure settles that. These are the facts that both have.', 'Αυτό δεν το λύνει κάποιο στοιχείο. Αυτά είναι όσα ξέρουμε και για τα δύο.'] };
  /** The answer to the question, above the two. */
  const tell = (told, rows) => { if (s.ask && rows) fill(said, h('p', {}, told?.text || NONE[s.ask === 'is' ? 'which' : s.ask][el ? 1 : 0]), told?.road && h('p', { class: 'ov-note' }, h('a', { href: told.road, ...ext }, el ? 'Ο δρόμος στο OpenStreetMap' : 'The way by road on OpenStreetMap'), el ? '. Η ευθεία μετριέται ανάμεσα στα σημεία που δίνουν τα Wikidata, για μια χώρα περίπου στη μέση της.' : '. The line is measured between the points that Wikidata gives, for a country about its middle.')); };
  answer(query, s, pair).then(({ x, y, also, rows, told }) => {
    pair = [x, y].map((p, i) => (p ? (p.wiki === 'en' && engine.docs.find(d => d.t === p.title && !d.note && !d.own)) || null : pair[i])); if (x && y && pair[0] && pair[1]) fill(link, below(pair[0].i, pair[1].i));
    side(0, x); side(1, y); const lost = [!x && s.a, !y && s.b].filter(Boolean); if (lost.length) { fill(table, h('p', {}, `Wikipedia has no page that is clearly called ${lost.map(n => `“${n}”`).join(' or ')}. Try its full name.`)); return; }
    const both = [x, y]; fill(more, also.map((l, i) => l.length > 0 && h('div', { class: 'vs-also' }, `“${[s.a, s.b][i]}” can also be `, l.map((t, n) => [n > 0 && ', ', h('a', { href: '?q=' + encodeURIComponent([0, 1].map(j => (j === i ? t : both[j].title)).join(' vs ')) }, t)]))));
    if (x.title !== y.title || x.wiki !== y.wiki) tell(told, rows);
    if (x.title === y.title && x.wiki === y.wiki) fill(table, h('p', {}, 'Both names lead to the same page.')); else if (!rows) fill(table, h('p', {}, 'Wikidata did not answer. Search again in a moment to see the facts.')); else if (!rows.length) fill(table, h('p', {}, 'Wikidata has no fact that can be compared for these two.')); else draw(rows, bare(x.title), bare(y.title));
    const L = (href, t) => h('a', { href, ...ext }, t); fill(note, rows?.length ? ['Facts from ', L(`https://www.wikidata.org/wiki/${x.id}`, `Wikidata: ${bare(x.title)}`), ' and ', L(`https://www.wikidata.org/wiki/${y.id}`, bare(y.title)), ' (CC0), asked just now. Only what is known about both is shown. '] : '', 'Descriptions from Wikipedia (', L('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), ').');
  }, () => { if (!pair[0] && !pair[1]) box.remove(); else fill(table, h('p', {}, 'Wikipedia did not answer. Search again in a moment to see the facts.')); });
  function draw(rows, a, b) {
    const cell = (r, f, share, up) => h('td', {}, h('div', {}, f.text, f.year && r.a.year !== r.b.year ? h('small', {}, ` ${f.year}`) : null, up && h('span', { class: 'vs-times' }, times(r.ratio))), r.ratio && h('i', { class: 'vs-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(1.5, 100 * share)}%` })));
    fill(table, h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, h('span', { class: 'vs-hide' }, 'Fact')), h('th', { scope: 'col' }, a), h('th', { scope: 'col' }, b))), h('tbody', {}, rows.map(r => { const clear = r.ratio && (r.ratio > 1.05 || r.ratio < 1 / 1.05); return h('tr', {}, h('th', { scope: 'row' }, r.label), r.same ? h('td', { colspan: 2, class: 'vs-same' }, r.a.text, h('small', {}, ' both')) : [cell(r, r.a, Math.min(1, r.ratio), clear && r.ratio > 1), cell(r, r.b, Math.min(1, 1 / r.ratio), clear && r.ratio < 1)]); }))));
  }
  return box;
}
