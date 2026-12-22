// Runs the collector of the yields once and prints a summary and its file, to look at before it is used.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const say = (...a) => console.log('##', ...a); for (const u of ['https://api.bls.gov/robots.txt', 'https://home.treasury.gov/robots.txt']) { const r = await fetch(u); say(u, r.status, (await r.text()).slice(0, 200).replace(/\s+/g, ' ')); }
try { say(execFileSync('node', ['scripts/rates.mjs', '--out', 'work/rates'], { encoding: 'utf8' }).replace(/\n/g, ' | ')); } catch (e) { say('failed', e.stdout); }
const s = fs.readFileSync('work/rates/index.json', 'utf8'); say(s.length); for (let i = 0; i < s.length; i += 900) say('F', s.slice(i, i + 900));
