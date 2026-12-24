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
  ['cleveland', 'Cleveland', 'Κλίβελαντ', 41.45, -81.7, 50, 'America/New_York', 'US'],
  ['pittsburgh', 'Pittsburgh', 'Πίτσμπουργκ', 40.44, -80.0, 50, 'America/New_York', 'US'],
  ['hartford-new-haven', 'Hartford and New Haven', 'Χάρτφορντ και Νιου Χέιβεν', 41.55, -72.8, 45, 'America/New_York', 'US'],
  ['charlotte', 'Charlotte', 'Σάρλοτ', 35.22, -80.84, 50, 'America/New_York', 'US'],
  ['miami', 'Miami and Fort Lauderdale', 'Μαϊάμι και Φορτ Λόντερντεϊλ', 26.05, -80.22, 55, 'America/New_York', 'US'],
  ['st-louis', 'St. Louis', 'Σεντ Λούις', 38.64, -90.35, 50, 'America/Chicago', 'US'],
  ['dallas', 'Dallas and Fort Worth', 'Ντάλας και Φορτ Γουόρθ', 32.88, -96.95, 60, 'America/Chicago', 'US'],
  ['denver', 'Denver', 'Ντένβερ', 39.7, -104.95, 55, 'America/Denver', 'US'],
  ['salt-lake-city', 'Salt Lake City', 'Σολτ Λέικ Σίτι', 40.7, -111.9, 60, 'America/Denver', 'US'],
  ['phoenix', 'Phoenix', 'Φοίνιξ', 33.5, -112.0, 55, 'America/Phoenix', 'US'],
  ['san-diego', 'San Diego', 'Σαν Ντιέγκο', 32.9, -117.12, 45, 'America/Los_Angeles', 'US'],
  ['seattle', 'Seattle', 'Σιάτλ', 47.62, -122.3, 55, 'America/Los_Angeles', 'US'],
  ['toronto', 'Toronto', 'Τορόντο', 43.7, -79.38, 40, 'America/Toronto', 'CA'],
  ['montreal', 'Montreal', 'Μόντρεαλ', 45.52, -73.65, 35, 'America/Toronto', 'CA'],
  ['london', 'London', 'Λονδίνο', 51.51, -0.12, 35, 'Europe/London', 'GB'],
  ['melbourne', 'Melbourne', 'Μελβούρνη', -37.82, 145.0, 45, 'Australia/Melbourne', 'AU'],
  ['sydney', 'Sydney', 'Σίδνεϊ', -33.88, 151.1, 45, 'Australia/Sydney', 'AU'],
].map(([id, en, el, lat, lon, km, tz, country]) => ({ id, en, el, lat, lon, km, tz, country }));

const NAME = 'Greek|Hellenic|Hellenism|Ελλην|Έλλην|Cypriot|Cyprus Community|AHEPA|Pontian|Cretan';
export const MIRRORS = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass-api.de/api/interpreter'];
export const box = ({ lat, lon, km }) => { const a = km / 111.2, o = a / Math.cos(lat * Math.PI / 180); return { s: (lat - a).toFixed(4), w: (lon - o).toFixed(4), n: (lat + a).toFixed(4), e: (lon + o).toFixed(4) }; };
/** Overpass finds every tagged place, also churches without "Greek" in the name, but its servers are often busy. */
export function overpassQuery(c) {
  const b = box(c);
  return `[out:json][timeout:60][bbox:${b.s},${b.w},${b.n},${b.e}];(nwr["denomination"~"^greek.orthodox$",i];nwr["amenity"="place_of_worship"]["name"~"Greek Orthodox|Hellenic Orthodox|Ελλην|Ιερός Ναός",i];nwr["amenity"~"^(community_centre|social_centre|theatre|arts_centre|language_school|events_venue|social_facility)$"]["name"~"${NAME}",i];nwr["office"~"^(association|ngo|foundation|diplomatic)$"]["name"~"${NAME}",i];nwr["club"]["name"~"${NAME}",i];nwr["tourism"="museum"]["name"~"${NAME}",i];nwr["leisure"="social_club"]["name"~"${NAME}",i];);out center tags;`;
}
/** Nominatim searches the same map by name and answers quickly. Ask one address at a time, at most one a second. */
export const nominatimUrls = c => { const b = box(c); return ['greek orthodox', 'hellenic', 'greek'].map(q => 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, viewbox: `${b.w},${b.n},${b.e},${b.s}`, bounded: 1, limit: 40, extratags: 1, namedetails: 1, addressdetails: 1, format: 'jsonv2' })); };
const USE = { amenity: /^(place_of_worship|community_centre|social_centre|theatre|arts_centre|language_school|events_venue|social_facility|school|college|library)$/, office: /^(association|ngo|foundation|diplomatic|religion|company|yes)$/, club: /./, tourism: /^(museum|gallery)$/, leisure: /^social_club$/, building: /./ };
/** Nominatim rows in the shape Overpass uses, without the restaurants, streets and shops its search also returns. */
export const fromNominatim = rows => ({ elements: (Array.isArray(rows) ? rows : []).filter(r => r.name && USE[r.category]?.test(r.type) && new RegExp(NAME, 'i').test(r.name) && (!/building|office/.test(r.category) || /cent(er|re)|community|church|associat|society|club|league|federation|foundation|consulate/i.test(r.name))).map(r => ({ type: r.osm_type, id: r.osm_id, lat: +r.lat, lon: +r.lon, tags: { ...r.extratags, name: r.name, 'name:el': r.namedetails?.['name:el'], [r.category]: r.type, 'addr:housenumber': r.address?.house_number, 'addr:street': r.address?.road, 'addr:city': r.address?.city || r.address?.town || r.address?.village || r.address?.suburb } })) });
const KIND = t => (t.amenity === 'place_of_worship' ? 'church' : t.tourism ? 'museum' : t.amenity === 'theatre' || t.amenity === 'arts_centre' || t.amenity === 'events_venue' ? 'venue' : /school|college/.test(t.amenity || '') ? 'school' : 'association');
/** Open-air theaters built in the Greek manner, such as those of Los Angeles and Berkeley, are Greek by name only, and so are the churches of other peoples that follow the Greek rite. */
export const byNameOnly = name => /\bcarpatho|\b(?:ruthenian|melkite|ukrainian|romanian|russian|antiochian|serbian|bulgarian)\b|\bgreek[- ]catholic\b|\bbyzantine catholic\b/i.test(name || '') || /^(?:the |hearst )?greek (?:theat(?:re|er)|amph?i ?theat(?:re|er))\W*(?:$|\(|at\b|los angeles|berkeley)/i.test(name || '');
/** Overpass answer -> tidy list of places, one per name and spot. */
export function places(json) {
  const m = new Map(), web = t => { const w = (t.website || t['contact:website'] || t.url || '').split(';')[0].trim(); if (!w) return ''; const u = /^https?:\/\//i.test(w) ? w : 'https://' + w; try { return new URL(u).href; } catch { return ''; } };
  for (const e of json.elements || []) {
    const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon, name = t.name || t['name:en']; if (!name || lat == null || t.disused || t['disused:amenity']) continue;
    if (/school of|university|fraternity|sorority|restaurant|cemetery/i.test(name) || byNameOnly(name)) continue;
    const p = { id: `${e.type}/${e.id}`, name, el: t['name:el'] || '', kind: KIND(t), lat: +lat.toFixed(5), lon: +lon.toFixed(5), web: web(t), phone: t.phone || t['contact:phone'] || '', address: [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', '), social: ['facebook', 'instagram', 'youtube'].map(k => t['contact:' + k] || t[k]).filter(v => /^https?:/.test(v || '')) };
    const key = p.web ? p.web.replace(/^https?:\/\/(www\.)?|\/$/g, '') : name.toLowerCase() + Math.round(lat * 200) + Math.round(lon * 200), o = m.get(key); if (!o || (!o.address && p.address)) m.set(key, p);
  }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
