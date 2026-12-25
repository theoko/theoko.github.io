// The card for "who won the Nobel Prize in Physics in 1921". prize-ask.js reads the search and finds the answer, this file loads the list and draws.
import { h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { answerPrize } from './prize-ask.js';

let list = null; const read = () => { list ??= loadData('prizes/index.json'); list.catch(() => { list = null; }); return list; };
const page = name => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(name.replace(/ /g, '_'));

export const prizeCard = ({ gone, say, big, note, link }) => ({
  prize: (q, box) => {
    const { el } = q, t = (en, gr) => (el ? gr : en), body = h('div', {}, h('div', { class: 'in-say asks' }, t('Looking in the list…', 'Ψάχνω στον κατάλογο…'))); box.lang = el ? 'el' : 'en'; box.hidden = !!q.loose;
    read().then(d => {
      const a = answerPrize(q, d); if (!a) return gone(box); box.hidden = false;
      const person = ([name, gr, at]) => (at === 1 ? (el && gr) || name : link(page(at || name), (el && gr) || name)), part = x => (typeof x === 'string' ? x : x.quote ? h('q', { lang: 'en' }, x.quote) : person(d.things[x.i])), parts = l => (Array.isArray(l) ? l : [l]).map(part), more = h('div', {}), all = () => fill(more, a.more.map(l => say(parts(l))));
      if (a.more.length) fill(more, h('button', { class: 'linkish', type: 'button', onclick: all }, t(`and ${a.more.length} more`, `και άλλα ${a.more.length}`)));
      const from = [a.nobel && [link('https://www.nobelprize.org/organization/developer-zone-2/', t('the service of the Nobel Prize', 'την υπηρεσία του Βραβείου Νόμπελ'))], a.wiki && [link('https://www.wikidata.org/', t('Wikidata', 'τα Wikidata')), t(', with corrections', ', με διορθώσεις')]].filter(Boolean), at = new Date(d.updated).toLocaleDateString(t('en-US', 'el-GR'), { day: 'numeric', month: 'long', year: 'numeric' });
      fill(body, say(parts(a.ask)), a.answer.length > 0 && big(parts(a.answer)), a.lines.map(l => say(parts(l))), more, note(a.note && a.note + ' ', t('From ', 'Από '), from.map((x, i) => [i > 0 && t(' and ', ' και '), x]), ` (CC0), ${at}.`));
    }, () => (q.loose ? gone(box) : fill(body, say(t('The list did not load. Search again in a moment.', 'Ο κατάλογος δεν φορτώθηκε. Ψάξε ξανά σε λίγο.')))));
    return [t('Prizes', 'Βραβεία'), body];
  },
});
