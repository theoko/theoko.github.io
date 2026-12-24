// The card above the results that answers the question itself. See instant.js for what counts as a question.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { instant, sky, fahrenheit } from './instant.js'; import { ahead, byLetters, citiesOf, inFull, unbent } from './zones.js'; import { clockCards, manyTimes } from './clock-card.js'; import { handyCards } from './handy-card.js'; import { bellCard } from './bell-card.js'; import { dayoffCard } from './dayoff-card.js'; import { planetCard } from './planets.js'; import { prizeCard } from './prize-card.js'; import { lexiconCard } from './lexicon-card.js'; import { quakeCard } from './quake-card.js'; import { coinCard } from './coin-card.js'; import { paintCard } from './paint-card.js'; import { gadgetCard } from './gadget-card.js'; import { tourCard } from './tour.js';

const ext = { target: '_blank', rel: 'noopener' }, long = s => new Date(s + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), greek = s => /\p{Script=Greek}/u.test(s), fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const short = s => long(s).replace(/^\w+, /, ''), first = s => (s ? s[0].toUpperCase() + s.slice(1) : ''), count = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`, away = n => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : `${count(Math.abs(n), 'day')} ${n < 0 ? 'ago' : 'from today'}`);
const weeks = n => { const a = Math.abs(n), d = a % 7; return count(Math.floor(a / 7), 'week') + (d ? ` and ${count(d, 'day')}` : ''); };
const today = () => new Date().toLocaleDateString('sv'), big = (...t) => h('div', { class: 'in-big' }, ...t), say = (...t) => h('div', { class: 'in-say' }, ...t), note = (...t) => h('div', { class: 'in-note' }, ...t), link = (href, text) => h('a', { href, ...ext }, text);
/** Free services are busy at times, so a question is asked twice before the card gives up. */
const ask = async url => { try { return await getJson(url, { timeout: 8000 }); } catch { await new Promise(r => setTimeout(r, 1200)); return getJson(url, { timeout: 8000 }); } };

/** Takes a card without an answer away. It is hidden too, because the page puts the card of a search back when it draws the results again. */
const gone = box => { box.hidden = true; box.remove(); };

const spots = new Map();
/** The best known place with this name. A loose question ("london weather") needs a town that people have heard of. */
async function spot({ place, loose }) {
  const key = fold(place) + !!loose; if (!spots.has(key)) spots.set(key, (async () => { const [name, area] = place.split(/\s*,\s*/), r = await ask('https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({ name, count: 10, language: greek(place) ? 'el' : 'en', format: 'json' })), l = (r.results || []).filter(x => x.timezone && (!loose || (x.population || 0) > 20000)), top = r.results?.[0];
    // A large country has no zone of its own there, and the next result is a village of the same name on the other side of the world.
    if (top && !area && !top.timezone && /^PCL/.test(top.feature_code || '')) { const many = citiesOf(top.country_code); return many.length ? { ...top, timezone: many[0].timezone, many } : null; }
    return l.find(x => area && [x.admin1, x.country, x.country_code].some(y => y && fold(y).startsWith(fold(area)))) || l[0] || null; })()); spots.get(key).catch(() => spots.delete(key)); return spots.get(key);
}
/** The place that a question about a clock means: letters such as EST, a short name such as USA, or a Greek name in the form that the sentence gave it. */
const find = async q => { const z = byLetters(q.place); if (z) return z; for (const place of [inFull(q.place), ...unbent(q.place)]) { const p = await spot({ ...q, place }); if (p) return p; } return null; };
const called = p => [...new Set([p.name, p.admin1, p.country])].filter(Boolean).join(', ');

const CARDS = {
  sum: q => ['CALCULATOR', say(q.text, ' ='), big(q.shown), q.more && say('Exactly ', q.more.split(/(?<=,)/).flatMap(x => [x, h('wbr')])), q.note && note(q.note)],
  unit: (q, box, go) => ['UNITS', say(q.from, ' ='), big(q.to), q.note && note(q.note), h('button', { class: 'linkish', type: 'button', onclick: () => go(q.back) }, 'The other way round')],
  days: q => ['DATE', say(q.name ? `${q.name[0].toUpperCase()}${q.name.slice(1)}: ` : '', long(q.date)), big(q.unit === 'weeks' && Math.abs(q.days) > 6 ? `${weeks(q.days)} ${q.days < 0 ? 'ago' : 'from today'}` : away(q.days)), q.note && note(q.note)],
  on: q => ['DATE', say(first(q.said) || short(q.date), ':'), big(long(q.date)), q.days && !/ (from today|ago)$/.test(q.said) ? say(away(q.days)) : '', q.note && note(q.note)],
  span: q => ['DATE', say(`${long(q.from)}, to ${long(q.to)}:`), big(`${count(q.days, 'day')}`), q.days > 6 && say('That is ', weeks(q.days), '.'), note('The last day is not counted.', q.note ? ` ${q.note}` : '')],
  names: q => ['NAME DAY', q.days.map(d => [say(d.title, ':'), big(long(d.date)), say(away(d.days))]), note('From the feasts in ', h('a', { href: '../greek-events/' }, 'Greek Events'), '. Some names have other days too.')],
  // Everybody with a name day on a day or in a week, in the letters of the question
  nameday: q => ['NAME DAYS', q.from !== q.to ? !q.list.length ? [say(`${long(q.from)} to ${long(q.to)}:`), big('No name in this list')] : q.list.map(f => say(h('b', {}, long(f.date).replace(/, \d{4}$/, '')), ': ', [f.names[q.lang], f.title?.[q.lang]].filter(Boolean).join('. '))) : [say(long(q.from), ':'), q.list.length ? q.list.map(f => [big(f.names[q.lang] || f.title[q.lang]), f.names[q.lang] && f.title && say(f.title[q.lang])]) : big('No name in this list')],
    !q.list.length && q.next && say('The next one is on ', h('b', {}, long(q.next.date)), ': ', q.next.names[q.lang], '.'), note('From the feasts in ', h('a', { href: '../greek-events/' }, 'Greek Events'), ' and a list of saints with a fixed date. A day can have more names, and some names have another day too.')],
  clocks: q => ['CLOCKS', [[q.eu, 'Greece, with the rest of the European Union', 'In Greece 3:00 becomes 4:00', 'In Greece 4:00 becomes 3:00'], [q.us, 'Most of the United States', '2:00 becomes 3:00', '2:00 becomes 1:00']].map(([l, where, forward, back]) => [say(where, ':'), l.map(x => [big(long(x.date)), say(x.way === 'forward' ? forward : back, '.')])])],
  easter: q => [`${(q.name || 'Easter').toUpperCase()} ${q.year}`, big(long(q.orthodox).replace(/, \d{4}$/, '')), say(q.orthodox === q.western ? 'Orthodox and Western churches celebrate together.' : [q.name ? `${q.name} in the Orthodox Church.` : 'Orthodox Easter.', ' The Western churches celebrate on ', h('b', {}, long(q.western).replace(/, \d{4}$/, '')), '.'])],
  money: (q, box) => {
    const out = big('…'), n = note('Asking for the rate…'), amount = h('input', { type: 'number', min: 0, step: 'any', value: q.v, 'aria-label': `Amount in ${q.from}` }); let rate = 0; const draw = () => { if (rate) fill(out, `${(+amount.value * rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: +amount.value * rate < 1 ? 5 : 2 })} ${q.to}`); }; amount.oninput = draw;
    ask(`https://api.frankfurter.dev/v2/providers/ecb/rate/${q.from}/${q.to}`.toLowerCase()).then(r => { if (!(r.rate > 0)) throw new Error('no rate'); rate = r.rate; draw(); fill(n, `1 ${q.from} = ${r.rate} ${q.to}, the European Central Bank’s reference rate of ${long(r.date)}, from `, link('https://frankfurter.dev/', 'Frankfurter'), '. A bank or a card adds its own margin.'); }, () => { fill(out, 'No rate'); fill(n, 'The rate service did not answer. Search again in a moment.'); });
    return ['CURRENCY', say(amount, ` ${q.from} =`), out, n];
  },
  time: (q, box, go, live) => {
    const out = big('…'), at = say('Looking for ' + q.place); find(q).then(p => { if (!p) return gone(box); box.classList.add('sure'); if (p.many && new Set(p.many.map(c => ahead(c.timezone, Date.now()))).size > 1) { const lines = () => { fill(out, p.name); fill(at, manyTimes(p.many)); if (live()) setTimeout(lines, 60000 - (Date.now() % 60000) + 50); }; return lines(); } const tick = () => { const d = new Date(); fill(out, d.toLocaleTimeString('en-US', { timeZone: p.timezone, hour: 'numeric', minute: '2-digit' })); fill(at, `${d.toLocaleDateString('en-US', { timeZone: p.timezone, weekday: 'long', month: 'long', day: 'numeric' })}, in ${called(p)}`); if (live()) setTimeout(tick, 60000 - (Date.now() % 60000) + 50); }; tick(); }, () => { fill(out, 'No answer'); fill(at, 'The place service did not answer. Search again in a moment.'); });
    return ['TIME', out, at, note('Place from ', link('https://open-meteo.com/', 'Open-Meteo'), ', clock from your device.')];
  },
  weather: (q, box, go) => {
    if (!q.place) return ['WEATHER', say('Add a place, such as ', h('b', {}, 'weather Athens'), '.')];
    const body = h('div', {}, say('Looking for ' + q.place)); box.hidden = !!q.loose; find(q).then(async p => {
      if (p?.many?.length === 1) p = await spot({ place: p.many[0].name }); if (!p) return gone(box); if (p.many) { box.hidden = false; box.classList.add('sure'); return fill(body, say(`Which part of ${p.name}? `, p.many.slice(0, 6).map(c => [h('button', { class: 'linkish', type: 'button', onclick: () => go('weather ' + c.name) }, c.name), ' ']))); } const w = await ask('https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({ latitude: p.latitude, longitude: p.longitude, current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max', forecast_days: 6, timezone: 'auto' })), c = w.current, d = w.daily, s = sky(c.weather_code, c.is_day), deg = v => `${Math.round(v)}°`; box.hidden = false; box.classList.add('sure');
      fill(body, say(called(p), /^PCL/.test(p.feature_code || '') && ', at a point near its middle'), h('div', { class: 'in-now' }, h('span', { class: 'in-sky', 'aria-hidden': 'true' }, s.icon), big(`${Math.round(c.temperature_2m)}°C`, h('small', {}, ` ${fahrenheit(c.temperature_2m)}°F`)), h('div', { class: 'in-say' }, h('b', {}, s.text), h('br'), `Feels like ${deg(c.apparent_temperature)}, humidity ${c.relative_humidity_2m}%, wind ${Math.round(c.wind_speed_10m)} km/h`)),
        h('div', { class: 'in-days' }, d.time.map((day, i) => { const x = sky(d.weather_code[i]); return h('div', { title: x.text }, h('span', {}, i ? new Date(day + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short' }) : 'Today'), h('span', { class: 'in-sky', role: 'img', 'aria-label': x.text }, x.icon), h('b', {}, deg(d.temperature_2m_max[i])), h('span', {}, deg(d.temperature_2m_min[i])), h('span', { class: 'in-rain' }, d.precipitation_probability_max[i] == null ? '' : `${d.precipitation_probability_max[i]}% rain`)); })));
    }).catch(() => (q.loose ? gone(box) : fill(body, say('The weather service did not answer. Search again in a moment.'))));
    return ['WEATHER', body, note('Forecast by ', link('https://open-meteo.com/', 'Open-Meteo.com'), ' (', link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'), ').')];
  },
  word: (q, box) => {
    const body = h('div'), text = html => { const d = new DOMParser().parseFromString(html, 'text/html'); for (const x of d.querySelectorAll('style,script,.maintenance-line,ol,ul,dl')) x.remove(); return d.body.textContent.replace(/\s+/g, ' ').trim(); }, get = w => getJson('https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(w.replace(/ /g, '_')), { timeout: 9000 });
    box.hidden = true; get(q.word).catch(() => get(q.word.toLowerCase())).then(r => {
      const lang = [greek(q.word) ? 'el' : 'en', 'en', ...Object.keys(r)].find(k => r[k]?.length), kinds = (r[lang] || []).map(x => ({ kind: x.partOfSpeech, lang: x.language, l: x.definitions.map(d => text(d.definition)).filter(Boolean).slice(0, 3) })).filter(x => x.l.length).slice(0, 3); if (!kinds.length) return gone(box); box.hidden = false;
      fill(body, big(q.word), lang !== 'en' && say(kinds[0].lang), kinds.map(k => h('div', { class: 'in-word' }, h('i', {}, k.kind.toLowerCase()), h('ol', {}, k.l.map(x => h('li', {}, x))))), note('From ', link('https://en.wiktionary.org/wiki/' + encodeURIComponent(q.word.replace(/ /g, '_')), 'Wiktionary'), ' (', link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), ').'));
    }).catch(() => gone(box)); return ['MEANING', body];
  },
  ...clockCards({ find, gone, called, say, big, note, source: ['Places from ', link('https://open-meteo.com/', 'Open-Meteo'), ', clocks from your device.'] }),
  ...handyCards({ find, gone, called, say, big, note, link }), ...bellCard({ say, big, note, link }), ...dayoffCard({ say, big, note, link }), ...planetCard({ say, big, note, link }), ...prizeCard({ gone, say, big, note, link }), ...lexiconCard({ gone, say, big, note, link }), ...quakeCard({ find, gone, called, say, big, note, link }), ...coinCard({ say, big, note, link }), ...paintCard({ say, big, note }), ...gadgetCard({ say, big, note }), ...tourCard(h, note),
};
/** { settled, el } for a search that has an answer of its own, else null. Settled means that the answer is certain at once, so the page adds no overview of its own. */
export function card(query, go, live) {
  const q = instant(query, today()); if (!q) return null; const el = h('div', { class: 'overview instant', role: 'region', 'aria-label': 'Answer' }), [label, ...body] = CARDS[q.kind](q, el, go, live); fill(el, h('div', { class: 'ov-label' }, '✦ ' + label), body); return { settled: (q.kind === 'lexicon' && q.sure) || (q.kind === 'gadget' && !q.word) || (q.kind === 'prize' && !q.loose) || /^(sum|unit|money|days|on|span|names|nameday|bell|clocks|easter|handy|chance|timer|moon|paint|tour|dayoff|planet)$/.test(q.kind), el };
}
