// Greek places to eat and shop, from OpenStreetMap: what to ask the map, what counts as Greek, and when a place is open. No DOM.
import { box } from './cities.js'; import { hoursOn, look, readHours, weekday } from '../argus/places/logic.js'; import { move, quiet } from '../argus/places/holidays.js';

const SHOPS = 'bakery|pastry|confectionery|deli|supermarket|convenience|butcher|greengrocer|wine|alcohol|food|cheese|seafood|spices|coffee|frozen_food|books|music|gift|religion', NAMED = 'Greek|Hellenic|Souvlak|Ouzeri|Kafene|Loukoum|Taverna|Mezedop|Psistaria|Ellinik|Ελλην|Έλλην|Ταβέρνα|Φούρνος';
/** Everything that names Greek food as its kitchen, and places to eat or shop with a Greek word in the name. */
export function foodQuery(c) {
  const b = box(c); return `[out:json][timeout:90][bbox:${b.s},${b.w},${b.n},${b.e}];(nwr["cuisine"~"greek|souvlaki|gyros|cypriot|cretan",i];nwr["amenity"~"^(restaurant|fast_food|cafe|bar|pub|ice_cream)$"]["name"~"${NAMED}",i];nwr["shop"~"^(${SHOPS})$"]["name"~"${NAMED}",i];nwr["shop"~"^(${SHOPS})$"]["origin"~"greek|greece",i];);out center tags;`;
}

const KITCHEN = /^(greek|souvlaki|gyros|cypriot|cretan)$/, tokens = t => String(t.cuisine || '').toLowerCase().split(/[;,]/).map(x => x.trim().replace(/_/g, ' ')).filter(Boolean);
/** Tavernas of another country, as long as nobody calls their kitchen Greek. */
const ELSEWHERE = /\b(lebanese|lebtav|syrian|turkish|persian|italian[ao]?|trastevere)\b|^la taverna\b/i;
/** Gyros are also sold next to falafel and kebab in places that are not Greek, and volunteers sometimes call any grill Greek. The name decides then. */
export function isGreek({ name = '', el = '', food = '' }) { const c = food.toLowerCase().split(/, ?/); if (!c.includes('greek') && ELSEWHERE.test(name) && !/greek|hellen/i.test(name)) return false; const said = new RegExp(NAMED + '|gyro|hellas|athen|yeero|yiro', 'i').test(name + ' ' + el); return said || !(/\b(halal|kabobs?|chaap|shawarma|falafel|d[oö]ner)\b/i.test(name) || (!c.includes('greek') && c.some(x => /falafel|kebab|shawarma|halal|turkish|lebanese|arab|middle eastern|persian|indian/.test(x)))); }
/** A taverna can be Italian and "Greek" can stand in "Greek Street", so a name alone counts only when the kitchen does not say something else. */
function greek(t) {
  const c = tokens(t); if (c.some(x => KITCHEN.test(x))) return true; const name = [t.name, t['name:en'], t['name:el']].filter(Boolean).join(' '); if (!new RegExp(NAMED, 'i').test(name) && !/greek|greece/i.test(t.origin || '')) return false;
  if (/greek (street|st|quarter|theatre|theater|row)\b|ital|pizz|trattor|mexic|irish|thai|indian/i.test(name)) return false; return !c.length || c.some(x => /mediterranean|coffee shop|bakery|pastry|seafood|grill|kebab|sandwich|breakfast|regional/.test(x));
}
export const KINDS = ['eat', 'cafe', 'bar', 'shop'];
const kindOf = t => (/^(cafe|ice_cream)$/.test(t.amenity) || /^(bakery|pastry|confectionery|coffee)$/.test(t.shop) ? 'cafe' : /^(bar|pub)$/.test(t.amenity) ? 'bar' : /^(restaurant|fast_food|food_court)$/.test(t.amenity) ? 'eat' : t.shop ? 'shop' : null);
const web = t => { const w = String(t.website || t['contact:website'] || t.url || '').split(';')[0].trim(); if (!w) return ''; try { const u = new URL(/^https?:\/\//i.test(w) ? w : 'https://' + w); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : ''; } catch { return ''; } }, short = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n), yes = v => /^(yes|only|limited)$/.test(v || '');
/** An Overpass answer as a tidy list. A place that is on the map twice, as a point and as a building, is kept once. */
export function food(json) {
  const out = [];
  for (const e of json?.elements || []) {
    const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon, name = short(t.name || t['name:en'], 120), kind = kindOf(t); if (!name || lat == null || !kind || !greek(t) || t.disused === 'yes' || t.abandoned === 'yes' || /^(closed|off)$/i.test(t.opening_hours || '') || t.end_date) continue;
    const s = { id: e.type[0].toUpperCase() + e.id, name, kind, lat: +lat.toFixed(5), lon: +lon.toFixed(5) }, el = short(t['name:el'], 120), put = (k, v) => { if (v) s[k] = v; }; if (el !== name) put('el', el);
    put('food', tokens(t).slice(0, 6).join(', ')); if (!isGreek({ ...s, food: tokens(t).join(', ') })) continue; put('type', t.shop && kind !== 'eat' ? t.shop : ''); put('address', short([[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city'] || t['addr:suburb']].filter(Boolean).join(', '), 160)); put('hours', short(t.opening_hours, 300)); put('web', web(t)); put('phone', short((t.phone || t['contact:phone'] || '').split(';')[0], 40)); if (yes(t.takeaway) || yes(t.delivery)) s.out = 1; if (yes(t.outdoor_seating)) s.air = 1; if (yes(t['diet:vegetarian']) || yes(t['diet:vegan'])) s.veg = 1;
    const twin = out.findIndex(x => x.name.toLowerCase() === name.toLowerCase() && Math.abs(x.lat - s.lat) < .0015 && Math.abs(x.lon - s.lon) < .002); if (twin < 0) out.push(s); else if (Object.keys(s).length > Object.keys(out[twin]).length) out[twin] = s;
  }
  // Greek kitchens first, then those that name it next to others. Inside each, the ones the map knows more about.
  const main = s => (KITCHEN.test((s.food || '').split(', ')[0]) ? 1 : 0), known = s => (s.hours ? 2 : 0) + (s.address ? 1 : 0) + (s.web ? 1 : 0); return out.sort((a, b) => main(b) - main(a) || known(b) - known(a) || a.name.localeCompare(b.name));
}

const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/**
 * Open now, and until when, or when it opens next. "now" is the wall time in that city, "2026-12-22T19:30". null when the hours are unknown.
 * With a country, "US" or "" for any other, its holidays count: { open: null, usual: [['12:00', '22:00']] } on a day on which the hours of an ordinary week say little, and such a day is never the next opening.
 * { open: null, from } when it has opened and nobody wrote when it closes.
 */
export function opening(hours, now, country) {
  const r = readHours(hours); if (!r) return null; const date = now.slice(0, 10), min = +now.slice(11, 13) * 60 + +now.slice(14, 16), usual = i => r.week[weekday(move(date, i))], on = i => (country == null ? usual(i) : hoursOn(r, move(date, i), country)), s = look(on(0), on(-1), min, usual(-1));
  if (s.open) return { open: true, till: s.to - s.from >= 1440 ? null : clock(s.to) }; if (s.from != null) return { open: null, from: clock((s.from + 1440) % 1440) };
  const doubt = [!on(0) && usual(0).some(([, b]) => b == null || b > min) && usual(0), !on(-1) && usual(-1).filter(([, b]) => b - 1440 > min)].find(l => l && l.length); if (doubt) return { open: null, usual: doubt.map(l => l.map(x => (x == null ? '' : clock(x)))) };
  for (let i = 0; i < 9; i++) { const next = (on(i) || []).map(x => x[0]).filter(a => i || a > min).sort((a, b) => a - b)[0]; if (next != null) return { open: false, day: i, at: clock(next) }; } return { open: false, day: null, at: '' };
}
/** What to say above the list: the holiday that is today or tomorrow. { name: [English, Greek], today, eve } or null. eve: the day before Christmas or New Year's Day, when some places close early. */
export function holidayNear(now, country = '') { const date = now.slice(0, 10), today = quiet(date, country), next = quiet(move(date, 1), country); return today ? { name: today, today: true, eve: false } : next ? { name: next, today: false, eve: /-12-24$|-12-31$/.test(date) } : null; }
/** The same place as Argus Places keeps it. */
export const asSpot = (s, words) => ({ name: s.name, cat: { eat: 'eat', cafe: 'coffee', bar: 'drink', shop: 'shop' }[s.kind], about: words, address: s.address || '', lat: s.lat, lon: s.lon, hours: s.hours || '', url: s.web || '', osm: s.id, status: 'want' });
