// The card that answers "how does X link to Y": it asks Wikipedia for both pages and for the ones between them, and shows what they say. ties.js has the rules.
// Where the browser has a language model of its own, that model turns the sentences into one answer. Nothing leaves the browser for it.
import { h, fill, safeUrl } from '../assets/lib/dom.js';
import { api } from './compare-card.js';
import { RULES, cited, cut, evidence, namer, promptFor, sound, tie } from './ties.js';

const EN = 'en.wikipedia.org', ext = { target: '_blank', rel: 'noopener' }, bare = t => t.replace(/\s*\([^)]*\)$/, ''), greek = s => /\p{Script=Greek}/u.test(s);
const person = about => /\(\s*(?:born|c\.|\d{3,4}\s*[–-])|\(\d{3,4}[–-]\d{2,4}\)/.test(about || '');
/** One page with its whole text and the other names that lead to it, or null. */
async function page(title, ask) {
  const j = await ask(EN, { action: 'query', titles: title, redirects: '1', prop: 'extracts|redirects|info|description|pageprops', explaintext: '1', inprop: 'url', rdprop: 'title|fragment', rdnamespace: '0', rdlimit: 'max', ppprop: 'disambiguation' }), p = j.query?.pages?.[0]; if (!p || p.missing || !p.extract || p.pageprops?.disambiguation !== undefined) return null;
  const others = (p.redirects || []).filter(r => !r.fragment).map(r => r.title); return { title: p.title, url: p.fullurl, text: p.extract, others, names: namer(p.title, others, person(p.description)) };
}
/** The English page that a name in the question means. Greek names go through the Greek Wikipedia. */
async function meant(name, ask) {
  if (greek(name)) { const j = await ask('el.wikipedia.org', { action: 'query', generator: 'search', gsrsearch: name, gsrlimit: '3', prop: 'langlinks', lllang: 'en', lllimit: 'max' }), l = (j.query?.pages || []).sort((a, b) => a.index - b.index).map(p => p.langlinks?.[0]?.title).filter(Boolean); return l.length ? page(l[0], ask) : null; }
  const own = await page(name[0].toUpperCase() + name.slice(1), ask); if (own) return own; const j = await ask(EN, { action: 'query', list: 'search', srsearch: name, srlimit: '3', srprop: '' }); for (const x of j.query?.search || []) { const p = await page(x.title, ask); if (p) return p; } return null;
}
/** Pages that the opening of `near` names and that lead to `far`, the ones that its text names most often first. */
async function between(near, far, from, ask, most) {
  const j = await ask(EN, { action: 'parse', page: near.title, section: '0', prop: 'links', redirects: '1' }), list = cut(near.text), open = list.filter(x => !x.part).map(x => x.s).join(' '), all = list.map(x => x.s).join(' '), own = t => t === near.title || t === far.title || near.others.includes(t) || far.others.includes(t);
  const l = (j.parse?.links || []).filter(x => x.ns === 0 && x.exists !== false && !own(x.title)).map(x => ({ title: x.title, names: namer(x.title) })).filter(x => x.names.test(open)).map(x => ({ ...x, n: (all.match(new RegExp(x.names.source, 'gu')) || []).length })).sort((a, b) => b.n - a.n).slice(0, 40); if (!l.length) return [];
  const lead = await ask(EN, { action: 'query', titles: l.map(x => x.title).join('|'), redirects: '1', prop: 'links', pltitles: [far.title, ...far.others.slice(0, 45)].join('|'), pllimit: 'max' }), go = new Map((lead.query?.redirects || []).map(r => [r.from, r.to])), yes = new Set((lead.query?.pages || []).filter(p => p.links?.length).map(p => p.title)), seen = new Set();
  const good = l.map(x => ({ ...x, to: go.get(x.title) || x.title })).filter(x => yes.has(x.to) && !own(x.to) && !seen.has(x.to) && seen.add(x.to)).slice(0, most);
  return (await Promise.all(good.map(x => page(x.to, ask).then(p => p && { ...p, own: p.names, names: x.names, from }, () => null)))).filter(Boolean);
}
/** Everything the card knows, in two steps: `early` gets what the two pages say of each other, the end has the pages between them too. null when one of the two has no page. */
export async function gather(x, y, { ask = api, early = () => {} } = {}) {
  const [a, b] = await Promise.all([x, y].map(n => (n.title ? page(n.title, ask).then(p => p || meant(bare(n.title), ask)) : meant(n.name, ask)))); if (!a || !b || a.title === b.title) return null; early(tie(a, b));
  const mid = (await Promise.all([between(a, b, 'a', ask, 4), between(b, a, 'b', ask, 3)].map(p => p.catch(() => [])))).flat(); return tie(a, b, mid.filter((c, i) => mid.findIndex(d => d.title === c.title) === i));
}

/** The model that Chrome keeps on the device: 'available', 'downloadable', 'downloading' or '' where there is none. */
const model = async () => { try { return (await globalThis.LanguageModel?.availability({ expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] })) || ''; } catch { return ''; } };
async function write(question, t, list, down) {
  const s = await LanguageModel.create({ initialPrompts: [{ role: 'system', content: RULES }], expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }], monitor: m => m.addEventListener('downloadprogress', e => down(e.loaded)) });
  try { let text = ''; for await (const x of s.promptStreaming(promptFor(question, bare(t.a.title), bare(t.b.title), list))) { text = x.startsWith(text) && text ? x : text + x; if (text.length > 1600) break; } return text; } finally { s.destroy(); }
}

/** A place that fills itself. question: what was typed. x, y: { title } for a page that is known, { name } for one to look up. live(): whether the visitor is still on this answer. found(answer): once, when the pages say something. */
export function tieCard(question, x, y, { live = () => true, found = () => {} } = {}) {
  const answer = h('div', { hidden: true }), said = h('div', {}, h('p', { class: 'ov-note', role: 'status' }, 'Reading both pages on Wikipedia…')), box = h('div', { class: 'ties' }, answer, said);
  const link = (s, text) => { const u = safeUrl(s.page.url + (s.part ? '#' + encodeURIComponent(s.part.replace(/ /g, '_')) : '')); return h('a', { href: u, title: s.page.title, ...ext }, text); };
  const draw = (t, list) => { const no = s => h('sup', {}, link(s, `[${list.findIndex(e => e.s === s.s) + 1}]`)), quote = s => h('p', { style: 'margin:6px 0 0' }, s.s, ' ', no(s)), name = p => h('b', {}, bare(p.title)), about = p => t.direct.filter(s => s.page.title === p.title);
    fill(said, [[t.a, t.b], [t.b, t.a]].map(([p, o]) => about(p).length > 0 && h('div', { style: 'margin-top:12px' }, h('div', { class: 'ov-note' }, 'What the page ', name(p), ' says about ', name(o)), about(p).map(quote))), t.through.map(m => h('div', { style: 'margin-top:12px' }, h('div', { class: 'ov-note' }, 'Through ', name(m.page)), !t.direct.some(s => s.s === m.first.s) && quote(m.first), quote(m.then))), h('p', { class: 'ov-note' }, 'Word for word from Wikipedia, read just now. CC BY-SA 4.0. The numbers lead to the place of each sentence.')); };
  const tell = (t, list, kind) => {
    if (![...t.direct, ...t.through.map(m => m.then)].some(s => !list.find(e => e.s === s.s).told)) return; // nothing but claims: the quotes stand alone
    const text = h('p', { style: 'margin:0', 'aria-live': 'polite' }), note = h('p', { class: 'ov-note', style: 'margin:6px 0 0' }), show = s => fill(text, cited(s, list.length).map(c => (typeof c === 'number' ? h('sup', {}, link(list[c - 1], `[${c}]`)) : c)));
    const run = async () => { answer.hidden = false; fill(answer, text, note); fill(note, 'The model in your browser is writing…'); try { const s = (await write(question, t, list, p => live() && kind !== 'available' && fill(note, `Chrome is downloading its model: ${Math.round(p * 100)}%`))).trim(); if (!live()) return; if (!sound(s, list, question)) throw new Error('not from the sentences'); show(s); fill(note, 'Written by the language model in your browser, from the numbered sentences below and nothing else, without the ones that pass on what somebody claims. It can be wrong, so check the sources.'); } catch { fill(answer); answer.hidden = true; } };
    if (kind === 'available') return run(); if (kind) { answer.hidden = false; fill(answer, h('button', { class: 'linkish', type: 'button', onclick: run }, 'Write it as one answer'), h('span', { class: 'ov-note' }, ' with Chrome’s own model. Chrome downloads it once, a few gigabytes, and runs it on this device.')); }
  };
  (async () => {
    const kind = model(); let t; try { t = await gather(x, y, { early: e => { if (live() && e.direct.length) draw(e, evidence(e)); } }); } catch { if (live()) fill(said, h('p', { class: 'ov-note' }, 'Wikipedia did not answer, so there is only what the links say.')); return; }
    if (!live()) return; if (!t || (!t.direct.length && !t.through.length)) return fill(said, h('p', { class: 'ov-note' }, t ? 'Neither page says anything about the other, and no page that they name joins them.' : 'Wikipedia has no page that is clearly one of the two.')); const list = evidence(t); draw(t, list); found(t); tell(t, list, await kind);
  })(); return box;
}
