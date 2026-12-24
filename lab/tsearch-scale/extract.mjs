#!/usr/bin/env node
// Lines of a Wikimedia search-index dump (cirrus_search_index) on the way in, one short record for each article on the way out: title, opening text, links, other names, Wikidata item, standing.
// Usage: curl … | lbzip2 -dc | node extract.mjs > part.ndjson
import readline from 'node:readline'; import { tidy } from '../../tsearch/text.js'; import { REDIRECT } from './source.mjs'; import { otherNames } from '../../tsearch/names.js';
const cut = s => { if (s.length <= 720) return s; const x = s.slice(0, 720), i = Math.max(x.lastIndexOf('. '), x.lastIndexOf('; ')); return i > 300 ? x.slice(0, i + 1) : x.replace(/\s+\S*$/, '') + '…'; }, SPACE = /^[A-Za-z_ ]{2,20}:(?=\S)/, SKIP = /\(disambiguation\)|\(αποσαφήνιση\)/i;
const stats = { lines: 0, pages: 0, links: 0, short: 0, redirects: 0, keys: null }; let out = [];
for await (const line of readline.createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  if (!line) continue; stats.lines++; let d; try { d = JSON.parse(line); } catch { stats.bad = (stats.bad || 0) + 1; continue; } if (d.index && !d.title) continue; d = d._source || d.source || d; stats.keys ||= Object.keys(d).join(',').slice(0, 900);
  // The dump has a line for each redirect as well. Many have a text of their own, which only says that they are one.
  if (d.namespace !== 0 || !d.title || SKIP.test(d.title)) continue; if (/^\s*#[^\s\[:]+\s*:?\s*\[\[/.test((d.source_text || '').slice(0, 200)) || REDIRECT.test((d.opening_text || d.text || '').slice(0, 1000))) { stats.redirects++; continue; } const b = cut(tidy((d.opening_text || d.text || '').slice(0, 3000).replace(/\s*\([^()]*\)/g, x => (/listen|pronounced|\/.*\/|IPA/.test(x) ? '' : x)))); if (b.length < 60) { stats.short++; if (stats.short < 6) (stats.why ||= []).push([d.title, (d.opening_text || '').length, (d.text || '').length]); continue; }
  // Links to other spaces of the wiki are left out. Of a very long list every n-th is kept, so that one page does not outweigh a hundred.
  let to = (d.outgoing_link || []).filter(x => !SPACE.test(x)).map(x => x.replace(/_/g, ' ')); if (to.length > 48) { const step = to.length / 48; to = Array.from({ length: 48 }, (_, i) => to[Math.floor(i * step)]); }
  const also = otherNames(d.title, (d.redirect || []).filter(r => !r.namespace).map(r => r.title)).slice(0, 8), item = Number(String(d.wikibase_item || '').slice(1)) || 0, known = Math.sqrt((d.popularity_score || 1e-10) * (1 + (d.incoming_links || 0)));
  stats.pages++; stats.links += to.length; out.push(JSON.stringify([d.title, b, item, known, to, also])); if (out.length === 500) { if (!process.stdout.write(out.join('\n') + '\n')) await new Promise(r => process.stdout.once('drain', r)); out = []; }
}
if (out.length) process.stdout.write(out.join('\n') + '\n'); stats.seconds = Math.round(process.uptime()); console.error(JSON.stringify(stats));
