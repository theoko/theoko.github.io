// "is Sydney the capital of Australia", "ζει ο Μπομπ Ντίλαν": the card that says yes or no, with what Wikidata says. whether.js has the rules, this file asks and draws.
import { h, fill, safeUrl } from '../assets/lib/dom.js';
import { api } from './compare-card.js';
import { pagesOf } from './compare.js';
import { called, needs, told } from './facts.js';
import { pages, solve } from './fact-card.js';
import { inYear, lives, verdict, whether, within } from './whether.js';

const bare = t => t.replace(/\s*\([^)]*\)$/, ''), isGreek = s => /\p{Script=Greek}/u.test(s), ext = { target: '_blank', rel: 'noopener' }, HOST = 'www.wikidata.org';
const ask = async (entity, property) => (await api(HOST, { action: 'wbgetclaims', entity, ...(property && { property }) })).claims || {};
const names = async (ids, lang) => (ids.length ? called((await api(HOST, { action: 'wbgetentities', ids: ids.join('|'), props: 'labels|sitelinks', languages: lang === 'el' ? 'el|en|mul' : 'en|mul', sitefilter: 'enwiki' })).entities, ids, lang) : []);
const SAY = { en: { yes: 'Yes', no: 'No', alive: 'as far as Wikidata knows', dead: 'Wikidata knows of no death', country: 'Country', continent: 'Continent', member: 'Wikidata lists what it is a member of, and this is not there.' }, el: { yes: 'Ναι', no: 'Όχι', alive: 'από όσο ξέρουν τα Wikidata', dead: 'τα Wikidata δεν ξέρουν για θάνατο', country: 'Χώρα', continent: 'Ήπειρος', member: 'Τα Wikidata γράφουν πού είναι μέλος, και αυτό δεν είναι ανάμεσα.' } };

/** What Wikidata says to the question: { page, verdict, label, names, text, said, p }, or null when it does not settle it. engine finds the pages that a name can mean. */
export async function settleWhether(w, engine, lang, today) {
  const S = SAY[lang], find = name => pages({ name }, pagesOf(engine, name)), idsOf = l => l.filter(p => p?.id).map(p => p.id);
  if (w.ask === 'life') {
    for (const page of await find(w.of)) { if (!page?.id) continue; const claims = Object.assign({}, ...await Promise.all(needs('age').map(p => ask(page.id, p)))), r = lives(claims, +today.slice(0, 4)); if (!r) continue; const day = told(claims, r.dead ? 'P570' : 'P569', lang, today), old = !r.dead && told(claims, 'age', lang, today); return { page, verdict: r.dead === w.dead ? 'yes' : 'no', label: '', names: [], text: r.dead ? '' : w.dead ? S.dead : S.alive, said: [day && `${day.label}: ${day.text}`, old && old.text].filter(Boolean).join(', '), p: r.dead ? 'P570' : 'P569' }; }
    return null;
  }
  if (w.ask === 'in') {
    const targets = idsOf(await find(w.is)).slice(0, 2); if (!targets.length) return null;
    for (const page of await find(w.of)) { if (!page?.id || targets.includes(page.id)) continue; const r = await within(page.id, targets, ask); if (!r.verdict && !(r.country.length > 1)) continue; const l = await names(r.path ? r.path.slice(1) : [...r.country, ...r.continent].slice(0, 6), lang), of = ids => l.filter(n => ids.includes(n.id)).map(n => n.name).join(', '); if (!r.verdict) return { page, verdict: null, label: S.country, names: l, text: '', said: '', p: 'P17' }; return { page, verdict: r.verdict, label: '', names: [], text: '', said: r.path ? [bare(page.title), ...l.map(n => n.name)].join(' → ') : r.member ? S.member : [['country', of(r.country)], ['continent', of(r.continent)]].filter(x => x[1]).map(([k, v]) => `${S[k]}: ${v}`).join('. '), p: r.path ? '' : r.member ? 'P463' : 'P17' }; }
    return null;
  }
  const r = await solve({ p: w.p, name: w.of }, pagesOf(engine, w.of), lang, today); if (!r) return null; const { page, fact } = r, out = { page, label: fact.label, names: r.names, text: fact.text || '', said: '', p: fact.p };
  if (w.ask === 'year') return { ...out, verdict: inYear(fact.text, w.is) }; const ids = idsOf(await find(w.is)); if (!fact.ids) return null; if (w.ask === 'fact') return { ...out, verdict: verdict(w, fact, ids) };
  if (fact.ids.some(i => ids.includes(i))) return { ...out, verdict: 'yes' }; const to = ids.length ? await within(fact.ids[0], ids.slice(0, 2), ask) : { verdict: null }, l = to.path ? await names(to.path.slice(1), lang) : to.country?.length ? await names(to.country.slice(0, 2), lang) : []; return { ...out, verdict: to.verdict, said: l.length ? [r.names[0].name, ...l.map(n => n.name)].join(' → ') : '' };
}
const kept = new Map(), once = (key, f) => { if (!kept.has(key)) kept.set(key, f().catch(e => { kept.delete(key); throw e; })); return kept.get(key); };

/** The card for a yes-or-no question, or null when the search is none. open(doc) gives the attributes of a link to a page of the index. other() makes what stands there when Wikidata does not settle it. */
export function whetherCard(engine, query, { open, other = () => null, live = () => true, wait = 0 }) {
  const w = whether(query); if (!w) return null; const lang = isGreek(query) ? 'el' : 'en', el = lang === 'el', S = SAY[lang], label = h('div', { class: 'ov-label' }, el ? 'Απάντηση' : 'Answer'), card = (...inside) => h('div', { class: 'overview fact', lang, role: 'region', 'aria-label': el ? 'Απάντηση' : 'Answer' }, label, inside), box = h('div', {}, card(h('div', { class: 'ov-note asks', role: 'status' }, el ? 'Ρωτάω τα Wikidata…' : 'Asking Wikidata…'))), instead = () => { if (live()) fill(box, other()); };
  const link = n => { const d = n.title && engine.docs.find(x => x.t === n.title && !x.note && !x.own), url = n.title && safeUrl(`https://en.wikipedia.org/wiki/${encodeURIComponent(n.title.replace(/ /g, '_'))}`); return d ? h('a', open(d), n.name) : url ? h('a', { href: url, ...ext }, n.name) : n.name; };
  new Promise(r => setTimeout(r, wait)).then(() => (live() ? once(`${lang}|${query}`, () => settleWhether(w, engine, lang, new Date().toLocaleDateString('en-CA'))) : null)).then(r => {
    if (!live()) return; if (!r) return instead(); const sub = engine.docs.find(d => d.t === r.page.title && !d.note && !d.own), of = (el && sub?.e) || bare(r.page.title), what = r.names.length ? r.names.slice(0, 6).map((n, i) => [i > 0 && ', ', link(n)]) : r.text;
    fill(box, card(h('p', { class: 'fact-of' }, r.label ? `${of} · ${r.label}` : of), h('p', { class: `fact-is${r.names.length > 2 ? ' many' : ''}` }, r.verdict && S[r.verdict], r.verdict && what && what.length > 0 && (r.names.length || w.ask === 'year' ? ': ' : ', '), what), r.said && h('p', { class: 'fact-said' }, r.said),
      h('div', { class: 'ov-note' }, el ? 'Από τα ' : 'From ', h('a', { href: `https://www.wikidata.org/wiki/${r.page.id}${r.p ? '#' + r.p : ''}`, ...ext }, `Wikidata: ${bare(r.page.title)}`), el ? ' (CC0), μόλις τώρα.' : ' (CC0), asked just now.')));
  }).catch(instead);
  return box;
}
