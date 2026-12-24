// A mountain, a beach, a region: places that the gazetteer does not know, from the coordinates of their page in Wikipedia. "Κρήτη" and "Πάρνηθα" are such ones in Greek. No DOM.
import { getJson } from '../assets/lib/dom.js';
import { unbent } from './zones.js';

const greek = s => /\p{Script=Greek}/u.test(s), up = s => s && s[0].toUpperCase() + s.slice(1), WIDE = 'https://api.open-meteo.com/v1/forecast?';
/** The titles that a name can stand for: as it was typed, with every word in capitals, and for a Greek one also what a sentence has bent, "στον Όλυμπο". */
export function titles(name) {
  const s = name.trim().replace(/\s+/g, ' '), l = greek(s) ? [up(s), s.split(' ').map(up).join(' '), ...(/[οόαάηή]$/.test(s) ? [up(s) + 'ς'] : []), ...unbent(up(s))] : [up(s), s.split(' ').map(w => (/^(?:of|the|de|del|la|di|and)$/.test(w) ? w : up(w))).join(' ')]; return [...new Set(l)].slice(0, 6);
}
export const askPlace = name => `https://${greek(name) ? 'el' : 'en'}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: titles(name).join('|'), prop: 'coordinates|pageprops', coprop: 'type|country', colimit: 'max', ppprop: 'disambiguation' });
/** { name, latitude, longitude, country_code, feature_code } of the first of those pages that lies somewhere on the earth, or null. */
export function placeIn(json, name) {
  const q = json?.query || {}, step = (l, t) => l?.find(x => x.from === t)?.to || t; for (const t of titles(name)) { const p = q.pages?.find(x => x.title === step(q.redirects, step(q.normalized, t))), c = p && !('disambiguation' in (p.pageprops || {})) && p.coordinates?.find(x => !x.globe || x.globe === 'earth'); if (c) return { name: p.title.replace(/\s*\([^)]*\)$/, ''), latitude: c.lat, longitude: c.lon, country_code: c.country || '', feature_code: c.type === 'country' ? 'PCLI' : 'PAGE' }; } return null;
}
/** The place with its clock, which Open-Meteo knows for every point. */
export async function placeOf(name, ask = url => getJson(url, { timeout: 9000 })) { const p = placeIn(await ask(askPlace(name)), name); if (!p) return null; const { timezone } = await ask(WIDE + new URLSearchParams({ latitude: p.latitude, longitude: p.longitude, daily: 'weather_code', forecast_days: 1, timezone: 'auto' })); return timezone ? { ...p, timezone } : null; }
