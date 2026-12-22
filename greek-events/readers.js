// Sites that publish neither schema.org data nor a calendar feed still mark their dates up in a few common ways. These readers turn that markup into events. No DOM.
import { clean, kindOf, toLocal } from './extract.js';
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
const MENU = /^\W*(((our|upcoming|latest|recent|all|parish|church|community|past|more|next) )*(events?|calendar|news|posts?|announcements?|bulletins?|newsletters?|updates|archives?)|follow( us)?|connect( with us)?|contact( us)?|about( us)?|subscribe|share( this)?|search|menu|home|donate|what.?s on|read more|office hours|opening hours|quick links|categories|tags|comments|gallery)\W*$/i;
/** The link that a heading stands in: a card is often one big link. */
const around = (src, i) => { const a = src.lastIndexOf('<a ', i); return a < 0 || i - a > 3000 || src.slice(a, i).includes('</a>') ? '' : src.slice(a, src.indexOf('>', a) + 1).match(/\shref\s*=\s*["']([^"'#][^"']*)["']/i)?.[1] || ''; };
const at = (d, min) => `${d}T${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
/** Headings that label a detail of the event. What stands under them belongs to the heading above. */
const LABEL = /^\W*((event |start |end )?(dates?|times?)( (and|&) (time|place|location))?|when|where|who|location|venue|place|address|details|description|cost|price|tickets?|admission|organi[sz]ers?|information|info|rsvp|share( this page)?|map|directions|room)\W*$|^\W*event (coordinator|organi[sz]er|contact|host)\b/i;
const HEAD = /<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>|<a\b[^>]*class\s*=\s*["'][^"']*title[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
const heads = html => [...html.matchAll(HEAD)].map(m => ({ i: m.index, end: m.index + m[0].length, text: clean(m[1] ?? m[2], 200), href: m[0].match(/href\s*=\s*["']([^"'#][^"']*)["']/i)?.[1] })).filter(x => x.text.length > 2 && !LABEL.test(x.text));
const bare = html => html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, m => ' '.repeat(m.length)).replace(/<!--[\s\S]*?-->/g, m => ' '.repeat(m.length));
/** Dates in <time datetime>, as Squarespace and many themes write them. A post carries the day it was written, which is never ahead, so only days after today count. */
export function timeEvents(html, opt) {
  const src = bare(html), hs = heads(src), out = [], times = [...src.matchAll(/<time\b([^>]*)>([\s\S]*?)<\/time>/gi)].map(m => ({ i: m.index, end: m.index + m[0].length, v: attr(' ' + m[1], 'datetime'), text: clean(m[2], 80) })).filter(x => /^\d{4}-\d\d-\d\d/.test(x.v)), groups = [];
  // Times with no heading and no new article between them belong to one event. Its title is the nearer heading, above or below.
  for (const x of times) { const g = groups.at(-1); if (g && !hs.some(h => h.i > g.at(-1).i && h.i < x.i) && !/<\/?article\b/i.test(src.slice(g.at(-1).end, x.i))) g.push(x); else groups.push([x]); }
  groups.forEach((g, n) => {
    const from = n ? groups[n - 1].at(-1).end : 0, to = groups[n + 1]?.[0].i ?? src.length, before = hs.filter(h => h.i >= from && h.end <= g[0].i).at(-1), after = hs.find(h => h.i > g.at(-1).i && h.i < to), up = before ? g[0].i - before.end : Infinity, down = after ? after.i - g.at(-1).end : Infinity, title = up <= down ? before : after; if (!title || Math.min(up, down) > 4000 || MENU.test(title.text)) return;
    const day = g[0].v.slice(0, 10); if (day <= opt.from) return; const last = g.map(x => x.v.slice(0, 10)).sort().at(-1), exact = g.map(x => wall(x.v, opt.tz)).filter(x => x?.length > 10), said = g.map(x => clock(x.text)).filter(x => x != null);
    const start = exact[0] || (said.length ? at(day, said[0]) : day); let end = exact[1] > start ? exact[1] : said.length > 1 && !exact.length ? at(last, said[1]) : null; if (end && end <= start) end = null; if (start.length === 10 && last > day) end = next(last);
    const block = src.slice(g[0].i, Math.min(to, g[0].i + 6000)), where = block.match(/class\s*=\s*["'][^"']*(?:address|venue|location)[^"']*["'][^>]*>([\s\S]{0,400}?)<\/(?:li|div|p|span|address)>/i)?.[1] || '';
    out.push(...make({ title: title.text, start, end, place: clean(where.replace(/<a\b[\s\S]*?<\/a>/gi, ' ')), about: '', url: title.href ? link(title.href, opt.page) : opt.page }, opt));
  });
  return out;
}

const MONTH = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?', M = 'janfebmaraprmayjunjulaugsepoctnovdec', month = s => M.indexOf(s.slice(0, 3).toLowerCase()) / 3 + 1;
const WRITTEN = new RegExp(`\\b(?:(${MONTH})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)|(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH})\\.?,?\\s+(20\\d\\d))\\b`, 'gi');
/** Dates written out in the text under a heading: "Saturday, January 23, 2027 at 7:00 PM". Only with a year, and only the first date of each heading. */
export function textEvents(html, opt) {
  // A heading that is only a date or an hour belongs to the heading above it.
  const src = bare(html), out = [], hs = heads(src).filter((x, n, l) => !n || x.text.replace(WRITTEN, '').replace(/(mon|tues|wednes|thurs|fri|satur|sun)day|\b\d{1,2}(:\d\d)?\s*([ap]\.?m\b\.?)|\b\d{1,2}:\d\d\b|\bto\b|[\s,|:–-]/gi, '') || x.i - l[n - 1].end > 1500);
  hs.forEach((x, n) => {
    const text = clean(src.slice(x.i, Math.min(hs[n + 1]?.i ?? src.length, x.end + 5000)), 1500), m = [...text.matchAll(WRITTEN)][0]; if (!m || m.index > 500) return;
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
/** A list often has the hour that the event's own page leaves out: "16 Jan at 19:30". It counts only when it stands behind the same day. */
export function hourFor(text = '', day) {
  for (const m of clean(text, 3000).matchAll(new RegExp(`\\b(?:(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTH})|(${MONTH})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?)\\b`, 'gi'))) if (+(m[1] || m[4]) === +day.slice(8, 10) && month(m[2] || m[3]) === +day.slice(5, 7)) { const c = clock(m.input.slice(m.index + m[0].length, m.index + m[0].length + 30)); return c == null ? day : at(day, c); }
  return day;
}
