// "Photos from Naxos", "φωτογραφίες από την Ιταλία": which place a name means, and which place a point on the map lies in. The list is data/places/index.json, from Wikidata, so nobody is asked and no point leaves this computer. No network and no DOM.
import { plain } from './engine.js';
import { sound } from './topic.js';

const RAD = Math.PI / 180, flat = s => plain(String(s)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`.]/g, '').replace(/[-–/,]+/g, ' ').replace(/\s+/g, ' ').trim(), greek = s => /[α-ω]/.test(s);
/** Kilometres between two points that are not far from each other. */
export const km = (a, b, c, d) => Math.hypot((a - c) * 111.2, ((((b - d) % 360) + 540) % 360 - 180) * 111.32 * Math.cos((a + c) / 2 * RAD));
/** How far a town reaches from its middle: 5 km for a thousand people, 10 for a hundred thousand, 35 at most. */
const reach = people => Math.min(35, 4 + 0.02 * Math.sqrt(people || 0));
/** Islands that are much longer than they are wide: a line along them, as latitude and longitude, and the kilometres to both sides of it. The others are circles as large as their area. */
const LONG = { Crete: [[35.45, 23.6, 35.35, 24.4, 35.25, 25.1, 35.1, 25.8, 35.15, 26.25], 33], Evia: [[38.95, 23.15, 38.6, 23.65, 38.5, 23.75, 38.55, 24.05, 38.35, 24.1, 38.0, 24.5], 14], Rhodes: [[36.4, 28.15, 35.95, 27.78], 17], Corfu: [[39.76, 19.75, 39.74, 19.85, 39.58, 19.85, 39.38, 20.1], 11], Ithaca: [[38.46, 20.65, 38.36, 20.72], 4.5], Alonnisos: [[39.14, 23.86, 39.28, 23.96], 5], Salamis: [[37.93, 23.47], 7], Lesvos: [[39.27, 25.95, 39.3, 26.2, 39.05, 26.45], 15], Karpathos: [[35.75, 27.17, 35.43, 27.15], 8], Kos: [[36.86, 27.25, 36.7, 26.98], 7], Chios: [[38.55, 26.0, 38.22, 26.02], 14], Samos: [[37.75, 26.65, 37.73, 27.0], 10], Andros: [[37.95, 24.75, 37.73, 24.93], 8], Amorgos: [[36.92, 25.98, 36.8, 25.78], 5], Kefalonia: [[38.4, 20.55, 38.12, 20.65], 15], Ikaria: [[37.63, 26.3, 37.55, 26.02], 6], Thasos: [[40.69, 24.7], 16], Zakynthos: [[37.87, 20.68, 37.72, 20.9], 11], Lemnos: [[39.9, 25.1, 39.9, 25.35], 13], Lefkada: [[38.72, 20.65], 18], Paros: [[37.08, 25.22], 11.5], Naxos: [[37.18, 25.53, 36.98, 25.46], 11.5], Santorini: [[36.4, 25.43], 9] };
/** Parts of Greece and a few islands elsewhere, as islands or as a box: south, west, north, east. [names, islands or box, country] */
const PARTS = [
  [['Cyclades', 'Κυκλάδες'], 'Amorgos Anafi Andros Antiparos Delos Donoussa Folegandros Ios Irakleia Kea Kimolos Kythnos Milos Mykonos Naxos Paros Santorini Schoinoussa Serifos Sifnos Sikinos Syros Therasia Tinos Keros Rineia Despotiko'.split(' ')],
  [['Dodecanese', 'Δωδεκάνησα', 'Δωδεκάνησος'], 'Rhodes Kos Karpathos Kalymnos Leros Patmos Symi Tilos Nisyros Kasos Halki Lipsi Astypalaia Kastellorizo Agathonisi Arkoi Pserimos Telendos Gyali Farmakonisi Alimia'.split(' ')],
  [['Ionian Islands', 'Ιόνια νησιά', 'Επτάνησα', 'Ιόνια'], 'Corfu Paxos Antipaxos Lefkada Ithaca Kefalonia Zakynthos Kythira Meganisi Kalamos Kastos Othonoi Ereikoussa Mathraki'.split(' ')],
  [['Sporades', 'Σποράδες'], 'Skiathos Skopelos Alonnisos Skyros Peristera'.split(' ')],
  [['Peloponnese', 'Πελοπόννησος', 'Peloponnesus', 'Μοριάς'], [36.38, 21.1, 38.34, 23.2]], [['Halkidiki', 'Χαλκιδική', 'Chalkidiki'], [39.9, 23.0, 40.62, 24.45]], [['Attica', 'Αττική'], [37.64, 23.15, 38.34, 24.1]], [['Pelion', 'Πήλιο'], [39.05, 22.97, 39.62, 23.36]], [['Mani', 'Μάνη'], [36.38, 22.2, 36.92, 22.6]],
  [['Sicily', 'Σικελία'], [36.6, 12.3, 38.35, 15.6], 'IT'], [['Sardinia', 'Σαρδηνία'], [38.8, 8.1, 41.35, 9.9], 'IT'], [['Capri', 'Κάπρι'], [40.53, 14.18, 40.57, 14.28], 'IT'], [['Corsica', 'Κορσική'], [41.3, 8.5, 43.05, 9.6], 'FR'], [['Mallorca', 'Μαγιόρκα', 'Majorca'], [39.2, 2.3, 40, 3.5], 'ES'], [['Ibiza', 'Ίμπιζα'], [38.8, 1.15, 39.15, 1.65], 'ES'], [['Canary Islands', 'Κανάρια νησιά', 'Canaries'], [27.5, -18.3, 29.5, -13.3], 'ES'], [['Tenerife', 'Τενερίφη'], [27.98, -16.95, 28.6, -16.1], 'ES'], [['Bali', 'Μπαλί'], [-8.9, 114.4, -8.05, 115.75], 'ID'], [['Hawaii', 'Χαβάη'], [18.8, -160.4, 22.3, -154.7], 'US'],
  [['Epirus', 'Ήπειρος'], [38.9, 19.98, 40.35, 21.25]], [['Thrace', 'Θράκη'], [40.72, 24.65, 41.75, 26.63]], [['Thessaly', 'Θεσσαλία'], [38.95, 21.3, 40.1, 23.36]], [['Zagori', 'Ζαγόρι', 'Ζαγοροχώρια'], [39.72, 20.6, 40.05, 21.05]],
];
/** Other names of islands and countries that people type. */
const ALSO = { Santorini: ['thira', 'θηρα'], Zakynthos: ['zante'], Skyros: ['scyros'], Ikaria: ['icaria'], Hydra: ['idra', 'ydra'], Lipsi: ['leipsoi'], Evia: ['euboea', 'evvoia'], Kefalonia: ['cephalonia', 'kefallonia', 'κεφαλλονια', 'κεφαλληνια'], Corfu: ['kerkyra'], Lesvos: ['lesbos', 'mytilene', 'mytilini', 'μυτιληνη'], Lemnos: ['limnos'], Samothrace: ['samothraki'], Kastellorizo: ['kastelorizo', 'castellorizo', 'μεγιστη'], Salamis: ['salamina'], Crete: ['kriti'], Rhodes: ['rodos'], Lefkada: ['lefkas'], Kythira: ['kithira', 'cythera', 'τσιριγο'], Paxos: ['paxi', 'παξοι'], Agistri: ['angistri'], Koufonisia: ['koufonisi', 'κουφονησι'], Fournoi: ['fourni'], Marrakech: ['marrakesh'], Kea: ['tzia', 'τζια'], Ioannina: ['yannena', 'giannena', 'jannina', 'γιαννενα', 'γιαννινα'], Thessaloniki: ['saloniki', 'salonica', 'σαλονικη'], 'New York City': ['nyc', 'ny'], 'Los Angeles': ['la'], Istanbul: ['πολη', 'ισταμπουλ'] };
/** What the list calls by an older name or by a spelling that few use. */
const NOW = { Chalcis: ['Chalkida', 'Χαλκίδα'], 'Ýdra': ['Hydra', 'Ύδρα'], Scyros: ['Skyros', 'Σκύρος'], Icaria: ['Ikaria', 'Ικαρία'], Leipsoi: ['Lipsi', 'Λειψοί'], Lesbos: ['Lesvos', 'Λέσβος'], Cephalonia: ['Kefalonia', 'Κεφαλονιά'], Euboea: ['Evia', 'Εύβοια'], 'monastic community of Mount Athos': ['Mount Athos', 'Άγιο Όρος'] };
/** Islands that the list leaves out because they are a group there: names, middle, area. */
const MORE = [['Koufonisia', 'Κουφονήσια', 36.935, 25.605, 10], ['Fournoi', 'Φούρνοι', 37.585, 26.49, 31]];
const LANDS = { US: ['usa', 'america', 'united states of america', 'the states', 'αμερικη', 'ηπα'], GB: ['uk', 'england', 'britain', 'great britain', 'αγγλια', 'βρετανια', 'μεγαλη βρετανια'], NL: ['holland', 'ολλανδια'], CZ: ['czech republic', 'τσεχια'], AE: ['emirates', 'uae', 'εμιρατα'], TR: ['turkey', 'τουρκια'], KR: ['south korea', 'korea', 'νοτια κορεα', 'κορεα'], MK: ['north macedonia'] };
/** What the ending of a Greek name turns into in the other cases: Νάξος, Νάξο, Νάξου and Χανιά, Χανίων, but not Μάνος for Μάνη. */
const CASES = [['ουσ', 'ουντασ'], ['οσ', 'ο', 'ον', 'ου'], ['ασ', 'α', 'αν', 'ωσ'], ['ησ', 'η', 'ην'], ['εσ', 'ων'], ['ωσ', 'ω'], ['οι', 'ων', 'ουσ'], ['α', 'ασ', 'αν', 'ων', 'οσ'], ['η', 'ησ', 'ην', 'εωσ'], ['ο', 'ου'], ['ι', 'ιου']];
const inCase = (w, name) => { if (w === name) return true; const c = CASES.find(x => name.endsWith(x[0]) && name.length > x[0].length); if (!c) return false; const root = name.slice(0, -c[0].length); return w.startsWith(root) && c.includes(w.slice(root.length)); };
/** Whether some words are a Greek name, in any case. */
const same = (words, name) => { const l = flat(name).split(' '); return l.length === words.length && l.every((n, i) => inCase(words[i], n)); };

/** Greek names without what tells them from another of that name: «Οία Θήρας», «Αράχωβα Βοιωτίας». */
const short = (en, el) => (el.split(' ').length === 2 && !/[ ,]/.test(en) && /(?:ου|ων|ης|ας)$/.test(el) ? el.split(' ')[0] : el), named = (en, el) => NOW[en] || [en, short(en, el || en)];
/** The list, ready for questions: { towns, islands, sites, near }. Places without people, most of them ancient, count only where no living town is around them. */
export function places(data) {
  const all = data.towns.map(([name, gr, cc, lat, lon, people]) => { const [en, el] = named(name, gr); return { en, el, cc, lat, lon, people, reach: reach(people), isle: null }; }), grid = new Map(), cell = (a, b) => `${Math.floor(a)} ${Math.floor(((b + 540) % 360) - 180)}`;
  const add = t => { const k = cell(t.lat, t.lon); (grid.get(k) || grid.set(k, []).get(k)).push(t); }, near = (lat, lon, deg) => { const l = [], a = Math.min(8, Math.ceil(deg / Math.max(0.15, Math.cos(lat * RAD)))); for (let i = -Math.ceil(deg); i <= Math.ceil(deg); i++) for (let j = -a; j <= a; j++) l.push(...(grid.get(cell(lat + i, lon + j)) || [])); return l; };
  const living = all.filter(t => t.people); living.forEach(add); const old = all.filter(t => !t.people && !near(t.lat, t.lon, 0.5).some(x => off(x, t.lat, t.lon) <= 1)); old.forEach(add); const towns = [...living, ...old], sites = all.filter(t => !t.people);
  const islands = [...MORE, ...data.islands].map(([name, gr, lat, lon, area]) => { const [en, el] = named(name, gr), [line, side] = LONG[en] || [[lat, lon], 1.25 * Math.sqrt(area / Math.PI) + 1]; return { en, el, cc: 'GR', lat, lon, line, reach: side, area }; });
  for (const t of towns) if (t.cc === 'GR') t.isle = isleOf(islands, t.lat, t.lon);
  return { towns, islands, sites, near };
}
/** How many times its own reach a point is away from a place. Up to 1 it lies in it. */
function off(p, lat, lon) {
  if (!p.line || p.line.length === 2) { const [a, b] = p.line || [p.lat, p.lon]; return km(lat, lon, a, b) / p.reach; } const cos = Math.cos(lat * RAD); let best = Infinity;
  for (let i = 0; i + 3 < p.line.length; i += 2) { const [a, b, c, d] = p.line.slice(i, i + 4), x = (d - b) * cos, y = c - a, t = Math.max(0, Math.min(1, ((lon - b) * cos * x + (lat - a) * y) / (x * x + y * y || 1))); best = Math.min(best, km(lat, lon, a + t * y, b + t * (d - b))); } return best / p.reach;
}
function isleOf(islands, lat, lon) { let r = null, least = 1.05; for (const i of islands) if (Math.abs(i.lat - lat) < 1.6 && Math.abs(i.lon - lon) < 2) { const o = off(i, lat, lon); if (o < least) [r, least] = [i, o]; } return r; }
const kept = new WeakMap();
/** What a point lies in: { town, island, cc, far }. far: kilometres to the town, when the point is not in it. cc is empty where a Greek island is closer than the nearest town of another country. Null in the middle of a sea. */
export function whereIs(list, lat, lon) {
  const had = kept.get(list) || kept.set(list, new Map()).get(list), id = `${lat.toFixed(3)} ${lon.toFixed(3)}`; if (had.has(id)) return had.get(id);
  const island = isleOf(list.islands, lat, lon), far = t => km(lat, lon, t.lat, t.lon), pick = (l, by) => l.reduce((a, t) => { const v = by(t); return v < a[1] ? [t, v] : a; }, [null, Infinity]); let r = null;
  if (island) { const [town, v] = pick(list.near(lat, lon, 1).filter(t => t.isle === island), t => far(t) / t.reach); r = { town, island, cc: 'GR', far: v > 1 && town ? Math.round(far(town)) : 0 }; } else {
    const l = list.near(lat, lon, 0.5), land = l.filter(t => !t.isle), [town, v] = pick(land, t => far(t) / t.reach), [isle, d] = pick(l.filter(t => t.isle), far);
    if (town && v <= 1) r = { town, island: null, cc: town.cc, far: 0 }; else if (isle && d <= 25 && !land.some(t => far(t) <= d)) r = { town: isle, island: null, cc: land.length && land.every(t => t.cc === 'GR') ? 'GR' : '', far: Math.round(d) }; else if (town && far(town) <= 60) r = { town, island: null, cc: town.cc, far: Math.round(far(town)) };
    else { const next = list.near(lat, lon, 4).map(t => [t, far(t)]).filter(x => x[1] < 400).sort((a, b) => a[1] - b[1]).slice(0, 3); if (next.length === 3 && next.every(x => x[0].cc && x[0].cc === next[0][0].cc && !x[0].isle)) r = { town: null, island: null, cc: next[0][0].cc, far: 0 }; }
  } had.set(id, r); return r;
}
const names = new Map(), land = (cc, el) => { const k = el ? 'el' : 'en'; if (!names.has(k)) names.set(k, new Intl.DisplayNames([k], { type: 'region' })); try { return names.get(k).of(cc) || cc; } catch { return cc; } };
/** "Naousa, Paros", "Lyon, France", "near Delphi, Greece". */
export function called(w, el) { if (!w) return ''; const n = p => (el ? p.el : p.en), town = w.town && !(w.island && n(w.town) === n(w.island)) && (w.far ? `${el ? 'κοντά: ' : 'near '}${n(w.town)}` : n(w.town)), wide = w.island ? n(w.island) : w.cc && land(w.cc, el); return [town, wide].filter((x, i, l) => x && l.indexOf(x) === i).join(', '); }
/** What to put photos together under: the island, or else the town, with the country beside it. */
export const spot = (w, el) => { if (!w) return ''; const p = w.island || w.town, c = w.cc && land(w.cc, el); return [...new Set([p && (el ? p.el : p.en), c])].filter(Boolean).join(', '); };

/** The place that some words name: { said, el, within(lat, lon) }, or null. An island goes before a town of that name, and a country before both. */
export function placeOf(list, words) {
  const q = flat(words.join(' ')).replace(/^(?:the|island(?: of)?|νησι) /, '').replace(/ (?:island|νησι)$/, ''); if (q.length < 2) return null; const said = q.split(' '), gr = greek(q), heard = !gr && q.length > 3 ? sound(q.replace(/ /g, '')) : '';
  const is = (...l) => l.some(x => x && (gr ? greek(flat(x)) && same(said, x) : flat(x) === q)), like = el => heard && greek(flat(el)) && sound(flat(el).replace(/ /g, '')) === heard, at = f => (lat, lon) => { const w = whereIs(list, lat, lon); return Boolean(w && f(w, lat, lon)); };
  if (/^(?:abroad|overseas|εξωτερικο)$/.test(q)) return { said: 'abroad', el: 'εξωτερικό', abroad: true, within: null };
  for (const cc of new Set(list.towns.map(t => t.cc))) if (cc && is(land(cc, false), land(cc, true), ...(LANDS[cc] || []))) return { said: land(cc, false), el: land(cc, true), within: at(w => w.cc === cc) };
  for (const [l, what, cc = 'GR'] of PARTS) if (is(...l) || l.some(like)) { const box = typeof what[0] === 'number' && what; return { said: l[0], el: l[1], within: at((w, lat, lon) => (box ? !w.island && w.cc === cc && lat >= box[0] && lon >= box[1] && lat <= box[2] && lon <= box[3] : what.includes(w.island?.en))) }; }
  const i = list.islands.find(x => is(x.en, x.el, ...(ALSO[x.en] || []))) || list.islands.find(x => x.area >= 9 && like(x.el)); if (i) return { said: i.en, el: i.el, within: (lat, lon) => off(i, lat, lon) <= 1.05 && whereIs(list, lat, lon)?.island === i };
  let l = list.towns.filter(t => is(t.en, t.el, t.en.replace(/ City$|, .*$/, ''), ...(ALSO[t.en] || []))); if (!l.length) l = list.towns.filter(t => t.cc === 'GR' && like(t.el));
  if (!l.length) { const s = list.sites.find(t => is(t.en, t.el)); return s ? { said: s.en, el: s.el, within: (lat, lon) => km(s.lat, s.lon, lat, lon) <= 2.5 } : null; }
  return { said: l[0].en, el: l[0].el, within: (lat, lon) => l.some(t => { const w = off(t, lat, lon) <= 1 && whereIs(list, lat, lon)?.town; return Boolean(w && (w === t || w.people < t.people)); }) };
}
