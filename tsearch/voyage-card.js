// The card for a question about a journey: what the page of Wikivoyage about a place says about one thing. voyage.js reads the question and the pages, this file asks for them and draws. A Greek question gets the Greek guide when it says something, else the English one, which is much larger.
import { fill, h } from '../assets/lib/dom.js';
import { api } from './compare-card.js'; import { fold } from './text.js'; import { nominative, sameDish } from './recipe.js'; import { codeOf, nameOf } from './clubs.js'; import { tongue } from './tongue.js';
import { NEXT, TOPICS, above, answerFrom, titles } from './voyage.js';

const guide = l => `${l}.wikivoyage.org`, page = (l, title, section) => `https://${guide(l)}/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}${section ? '#' + encodeURIComponent(section.replace(/ /g, '_')) : ''}`;
/** The guide also has pages about subjects, such as food or rail travel. "Food safety" is not asked about a place. */
const SUBJECT = /\{\{\s*(?:PartOfTopic\b|\w*topic\s*[|}])/i;
/** The first of some titles that the guide has: { title, text }. A page that only lists places of one name leads to the first of them that is not a state or a province: "New York" is asked for the city. */
async function open(lang, names, ask, again = true) {
  if (!names.length) return null; const { query: q = {} } = await ask(guide(lang), { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: names.slice(0, 40).join('|') }), step = (l, t) => l?.find(x => x.from === t)?.to || t;
  for (const n of names) { const p = (q.pages || []).find(x => x.title === step(q.redirects, step(q.normalized, n))), text = p?.revisions?.[0]?.slots?.main?.content; if (!text || SUBJECT.test(text)) continue; const many = /\{\{\s*(?:disamb\w*|αποσαφήνιση)\s*[|}]/i.test(text), all = many && again ? [...text.matchAll(/^\s*\*+\s*'*\[\[([^|\]#]+)/gm)].map(m => m[1].trim()) : [], first = all.find(x => !/\((?:state|province|region|county|department|νομός|πολιτεία)\)$/.test(x)) || all[0]; if (first) return open(lang, [first], ask, false); if (!many) return { title: p.title, text }; } return null;
}
/** What a place with a Greek name may be called in English, from the pages of the encyclopedia about it. After "στην" the name has lost its last letter, so Πάρος comes before Πάρο, which is in Bhutan. */
async function english(place, ask) {
  const code = codeOf(place); if (code) return [nameOf(code)]; const links = { action: 'query', prop: 'langlinks', lllang: 'en', lllimit: 'max', redirects: '1' }, to = p => p?.langlinks?.[0]?.title.replace(/\s*\([^)]*\)$/, '');
  const { query: q = {} } = await ask('el.wikipedia.org', { ...links, generator: 'search', gsrsearch: place, gsrlimit: '6' }), l = (q.pages || []).sort((a, b) => a.index - b.index), forms = place.split(' ').length > 1 ? [place] : [place, ...nominative(place)]; const bare = p => fold(p.title.replace(/\s*\([^)]*\)$/, '')), same = l.filter(p => to(p) && forms.some(f => fold(f) === bare(p))).sort((a, b) => (bare(a) === fold(place)) - (bare(b) === fold(place))); if (!same.length) same.push(...l.filter(p => to(p) && sameDish(place, p.title)).slice(0, 1)); return same.map(to);
}
/** { place, page, lang, title, over, text, items, section }, or null when the guide has no such place or says nothing about it. over: the larger place that the answer is about when the guide is silent about the place itself. */
export async function travel({ topic, place, el, other }, ask = api) {
  // A sentence about the tips of taxi drivers in Istanbul is less than the section about tips in Turkey, so a larger place is asked first whether it has one.
  const up = async (lang, p, greek) => { let at = p, some = null; for (let i = 0; at && i < 6; i++) { const a = answerFrom(at.text, topic, greek), r = a && { ...a, lang, title: at.title, place: p.title, over: at === p ? '' : at.title }; if (r && !r.loose) return r; some ||= r; const next = TOPICS[topic].up && above(at.text); at = next && next !== at.title ? await open(lang, [next], ask) : null; } return some; };
  if (!el) { const p = await open('en', titles(place, false), ask); return p && up('en', p, false); }
  const [greek, names] = await Promise.all([open('el', titles(place, true), ask), english(place, ask).catch(() => [])]), own = greek && !other && answerFrom(greek.text, topic, true); if (own) return { ...own, lang: 'el', title: greek.title, place: greek.title, over: '' };
  const p = await open('en', names, ask); return p && up('en', p, false);
}
const kept = new Map(), once = q => { const k = `${q.topic}|${fold(q.place)}|${q.other ? 1 : ''}`; if (!kept.has(k)) kept.set(k, travel(q).catch(e => { kept.delete(k); throw e; })); return kept.get(k); };

export const voyageCard = ({ gone, say, big, note, link, strong }) => ({
  voyage: (q, box, go) => {
    const { t } = tongue(q.el), T = TOPICS[q.topic], body = h('div', { role: 'status' }, say(t('Looking in the travel guide…', 'Ψάχνω στον ταξιδιωτικό οδηγό…'))); if (!q.sure) box.hidden = true; // "is ibuprofen safe" is asked too
    const turn = (other, words) => { const b = h('button', { class: 'linkish', type: 'button', onclick: () => { b.disabled = true; once({ ...q, other }).then(r => (r ? show(r, other) : b.replaceWith('Ο αγγλικός οδηγός δεν λέει κάτι γι’ αυτό.')), () => { b.disabled = false; }); } }, words); return h('div', { class: 'in-word' }, b); };
    const show = (r, other) => {
      box.hidden = false; const lang = q.el && r.lang === 'en' ? { lang: 'en' } : {}, name = r.lang === 'el' ? r.title : q.el ? q.place : r.place, head = T.name[q.el ? 1 : 0].replace('{}', name), items = r.items.slice(0, 8), rest = Object.keys(NEXT).filter(k => k !== q.topic);
      fill(body, say(strong(head)), r.over && say(t(`The page about ${r.place} has no section about it. This is about ${r.over}:`, `Η σελίδα για τον τόπο αυτόν δεν έχει ενότητα γι’ αυτό. Για τον ευρύτερο τόπο (${r.over}) λέει:`)), r.text.map(x => h('p', { class: 'in-say', ...lang }, x)),
        items.length > 0 && h('div', { class: 'in-word', ...lang }, h('ul', {}, items.map(x => h('li', {}, strong(x.name), x.about && ': ' + x.about)))), r.items.length > items.length && say(t(`The guide has ${r.items.length - items.length} more.`, `Ο οδηγός έχει άλλα ${r.items.length - items.length}.`)),
        /^(?:see|do)$/.test(q.topic) && !codeOf(q.place) && say(t('Choose a few, and Argus puts them into one day by their opening hours and the way between them: ', 'Διάλεξε μερικά, και το Argus τα βάζει σε μια μέρα με βάση τα ωράρια και την απόσταση: '), h('a', { href: `../argus/places/?city=${encodeURIComponent(r.place || q.place)}#plan` }, t(`plan a day in ${name}`, 'πρόγραμμα ημέρας')), '.'),
        q.topic === 'safe' && say(t('Look at the official advice for travellers too: ', 'Δες και τις επίσημες οδηγίες για ταξιδιώτες: '), link('https://www.gov.uk/foreign-travel-advice', t('of the United Kingdom', 'του Ηνωμένου Βασιλείου')), '.'),
        h('div', { class: 'in-word' }, rest.flatMap((k, i) => [i > 0 && ' · ', h('button', { class: 'linkish', type: 'button', onclick: () => go(NEXT[k][q.el ? 1 : 0].replace('{}', q.place)) }, TOPICS[k].button[q.el ? 1 : 0])])),
        // The Greek guide is much smaller, so what the English one says is one tap away, and back.
        r.lang === 'el' ? turn(true, 'Δες τι λέει ο αγγλικός οδηγός, που έχει περισσότερα') : other && turn(false, 'Πίσω στον ελληνικό οδηγό'),
        note(t('Shortened from ', 'Συντομευμένο, από '), link(page(r.lang, r.title, r.section), t(`the page about ${r.title} in Wikivoyage`, `τη σελίδα «${r.title}» του Wikivoyage`)), ' (', link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), t('), the travel guide that volunteers write. Prices and opening hours change.', `), του ταξιδιωτικού οδηγού που γράφουν εθελοντές${r.lang === 'en' ? ', στα αγγλικά' : ''}. Τιμές και ωράρια αλλάζουν.`))); box.classList.add('sure');
    };
    once(q).then(r => (r ? show(r) : gone(box)), () => (q.sure ? fill(body, say(t('The travel guide did not answer. Search again in a moment.', 'Ο ταξιδιωτικός οδηγός δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))) : gone(box)));
    return [t('TRAVEL', 'ΤΑΞΙΔΙ'), body];
  },
});
