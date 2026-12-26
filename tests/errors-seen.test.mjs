import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { BY_NAME, explain, inWords, isError } from '../dev-env-ai/errors.js';
import { WEB, WEB_LATE, WEB_LAST } from '../dev-env-ai/errors-web.js'; import { PYTHON, PYTHON_LATE } from '../dev-env-ai/errors-python.js';
import { LANGS, LANGS_LATE } from '../dev-env-ai/errors-langs.js'; import { WORK, WORK_LATE } from '../dev-env-ai/errors-work.js';
import { kind } from '../dev-env-ai/sentence.js'; import { whereIn } from '../dev-env-ai/where.js';
/** What programs print, with made-up names and folders, and the title that has to come first: [title, text]. */
const SEEN = JSON.parse(readFileSync(new URL('./fixtures/errors.json', import.meta.url), 'utf8')), SYSTEMS = ['mac', 'win', 'linux', 'fedora', 'arch'];
const words = l => l.flatMap(x => [x.title, x.why, ...x.steps.flatMap(s => [s.say, s.cmd, s.code, s.elsewhere].filter(y => y !== undefined).map(String))]);

test('errors seen: each of the messages gets the explanation that fits it', () => {
  const wrong = SEEN.map(([title, text]) => [title, explain(text, 'linux')[0]?.title, text.slice(0, 80)]).filter(([a, b]) => a !== b); assert.deepEqual(wrong, []); assert.ok(SEEN.length > 400);
});
test('errors seen: each rule for a language or a tool has a message that shows it at work', () => {
  const rules = [WEB, WEB_LATE, WEB_LAST, PYTHON, PYTHON_LATE, LANGS, LANGS_LATE, WORK, WORK_LATE].flat(); assert.ok(rules.length > 300);
  const idle = rules.filter(([re]) => !SEEN.some(([, text]) => re.test(text))).map(([re]) => String(re).slice(0, 90)); assert.deepEqual(idle, []);
});
test('errors seen: on every system the text is whole, and each step says something', () => {
  for (const [, text] of SEEN) for (const os of SYSTEMS) { const l = explain(text, os); assert.ok(l.length && l.length <= 5, text);
    for (const w of words(l)) assert.ok(!/\[object|\bNaN\b/.test(w) && (/undefined/i.test(text) || !/(?<!['“])\bundefined\b/.test(w)), `${os}: ${w}`);
    for (const x of l) { assert.match(x.title, /^\S.*[^.\s]$/, x.title); assert.match(x.why, /[.!?]$/, x.why); for (const s of x.steps) assert.match(s.say, /^[A-Z“].*[.:?]$/s, `${x.title}: ${s.say}`); } }
});
test('errors seen: a name in a message never adds a command or leaves its line of code', () => {
  const evil = ['x; rm -rf ~', '$(touch y)', '`touch y`', "x' && touch y", '"; drop table users; --', '-rf', '../../x|sh'];
  for (const [, text] of SEEN) for (const bad of evil) { const t = text.replace(/(['"`“])[\w./@-]{2,}(['"`”])/g, (_, a, b) => a + bad + b); if (t === text) continue;
    for (const os of ['mac', 'win', 'linux']) for (const x of explain(t, os)) for (const s of x.steps) assert.ok(!/touch y|rm -rf ~|drop table|\|sh\b| -rf(?! (?:node_modules|build|target|\.next|\.venv)\b)/.test(`${s.cmd}\n${s.code || ''}`), `${bad} in ${s.cmd}${s.code || ''}`); }
});
test('errors seen: a very long word or a very long text takes no time', () => {
  for (const t of ['a'.repeat(1e5), 'a.'.repeat(5e4), `Error: ${'x '.repeat(5e4)}`, ' '.repeat(1e5), '\n'.repeat(1e5), "'".repeat(5e4), 'at a('.repeat(2e4)]) { const from = performance.now(); explain(t, 'mac'); isError(t); whereIn(t); assert.ok(performance.now() - from < 2500, t.slice(0, 20)); }
});
test('errors in words: a question that names an error is answered, a wish is not taken for one', () => {
  for (const [q, title] of [['how do I fix a CORS error', 'The other server does not allow your page'], ['πώς διορθώνω το CORS error', 'The other server does not allow your page'], ['how do I fix a hydration error', 'The server and the browser drew different pages'], ['what does segmentation fault mean', 'The program used memory that is not its own']]) {
    assert.equal(kind(q), 'error', q); assert.equal(explain(q, 'mac')[0]?.title, title, q); }
  for (const q of ['set up a page for 404 errors', 'install docker', 'react and postgres', 'a site for my shop', 'learn python', '']) assert.equal(inWords(q), '', q);
  for (const [re, prints] of BY_NAME) { const t = typeof prints === 'function' ? prints(/recognized/.test(re) ? ['', 'psql'] : ['503', '503']) : prints; assert.ok(explain(t, 'mac').length, t); }
});
