// The clock of a place far away: its time zone, asked from Open-Meteo by its coordinates, once for a place.
import { getJson } from './dom.js';

const kept = new Map();
/** Whether the browser knows a time zone by this name. */
export const isZone = z => { if (typeof z !== 'string' || !z) return false; try { new Intl.DateTimeFormat('en', { timeZone: z }); return true; } catch { return false; } };
/** The time zone at some coordinates, such as "Europe/Berlin", or '' when nobody answers. The coordinates are sent with one decimal, about eleven kilometres, which is enough for a city. */
export function zoneAt(lat, lon, get = getJson) {
  if (!Number.isFinite(+lat) || !Number.isFinite(+lon)) return Promise.resolve(''); const at = new URLSearchParams({ latitude: (+lat).toFixed(1), longitude: (+lon).toFixed(1), current: 'is_day', timezone: 'auto' }).toString();
  if (!kept.has(at)) kept.set(at, get('https://api.open-meteo.com/v1/forecast?' + at, { timeout: 10000 }).then(r => (isZone(r?.timezone) ? r.timezone : '')).catch(() => { kept.delete(at); return ''; })); return kept.get(at);
}
