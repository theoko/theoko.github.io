// The card for "what happened today" and "ειδήσεις για την Apple". news.js reads the search and picks what to show, this file asks Wikipedia or the GDELT Project and draws.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { GAP, GDELT, headlines, newsUrl } from '../assets/lib/gdelt.js';
import { ago } from './quakes.js';
import { chosen, eventsUrl, newestDay, pages, short, some } from './news.js';

const kept = new Map(), pause = ms => new Promise(r => setTimeout(r, ms)); let last = 0;
/** The headlines for an address. GDELT wants some seconds between two requests, so a search that is over by then is not sent. An answer is good for ten minutes. */
async function ask(url, live) {
  const old = kept.get(url); if (old && Date.now() - old.at < 6e5) return old.list; for (let ms; (ms = Math.max(last ? last + GAP - Date.now() : 0, 0)) > 0;) await pause(ms); if (!live()) return null;
  last = Date.now(); const list = headlines(await getJson(url, { timeout: 15000 })); kept.set(url, { at: Date.now(), list }); return list;
}
export const newsCard = ({ say, big, note, link }) => ({
  news: (q, box, go, live = () => true) => {
    const { el } = q, t = (en, gr) => (el ? gr : en), body = h('div', {}, h('div', { class: 'in-say asks' }, t('Looking for headlines…', 'Ψάχνω τίτλους…'))); box.lang = el ? 'el' : 'en'; box.classList.add('sure');
    const rows = l => h('div', { class: 'in-word' }, h('ol', {}, l));
    if (q.ask === 'day') {
      const l = pages(q.today, q.back); getJson(eventsUrl(l), { timeout: 12000 }).then(json => {
        const d = newestDay(json, l), at = `https://en.wikipedia.org/wiki/${encodeURIComponent(d.page.replace(/ /g, '_')).replace(/%3A/g, ':').replace(/%2F/g, '/')}`; if (!d.n) return fill(body, say('Wikipedia has not written down the events of these days yet.'), say(link('https://en.wikipedia.org/wiki/Portal:Current_events', 'Current events in Wikipedia')));
        const groups = some(d.groups), n = groups.reduce((s, g) => s + g.items.length, 0), day = new Date(d.day + 'T12:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
        fill(body, big(day), groups.map(g => [g.group && say(h('b', {}, g.group)), rows(g.items.map(x => h('li', {}, short(x.text), ' ', h('small', {}, link(x.url, x.name)))))]), d.n > n && say(link(at, `All ${d.n} events of that day`)),
          note('From the ', link(at, 'current events'), ' that people write down in Wikipedia (', link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), '), shortened. The name after each one is the source that they give. A day can still change.'));
      }).catch(() => fill(body, say('Wikipedia did not answer. Search again in a moment.')));
      return ['In the news', body];
    }
    const url = newsUrl(q.find, { days: q.days, lang: q.lang, all: true, most: 100 }), far = t(q.days === 2 ? 'the last two days' : `the last ${q.days} days`, q.days === 2 ? 'των τελευταίων δύο ημερών' : `των τελευταίων ${q.days} ημερών`), argus = `../argus/?q=${encodeURIComponent(`news about ${el ? q.find.join(' ') : q.topic}`)}`;
    const more = () => say(link(argus, t('Follow it with Argus', 'Παρακολούθησέ το με το Argus')), t(', which asks more sources and shows what is new next time', ', που ρωτάει κι άλλες πηγές, στα αγγλικά, και δείχνει τι είναι νέο την επόμενη φορά')), source = () => [t('Headlines from the ', 'Τίτλοι από το '), link(GDELT, 'GDELT Project')];
    pause(600).then(() => (live() ? ask(url, live) : null)).then(list => {
      if (!list) return; const l = chosen(list, q), now = Date.now(); if (!l.length) return fill(body, say(t(`No headline of ${far} says “${q.topic}”.`, `Δεν βρέθηκε τίτλος ${far} για «${q.topic}».`)), more(), note(source(), '.'));
      fill(body, big(q.topic), rows(l.map(x => h('li', {}, link(x.url, x.title), h('small', {}, ` ${x.domain}${x.at ? `, ${ago(x.at, now, el)}` : ''}`)))), more(),
        note(source(), t(', which reads news sites around the world. They are headlines of ', ', που διαβάζει ειδησεογραφικά sites από όλο τον κόσμο. Είναι τίτλοι '), far, t('. Nobody has checked them here, so open an article before you rely on it.', '. Κανείς δεν τους έχει ελέγξει εδώ, οπότε άνοιξε το άρθρο πριν βασιστείς σε αυτό.')));
    }).catch(() => live() && fill(body, say(t('The service with the headlines did not answer. Search again in a moment.', 'Η υπηρεσία με τους τίτλους δεν απάντησε. Δοκίμασε ξανά σε λίγο.')), more(), note(source(), '.')));
    return [t('In the news', 'Στις ειδήσεις'), body];
  },
});
