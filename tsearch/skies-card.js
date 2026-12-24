// The card for "will it rain tomorrow in Athens" and "πόσα μποφόρ έχει η Νάξος". skies.js reads the search and the forecast, this file asks Open-Meteo and draws.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { TITLE, answerSkies, askFor, seaOf } from './skies.js';

/** A place without a little word before it has to be one that people live in, or an island, a mountain, a region. */
const real = p => !/^PPL/.test(p.feature_code || '') || p.population >= 1000;
export const skiesCard = ({ find, gone, called, say, big, note, link }) => ({
  skies: (q, box, go) => {
    const el = q.el, t = (en, gr) => (el ? gr : en), title = TITLE[q.ask][el ? 1 : 0], label = title.toUpperCase().normalize('NFD').replace(/\p{M}/gu, ''); box.lang = el ? 'el' : 'en'; if (!q.place) return [label, say(t('Add a place, such as ', 'Πρόσθεσε έναν τόπο, για παράδειγμα '), h('b', {}, t('will it rain tomorrow in Athens', 'θα βρέξει αύριο στην Αθήνα')), '.')];
    const body = h('div', {}, say(t(`Looking for ${q.place}`, `Ψάχνω: ${q.place}`))); box.hidden = q.loose; const none = () => (q.loose ? gone(box) : fill(body, say(t(`No place called “${q.place}” was found.`, `Δεν βρέθηκε τόπος με το όνομα «${q.place}».`))));
    find({ place: q.place }).then(async p => {
      if (!p || (q.loose && !p.many && !real(p))) return none(); box.hidden = false; box.classList.add('sure');
      if (p.many?.length > 1) return fill(body, say(t(`Which part of ${p.name}? `, `Ποιο μέρος; `), p.many.slice(0, 6).map(c => [h('button', { class: 'linkish', type: 'button', onclick: () => go(`${TITLE[q.ask][0]} in ${c.name}`) }, c.name), ' ']))); if (p.many) p = (await find({ place: p.many[0].name })) || p;
      const got = await getJson(askFor(q, p.latitude, p.longitude), { timeout: 12000 }), { json, near } = q.ask === 'sea' ? seaOf(got) : { json: got }, a = json && answerSkies(q, json, (json.current?.time || new Date().toISOString()).slice(0, 10)), wide = /^PCL/.test(p.feature_code || '');
      fill(body, say(`${title}, ${called(p)}`, wide && t(', at a point near its middle', ', σε ένα σημείο κοντά στη μέση της χώρας'), near && t(', in the sea nearest to it', ', στην πιο κοντινή θάλασσα')), a ? [big(a.answer), a.lines.map(l => say(l))] : say(q.ask === 'sea' ? t('There is no sea near it.', 'Δεν έχει θάλασσα κοντά.') : t('The forecast has nothing for this place.', 'Η πρόγνωση δεν έχει κάτι για αυτόν τον τόπο.')));
    }).catch(() => (q.loose && box.hidden ? gone(box) : fill(body, say(t('The weather service did not answer. Search again in a moment.', 'Η υπηρεσία του καιρού δεν απάντησε. Δοκίμασε ξανά σε λίγο.')))));
    return [label, body, note(t('Forecast by ', 'Πρόγνωση από το '), link('https://open-meteo.com/', 'Open-Meteo.com'), ' (', link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'), ')', (q.ask === 'air' || q.ask === 'dust') && t(', with data of the Copernicus Atmosphere Monitoring Service', ', με δεδομένα της υπηρεσίας Copernicus για την ατμόσφαιρα'), '.')];
  },
});
