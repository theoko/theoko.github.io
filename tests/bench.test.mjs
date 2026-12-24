import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPOS, bench, colour, noteOf, place, readJson, tapped, tempoOf, writeJson } from '../tsearch/bench.js';
import { WHY } from '../tsearch/bench-card.js';
import { instant } from '../tsearch/instant.js';

const why = s => { const r = readJson(s); return [r.why, r.line, r.column].join(' '); };

test('json: the first mistake is named with its line and its place', () => {
  for (const [s, w] of [['{"a": 1,}', 'extra 1 8'], ['[1, 2,\n]', 'extra 1 6'], ['{\n  "a": 1\n  "b": 2\n}', 'comma 3 3'], ["{'a': 1}", 'quote 1 2'], ['{a: 1}', 'name 1 2'], ['{"a" 1}', 'colon 1 6'], ['{"a": }', 'nothing 1 7'], ['{"a": 1', 'end 1 8'], ['{"a": [1}', 'pair 1 9'], ['{} {}', 'more 1 4'], ['// x\n{}', 'comment 1 1'], ['{"a": 01}', 'number 1 7'], ['[.5]', 'number 1 2'], ['[True]', 'word 1 2'], ['["a\nb"]', 'break 1 4'], ['["a\tb"]', 'control 1 4'], ['["\\x"]', 'escape 1 3'], ['["a]', 'open 1 2'], ['[1:2]', 'token 1 3'], ['[,1]', 'extra 1 2'], [']', 'token 1 1']]) { assert.equal(why(s), w, s); assert.throws(() => JSON.parse(s)); assert.equal(WHY[readJson(s).why].length, 2); }
  assert.equal(readJson(' \n'), null); assert.deepEqual(place('a\r\nbc', 4), { line: 2, column: 2 });
});
test('json: the verdict is that of JSON.parse, for many broken texts', () => {
  const base = ['{"a": [1, 2.5e3, -0, true, null], "b": {"c": "x\\n\\u00e9"}, "d": []}', '[{"k": "v"}, "", 0.1, [[]], {}]', '-1.5E-3'], bits = ['"', ',', ':', '{', '}', '[', ']', '0', '1', '.', '-', 'e', ' ', '\n', '\\', "'", 'true', '/', '+', 'é']; let seed = 7, good = 0; const pick = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
  for (let i = 0; i < 20000; i++) { let s = base[pick(3)]; for (let k = 1 + pick(3); k--;) { const p = pick(s.length + 1), w = pick(3); s = s.slice(0, p) + (w ? bits[pick(bits.length)] : '') + s.slice(p + (w === 1 ? 0 : 1)); } let v, ok = true; try { v = JSON.parse(s); } catch { ok = false; } const r = readJson(s); assert.equal(r?.ok ?? false, ok, s); if (ok) { good++; for (const step of [0, 2]) assert.deepEqual(JSON.parse(writeJson(r.tokens, step)), v, s); } } assert.ok(good > 1000);
});
test('json: tidied it keeps every number as it was written and says when a name comes twice', () => {
  const r = readJson('{"id":12345678901234567890,"x":[1.0,{}],"y":[],"id":"é"}'); assert.equal(writeJson(r.tokens), '{\n  "id": 12345678901234567890,\n  "x": [\n    1.0,\n    {}\n  ],\n  "y": [],\n  "id": "é"\n}'); assert.deepEqual(r.twice, [['id', 1]]); assert.deepEqual([r.objects, r.lists], [2, 2]);
  const x = { a: [1, { b: [] }], c: 'd' }; assert.equal(writeJson(readJson(JSON.stringify(x)).tokens), JSON.stringify(x, null, 2)); assert.ok(readJson('['.repeat(50000) + ']'.repeat(50000)).ok, 'deep brackets do not run out of room');
});
test('the search opens the tool that was asked for, and leaves other searches alone', () => {
  for (const [q, o] of [['json validator', { tool: 'json', text: '' }], ['online json formatter', { tool: 'json' }], ['έλεγχος json', { tool: 'json', el: true }], ['format json {"a":1,}', { tool: 'json', text: '{"a":1,}' }], ['[1, 2]', { tool: 'json', text: '[1, 2]' }], ['metronome', { tool: 'beat', bpm: 100 }], ['metronome 90', { bpm: 90 }], ['μετρονόμος 80', { bpm: 80, el: true }], ['120 bpm', { bpm: 120, word: true }], ['tap tempo', { tool: 'beat' }], ['allegro bpm', { bpm: 138 }], ['how fast is prestissimo', { bpm: 208 }], ['color picker', { tool: 'pick', random: false }], ['τυχαίο χρώμα', { tool: 'pick', random: true }], ['440 hz tone', { tool: 'tone', hz: 440 }], ['γεννήτρια ήχου', { tool: 'tone', el: true }]]) { const v = instant(q, '2026-12-24'); assert.equal(v?.kind, 'bench', q); for (const [k, x] of Object.entries(o)) assert.equal(v[k], x, `${q}: ${k}`); }
  for (const q of ['json', 'what is json', '[citation needed]', '60 hz', '144 hz monitor', 'presto', 'allegro', 'metronome 900', 'bpm', 'color red', 'red', 'color blindness', 'tone', 'random']) assert.equal(bench(q), null, q);
});
test('the pace of taps, the words for a tempo, the note of a tone', () => {
  assert.equal(tapped([0]), 0); assert.equal(tapped([0, 500, 1000, 1500]), 120); assert.equal(tapped([0, 9000, 9600]), 100, 'a pause begins anew'); assert.equal(tapped([0, 600, 9000]), 0); assert.equal(tapped([0, 100]), 300, 'never faster than the tool goes');
  assert.equal(tempoOf(60), 'Largo, Adagio, Andante'); assert.equal(tempoOf(140), 'Allegro'); assert.equal(tempoOf(250), 'Prestissimo'); for (const [w, a, b] of TEMPOS) assert.ok(a < b, w);
  assert.deepEqual(noteOf(440), { name: 'A4', el: 'Λα4', cents: 0 }); assert.equal(noteOf(261.63).name, 'C4'); assert.deepEqual([noteOf(1000).name, noteOf(1000).cents], ['B5', 21]);
  assert.deepEqual(colour('#ff0000'), { hex: '#FF0000', rgb: 'rgb(255, 0, 0)', hsl: 'hsl(0, 100%, 50%)', name: 'red' });
});
