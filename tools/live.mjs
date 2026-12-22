// Two questions for the runner, which can reach what the page asks: what holds up the map, and what Expected Move says about the real prices.
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises';
const { chromium } = createRequire(process.cwd() + '/work/x.js')('playwright-core'), say = (...a) => console.log('##', ...a), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2' };
http.createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const b = await readFile('.' + p); r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8300);
const b = await chromium.launch({ channel: 'chrome' }), U = 'http://localhost:8300/';
for (const gl of ['as is', 'no card', 'as is', 'no card']) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await c.newPage(), s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval', { interval: 1000 });
  if (gl === 'no card') await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.addInitScript(() => { window.__l = []; new PerformanceObserver(e => e.getEntries().forEach(x => window.__l.push([Math.round(x.startTime), Math.round(x.duration)]))).observe({ type: 'longtask', buffered: true }); });
  await s.send('Profiler.start'); await p.goto(U + 'tsearch/graph.html', { waitUntil: 'commit' }); await p.waitForTimeout(9000); const { profile } = await s.send('Profiler.stop'), l = await p.evaluate(() => window.__l), self = new Map(), by = new Map(profile.nodes.map(n => [n.id, n]));
  profile.samples.forEach((id, i) => { const n = by.get(id).callFrame, k = `${n.functionName || '-'} ${n.url.split('/').pop()}:${n.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (profile.timeDeltas[i] || 0) / 1000); });
  say('map', gl, 'block', l.reduce((a, x) => a + Math.max(0, x[1] - 50), 0), 'under', await p.evaluate(() => !!document.querySelector('.under')), JSON.stringify(l.filter(x => x[1] > 90))); say('  top', [...self].filter(x => !/idle|program/.test(x[0])).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => `${k} ${Math.round(v)}`).join(' | ')); await c.close();
}
for (const [mkt, span] of [['BTC', '1826'], ['ETH', '1826'], ['BTC', '60']]) {
  const c = await b.newContext({ viewport: { width: 1280, height: 1000 } }), p = await c.newPage(), bad = []; p.on('pageerror', e => bad.push(e.message)); await p.goto(U + '0dte/#moves'); await p.evaluate(([m, s]) => { document.querySelector('#span').value = s; document.querySelector('#source').value = m; document.querySelector('#source').onchange(); }, [mkt, span]);
  try { await p.waitForFunction(n => { const t = document.querySelector('#movesOut').textContent; return /It looks thirty/.test(t) && /(Is it the price|is missing)/.test(t) && +(/([\d,]+) sessions with/.exec(t)?.[1] || '0').replace(',', '') > n; }, span === '60' ? 20 : 900, { timeout: 170000 }); } catch (e) { bad.push(e.message.slice(0, 80)); }
  await p.waitForTimeout(1500); for (const x of (await p.innerText('#movesOut')).split('\n').filter(x => x.trim())) say(mkt, span, x); say('errors', JSON.stringify(bad)); await c.close();
}
await b.close(); process.exit(0);
