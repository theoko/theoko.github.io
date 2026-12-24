// The card for a colour: how it looks and how it is written. paint.js reads the search.
import { h } from '../assets/lib/dom.js';

export const paintCard = ({ say, big, note }) => ({
  paint: q => { const rgb = q.rgb.join(', '), [hue, s, l] = q.hsl, on = (c, x) => h('span', { style: `color:${c};font-weight:600;margin-right:18px` }, `${c === '#fff' ? 'White' : 'Black'} ${x.toFixed(1)}`);
    return ['COLOR', h('div', { style: `background:${q.hex};border:1px solid var(--line);border-radius:10px;padding:26px 18px;margin:8px 0` }, on('#fff', q.white), on('#000', q.black)), big(q.hex, q.name && h('small', {}, ` ${q.name}`)), say(`rgb(${rgb}) · hsl(${hue}, ${s}%, ${l}%)`), note('The numbers in the box are the contrast of white and of black letters on it. Text needs 4.5 to be easy to read.')]; },
});
