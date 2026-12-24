import test from 'node:test'; import assert from 'node:assert/strict'; import { nearby } from '../argus/nearby.js';

test('Argus: words that ask for something nearby lead to the page with a map, and the rest is searched', () => {
  const of = q => { const n = nearby(q); return n && [n.phrase, n.name]; };
  assert.deepEqual(['greek church near me', 'Nearest Greek Orthodox church?', 'Ελληνική εκκλησία κοντά μου', 'κοντινότερη ελληνική ταβέρνα'].map(of), [['greek church', 'Greek events'], ['Greek Orthodox church', 'Greek events'], ['Ελληνική εκκλησία', 'Greek events'], ['ελληνική ταβέρνα', 'Greek events']]);
  assert.deepEqual(['coffee nearby', 'where is the closest pharmacy?', 'Φαρμακείο εδώ κοντά;'].map(of), [['coffee', 'Places'], ['pharmacy', 'Places'], ['Φαρμακείο', 'Places']]);
  assert.deepEqual(['near me', 'nearest neighbor algorithm', 'near misses in aviation', 'closest pair of points', 'greek church', ''].map(of), [null, null, null, null, null, null]);
});
