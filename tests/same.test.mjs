import test from 'node:test'; import assert from 'node:assert/strict';
import { companyOf, offered, placeOf, sharing } from '../stock-trends/same.js';

// Made-up companies.
const ALL = [['SMX', 1, 'Unio Smax Corp'], ['UNBG', 2, 'UNIO BIG FREIGHT INC'], ['UNBG-PA', 2, 'UNIO BIG FREIGHT INC'], ['UHX', 3, 'UNIOHEALTH GROUP INC'], ['ZZF', 4, 'The Unio Foods Company'], ['FUX', 5, 'FIRST UNIO CORP'], ['REUN', 6, 'Reunio Travel'], ['QKR-B', 7, 'QUAKERIDGE DEL'], ['QKR-A', 7, 'QUAKERIDGE DEL'], ['UN', 8, 'Moonbase Inc']];
const at = placeOf(['UHX', 'QKR-B', 'UNBG', 'FUX'].map(k => ({ k }))), of = l => l.map(x => x[0]);

test('of several companies with a word the ones that most funds hold come first, each of them once', () => {
  assert.deepEqual(of(sharing(ALL, 'unio', at)), ['UHX', 'UNBG', 'FUX', 'SMX', 'ZZF']);
  assert.deepEqual(of(sharing(ALL, 'Unio')), ['SMX', 'ZZF', 'UNBG', 'UHX', 'FUX'], 'without the file of the funds the shorter name comes first');
  assert.deepEqual(sharing(ALL, 'un', at), [], 'two letters are in too many names'); assert.deepEqual(sharing(ALL, 'travel', at).map(x => x[0]), ['REUN']);
});
test('a word finds the company that most funds hold, and a ticker or a whole name always its own', () => {
  assert.equal(companyOf(ALL, 'unio', at)[0], 'UHX'); assert.equal(companyOf(ALL, 'UN', at)[0], 'UN'); assert.equal(companyOf(ALL, 'first unio', at)[0], 'FUX');
  assert.equal(companyOf(ALL, 'unio smax', at)[0], 'SMX'); assert.equal(companyOf(ALL, 'QKR', at)[0], 'QKR-B'); assert.equal(companyOf(ALL, 'qkr.a', at)[0], 'QKR-A'); assert.equal(companyOf(ALL, 'nothing here', at), null); assert.equal(companyOf(ALL, '', at), null);
});
test('while somebody types, the ticker comes first and then the companies with the word', () => {
  assert.deepEqual(of(offered(ALL, 'UN', at)).slice(0, 3), ['UN', 'UNBG', 'UNBG-PA']); assert.deepEqual(of(offered(ALL, 'unio', at)), ['UHX', 'UNBG', 'FUX', 'SMX', 'ZZF', 'UNBG-PA', 'REUN']);
  assert.deepEqual(offered(ALL, 'qwerty', at), []);
});
