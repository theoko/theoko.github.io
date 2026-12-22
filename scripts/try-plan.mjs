#!/usr/bin/env node
// Runs a plan of Dev Env AI for real, on a Linux that nobody needs afterwards, and then asks every tool for its version the way the page does.
// Usage: node scripts/try-plan.mjs linux|fedora|arch [tool ...]   Without names it takes every tool that has a command there. It installs things, so run it in a container only.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process';
import { TOOLS } from '../dev-env-ai/registry.js'; import { plan, script } from '../dev-env-ai/planner.js'; import { probe, readProbe } from '../dev-env-ai/doctor.js'; import { isLinux } from '../dev-env-ai/linux.js';
const [system, ...ids] = process.argv.slice(2); if (!isLinux(system) || ids.some(id => !TOOLS.some(t => t.id === id))) { console.error('Usage: node scripts/try-plan.mjs linux|fedora|arch [tool ...]'); process.exit(2); }
if (!process.env.GITHUB_ACTIONS && !fs.existsSync('/.dockerenv')) { console.error('This installs programs. Run it in a container.'); process.exit(2); }
// A container has no service manager, so what starts a service is only printed.
const p = plan({ tools: ids.length ? ids : TOOLS.map(t => t.id) }, system), steps = p.steps.filter(s => s.commands && !s.commands.some(c => /\bsnap\b/.test(c))).map(s => ({ ...s, commands: s.commands.map(c => (/systemctl|postgresql-setup|initdb|install-db/.test(c) ? `echo 'left out here: ${c}'` : c)) }));
// The Node.js that runs this file is not one that the plan put there, so nothing else gets to see it.
const PATH = [...process.env.PATH.split(':').filter(d => d !== path.dirname(process.execPath)), `${os.homedir()}/.local/bin`, `${os.homedir()}/.cargo/bin`].join(':');
// apt-get refuses everything after a package that was left half installed, so that one is taken away again.
const clean = () => spawnSync('bash', ['-c', `p=$(dpkg-query -W -f '\${binary:Package} \${db:Status-Abbrev}\\n' | awk '$2 !~ /^ii/ {print $1}'); [ -z "$p" ] || sudo dpkg --purge --force-all $p`], { encoding: 'utf8' });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-')); let failed = 0; const have = () => readProbe(execFileSync('sh', ['-c', probe(system)], { env: { ...process.env, PATH } }).toString());
// One tool at a time, so that one that fails does not hide the others. The needs of a tool come before it in the plan.
for (const s of steps) {
  const file = path.join(dir, `${s.id}.sh`), at = Date.now(); fs.writeFileSync(file, script({ ...p, steps: [s], project: [] })); const r = spawnSync('timeout', ['-k', '10', '600', 'bash', file], { input: 'y\n'.repeat(20), env: { ...process.env, PATH, DEBIAN_FRONTEND: 'noninteractive', PIPX_BIN_DIR: `${os.homedir()}/.local/bin` }, encoding: 'utf8', maxBuffer: 1e9 });
  const found = have().have.get(s.id), says = s.check && spawnSync('bash', ['-c', `${s.check} 2>&1`], { env: { ...process.env, PATH }, encoding: 'utf8', timeout: 6e4 }), good = r.status === 0 && (!s.check || (found && says.status === 0)); if (!good) failed++;
  console.log(`${good ? 'ok  ' : 'FAIL'} ${s.id} ${found?.version || (s.check ? 'does not answer' : 'has no command to ask')} (${Math.round((Date.now() - at) / 1000)} s)`); if (r.status === 124 || r.status === 137) console.log('It was stopped after ten minutes.'); if (!good) { console.log((r.stdout + r.stderr + (says?.stdout || '')).split('\n').slice(-14).join('\n')); if (s.id === 'mysql') console.log(spawnSync('bash', ['-c', 'sudo tail -n 12 /var/log/mysql/error.log'], { encoding: 'utf8' }).stdout); if (system === 'linux') clean(); if (process.env.GITHUB_ACTIONS) console.log(`::error title=plan on ${system}::${s.id} ${r.status ? 'did not install' : 'does not answer after it was installed'}`); }
}
console.log(`${steps.length} tools tried on ${system}, ${failed} failed. The page saw the system as “${have().os}”.`); if (failed || have().os !== system) process.exit(1);
