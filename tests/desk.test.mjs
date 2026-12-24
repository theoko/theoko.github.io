// GetMyCoat at a real desk: names typed in a hurry, tickets with several coats, a night that begins with coats of the last one, and a page that opens without a connection.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as C from '../getmycoat/store.js'; import * as N from '../getmycoat/nights.js'; import { T } from '../getmycoat/i18n.js';
const H = 36e5, NINE = +new Date(2026, 0, 10, 21), take = (st, o, at = NINE) => { const r = C.checkIn(st, o, at); assert.ok(r.ok, r.error); return r.state; }, hang = l => l.map(i => i.hanger).sort((a, b) => a - b);

test('desk: a name is found in a hurry: without accents, in capitals, in the other alphabet, without its signs', () => {
  let st = C.fresh(); for (const [hanger, name, note] of [[1, 'Νίκος', 'Μαύρο, μακρύ'], [2, 'Nikos', ''], [3, 'O’Brien', ''], [4, 'Ζωή & Λία', 'Κόκκινο κασκόλ'], [5, 'Λευτέρης', ''], [6, 'Müller', ''], [7, 'Χρήστος', ''], [8, 'Αγγελική', '']]) st = take(st, { hanger, name, note });
  for (const q of ['Νίκος', 'νικος', 'ΝΙΚΟΣ', 'nikos', 'Νικ']) assert.deepEqual(hang(C.search(st, q)), [1, 2], q);
  for (const [q, n] of [["O'Brien", 3], ['obrien', 3], ['ζωη λια', 4], ['Λία Ζωή', 4], ['κοκκινο', 4], ['lefteris', 5], ['muller', 6], ['Christos', 7], ['angeliki', 8], ['μαυρο μακρυ', 1]]) assert.deepEqual(hang(C.search(st, q)), [n], q);
  for (const q of ['', '  ', 'Μαρία', 'νικος λια']) assert.deepEqual(C.search(st, q), [], q); assert.deepEqual(hang(C.search(st, '4')), [4], 'a number is still a hanger');
});
test('desk: a ticket opens every coat that still hangs, also when its first one has left', () => {
  let st = take(C.fresh(), { hanger: 12 }); const first = st.items[0], ticket = { kind: 'ticket', id: first.id }; for (const hanger of [31, 32]) st = take(st, { hanger, party: first.id }, NINE + hanger); st = take(st, { hanger: 5 });
  assert.deepEqual(hang(C.opened(st, ticket).coats), [12, 31, 32]); assert.equal(C.opened(st, ticket).gone, null);
  st = C.giveBack(st, first.id).state; st = C.giveBack(st, st.items[2].id).state; const left = C.opened(st, ticket); assert.deepEqual(hang(left.coats), [31], 'the guest still gets this one'); assert.equal(left.gone.hanger, 12);
  st = C.giveBack(st, left.coats[0].id).state; assert.deepEqual(C.opened(st, ticket).coats, []); assert.equal(C.opened(st, ticket).gone.id, first.id); assert.equal(C.opened(st, { kind: 'ticket', id: 'elsewhere' }), null);
  assert.deepEqual(hang(C.opened(st, { kind: 'hanger', hanger: 5 }).coats), [5]); assert.deepEqual(C.opened(st, { kind: 'hanger', hanger: 12 }).coats, []);
  const two = { ...st, items: [...st.items, { ...st.items[3], id: 'from-the-other-device' }] }; assert.equal(C.opened(two, { kind: 'hanger', hanger: 5 }).coats.length, 2, 'both coats of a number that was used twice');
});
test('desk: when nobody closed the night before, the hours are those of tonight', () => {
  let st = { ...C.fresh(), night: { started: NINE } }; const at = (day, h) => NINE + (day * 24 + h - 21) * H; for (const [n, day, h] of [[1, 0, 22], [2, 0, 23], [3, 1, 2], [4, 4, 21], [5, 4, 23], [6, 5, 1]]) st = take(st, { hanger: n }, at(day, h)); const s = C.stats(st, at(5, 3) + 6e5);
  assert.deepEqual(s.series.map(x => x[1]), [1, 0, 1, 0, 1, 0, 0]); assert.equal(s.series[0][0], at(4, 21)); assert.equal(s.total, 6); assert.deepEqual(C.stats(C.fresh()).series, []);
});
test('desk: after "one more coat", the code of somebody else starts a ticket of its own', () => {
  const more = { party: 'first', phone: '+306911111111', name: 'Νίκος', lang: 'el', paid: true, how: 'card', hanger: 7, note: 'Γκρι' }, code = { kind: 'request', phone: '+306922222222', name: 'Alex', lang: 'en' };
  assert.deepEqual(C.asked(more, code, '30'), { hanger: 7, note: 'Γκρι', phone: '+306922222222', name: 'Alex', lang: 'en' }, 'what was typed for this coat stays, what belongs to the guest before goes');
  for (const phone of ['+306911111111', '691 111 1111', undefined]) assert.equal(C.asked({ ...more, phone }, { ...code, phone: '+306911111111' }, '30').party, 'first', `the same guest, or nobody can tell: ${phone}`);
  assert.deepEqual(C.asked({ hanger: 3, paid: true }, code, '30'), { hanger: 3, paid: true, phone: '+306922222222', name: 'Alex', lang: 'en' });
});
test('desk: a number the way people of the country write it, also when it is shorter than ten digits', () => {
  for (const [raw, country, want] of [['612 345 678', '34', '+34612345678'], ['99 123456', '357', '+35799123456'], ['20 12 34 56', '45', '+4520123456'], ['0151 23456789', '49', '+4915123456789'], ['691234567', '30', null], ['555 0143', '1', null], ['12345', '34', null]]) assert.equal(C.phone(raw, country), want, `${raw} in ${country}`);
});
test('desk: when the device is full, old nights keep their numbers without their lists', () => {
  let st = C.fresh(); for (let n = 0; n < 5; n++) { for (let hanger = 1; hanger <= 4; hanger++) st = take(st, { hanger, paid: true }, NINE + n * 24 * H + hanger * 6e5); for (const i of C.active(st)) st = C.giveBack(st, i.id, NINE + n * 24 * H + 4 * H).state; st = C.closeNight(st, NINE + n * 24 * H + 7 * H); }
  const at = NINE + 9 * 24 * H, all = N.nights(st, at); for (const lists of [3, 0]) { const less = { ...st, past: N.trim(st.past, lists) }; assert.ok(JSON.stringify(less).length < JSON.stringify(st).length); assert.deepEqual(N.overview(N.nights(less, at)), N.overview(all)); }
});
test('desk: a sentence has a place for every number it is given', () => {
  for (const l of ['en', 'el']) for (const [k, ...names] of [['out', 'n'], ['outs', 'n'], ['gone', 'n'], ['undoBusy', 'n'], ['goneAt', 't'], ['lateN', 'd'], ['lateQ', 'd'], ['aPace', 'm', 'a', 'b'], ['aPaceOne', 'a', 'b'], ['found', 'n'], ['onList', 'n'], ['beyond', 'n'], ['freeOne', 'n'], ['freeOwn', 'n', 'k'], ['shelfFull', 'n', 'a', 'b'], ['ownBad', 'n'], ['clash', 'n'], ['nBasis1', 'a'], ['nBasis', 'n', 'a', 'b'], ['nTight', 'd', 'n', 'h']]) { const has = [...T[l][k].matchAll(/\{(\w)\}/g)].map(m => m[1]); assert.deepEqual([...new Set(has)].sort(), names.sort(), `${l}.${k}`); }
});
test('desk: the offline copy has every script, style and font that the page names', () => {
  const dir = new URL('../getmycoat/', import.meta.url), list = fs.readFileSync(new URL('sw.js', dir), 'utf8').match(/FILES = \[(.*?)\]/)[1].match(/'[^']+'/g).map(s => new URL(s.slice(1, -1), dir).pathname), html = fs.readFileSync(new URL('index.html', dir), 'utf8');
  const asked = [...html.matchAll(/(?:href|src)="([^"?#]+\.(?:js|mjs|css|svg|png|webmanifest))|url\(([^)]+)\)|"(\.\.?\/[^"]+\.m?js)":/g)].map(m => new URL(m[1] || m[2] || m[3], dir).pathname); assert.ok(asked.length > 25, String(asked.length)); assert.deepEqual([...new Set(asked)].filter(f => !list.includes(f)), []);
  assert.deepEqual(list.filter((f, i) => list.indexOf(f) !== i), [], 'a browser keeps nothing at all when one file is named twice');
});
test('desk: no rule for the page is also a rule for the ticket on paper', () => {
  const read = f => fs.readFileSync(new URL('../getmycoat/' + f, import.meta.url), 'utf8'), paper = new Set([...read('slip.js').matchAll(/class: [^'}]*'([\w ]+)'/g)].flatMap(m => m[1].split(' '))); for (const c of ['slip', 'stub', 'many', 'strong']) assert.ok(paper.has(c), c);
  const rules = read('coat.css').replace(/\/\*.*?\*\//gs, '').match(/[^{}]+(?=\{)/g).flatMap(s => s.split(',')).map(s => s.trim()); assert.ok(rules.length > 200, String(rules.length));
  assert.deepEqual(rules.filter(s => { const c = [...s.matchAll(/\.([\w-]+)/g)].map(m => m[1]); return c.length && c.every(x => paper.has(x)); }), []);
});
