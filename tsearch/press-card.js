// The card for "most visited news sites in Greece" and "τοπικά νέα Χανιά". press.js reads the search and finds the answer, this file loads the list of Greece News Sites and draws.
import { h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { answerPress } from './press.js';

let list = null; const read = () => { list ??= loadData('greek-news/index.json'); list.catch(() => { list = null; }); return list; };
const app = (place, about) => { const q = new URLSearchParams(Object.entries({ place, about }).filter(x => x[1])); return `../greece-news-sites/${q.size ? '?' + q : ''}`; };

export const pressCard = ({ gone, say, big, note, link }) => ({
  press: (q, box) => {
    const { el } = q, t = (en, gr) => (el ? gr : en), body = h('div', {}, h('div', { class: 'in-say asks' }, t('Looking in the list…', 'Ψάχνω στη λίστα…'))); box.lang = el ? 'el' : 'en'; box.hidden = q.ask !== 'list';
    read().then(d => {
      const a = answerPress(q, d); if (!a) return gone(box); box.hidden = false; const n = x => x.toLocaleString(t('en-US', 'el-GR'));
      fill(body, say(a.ask), a.answer && big(a.answer), a.rows.map(r => say(link(`https://${r.domain}/`, r.name), h('span', { class: 'dim' }, t(`, number ${r.rank}`, `, νούμερο ${r.rank}`), r.group && `, ${r.group}`))), a.lines.map(l => say(l)),
        a.more > 0 && say(link(app(a.place, a.about), t(`and ${n(a.more)} more in Greece News Sites`, `και άλλα ${n(a.more)} στο Greece News Sites`))), a.region && say(link(app(a.region.name, a.about), t(`The whole region: ${n(a.region.n)} sites`, `Όλη η περιφέρεια: ${n(a.region.n)} sites`))), a.site && say(link(`https://${a.site}/`, t(`Open ${a.site}`, `Άνοιγμα του ${a.site}`))), a.sites && say(link(`../greece-news-sites/?site=${a.sites.join(',')}`, a.sites.length > 1 ? t('The two next to each other, month by month', 'Τα δύο δίπλα δίπλα, μήνα με τον μήνα') : t('Its months, and the sites next to it', 'Οι μήνες του και τα διπλανά του sites'))),
        note(t('From the ', 'Από το '), link('https://developer.chrome.com/docs/crux', 'Chrome UX Report'), t(` (CC BY 4.0), ${a.month}. It puts sites in groups by how often they are opened in Chrome in Greece, and gives no exact numbers. `, ` (CC BY 4.0), ${a.month}. Βάζει τα sites σε ομάδες ανάλογα με το πόσο ανοίγουν στο Chrome στην Ελλάδα, χωρίς ακριβείς αριθμούς. `),
          a.rows.length > 0 && t(`The number is the place among the ${n(a.total)} sites of `, `Το νούμερο είναι η θέση ανάμεσα στα ${n(a.total)} sites του `), a.rows.length > 0 && link(app(), 'Greece News Sites'), a.rows.length > 0 && t(', by the average of twelve months. ', ', με τον μέσο όρο δώδεκα μηνών. '), a.place && t('Where a site belongs is read from its address in most cases. ', 'Ο τόπος ενός site διαβάζεται τις περισσότερες φορές από τη διεύθυνσή του. '), t('It says nothing about how good a site is.', 'Δεν λέει τίποτα για το πόσο καλό είναι ένα site.')));
    }, () => fill(body, say(t('The list did not load. Search again in a moment.', 'Η λίστα δεν φορτώθηκε. Ψάξε ξανά σε λίγο.'))));
    return [t('News sites', 'Ειδησεογραφικά sites'), body];
  },
});
