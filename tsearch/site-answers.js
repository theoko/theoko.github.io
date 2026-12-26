// What the files of /data answer to a question that site.js has read. No DOM and no network.
import { daysIn } from './site.js';
import { churchesBy, churchesIn, feastDays, townOf } from './feast-days.js';
import { CITIES } from '../greek-events/cities.js';
import { sortDays } from '../greek-events/daynames.js';
import { doubts, keyFor } from '../greek-events/doubt.js';
import { isTopic, typeOf } from '../greek-events/big.js'; import { said } from '../greek-events/said.js';
import { opening } from '../greek-events/food.js';
import { finder, plain } from '../greek-events/find.js';
import { SLUGS, support } from '../dev-env-ai/doctor.js';
import { TERMS } from '../stock-trends/curve.js';

const day = d => new Date(d + 'T00:00Z'), iso = d => d.toISOString().slice(0, 10), plus = (d, n) => iso(new Date(day(d).getTime() + n * 864e5));
export const CALLED = { node: 'Node.js', python: 'Python', java: 'Java', go: 'Go', php: 'PHP', ruby: 'Ruby', dotnet: '.NET', postgres: 'PostgreSQL', mysql: 'MySQL', mongodb: 'MongoDB', redis: 'Redis', nginx: 'nginx', kubectl: 'Kubernetes', terraform: 'Terraform', docker: 'Docker', gradle: 'Gradle', maven: 'Maven', composer: 'Composer', kotlin: 'Kotlin', deno: 'Deno', bun: 'Bun', elixir: 'Elixir', perl: 'Perl', tomcat: 'Tomcat' };

/** Whether a title is about the custom of the question. The vasilopita, the cross and the food sales have words of their own in Greek Events, which know the ways in which parishes spell them. */
const CUSTOMS = w => (/^(?:vasil|βασιλ)/.test(w) ? t => isTopic('pita', { title: t }) : /^(?:cross|div|καταδυ)/.test(w) ? t => typeOf({ title: t }) === 'cross' : /^bake/.test(w) ? t => isTopic('food', { title: t }) && /\bbake/i.test(t) : finder(w.trim()));
export const wallIn = (tz, now) => new Date(now).toLocaleString('sv', { timeZone: tz }).replace(' ', 'T').slice(0, 16);
/** A day or a season that Greek Events can read out of a sentence and daysIn does not know: "on Sunday", "January 9", «την Κυριακή», "this summer". A whole month stays as it is. */
function dated(s, found, today, c) {
  if (!found.open && !/^in /.test(found.name)) return found; const l = said(s, { today, us: c.country === 'US' && !/[α-ω]/.test(s) }).days;
  return !l || (/^in [A-Z]/.test(found.name) && Date.parse(l[1]) - Date.parse(l[0]) > 25 * 864e5) ? found : { from: l[0], to: plus(l[1], 1), name: '' };
}
/** The events of a calendar in the days of the question that are not over yet, and how many services and regular items there are beside them. An event without an end counts as over after two hours. */
export function eventsFor(ask, j, now = Date.now()) {
  const c = CITIES.find(x => x.id === ask.city), wall = wallIn(j.tz || c.tz, now), today = wall.slice(0, 10), ago = wallIn(j.tz || c.tz, now - 2 * 36e5), over = e => !e.allDay && e.start.length > 10 && (e.end?.length > 10 ? e.end <= wall : e.start < ago), parade = /^(?:parade|παρελασ)/.test(ask.custom || ''), days = (!parade && feastDays(ask.s, today)) || dated(ask.s, daysIn(ask.s, today, !!ask.only || !!ask.custom), today, c), { from, to } = days, odd = doubts(j.events, c.country);
  const all = sortDays(j.events).filter(e => e.kind !== 'day' && !over(e) && (e.start.slice(0, 10) >= from || (e.end || '').slice(0, 10) > from)).sort((a, b) => a.start.localeCompare(b.start)), l = all.filter(e => e.start.slice(0, 10) < to);
  // The church that the question names comes first, and then what is in the part of the city that it names: at the churches there, or at a place there whoever holds it. Without either, or when they have nothing in these days, it is the whole city.
  const by = ask.near ? churchesBy(ask.near, j.sources) : [], called = churchesIn(ask.s, j.sources, c.en), named = by.length ? called.filter(x => by.includes(x)) : called, twice = new Set(j.sources.map(x => x.name).filter((n, i, l) => l.indexOf(n) !== i)), host = u => String(u || '').replace(/^https?:\/\/(?:www\.)?/, '').split('/')[0];
  const from1 = (e, x) => e.source === x.name && (!twice.has(x.name) || host(e.url) === host(x.web)), held = /liturg|λειτουργ/.test(ask.s), about = parade ? t => /(?<!\b(?:post|pre|after|before)\W)\bparade\b(?!\W+(?:dinner|lunch|brunch|practice|meeting))|παρελασ/.test(plain(t)) : ask.custom && CUSTOMS(ask.custom);
  const kind = x => x.filter(e => (ask.wants === 'service' ? e.kind === 'service' : ask.wants === 'both' ? e.kind !== 'regular' : e.kind !== 'service' && e.kind !== 'regular' && (!ask.only || typeOf(e) === ask.only)) && (!about || about(e.title))), at = (x, l) => x.filter(e => l.some(c => from1(e, c))), town = ask.near ? ` ${plain(ask.near.name)} ` : '', there = x => x.filter(e => by.some(c => from1(e, c)) || ` ${plain(`${e.place || ''} ${e.title}`).replace(/[^\p{L}\p{N}]+/gu, ' ')} `.includes(town));
  const here = named.length && (ask.wants === 'service' || kind(at(all, named)).length) ? at(all, named) : named.length ? all : town && kind(there(l)).length ? there(all) : all, rite = x => { const y = held && ask.wants === 'service' ? x.filter(e => /lit(?:o?u)rg|λειτουργ/i.test(plain(e.title))) : []; return y.length ? y : x; }, main = x => rite(kind(x)), count = k => l.filter(e => e.kind === k).length;
  const local = /[α-ω]/.test(ask.s), other = e => /[α-ω]/i.test(plain(e.title)) !== local, same = (a, b) => a.source === b.source && a.start === b.start && a.kind === 'service' && b.kind === 'service' && a.start.length > 10 && (a.url || '') === (b.url || '');
  // A service that a parish writes in both languages is one line, in the language of the question.
  const once = x => x.filter((e, i) => !x.some((o, k) => k !== i && same(e, o) && other(e) && !other(o)));
  const row = e => ({ day: e.start.slice(0, 10) < from ? from : e.start.slice(0, 10), time: e.allDay || e.start.length < 11 ? '' : e.start.slice(11, 16), title: e.title, place: e.place || '', source: e.source, town: townOf(j.sources.find(x => from1(e, x)) || {}), url: e.url || '', doubt: odd.get(keyFor(e))?.[0] || '' }), rows = once(main(here.filter(e => e.start.slice(0, 10) < to))).map(row), missed = here !== all ? '' : named.length ? (named.length > 1 ? 'at a church of this name' : `at ${named[0].name}`) : ask.near ? `in ${ask.near.name}` : '', sole = here !== all ? named : [];
  return { city: c.en, id: c.id, days, early: !rows.length && from > plus(today, 30), last: plus(to, -1), rows, later: rows.length ? [] : main(here.filter(e => e.start.slice(0, 10) >= to)).slice(0, 3).map(row), services: count('service'), regular: count('regular'), updated: j.updated, sources: j.sources.filter(x => x.events > 0).length, part: here !== all && !named.length ? ask.near.name : '', missed, named: sole.length, churches: (named.length ? named : missed ? by.filter(x => x.kind === 'church') : []).slice(0, 3).map(x => ({ name: x.name, town: townOf(x), web: x.web || '', phone: x.phone || '', read: x.events > 0 })) };
}
const meters = (a, b) => { const k = Math.PI / 180, x = (b.lon - a.lon) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (b.lat - a.lat) * k; return Math.hypot(x, y) * 6371000; };
/** Places to eat of one kind, the nearest first when the question names a part of the city. What the map says about their hours comes with them. */
export function foodFor(ask, j, now = Date.now()) {
  const c = CITIES.find(x => x.id === ask.city), wall = wallIn(c.tz, now), l = j.spots.filter(s => (ask.wants === 'eat' ? s.kind === 'eat' : s.kind === ask.wants)).map(s => ({ ...s, far: ask.near ? meters(ask.near, s) : null, now: s.hours ? opening(s.hours, wall, c.country) : null }));
  return { city: c.en, id: c.id, near: ask.near?.name || '', miles: c.country === 'US' || c.country === 'GB', rows: ask.near ? l.sort((a, b) => a.far - b.far) : l, updated: j.updated };
}

/** Who owns a company, from two kinds of reports: the holders of over 5% who filed in the last weeks, and the managers who report what they hold at the end of a quarter. */
export function ownersFor(firm, holders, funds) {
  const [ticker, cik] = firm, seen = new Set(), big = holders.filter(x => x.cik === cik).sort((a, b) => (a.f < b.f ? 1 : -1)).filter(x => !seen.has(x.holder) && seen.add(x.holder)).map(x => ({ holder: x.holder, pct: x.pct, form: x.form, day: x.f, u: x.u })).sort((a, b) => b.pct - a.pct);
  const row = funds?.shares.find(x => x[0] === ticker) || null, known = (funds?.known || []).flatMap(k => { const at = k[8].find(x => x[0] === ticker); return at ? [{ name: k[0], part: at[1], fresh: at[2] === 'new', worth: k[3] * at[1] * 1e6 }] : []; }).sort((a, b) => b.worth - a.worth);
  return { big, known, quarter: funds?.quarters.at(-1) || '', now: row && { own: row[3][0], opened: row[3][2], closed: row[3][3], managers: funds.managers } };
}

/** The yields of the last trading day beside those of a year ago, and whether ten years pay less than three months. */
export function ratesFor(ask, j) {
  const [to, now] = j.now, [was, ago] = j.ago, at = t => TERMS.indexOf(t), row = i => ({ term: TERMS[i].replace(' Mo', '-month').replace(' Yr', '-year'), now: now[i], ago: ago[i] }), gap = now[at('10 Yr')] - now[at('3 Mo')];
  return { day: to, was, one: ask.term >= 0 && now[ask.term] != null ? row(ask.term) : null, rows: ['3 Mo', '2 Yr', '5 Yr', '10 Yr', '30 Yr'].map(at).map(row), gap: Math.round(gap * 100) / 100 };
}

/** The newest version of a tool, the lines that still get fixes, and what is known about the line that the question names. */
export function versionFor(ask, j, today) {
  const l = j.tools[ask.tool]; if (!l?.length) return null; const live = l.filter(([, end]) => end === null || (typeof end === 'string' && end > today)).map(([line, ends, latest]) => ({ line, ends, latest }));
  return { name: CALLED[ask.tool], slug: SLUGS[ask.tool], latest: l[0][2] || l[0][0], line: l[0][0], live, asked: ask.version ? support(ask.version, l, today) || { unknown: true } : null, version: ask.version, updated: j.updated };
}
