// Calendars where every event is one link: <a href="/calendar/event/658"><span>Jan 2</span> <span>Epiphany Ball</span> <span>7:00 PM-3:00 AM</span></a>. No DOM.
import { clean, isFamily } from './extract.js'; import { onlyDays } from './clock.js'; import { HOURS, MONTH, isTitle, make, namedDay, when } from './readers.js';
const DAY = 864e5, WEEK = '(?:(mon|tue|wed|thu|fri|sat|sun)[a-z]*\\.?,?[\\s\\u0001]+)?', TH = '(?:st|nd|rd|th)?(?![\\d:]|\\s*[ap]\\.?m\\b)', YEAR = '(?:,?[\\s\\u0001]+(20\\d\\d)(?!\\d))?';
const FIRST = new RegExp(`^${WEEK}(${MONTH})\\b\\.?[\\s\\u0001]+(\\d{1,2})${TH}${YEAR}`, 'i'), LAST = new RegExp(`^${WEEK}(\\d{1,2})${TH}[\\s\\u0001]+(${MONTH})\\b\\.?${YEAR}`, 'i');
const trimmed = s => s.replace(/^[\s,;:|•·@–—-]+|[\s,;:|•·@–—-]+$/g, '').trim(), hourless = s => trimmed(s.replace(HOURS, ' ').replace(/\s+/g, ' '));
/**
 * Reads the links that lead to an event or a calendar and begin with a day. Where the year is missing the day is the nearest one ahead, and only when the list also has a day within three weeks from today: a list that ended in spring would otherwise come back every year.
 * Of a link that stands on the page twice, the one with the hours counts.
 */
export function linkEvents(html, opt) {
  const src = html.replace(/<!--[\s\S]*?-->|<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' '), found = new Map(), near = [];
  for (const m of src.matchAll(/<a\b([^>]*)>([\s\S]{3,4000}?)<\/a>/gi)) {
    const href = m[1].match(/\bhref\s*=\s*["']([^"'#]+)/i)?.[1]; if (!href || !/\/(?:[\w-]*events?|[\w-]*calendar)\//i.test(href)) continue; let url; try { url = new URL(href.replace(/&amp;/g, '&'), opt.page); } catch { continue; } if (!/^https?:$/.test(url.protocol)) continue;
    const text = m[2].split(/<[^>]*>/).map(x => clean(x, 600)).filter(Boolean).join('\u0001'), a = text.match(FIRST), b = !a && text.match(LAST); if (!a && !b) continue; const [mon, d, y] = a ? [a[2], a[3], a[4]] : [b[3], b[2], b[4]], wd = (a || b)[1];
    if (!y) for (const year of [+opt.from.slice(0, 4) - 1, +opt.from.slice(0, 4), +opt.from.slice(0, 4) + 1]) { const t = Date.parse(`${mon.slice(0, 3)} ${d}, ${year} UTC`); if (Math.abs(t - Date.parse(opt.from + 'T00:00Z')) <= 21 * DAY) near.push(t); }
    const day = namedDay(wd, mon, d, y, opt.from); if (!day) continue; const parts = text.slice((a || b)[0].length).split('\u0001').map(trimmed).filter(Boolean), named = clean(m[1].match(/\btitle\s*=\s*"([^"]*)"|\btitle\s*=\s*'([^']*)'/i)?.slice(1).find(Boolean) || '', 200).match(/^view\s+(.+?)\s+(?:event\s+)?details$/i)?.[1];
    const said = parts.find(p => hourless(p).length > 3), title = trimmed(named || hourless(said || '')); if (!isTitle(title) || onlyDays(title) || isFamily(title)) continue;
    // A description may quote the Bible, "Luke 2:13", so an hour counts where nothing else stands with it, or in the title.
    const hours = parts.find(p => p.search(HOURS) >= 0 && hourless(p).length < 3) || said?.match(HOURS)?.[0] || '', [e] = make({ title, ...when(day, hours), place: '', about: '', url: url.href }, opt), had = found.get(url.href + day); if (e && (!had || (had.e.allDay && !e.allDay))) found.set(url.href + day, { e, y });
  }
  return [...found.values()].filter(x => x.y || near.length).map(x => x.e);
}
