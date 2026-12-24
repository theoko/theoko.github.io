// A mountain, a beach, a region: places that the gazetteer does not know, from the coordinates of their page in Wikipedia. "Κρήτη" and "Πάρνηθα" are such ones in Greek. No DOM.
import { getJson } from '../assets/lib/dom.js';
import { unbent } from './zones.js'; import { codeOf } from './clubs.js'; import { fold } from './figures.js';

const greek = s => /\p{Script=Greek}/u.test(s), up = s => s && s[0].toUpperCase() + s.slice(1), WIDE = 'https://api.open-meteo.com/v1/forecast?';
/** The titles that a name can stand for: as it was typed, with every word in capitals, and for a Greek one also what a sentence has bent, "στον Όλυμπο". */
export function titles(name) {
  const s = name.trim().replace(/\s+/g, ' '), l = greek(s) ? [up(s), s.split(' ').map(up).join(' '), ...(/[οόαάηή]$/.test(s) ? [up(s) + 'ς'] : []), ...unbent(up(s))] : [up(s), s.split(' ').map(w => (/^(?:of|the|de|del|la|di|and)$/.test(w) ? w : up(w))).join(' ')]; return [...new Set(l)].slice(0, 6);
}
export const askPlace = name => `https://${greek(name) ? 'el' : 'en'}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: titles(name).join('|'), prop: 'coordinates|pageprops|description', coprop: 'type|country', colimit: 'max', ppprop: 'disambiguation' });
/** What a page says of itself when it is about a town, an island or a region, and not about a stadium or a company that also lies somewhere. */
const TOWN = /(?:^|[\s(-])(?:city|town|village|capital|municipality|settlement|island|region|province|county|district|suburb|mountain|metropolis|πόλη|κωμόπολη|χωριό|πρωτεύουσα|δήμος|οικισμός|νησί|περιοχή|νομός|επαρχία|όρος|βουνό)(?=$|[,;)]| (?:in|of|on|and|near|at|στην?|στον?|στα|στις|της|του|των|και)(?= ))/iu, KIND = /^(?:city|adm\w*|country|isle|mountain|state)$/;
const nation = (code, lang) => { try { return (code.length === 2 && new Intl.DisplayNames([lang], { type: 'region', fallback: 'none' }).of(code)) || ''; } catch { return ''; } };
/** Some pages leave the country out of their coordinates, and say it: "City in Peloponnese, Greece". */
const land = said => { const m = /(?:,| in| of| στην?| στον?| στα| στις| της| του| των) ([\p{L} ]+)$/u.exec(said || ''); return (m && codeOf(fold(m[1].trim()))) || ''; };
/** { name, latitude, longitude, country, country_code, feature_code, town } of the first of those pages that lies somewhere on the earth, or null. town: people live there, or it is a part of the land with a name. */
export function placeIn(json, name) {
  const q = json?.query || {}, step = (l, t) => l?.find(x => x.from === t)?.to || t; for (const t of titles(name)) { const p = q.pages?.find(x => x.title === step(q.redirects, step(q.normalized, t))), c = p && !('disambiguation' in (p.pageprops || {})) && p.coordinates?.find(x => !x.globe || x.globe === 'earth'); if (!c) continue; const code = c.country || land(p.description); return { name: p.title.replace(/\s*\([^)]*\)$/, ''), latitude: c.lat, longitude: c.lon, country: c.type === 'country' ? '' : nation(code, greek(name) ? 'el' : 'en'), country_code: code, feature_code: c.type === 'country' ? 'PCLI' : 'PAGE', town: KIND.test(c.type || '') || TOWN.test(p.description || '') }; } return null;
}
/** The place with its clock, which Open-Meteo knows for every point. */
export async function placeOf(name, ask = url => getJson(url, { timeout: 9000 })) { const p = placeIn(await ask(askPlace(name)), name); if (!p) return null; const { timezone } = await ask(WIDE + new URLSearchParams({ latitude: p.latitude, longitude: p.longitude, daily: 'weather_code', forecast_days: 1, timezone: 'auto' })); return timezone ? { ...p, timezone } : null; }
