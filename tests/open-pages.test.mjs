// What counts as a broken page. Opening them in Chrome is the job "pages" of the checks.
import test from 'node:test'; import assert from 'node:assert/strict';
import { MORE, PAGES, again, elsewhere, faults, inside, slips } from '../scripts/open-pages.mjs'; import { readInvite } from '../greek-events/invite.js'; import fs from 'node:fs';

const good = 'Insiders bought $96.3M in 56 companies on December 21. '.repeat(3);
test('words that only a mistake writes, and not the ones that merely look like them', () => {
  assert.deepEqual(slips(good), []); assert.deepEqual(slips('Nancy, undefinedness, an infinity pool, the invalid dates of 2019'), []);
  assert.equal(slips('rose NaN% on [object Object] since Invalid Date, undefined of Infinity').length, 5); assert.match(slips(`${good}rose NaN% today`)[0], /rose NaN% today$/);
});
test('a browser that does not start is started again, and an error that stays is reported', async () => {
  const said = [], run = fails => { let n = 0; return async () => { if (++n <= fails) throw new Error('Chrome does not answer.'); return n; }; };
  assert.equal(await again(run(0)), 1); assert.equal(await again(run(2), 3, m => said.push(m)), 3); assert.deepEqual(said, ['Chrome does not answer. Try 2 of 3.', 'Chrome does not answer. Try 3 of 3.']);
  await assert.rejects(again(run(3)), /does not answer/);
});
test('a script that throws, a missing file and an empty page are broken, a wrong word is only odd', () => {
  assert.deepEqual(faults({ text: good }), { broken: [], odd: [] }); assert.deepEqual(faults({ text: ' \n ' }).broken, ['only 0 characters of text']);
  const f = faults({ text: good + 'NaN', errors: ['Error: no'], missing: ['/data/x.json', '/data/x.json'] }); assert.deepEqual(f.broken, ['a script threw: Error: no', 'missing: /data/x.json']); assert.equal(f.odd.length, 1);
  assert.deepEqual(faults({ text: good, wide: 1 }).odd, []); assert.deepEqual(faults({ text: good, wide: 40 }), { broken: [], odd: ['40 px wider than a phone of 390 px'] });
});
test('only the pages of the same app are followed', () => {
  const at = 'http://127.0.0.1:1/0dte/'; assert.deepEqual(inside([at + '#live', at + '#live', at + '#', at, 'http://127.0.0.1:1/tsearch/#x', 'https://example.org/0dte/#live', 'mailto:a@example.org'], at), [at + '#live']);
});
test('every app of the site is opened', () => {
  const apps = fs.readdirSync(new URL('..', import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(new URL(`../${d.name}/index.html`, import.meta.url)) && fs.existsSync(new URL(`../${d.name}/app.js`, import.meta.url))).map(d => `/${d.name}/`);
  assert.deepEqual([...PAGES].sort(), ['/', ...apps].sort()); for (const p of MORE) assert.ok(fs.existsSync(new URL('..' + p.split('#')[0], import.meta.url)), p); assert.equal(readInvite(MORE[1].split('#')[1])?.title, 'Example dance');
});
test('only what another repository publishes on this host may be missing', () => {
  assert.deepEqual(['/tsearch-index/now.json', '/tsearch-index/r/1/index.js', '/tsearch/app.js', '/tsearch-index.js', '/data/tsearch/docs.json', '/x/tsearch-index/now.json'].map(elsewhere), [true, true, false, false, false, false]); assert.ok(!fs.existsSync(new URL('../tsearch-index', import.meta.url)));
});
