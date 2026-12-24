// The card for a colour: how it looks and how it is written. paint.js reads the search.
import { h } from '../assets/lib/dom.js';

export const paintCard = ({ say, big, note }) => ({
  paint: q => { const rgb = q.rgb.join(', '), [hue, s, l] = q.hsl, on = (c, x) => h('span', { style: `color:${c}` }, `${c === '#fff' ? (q.el ? 'Λευκό' : 'White') : q.el ? 'Μαύρο' : 'Black'} ${q.el ? x.toFixed(1).replace('.', ',') : x.toFixed(1)}`);
    return [q.el ? 'ΧΡΩΜΑ' : 'Color', h('div', { class: 'in-paint', style: `background:${q.hex}` }, on('#fff', q.white), on('#000', q.black)), big(q.hex, q.name && h('small', {}, ` ${q.name}`)), say(`rgb(${rgb}) · hsl(${hue}, ${s}%, ${l}%)`), note(q.el ? 'Οι αριθμοί στο κουτί είναι η αντίθεση των λευκών και των μαύρων γραμμάτων πάνω του. Ένα κείμενο θέλει 4,5 για να διαβάζεται εύκολα.' : 'The numbers in the box are the contrast of white and of black letters on it. Text needs 4.5 to be easy to read.')]; },
});
