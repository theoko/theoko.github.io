// Opens the pages of this branch in a real Chrome, with the real GitHub behind them.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
http.createServer((q, s) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; try { const b = fs.readFileSync(path.join(process.cwd(), p)); s.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); s.end(b); } catch { s.statusCode = 404; s.end(); } }).listen(8200);
const { chromium } = createRequire(process.cwd() + '/work/x.js')('playwright-core'), say = (...a) => console.log('##', ...a), b = await chromium.launch({ channel: 'chrome' }), flat = s => s.replace(/\s*\n+\s*/g, ' | ');
for (const w of [1280, 390]) try {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage(), errs = []; p.setDefaultTimeout(20000); p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (/github(usercontent)?\.com/.test(r.url())) say('asked', r.status(), r.url().replace(/^https:\/\//, '').slice(0, 120)); });
  await p.goto('http://localhost:8200/dev-env-ai/?repo=theoko/theoko.github.io'); await p.waitForFunction(() => /git clone|GitHub/.test(document.querySelector('#out').innerText)); await p.waitForTimeout(800); say('repo', w, 'wide', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errs, flat(await p.locator('#out').innerText()).slice(0, 1200));
  await p.fill('#repo', 'theoko/no-such-project-here'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500); say('missing', w, flat(await p.locator('#out').innerText()).slice(0, 220), errs);
} catch (e) { say('FAILED', w, e.message.slice(0, 200)); }
await b.close(); process.exit(0);
