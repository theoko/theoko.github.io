// Who names an error in Greek gets its explanation in Greek, whole or not at all.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { BY_NAME } from '../dev-env-ai/signs.js'; import { exampleOf, explain } from '../dev-env-ai/errors.js'; import { greekOf, inGreek } from '../dev-env-ai/errors-el.js';

/** What a program prints for each name. The code numbers of TypeScript, Rust and C# stay in English: nobody writes them in a Greek sentence, and tSearch then says where the explanation is. */
const LINES = BY_NAME.flatMap(([re, prints]) => { const src = String(re); if (/\\bts|\\be0|\\bcs\(/.test(src) || /4\\d\\d/.test(src)) return []; if (typeof prints !== 'function') return [prints];
  return (/recogni/.test(src) ? ['psql', 'python', 'docker', 'npm'] : /module named/.test(src) ? ['requests', 'cv2'] : /exit/.test(src) ? ['126', '127', '130', '137', '139', '143'] : ['8080', '']).map(x => prints(['', x])); });
test('every explanation of an error by its name is there in Greek, on every system', () => {
  const missing = new Set(); assert.ok(LINES.length > 85, String(LINES.length));
  for (const line of LINES) for (const os of ['mac', 'win', 'linux', 'fedora', 'arch']) { const x = explain(line, os)[0]; assert.ok(x, line); for (const s of [x.title, x.why, ...x.steps.map(s => s.say)]) if (!greekOf(s)) missing.add(s); }
  assert.deepEqual([...missing], []);
});
test('names and numbers go over, commands stay, and a half translation is none', () => {
  const x = inGreek(explain('listen EADDRINUSE: address already in use :::8080', 'linux')[0]); assert.match(x.title, /πόρτα/); assert.match(x.why, /8080/); assert.ok(x.steps[0].cmd.includes('8080'));
  assert.equal(inGreek({ title: x.title, why: 'Not translated.', steps: [] }), null); assert.equal(greekOf('Nobody wrote this one.'), '');
  for (const line of LINES) { const el = inGreek(explain(line, 'linux')[0]); for (const s of [el.title, el.why, ...el.steps.map(s => s.say)]) { assert.match(s, /[α-ω]/, s); assert.doesNotMatch(s, /\*|«undefined»|—|→/, s); } }
});
test('an explanation with names that nobody typed shows the message it is about', () => {
  const of = (q, line) => exampleOf(q, line, explain(line, 'linux')[0]);
  assert.equal(of('keyerror', "KeyError: 'name'"), "KeyError: 'name'"); assert.match(of('ts2345', "error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'."), /string/);
  assert.equal(of('port 3000 already in use', 'EADDRINUSE: address already in use :::3000'), ''); assert.equal(of('modulenotfounderror', "ModuleNotFoundError: No module named 'PACKAGE'"), ''); assert.equal(of('segfault', 'Segmentation fault'), '');
  assert.equal(explain('what is a keyerror', 'linux')[0].example, "KeyError: 'name'"); assert.equal(explain("KeyError: 'id'", 'linux')[0].example, undefined);
});
