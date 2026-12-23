// Sites that publish neither schema.org data nor a calendar feed still mark their dates up in a few common ways. These readers turn that markup into events. No DOM.
import { clean, isFamily, isSpecial, kindOf, toLocal } from './extract.js';
const DAY = 864e5, pad = n => String(n).padStart(2, '0'), next = d => new Date(Date.parse(d + 'T00:00Z') + DAY).toISOString().slice(0, 10);
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i')) || []).slice(1).find(x => x != null) || '';
const link = (href, page) => { try { const u = new URL(href.replace(/&amp;/g, '&'), page); return /^https?:$/.test(u.protocol) ? u.href : page; } catch { return page; } };
// A page that names a day and no hour does not say that the event lasts all day, so that is marked with noHour.
const make = (o, { from, to, source }) => (o.title && o.start && o.start.slice(0, 10) >= from && o.start.slice(0, 10) <= to ? [{ title: clean(o.title, 200), start: o.start, end: o.end || null, allDay: o.start.length === 10, place: clean(o.place, 200), url: o.url, about: clean(o.about), kind: kindOf(clean(o.title, 200)), source, ...(o.start.length === 10 && !o.end ? { noHour: true } : {}) }] : []);
/** "2027-01-09", "2027-01-09T19:00" or a moment with an offset, as wall time in the city. */
function wall(v, tz) { const m = String(v || '').trim().match(/^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d)(?::\d\d(?:\.\d+)?)?\s*(Z|[+-]\d\d:?\d\d)?)?/); if (!m) return null; if (!m[2]) return m[1]; if (!m[3]) return `${m[1]}T${m[2]}`; const t = Date.parse(`${m[1]}T${m[2]}:00${m[3].replace(/^([+-]\d\d)(\d\d)$/, '$1:$2')}`); return Number.isNaN(t) ? null : toLocal(t, tz); }

/** Wix puts the whole list of its Events app into the page as JSON. */
export function wixEvents(html, opt) {
  const raw = html.match(/<script[^>]*id=["']wix-warmup-data["'][^>]*>([\s\S]*?)<\/script>/i)?.[1]; if (!raw) return []; let data; try { data = JSON.parse(raw); } catch { return []; }
  const out = [], seen = new Set(), base = html.match(/href=["']((?:https?:\/\/[^"'/]+)?\/(?:event-details|event-info|events?)(?:-\d+)?\/)[^"'/?#]+["']/i)?.[1];
  const walk = (n, d = 0) => {
    if (!n || typeof n !== 'object' || d > 14) return; const c = n.scheduling?.config;
    if (typeof n.title === 'string' && c?.startDate && !c.scheduleTbd && !/cancel/i.test(String(n.status)) && !seen.has(n.id || n.title + c.startDate)) {
      seen.add(n.id || n.title + c.startDate); const l = n.location || {};
      out.push(...make({ title: n.title, start: wall(c.startDate, opt.tz), end: c.endDateHidden ? null : wall(c.endDate, opt.tz), place: [l.name, l.address].filter(x => typeof x === 'string' && x).join(', '), about: n.description, url: base && n.slug ? link(base + n.slug, opt.page) : opt.page }, opt));
    }
    for (const k in n) walk(n[k], d + 1);
  };
  walk(data); return out;
}

/** schema.org as attributes in the page instead of a script. */
export function microEvents(html, opt) {
  const parts = html.split(/<[a-z0-9]+\b[^>]*\bitemtype\s*=\s*["']https?:\/\/schema\.org\/(?:\w*Event|Festival)["'][^>]*>/i), out = [];
  for (const p of parts.slice(1)) {
    const s = p.slice(0, 20000), at = name => { const m = s.match(new RegExp(`<[a-z0-9]+\\b[^>]*\\bitemprop\\s*=\\s*["']${name}["'][^>]*>([^<]*)`, 'i')); return m ? attr(m[0], 'content') || attr(m[0], 'datetime') || m[1] : ''; }, href = s.match(/<a\b[^>]*\bitemprop\s*=\s*["']url["'][^>]*>/i)?.[0] || '';
    const start = wall(at('startDate'), opt.tz); let end = wall(at('endDate'), opt.tz); if (end && start?.length === 10) end = next(end.slice(0, 10));
    const name = at('name').trim() || clean(s.match(/itemprop\s*=\s*["']name["'][^>]*>([\s\S]{0,400}?)<\/(?:a|h\d|span|div)>/i)?.[1] || ''); out.push(...make({ title: name, start, end, place: '', about: at('description'), url: href ? link(attr(href, 'href'), opt.page) : opt.page }, opt));
  }
  return out;
}

/** "5:00 PM", "17:00" or "7 pm" as minutes, otherwise null. */
export function clock(text) { const m = String(text).match(/(?:^|[^\d:])(\d{1,2})(?::(\d\d))?\s*([ap])\.?\s?m\b/i) || String(text).match(/(?:^|[^\d:])([01]?\d|2[0-3]):(\d\d)(?!\d)/); if (!m) return null; const h = +m[1], half = m[3]?.toLowerCase(); if (half ? h < 1 || h > 12 : h > 23) return null; return (half ? (h % 12) + (half === 'p' ? 12 : 0) : h) * 60 + +(m[2] || 0); }
/** Headings that name a part of the page and not an event. */
const MENU = /^\W*(((our|upcoming|latest|recent|all|parish|church|community|past|more|next) )*(events?|calendar|news|posts?|announcements?|bulletins?|newsletters?|updates|archives?)( (and|&) (events?|calendar|news|announcements?|updates))?|follow( us)?|connect( with us)?|contact( us)?|about( us)?|subscribe|share( this)?|search|menu|home|donate|what.?s on|read more|office hours|opening hours|quick links|categories|tags|comments|gallery)\W*$/i;
/** The link that a heading stands in: a card is often one big link. */
const around = (src, i) => { const a = src.lastIndexOf('<a ', i); return a < 0 || i - a > 3000 || src.slice(a, i).includes('</a>') ? '' : src.slice(a, src.indexOf('>', a) + 1).match(/\shref\s*=\s*["']([^"'#][^"']*)["']/i)?.[1] || ''; };
const at = (d, min) => `${d}T${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
/** Headings that label a detail of the event. What stands under them belongs to the heading above. */
const LABEL = /^\W*((event |start |end )?(dates?|times?)( (and|&) (time|place|location))?|when|where|who|location|venue|place|address|details|description|cost|price|tickets?|admission|organi[sz]ers?|information|info|rsvp|share( this page)?|map|directions|room)\W*$|^\W*event (coordinator|organi[sz]er|contact|host)\b/i;
const HEAD = /<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>|<a\b[^>]*class\s*=\s*["'][^"']*title[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
const heads = html => [...html.matchAll(HEAD)].map(m => ({ i: m.index, end: m.index + m[0].length, text: clean(m[1] ?? m[2], 200), href: m[0].match(/href\s*=\s*["']([^"'#][^"']*)["']/i)?.[1] })).filter(x => x.text.length > 2 && !LABEL.test(x.text));
const bare = html => html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, m => ' '.repeat(m.length)).replace(/<!--[\s\S]*?-->/g, m => ' '.repeat(m.length));
/** Dates in <time datetime>, as Squarespace and many themes write them. A post carries the day it was written, which is never ahead, so only days after today count. */
// Many sites write 00:00 into the tag when they only know the day.
const MIDNIGHT = /[T ]00:00(?::00(?:\.0+)?)?Z?$/;
export function timeEvents(html, opt) {
  const src = bare(html), hs = heads(src), out = [], times = [...src.matchAll(/<time\b([^>]*)>([\s\S]*?)<\/time>/gi)].map(m => ({ i: m.index, end: m.index + m[0].length, v: attr(' ' + m[1], 'datetime'), text: clean(m[2], 80) })).filter(x => /^\d{4}-\d\d-\d\d/.test(x.v)), groups = [];
  // Times with no heading and no new article between them belong to one event. Its title is the nearer heading, above or below.
  for (const x of times) { const g = groups.at(-1); if (g && !hs.some(h => h.i > g.at(-1).i && h.i < x.i) && !/<\/?article\b/i.test(src.slice(g.at(-1).end, x.i))) g.push(x); else groups.push([x]); }
  groups.forEach((g, n) => {
    const from = n ? groups[n - 1].at(-1).end : 0, to = groups[n + 1]?.[0].i ?? src.length, before = hs.filter(h => h.i >= from && h.end <= g[0].i).at(-1), after = hs.find(h => h.i > g.at(-1).i && h.i < to), up = before ? g[0].i - before.end : Infinity, down = after ? after.i - g.at(-1).end : Infinity, title = up <= down ? before : after; if (!title || Math.min(up, down) > 4000 || MENU.test(title.text)) return;
    const day = g[0].v.slice(0, 10); if (day <= opt.from) return; const last = g.map(x => x.v.slice(0, 10)).sort().at(-1), exact = g.filter(x => !(MIDNIGHT.test(x.v) && clock(x.text) == null)).map(x => wall(x.v, opt.tz)).filter(x => x?.length > 10), said = g.map(x => clock(x.text)).filter(x => x != null);
    const start = exact[0] || (said.length ? at(day, said[0]) : day); let end = exact[1] > start ? exact[1] : said.length > 1 && !exact.length ? at(last, said[1]) : null; if (end && end <= start) end = null; if (start.length === 10 && last > day) end = next(last);
    const block = src.slice(g[0].i, Math.min(to, g[0].i + 6000)), where = block.match(/class\s*=\s*["'][^"']*(?:address|venue|location)[^"']*["'][^>]*>([\s\S]{0,400}?)<\/(?:li|div|p|span|address)>/i)?.[1] || '';
    out.push(...make({ title: title.text, start, end, place: clean(where.replace(/<a\b[\s\S]*?<\/a>/gi, ' ')), about: '', url: title.href ? link(title.href, opt.page) : opt.page }, opt));
  });
  return out;
}

const MONTH = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?', M = 'janfebmaraprmayjunjulaugsepoctnovdec', month = s => M.indexOf(s.slice(0, 3).toLowerCase()) / 3 + 1;
const WRITTEN = new RegExp(`\\b(?:(${MONTH})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)|(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH})\\.?,?\\s+(20\\d\\d))\\b`, 'gi');
/** Dates written out in the text under a heading: "Saturday, January 23, 2027 at 7:00 PM". Only with a year, and only the first date of each heading. With weekday, only where the day of the week stands in front of the date. */
export function textEvents(html, opt, { weekday = false } = {}) {
  // A heading that is only a date or an hour belongs to the heading above it.
  const src = bare(html), out = [], hs = heads(src).filter((x, n, l) => !n || x.text.replace(WRITTEN, '').replace(/(mon|tues|wednes|thurs|fri|satur|sun)day|\b\d{1,2}(:\d\d)?\s*([ap]\.?m\b\.?)|\b\d{1,2}:\d\d\b|\bto\b|[\s,|:–-]/gi, '') || x.i - l[n - 1].end > 1500);
  hs.forEach((x, n) => {
    const text = clean(src.slice(x.i, Math.min(hs[n + 1]?.i ?? src.length, x.end + 5000)), 1500), m = [...text.matchAll(WRITTEN)][0]; if (!m || m.index > 500) return; if (weekday && !new RegExp(`${WEEK},?\\s*$`, 'i').test(text.slice(0, m.index))) return;
    const d = `${m[3] || m[6]}-${pad(month(m[1] || m[5]))}-${pad(m[2] || m[4])}`; if (Number.isNaN(Date.parse(d + 'T00:00Z')) || new Date(d + 'T00:00Z').toISOString().slice(0, 10) !== d || d <= opt.from) return;
    const title = x.text.replace(WRITTEN, ' ').replace(/^[\s,|:–-]*(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day)?[\s,|:–-]*|[\s,|:–-]+$/gi, '').trim(); if (title.length < 4 || MENU.test(title)) return;
    const min = clock(text.slice(m.index + m[0].length, m.index + m[0].length + 60)); out.push(...make({ title, start: min == null ? d : at(d, min), place: '', about: '', url: x.href || around(src, x.i) ? link(x.href || around(src, x.i), opt.page) : opt.page }, opt));
  });
  return out;
}
/** A page about one event: its main heading, and the first full date written after it. */
export function oneEvent(html, opt) {
  const src = bare(html), h1 = src.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i); if (!h1) return []; const text = clean(src.slice(h1.index + h1[0].length, h1.index + 12000), 3000), m = [...text.matchAll(WRITTEN)][0]; if (!m) return [];
  const d = `${m[3] || m[6]}-${pad(month(m[1] || m[5]))}-${pad(m[2] || m[4])}`; if (Number.isNaN(Date.parse(d + 'T00:00Z')) || new Date(d + 'T00:00Z').toISOString().slice(0, 10) !== d) return [];
  const min = clock(text.slice(m.index + m[0].length, m.index + m[0].length + 60)); return make({ title: clean(h1[1], 200), start: min == null ? d : at(d, min), place: '', about: '', url: opt.page }, opt);
}
/** The site of one festival repeats its dates next to all kinds of headings. This makes one event of them: its first run of days, without a gap of more than three. */
export function festivalOf(events, { title, place, url, source }) {
  const days = [...new Set(events.map(e => e.start.slice(0, 10)))].sort(); if (!days.length) return []; let last = days[0]; for (const d of days) if (Date.parse(d) - Date.parse(last) <= 3 * DAY) last = d;
  return [{ title, start: days[0], end: next(last), allDay: true, place, url, about: '', kind: 'event', source }];
}
/** A list often has the hour that the event's own page leaves out: "16 Jan at 19:30". It counts only when it stands behind the same day. */
export function hourFor(text = '', day) {
  for (const m of clean(text, 3000).matchAll(new RegExp(`\\b(?:(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTH})|(${MONTH})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?)\\b`, 'gi'))) if (+(m[1] || m[4]) === +day.slice(8, 10) && month(m[2] || m[3]) === +day.slice(5, 7)) { const c = clock(m.input.slice(m.index + m[0].length, m.index + m[0].length + 30)); return c == null ? day : at(day, c); }
  return day;
}

// ---------- lists of days ----------
const WEEK = '(mon|tue|wed|thu|fri|sat|sun)[a-z]*\\.?', DAY_AT = `${WEEK},?\\s+(${MONTH})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)(?:,?\\s+(20\\d\\d))?`, WDAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
/** "Sunday 20 December", "Sun, 20 Dec 2026" and "Κυριακή 20 Δεκεμβρίου" in the order that the readers below expect. */
const DAY_FIRST = new RegExp(`(?<![\\p{L}\\d])${WEEK},?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH})\\b\\.?(?:,?\\s+(20\\d\\d))?`, 'giu'), GREEK = /(?<!\p{L})(κυριακ|δευτ[εέ]ρα|τρ[ιί]τη|τετ[αά]ρτη|π[εέ]μπτη|παρασκευ|σ[αά]ββατο)[ηή]?,?\s+(\d{1,2})(?:η|ης)?\s+(ιαν|φεβ|μ[αά]ρ|απρ|μα[ιΐ]|ιουν|ιουλ|α[υύ]γ|σεπ|οκτ|νο[εέ]|δεκ)\p{L}*\.?(?:,?\s+(20\d\d))?/giu;
const inOrder = s => s.replace(DAY_FIRST, (m, wd, d, mon, y) => `${m.match(/^\p{L}+/u)[0]}, ${mon} ${d}${y ? ', ' + y : ''}`).replace(GREEK, (m, wd, d, mon, y) => { const f = x => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().slice(0, 3); return `${WDAY[['κυρ', 'δευ', 'τρι', 'τετ', 'πεμ', 'παρ', 'σαβ'].indexOf(f(wd))]}, ${M.slice(['ιαν', 'φεβ', 'μαρ', 'απρ', 'μαι', 'ιουν', 'ιουλ', 'αυγ', 'σεπ', 'οκτ', 'νοε', 'δεκ'].findIndex(k => mon.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().startsWith(k)) * 3).slice(0, 3)} ${d}${y ? ', ' + y : ''}`; });
const OPENS = new RegExp(`^\\W*${DAY_AT}\\s*(.*)$`, 'i'), CLOSES = new RegExp(`^(.{4,110}?)\\s*[,:|–—-]\\s*${DAY_AT}(?:\\s*(?:,|@|at|from|[–-])\\s*(.{1,40}))?\\W*$`, 'i');
const HOUR = '(?:\\d{1,2}(?::\\d\\d)?\\s*[ap]\\.?\\s?m\\b\\.?|\\b(?:[01]?\\d|2[0-3]):\\d\\d\\b|\\b12\\s*noon\\b|\\bnoon\\b)', HOURS = new RegExp(`(?:\\b(?:at|from)\\s+|@\\s*)?(?:\\b\\d{1,2}(?::\\d\\d)?\\s*(?:[–-]|to)\\s*)?${HOUR}(?:\\s*(?:[–-]|to|until)\\s*${HOUR})?`, 'gi');
/** The day a list names. The weekday has to fit the date. Without a year it is the nearest one ahead where it does, so an old list gives nothing. */
function namedDay(wd, mon, day, year, from) {
  for (const y of year ? [+year] : [+from.slice(0, 4), +from.slice(0, 4) + 1]) { const d = `${y}-${pad(month(mon))}-${pad(day)}`, t = new Date(d + 'T00:00Z'); if (Number.isNaN(+t) || t.toISOString().slice(0, 10) !== d) continue; if ((!wd || WDAY[t.getUTCDay()] === wd.slice(0, 3).toLowerCase()) && (year || (d >= from && +t - Date.parse(from + 'T00:00Z') < 200 * DAY))) return d; }
  return null;
}
/** Sentences, prayers with names and offerings are not titles. */
const NOT_TITLE = /\b(join us|please|will be|deadline|order by|r\.?s\.?v\.?p|register|click|posted|updated|offered by|sponsored|in memory|memory eternal|memorial(?! day)|copyright|read more|learn more)\b/iu, trimmed = s => s.replace(/^[\s,;:|•·»@–—-]+|[\s,;:|•·«»@&–—-]+$/g, '').trim();
/** One line of a list: "Barbara the Great Martyr - 9:15 am Orthros, 10:15 am Divine Liturgy" or "6:30 pm Paraklesis". A line without an hour counts only when it names something to go to. */
function lineEvent(line, day, opt, url) {
  const said = [...line.matchAll(HOURS)], first = said[0], min = first ? (/^\D*(12\s*)?noon/i.test(first[0]) ? 720 : clock(first[0].replace(/^\D*?(\d{1,2}(?::\d\d)?)\s*(?:[–-]|to)\s*(\d{1,2}(?::\d\d)?\s*)([ap]\.?\s?m\b.*)$/i, (m, a, b, c) => (+a.split(':')[0] % 12 > +b.trim().split(':')[0] % 12 ? a + (/^a/i.test(c) ? ' pm' : ' am') : a + ' ' + c)))) : null;
  const before = trimmed(first ? line.slice(0, first.index) : line), rest = trimmed(line.replace(HOURS, ' ').replace(/\s+/g, ' ').replace(/ (?=[,;.])/g, '').replace(/([,;&•·] ?)+(?=[,;&•·])/g, '')); let title = (before.match(/\p{L}/gu) || []).length > 3 && !(said.length > 1 && /^((great|royal|holy) )?(orthros|matins|vespers|hours|liturgy|divine liturgy)$/i.test(before) && !isFamily(rest)) ? before : rest; title = title.replace(new RegExp(`^\\d{1,2} (${MONTH})\\b\\W*(?=\\p{Lu})`, 'iu'), '');
  if (NOT_TITLE.test(title) || MENU.test(title) || (title.match(/\p{L}/gu) || []).length < 4) return []; if (min == null && !isSpecial(title)) return []; if (title.length > 120) title = title.slice(0, 118).replace(/\s+\S*$/, '') + ' …';
  const hours = said.map(m => clock(m[0].replace(/^.*?(?:[–-]|to|until)\s*(?=\d{1,2}(?::\d\d)?\s*[ap]?)/i, ''))), ends = first && /\d\s*(?:[ap]\.?\s?m\.?)?\s*(?:[–-]|to|until)\s*\d/i.test(first[0]) ? hours[0] : null;
  return make({ title, start: min == null ? day : at(day, min), end: min != null && ends > min ? at(day, ends) : null, place: '', about: (title !== rest || said.length > 1) && !isFamily(line) && !NOT_TITLE.test(line) && !/\b(home|residence)\b/i.test(line) ? line : '', url }, opt).map(e => (e.kind === 'event' && !isSpecial(title) ? { ...e, kind: kindOf(line) } : e));
}
/** Days written out as a list or a schedule: "Friday, December 4, 2026, Barbara - 9:15 am Orthros", a day as a heading with its services under it, and cards with a title and then "Saturday, January 9, 2027". */
export function dayEvents(html, opt) {
  // A line break stays inside its paragraph, so that what stands under a day in the same paragraph belongs to that day.
  const src = inOrder(bare(html).replace(/&nbsp;/g, ' ').replace(/&(?!(?:lt|gt|amp|quot);)[a-z]+;/gi, m => clean(m) || ' ').replace(/\s+/g, ' ').replace(/(\p{L})<\/?(?:strong|b|em|i|u|font)\b[^>]*>(?=\p{Ll})/gu, '$1').replace(/<\/a>\s*(?=<a\b)/gi, '</a></p>')).replace(new RegExp(`</span>\\s*(?=<span\\b[^>]*>\\s*${DAY_AT})`, 'gi'), '</span></p>'), rows = []; let place = 0;
  for (const m of src.matchAll(/([\s\S]*?)(<br\b[^>]*>|<\/?(?:p|div|li|ul|ol|h[1-6]|tr|td|th|table|dt|dd|section|article|header|footer|blockquote|button)\b[^>]*>|$)/gi)) { const text = clean(m[1], 600).replace(/ (?=[,;.] )/g, ''); if (text) rows.push({ text, block: place, i: m.index, h: /^<\/h[1-6]/i.test(m[2]), head: /^<\/h[1-6]/i.test(m[2]) || /class\s*=\s*["'][^"']*(?:\bh[1-6]\b|title)[^"']*["'][^>]*>[^<]*$/i.test(m[1].replace(/<\/\w+>\s*$/, '')) }); if (!/^<br/i.test(m[2])) place++; if (!m[0]) break; }
  const out = [], url = r => { const h = around(src, r.i + 1) || src.slice(r.i, r.i + r.text.length + 300).match(/^\s*(?:<[^a][^>]*>\s*)*<a\b[^>]*href\s*=\s*["']([^"'#][^"']*)["']/i)?.[1]; return h ? link(h, opt.page) : opt.page; }; let day = null, block = -1, open = false, lines = 0;
  rows.forEach((r, n) => {
    const o = r.text.length < 400 && r.text.match(OPENS);
    if (o) {
      day = namedDay(o[1], o[2], o[3], o[4], opt.from); const listed = open && lines > 0; block = r.block; open = false; lines = 0; if (!day) return; const rest = trimmed(o[5]), only = trimmed(rest.replace(HOURS, ' ')).length < 3;
      if (!only) { out.push(...lineEvent(rest, day, opt, url(r))); return; }
      // Only a day, perhaps with an hour. Behind a heading it is a card, and the heading is what happens. Otherwise it opens a list. A post carries the day it was written, which is never ahead.
      const t = rows[n - 1], card = t && !listed && t.text.length < 140 && (t.head || rest) && !OPENS.test(t.text) && !MENU.test(t.text) && !LABEL.test(t.text) && !NOT_TITLE.test(t.text) && !new RegExp('^\\W*(?:\\d{1,2}\\W*)?' + HOUR, 'i').test(t.text) && !/\b(events|services|schedule|calendar|this week|week of)\b/i.test(t.text) && !r.head;
      if (card && day > opt.from) { const min = clock(rest); out.push(...make({ title: trimmed(t.text.replace(new RegExp(`^\\d{1,2} (${MONTH})\\b\\W*(?=\\p{Lu})`, 'iu'), '')), start: min == null ? day : at(day, min), place: '', about: '', url: url(t) }, opt)); day = null; } else open = !rest; return;
    }
    const c = r.text.length < 200 && r.text.match(CLOSES); if (c && !NOT_TITLE.test(c[1]) && c[1].split(' ').length < 14) { const d = namedDay(c[2], c[3], c[4], c[5], opt.from); if (d) out.push(...lineEvent(`${trimmed(c[1])} ${c[6] || ''}`, d, opt, url(r)).filter(e => e.start.length > 10 || d > opt.from)); return; }
    if (open && r.h && !new RegExp(HOURS.source, 'i').test(r.text)) { open = false; day = null; }
    if (!day || (!open && r.block !== block) || (open && ++lines > 14)) return; if (r.text.length < 260 && (new RegExp(HOURS.source, 'i').test(r.text) || r.block === block)) out.push(...lineEvent(r.text, day, opt, url(r)));
  });
  return out.filter(e => !isFamily(e.title));
}

/** Rows of a table: "19 December 2026 | Christmas Celebration", or "5 SAT. | Savvas the Sanctified, Divine Liturgy | 8:30 a.m." under a heading with the month. A row that names only a number and a weekday counts when the two fit the month. */
export function tableEvents(html, opt) {
  const src = bare(html).replace(/<\/?(?:strong|b|em|i|u|font|span|sup)\b[^>]*>/gi, ''), out = [], full = new RegExp(`^(?:${WEEK},?\\s+)?${WRITTEN.source}\\W*$`, 'i'), short = new RegExp(`^(?:(\\d{1,2})(?:st|nd|rd|th)?\\.?,?\\s+${WEEK}|${WEEK},?\\s+(\\d{1,2})(?:st|nd|rd|th)?)\\W*$`, 'i');
  for (const t of src.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)) {
    const rows = t[1].split(/<tr\b[^>]*>/i).slice(1).map(r => [...r.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)(?=<t[dh]\b|<\/tr\b|$)/gi)].map(c => clean(c[1].replace(/<\/p>\s*<p\b[^>]*>|<br\b[^>]*>/gi, ' – '), 400)));
    const over = [...clean(src.slice(Math.max(0, t.index - 1500), t.index), 3000).matchAll(new RegExp(`\\b(${MONTH})\\.?,?\\s+(20\\d\\d)\\b`, 'gi'))].at(-1); let m = over && month(over[1]), y = over && +over[2], last = 0;
    for (const cells of rows) {
      const i = cells.findIndex(c => full.test(c) || short.test(c)); if (i < 0) continue; const f = cells[i].match(full), s = !f && cells[i].match(short); let day;
      if (f) day = namedDay(null, f[2] || f[6], f[3] || f[5], f[4] || f[7], opt.from);
      else { if (!m) continue; const n = +(s[1] || s[4]); if (n < last && ++m > 12) { m = 1; y++; } last = n; day = namedDay(s[2] || s[3], M.slice(m * 3 - 3, m * 3), n, y, opt.from); }
      if (day) out.push(...lineEvent(cells.slice(i + 1).filter(Boolean).join(' – '), day, opt, opt.page));
    }
  }
  return out.filter(e => !isFamily(e.title));
}

/** Calendars built on FullCalendar often have their dates in the page's script: events: [{"title": "…", "start": "2026-12-12 12:00:00"}]. */
export function scriptEvents(html, opt) {
  const out = [], text = v => { const s = v.slice(1, -1); try { return JSON.parse(`"${v[0] === "'" ? s.replace(/\\'/g, "'").replace(/"/g, '\\"') : s}"`); } catch { return s; } };
  for (const m of html.matchAll(/\bevents["']?\s*[:=]\s*\[\s*\{/g)) for (const o of html.slice(m.index, m.index + 400000).split(/\]\s*[,;}]/)[0].matchAll(/\{[^{}]*\}/g)) {
    const at = k => { const v = o[0].match(new RegExp(`["']?\\b${k}["']?\\s*:\\s*("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')`)); return v ? text(v[1]) : ''; };
    const start = wall(at('start'), opt.tz), end = wall(at('end'), opt.tz), whole = /["']?allDay["']?\s*:\s*(true|1)/.test(o[0]); if (start) out.push(...make({ title: at('title'), start: whole ? start.slice(0, 10) : start, end: end && !whole && end > start ? end : null, place: at('location'), about: '', url: at('url') ? link(at('url'), opt.page) : opt.page }, opt));
  }
  return out;
}
/** What such a calendar gets when it asks its own site for a month: a list of { title, start, end, url }. */
export function jsonEvents(body, opt) {
  let l; try { l = JSON.parse(body); } catch { return []; } if (!Array.isArray(l)) l = l?.events || l?.data || []; if (!Array.isArray(l)) return [];
  return l.slice(0, 3000).flatMap(x => { const start = wall(x?.start, opt.tz), end = wall(x?.end, opt.tz), whole = x?.allDay === true; return start && typeof x.title === 'string' ? make({ title: x.title, start: whole ? start.slice(0, 10) : start, end: end && !whole && end > start ? end : null, place: typeof x.location === 'string' ? x.location : '', about: typeof x.description === 'string' ? x.description : '', url: typeof x.url === 'string' && x.url ? link(x.url, opt.page) : opt.page }, opt) : []; });
}

// ---------- the page about the yearly festival ----------
/** Parishes give their festival a page or a site of its own, and put next year's days there long before they are on any calendar. */
export function festivalPages(html, page, max = 2) {
  const base = hostName(page), out = new Map(); for (const m of html.replace(/<!--[\s\S]*?-->/g, ' ').matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)[^"']*["'][^>]*>([\s\S]{0,300}?)<\/a>/gi)) {
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), page); } catch { continue; } if (!/^https?:$/.test(u.protocol) || /\.(pdf|jpe?g|png|gif|webp|docx?|ics)$/i.test(u.pathname)) continue; const text = clean(m[2], 80), path = decodeURIComponent(u.pathname.replace(/%(?![\da-f]{2})/gi, '')), hay = `${path} ${text}`;
    if (!/fest(?!ivit|ive)/i.test(hay + ' ' + u.hostname) || /oratorical|film|sponsor|volunteer|vendor|photo|gallery|video|menu|parking|sign-?up|donat|committee|raffle|folk|fdf|shop|store|recipe|baking|youth|archive|history|applica|register|\b20[01]\d\b/i.test(hay)) continue;
    const other = hostName(u.href) !== base; if (other && !/fest/i.test(u.hostname) || /facebook|instagram|twitter|eventbrite|youtube|google|ticket/i.test(u.hostname)) continue; const k = u.origin + u.pathname; if (k === new URL(page).origin + new URL(page).pathname) continue;
    if (!out.has(k)) out.set(k, (/greek/i.test(hay + u.hostname) ? 0 : 1) + path.split('/').filter(Boolean).length * 0.5);
  }
  return [...out].sort((a, b) => a[1] - b[1]).slice(0, max).map(x => x[0]);
}
const hostName = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const DAYNAME = '(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\\.?,?\\s*)?', TH = '(?:st|nd|rd|th)?', JOIN = '\\s*(?:,\\s*(?:and|&)?|and|&|-|–|—|to|through|thru|until)\\s*';
const MONTH_FIRST = new RegExp(`\\b(${MONTH})\\b\\.?\\s*(\\d{1,2})${TH}(?!\\d|:)((?:${JOIN}${DAYNAME}(?:(?:${MONTH})\\b\\.?\\s*)?\\d{1,2}${TH}(?!\\d|:|\\s*[ap]\\.?m))*)(?:\\s*,?\\s*(20\\d\\d)\\b)?`, 'gi'), DAY_FIRST_RANGE = new RegExp(`(?<![\\d:])(\\d{1,2})${TH}(?:\\s*(${MONTH})\\b\\.?)?${JOIN}${DAYNAME}(\\d{1,2})${TH}\\s+(${MONTH})\\b\\.?,?\\s+(20\\d\\d)\\b`, 'gi');
/** The days of a festival as its page writes them: "September 17, 18 & 19, 2027", "Oct 7 – Oct 9, 2027", "2027 Greek Festival, June 4-6". Without a year next to them they do not count, because the page may still speak of the last one. own: the page is about the festival. On any other page the word has to stand next to the days, and one day alone does not count: sites print today's date. */
export function festivalDays(html, { from, to, source, page, place = '', own = true }) {
  const bare = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' '), text = clean(bare, 60000), found = new Map(), ymd = (y, m, d) => { const s = `${y}-${pad(m)}-${pad(d)}`; return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10) === s ? s : null; };
  const add = (a, b, at, end) => { if (!a || !b || b < a || a < from || a > to || Date.parse(b) - Date.parse(a) > 9 * DAY || (a === b && (!own || a === from))) return; if ((a === b || !own) && !/fest|glendi|save the date/i.test(text.slice(Math.max(0, at - 120), end + 80))) return; if (/film|oratorical|folk dance|last day|deadline|register/i.test(text.slice(Math.max(0, at - 60), at))) return; if (![...found.values()].some(([x, y]) => a <= y && b >= x)) found.set(a, [a, b, text.slice(Math.max(0, at - 90), at).match(/.*?((?:[A-ZΑ-Ω][\w'’&-]*\s+){1,4}Fest(?:ival)?)\b(?!.*\bFest)/)?.[1]]); };
  for (const m of text.matchAll(MONTH_FIRST)) {
    let y = +m[4] || 0; if (!y) { const near = text.slice(Math.max(0, m.index - 90), m.index), w = [...near.matchAll(/\b(20\d\d)\b/g)].at(-1); if (!w || !/fest/i.test(near)) continue; y = +w[1]; }
    let mo = month(m[1]), last = [mo, +m[2]]; for (const x of m[3].matchAll(new RegExp(`(?:(${MONTH})\\b\\.?\\s*)?(\\d{1,2})`, 'gi'))) { if (x[1]) mo = month(x[1]); last = [mo, +x[2]]; } add(ymd(y, month(m[1]), +m[2]), ymd(y, ...last), m.index, m.index + m[0].length);
  }
  for (const m of text.matchAll(DAY_FIRST_RANGE)) add(ymd(+m[5], month(m[2] || m[4]), +m[1]), ymd(+m[5], month(m[4]), +m[3]), m.index, m.index + m[0].length);
  if (!found.size) return [];
  const said = [...[...bare.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map(m => m[1]), ...[...html.matchAll(/<meta\b[^>]*property=["']og:(?:title|site_name)["'][^>]*>/gi)].map(m => attr(m[0], 'content')), html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''];
  // The longest name that still reads like one: “Marietta Greek Festival” rather than “Festival”.
  const names = said.flatMap(t => clean(t, 160).split(/\s+[|•·–—-]\s+|[!?:]/)).map(t => t.replace(/[\u200b-\u200f\ufeff]/g, '').replace(/^.*\b(?:to|at|for|of) (?:the|our) /i, '').replace(/\b20\d\d\b/g, ' ').replace(/\b\d+\s?(?:st|nd|rd|th)\b|\b(?:our|the|annual|yearly)\b/gi, ' ').replace(/\s+/g, ' ').trim()).filter(t => /^(?:[\p{Lu}][\p{L}'’.&-]*\s){1,5}Fest(?:ival)?$/u.test(t));
  const title = names.sort((a, b) => b.split(' ').length - a.split(' ').length)[0] || 'Greek Festival', [, number, street] = place.match(/^\s*(\d+)\S*\s+(?:[NSEW]\.?\s+|North |South |East |West )?([\p{L}\d]+)/iu) || [];
  // The festival of a parish is on its grounds, the one of a community may fill a street elsewhere: the address counts when the page names it too.
  const here = number && new RegExp(`\\b${number}\\b[^<]{0,12}\\b${street}`, 'i').test(text) ? place : '';
  return [...found.values()].slice(0, 3).map(([a, b, near]) => ({ title: found.size > 1 && near && !/annual|the /i.test(near) ? near : title, start: a, end: next(b), allDay: true, place: here, url: page, about: '', kind: 'event', source, fair: 1 }));
}
