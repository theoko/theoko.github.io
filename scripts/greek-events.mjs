#!/usr/bin/env node
// For each city: ask OpenStreetMap for Greek community places, visit the ones with a website, and collect the events they publish as schema.org data or calendar feeds.
// Reads robots.txt first, asks each site for at most a few pages at one request a second, and refuses addresses that are not on the public web.
// Usage: node scripts/greek-events.mjs [--city boston,chicago] [--minutes 20] [--out data/greek-events]
import fs from 'node:fs'; import path from 'node:path'; import dns from 'node:dns/promises'; import { parseArgs } from 'node:util';
import { Net, pool } from './lib/net.mjs'; import { checkUrl, isPrivateAddress } from '../argus/guard.js';
import { CITIES, MIRRORS, overpassQuery, places } from '../greek-events/cities.js'; import { discover, dedupe, icsEvents, jsonLdEvents, robotsAllows, toIcs, toLocal } from '../greek-events/extract.js';
const { values: a } = parseArgs({ options: { city: { type: 'string' }, minutes: { type: 'string', default: '20' }, out: { type: 'string', default: 'data/greek-events' }, ahead: { type: 'string', default: '150' } } });
const AGENT = 'GreekCommunityEvents', net = new Net({ ua: `${AGENT}/1.0`, perSec: { 'overpass.kumi.systems': 0.3, 'overpass-api.de': 0.2, 'calendar.google.com': 3 }, retries: 1, timeout: 25000 }), over = new Net({ ua: `${AGENT}/1.0`, defaultPerSec: 0.25, retries: 2, timeout: 120000 });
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

async function site(p, win) {
  const origin = new URL(p.web).origin, rob = await safeGet(origin + '/robots.txt', { maxBytes: 5e5, retries: 0 }), txt = rob.ok && !/<html/i.test(rob.body) ? rob.body : ''; if (!rob.ok && rob.error === 'network') return { status: 'unreachable', events: [] };
  const may = u => { const x = new URL(u); return x.origin !== origin && x.hostname === 'calendar.google.com' ? true : robotsAllows(txt, AGENT, x.pathname + x.search); };
  if (!may(p.web)) return { status: 'robots', events: [] };
  const home = await safeGet(p.web, { maxBytes: 4e6 }); if (!home.ok) return { status: home.error || 'error', events: [] };
  const base = home.url || p.web, events = [], feeds = new Set(), seen = new Set([base]), queue = [], opt = { ...win, source: p.name };
  const look = (html, page) => { events.push(...jsonLdEvents(html, { ...opt, page })); const d = discover(html, page); d.feeds.forEach(f => feeds.add(f)); for (const u of d.pages) if (!seen.has(u)) { seen.add(u); queue.push(u); } };
  look(home.body, base);
  for (let n = 0; n < 5 && queue.length && Date.now() < until; n++) { const u = queue.shift(); if (!may(u)) continue; const r = await safeGet(u, { maxBytes: 4e6, retries: 0 }); if (r.ok && /html/i.test(r.type || 'html')) look(r.body, r.url || u); }
  let used = 0; for (const f of [...feeds].slice(0, 6)) { if (!may(f)) continue; const r = await safeGet(f, { maxBytes: 12e6, retries: 0 }); if (r.ok && /BEGIN:VCALENDAR/.test(r.body.slice(0, 2000))) { used++; try { events.push(...icsEvents(r.body, { ...opt, page: p.web })); } catch (e) { console.log('feed', p.name, e.message); } } }
  return { status: 'ok', events, feeds: used };
}

const index = [], report = [];
for (const c of wanted) {
  const old = read(c.id + '.json'); let src = null;
  if (Date.now() < until) for (const m of MIRRORS) { const r = await over.get(m, { method: 'POST', body: 'data=' + encodeURIComponent(overpassQuery(c)), headers: { 'content-type': 'application/x-www-form-urlencoded' } }); if (r.ok) { try { const l = places(JSON.parse(r.body)); if (l.length) { src = l; break; } } catch { /* the mirror answered with a page */ } } else console.log(c.id, new URL(m).host, r.error); }
  const list = src || old?.sources; if (!list) { report.push(`${c.id}: no directory`); continue; }
  const today = toLocal(Date.now(), c.tz).slice(0, 10), win = { tz: c.tz, from: today, to: toLocal(Date.now() + a.ahead * 864e5, c.tz).slice(0, 10) };
  const withWeb = list.filter(p => p.web), byHost = new Map(); for (const p of withWeb) { const h = new URL(p.web).hostname; if (!/facebook|instagram|google\./.test(h) && !byHost.has(h)) byHost.set(h, p); }
  const got = await pool([...byHost.values()], 8, async p => ({ p, r: await site(p, win).catch(e => ({ status: 'error', why: e.message, events: [] })) }), until);
  const events = [], ok = new Set(); for (const x of got.results) if (x) { x.p.status = x.r.status; x.p.events = x.r.events.length; events.push(...x.r.events); if (x.r.status === 'ok') ok.add(x.p.name); }
  // A site that did not answer today keeps the events it had, so one bad night does not empty the calendar.
  for (const e of old?.events || []) if (!ok.has(e.source) && e.start.slice(0, 10) >= today) events.push(e);
  const final = dedupe(events).slice(0, 1500), stamp = new Date().toISOString().slice(0, 16) + 'Z';
  write(c.id + '.json', JSON.stringify({ city: c.id, updated: stamp, tz: c.tz, sources: list, events: final }) + '\n'); write(c.id + '.ics', toIcs(final, { name: `Greek events: ${c.en}`, tz: c.tz, stamp })); write(c.id + '-events.ics', toIcs(final.filter(e => e.kind === 'event'), { name: `Greek events: ${c.en}`, tz: c.tz, stamp }));
  report.push(`${c.id}: ${list.length} places, ${byHost.size} sites, ${ok.size} answered, ${final.length} dates (${final.filter(e => e.kind === 'event').length} events)`); console.log(report.at(-1)); if (process.env.GITHUB_ACTIONS) console.log('::notice title=greek-events::' + report.at(-1));
}
for (const c of CITIES) { const d = read(c.id + '.json'); if (d) index.push({ id: c.id, updated: d.updated, sources: d.sources.length, events: d.events.length }); }
write('index.json', JSON.stringify(index) + '\n'); if (!index.length) process.exit(1);
