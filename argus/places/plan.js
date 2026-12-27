// A day out of the places on a list: which of them fit, in which order and at what time. Opening hours, meals, daylight, a booked table and the way between two places decide. No DOM and no network.
import { hoursOn, meters, readHours } from './logic.js';

/** Up to this many places in one day. Every order of them is looked at. */
export const MOST = 10;
/** How long a visitor stays, in minutes, until somebody says otherwise. */
export const STAY = { eat: 75, coffee: 30, drink: 75, culture: 90, outdoors: 60, shop: 45, other: 45 };
/** How to get around. "Mixed" walks what is near and takes the bus or the metro for the rest. */
export const WAYS = ['mixed', 'foot', 'car'];
const DAY = 1440, STEP = 5, up = v => Math.ceil(v / STEP - 1e-9) * STEP, two = n => String(n).padStart(2, '0');

/** The way between two points: { by, m, min }. Nobody asks a route service here: streets are taken as a third longer than the straight line, a walk as 4.5 km an hour, a bus or a metro as ten minutes for the stop and 18 km an hour, a car as eight minutes for parking and 20 km an hour. */
export function leg(a, b, way = 'mixed') {
  const m = Math.round(meters(a, b) * 1.3), walk = m / 75; if (way === 'foot' || walk <= (way === 'car' ? 8 : 25)) return { by: 'foot', m, min: m < 40 ? 0 : up(walk) };
  return way === 'car' ? { by: 'car', m, min: up(8 + m / 333) } : { by: 'transit', m, min: up(10 + m / 300) };
}

/** Lunch and dinner, by the habits of a country. */
const MEALS = { GR: [[780, 1020], [1170, 1410]], ES: [[780, 960], [1230, 1410]], IT: [[735, 885], [1155, 1350]] }, SAME = { CY: 'GR', PT: 'IT', FR: 'IT' };
export const meals = country => MEALS[SAME[country] || country] || [[690, 885], [1050, 1290]];
const DRINKS = [1020, 1620], COFFEE = [450, 1170];

/** Sunrise and sunset at a place, in minutes of its day, by the formula of NOAA, right to a few minutes. `offset` is how far its clock is ahead of UTC. Null where the sun does not rise or set that day. */
export function sun(date, lat, lon, offset = 0) {
  const rad = Math.PI / 180, y = +date.slice(0, 4), n = Math.round((Date.parse(date + 'T12:00Z') - Date.UTC(y, 0, 1, 12)) / 864e5), g = 2 * Math.PI / (y % 4 ? 365 : 366) * n;
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)), d = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const c = Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(d)) - Math.tan(lat * rad) * Math.tan(d); if (Math.abs(c) > 1) return null; const h = Math.acos(c) / rad, at = v => Math.round(720 - 4 * (lon + v) - eq + offset); return { rise: at(h), set: at(-h) };
}
/** How many minutes the clock of a zone is ahead of UTC at a moment of its own day. */
export function ahead(date, minute, tz) {
  const wall = Date.parse(date + 'T00:00Z') + minute * 6e4, off = t => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(t).map(x => [x.type, +x.value])); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / 6e4) * 6e4) / 6e4); };
  if (!tz) return -new Date(wall).getTimezoneOffset(); return off(wall - off(wall) * 6e4);
}

const cross = (a, b) => a.flatMap(([p, q, x]) => b.map(([r, s, y]) => [Math.max(p, r), Math.min(q, s), x || y])).filter(([p, q]) => q > p);
/**
 * When a place can be visited on a day: { slots: [[from, to, since]], stay, sure, why }. `since` marks hours without a closing time. `sure` is false when nobody knows its hours, and `why` says what keeps it out when there is no slot:
 * 'point' (no position), 'closed' (that day), 'hours' (open, but not then), 'dark', 'meal' or 'evening'.
 */
export function chances(s, { date, from, to, country = '', stay = STAY[s.cat] || 45, booked = null, light = null }) {
  if (s.lat == null || s.lon == null) return { slots: [], stay, sure: false, why: 'point' };
  const r = readHours(s.hours), day = r && hoursOn(r, date, country, s.cat === 'shop' || s.cat === 'culture'), sure = Boolean(day), open = day ? day.map(([a, b]) => [a, b ?? DAY + 360, b == null]) : [[0, DAY + 360]];
  if (booked != null) return { slots: [[booked, booked + stay]], stay, sure, why: '', off: sure && !open.some(([a, b]) => booked >= a && booked + Math.min(stay, 30) <= b) };
  if (sure && !open.length) return { slots: [], stay, sure, why: 'closed' };
  const mine = cross(open, [[from, to]]), long = Math.max(0, ...mine.map(([a, b]) => b - a)), need = Math.min(stay, Math.max(20, long)); if (long < Math.min(stay, 30)) return { slots: [], stay, sure, why: 'hours' };
  const usual = { eat: meals(country).map(([a, b]) => [a, b + stay]), drink: [DRINKS], coffee: [COFFEE], outdoors: light && !s.vibes?.includes('late') ? [[light.rise, light.set + 20]] : null }[s.cat], fit = usual ? cross(mine, usual) : mine, slots = fit.filter(([a, b]) => b - a >= need).sort((a, b) => a[0] - b[0]);
  return { slots, stay: need, sure, why: slots.length ? '' : { eat: 'meal', drink: 'evening', outdoors: 'dark' }[s.cat] || 'hours' };
}

/**
 * The day: { stops: [{ s, at, until, leg, wait, sure, open, off }], out: [{ s, why }], back, light }. As many places as fit, those with a booked time first, then the order with the least way and waiting.
 * It goes over all orders at once: for each set of places and each last one it keeps the ways to get there that are not worse than another in time and in distance.
 * o: { date, from, to, way, pause (minutes to spare on every way), start (a place to set out from), home (go back there), country, offset, stay: { id: minutes }, booked: { id: minute } }
 */
export function plan(spots, o) {
  const { date, from, way = 'mixed', pause = 0, start = null, home = false, country = '' } = o, to = o.to <= from ? o.to + DAY : o.to, point = spots.find(s => s.lat != null), light = point ? sun(date, point.lat, point.lon, o.offset ?? 0) : null;
  const out = [], list = []; for (const s of spots) { if (start && s.id === start.id) continue; const c = chances(s, { date, from, to, country, stay: o.stay?.[s.id], booked: o.booked?.[s.id] ?? null, light }); if (c.slots.length) list.push({ s, ...c, fixed: o.booked?.[s.id] != null }); else out.push({ s, why: c.why }); }
  list.sort((a, b) => b.fixed - a.fixed); for (const x of list.splice(MOST)) out.push({ s: x.s, why: 'many' });
  const n = list.length, table = meals(country), ways = list.map(a => list.map(b => leg(a.s, b.s, way))), first = list.map(b => (start ? leg(start, b.s, way) : { by: '', m: 0, min: 0 })), last = list.map(a => (start && home ? leg(a.s, start, way) : null));
  /** A meal in the middle of its hours is worth a detour: every hour away from it, past the first, counts like six minutes on the way. */
  const late = (x, t, meal) => (x.s.cat === 'eat' && !x.fixed && table[meal] ? Math.max(0, Math.abs(t - (table[meal][0] + table[meal][1]) / 2) - 60) * 0.1 : 0);
  /** The earliest that a place can be entered after a minute, with the meal it is. Two meals do not share one table: the second one is the next. */
  const enter = (x, t, meal) => { for (const [a, b, since] of x.slots) { const at = up(Math.max(a, t)); if (x.fixed ? t > a : at + x.stay > b) continue; const now = x.fixed ? a : at; if (x.s.cat !== 'eat' || x.fixed) return { at: now, meal, since }; const no = table.findIndex(([, q]) => now <= q); if (no > meal || no < 0) return { at: now, meal: no < 0 ? meal : no, since }; } return null; };
  const states = Array.from({ length: 1 << n }, () => Array.from({ length: n }, () => [])), put = (l, x) => { if (l.some(y => y.until <= x.until && y.cost <= x.cost && y.meal <= x.meal)) return; for (let i = l.length - 1; i >= 0; i--) if (x.until <= l[i].until && x.cost <= l[i].cost && x.meal <= l[i].meal) l.splice(i, 1); l.push(x); };
  const go = (mask, i, j, prev) => { const w = prev ? ways[i][j] : first[j], x = list[j], t = prev ? prev.until + w.min + pause : from + w.min, e = enter(x, t, prev ? prev.meal : -1); if (!e) return; const until = e.at + x.stay; if (until + (last[j]?.min || 0) > to && !x.fixed) return; put(states[mask | 1 << j][j], { until, cost: (prev?.cost || 0) + w.min + (prev && list[i].s.cat === x.s.cat && /^(eat|coffee)$/.test(x.s.cat) ? 20 : 0) + late(x, e.at, e.meal), wait: (prev?.wait || 0) + (prev ? e.at - t : 0), meal: e.meal, at: e.at, since: e.since, w, j, prev }); };
  for (let j = 0; j < n; j++) go(0, -1, j, null);
  for (let mask = 1; mask < 1 << n; mask++) for (let i = 0; i < n; i++) for (const prev of states[mask][i]) for (let j = 0; j < n; j++) if (!(mask & 1 << j)) go(mask, i, j, prev);
  let best = null; const worth = x => x.n * 1e6 - x.cost - x.wait * 0.3 - (last[x.j]?.min || 0); for (let mask = 1; mask < 1 << n; mask++) { let v = 0; for (let j = 0; j < n; j++) if (mask & 1 << j) v += list[j].fixed ? 100 : 1; for (const l of states[mask]) for (const x of l) { const w = worth({ ...x, n: v }); if (!best || w > best.w) best = { w, x, mask }; } }
  const stops = []; for (let x = best?.x; x; x = x.prev) stops.unshift({ s: list[x.j].s, at: x.at, until: x.until, leg: x.prev || start ? x.w : null, wait: x.prev ? x.at - x.prev.until - x.w.min - pause : 0, sure: list[x.j].sure, off: Boolean(list[x.j].off), since: Boolean(x.since), close: closing(list[x.j], x.at), booked: list[x.j].fixed });
  list.forEach((x, j) => { if (!best || !(best.mask & 1 << j)) out.push({ s: x.s, why: x.fixed ? 'clash' : 'time' }); }); return { stops, out, back: best && last[best.x.j] ? { ...last[best.x.j], at: best.x.until + last[best.x.j].min } : null, light, leave: stops.length && start ? stops[0].at - stops[0].leg.min : null };
  function closing(x, at) { const r = readHours(x.s.hours), day = r && hoursOn(r, date, country, x.s.cat === 'shop' || x.s.cat === 'culture'); return day?.find(([a, b]) => b != null && at >= a && at < b)?.[1] ?? null; }
}

/** Which places a day begins with when a list is long: the newest one that has a position and those around it. */
export function pick(spots, most = 6) { const l = spots.filter(s => s.lat != null && s.status !== 'archived' && s.status !== 'been'), a = [...l].sort((x, y) => (y.added || '').localeCompare(x.added || ''))[0]; return a ? [...l].sort((x, y) => meters(a, x) - meters(a, y)).slice(0, most) : []; }

/** 610 as "10:10" or "10:10 AM". Past midnight the clock begins again. */
export const clock = (m, half = false) => { const h = Math.floor(m / 60) % 24, x = two(m % 60); return half ? `${h % 12 || 12}:${x} ${h < 12 ? 'AM' : 'PM'}` : `${h}:${x}`; };
const at = s => `${s.lat},${s.lon}`;
/** One way in Google Maps. */
export const legLink = (a, b, by) => 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: 1, ...(a && { origin: at(a) }), destination: at(b), travelmode: { foot: 'walking', transit: 'transit', car: 'driving' }[by] || 'walking' });
/** The whole day in Google Maps, on foot or by car. It takes `between` stops on the way, nine on a computer and three in the browser of a phone, so a longer day comes in parts that meet. */
export function route(points, way, between = 9) {
  const out = []; for (let i = 0; i < points.length - 1; i += between + 1) { const l = points.slice(i, i + between + 2), mid = l.slice(1, -1); out.push('https://www.google.com/maps/dir/?' + new URLSearchParams({ api: 1, origin: at(l[0]), destination: at(l.at(-1)), ...(mid.length && { waypoints: mid.map(at).join('|') }), travelmode: way === 'car' ? 'driving' : 'walking' })); } return out;
}

const safe = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/** A line of a calendar file has 75 bytes at most. The rest goes on the next one, after a space. */
const folded = line => { const enc = new TextEncoder(), l = []; let cur = '', n = 0; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { l.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } return [...l, cur].join('\r\n'); };
/** The stops for a calendar, in world time, so that they stand at the right hour in every other zone too. */
export function calendar(stops, { date, tz, city, stamp = new Date().toISOString() }) {
  const utc = m => new Date(Date.parse(date + 'T00:00Z') + (m - ahead(date, m, tz)) * 6e4).toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//theoko.github.io//argus places//EN', 'CALSCALE:GREGORIAN', ...stops.flatMap(x => ['BEGIN:VEVENT', `UID:${date}-${x.at}-${x.s.id}@theoko.github.io`, `DTSTAMP:${stamp.replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${utc(x.at)}`, `DTEND:${utc(x.until)}`, `SUMMARY:${safe(x.s.name)}`, `LOCATION:${safe([x.s.name, x.s.address || city].filter(Boolean).join(', '))}`, `GEO:${x.s.lat};${x.s.lon}`, ...(x.s.notes || x.s.url ? [`DESCRIPTION:${safe([x.s.notes, x.s.url].filter(Boolean).join('\n'))}`] : []), 'END:VEVENT']), 'END:VCALENDAR', ''].map(folded).join('\r\n');
}
