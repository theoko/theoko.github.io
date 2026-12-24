// The card for "earthquake today" and "σεισμός Κρήτη". quakes.js reads the search and the list, this file asks the United States Geological Survey and draws.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { LISTS, ago, around, listed, stateOf } from './quakes.js';

const MOST = 5, english = code => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code); } catch { return ''; } };
const state = name => name && { name, country: 'United States', country_code: 'US', feature_code: 'ADM1' };
export const quakeCard = ({ find, gone, called, say, big, note, link }) => ({
  quake: (q, box, go) => {
    const el = q.el, t = (en, gr) => (el ? gr : en), at = q.place || (el ? 'Ελλάδα' : ''), body = h('div', {}, h('div', { class: 'in-say asks' }, t('Asking the United States Geological Survey…', 'Ρωτάω τη Γεωλογική Υπηρεσία των ΗΠΑ…'))); box.hidden = !q.sure; box.lang = el ? 'el' : 'en';
    Promise.all([at ? state(stateOf(at)) || find({ place: at, loose: !q.sure }) : null, getJson(at ? LISTS.place : LISTS.world, { timeout: 12000 })]).then(([p, json]) => {
      if (at && !p) return q.sure ? fill(body, say(t(`No place called “${at}” is known here.`, `Δεν βρήκα τόπο με το όνομα «${at}».`))) : gone(box);
      const all = listed(json), code = p?.country_code || '', country = /^PCL/.test(p?.feature_code || ''), kind = country ? 'country' : p?.feature_code === 'ADM1' ? 'state' : 'town', { list, km } = p ? around(all, { name: country ? english(code) : p.name, code, kind, lat: p.latitude, lon: p.longitude }) : { list: all, km: 0 }; if (!list.length && !q.sure) return gone(box); box.hidden = false; box.classList.toggle('sure', q.sure && !q.word);
      const now = Date.now(), when = x => new Date(x.time).toLocaleString(el ? 'el-GR' : 'en-US', { weekday: 'long', hour: '2-digit', minute: '2-digit' }), first = list[0], top = list.reduce((a, b) => (b.mag > a.mag ? b : a), list[0]), line = x => [h('b', {}, x.mag.toFixed(1)), ' ', link(x.url, x.place), h('small', {}, ` ${ago(x.time, now, el)}`)];
      fill(body, say(p ? called(p) : t('The whole world, magnitude 4.5 and more', 'Όλος ο κόσμος, 4,5 και πάνω'), km ? t(`, up to ${km} km around it`, `, έως ${km} χλμ. γύρω`) : '', t(', the past seven days', ', οι τελευταίες επτά ημέρες')),
        first ? [big(first.mag.toFixed(1), h('small', {}, ' ', link(first.url, first.place))), say(`${ago(first.time, now, el)}, ${when(first)}`, first.km > 0 && t(`, ${Math.round(first.km)} km deep`, `, σε βάθος ${Math.round(first.km)} χλμ.`)), list.length > 1 && h('div', { class: 'in-word' }, h('ol', {}, list.slice(1, 1 + MOST).map(x => h('li', {}, line(x))))), list.indexOf(top) > MOST && say(t('The strongest of the week: ', 'Ο ισχυρότερος της εβδομάδας: '), line(top))] : big(t('None on the list', 'Κανένας στον κατάλογο')),
        !q.place && el && h('button', { class: 'linkish', type: 'button', onclick: () => go('σεισμοί στον κόσμο') }, 'Σε όλο τον κόσμο'),
        note(t('From the ', 'Από τη '), link('https://earthquake.usgs.gov/earthquakes/map/', t('United States Geological Survey', 'Γεωλογική Υπηρεσία των ΗΠΑ')), t(', asked just now. Times are those of your device. ', ', μόλις τώρα. Οι ώρες είναι της συσκευής σου. '), p && code !== 'US' && t('Outside the United States smaller earthquakes can be missing, also some that people felt. ', 'Έξω από τις ΗΠΑ μπορεί να λείπουν οι μικρότεροι, ακόμη και κάποιοι που έγιναν αισθητοί. '), code === 'GR' && [t('Greece has its own list at the ', 'Για την Ελλάδα έχει δικό του κατάλογο το '), link('https://www.gein.noa.gr/en/services-products/recent-seismicity/', t('Geodynamic Institute in Athens', 'Γεωδυναμικό Ινστιτούτο')), '.']));
    }).catch(() => (q.sure ? fill(body, say(t('The Geological Survey did not answer. Search again in a moment.', 'Η Υπηρεσία δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))) : gone(box)));
    return [t('Earthquakes', 'Σεισμοί'), body];
  },
});
