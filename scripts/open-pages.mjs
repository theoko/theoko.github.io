#!/usr/bin/env node
// Opens every page of the site in Chrome, with the data that is in the folder, and follows the links inside each app. A page fails when a script throws, when a file of the site is missing,
// when it stays empty, when it shows a word that only a mistake writes, such as NaN, or when it is wider than the screen of a phone. Chrome is kept away from every other server, so what a page loads live is not judged.
// The refresh of the data runs it before it saves: with a broken page the old data stays, and a page that is only odd turns the run red.
// Usage: node scripts/open-pages.mjs [path ...] or --apps [path ...], which also follows the links inside each of these apps   CHROME=/path/to/chrome when it is not found by itself. It needs Node 22, and nothing to install.
import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';

export const PAGES = ['/', '/stock-trends/', '/0dte/', '/greek-events/', '/dev-env-ai/', '/tsearch/', '/getmycoat/', '/argus/', '/filing-search/', '/greece-news-sites/', '/supportbot/', '/teddyos/'];
/** Pages of an app that stand in a file of their own and that no link with a # leads to. The invitation is that of a made-up dance. */
export const MORE = ['/greek-events/announce.html', '/greek-events/invite.html#MR9ib3N0b24fRXhhbXBsZSBkYW5jZR8fHx8yMDk5MDEwMg', '/greece-news-sites/tell.html?place=Volos&about=Culture', '/greece-news-sites/message.html', '/supportbot/#side'];
const TABS = 4, EACH = 100, LONGEST = 15000, STILL = 700, PHONE = 390;
/** Words that only a mistake writes, each with what stands around it. */
export function slips(text) { return [...text.matchAll(/\bNaN\b|\bundefined\b|\[object \w+\]|\bInvalid Date\b|\bInfinity\b/g)].map(m => text.slice(Math.max(0, m.index - 40), m.index + 50).replace(/\s+/g, ' ').trim()); }
/** What is wrong with a page that was opened: `broken` for what should not be published, `odd` for the rest. `wide` is by how many pixels it is wider than a phone. */
export function faults({ text, errors = [], missing = [], wide = 0, least = 80 }) { const n = text.trim().length; return { broken: [...errors.map(e => `a script threw: ${e}`), ...[...new Set(missing)].map(m => `missing: ${m}`), ...(n < least ? [`only ${n} characters of text`] : [])], odd: [...slips(text).map(s => `it says “${s}”`), ...(wide > 1 ? [`${wide} px wider than a phone of ${PHONE} px`] : [])] }; }
/** The large index of tSearch stands on the same host and comes from a repository of its own, so its files are not in this folder. */
export const elsewhere = path => path.startsWith('/tsearch-index/');
/** Files that a page shows when they are there and does without when they are not, so that a new collector can bring its first ones. */
export const optional = path => /^\/data\/(market|contracts)\//.test(path);
/** The pages inside the same app that a page links to. */
export const inside = (links, at) => { const a = new URL(at); return [...new Set(links)].filter(l => { try { const u = new URL(l); return u.origin === a.origin && u.pathname === a.pathname && u.hash.length > 1; } catch { return false; } }); };

const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
function serve(root) {
  const s = http.createServer((q, r) => { let p = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))); try { if (fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); const body = fs.readFileSync(p); r.writeHead(200, { 'content-type': TYPE[path.extname(p)] || 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end('not found'); } });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}
const found = () => [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));

/** Tries something that sometimes hangs, such as the start of Chrome on a busy machine, up to `times` times. The last error is thrown. */
export async function again(run, times = 3, tell = () => {}) { for (let i = 1; ; i++) try { return await run(i); } catch (e) { if (i >= times) throw e; tell(`${e.message} Try ${i + 1} of ${times}.`); } }

/** A page that hangs fails after a minute, so that it does not hold up the data of the others. */
export const soon = (job, ms = 60000) => { let t; return Promise.race([job, new Promise((_, no) => { t = setTimeout(() => no(new Error(`No answer from the page for ${ms / 1000} seconds.`)), ms); })]).finally(() => clearTimeout(t)); };

/** Chrome's own debugging protocol over one WebSocket. */
async function browser() {
  const bin = found(); if (!bin) throw new Error('No Chrome here. Set CHROME to its path.'); return again(() => start(bin), 3, m => console.log(m));
}
async function start(bin, ms = 30000) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'open-pages-'));
  const p = spawn(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--window-size=1280,900', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--no-proxy-server', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const clean = () => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10 }); } catch { /* the folder is in the temporary files */ } }, gone = () => { p.removeAllListeners('exit'); if (p.exitCode !== null || p.signalCode) return clean(); p.on('exit', clean); p.kill('SIGKILL'); };
  const url = await new Promise((ok, no) => { let t = ''; p.stderr.on('data', d => { t += d; const m = /DevTools listening on (ws:\S+)/.exec(t); if (m) ok(m[1]); }); p.on('exit', c => no(new Error(`Chrome stopped with ${c}: ${t.slice(-300)}`))); setTimeout(() => no(new Error('Chrome does not answer.')), ms).unref(); }).catch(e => { gone(); throw e; });
  const ws = new WebSocket(url), wait = new Map(), hear = new Map(); let n = 0; await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('Chrome does not answer.')); }).catch(e => { gone(); throw e; });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); return m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } hear.get(m.sessionId)?.(m.method, m.params); };
  // A browser that is gone answers nothing any more, and nobody should wait for it.
  let dead = false; ws.onclose = () => { dead = true; for (const w of wait.values()) w.no(new Error('Chrome is gone.')); wait.clear(); };
  const send = (method, params = {}, sessionId) => dead ? Promise.reject(new Error('Chrome is gone.')) : new Promise((ok, no) => { wait.set(++n, { ok, no }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
  return { send, hear, close: () => new Promise(ok => { const end = () => { clean(); ok(); }; p.removeAllListeners('exit'); if (p.exitCode !== null || p.signalCode) return end(); const t = setTimeout(() => p.kill('SIGKILL'), 5000); p.on('exit', () => { clearTimeout(t); end(); }); ws.close(); p.kill(); }) };
}
/** One page in a window of its own, so that nothing an earlier page kept is there. */
async function look(b, url, origin) {
  const { browserContextId } = await b.send('Target.createBrowserContext'), { targetId } = await b.send('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true }), cdp = (m, p) => b.send(m, p, sessionId);
  const errors = [], missing = [], going = new Set(); let last = Date.now();
  b.hear.set(sessionId, (m, p) => {
    if (m === 'Runtime.exceptionThrown') errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 2).join(' ').slice(0, 300));
    else if (m === 'Network.requestWillBeSent') { going.add(p.requestId); last = Date.now(); } else if (m === 'Network.loadingFinished' || m === 'Network.loadingFailed') { going.delete(p.requestId); last = Date.now(); }
    else if (m === 'Network.responseReceived' && p.response.status >= 400 && p.response.url.startsWith(origin) && !elsewhere(p.response.url.slice(origin.length)) && !optional(p.response.url.slice(origin.length))) missing.push(p.response.url.slice(origin.length));
  });
  try {
    await Promise.all([cdp('Runtime.enable'), cdp('Network.enable'), cdp('Page.enable')]); await cdp('Page.navigate', { url });
    const read = async code => (await cdp('Runtime.evaluate', { expression: code, returnByValue: true })).result.value, from = Date.now(); let text = '', same = Date.now();
    while (Date.now() - from < LONGEST) { await new Promise(r => setTimeout(r, 150)); const t = await read('document.body?.innerText || ""') || ''; if (t !== text) { text = t; same = Date.now(); } if (text && !going.size && Date.now() - last > STILL && Date.now() - same > STILL) break; }
    const links = await read('[...document.querySelectorAll("a[href]")].map(a => a.href)') || []; await cdp('Emulation.setDeviceMetricsOverride', { width: PHONE, height: 844, deviceScaleFactor: 1, mobile: false }); await new Promise(r => setTimeout(r, 350));
    return { url, text, errors, missing, links, wide: await read(`document.documentElement.scrollWidth - ${PHONE}`) };
  } finally { b.hear.delete(sessionId); await b.send('Target.disposeBrowserContext', { browserContextId }); }
}

async function main(args) {
  const whole = args[0] === '--apps', asked = whole ? args.slice(1) : args, root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), s = await serve(root), origin = `http://127.0.0.1:${s.address().port}`, b = await browser(), todo = [...(asked.length ? asked : PAGES).map(p => ({ url: origin + p, deep: whole || !asked.length })), ...(asked.length ? [] : MORE).map(p => ({ url: origin + p, deep: false }))], seen = new Set(todo.map(t => t.url)), count = {}, broken = [], odd = []; let busy = 0, done = 0;
  try {
    await Promise.all(Array.from({ length: TABS }, async () => {
      while (todo.length || busy) {
        const t = todo.shift(); if (!t) { await new Promise(r => setTimeout(r, 100)); continue; } busy++;
        try {
          const r = await soon(look(b, t.url, origin)), f = faults(r), at = t.url.slice(origin.length); if (!t.second && f.broken.length + f.odd.length) { todo.push({ ...t, second: true }); console.log(`once more ${at}: ${[...f.broken, ...f.odd].join('; ')}`); continue; } const say = l => l.map(x => `${at}: ${x}`); done++; broken.push(...say(f.broken)); odd.push(...say(f.odd)); console.log([`${f.broken.length ? 'FAIL' : f.odd.length ? 'ODD ' : 'ok  '} ${at} (${r.text.length.toLocaleString('en-US')} characters)`, ...f.broken, ...f.odd].join('\n     '));
          const app = new URL(t.url).pathname; if (t.deep) for (const l of inside(r.links, t.url)) if (!seen.has(l) && (count[app] = (count[app] || 0) + 1) <= EACH) { seen.add(l); todo.push({ url: l, deep: false }); }
        } catch (e) { if (!t.second) { todo.push({ ...t, second: true }); console.log(`once more ${t.url.slice(origin.length)}: ${e.message}`); continue; } broken.push(`${t.url.slice(origin.length)}: ${e.message}`); console.log(`FAIL ${t.url.slice(origin.length)}: ${e.message}`); } finally { busy--; }
      }
    }));
  } finally { await b.close(); s.close(); s.closeAllConnections(); }
  console.log(`${done} pages opened. Broken: ${broken.length}. Odd: ${odd.length}.`);
  if (process.env.GITHUB_ACTIONS) { for (const x of broken) console.log(`::error title=A page is broken::${x}`); for (const x of odd) console.log(`::error title=A page is odd::${x}`); }
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `broken=${broken.length > 0}\n`);
  return broken.length + odd.length;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) process.exitCode = await main(process.argv.slice(2)) ? 1 : 0;
