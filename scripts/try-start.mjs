#!/usr/bin/env node
// Makes a new project with every framework of Dev Env AI the way the page says, starts it, and asks its address for an answer.
// Usage: node scripts/try-start.mjs linux|fedora|arch|mac [node|python|other|a framework ...]   A framework can name its version, such as Django@4.2. It installs things, so run it in a container only, as a person who may use sudo. On a Mac it first removes programs, so there it starts only on a machine of GitHub Actions.
import fs from 'node:fs'; import os from 'node:os'; import net from 'node:net'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
import { STACKS } from '../dev-env-ai/registry.js'; import { plan, script } from '../dev-env-ai/planner.js'; import { begin, typing } from '../dev-env-ai/start.js'; import { FRAMEWORKS, linesOf, settle } from '../dev-env-ai/frameworks.js'; import { isLinux } from '../dev-env-ai/linux.js'; import { EMPTY, FRESH, QUIET, own } from './lib/mac.mjs';
/** A name with spaces, such as Ruby on Rails, can be said with one of its short words. */
const full = n => (['node', 'python', 'other'].includes(n) ? n : STACKS.find(s => s.name === n || s.words.includes(n.toLowerCase()))?.name || n);
const [system, ...typedNames] = process.argv.slice(2), want = typedNames.map(n => full(n.split('@')[0])), named = typedNames.filter(n => n.includes('@')).map(n => ({ name: full(n.split('@')[0]), version: n.split('@')[1] })), groupOf = s => (['node', 'python'].includes(s.tools[0]) ? s.tools[0] : 'other'), stacks = STACKS.filter(s => !want.length || want.includes(s.name) || want.includes(groupOf(s)));
const mac = system === 'mac'; if ((!isLinux(system) && !mac) || !stacks.length) { console.error('Usage: node scripts/try-start.mjs linux|fedora|arch|mac [node|python|other|a framework ...]'); process.exit(2); }
if (mac ? !process.env.GITHUB_ACTIONS || process.platform !== 'darwin' : !process.env.GITHUB_ACTIONS && !fs.existsSync('/.dockerenv')) { console.error('This installs programs. Run it in a container, or on a Mac of GitHub Actions.'); process.exit(2); }
if (mac) { own(); console.log((spawnSync('bash', ['-c', EMPTY], { encoding: 'utf8', maxBuffer: 1e9 }).stdout || '').trim().split('\n').slice(-4).join('\n')); }
// Large programs and database servers that the first start does not need. A container could not run them as a service anyway.
const LEAVE = ['androidstudio', 'mongodb', 'mysql', 'postgres'];
// What stands in for the start where a window would open or a server is missing.
const PROOF = { Electron: 'npm run package', 'Browser extension': 'npm run build', Tauri: 'npm run tauri build -- --no-bundle', 'MERN stack, the server': 'node --check server.js' };
// What says that the thing itself works and which version came, for those whose start only shows a notebook, and for a version that somebody named.
const SAYS = { 'Ruby on Rails': 'ruby -e "puts File.read(\'my-app/Gemfile.lock\')[/^    rails .([\\d.]+)/, 1]"', TensorFlow: 'python -c "import tensorflow as t; print(t.__version__, t.constant([1]).numpy())"', PyTorch: 'python -c "import torch, torchvision; print(torch.__version__, torch.ones(2).numpy())"', React: 'node -p "require(\'./my-app/node_modules/react/package.json\').version"', Express: 'node -p "require(\'express/package.json\').version"', Vue: 'node -p "require(\'./my-app/node_modules/vue/package.json\').version"', Nuxt: 'node -p "JSON.parse(require(\'fs\').readFileSync(\'my-app/node_modules/nuxt/package.json\')).version"', NestJS: 'node -p "require(\'./my-app/node_modules/@nestjs/core/package.json\').version"' };
const home = os.homedir(), PATH = [...(mac ? FRESH : process.env.PATH).split(':').filter(d => d !== path.dirname(process.execPath)), `${home}/.local/bin`, `${home}/.cargo/bin`].join(':'), env = { ...process.env, PATH, DEBIAN_FRONTEND: 'noninteractive', npm_config_yes: 'true', NG_CLI_ANALYTICS: 'false', ...(mac && QUIET) };
const dir = fs.mkdtempSync(path.join(home, 'start-')), tail = (s, n = 25) => s.replace(/\x1b\[[\d;?]*[A-Za-z]/g, '').replace(/\^D\x08*/g, '').split(/[\r\n]+/).filter(l => !/^\s+(from )?\S.*:\d+:in\b/.test(l)).filter(x => x.trim()).slice(-n).join('\n'), sleep = ms => new Promise(ok => setTimeout(ok, ms)); let failed = 0;
// On a Mac the terminal shows the end of the input as ^D before the first line.
const file = (name, text) => { const f = path.join(dir, name.replace(/\W/g, '-') + '.sh'); fs.writeFileSync(f, text); return f; };
/** Runs a file in a terminal of its own, as a person would, so that a question shows itself by never getting an answer. The two that a person does get are answered above: npm may fetch a tool, and Angular may not collect anything. The terminal needs a width, or the waiting signs of some programs never end. */
const typed = (f, cwd, minutes) => { const r = mac ? spawnSync('script', ['-q', '/dev/null', 'bash', '-c', `stty cols 120 rows 40; bash '${f}'`], { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1e9, timeout: minutes * 60000, killSignal: 'SIGKILL' }) : spawnSync('timeout', ['-k', '10', String(minutes * 60), 'script', '-qefc', `stty cols 120 rows 40; bash ${f}`, '/dev/null'], { cwd, env, encoding: 'utf8', input: '', maxBuffer: 1e9 }); return { good: r.status === 0, late: r.status === 124 || r.status === 137 || r.error?.code === 'ETIMEDOUT', out: (r.stdout || '') + (r.stderr || '') + (r.error?.message || '') }; };
const taken = async at => { const { hostname, port } = new URL(at); for (const host of [hostname, '127.0.0.1', '::1']) if (await new Promise(ok => { const s = net.connect({ host, port: +port }); s.on('connect', () => { s.destroy(); ok(true); }); s.on('error', () => ok(false)); })) return true; return false; };
/** Ends whatever a start left behind. Some servers put their helpers into a group of their own, so they are known by a mark in their surroundings. */
const sweep = mark => { if (mac) { for (const l of (spawnSync('ps', ['-axEww', '-o', 'pid=,command='], { encoding: 'utf8', maxBuffer: 1e9 }).stdout || '').split('\n')) if (l.includes(`TRY_START=${mark}`)) try { process.kill(parseInt(l, 10), 'SIGKILL'); } catch { /* it is gone */ } return; } for (const id of fs.readdirSync('/proc').filter(x => /^\d+$/.test(x))) try { if (fs.readFileSync(`/proc/${id}/environ`, 'utf8').includes(`TRY_START=${mark}`)) process.kill(+id, 'SIGKILL'); } catch { /* it is gone, or somebody else's */ } };
/** Starts a file, waits for its address, and stops it with everything it started. */
async function answers(f, cwd, at, minutes) {
  if (await taken(at)) return { status: 0, out: 'Something else is at this address already.', over: null };
  let out = '', over = null; const mark = path.basename(f) + process.pid, p = spawn('bash', [f], { cwd, env: { ...env, TRY_START: mark }, detached: true }); p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('exit', c => { over = c ?? 1; });
  // Some answer 503 until they have warmed up.
  // A browser tries both addresses that “localhost” can mean, so this does too.
  const until = Date.now() + minutes * 60000, u = new URL(at); let status = 0, why = ''; while ((!status || status > 499) && over === null && Date.now() < until) {
    await sleep(1500); for (const host of [u.hostname, '127.0.0.1', '[::1]']) try { const r = await fetch(Object.assign(new URL(at), { hostname: host }), { signal: AbortSignal.timeout(60000) }); status = r.status; await r.text(); if (status < 500) break; } catch (e) { why += why.length < 600 ? ` ${host}: ${e.cause?.code || e.cause?.message || e.name}` : ''; } }
  if (!status) out += `\nThe first tries:${why}`;
  const ended = over; try { process.kill(-p.pid, 'SIGTERM'); await sleep(1500); process.kill(-p.pid, 'SIGKILL'); } catch { /* it is gone already */ } sweep(mark); await sleep(500); return { status, out, over: ended };
}
for (const one of stacks) {
  const slug = named.some(n => n.name === one.name) && FRAMEWORKS[one.name]?.slug, known = slug ? { [one.name]: linesOf(await fetch(`https://endoflife.date/api/v1/products/${slug}/`).then(r => r.json()).catch(() => null), FRAMEWORKS[one.name].field) } : null, set = settle([one], named, known, new Date().toISOString().slice(0, 10)), s = set.stacks[0]; for (const n of set.notes) console.log(`${one.name}: ${n}`);
  const began = Date.now(), tools = s.tools.filter(t => !LEAVE.includes(t)), { project, starts, asks: own } = begin([s], tools), asks = new Map([...own, ...set.need]), p = plan({ tools, project, begin: starts, asks }, system), cwd = path.join(dir, s.name.replace(/\W/g, '-')); fs.mkdirSync(cwd);
  const say = (good, what, out) => { console.log(`${good ? 'ok  ' : 'FAIL'} ${what} (${Math.round((Date.now() - began) / 1000)} s)`); if (good) return; failed++; console.log(tail(out)); if (process.env.GITHUB_ACTIONS) console.log(`::error title=${s.name} on ${system}::${what}. ${tail(out, 6).replace(/\n/g, ' | ').slice(0, 900)}`); };
  const tool = typed(file(s.name + ' tools', script({ ...p, project: [], begin: [] })), cwd, 12); if (!tool.good) { say(false, `${s.name}: the tools did not install`, tool.out); continue; }
  const made = typed(file(s.name + ' make', ['set -e', ...p.project].join('\n') + '\n'), cwd, 15); if (!made.good) { say(false, `${s.name}: ${made.late ? 'nothing happened any more while it was made' : 'the project was not made'}`, made.out); continue; }
  const venv = project.includes('VENV') ? ['source .venv/bin/activate'] : [];
  if (SAYS[s.name] && (venv.length || named.some(n => n.name === s.name))) {
    const r = typed(file(s.name + ' says', ['set -e', ...(['React', 'Vue'].includes(s.name) ? ['(cd my-app && npm install)'] : []), ...venv, SAYS[s.name]].join('\n') + '\n'), cwd, 10), v = named.find(n => n.name === s.name)?.version, last = tail(r.out, 1).trim(); say(r.good && (!v || last.startsWith(v + '.')), `${s.name} says ${last.slice(0, 80)}${v ? `, asked for ${v}` : ''}`, r.out);
  }
  for (const x of p.begin) {
    const name = s.name + (x.part ? `, ${x.part}` : ''), l = typing(x, system); if (x.file) fs.writeFileSync(path.join(cwd, x.file.path), x.file.text);
    if (PROOF[name]) { const r = typed(file(name + ' proof', ['set -e', ...venv, ...l.slice(0, -1), PROOF[name]].join('\n') + '\n'), cwd, 15); say(r.good, `${name}: ${PROOF[name]}`, r.out); continue; }
    const r = await answers(file(name + ' start', ['set -e', ...venv, ...l].join('\n') + '\n'), cwd, x.at, 4), good = (r.status >= 200 && r.status < 400) || (r.status === 404 && s.name === 'Symfony'); say(good, `${name}: ${r.status ? `${x.at} answers ${r.status}` : r.over === null ? `${x.at} does not answer` : `it stopped by itself with ${r.over}`}`, r.out);
  }
  fs.rmSync(cwd, { recursive: true, force: true });
}
console.log(`${stacks.length} frameworks tried on ${system}, ${failed} failed.`); process.exit(failed ? 1 : 0);
