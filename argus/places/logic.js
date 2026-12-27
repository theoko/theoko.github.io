// The places tracker without its page: opening hours, map answers, ideas from Wikipedia, and lists that travel in a link.
import { isHoliday, move, quiet, shut } from './holidays.js'; import { isZone } from '../../assets/lib/zone.js';

export const CATS = ['eat', 'coffee', 'drink', 'culture', 'outdoors', 'shop', 'other'], VIBES = ['date', 'friends', 'solo', 'work', 'family', 'view', 'late', 'rain'];
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const D = '(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)', T = '\\d{1,2}:\\d\\d(?:\\s*[-–]\\s*\\d{1,2}:\\d\\d\\+?|\\+)', HOURS = `(off|closed|${T}(?:\\s*,\\s*${T})*)`, MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], M = `(?:${MONTHS.join('|')})`, SPAN = '\\d{1,2}(?:\\s*-\\s*(?:' + M + '\\s+)?\\d{1,2})?';
const DATED = new RegExp(`^(${M}\\s+${SPAN}(?:\\s*,\\s*(?:${M}\\s+)?${SPAN})*)\\s*:?\\s+${HOURS}$`, 'i');
/** "10:00-12:00, 14:00-16:00" as [[600, 720], [840, 960]], "17:00+" as [[1020, null]] because nobody wrote when it closes, "off" as an empty list, and null for an hour that does not exist. */
function slotsOf(text) { if (/^[oc]/i.test(text)) return []; const l = text.split(',').map(x => { const [a, b, c = 0, d = 0] = x.match(/\d+/g).map(Number), from = a * 60 + b, to = c * 60 + d; return a > 24 || c > 28 || b > 59 || d > 59 ? null : [from, /[-–]/.test(x) ? (to <= from ? to + 1440 : to) : null]; }); return l.includes(null) ? null : l; }
/** "Dec 24-26, 31" as ["12-24", "12-25", "12-26", "12-31"]. Null for a day that does not exist. */
function datesOf(text) {
  const out = []; let month = -1; for (const x of text.split(',')) { const [, a, b, c, d] = x.trim().match(new RegExp(`^(${M})?\\s*(\\d{1,2})(?:\\s*-\\s*(${M})?\\s*(\\d{1,2}))?$`, 'i')) || [], at = m => MONTHS.findIndex(n => n.toLowerCase() === m.toLowerCase()); if (!b) return null; if (a) month = at(a);
    const from = Date.UTC(2024, month, +b), last = c ? at(c) : month; let to = d ? Date.UTC(2024, last, +d) : from; if (new Date(from).getUTCMonth() !== month || new Date(to).getUTCMonth() !== last) return null; if (to < from) to = Date.UTC(2025, last, +d); for (let t = from; t <= to; t += 864e5) out.push(new Date(t).toISOString().slice(5, 10)); month = last; } return out;
}
/**
 * Opening hours in the OpenStreetMap notation: { week, dates, holiday }. week is seven lists of [from, to] in minutes, Monday first. "To" passes 1440 when a place closes after midnight, and is null when nobody wrote it down.
 * dates holds the days with hours of their own, by "12-25", and holiday the hours of public holidays, or null when nothing is said about them.
 * Seasons, sunsets and other rules this does not know give null, because a wrong "open" is worse than "unknown".
 * The days are read in any letters: a phone makes only the first one large and writes "Mo-fr" and "ph off".
 */
export function readHours(text) {
  const s = String(text || '').trim().replace(/\b(?:mo|tu|we|th|fr|sa|su)\b/gi, x => x[0].toUpperCase() + x[1].toLowerCase()).replace(/\b[ps]h\b/gi, x => x.toUpperCase()), week = DAYS.map(() => []), dates = new Map(); let holiday = null; if (/^24\/7$/.test(s)) return { week: DAYS.map(() => [[0, 1440]]), dates, holiday: [[0, 1440]] };
  for (const group of s.split(';').map(x => x.trim()).filter(Boolean)) {
    const own = group.match(DATED); if (own) { const on = datesOf(own[1]), slots = slotsOf(own[2]); if (!on || !slots) return null; for (const d of on) dates.set(d, slots); continue; }
    // "Mo,We 10:00-12:00" is one rule, "Mo 10:00-12:00, We 14:00-16:00" is two. A new group replaces the days it names, a rule inside it adds.
    const rule = new RegExp(`\\s*((?:${D}(?:-${D})?\\s*,?\\s*)*)${HOURS}\\s*(?:,|$)`, 'giy'), named = new Set(); let end = 0, m;
    while (end < group.length && (m = rule.exec(group))) {
      end = rule.lastIndex; const on = new Set(), days = m[1].match(new RegExp(`${D}(-${D})?`, 'g')) || [], slots = slotsOf(m[2]); if (!slots) return null;
      for (const d of days) { if (/^[PS]H/.test(d)) { if (d === 'PH') on.add('PH'); continue; } const [a, b = a] = d.split('-').map(x => DAYS.indexOf(x)); for (let i = a; ; i = (i + 1) % 7) { on.add(i); if (i === b) break; } } if (!days.length) for (let i = 0; i < 7; i++) on.add(i);
      for (const d of on) { const add = l => (named.has(d) ? [...l, ...slots] : slots); if (d === 'PH') holiday = add(holiday); else week[d] = add(week[d]); named.add(d); }
    }
    if (end < group.length) return null;
  }
  return s ? { week, dates, holiday } : null;
}
/** The hours of an ordinary week, or null when they are unknown. */
export const parseHours = text => readHours(text)?.week || null;
/**
 * The hours of one day, "2026-12-25", in a country: a list as in readHours(), or null when nobody can know. On a holiday on which most places close, the hours of an ordinary week say nothing. shop: a shop or a museum, which in many countries closes on more of them.
 */
export function hoursOn(r, date, country = '', shop = false) { return r.dates.get(date.slice(5)) || (isHoliday(date, country) && r.holiday) || ((shop ? shut : quiet)(date, country) ? null : r.week[weekday(date)]); }
export const weekday = date => (new Date(date + 'T12:00Z').getUTCDay() + 6) % 7;
const LONGEST = 10 * 60;
/**
 * What the hours of a day and of the day before say about a minute: { open: true, from, to }, { open: false }, or { open: null } when nobody can know.
 * usual: the ordinary hours of the day before. When its real ones are unknown, a place that usually stays open past midnight may still be open.
 */
export function look(day, before, minute, usual = []) {
  const late = l => (l || []).map(([a, b]) => [a - 1440, b == null ? null : b - 1440]), all = [...(day || []), ...late(before)], on = all.filter(([a, b]) => b != null && minute >= a && minute < b).sort((a, b) => b[1] - a[1])[0]; if (on) return { open: true, from: on[0], to: on[1] };
  const since = all.find(([a, b]) => b == null && minute >= a && minute < a + LONGEST); return since ? { open: null, from: since[0] } : { open: !day || (!before && late(usual).some(([, b]) => b > minute)) ? null : false };
}
/** Is it open on a day (0 is Monday) at a minute of that day? Without a minute: does it open at all? With a date, that day's own hours count, and the holidays of the country. null when the hours are unknown. */
export function openAt(hours, day, minute = null, date = '', country = '', shop = false) {
  const r = readHours(hours); if (!r) return null; const now = date ? hoursOn(r, date, country, shop) : r.week[day]; if (minute == null) return now && now.length > 0;
  return look(now, date ? hoursOn(r, move(date, -1), country, shop) : r.week[(day + 6) % 7], minute, r.week[(day + 6) % 7]).open;
}

const KINDS = [['coffee', /^(cafe|coffee|tea|ice_cream|bakery|pastry|confectionery)$/], ['drink', /^(bar|pub|biergarten|nightclub|wine_bar|brewery|winery|wine)$/], ['eat', /^(restaurant|fast_food|food_court|deli|marketplace)$/], ['culture', /^(museum|gallery|theatre|cinema|arts_centre|library|artwork|monument|memorial|castle|ruins|archaeological_site|place_of_worship|concert_hall|music_venue|opera_house|church|cathedral|attraction|planetarium)$/], ['outdoors', /^(park|garden|viewpoint|beach|peak|nature_reserve|playground|picnic_site|marina|zoo|aquarium|pitch|sports_centre|bay|island|waterfall|water|wood)$/]];
export const category = (key, type) => KINDS.find(([, re]) => re.test(type))?.[0] || (key === 'shop' ? 'shop' : /^(historic|tourism)$/.test(key) ? 'culture' : /^(natural|leisure)$/.test(key) ? 'outdoors' : 'other');
const text = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n), web = v => { const s = text(v, 600); if (!s) return ''; try { const u = new URL(/^https?:/i.test(s) ? s : /^[a-z][a-z0-9+.-]*:/i.test(s) ? 'bad:' : 'https://' + s); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };
/** One Nominatim row as a spot that still waits for its notes. */
export function fromMap(r) {
  const a = r.address || {}, x = r.extratags || {}, street = [a.road || a.pedestrian || a.footway || a.square, a.house_number], us = /^(us|ca|au|gb|ie)$/.test(a.country_code || '');
  return { name: text(r.name || r.display_name?.split(',')[0], 120), cat: category(r.category, r.type), address: text([(us ? street.reverse() : street).filter(Boolean).join(' '), a.neighbourhood || a.suburb || a.quarter || '', a.city || a.town || a.village || ''].filter(Boolean).join(', '), 200), lat: +(+r.lat).toFixed(5), lon: +(+r.lon).toFixed(5), hours: text(x.opening_hours, 300), url: web(x.website || x['contact:website'] || x.url), osm: r.osm_type && r.osm_id ? r.osm_type[0].toUpperCase() + r.osm_id : '', about: text((x.cuisine || '').replace(/[;_]/g, m => (m === ';' ? ', ' : ' ')), 200) };
}
/** What a new look at the same map object says: still there, gone, or closed, with its present hours. */
export function recheck(rows, spot) {
  const r = (rows || [])[0]; if (!r) return { state: 'gone' }; const x = r.extratags || {}; if (/^(disused|abandoned|demolished|razed|was)/.test(r.category || '') || /^(vacant|disused)$/.test(r.type || '') || x.disused === 'yes' || x.abandoned === 'yes') return { state: 'closed' };
  const now = fromMap(r); return { state: 'listed', hours: now.hours, changed: Boolean(now.hours && now.hours !== spot.hours), renamed: now.name && now.name !== spot.osmName && spot.osmName ? now.name : '' };
}

/** A Google Maps or OpenStreetMap address holds a name, a point, or both. */
export function mapLink(s) {
  let u; try { u = new URL(s.trim()); } catch { return null; } const host = u.hostname.replace(/^www\./, ''), num = (a, b) => (Math.abs(+a) <= 90 && Math.abs(+b) <= 180 ? { lat: +a, lon: +b } : {});
  if (/(^|\.)google\.(com?\.)?[a-z]{2,3}$/.test(host) && /\/maps/.test(u.pathname)) { const n = /\/maps\/(?:place|search)\/([^/@]+)/.exec(u.pathname), pin = /!3d(-?[\d.]+)!4d(-?[\d.]+)/.exec(u.href) || /@(-?[\d.]+),(-?[\d.]+)/.exec(u.pathname), q = u.searchParams.get('q') || u.searchParams.get('query'); let name = ''; try { name = decodeURIComponent((n?.[1] || q || '').replace(/\+/g, ' ')); } catch { /* a broken escape leaves the name empty */ } return name || pin ? { name: text(name, 120), ...(pin ? num(pin[1], pin[2]) : {}) } : null; }
  if (/(^|\.)openstreetmap\.org$/.test(host)) { const o = /^\/(node|way|relation)\/(\d+)/.exec(u.pathname); return o ? { osm: o[1][0].toUpperCase() + o[2] } : null; } return null;
}

const NOT = /\b(street|avenue|road|station|neighbou?rhood|district|company|corporation|organi[sz]ation|agency|newspaper|magazine|school|university|college|hospital|bombing|attack|murder|shooting|riot|fire|battle|event|festival|television|radio|album|film|band|team|club|party|county|borough|municipality|city|town|village|suburb|embassy|consulate|law firm|bank|skyscraper|residential|apartment|hotel|prison|government)\b/i;
const WORDS = [['coffee', /\b(caf[eé]|coffee|bakery|patisserie)\b/i], ['drink', /\b(bar|pub|tavern|nightclub|brewery|winery|jazz club)\b/i], ['eat', /\b(restaurant|taverna|diner|steakhouse|pizzeria|delicatessen|food (hall|market))\b/i], ['culture', /\b(museum|gallery|theat(re|er)|cinema|library|concert|opera|church|cathedral|mosque|synagogue|temple|monastery|monument|memorial|archa?eological|ancient|castle|citadel|fort|palace|statue in|sculpture in|ruins|stadium|stoa|agora|arch|tower|observatory|planetarium|cultural)\b/i], ['outdoors', /\b(park|garden|beach|hill|mountain|lake|island|viewpoint|promenade|pier|zoo|square|plaza|cemetery|reserve|forest|trail|bridge|marina|waterfront)\b/i], ['shop', /\b(market|bookstore|bookshop|shop|store|bazaar|mall|arcade)\b/i]];
/** Wikipedia articles about places nearby, the most read first. Streets, companies and events are left out by their short description, places that closed by their categories. */
export function ideas(json, { have = [] } = {}) {
  const near = new Set(have.map(s => s.toLowerCase())), out = [];
  for (const p of Object.values(json?.query?.pages || {})) { const c = p.coordinates?.[0], about = text(p.description, 200); if (!c || !about || near.has(p.title.toLowerCase())) continue; const cat = WORDS.find(([, re]) => re.test(about))?.[0]; if (!cat || (NOT.test(about) && !/\b(museum|gallery|park|restaurant|theat(re|er)|market|library|garden)\b/i.test(about)) || /\b(former|defunct|demolished|closed|proposed|destroyed)\b(?!.*\bnow\b)/i.test(about) || p.categories?.some(c => /\b(defunct|disestablishments|disestablished|demolished|former (buildings|markets|restaurants))\b/i.test(c.title))) continue;
    out.push({ name: p.title.replace(/ \([^)]*\)$/, ''), cat, about: about[0].toUpperCase() + about.slice(1), lat: +c.lat.toFixed(5), lon: +c.lon.toFixed(5), img: web(p.thumbnail?.source), from: web(p.fullurl), reads: Object.values(p.pageviews || {}).reduce((a, b) => a + (b || 0), 0) }); }
  return out.sort((a, b) => b.reads - a.reads);
}

/** What to ask Wikipedia for, and a mix that takes the most read of each kind in turn. */
export const ASK = ['museum', 'restaurant', 'park garden', 'theatre', 'archaeological site monument', 'market', 'bar cocktail'];
export function mixed(list) { const by = new Map(); for (const x of list) { if (!by.has(x.cat)) by.set(x.cat, []); by.get(x.cat).push(x); } const out = []; for (let i = 0; out.length < list.length; i++) for (const l of by.values()) if (l[i]) out.push(l[i]); return out; }

/** Whatever arrives from a file or a link becomes a clean spot, or null. */
export function cleanSpot(x) {
  if (!x || typeof x !== 'object') return null; const name = text(x.name, 120); if (!name) return null; const lat = +x.lat, lon = +x.lon, at = x.lat != null && x.lon != null && x.lat !== '' && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  return { name, cat: CATS.includes(x.cat) ? x.cat : 'other', vibes: (Array.isArray(x.vibes) ? x.vibes : []).filter(v => VIBES.includes(v)), about: text(x.about, 400), notes: String(x.notes ?? '').trim().slice(0, 2000), address: text(x.address, 200), lat: at ? lat : null, lon: at ? lon : null, hours: text(x.hours, 300), url: web(x.url), from: web(x.from), img: web(x.img), osm: /^[NWR]\d+$/.test(x.osm) ? x.osm : '', status: ['want', 'been', 'archived'].includes(x.status) ? x.status : 'want' };
}
export const cleanCity = c => { const name = text(c?.name, 80), lat = +c?.lat, lon = +c?.lon; return name && c.lat != null && c.lon != null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { name, country: text(c.country, 60), lat, lon, ...(isZone(c.tz) && { tz: c.tz }) } : null; };

/** The cities that a new visitor starts with. */
export const START = [['New York', 'United States', 40.7484, -73.9857, 'America/New_York'], ['Athens', 'Greece', 37.9756, 23.7348, 'Europe/Athens'], ['Boston', 'United States', 42.3554, -71.0605, 'America/New_York']].map(([name, country, lat, lon, tz]) => ({ id: name.toLowerCase().replace(/\W/g, '-'), name, country, lat, lon, tz }));
/** Puts spots into the city of that name nearby, or into a new one. Known names are not added twice. Says how many were new and where they went. */
export function addSpots(data, c, spots, { uid, now = new Date().toISOString() }) {
  if (!c) return { n: 0, city: null }; let to = data.cities.find(x => meters(x, c) < 25000); if (!to) data.cities.push(to = { ...c, id: uid() }); for (const k of ['country', 'tz']) if (!to[k] && c[k]) to[k] = c[k]; let n = 0;
  for (const { clean, added } of spots.map(s => ({ clean: cleanSpot(s), added: s?.added })).filter(s => s.clean)) { if (data.spots.some(x => x.city === to.id && x.name.toLowerCase() === clean.name.toLowerCase() && (!x.osm || !clean.osm || x.osm === clean.osm))) continue; data.spots.push({ ...clean, id: uid(), city: to.id, added: typeof added === 'string' ? added : now, checked: '', news: '' }); n++; } return { n, city: to };
}

const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const through = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
/** The hours of a day out as they came in a link: { date, way, stops: [[from, until]] }, one for each place, or null. */
export function cleanDay(d, n) {
  const ok = d && /^\d{4}-\d\d-\d\d$/.test(d.date) && !Number.isNaN(Date.parse(d.date)) && Array.isArray(d.stops) && d.stops.length === n && d.stops.every((x, i) => Array.isArray(x) && x.length === 2 && x.every(v => Number.isInteger(v) && v >= 0 && v <= 3000) && x[1] > x[0] && (!i || x[0] >= d.stops[i - 1][1]));
  return ok ? { date: d.date, way: ['foot', 'car'].includes(d.way) ? d.way : 'mixed', stops: d.stops } : null;
}
/** One city's list as text for the part of a link after "#", which browsers do not send to the server. Notes travel only when asked. `day` holds the hours of a day out, one for each place. */
export async function packList(city, spots, { notes = false, day = null } = {}) {
  const l = spots.map(s => { const c = cleanSpot(s); delete c.status; if (!notes) delete c.notes; return Object.fromEntries(Object.entries(c).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length))); });
  return b64(await through(new TextEncoder().encode(JSON.stringify({ c: city, s: l, ...(day && { d: day }) })), new CompressionStream('deflate-raw')));
}
export async function unpackList(s) {
  try { if (s.length > 200000) return null; const raw = await through(bytes(s), new DecompressionStream('deflate-raw')); if (raw.length > 2e6) return null; const j = JSON.parse(new TextDecoder().decode(raw)), city = cleanCity(j.c), spots = (Array.isArray(j.s) ? j.s : []).map(cleanSpot).filter(Boolean).slice(0, 500); const day = cleanDay(j.d, spots.length); return city && spots.length ? { city, spots, ...(day && { day }) } : null; } catch { return null; }
}
/** Meters between two points. */
export const meters = (a, b) => { const k = Math.PI / 180, x = (b.lon - a.lon) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (b.lat - a.lat) * k; return Math.round(Math.hypot(x, y) * 6371000); };
