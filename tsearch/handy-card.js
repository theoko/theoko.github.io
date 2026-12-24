// The cards for everyday sums, a coin, dice, a timer, the moon and the sun. handy.js reads the question, almanac.js knows the sky.
import { h, fill } from '../assets/lib/dom.js';
import { draw } from './handy.js';
import { moonNow, moonsAfter, nextMoon, sunDay } from './almanac.js';

const DAY = 864e5, many = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`, PHASE = { new: 'New moon', first: 'First quarter', full: 'Full moon', last: 'Last quarter' };
const clock = (ms, zone) => new Date(Math.round(ms / 6e4) * 6e4).toLocaleTimeString('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }), date = (ms, o = {}) => new Date(ms).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', ...o });
/** 34320000 -> "9 hours 32 minutes". */
export const lasting = ms => { const m = Math.round(ms / 6e4), l = [m >= 60 && many(Math.floor(m / 60), 'hour'), (m % 60 || m < 60) && many(m % 60, 'minute')]; return l.filter(Boolean).join(' '); };
/** 3723 seconds -> "1:02:03". */
export const digits = s => [s >= 3600 && Math.floor(s / 3600), String(Math.floor(s / 60) % 60).padStart(s >= 3600 ? 2 : 1, '0'), String(s % 60).padStart(2, '0')].filter(x => x !== false).join(':');
const until = ms => (ms < DAY ? `in ${lasting(ms)}` : `in ${many(Math.round(ms / DAY), 'day')}`);
/** Three short tones, where the browser lets a page make a sound. */
function ring() { try { const c = new AudioContext(); for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.45; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.4); } setTimeout(() => c.close(), 2500); } catch { /* the words are on the page */ } }

export function handyCards({ find, gone, called, say, big, note, link }) {
  const button = (text, onclick) => h('button', { class: 'linkish', type: 'button', onclick }, text);
  return {
    handy: q => [q.label, say(q.ask), big(q.answer), q.lines.map(l => say(l)), q.note && note(q.note)],
    chance: q => {
      const out = big(), more = say(), seen = new Map(); let n = 0;
      const go = () => {
        n++; if (q.of === 'number') { fill(out, draw(q.from, q.to).toLocaleString('en-US')); return; }
        if (q.of === 'dice') { const l = Array.from({ length: q.n }, () => draw(1, q.sides)); fill(out, l.length > 1 ? `${l.join(' + ')} = ${l.reduce((a, b) => a + b, 0)}` : String(l[0])); return; }
        const side = (q.el ? ['Κορώνα', 'Γράμματα'] : ['Heads', 'Tails'])[draw(0, 1)]; seen.set(side, (seen.get(side) || 0) + 1); fill(out, side); fill(more, n > 1 && `So far: ${[...seen].map(([k, v]) => `${k} ${v}`).join(', ')}.`);
      };
      go(); out.setAttribute('aria-live', 'polite'); return [q.label, say(q.of === 'coin' ? 'The coin says' : q.of === 'dice' ? `${many(q.n, 'die').replace('dies', 'dice')} with ${q.sides} sides` : `From ${q.from.toLocaleString('en-US')} to ${q.to.toLocaleString('en-US')}`, ':'), out, more, button('Again', go), note('Drawn in your browser, with every outcome as likely as the others.')];
    },
    timer: (q, box, go, live) => {
      const up = !q.seconds, out = big(digits(q.seconds)), word = say(); let run = 0, had = 0, tick; const stop = () => { clearInterval(tick); tick = 0; };
      const b = button('', () => (tick ? pause() : start())), show = () => { const s = (had + (tick ? Date.now() - run : 0)) / 1000; if (up) return fill(out, digits(Math.floor(s))); const left = Math.max(0, Math.ceil(q.seconds - s)); fill(out, digits(left)); if (!left) { stop(); had = 0; fill(b, 'Once more'); fill(word, 'Time is up.'); ring(); } };
      const start = () => { run = Date.now(); fill(word); fill(b, 'Stop'); tick = setInterval(() => (live() ? show() : stop()), 200); show(); }, pause = () => { had += Date.now() - run; stop(); show(); fill(b, 'Go on'); };
      word.setAttribute('role', 'status'); if (up) fill(b, 'Start'); else start(); return [up ? 'STOPWATCH' : 'TIMER', out, word, b, ' ', button('Reset', () => { stop(); had = 0; fill(word); show(); fill(b, 'Start'); }), !up && note('It rings while this page is open. In a tab in the background it can be up to a minute late.')];
    },
    moon: q => {
      const now = Date.now(), about = note('Worked out here, good to a few minutes. The times are those of your clock.'); if (q.year) { const from = +new Date(q.year, q.month ? q.month - 1 : 0, 1), to = +new Date(q.month ? q.year : q.year + 1, q.month || 0, 1), l = moonsAfter(from - 1, 54).filter(x => x.phase === q.phase && x.at < to), name = `${PHASE[q.phase]}${l.length === 1 ? '' : 's'}, ${q.month ? new Date(from).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : q.year}`; return ['MOON', say(`${name}:`), q.month ? l.map(x => [big(date(x.at)), say(`At ${clock(x.at)}.`)]) : l.map(x => say(h('b', {}, date(x.at, { year: undefined })), ` at ${clock(x.at)}`)), about]; } if (q.phase) { const l = nextMoon(q.phase, now), before = nextMoon(q.phase, now - 31 * DAY).filter(x => x.at <= now).at(-1); return ['MOON', say(`The next ${PHASE[q.phase].toLowerCase()}:`), big(date(l[0].at)), say(`At ${clock(l[0].at)}, ${until(l[0].at - now)}. The one after it is on ${date(l[1].at, { weekday: undefined })}.`), before && say(`The last one was on ${date(before.at, { weekday: undefined })} at ${clock(before.at)}.`), about]; }
      const m = moonNow(now); return ['MOON', say('Now:'), big(PHASE[m.name] || (m.lit > 0.5 ? (m.grows ? 'Growing, more than half' : 'Shrinking, more than half') : m.grows ? 'Growing crescent' : 'Shrinking crescent')), say(`About ${Math.round(m.lit * 100)}% of it is lit.`), moonsAfter(now, 4).map(x => say(h('b', {}, PHASE[x.phase]), `: ${date(x.at, { year: undefined })} at ${clock(x.at)}`)), about];
    },
    sun: (q, box, go) => {
      if (!q.place) return ['SUN', say('Add a place, such as ', h('b', {}, 'sunset in Athens'), '.')];
      const body = h('div', {}, say('Looking for ' + q.place)); box.hidden = !!q.loose; find(q).then(p => {
        if (!p || (q.loose && !p.many && !(p.population >= 3e5))) return gone(box); box.hidden = false; box.classList.add('sure'); if (p.many?.length > 1) return fill(body, say(`Which part of ${p.name}? `, p.many.slice(0, 6).map(c => [button(c.name, () => go('sunset in ' + c.name)), ' '])));
        const day = new Date(Date.now() + (q.tomorrow ? DAY : 0)).toLocaleDateString('sv', { timeZone: p.timezone }), at = n => new Date(Date.parse(day + 'T12:00Z') + n * DAY).toISOString().slice(0, 10), s = sunDay(day, p.latitude, p.longitude), y = sunDay(at(-1), p.latitude, p.longitude), t = sunDay(day, p.latitude, p.longitude, 6), gap = Math.round((s.light - y.light) / 1000), c = ms => clock(ms, p.timezone);
        const change = Math.abs(gap) < 2 ? 'as much as the day before' : `${Math.abs(gap) < 60 ? many(Math.abs(gap), 'second') : `${many(Math.floor(Math.abs(gap) / 60), 'minute')}${gap % 60 ? ` ${many(Math.abs(gap) % 60, 'second')}` : ''}`} ${gap > 0 ? 'more' : 'less'} than the day before`;
        fill(body, say(`${called(p)}, ${q.tomorrow ? 'tomorrow' : 'today'}, ${new Date(day + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' })}:`), s.always ? big(s.always === 'day' ? 'The sun does not set' : 'The sun does not rise') : [big(`Rises ${c(s.rise)}, sets ${c(s.set)}`), say(`${lasting(s.light)} of daylight, ${change}.`)], !t.always && say(`First light at ${c(t.rise)}, last light at ${c(t.set)}.`));
      }).catch(() => (q.loose ? gone(box) : fill(body, say('The place service did not answer. Search again in a moment.'))));
      return ['SUN', body, note('Worked out here for an open horizon, on the clock of the place. Behind mountains the sun is gone earlier. Place from ', link('https://open-meteo.com/', 'Open-Meteo'), '.')];
    },
  };
}
