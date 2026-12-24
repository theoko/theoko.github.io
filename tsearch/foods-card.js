// The card with what is in a food. foods.js reads the search and the answer, this file loads the table and draws.
import { fill } from '../assets/lib/dom.js'; import { loadData } from '../assets/lib/data.js';
import { answerFood, foods, rankFoods } from './foods.js'; import { FOODS, NUTRIENTS } from './food-list.js'; import { tongue } from './tongue.js';

let kept = null; const get = () => (kept ??= loadData('foods/index.json').catch(e => { kept = null; throw e; }));
export const foodsCard = ({ say, big, note, link, h }) => ({
  food: (q, box, go) => {
    const { t } = tongue(q.el), i = q.el ? 1 : 0, body = h('div', { role: 'status' }, say(t('Looking it up…', 'Το κοιτάζω…'))), button = (text, to) => h('button', { class: 'linkish', type: 'button', onclick: () => go(to) }, text), row = l => h('div', { class: 'in-word' }, l.flatMap((b, k) => (k ? [' · ', b] : [b])));
    const from = entry => note(t('The usual amounts, from ', 'Οι συνηθισμένες ποσότητες, από το '), entry ? link(`https://fdc.nal.usda.gov/food-details/${entry.id}/nutrients`, `FoodData Central, “${entry.entry}”`) : link('https://fdc.nal.usda.gov/', 'FoodData Central'), t(' of the United States Department of Agriculture. For something in a packet, the label counts.', ' του υπουργείου γεωργίας των ΗΠΑ. Για ό,τι είναι σε συσκευασία μετράει η ετικέτα.'));
    // A button only for a search that this card reads again as it was meant.
    const ask = (text, name) => (foods(text) ? [button(name, text)] : []), nutrient = key => NUTRIENTS.find(n => n.key === key).name[i];
    get().then(d => {
      if (q.rank) { const r = rankFoods(q, d); if (!r.list.length) throw new Error('no numbers'); fill(body, say(r.ask), big(r.list[0].name, h('small', {}, ` ${r.list[0].text}`)), h('div', { class: 'in-word' }, h('ol', { start: 2 }, r.list.slice(1).map(x => h('li', {}, h('b', {}, x.name), ` ${x.text}`)))), say(t(`Of the ${r.of} foods that this page knows.`, `Από τις ${r.of} τροφές που ξέρει αυτή η σελίδα.`)), from()); return box.classList.add('sure'); }
      const a = answerFood(q, d), f = FOODS.find(x => x.key === q.key), name = f.name[i]; if (!a) return fill(body, say(t(`The table has no number for this: ${name}.`, `Ο πίνακας δεν έχει αριθμό για αυτό: ${name}.`)), from());
      const simple = q.el ? name.toLowerCase().replace(/,.*$/, '') : name.toLowerCase().replace(/,.*$/, ''), more = ['kcal', 'protein', 'iron', 'c'].filter(k => k !== q.nutrient && !(k === 'kcal' && q.nutrient === 'all')).flatMap(k => ask(t(`${nutrient(k).toLowerCase()} in ${simple}`, `${nutrient(k).toLowerCase()} ${simple}`), nutrient(k))), top = q.nutrient === 'all' ? [] : ask(q.nutrient === 'kcal' ? t('low calorie foods', 'τροφές με λίγες θερμίδες') : t(`foods high in ${nutrient(q.nutrient).toLowerCase()}`, `τροφές με ${nutrient(q.nutrient).toLowerCase()}`), q.nutrient === 'kcal' ? t('Foods with few calories', 'Τροφές με λίγες θερμίδες') : t('Which foods have the most', 'Ποιες τροφές έχουν περισσότερο'));
      fill(body, say(a.ask), big(a.answer, h('small', {}, ` ${a.per}`)), a.lines.map(l => say(l)), from(a), ...(more.length || top.length ? [row([...more, ...top])] : [])); box.classList.add('sure');
    }).catch(() => fill(body, say(t('The numbers did not load. Search again in a moment.', 'Οι αριθμοί δεν φορτώθηκαν. Δοκίμασε ξανά σε λίγο.'))));
    return [t('WHAT IS IN IT', 'ΤΙ ΠΕΡΙΕΧΕΙ'), body];
  },
});
