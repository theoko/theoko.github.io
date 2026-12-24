#!/usr/bin/env node
// For each city: ask OpenStreetMap for Greek community places (once a week), visit the ones with a website, and collect the events they publish as schema.org data or calendar feeds.
// Reads robots.txt first, asks each site for at most a few pages at one request a second, and refuses addresses that are not on the public web.
// Usage: node scripts/greek-events.mjs [--city boston,chicago] [--minutes 20] [--out data/greek-events]
import fs from 'node:fs'; import path from 'node:path'; import dns from 'node:dns/promises'; import { parseArgs } from 'node:util';
import { Net, pool } from './lib/net.mjs'; import { checkUrl, isPrivateAddress } from '../argus/guard.js';
import { CITIES, MIRRORS, byNameOnly, overpassQuery, nominatimUrls, fromNominatim, places } from '../greek-events/cities.js'; import { count, everywhere, tally, withoutTwins } from '../greek-events/big.js'; import { oneParade } from '../greek-events/parades.js'; import { sortDays } from '../greek-events/daynames.js'; import { calendarHints, classify, discover, isShell, dedupe, icsEvents, jsonLdEvents, oncePerHour, plausible, robotsAllows, sortAgain, toIcs, toLocal } from '../greek-events/extract.js';
import { dayEvents, festivalDays, festivalOf, festivalPages, hourFor, jsonEvents, microEvents, oneEvent, scriptEvents, tableEvents, textEvents, timeEvents, wixEvents } from '../greek-events/readers.js'; import { linkEvents } from '../greek-events/links.js'; import { PUPILS, hostOf, siteOf, withSites } from '../greek-events/sites.js';
import { pageEvents, programEvents, programLinks } from '../greek-events/programs.js'; import { gaps, onPage } from '../greek-events/gaps.js'; import { readPdf } from '../tsearch/pdf.js';
const { values: a } = parseArgs({ options: { city: { type: 'string' }, minutes: { type: 'string', default: '20' }, out: { type: 'string', default: 'data/greek-events' }, ahead: { type: 'string', default: '150' } } });
const AGENT = 'GreekCommunityEvents', net = new Net({ ua: `${AGENT}/1.0`, perSec: { 'calendar.google.com': 3, 'nominatim.openstreetmap.org': 0.8 }, retries: 1, timeout: 25000 }), over = new Net({ ua: `${AGENT}/1.0`, defaultPerSec: 0.25, retries: 0, timeout: 45000 });
const OUT = path.resolve(a.out), until = Date.now() + a.minutes * 60000, wanted = a.city ? CITIES.filter(c => a.city.split(',').includes(c.id)) : CITIES;
const read = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch { return null; } }, write = (f, s) => { fs.mkdirSync(OUT, { recursive: true }); const p = path.join(OUT, f); fs.writeFileSync(p + '.tmp', s); fs.renameSync(p + '.tmp', p); };

const publicHost = new Map();
/** Address check on the URL, on what its name resolves to, and again on every redirect. */
async function safeGet(url, opt) {
  const ok = async u => { const c = checkUrl(u); if (!c.ok) return false; const h = new URL(u).hostname; if (!publicHost.has(h)) publicHost.set(h, dns.lookup(h, { all: true }).then(l => l.length > 0 && l.every(x => !isPrivateAddress(x.address)), () => false)); return publicHost.get(h); };
  for (let hop = 0; hop < 5; hop++) {
    if (!(await ok(url))) return { ok: false, error: 'blocked_host', body: '' };
    const r = await net.get(url, { ...opt, manual: true }); if (!r.location) return r; try { url = new URL(r.location, url).href; } catch { return { ok: false, error: 'bad_url', body: '' }; }
  }
  return { ok: false, error: 'too_many_redirects', body: '' };
}

const rules = new Map();
/** The robots.txt of a host, read once. null means the host did not answer. */
function robots(origin) { if (!rules.has(origin)) rules.set(origin, safeGet(origin + '/robots.txt', { maxBytes: 5e5, retries: 0 }).then(r => (r.ok && !/<html/i.test(r.body) ? r.body : !r.ok && r.error === 'network' ? null : ''))); return rules.get(origin); }
const may = async u => { const x = new URL(u); return x.hostname === 'calendar.google.com' || robotsAllows((await robots(x.origin)) || '', AGENT, x.pathname + x.search); };

async function site(p, win, { pages: first = [], each, home: atHome, festival, fair, skip, programs = [] } = {}) {
  if (PUPILS.has(hostOf(p.web))) return { status: 'pupils', events: [] };
  if ((await robots(new URL(p.web).origin)) == null) return { status: 'unreachable', events: [] }; if (!(await may(p.web))) return { status: 'robots', events: [] };
  const home = await safeGet(p.web, { maxBytes: 4e6 }); if (!home.ok) return { status: home.error || 'error', events: [] };
  const base = home.url || p.web, hints = new Set(), json = new Set(), events = [], timed = [], written = [], front = [], feeds = new Set(), no = new Map(), seen = new Set([base, ...first]), queue = [...first], single = [], near = new Map(), opt = { ...win, source: p.name }; let used = 0;
  const ask = async (u, maxBytes = 4e6) => { const r = Date.now() >= until ? { error: 'time' } : !(await may(u)) ? { error: 'robots' } : await safeGet(u, { maxBytes, retries: 0 }); const why = !r.ok ? r.error : /html/i.test(r.type || 'html') && !/BEGIN:VCALENDAR/.test(r.body.slice(0, 2000)) && isShell(r.body) ? 'shell' : null; if (!why) return r; no.set(why, (no.get(why) || 0) + 1); return null; };
  const feed = body => { used++; try { events.push(...icsEvents(body, { ...opt, page: p.web })); } catch (e) { console.log('feed', p.name, e.message); } };
  // Calendars and marked-up events first. Dates in <time> count only where the site has neither, and dates in plain text only where it has nothing better.
  const look = (html, page) => {
    if (p.kind === 'church') front.push(...onPage(html, { ...opt, place: p.address || '', page }));
    const o = { ...opt, page }, sure = [...jsonLdEvents(html, o), ...wixEvents(html, o), ...microEvents(html, o), ...scriptEvents(html, o)]; events.push(...sure, ...(each?.test(page) ? oneEvent(html, o).map(e => { const start = e.noHour ? hourFor(near.get(page), e.start) : e.start; return start === e.start ? e : { ...e, start, allDay: false, noHour: undefined }; }) : [])); if (!sure.length) timed.push(...timeEvents(html, o)); const w = [...dayEvents(html, o), ...textEvents(html, o, { weekday: page === base && !atHome })], had = new Set(w.map(e => e.start.slice(0, 10))); written.push(...w, ...[...tableEvents(html, o), ...linkEvents(html, o)].filter(e => !had.has(e.start.slice(0, 10))));
    if (each && !each.test(page)) {
      const l = [...html.matchAll(/href\s*=\s*["']([^"'#?]+)["']/gi)].map(m => { try { return [new URL(m[1], page).href, m.index]; } catch { return ['', 0]; } }).filter(([u]) => each.test(u) && hostOf(u) === hostOf(base));
      l.forEach(([u, i], n) => { const next = l.slice(n + 1).find(x => x[0] !== u)?.[1] ?? i + 4000; near.set(u, (near.get(u) || '') + ' ' + html.slice(html.indexOf('>', i) + 1, Math.min(next, i + 4000))); if (!seen.has(u) && single.length < 30) { seen.add(u); single.push(u); } });
    }
    calendarHints(html).split(' ').forEach(x => x && hints.add(x)); const d = discover(html, page); d.feeds.forEach(f => feeds.add(f)); d.json.forEach(u => json.add(u)); for (const u of d.pages) if (!seen.has(u)) { seen.add(u); queue.push(u); }
  };
  if (isShell(home.body)) no.set('shell', 1); else look(home.body, base);
  // The yearly festival has a page or a site of its own, and its days are known up to a year before.
  const fairs = [], year = { from: win.from, to: toLocal(Date.now() + 400 * 864e5, win.tz).slice(0, 10), source: p.name, place: p.address || '' }; if (!festival && !isShell(home.body)) { for (const u of fair ? first : festivalPages(home.body, base)) { const r = await ask(u); if (r && /html/i.test(r.type || 'html')) fairs.push(...festivalDays(r.body, { ...year, page: r.url || u })); } if (!fairs.length) fairs.push(...festivalDays(home.body, { ...year, page: base, own: !!fair })); if (fair) return { status: 'ok', why: '', events: [], fairs }; }
  const calendar = r => /BEGIN:VCALENDAR/.test(r.body.slice(0, 2000));
  for (let n = 0; n < 5 + first.length && queue.length; n++) { const u = queue.shift(), r = await ask(u); if (!r) continue; if (calendar(r)) feed(r.body); else if (/html/i.test(r.type || 'html')) look(r.body, r.url || u); }
  for (const u of single) { const r = await ask(u); if (r) look(r.body, u); }
  for (const f of [...feeds].slice(0, 6)) { const r = await ask(f, 40e6); if (r && calendar(r)) feed(r.body); else if (r) no.set('not_a_calendar', (no.get('not_a_calendar') || 0) + 1); }
  if (!events.length) for (const u of [...json].slice(0, 2)) { const x = new URL(u); x.searchParams.set('start', win.from + 'T00:00:00'); x.searchParams.set('end', win.to + 'T00:00:00'); const r = await ask(x.href); if (r) events.push(...jsonEvents(r.body, { ...opt, page: base })); }
  if (!events.length) events.push(...(timed.length ? timed : written));
  if (!programs.length) { const l = gaps(events, front); events.push(...l); if (l.length) console.log(`  from the pages of ${hostOf(p.web)}: ${l.map(e => e.start).join(', ').slice(0, 400)}`); }
  if (skip) events.splice(0, Infinity, ...events.filter(e => !skip.test(e.title)));
  if (festival) events.splice(0, Infinity, ...festivalOf(events, { title: p.name, place: p.address || '', url: p.web, source: p.name }));
  // Services of one month as a PDF, on the page of the church or one link away from it. With `text` the page itself is the program.
  const also = [], tell = k => no.set(k, (no.get(k) || 0) + 1);
  for (const x of programs) {
    const r = await ask(x.page); if (!r) continue; const first = { body: r.body, url: r.url || x.page }, own = [first], l = programLinks(first.body, first.url, win), pdfs = [...l.pdfs]; let got = [], read = 0;
    for (const [u] of l.pages.filter(([u]) => u !== first.url).slice(0, 2)) { const q = await ask(u); if (q) { own.push({ body: q.body, url: q.url || u }); pdfs.push(...programLinks(q.body, q.url || u, win).pdfs); } }
    if (x.text) got = own.flatMap(q => pageEvents(q.body, { ...win, source: x.name, place: x.address, page: q.url }));
    else for (const [u, month] of new Map(pdfs)) {
      if (read > 2 || Date.now() >= until || !(await may(u))) break; const f = await safeGet(u, { maxBytes: 15e6, retries: 0, binary: true }); if (!f.ok) { tell(f.error); continue; } read++;
      try { const l = programEvents((await readPdf(new Uint8Array(f.body))).pages.flat().map(p => p.text).join('\n'), { ...win, month, source: x.name, place: x.address, page: x.page }); if (l.length) got.push(...l); else tell('no_program'); } catch { tell('no_text'); }
    }
    if (got.length) { events.push(...got); also.push(x.name); } else if (x.text) tell('no_program');
  }
  // A page that refused may hold more than what was found, so what was known before stays next to it.
  const why = [...no].map(([k, n]) => `${n} ${k}`).join(', '), refused = [...no.keys()].some(k => !['robots', 'http_404', 'not_a_calendar', 'no_program', 'no_text'].includes(k)); return { status: 'ok', also, kept: refused, why, events, fairs, feeds: used, hints: [...hints].join(' ') };
}

const index = [], report = [], down = new Map(), DAY = 864e5;
/** Places from the map: Nominatim first because it answers, then whatever Overpass adds. A mirror that fails twice is left alone for the rest of the run. */
async function directory(c) {
  const found = { elements: [] }; let full = false;
  for (const u of nominatimUrls(c)) { const r = await net.get(u); if (r.ok) try { found.elements.push(...fromNominatim(JSON.parse(r.body)).elements); } catch { /* not JSON */ } else console.log(c.id, 'nominatim', r.error); }
  for (const m of MIRRORS) {
    if ((down.get(m) || 0) > 1) continue; const r = await over.get(m, { method: 'POST', body: 'data=' + encodeURIComponent(overpassQuery(c)), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
    try { if (!r.ok) throw new Error(r.error); const j = JSON.parse(r.body); if (j.remark) throw new Error(j.remark); found.elements.push(...j.elements); down.set(m, 0); full = true; break; } catch (e) { down.set(m, (down.get(m) || 0) + 1); console.log(c.id, new URL(m).host, e.message.slice(0, 80)); }
  }
  return { found: places(found), full };
}
// The city that has waited longest goes first, so a run that is cut short does not always skip the same ones.
const age = c => read(c.id + '.json')?.updated || ''; wanted.sort((x, y) => (age(x) < age(y) ? -1 : age(x) > age(y) ? 1 : 0));
for (const c of wanted) {
  if (Date.now() > until) break; const old = read(c.id + '.json'), recent = old?.directory && Date.now() - Date.parse(old.directory) < 6.5 * DAY; let list = old?.sources || [], directoryAt = old?.directory;
  // Without an answer from Overpass the list is only added to, and tomorrow's run asks again.
  if (!recent) { const { found, full } = await directory(c), ids = new Set(found.map(p => p.id)); if (found.length) list = full ? found : [...found, ...list.filter(p => !ids.has(p.id))].sort((x, y) => x.name.localeCompare(y.name)); if (full) directoryAt = new Date().toISOString().slice(0, 16) + 'Z'; }
  list = withSites(list.filter(p => !byNameOnly(p.name)), c.id); if (!list.length) { report.push(`${c.id}: no directory`); console.log(report.at(-1)); continue; }
  const today = toLocal(Date.now(), c.tz).slice(0, 10), win = { tz: c.tz, from: today, to: toLocal(Date.now() + a.ahead * 864e5, c.tz).slice(0, 10) };
  const withWeb = list.filter(p => p.web), byHost = new Map(); for (const p of withWeb) { const h = hostOf(p.web); if (!/facebook|instagram|google\./.test(h) && !byHost.has(h)) byHost.set(h, p); }
  const got = await pool([...byHost.values()], 8, async p => ({ p, r: await site(p, win, siteOf(c.id, p.web)).catch(e => ({ status: 'error', why: e.message, events: [] })) }), until);
  const events = [], ok = new Set(); for (const x of got.results) if (x) { console.log(`  ${c.id} ${hostOf(x.p.web)} ${x.r.status} ${x.r.feeds || 0} feeds, ${x.r.events.length} dates${x.r.why ? ` (${x.r.why})` : ''}${!x.r.events.length && x.r.hints ? ` [${x.r.hints}]` : ''}`); x.p.status = x.r.status; x.p.events = x.r.events.length + (x.r.fairs?.length || 0); events.push(...x.r.events, ...(x.r.fairs || [])); for (const f of x.r.fairs || []) console.log(`  festival: ${c.id}, ${f.source}: ${f.title}, ${f.start} to ${f.end}, ${f.url}`); if ((x.r.status === 'ok' && !x.r.kept) || x.r.status === 'pupils') ok.add(x.p.name); for (const n of x.r.also || []) ok.add(n); }
  // A site that did not answer today keeps the events it had, so one bad night does not empty the calendar.
  for (const e of sortAgain(old?.events || [])) if (!ok.has(e.source) && !byNameOnly(e.source) && e.start.slice(0, 10) >= today) events.push(e);
  const soon = toLocal(Date.now() + 45 * DAY, c.tz).slice(0, 10), stamp = new Date().toISOString().slice(0, 16) + 'Z', month = stamp.slice(0, 8) + '01T00:00Z';
  // Services and weekly activities repeat, so six weeks ahead is enough for them. Events are kept as far as they are known.
  const final = sortDays(oneParade(withoutTwins(oncePerHour(dedupe(classify(dedupe(plausible(events)))))))).filter(e => e.kind === 'event' || e.start.slice(0, 10) <= soon).map(e => ({ ...e, about: e.about.slice(0, 260) })).slice(0, 3000);
  write(c.id + '.json', JSON.stringify({ city: c.id, updated: stamp, directory: directoryAt, tz: c.tz, sources: list, events: final }) + '\n'); // The time stamp inside the calendars moves once a month, so that a day without news leaves the files as they are.
  const ics = (f, l) => write(f, toIcs(l, { name: `Greek events: ${c.en}`, tz: c.tz, stamp: month })); ics(c.id + '.ics', final.filter(e => e.kind !== 'regular' && e.kind !== 'day')); ics(c.id + '-events.ics', final.filter(e => e.kind === 'event'));
  report.push(`${c.id}: ${list.length} places, ${byHost.size} sites, ${ok.size} answered, ${final.length} dates (${final.filter(e => e.kind === 'event').length} events)`); console.log(report.at(-1)); if (process.env.GITHUB_ACTIONS) console.log('::notice title=greek-events::' + report.at(-1));
}
for (const c of CITIES) { const d = read(c.id + '.json'); if (d) index.push({ id: c.id, updated: d.updated, sources: d.sources.length, events: d.events.length, kinds: tally(d.events) }); }
if (!index.length) process.exit(1); write('index.json', JSON.stringify(index) + '\n');
// Festivals, parades, dances and shows of all cities in one file, for people who travel or have not chosen a city.
{ const all = everywhere(CITIES.map(c => ({ id: c.id, tz: c.tz, events: read(c.id + '.json')?.events || [] }))); write('everywhere.json', JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', events: all }) + '\n'); write('everywhere.ics', toIcs(all.map(e => ({ ...e, title: `${CITIES.find(c => c.id === e.city).en}: ${e.title}` })), { name: 'Greek festivals, parades and dances', tz: 'UTC', stamp: new Date().toISOString().slice(0, 8) + '01T00:00Z' })); console.log(`everywhere: ${all.length} events, ${JSON.stringify(count(all))}`); }
