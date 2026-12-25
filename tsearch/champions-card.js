// The card for "who won the world cup in 2010" and "next olympics". champions.js reads the search and finds the answer, this file draws it.
import { h, fill } from '../assets/lib/dom.js';
import { answerChampions } from './champions.js'; import { READ } from './champion-list.js'; import { tongue } from './tongue.js';

const page = name => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(name.replace(/ /g, '_'));

export const championsCard = ({ gone, say, big, note, link }) => ({
  champions: (q, box) => {
    const { t, utc } = tongue(q.el), a = answerChampions(q, q.today); if (!a) { queueMicrotask(() => gone(box)); return [t('CHAMPIONS', 'ΠΡΩΤΑΘΛΗΤΕΣ')]; } if (!q.plain) box.classList.add('sure');
    const more = h('div', {}), all = () => fill(more, a.more.map(l => say(l))); if (a.more.length) fill(more, say(h('button', { class: 'linkish', type: 'button', onclick: all }, t(`Show all ${a.all || a.more.length}`, `Δες και τα ${a.all || a.more.length}`))));
    const day = utc(READ, { day: 'numeric', month: 'long', year: 'numeric' });
    return [t('CHAMPIONS', 'ΠΡΩΤΑΘΛΗΤΕΣ'), say(a.ask), big(a.answer), a.lines.map(l => say(l)), more, a.late && say(t(`This list was read on ${day}. A newer winner may be missing.`, `Ο κατάλογος διαβάστηκε στις ${day}. Μπορεί να λείπει νεότερος νικητής.`)), note(t('Facts from ', 'Στοιχεία από τη '), link(page(a.page), t('Wikipedia', 'Βικιπαίδεια')), a.also && [t(' and ', ' και '), link(page(a.also), t('a second page of it', 'μια δεύτερη σελίδα της'))], t(`, as of ${day}.`, `, όπως ήταν στις ${day}.`))];
  },
});
