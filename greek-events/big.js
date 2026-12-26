// What kind of outing an event is, from its title. Most dates on a parish calendar are for its own members: meetings, rehearsals, bake days. This picks the ones that somebody from another town would come for. No DOM.
import { lastDay } from './mine.js'; import { plain } from './find.js'; import { meters } from '../argus/places/logic.js';
const NOT = /oratorical|bak(e|ing)\b|cook(ing)? (for|day)|workshop|meeting|volunteer|appreciation|committee|prepar|\bprep\b|set[- ]?up|clean[- ]?up|tear[- ]?down|practi[cs]e|rehearsal|fest danc(e|ing)$|planning|registration|deadline|tickets? (on|go)|\bsell(ing)?\b|\bsales?\b|vas+ilop[ie]?t|βασιλόπιτ|visit to|preview|retreat|nursery|kindergarten|cancel|no (greek )?(school|dance|class)|class(es)?\b|lesson|group\b|seminar|conference|camp\b|due\b|debrief|follow[- ]?up|^post\b|πρόβα|ακύρωσ|συνεδρ|συνάντηση/i;
/** Children, pupils and youth groups have dances of their own. */
const YOUNG = /field trip|\bgoya\b|\bhope\b|\bjoy\b|\bh\s?&\s?j\b|\byah\b|\byouth\b|school|elementary|children|\bkids\b|gymnasium|σχολ|παιδ/i;
/** In this order: the first that fits names the event. */
const KINDS = [
  ['march', /\bparade\b|παρέλαση|independence day (celebration|dinner|gala|dance|luncheon)|25η? μαρτίου/i],
  ['cross', /cross dive|div(e|ing) for the cross|(epiphany|theophany) (celebration|div(e|ing)\b)|blessing of (the )?(fleet|waters|spring bayou|[\w ]+ river)|κατάδυση/i],
  ['festival', /\bfest(ival)?\b|\b\w+fest\b|panigh?[iy]ri|πανηγ[υύ]ρι|taste of (greece|the danforth)|φεστιβάλ|greek (food )?fair\b|\bbaza?ar\b/i],
  ['dance', /glend[iy]|γλέντι|apokr[ie]|αποκρι|dinner[- ]?dance|dance (night|social|party)|\bgala\b|\bball\b|χοροεσπερίδα|horoesperida|greek night|taverna|masquerade|carnival|t[sz]iknopempti|τσικνοπέμπτη|new year['’]?s (eve|party)|\bnye\b|new year celebration|koulouma|κούλουμα/i],
  ['music', /concert|συναυλία|(live|greek) music|r[ea]mpetik|r[ea]betik|ρεμπέτικ|bouzouki|μπουζούκι|\bopera\b|recital|symphon|\bcarols?\b|κάλαντα|musical evening|μουσική βραδιά/i],
  ['stage', /theat(re|er)|θέατρ|θεατρικ|παράσταση|\bfilm\b|cinema|κινηματογράφ|screening|προβολή|exhibition|έκθεση|book (launch|presentation)|παρουσίαση βιβλίου|comedy/i],
];
/** Dates for children and families, by the words of the title: the youth groups of the parishes, Sunday school, an egg hunt. */
const KIDS = /\bgoya\b|\bhope\b|\bjoy\b|\byah\b|\byouth\b|\bfamil(?:y|ies)\b|\bchild(?:ren)?\b|\bkids?\b|\btoddlers?\b|\blittle (?:angels|lambs|saints)\b|\bplaygroup\b|\bsunday school\b|\begg (?:hunt|dyeing|decorating)|\bsanta\b|\bgingerbread\b|\bpuppet|\bpizza (?:party|night)\b|\bcamp\b|\bpupils?\b|\bstudents?\b|παιδ|νεολαι|οικογεν|κατηχητικ|μαθητ/;
export const forKids = title => KIDS.test(plain(title));
export const TYPES = KINDS.map(k => k[0]);
/** Whether a title is a date for the members of a parish: a meeting, a rehearsal, a bake day. */
export const forMembers = title => NOT.test(title);
/** 'festival', 'dance', 'music' and so on, or '' for a date that is mostly for the members. */
export function typeOf(e) {
  const t = String(e.title || '').trim(); if (/^festival$/i.test(t) && !(e.end && lastDay(e) > e.start.slice(0, 10))) return ''; // a monthly evening called “Festival” is its committee
  if ((e.kind && e.kind !== 'event') || NOT.test(t)) return ''; for (const [k, re] of KINDS) if (re.test(t)) return YOUNG.test(t) && !/\bparade\b|παρέλαση/i.test(t) ? '' : k; return '';
}
/** Dates of a parish that a guest looks for all the same: the vasilopita of January, and food to eat there or to take home. They are among the events of one city, not among the big ones, and one date can be both. The words are for titles in lower case without accents. */
const TOPICS = {
  pita: /^(?!.*\bbaking\b).*(?:\bv[ao]s+il\w{0,3}pi?t|βασιλοπιτ)/,
  food: /\bbake sales?\b|\bbake\/|\bbaked goods\b|\bfish fry\b|loukoum|λουκουμαδ|\bgyros?\b|\bsouvlaki\b|\bpancakes?\b|\bspaghetti\b|\bpasta (?:night|dinner)|\bcrab feed\b|\bcook.?off\b|\bgreek to go\b|\bpastr(?:y|ies)\b|\b(?:frappe|pizza|soup|diples|baklava|bread|cookies?|koulour\w*|tsourek\w*|spanakopita|tiropita|v[ao]s+il\w{0,3}pi?ta)\b.{0,24}\bsales?\b|^(?!.*(?:garage|rummage|plant)).*\bfood (?:sale|fair)\b/,
};
export const TOPIC = Object.keys(TOPICS);
export const isTopic = (k, e) => (!e.kind || e.kind === 'event') && !!TOPICS[k]?.test(plain(e.title));
export const topics = l => Object.fromEntries(TOPIC.map(k => [k, l.filter(e => isTopic(k, e)).length]));
/** One list for all cities. cities: [{ id, tz, events }]. A parade that several parishes announce is one event with the names of the others, and a festival that a parish wrote twice is one too, with the days of both. */
export function everywhere(cities) {
  const out = [], parade = new Map();
  for (const c of cities) for (const e of c.events) {
    const type = typeOf(e); if (!type) continue; const x = { title: e.title, start: e.start, end: e.end || null, allDay: !!e.allDay, ...(e.noHour ? { noHour: true } : {}), place: e.place || '', url: e.url || '', about: String(e.about || '').slice(0, 160), source: e.source, kind: 'event', type, city: c.id, tz: c.tz };
    if (type === 'march' && /parade|παρέλαση/i.test(e.title)) { const k = c.id + e.start.slice(0, 10), o = parade.get(k); if (o) { const full = z => (z.start.length > 10 ? 2 : 0) + (z.place ? 2 : 0) + z.title.length / 100, best = full(x) > full(o) ? x : { ...o }, also = [...new Set([...(o.also || []), o.source, x.source])].filter(s => s !== best.source); for (const p of Object.keys(o)) delete o[p]; Object.assign(o, best, also.length ? { also } : {}); continue; } parade.set(k, x); }
    if (type === 'festival') { const o = out.find(o => o.type === type && o.source === x.source && o.city === x.city && o.start.slice(0, 10) <= lastDay(x) && lastDay(o) >= x.start.slice(0, 10)); if (o) { const says = z => (z.place ? 2 : 0) + (z.start.length > 10 ? 1 : 0) + z.title.length / 100; const [a, b] = says(x) > says(o) ? [x, o] : [{ ...o }, x]; Object.assign(o, a, a.allDay && b.allDay ? { start: a.start < b.start ? a.start : b.start, end: [a.end, b.end].filter(Boolean).sort().at(-1) || null } : {}); continue; } }
    out.push(x);
  }
  return out.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.city.localeCompare(b.city) || a.title.localeCompare(b.title)));
}
/** The festival's own page, the parish calendar and the community's calendar often name the same days. The calendar of the festival's own site or parish says more, so its entry stays. */
export function withoutTwins(list) {
  const words = t => t.toLowerCase().match(/[\p{L}]{4,}/gu)?.filter(w => !/^(greek|fest|festival|annual|food|saint|church|orthodox|community)$/.test(w)) || [], same = (a, b) => a.source === b.source || words(a.title).some(w => words(b.title).includes(w));
  const cal = list.filter(e => !e.fair && typeOf(e) === 'festival'); return list.filter(e => !e.fair || !cal.some(x => same(e, x) && x.start.slice(0, 10) <= lastDay(e) && lastDay(x) >= e.start.slice(0, 10)));
}
/** How many of each kind, for the buttons. */
export const count = l => Object.fromEntries(TYPES.map(k => [k, l.filter(e => e.type === k).length]));
/** How many dates a city has under each choice of the list: events, big events, services and weekly activities. */
export const tally = l => ({ event: 0, service: 0, regular: 0, ...l.reduce((n, e) => ({ ...n, [e.kind]: (n[e.kind] || 0) + 1 }), {}), big: l.filter(e => (e.fixed ? typeOf(e) || e.type : e.type || typeOf(e))).length });
/** The next big events of a city, soonest first. What the visitor corrected is judged by its new title. Without `today` the list has already let go of what is over, by the clock of each city. */
export const ahead = (list, today = '') => list.map(e => ({ ...e, type: e.fixed ? typeOf(e) || e.type : e.type || typeOf(e) })).filter(e => e.type && lastDay(e) >= today).sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
const NEAR = 450e3, FAR = 750e3;
/** The next big events of the cities around: those within 450 km, or only the nearest one within 750 km when there is none. No more than two from each city, so that one of them doesn't fill the list. On one day the nearest comes first. */
export function around(city, cities, list, today, n = 3) {
  const l = cities.filter(c => c.id !== city.id).map(c => ({ city: c, meters: meters(city, c) })).filter(x => x.meters <= FAR && list.some(e => e.city === x.city.id)).sort((a, b) => a.meters - b.meters), near = l.filter(x => x.meters <= NEAR), used = near.length ? near : l.slice(0, 1), from = new Map(used.map(x => [x.city.id, x])), out = [];
  for (const e of ahead(list.filter(e => from.has(e.city)), today).sort((a, b) => a.start.slice(0, 10).localeCompare(b.start.slice(0, 10)) || from.get(a.city).meters - from.get(b.city).meters)) { const x = from.get(e.city); if (out.filter(o => o.city === x.city).length < 2) out.push({ ...x, event: e }); if (out.length === n) break; } return out;
}
