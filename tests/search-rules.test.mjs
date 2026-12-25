// The rules of the search, on a part of everything that stands in data/: every 40th title, company name and ticker. scripts/search-rules.mjs goes through all of them.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { LEAST, companies, fromData, names, titles } from '../scripts/search-rules.mjs';
import { MOST, questions } from '../scripts/question-rules.mjs';
import { Engine } from '../tsearch/engine.js'; import { build } from '../tsearch/build.js';

const { E, all, funds } = fromData();
test('who types a title gets its page first', () => { const r = titles(E, { from: 7, step: 40 }); assert.ok(r.asked > 200, String(r.asked)); assert.ok(r.missed.length <= Math.max(1, r.asked * (1 - LEAST)), JSON.stringify(r.missed)); });
test('no company stands above a common word', () => {
  const r = companies(E, all, funds, { from: 3, step: 40 }); assert.ok(r.things > 20, String(r.things)); assert.deepEqual(r.wrong, []);
  const words = new Set(names(all)); for (const w of ['coffee', 'gold', 'cat', 'cake', 'love', 'snow', 'car', 'sun']) assert.ok(words.has(w), w);
  const few = ['coffee', 'gold', 'cat', 'cake', 'love', 'snow', 'car', 'sun', 'restaurant'].map(w => all.find(x => x[0] === w.toUpperCase()) || all.find(x => x[2].toLowerCase().startsWith(w))), bad = companies(E, few, funds); assert.deepEqual([bad.top, bad.below.filter(x => !['snowflake', 'caterpillar'].includes(x[0]))], [[], []], 'those two are well known and stand below the flake and the animal');
});
test('the name of a page is no question', () => {
  const r = questions(E, { from: 11, step: 40, today: '2026-12-24' }); assert.ok(r.asked > 200, String(r.asked)); assert.ok(r.taken.length <= Math.max(3, r.asked * MOST), JSON.stringify(r.taken));
  const l = E.docs.filter(d => !d.note && !d.gone && !d.own); for (const name of ['Age of Enlightenment', 'Mother Teresa', 'Operating system', 'Programming language', 'Greek dances', 'Customs union', 'Oscar Wilde', 'Oort cloud', 'Marine pollution', 'NPR']) { const from = l.findIndex(d => d.t === name); assert.ok(from >= 0, name); assert.deepEqual(questions(E, { from, step: l.length, today: '2026-12-24' }).taken, [], name); }
});
test('a title counts without its brackets, and the page that is called just so goes first', () => {
  const pages = [['Cell (biology)', 'The cell is the smallest unit of life. Every cell has a membrane.'], ['T cell', 'A T cell is a cell of the immune system. T cells kill other cells, and a cell that a T cell meets is a cell in danger.'], ['Seal', 'A seal is an animal that lives in the sea.'], ['Seal (emblem)', 'A seal is a stamp in wax. A seal closes a letter, and a seal shows who sent it.']], S = new Engine(pages.map(([t, b]) => [t, b, 0]), build(pages.map(([t, b]) => ({ t, b, e: 0, links: [] })), { k: 2 }));
  assert.equal(S.search('cell').hits[0].d.t, 'Cell (biology)'); assert.equal(S.search('seal').hits[0].d.t, 'Seal'); assert.equal(S.search('Seal (emblem)').hits[0].d.t, 'Seal (emblem)');
});
test('the check sees a rule that is broken', () => {
  const worse = { docs: E.docs, search: (q, o) => ({ hits: E.search(q, { ...o, limit: 3 }).hits.slice(1) }) }; assert.ok(titles(worse, { step: 400 }).missed.length > 20);
  const src = fs.readFileSync(new URL('../scripts/tsearch.mjs', import.meta.url), 'utf8'); assert.match(src, /share < LEAST && kept\.every\(Boolean\)/); assert.ok(src.indexOf('const FILES') < src.indexOf("write('docs.json'"), 'the old files are read before they are replaced');
});
