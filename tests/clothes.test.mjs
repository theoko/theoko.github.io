// Stains, the symbols on the labels, and the tie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MARKS, SYMBOLS, clothes } from '../tsearch/clothes.js';
import { instant } from '../tsearch/instant.js';

const TODAY = '2026-12-24', said = q => clothes(q)?.answer ?? null;

test('each stain is found by its own words, in both languages', () => {
  for (const [en, el, first] of [['red wine stain', 'λεκές από κόκκινο κρασί', 'Soak it in cool water'], ['how to get blood out of a shirt', 'πώς βγαίνει το αίμα από τα ρούχα', 'Cold water for 30 minutes'], ['oil stain on jeans', 'λεκές από λάδι', 'Liquid detergent on the spot'], ['how to remove ink stains', 'πώς βγάζω λεκέ από στυλό', 'Rubbing alcohol and kitchen paper'], ['chewing gum stain', 'πώς βγαίνει η τσίχλα από τα ρούχα', 'Ice, and then scrape']]) {
    assert.equal(said(en), first, en); const x = MARKS.find(m => m.first[0] === first); assert.equal(said(el), x.first[1], el);
  }
  for (const m of MARKS) assert.ok(clothes(`${m.name[0].split(/,| or /)[0]} stain`)?.ask.endsWith(m.name[0]), m.name[0]);
});

test('every answer about a stain warns about the two things that must never be mixed', () => {
  for (const q of ['red wine stain', 'stain removal', 'grass stain']) assert.match(clothes(q).lines.join(' '), /Never mix ammonia with chlorine bleach/, q);
  assert.match(clothes('λεκέδες').lines.join(' '), /αμμωνία με χλωρίνη/);
});

test('what is no fabric to wash gets no answer from here', () => {
  for (const q of ['wine stain carpet', 'coffee stain on teeth', 'wood stain', 'stained glass', 'leather sofa ink stain', 'λεκές στο χαλί', 'how to get out of a lease', 'how to get rid of oil', 'wine', 'coffee', 'iron', 'circle', 'tie', 'tie score', 'how to tie shoes', 'symbols', 'currency symbols', 'copyright symbol']) assert.equal(clothes(q), null, q);
});

test('a symbol by its name, or all of them', () => {
  assert.equal(said('laundry symbols'), 'Tub, triangle, square, iron, circle'); assert.equal(said('σύμβολα πλυσίματος'), 'Λεκάνη, τρίγωνο, τετράγωνο, σίδερο, κύκλος');
  assert.equal(said('what does the triangle mean on clothes labels'), 'Bleach'); assert.equal(said('τι σημαίνει το τρίγωνο στις ετικέτες των ρούχων'), 'Λευκαντικό'); assert.equal(said('square with circle laundry symbol'), 'The tumble dryer');
  // The square with a circle has to come before the bare square and the bare circle.
  const at = name => SYMBOLS.findIndex(x => x.name[0] === name); assert.ok(at('The square with a circle') < at('The square') && at('The square with a circle') < at('The circle') && at('A tub with a hand') < at('The tub'));
  for (const x of SYMBOLS) assert.equal(clothes(`${x.name[0].replace(/^(?:The|A) /, '')} laundry symbol`)?.ask, x.name[0]);
});

test('the tie has its steps in order, and tSearch shows these answers', () => {
  const v = clothes('how to tie a tie'); assert.deepEqual(v.lines.slice(0, 5).map(l => l[0]), ['1', '2', '3', '4', '5']); assert.equal(clothes('πώς δένεται η γραβάτα').lines.length, v.lines.length);
  for (const q of ['red wine stain', 'laundry symbols', 'how to tie a tie', 'πώς δένω γραβάτα']) { const a = instant(q, TODAY); assert.equal(a?.kind, 'basic', q); assert.match(a.source[1], /^https:/); }
});
