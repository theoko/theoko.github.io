// Dev Env AI: the tools of one computer for another one.
import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process';
import { same, WHOLE } from '../dev-env-ai/move.js'; import { readProbe } from '../dev-env-ai/doctor.js'; import { OS, plan, script } from '../dev-env-ai/planner.js';

test('the tools of one computer become a plan for another system', () => {
  const found = readProbe('devenv: Darwin arm64\nbrew: 5.0.1\ngit: 2.51.0\nnode: 22.4.0\npostgres: 17.2\nperl: 5.34.1\nsqlite: 3.43.2\nruby: 2.6.10'), d = same(found);
  assert.deepEqual(d.tools, ['git', 'node', 'postgres']); assert.equal(d.why.get('node'), 'The other computer has 22.4.0'); assert.equal(d.notes[1], 'Ruby, Perl and SQLite came with macOS there, so they are left out. “Add a tool” below brings them back.');
  for (const os of Object.keys(OS)) { const p = plan({ ...d, asks: new Map() }, os), t = script(p); assert.deepEqual(p.steps.map(s => s.id), ['git', 'node', 'postgres'], os); assert.ok(p.steps.every(s => !s.state && s.commands), os); assert.doesNotMatch(t, /is already here/); }
});
test('what somebody installed themselves moves, and what the system brought does not', () => {
  assert.deepEqual(same(readProbe('devenv: Darwin arm64\nruby: 3.4.1\ngit: 2.51.0')).tools, ['git', 'ruby']); assert.equal(same(readProbe('devenv: Linux ID=debian\nperl: 5.38.2')), null); assert.deepEqual(same(readProbe('devenv: Windows\nperl: 5.40.0')).tools, ['perl']);
  assert.equal(same(readProbe('devenv: Linux ID=arch\nperl: 5.42.0\ngit: 2.51.0')).notes[1], 'Perl came with Arch Linux there, so it is left out. “Add a tool” below brings it back.');
});
test('every system can write a list of all its packages and read it again', () => {
  assert.deepEqual(Object.keys(WHOLE), Object.keys(OS)); for (const [os, w] of Object.entries(WHOLE)) { assert.ok(!/accept|\brm\b|--force/.test(w.save + w.load), os); assert.ok(os === 'mac' || (w.save.includes(w.file) && w.load.includes(w.file)), os); assert.ok(!w.save.includes('sudo'), os); }
  let names = ''; try { names = execFileSync('bash', ['-c', WHOLE.linux.save.replace(/ > .*/, '')], { stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch { return; } assert.match(names, /^[a-z0-9][a-z0-9+.:-]*\n/); assert.doesNotMatch(names, /[^\n\S]/);
});
