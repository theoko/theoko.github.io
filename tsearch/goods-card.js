// The card with the price of gold, oil, coffee and other goods on the world market. goods.js reads the search and the answer, this file loads the table and draws.
import { fill } from '../assets/lib/dom.js'; import { loadData } from '../assets/lib/data.js';
import { answerGoods, nextGoods, pastSearch } from './goods.js'; import { tongue } from './tongue.js';

let kept = null; const get = () => (kept ??= loadData('goods/index.json').catch(e => { kept = null; throw e; }));
export const goodsCard = ({ say, big, note, link, h }) => ({
  goods: (q, box, go) => {
    const { t } = tongue(q.el), body = h('div', { role: 'status' }, say(t('Looking up the prices…', 'Κοιτάζω τις τιμές…'))), button = (text, to) => h('button', { class: 'linkish', type: 'button', onclick: () => go(to) }, text);
    const from = note(t('Average of each month in US dollars, from the ', 'Μέσος όρος κάθε μήνα σε δολάρια Αμερικής, από τα '), link('https://www.worldbank.org/en/research/commodity-markets', 'Commodity Price Data'), t(' of the World Bank (CC BY 4.0). It is what large amounts cost on the world market. A shop asks more, and there is no price of today here.', ' της Παγκόσμιας Τράπεζας (CC BY 4.0). Τόσο κοστίζουν οι μεγάλες ποσότητες στη διεθνή αγορά. Ένα κατάστημα ζητάει περισσότερα, και τιμή της ημέρας δεν υπάρχει εδώ.'), q.euro && t(' The table has no prices in euros.', ' Τιμές σε ευρώ δεν έχει ο πίνακας.'));
    const row = [q.el && q.id === 'brent' && ['Πετρέλαιο θέρμανσης στην Ελλάδα', 'τιμή πετρελαίου θέρμανσης'], q.id && q.ask !== 'past' && pastSearch(q.id, q.el) && [t('Since 1960', 'Από το 1960'), pastSearch(q.id, q.el)], ...nextGoods(q.id || 'gold', q.el).map(x => [x.name, x.search])].filter(Boolean);
    get().then(d => {
      const a = answerGoods(q, d); if (a.none) return fill(body, say(a.ask), a.lines.map(l => say(l)), from); const chart = h('div', { style: '--chart-line:var(--accent);--chart-ink:var(--muted);--chart-grid:var(--line)' });
      fill(body, say(a.ask), big(a.answer, h('small', {}, ` ${a.when}`)), a.old && say(t('There is no newer price of it.', 'Δεν υπάρχει νεότερη τιμή.')), a.lines.map(l => say(l)), chart, from, row.length > 0 && h('div', { class: 'in-word' }, row.flatMap(([text, to], i) => (i ? [' · ', button(text, to)] : [button(text, to)])))); box.classList.add('sure');
      const l = a.past.months.map((m, i) => [m, a.past.prices[i]]).filter(x => x[1]), day = m => new Date(m + '-15T12:00Z').toLocaleDateString(t('en-US', 'el-GR'), { month: 'short', year: 'numeric', timeZone: 'UTC' }); if (l.length < 12) return chart.remove();
      const show = v => { const k = !v || v >= 1000 ? 0 : v < 1 ? 3 : 2, s = v.toLocaleString(t('en-US', 'el-GR'), { minimumFractionDigits: k, maximumFractionDigits: k }); return a.bare ? s : q.el ? `${s} $` : `$${s}`; };
      import('../assets/lib/chart.js').then(({ lineChart }) => lineChart(chart, { values: l.map(x => x[1]), labels: l.map(x => day(x[0])), label: t(`${a.ask}: ${l.length} months, from ${day(l[0][0])} to ${day(l.at(-1)[0])}`, `${a.ask}: ${l.length} μήνες, από ${day(l[0][0])} έως ${day(l.at(-1)[0])}`), fmt: show, height: 170, zero: false })).catch(() => chart.remove());
    }).catch(() => fill(body, say(t('The prices did not load. Search again in a moment.', 'Οι τιμές δεν φορτώθηκαν. Δοκίμασε ξανά σε λίγο.'))));
    return [t('WORLD PRICES', 'ΔΙΕΘΝΕΙΣ ΤΙΜΕΣ'), body];
  },
});
