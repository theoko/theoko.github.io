// The event of an organizer in a link, for the code on the poster and for the page that opens from it. Pure functions, no DOM.
// The event stands in the link itself, so no server keeps it. One byte for each letter of the two alphabets keeps the code small. Phone, email and note are not in it.
import { CITIES } from './cities.js';

const LAND = [['GB', /^Europe\/(?:London|Belfast|Jersey|Guernsey|Isle_of_Man)$/], ['AU', /^Australia\//], ['CA', /^America\/(?:Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton)$/], ['US', /^America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Boise|Anchorage|Indiana\/.+|Kentucky\/.+)$|^Pacific\/Honolulu$/], ['EU', /^(?:Europe\/(?:Athens|Berlin|Paris|Brussels|Amsterdam|Vienna|Rome|Madrid|Lisbon|Dublin|Luxembourg|Helsinki|Malta)|Asia\/Nicosia)$/]];
/** Where an event is: a city of the site by its id, or any other place by its clock, written as "~Europe/Athens". { id, tz, country, en, el } or null. */
export function spot(id) {
  const c = CITIES.find(x => x.id === id); if (c) return c; if (!/^~[\w+\-/]{3,40}$/.test(id || '')) return null;
  const tz = id.slice(1); try { new Intl.DateTimeFormat('en', { timeZone: tz }); } catch { return null; } return { id, tz, country: LAND.find(l => l[1].test(tz))?.[0] || '', en: '', el: '' };
}

export const LETTERS = { food: 'f', sweets: 's', music: 'm', dancing: 'd', groups: 'g', kids: 'k', market: 'a', tours: 't', raffle: 'r', bar: 'b', all: 'e', parking: 'p', steps: 'w', rain: 'n', cash: 'c' };
const REST = '€£’‘“”–—«»·…éáíóúñüç', US = 31;
const pack1 = s => [...s].flatMap(c => { const n = c.codePointAt(0); if (n < 128) return n === US || n < 32 ? [32] : [n]; if (n >= 0x380 && n <= 0x3ce) return [n - 0x380 + 128]; const k = REST.indexOf(c); return k >= 0 ? [208 + k] : [255, n >> 16, (n >> 8) & 255, n & 255]; });
const pack2 = b => { let s = ''; for (let k = 0; k < b.length; k++) { const n = b[k]; if (n < 128) s += String.fromCharCode(n); else if (n < 207) s += String.fromCharCode(n - 128 + 0x380); else if (n === 255) { const p = (b[k + 1] << 16) | (b[k + 2] << 8) | b[k + 3]; if (!(p <= 0x10ffff)) return null; s += String.fromCodePoint(p); k += 3; } else if (n >= 208 && n < 208 + REST.length) s += REST[n - 208]; else return null; } return s; };
const code = d => (d || '').replace(/[-:]/g, ''), decode = s => (/^\d{8}(?:T\d{4})?$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}${s.length > 8 ? `T${s.slice(9, 11)}:${s.slice(11)}` : ''}` : null);
const real = s => { const d = s && s.slice(0, 10), t = s && s.slice(11); return !!d && !Number.isNaN(Date.parse(d + 'T00:00Z')) && new Date(d + 'T00:00Z').toISOString().slice(0, 10) === d && (!t || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)); };
export function toInvite(e, city) {
  const p = e.price || {}, pay = p.free ? 'free' : p.adult > 0 ? [p.adult, p.child ?? '', p.upTo || ''].join('/') : '', v = ['1', city, e.title, e.titleEl, e.host, e.place, code(e.start), code(e.end), e.url, (e.extras || []).map(x => LETTERS[x] || '').join(''), pay].map(x => String(x || '').trim());
  while (!v.at(-1)) v.pop(); const b = v.flatMap((x, k) => (k ? [US, ...pack1(x)] : pack1(x))); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/** Back from the link: the event with its `city`, or null for anything that does not fit. */
export function readInvite(s) {
  if (typeof s !== 'string' || s.length > 4000 || !/^[\w-]+$/.test(s)) return null; let v; try { v = pack2(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))?.split(String.fromCharCode(US)); } catch { return null; } if (!v || v[0] !== '1' || v.length < 7 || v.length > 11) return null;
  const [, city = '', title = '', titleEl = '', host = '', place = '', a = '', b = '', url = '', x = '', pay = ''] = v, start = decode(a), end = b ? decode(b) : null; if (!spot(city) || !(title.trim() || titleEl.trim()) || !real(start) || (b && (!real(end) || end < start || end.length !== start.length))) return null;
  const [adult, child, upTo] = pay.split('/'), n = q => (q === '' || q === undefined || !Number.isFinite(+q) || +q < 0 || +q > 99999 ? null : +q), price = pay === 'free' ? { free: true } : n(adult) ? { adult: n(adult), child: n(child), upTo: n(upTo) || 0 } : {};
  return { city, title: title.slice(0, 200), titleEl: titleEl.slice(0, 200), host: host.slice(0, 200), place: place.slice(0, 300), start, end, allDay: start.length === 10, url: /^https?:\/\/[^\s]+$/i.test(url) ? url.slice(0, 600) : '', extras: [...new Set([...x].map(c => Object.keys(LETTERS).find(k => LETTERS[k] === c)).filter(Boolean))], price };
}
