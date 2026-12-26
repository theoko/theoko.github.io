import { test } from 'node:test'; import assert from 'node:assert/strict'; import { execSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
// A sort that never says "equal" puts equal entries in another order in Firefox than in Chrome and Safari.
const files = execSync('git ls-files "*.js" "*.mjs"', { cwd: new URL('..', import.meta.url), encoding: 'utf8' }).split('\n').filter(f => f && !/^(?:scripts|tests|data)\/|assets\/vendor\//.test(f));
const same = s => s.replace(/\b[apx]\b(?=[.[]|$)/, '@').trim(), other = s => s.replace(/\b[bqy]\b(?=[.[]|$)/, '@').trim();
const wrong = text => [...text.matchAll(/([\w.[\]]+) < ([\w.[\]]+) \? -1 : 1\)/g)].filter(m => m[1] !== m[2] && same(m[1]) === other(m[2])).map(m => m[0]);
test('a sort by a word or a day says when two entries are equal', () => {
  assert.equal(wrong('l.sort((a, b) => (a.d < b.d ? -1 : 1))').length, 1); assert.equal(wrong('l.sort((x, y) => (x[0] < y[0] ? -1 : 1))').length, 1); assert.equal(wrong('l.sort((a, b) => (a.x.t < b.x.t ? -1 : 1))').length, 1); assert.equal(wrong('s = v < 0 ? -1 : 1)').length, 0);
  assert.ok(files.length > 300); assert.deepEqual(files.flatMap(f => wrong(readFileSync(new URL('../' + f, import.meta.url), 'utf8')).map(x => `${f}: ${x}`)), []);
});
