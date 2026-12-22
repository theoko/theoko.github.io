// Cities with a daily calendar. Any other place still gets a live directory of sources from OpenStreetMap.
export const CITIES = [
  ['new-york', 'New York', 'Νέα Υόρκη', 40.758, -73.88, 40, 'America/New_York', 'US'],
  ['boston', 'Boston', 'Βοστώνη', 42.36, -71.1, 45, 'America/New_York', 'US'],
  ['worcester', 'Worcester', 'Γούστερ', 42.262, -71.8, 30, 'America/New_York', 'US'],
  ['chicago', 'Chicago', 'Σικάγο', 41.878, -87.72, 50, 'America/Chicago', 'US'],
  ['philadelphia', 'Philadelphia', 'Φιλαδέλφεια', 39.96, -75.2, 45, 'America/New_York', 'US'],
  ['baltimore-washington', 'Baltimore and Washington', 'Βαλτιμόρη και Ουάσιγκτον', 39.1, -76.85, 55, 'America/New_York', 'US'],
  ['tampa-tarpon-springs', 'Tampa and Tarpon Springs', 'Τάμπα και Τάρπον Σπρινγκς', 28.03, -82.65, 50, 'America/New_York', 'US'],
  ['atlanta', 'Atlanta', 'Ατλάντα', 33.79, -84.36, 50, 'America/New_York', 'US'],
  ['detroit', 'Detroit', 'Ντιτρόιτ', 42.45, -83.2, 50, 'America/Detroit', 'US'],
  ['houston', 'Houston', 'Χιούστον', 29.76, -95.4, 50, 'America/Chicago', 'US'],
  ['los-angeles', 'Los Angeles', 'Λος Άντζελες', 34.03, -118.25, 60, 'America/Los_Angeles', 'US'],
  ['san-francisco', 'San Francisco Bay Area', 'Σαν Φρανσίσκο', 37.7, -122.25, 60, 'America/Los_Angeles', 'US'],
  ['toronto', 'Toronto', 'Τορόντο', 43.7, -79.38, 40, 'America/Toronto', 'CA'],
  ['montreal', 'Montreal', 'Μόντρεαλ', 45.52, -73.65, 35, 'America/Toronto', 'CA'],
  ['london', 'London', 'Λονδίνο', 51.51, -0.12, 35, 'Europe/London', 'GB'],
  ['melbourne', 'Melbourne', 'Μελβούρνη', -37.82, 145.0, 45, 'Australia/Melbourne', 'AU'],
  ['sydney', 'Sydney', 'Σίδνεϊ', -33.88, 151.1, 45, 'Australia/Sydney', 'AU'],
].map(([id, en, el, lat, lon, km, tz, country]) => ({ id, en, el, lat, lon, km, tz, country }));

const NAME = 'Greek|Hellenic|Hellenism|Ελλην|Έλλην|Cypriot|Cyprus Community|AHEPA|Pontian|Cretan';
export const MIRRORS = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter'];
export function overpassQuery({ lat, lon, km }) {
  const at = `(around:${Math.round(km * 1000)},${lat},${lon})`;
  return `[out:json][timeout:90];(nwr["amenity"="place_of_worship"]["denomination"~"greek_orthodox|greek orthodox",i]${at};nwr["amenity"="place_of_worship"]["name"~"Greek Orthodox|Hellenic Orthodox|Ελλην|Ιερός Ναός",i]${at};nwr["amenity"~"^(community_centre|social_centre|theatre|arts_centre|language_school|events_venue|social_facility)$"]["name"~"${NAME}",i]${at};nwr["office"~"^(association|ngo|foundation|diplomatic)$"]["name"~"${NAME}",i]${at};nwr["club"]["name"~"${NAME}",i]${at};nwr["tourism"="museum"]["name"~"${NAME}",i]${at};nwr["leisure"="social_club"]["name"~"${NAME}",i]${at};);out center tags;`;
}
const KIND = t => (t.amenity === 'place_of_worship' ? 'church' : t.tourism === 'museum' ? 'museum' : t.amenity === 'theatre' || t.amenity === 'arts_centre' || t.amenity === 'events_venue' ? 'venue' : t.amenity === 'language_school' ? 'school' : 'association');
/** Overpass answer -> tidy list of places, one per name and spot. */
export function places(json) {
  const m = new Map(), web = t => { const w = (t.website || t['contact:website'] || t.url || '').split(';')[0].trim(); if (!w) return ''; const u = /^https?:\/\//i.test(w) ? w : 'https://' + w; try { return new URL(u).href; } catch { return ''; } };
  for (const e of json.elements || []) {
    const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon, name = t.name || t['name:en']; if (!name || lat == null || t.disused || t['disused:amenity']) continue;
    if (/school of|university|fraternity|sorority|restaurant/i.test(name)) continue;
    const p = { id: `${e.type}/${e.id}`, name, el: t['name:el'] || '', kind: KIND(t), lat: +lat.toFixed(5), lon: +lon.toFixed(5), web: web(t), phone: t.phone || t['contact:phone'] || '', address: [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', '), social: ['facebook', 'instagram', 'youtube'].map(k => t['contact:' + k] || t[k]).filter(v => /^https?:/.test(v || '')) };
    const key = p.web ? p.web.replace(/^https?:\/\/(www\.)?|\/$/g, '') : name.toLowerCase() + Math.round(lat * 200) + Math.round(lon * 200), o = m.get(key); if (!o || (!o.address && p.address)) m.set(key, p);
  }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
