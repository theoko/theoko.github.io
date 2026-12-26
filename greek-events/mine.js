// What a visitor changes about the list: corrected details, hidden events, hidden organizers. It stays in their browser. Pure functions, so the tests can import them.
const DAY = 864e5, shift = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * DAY).toISOString().slice(0, 10), isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00Z')) && shift(s, 0) === s, isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** An event keeps the key of what the organizer published, also after the visitor corrects it. */
export const keyOf = e => e.key || `${e.start}|${e.source}|${e.title}`;
/** A short name for a link. It says nothing about the visitor. */
export function idOf(key) { let a = 0x811c9dc5, b = 0x9dc5811c; for (const c of key) { const x = c.codePointAt(0); a = Math.imul(a ^ x, 0x01000193); b = Math.imul(b ^ x, 0x01000197); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }

export const lastDay = e => { const s = e.start.slice(0, 10); if (!e.end) return s; const d = e.end.slice(0, 10); return e.allDay || e.start.length === 10 ? (d > s ? shift(d, -1) : s) : d; };

export const EMPTY = { fix: {}, hide: {}, src: [] };
/** Reads what was saved, whatever its state, and lets go of entries whose event is over. */
export function read(saved, today) {
  const keep = o => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([, v]) => v && typeof v === 'object' && typeof v.over === 'string' && v.over >= today));
  return { fix: keep(saved?.fix), hide: keep(saved?.hide), src: Array.isArray(saved?.src) ? saved.src.filter(s => typeof s === 'string') : [] };
}
/** The list as this visitor wants it: { list, hidden }. */
export function apply(events, mine) {
  const list = [], hidden = [], src = new Set(mine.src);
  for (const e of events) { const key = keyOf(e), f = mine.fix[key]?.to, x = f ? { ...e, ...f, key, fixed: true } : { ...e, key }; mine.hide[key] || src.has(e.source) ? hidden.push(x) : list.push(x); }
  return { list: list.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0)), hidden };
}

/** What the correction form shows for an event. */
export const toForm = e => ({ title: e.title, place: e.place || '', first: e.start.slice(0, 10), last: lastDay(e), from: e.start.slice(11, 16), to: e.start.length > 10 && e.end ? e.end.slice(11, 16) : '' });
/** The form back to event fields. Returns { error } with the name of the field that is wrong. No start time means all day; an end before the start on the same day means after midnight. */
export function fromForm(f) {
  const title = String(f.title || '').replace(/\s+/g, ' ').trim().slice(0, 200), place = String(f.place || '').replace(/\s+/g, ' ').trim().slice(0, 300), first = String(f.first || ''), last = String(f.last || '') || first, from = String(f.from || ''), to = String(f.to || '');
  if (!title) return { error: 'title' }; if (!isDay(first)) return { error: 'first' }; if (!isDay(last) || last < first) return { error: 'last' }; if (from && !isTime(from)) return { error: 'from' }; if (to && (!isTime(to) || !from)) return { error: 'to' };
  if (!from) return { title, place, start: first, end: shift(last, 1), allDay: true };
  const start = `${first}T${from}`; if (!to) return { title, place, start, end: last > first ? `${last}T${from}` : null, allDay: false };
  return { title, place, start, end: `${last === first && to <= from ? shift(first, 1) : last}T${to}`, allDay: false };
}

/** First and last day of a choice, both included. A choice can be one day, such as 2026-12-25. The weekend is Saturday and Sunday, and on a Sunday only that day is left. */
export function span(when, today) {
  if (isDay(when || '')) return [when, when];
  if (when === 'week') return [today, shift(today, 6)]; if (when === 'month') return [today, shift(today, 29)];
  if (when === 'weekend') { const w = new Date(today + 'T00:00Z').getUTCDay(); return w === 0 ? [today, today] : [shift(today, 6 - w), shift(today, 7 - w)]; }
  return null;
}
const night = e => !e.allDay && e.end && e.end.slice(0, 10) === shift(e.start.slice(0, 10), 1) && e.end.slice(11) <= '06:00'; // a dance until the small hours belongs to the day on which it starts
/** Whether an event has begun at a local time such as 2027-01-01T12:00. Without an hour that is sure only when its first day is over. */
export const begun = (e, now) => (e.start.length > 10 ? e.start <= now : e.start < now.slice(0, 10));
/** Whether it is over at a local time. */
export const ended = (e, now) => (!e.allDay && e.end?.length > 10 ? e.end.slice(0, 16) <= now : lastDay(e) < now.slice(0, 10));
/** Whether the list still has it: what is on today stays until midnight, and what began on an earlier day goes when it ends. */
export const still = (e, now) => e.start.slice(0, 10) >= now.slice(0, 10) || !ended(e, now);
export const within = (e, s) => !s || (e.start.slice(0, 10) <= s[1] && (night(e) ? e.start.slice(0, 10) : lastDay(e)) >= s[0]);
/** The next days, each with how many events it has and the feasts that fall on it: [{ day, n, feasts }]. An event of several days counts on each of them. */
export function nextDays(list, today, feasts = [], many = 14) { return Array.from({ length: many }, (_, i) => { const day = shift(today, i); return { day, n: list.filter(e => within(e, [day, day])).length, feasts: feasts.filter(f => f.date === day) }; }); }

/** An event the visitor found, inside a link: the friend who opens it gets the filled-in form. It is behind the # sign, so no server receives it. */
export function toLink(e, city) { const v = [city, e.title, e.place || '', e.start, e.end || '', e.allDay ? 1 : 0, e.url || '']; return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
/** Back from the link: { city, title, place, start, end, allDay, url }, or null for anything that does not fit. */
export function readLink(text) {
  let v; try { v = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch { return null; }
  if (!Array.isArray(v) || v.length !== 7 || [0, 1, 2, 3, 4, 6].some(i => typeof v[i] !== 'string')) return null; const [city, title, place, start, end, whole, url] = v, ok = s => isDay(s.slice(0, 10)) && (s.length === 10 || (s[10] === 'T' && isTime(s.slice(11)))); if (!title.trim() || !ok(start) || (end && (!ok(end) || end < start))) return null;
  return { city, title: title.slice(0, 200), place: place.slice(0, 300), start, end: end || null, allDay: whole === 1 && start.length === 10, url: /^https?:\/\/[^\s]+$/i.test(url) ? url.slice(0, 600) : '' };
}

const HOUR = 36e5;
/**
 * What is new since the last visit to a city. `saved` is what the previous call returned as `save`, `ids` are the events of today.
 * The first visit has nothing new. Visits within four hours count as one, so a reload keeps the marks.
 */
export function visit(saved, ids, now = Date.now()) {
  const good = saved && typeof saved.at === 'number' && Array.isArray(saved.ids) && Array.isArray(saved.fresh), known = new Set(good ? saved.ids : ids), added = ids.filter(id => !known.has(id)), again = good && now - saved.at < 4 * HOUR, fresh = again ? [...new Set([...saved.fresh.filter(id => ids.includes(id)), ...added])] : added;
  // An organizer's site that is down for a day takes its events with it. They stay known, so that they are not new when they return.
  return { fresh, since: good ? (again ? saved.since ?? null : saved.at) : null, save: { at: again ? saved.at : now, since: good ? (again ? saved.since ?? null : saved.at) : null, ids: [...ids, ...[...known].filter(id => !ids.includes(id))].slice(0, 4000), fresh } };
}

/** A list as it stands, for the address of a shared search: ?city=chicago&q=vasilopita&when=month&show=big:dance. What is as usual stays out. */
export const toSearch = ({ city, q = '', when = '', kind = 'event', type = '' }) => new URLSearchParams([['city', city], ['q', String(q).trim()], ['when', when], ['show', kind === 'event' && !type ? '' : (kind || 'all') + (type && ':' + type)]].filter(x => x[1])).toString();
/** The same out of an address, which anybody can have written. What it does not know it leaves out. `types` are the kinds of big events, `topics` those of the other events. */
export function readSearch(search, { types = [], topics = [] } = {}) {
  const p = new URLSearchParams(search), w = p.get('when') || '', [k, x = ''] = (p.get('show') || '').split(':'), kind = { all: '', big: 'big', event: 'event', service: 'service', regular: 'regular', day: 'day' }[k] ?? 'event';
  return { q: (p.get('q') || '').slice(0, 80), when: ['weekend', 'week', 'month'].includes(w) || /^20\d\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/.test(w) ? w : '', kind, type: ({ big: types, event: topics }[kind] || []).includes(x) ? x : '' };
}
