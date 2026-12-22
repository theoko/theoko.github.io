#!/usr/bin/env node
// Makes a new project with every framework of Dev Env AI the way the page says, starts it, and asks its address for an answer.
// Usage: node scripts/try-start.mjs linux|fedora|arch [node|python|other|a framework ...]   It installs things, so run it in a container only, as a person who may use sudo.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
import { STACKS } from '../dev-env-ai/registry.js'; import { plan, script } from '../dev-env-ai/planner.js'; import { begin, typing } from '../dev-env-ai/start.js'; import { isLinux } from '../dev-env-ai/linux.js';
const [system, ...want] = process.argv.slice(2), groupOf = s => (['node', 'python'].includes(s.tools[0]) ? s.tools[0] : 'other'), stacks = STACKS.filter(s => !want.length || want.includes(s.name) || want.includes(groupOf(s)));
if (!isLinux(system) || !stacks.length) { console.error('Usage: node scripts/try-start.mjs linux|fedora|arch [node|python|other|a framework ...]'); process.exit(2); }
if (!process.env.GITHUB_ACTIONS && !fs.existsSync('/.dockerenv')) { console.error('This installs programs. Run it in a container.'); process.exit(2); }
// Large programs and database servers that the first start does not need. A container could not run them as a service anyway.
const LEAVE = ['androidstudio', 'mongodb', 'mysql', 'postgres'];
// What stands in for the start where a window would open or a server is missing.
const PROOF = { Electron: 'npm run package', Tauri: 'npm run tauri build -- --no-bundle', 'MERN stack, the server': 'node --check server.js' };
const home = os.homedir(), PATH = [...process.env.PATH.split(':').filter(d => d !== path.dirname(process.execPath)), `${home}/.local/bin`, `${home}/.cargo/bin`].join(':'), env = { ...process.env, PATH, DEBIAN_FRONTEND: 'noninteractive', npm_config_yes: 'true', NG_CLI_ANALYTICS: 'false' };
const dir = fs.mkdtempSync(path.join(home, 'start-')), tail = (s, n = 25) => s.replace(/\x1b\[[\d;?]*[A-Za-z]/g, '').split(/[\r\n]+/).filter(x => x.trim()).slice(-n).join('\n'), sleep = ms => new Promise(ok => setTimeout(ok, ms)); let failed = 0;
const file = (name, text) => { const f = path.join(dir, name.replace(/\W/g, '-') + '.sh'); fs.writeFileSync(f, text); return f; };
/** Runs a file in a terminal of its own, as a person would, so that a question shows itself by never getting an answer. The two that a person does get are answered above: npm may fetch a tool, and Angular may not collect anything. The terminal needs a width, or the waiting signs of some programs never end. */
const typed = (f, cwd, minutes) => { const r = spawnSync('timeout', ['-k', '10', String(minutes * 60), 'script', '-qefc', `stty cols 120 rows 40; bash ${f}`, '/dev/null'], { cwd, env, encoding: 'utf8', input: '', maxBuffer: 1e9 }); return { good: r.status === 0, late: r.status === 124 || r.status === 137, out: (r.stdout || '') + (r.stderr || '') + (r.error?.message || '') }; };
/** Starts a file, waits for its address, and stops it with everything it started. */
async function answers(f, cwd, at, minutes) {
  let out = '', over = null; const p = spawn('bash', [f], { cwd, env, detached: true }); p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('exit', c => { over = c ?? 1; });
  // Some answer 503 until they have warmed up.
  const until = Date.now() + minutes * 60000; let status = 0; while ((!status || status > 499) && over === null && Date.now() < until) {
    await sleep(1500); try { const r = await fetch(at, { signal: AbortSignal.timeout(60000) }); status = r.status; await r.text(); } catch { /* not yet */ } }
  try { process.kill(-p.pid, 'SIGTERM'); await sleep(1500); process.kill(-p.pid, 'SIGKILL'); } catch { /* it is gone already */ } return { status, out, over };
}
for (const s of stacks) {
  const began = Date.now(), tools = s.tools.filter(t => !LEAVE.includes(t)), { project, starts, asks } = begin([s], tools), p = plan({ tools, project, begin: starts, asks }, system), cwd = path.join(dir, s.name.replace(/\W/g, '-')); fs.mkdirSync(cwd);
  const say = (good, what, out) => { console.log(`${good ? 'ok  ' : 'FAIL'} ${what} (${Math.round((Date.now() - began) / 1000)} s)`); if (good) return; failed++; console.log(tail(out)); if (process.env.GITHUB_ACTIONS) console.log(`::error title=${s.name} on ${system}::${what}. ${tail(out, 6).replace(/\n/g, ' | ').slice(0, 900)}`); };
  const tool = typed(file(s.name + ' tools', script({ ...p, project: [], begin: [] })), cwd, 12); if (!tool.good) { say(false, `${s.name}: the tools did not install`, tool.out); continue; }
  const made = typed(file(s.name + ' make', ['set -e', ...p.project].join('\n') + '\n'), cwd, 15); if (!made.good) { say(false, `${s.name}: ${made.late ? 'nothing happened any more while it was made' : 'the project was not made'}`, made.out); continue; }
  const venv = project.includes('VENV') ? ['source .venv/bin/activate'] : [];
  for (const x of p.begin) {
    const name = s.name + (x.part ? `, ${x.part}` : ''), l = typing(x, system); if (x.file) fs.writeFileSync(path.join(cwd, x.file.path), x.file.text);
    if (PROOF[name]) { const r = typed(file(name + ' proof', ['set -e', ...venv, ...l.slice(0, -1), PROOF[name]].join('\n') + '\n'), cwd, 15); say(r.good, `${name}: ${PROOF[name]}`, r.out); continue; }
    const r = await answers(file(name + ' start', ['set -e', ...venv, ...l].join('\n') + '\n'), cwd, x.at, 6), good = (r.status >= 200 && r.status < 400) || (r.status === 404 && s.name === 'Symfony'); say(good, `${name}: ${r.status ? `${x.at} answers ${r.status}` : r.over === null ? `${x.at} does not answer` : `it stopped by itself with ${r.over}`}`, r.out);
  }
  fs.rmSync(cwd, { recursive: true, force: true });
}
console.log(`${stacks.length} frameworks tried on ${system}, ${failed} failed.`); process.exit(failed ? 1 : 0);
