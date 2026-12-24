#!/usr/bin/env node
// Makes a new project on Windows with every framework of Dev Env AI, with the commands that the page shows, starts it and asks its address for an answer. try-start.mjs does the same on Linux and on a Mac.
// Usage: node scripts/try-start-win.mjs [node|python|other|a framework ...]   It removes and installs programs, so it runs only on a Windows of GitHub Actions, which is thrown away afterwards. It accepts no terms: a package that asks a person for that is reported, and its frameworks are left out.
import fs from 'node:fs'; import net from 'node:net'; import os from 'node:os'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
import { STACKS } from '../dev-env-ai/registry.js'; import { plan, script } from '../dev-env-ai/planner.js'; import { begin, typing } from '../dev-env-ai/start.js'; import { STOP } from '../dev-env-ai/follow.js';
/** A name with spaces, such as Ruby on Rails, can be said with one of its short words. */
const full = n => (['node', 'python', 'other'].includes(n) ? n : STACKS.find(s => s.name === n || s.words.includes(n.toLowerCase()))?.name || n);
const want = process.argv.slice(2).map(full), groupOf = s => (['node', 'python'].includes(s.tools[0]) ? s.tools[0] : 'other'), stacks = STACKS.filter(s => !want.length || want.includes(s.name) || want.includes(groupOf(s)));
if (!stacks.length) { console.error('Usage: node scripts/try-start-win.mjs [node|python|other|a framework ...]'); process.exit(2); }
if (!process.env.GITHUB_ACTIONS || process.platform !== 'win32') { console.error('This removes and installs programs. It runs only on a Windows of GitHub Actions.'); process.exit(2); }

// Large programs and database servers that the first start does not need, as in try-start.mjs, and what stands in for the start where a window would open or a server is missing.
const LEAVE = ['androidstudio', 'mongodb', 'mysql', 'postgres'], PROOF = { Electron: 'npm run package', 'Browser extension': 'npm run build', Tauri: "npm run tauri build '--' --no-bundle", 'MERN stack, the server': 'node --check server.js', ...Object.fromEntries([['discord.js', 'node discord-bot.js'], ['discord.py', 'python discord_bot.py'], ['grammY', 'node telegram-bot.js'], ['python-telegram-bot', 'python telegram_bot.py']].map(([name, run]) => [name, `$said = ${run}; $said; if ("$said" -notmatch 'No token yet') { exit 1 }`])) };
const dir = fs.mkdtempSync(path.join(os.homedir(), 'start-')), sleep = ms => new Promise(ok => setTimeout(ok, ms)), tail = (s, n = 25) => s.replace(/\x1b\[[\d;?]*[A-Za-z]/g, '').split(/[\r\n]+/).filter(l => !/^\s+(from )?\S.*:\d+:in\b/.test(l)).filter(l => /[\p{L}\p{N}]/u.test(l)).slice(-n).join('\n'), SHELL = ['-NoProfile', '-ExecutionPolicy', 'Bypass']; let calls = 0, failed = 0;
/** The output goes to a file, because a program that an installer leaves running would keep a pipe open. */
const run = (args, { minutes = 10, ...o } = {}) => { const said = path.join(dir, `said-${++calls}.txt`), fd = fs.openSync(said, 'w'); let r; try { r = spawnSync('powershell', [...SHELL, ...args], { timeout: minutes * 60e3, killSignal: 'SIGKILL', ...o, stdio: ['ignore', fd, fd] }); } finally { fs.closeSync(fd); } return { good: r.status === 0, late: r.error?.code === 'ETIMEDOUT', out: fs.readFileSync(said, 'utf8') }; };
const ps = (text, o) => run(['-Command', text], o);
/** What a new terminal would have, without the Node.js that runs this file. */
const env = () => { const e = { ...process.env, npm_config_yes: 'true', NG_CLI_ANALYTICS: 'false' }; for (const k of Object.keys(e)) if (/^(path|npm_config_prefix)$|^JAVA_HOME/i.test(k)) delete e[k]; return { ...e, Path: ps('[Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")').out.trim() }; };
const file = (name, text) => { const f = path.join(dir, name.replace(/\W/g, '-') + '.ps1'); fs.writeFileSync(f, '\ufeff' + text); return f; }, lines = l => ['$ErrorActionPreference = "Stop"', ...l.flatMap(c => [c, STOP])].join('\r\n') + '\r\n';
const does = (name, text, cwd, minutes) => run(['-File', file(name, text)], { cwd, env: env(), minutes });
const taken = async at => { const { hostname, port } = new URL(at); for (const host of [hostname, '127.0.0.1', '::1']) if (await new Promise(ok => { const s = net.connect({ host, port: +port }); s.on('connect', () => { s.destroy(); ok(true); }); s.on('error', () => ok(false)); })) return true; return false; };
/** Starts a file, waits for its address, and stops it with everything it started. */
async function answers(f, cwd, at, minutes) {
  if (await taken(at)) return { status: 0, out: 'Something else is at this address already.', over: null };
  let out = '', over = null; const p = spawn('powershell', [...SHELL, '-File', f], { cwd, env: env(), stdio: ['ignore', 'pipe', 'pipe'] }); p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('exit', c => { over = c ?? 1; });
  const until = Date.now() + minutes * 60e3; let status = 0, why = ''; while ((!status || status > 499) && over === null && Date.now() < until) { await sleep(1500); for (const host of ['localhost', '127.0.0.1', '[::1]']) try { const r = await fetch(Object.assign(new URL(at), { hostname: host }), { signal: AbortSignal.timeout(60e3) }); status = r.status; await r.text(); if (status < 500) break; } catch (e) { why += why.length < 600 ? ` ${host}: ${e.cause?.code || e.cause?.message || e.name}` : ''; } }
  if (!status) out += `\nThe first tries:${why}`; const ended = over; spawnSync('taskkill', ['/T', '/F', '/PID', String(p.pid)]); await sleep(1500);
  // Some servers go on without the one that started them. Whoever still listens there is stopped too.
  ps(`Get-NetTCPConnection -State Listen -LocalPort ${new URL(at).port} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }`); return { status, out, over: ended };
}

const plans = stacks.map(s => { const tools = s.tools.filter(t => !LEAVE.includes(t)), { project, starts, asks } = begin([s], tools); return { s, project, p: plan({ tools, project, begin: starts, asks }, 'win') }; });
// An empty computer: what GitHub put on it and these plans install goes first, and the Path becomes the one of a new Windows.
const ids = [...new Set(plans.flatMap(x => x.p.steps).flatMap(s => s.commands || []).map(c => /--exact --id (\S+)/.exec(c)?.[1]).filter(Boolean))], root = process.env.SystemRoot, keep = [`${root}\\system32`, root, `${root}\\System32\\Wbem`, `${root}\\System32\\WindowsPowerShell\\v1.0\\`, `${root}\\System32\\OpenSSH\\`].join(';');
for (const id of ids) { const r = ps(`winget list --source winget --exact --id ${id} --disable-interactivity | Out-Null; if (-not $LASTEXITCODE) { winget uninstall --source winget --exact --id ${id} --silent --disable-interactivity | Out-Null; "${id} was here, taking it away gave $LASTEXITCODE" }`); if (r.out.trim()) console.log(tail(r.out, 2)); }
ps(`[Environment]::SetEnvironmentVariable('Path', '${keep}', 'Machine'); [Environment]::SetEnvironmentVariable('Path', '${process.env.LOCALAPPDATA}\\Microsoft\\WindowsApps', 'User')`);

let left = 0; for (const { s, project, p } of plans) {
  const hand = p.steps.filter(x => !x.commands); if (hand.length) { left++; console.log(`left ${s.name}: the page says to install ${hand.map(x => x.name).join(' and ')} by hand`); continue; }
  const began = Date.now(), cwd = path.join(dir, s.name.replace(/\W/g, '-')); fs.mkdirSync(cwd);
  const say = (good, what, out) => { console.log(`${good ? 'ok  ' : 'FAIL'} ${what} (${Math.round((Date.now() - began) / 1000)} s)`); if (good) return; failed++; console.log(tail(out)); console.log(`::error title=${s.name} on Windows::${what}. ${tail(out, 6).replace(/\n/g, ' | ').slice(0, 900)}`); };
  const tool = does(s.name + ' tools', script({ ...p, project: [], begin: [] }), cwd, 30); if (!tool.good) { if (/accept the agreements before installing/i.test(tool.out)) { left++; console.log(`left ${s.name}: one of its tools asks a person to accept its terms`); } else say(false, `${s.name}: ${tool.late ? 'the tools took more than 30 minutes' : 'the tools did not install'}`, tool.out); continue; }
  const made = does(s.name + ' make', lines(p.project), cwd, 15); if (!made.good) { say(false, `${s.name}: ${made.late ? 'nothing happened any more while it was made' : 'the project was not made'}`, made.out); continue; }
  const venv = project.includes('VENV') ? ['.venv\\Scripts\\Activate.ps1'] : [];
  for (const x of p.begin) {
    const name = s.name + (x.part ? `, ${x.part}` : ''), l = typing(x, 'win'); if (x.file) fs.writeFileSync(path.join(cwd, x.file.path), x.file.text);
    if (PROOF[name]) { const r = does(name + ' proof', lines([...venv, ...l.slice(0, -1), PROOF[name]]), cwd, 20); say(r.good, `${name}: ${PROOF[name]}`, r.out); continue; }
    const r = await answers(file(name + ' start', lines([...venv, ...l])), cwd, x.at, 5), good = (r.status >= 200 && r.status < 400) || (r.status === 404 && s.name === 'Symfony'); say(good, `${name}: ${r.status ? `${x.at} answers ${r.status}` : r.over === null ? `${x.at} does not answer` : `it stopped by itself with ${r.over}`}`, r.out);
  }
}
console.log(`${stacks.length} frameworks on Windows, ${failed} failed, ${left} left out.`); process.exit(failed ? 1 : 0);
