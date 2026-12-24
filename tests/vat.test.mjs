// The value added tax of Greece, of its islands and of the other countries of the Union.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RATES, vat } from '../tsearch/vat.js';
import { CLUBS } from '../tsearch/clubs.js';
import { instant } from '../tsearch/instant.js';

const said = q => vat(q)?.answer ?? null;

test('all 27 countries have a rate between the lowest that the Union allows and 27%', () => {
  assert.equal(CLUBS.eu.all.length, 27); for (const c of CLUBS.eu.all) { assert.ok(RATES[c]?.[0] >= 15 && RATES[c][0] <= 27, c); assert.ok(RATES[c].slice(1).every(r => r < RATES[c][0]), c); }
});

test('Greece, what belongs to which rate, and the islands', () => {
  for (const [q, a] of [['ΦΠΑ', '24%'], ['Φ.Π.Α.', '24%'], ['πόσο είναι ο φπα', '24%'], ['vat in greece', '24%'], ['φπα στα βιβλία', '6%'], ['φπα στα τρόφιμα', '13%'], ['φπα στα ρούχα', '24%'], ['φπα στα νησιά', '17%, 9% και 4%'], ['vat on books in greece', '6%']]) assert.equal(said(q), a, q);
  assert.match(vat('φπα καφέ').lines[0], /τραπέζι έχει 24%/);
});

test('another country, the highest and the lowest', () => {
  for (const [q, a] of [['vat germany', '19%'], ['φπα γερμανίας', '19%'], ['vat in finland', '25.5%'], ['φπα φινλανδία', '25,5%'], ['vat rate in the uk', '20%'], ['highest vat in europe', 'Hungary, 27%'], ['χαμηλότερος φπα στην ευρώπη', 'Λουξεμβούργο, 17%']]) assert.equal(said(q), a, q);
  assert.match(vat('vat hungary').lines.join(' '), /The highest of the 27/); assert.match(vat('vat denmark').lines.join(' '), /There is no lower rate/); assert.doesNotMatch(vat('vat uk').lines.join(' '), /of the 27/);
});

test('sums and papers are not questions about a rate', () => {
  for (const q of ['100 ευρώ με φπα', 'φπα 24', 'vat', 'vat number', 'δήλωση φπα', 'επιστροφή φπα', 'vat usa', 'vat on books', 'private']) assert.equal(vat(q), null, q);
  assert.equal(instant('100 ευρώ με φπα', '2026-12-24').kind, 'handy'); assert.equal(instant('φπα γαλλία', '2026-12-24').answer, '20%');
});
