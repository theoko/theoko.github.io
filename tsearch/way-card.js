// The card for the way between two places: the kilometers in a straight line, how long a flight takes, and where to see the road. way.js reads the question and counts, the page finds the places.
import { h, fill } from '../assets/lib/dom.js'; import { tongue } from './tongue.js';
import { between } from './way.js'; import { GREEK_WINDS, WINDS } from './which.js';

const country = p => /^PCL/.test(p.feature_code || ''), real = p => country(p) || p.feature_code === 'PAGE' || (p.population || 0) >= 1000;
/** The two places, from the ways to part the names, or null. A town that many people know can stand for itself. A small one needs the other place in the same country: "distance learning university" is not about two villages in America. */
export async function ends(cuts, find) {
  for (const [x, y] of cuts) {
    let [a, b] = await Promise.all([x, y].map(place => find({ place, loose: true }))); if (a && b) return [a, b];
    const [c, d] = await Promise.all([[a, x], [b, y]].map(([p, place]) => p || find({ place, loose: false }))); if (c && d && c.country_code && c.country_code === d.country_code && (a || b || (real(c) && real(d)))) return [c, d];
  } return null;
}

/** The card by the kind of the question. `find` looks a place up, `parts` are the pieces that the other cards are made of. */
export function wayCard({ find, gone, called, say, big, note, link }) {
  return {
    way: (q, box) => {
      const { t, n, count } = tongue(q.el), body = h('div'), lasts = min => [min >= 60 && count(Math.floor(min / 60), 'hour'), min % 60 && count(min % 60, 'minute')].filter(Boolean).join(t(' and ', ' και ')); box.hidden = true;
      ends(q.cuts, find).then(l => {
        const w = l && between(...l); if (!w) return gone(box); const [a, b] = l, km = `${n(w.km)} ${t('km', 'χλμ.')}`, miles = `${n(w.miles)} ${t('miles', 'μίλια')}`, near = w.km < 4000, road = text => link(w.road, text), fly = q.ask === 'fly' && w.minutes > 0, points = l.some(country);
        fill(body, say(called(a), ' – ', called(b)), big(fly ? t(`About ${lasts(w.minutes)}`, `Περίπου ${lasts(w.minutes)}`) : km),
          say(fly ? t(`in the air, for ${km} (${miles}) in a straight line.`, `στον αέρα, για ${km} (${miles}) σε ευθεία γραμμή.`) : t(`in a straight line, ${miles}. Seen from ${a.name}, ${b.name} lies to the ${WINDS[w.toward]}.`, `σε ευθεία γραμμή, ${miles}. Κατεύθυνση από ${a.name} προς ${b.name}: ${GREEK_WINDS[w.toward]}.`)),
          q.ask === 'fly' && !fly && say(t('That is too near for a flight.', 'Είναι πολύ κοντά για πτήση.')), q.ask === 'far' && w.minutes > 0 && say(t(`A direct flight takes about ${lasts(w.minutes)}.`, `Μια απευθείας πτήση κρατάει περίπου ${lasts(w.minutes)}.`)),
          near && say(q.ask === 'drive' ? [t('How long the road is and how long it takes: ', 'Πόσος είναι ο δρόμος και πόση ώρα θέλει: '), road('OpenStreetMap'), '.'] : road(t('The way by road on OpenStreetMap', 'Ο δρόμος στο OpenStreetMap'))),
          note(w.minutes > 0 && q.ask !== 'drive' && t('The flight is worked out from the distance, with 830 km an hour and half an hour for the climb and the landing. It is no timetable: the wind changes it, and there may be no direct flight. ', 'Η πτήση είναι υπολογισμένη από την απόσταση, με 830 χλμ. την ώρα και μισή ώρα για άνοδο και προσγείωση. Δεν είναι δρομολόγιο: ο άνεμος την αλλάζει, και ίσως δεν υπάρχει απευθείας πτήση. '),
            points && t('A country is measured from a point near its middle. ', 'Μια χώρα μετριέται από ένα σημείο κοντά στη μέση της. '), t('Places from ', 'Οι τόποι από το '), link('https://open-meteo.com/', 'Open-Meteo'), l.some(p => p.feature_code === 'PAGE') && [t(' and ', ' και τη '), link('https://www.wikipedia.org/', 'Wikipedia')], '.')); box.hidden = false; box.classList.add('sure');
      }).catch(() => { if (q.guess) return gone(box); box.hidden = false; fill(body, say(t('The place service did not answer. Search again in a moment.', 'Η υπηρεσία των τόπων δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))); });
      return [q.ask === 'fly' ? t('FLIGHT TIME', 'ΔΙΑΡΚΕΙΑ ΠΤΗΣΗΣ') : t('DISTANCE', 'ΑΠΟΣΤΑΣΗ'), body];
    },
  };
}
