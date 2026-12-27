// The page that answers a question from the search field. It comes with the first question. ask.js finds the answer.
import { h, fill, safeUrl } from '../assets/lib/dom.js';
import { EXAMPLES, answer, knows } from './ask.js';
import { listed, tell, ticker } from './dial-page.js';

export { knows };
/** The address of the answer to a question. */
export const askFor = q => '#ask=' + encodeURIComponent(q);
/** A question as a heading: with a capital, and never all in capitals. */
export const heading = q => { const t = q.replace(/\s+/g, ' ').trim().slice(0, 160), s = t === t.toUpperCase() && t.includes(' ') ? t.toLowerCase() : t; return s.charAt(0).toUpperCase() + s.slice(1); };
/** The first sentence of an answer, which stands large, and the others. "Tapestry, Inc. sold" does not end after "Inc." */
export const split = say => { const m = say.match(/^.*?(?:[a-z]{2}|[\d”’%)])[.](?= [A-Z0-9“])/g)?.find(s => !/\b(?:Inc|Corp|Co|Ltd|Jr|Sr|St|Dr|Mr|Mrs|Ms|vs)\.$/.test(s)); return m && m.length < say.length ? [m, say.slice(m.length + 1)] : [say, '']; };

const out = (url, t) => { const u = safeUrl(url); return u ? h('a', { href: u, target: '_blank', rel: 'noopener' }, t) : t; }, to = ([url, name], cls = 'btn') => (/^(?:#|\.\.\/)/.test(url) ? h('a', { class: cls, href: url }, name) : h('a', { class: cls, href: safeUrl(url), target: '_blank', rel: 'noopener' }, name));
/** One line: who or what, what was done, and when it was filed, with the way to the report. */
function line(l) {
  if (l.whole) return h('li', {}, out(l.url, l.name), l.note && h('small', {}, l.note));
  const name = l.t ? [ticker(l.t), l.name && l.name !== l.t && ` ${l.name}`] : l.name && (l.to ? h('a', { class: 't', href: l.to }, l.name) : h('b', {}, l.name)), more = [name && l.text, l.note].filter(Boolean).map(s => s.replace(/\.$/, '') + '.').join(' ');
  return h('li', {}, name || l.text, (more || l.url) && h('small', {}, more, l.url && [' ', out(l.url, 'Report')]));
}
const part = p => h('div', { class: 'block' }, h('h2', { class: 'sect' }, p.name), p.about && h('p', { class: 'muted small ask-about' }, p.about), p.lost ? h('p', { class: 'muted' }, 'These did not load. Reload the page to try again.') : h('ul', { class: 'lines' }, p.lines.map(line)), p.link && h('p', { class: 'small ask-link' }, h('a', { href: p.link[0] }, p.link[1])));

const bare = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let turn = 0;
/** src: see answer(). field(): the field for the next question. go(address): opens a page that is the answer by itself, in place of this one. */
export async function askPage(host, text, { src, field, go, here }) {
  let q = heading(text || ''); const me = ++turn, mine = () => me === turn && here(), more = () => h('div', { class: 'block ask-next' }, h('h2', { class: 'sect' }, q ? 'Ask something else' : 'Such as'), q && field(), h('div', { class: 'picks' }, EXAMPLES.filter(e => bare(e) !== bare(q)).slice(0, 5).map(e => h('a', { class: 'btn', href: askFor(e) }, e))));
  const draw = (sub, ...rest) => fill(host, h('div', { class: 'narrow' }, h('header', { class: 'hero' }, h('h1', { class: q.length > 60 ? 'long' : null }, q || ['Ask about ', h('i', {}, 'stocks.')]), sub), rest));
  if (!q) return draw(h('p', {}, 'Who bought or sold a share, what a fund or a House member trades, how fearful a share is, and when results come.'), field(), more());
  draw(null, h('div', { class: 'block row muted' }, h('span', { class: 'spin' }), 'Reading the filings'));
  let a; try { a = await answer(text, src); } catch { if (mine()) { draw(null, h('div', { class: 'note bad' }, 'The filings did not load. Reload the page to try again.')); tell('The filings did not load.', 0); } return; }
  if (!mine()) return; if (a.go) return go(a.go);
  const i = a.head ? q.toLowerCase().indexOf(a.head.toLowerCase()) : -1; if (i >= 0) q = q.slice(0, i) + a.head + q.slice(i + a.head.length); // "who bought nvidia" stands there with the name as it is written
  const [first, rest] = split(a.say), links = (a.links || []).filter(([u]) => !u.startsWith('#company=') || listed(decodeURIComponent(u.slice(9))));
  draw(null, h('div', { class: 'block' }, h('p', { class: 'answer' }, first), rest && h('p', {}, rest), a.near?.length > 0 && h('div', { class: 'ask-near' }, h('p', { class: 'muted small' }, 'Did you mean one of these?'), h('div', { class: 'picks' }, a.near.map(x => to(x)))), links.length > 0 && h('div', { class: 'row ask-near' }, links.map(x => to(x)))),
    (a.parts || []).map(part), a.based?.length > 0 && h('p', { class: 'muted small' }, a.based.join(' ')), more());
  tell(a.say, 0);
}
