// Temporary: runs the changed collector for one city next to the published data and prints what is new. Nothing is saved.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const city = process.argv[2], out = '/tmp/out'; fs.cpSync('data/greek-events', out, { recursive: true }); const old = JSON.parse(fs.readFileSync(`${out}/${city}.json`));
let log = ''; try { log = execFileSync('node', ['--no-warnings', 'tools/t/scripts/greek-events.mjs', '--city', city, '--minutes', '9', '--out', out], { maxBuffer: 1e8 }).toString(); } catch (e) { log = 'FAILED ' + e.message + '\n' + e.stdout; }
const now = JSON.parse(fs.readFileSync(`${out}/${city}.json`)), by = d => { const m = new Map(); for (const e of d.events) m.set(e.source, [...(m.get(e.source) || []), e]); return m; }, a = by(old), b = by(now), k = d => ['event', 'service', 'regular'].map(x => d.events.filter(e => e.kind === x).length).join('/');
console.log(`=== ${city} before ${k(old)} after ${k(now)}`);
for (const [s, l] of b) { const was = a.get(s)?.length || 0; if (!was || l.length > was * 1.5) { console.log(`++ ${s}: ${was} -> ${l.length}`); for (const e of l.slice(0, 14)) console.log(`   ${e.start}${e.end ? '-' + e.end.slice(11) : ''} ${e.kind[0]} | ${e.title.slice(0, 120)}${e.about ? ' | ' + e.about.slice(0, 80) : ''}`); } }
for (const [s, l] of a) { const n = b.get(s)?.length || 0; if (n < l.length * 0.8) console.log(`-- ${s}: ${l.length} -> ${n}`); }
console.log(log.split('\n').filter(x => / 0 dates|feed |FAILED|not_a|too_big/.test(x)).join('\n'));
