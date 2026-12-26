import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js';
import * as D from '../getmycoat/pair.js';

const FP = Array.from({ length: 32 }, (_, i) => (i * 7 % 256).toString(16).padStart(2, '0').toUpperCase()).join(':');
const sdp = (cands, o = {}) => ['v=0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', ...cands.map((c, i) => `a=candidate:${100 + i} 1 ${c}`), `a=ice-ufrag:${o.user || 'aB3+'}`, 'a=ice-pwd:secretsecretsecretsecre/', `a=fingerprint:sha-256 ${FP}`, 'a=setup:actpass', ''].join('\r\n');
const take = (st, o, at) => { const r = C.checkIn(st, o, at); assert.ok(r.ok, r.error); return D.stamp(st, r.state, at); }, back = (st, id, at) => D.stamp(st, C.giveBack(st, id, at).state, at);
const start = (night, settings = {}) => ({ ...C.fresh(), night: { started: night }, settings: { ...C.DEFAULTS, ...settings } });
/** Two devices without a network: what one sends, the other hears, until both are quiet. */
function talk(a, b, say) { const st = [a, b], q = say.map(([to, m]) => [to, JSON.parse(JSON.stringify(m))]); let n = 0; while (q.length) { assert.ok(++n < 20, 'they never stop talking'); const [to, m] = q.shift(); if (m.t === 'hello') { const r = D.greet(st[to], m, 'pair-1', to); st[to] = r.state; if (r.late) q.push([1 - to, JSON.parse(JSON.stringify(r.late))]); if (r.reply) q.push([1 - to, JSON.parse(JSON.stringify(r.reply === 'hello' ? D.hello(st[to], 'pair-1') : D.coats(st[to])))]); } else st[to] = D.hear(st[to], m); } return st; }
const meet = (a, b) => talk(a, b, [[1, D.hello(a, 'pair-1')], [0, D.hello(b, 'pair-1')]]);
const list = st => st.items.map(i => `${i.hanger} ${i.status}`).sort();

test('pair: a code holds what a connection needs and nothing about a guest', () => {
  const s = sdp(['udp 2113937151 192.168.1.20 50000 typ host generation 0', 'udp 2113937150 fe80::1 50001 typ host', 'tcp 1518280447 192.168.1.20 9 typ host tcptype active']), url = D.inviteLink('https://x.example/', { id: 'pair-1', venue: 'Θέατρο', sdp: s }), r = D.readPair(url);
  assert.deepEqual([r.kind, r.id, r.venue], ['invite', 'pair-1', 'Θέατρο']); assert.ok(url.length < 260, String(url.length));
  assert.match(r.sdp, /a=candidate:1 1 udp 2113937151 192\.168\.1\.20 50000 typ host/); assert.doesNotMatch(r.sdp, /fe80|tcp /); assert.ok(r.sdp.includes(`a=fingerprint:sha-256 ${FP}`) && r.sdp.includes('a=ice-ufrag:aB3+\r\n') && r.sdp.includes('a=setup:actpass'));
  const a = D.readPair(D.answerLink('https://x.example/', { id: 'pair-1', sdp: sdp(['udp 1 3f0c1c7e-0000-4000-8000-000000000000.local 40000 typ host']) })); assert.equal(a.kind, 'answer'); assert.match(a.sdp, /\.local 40000 typ host/); assert.match(a.sdp, /a=setup:active/);
});
test('pair: the screen stays on with one lock, however often it is asked for, and none is left over', async () => {
  const asked = []; let held = 0, seen = true; const wake = { request: () => new Promise((ok, no) => asked.push({ no, ok: () => { held++; const l = { released: false, async release() { if (!l.released) held--; l.released = true; } }; ok(l); return l; } })) }, keep = D.lamp(wake, () => seen), rest = () => new Promise(r => setImmediate(r));
  keep(true); keep(true); assert.equal(asked.length, 1, 'a tap on the name of a field makes two clicks'); const l = asked[0].ok(); await rest(); keep(true); assert.deepEqual([asked.length, held], [1, 1]);
  l.release(); seen = false; keep(true); assert.equal(asked.length, 1, 'the browser takes it away from a page that is hidden'); seen = true; keep(true); assert.equal(asked.length, 2); keep(false); asked[1].ok(); await rest(); assert.equal(held, 0, 'the connection ended before the browser answered');
  keep(true); asked[2].no(new Error('NotAllowedError')); await rest(); keep(true); assert.equal(asked.length, 4, 'after a no, the next tap asks again'); keep(false); keep(true); asked[3].ok(); await rest(); assert.deepEqual([asked.length, held], [4, 1]); keep(false); await rest(); assert.equal(held, 0); await D.lamp({ request: undefined }, () => true)(true);
});
test('pair: a code that somebody changed is refused', () => {
  assert.equal(D.readPair('https://x.example/#p=abc'), null); assert.equal(D.readPair('https://x.example/#t=abc'), null); const good = D.squeeze(sdp(['udp 1 10.0.0.2 1000 typ host']));
  assert.ok(D.stretch(good, 'offer')); for (const [i, v] of [[0, 'a\r\nb=1'], [1, ''], [2, 'short'], [3, ['10.0.0.2\r\na=x', 1000]], [3, ['10.0.0.2', 99999]]]) { const p = [...good]; p[i] = v; assert.equal(D.stretch(p, 'offer'), null, JSON.stringify(v)); }
});
test('pair: names and phone numbers never leave the device that has them', () => {
  const a = take(start(1000), { hanger: 1, phone: '2025550143', name: 'Test Guest', note: 'Black' }, 2000), said = JSON.stringify([D.hello(a, 'pair-1'), D.coats(a), D.news(start(1000), a)]); assert.doesNotMatch(said, /5550143|Test Guest/); assert.match(said, /Black/);
  const [x, y] = meet(a, start(9000)); assert.deepEqual([y.items[0].phone, y.items[0].name, y.items[0].far, y.items[0].note], ['', '', true, 'Black']); assert.equal(x.items[0].name, 'Test Guest');
  const back2 = D.hear(x, D.coats(back(y, y.items[0].id, 9500))); assert.deepEqual([back2.items[0].status, back2.items[0].name], ['collected', 'Test Guest'], 'the owner keeps the name when the other one gives the coat back');
});
test('pair: on the first meeting the second device joins the night of the first, and nothing is closed', () => {
  const a = take(take(start(1000, { venue: 'Theatre', price: 2, hangers: 50 }), { hanger: 1 }, 2000), { hanger: 2 }, 2100), b = take(start(9000), { hanger: 7 }, 9100), [x, y] = meet(a, b);
  assert.deepEqual(list(x), ['1 active', '2 active', '7 active']); assert.deepEqual(list(y), list(x)); assert.deepEqual([x.night.started, y.night.started, x.past.length, y.past.length], [1000, 1000, 0, 0]); assert.deepEqual([y.settings.venue, y.settings.price, y.settings.hangers], ['Theatre', 2, 50]);
  assert.deepEqual([C.nextHanger(x), C.nextHanger(y)], [3, 4], 'one offers odd hangers, the other even'); assert.equal(C.nextHanger({ ...y, settings: { ...y.settings, hangers: 3 } }), 3, 'and any other when its own are full');
});
test('pair: both work alone for a while and the later change wins', () => {
  let [x, y] = meet(take(take(start(1000), { hanger: 1 }, 2000), { hanger: 2 }, 2100), start(1500)); const id = h => x.items.find(i => i.hanger === h).id;
  const a = take(back(x, id(1), 3000), { hanger: 5 }, 3100), b = take(back(y, id(2), 3050), { hanger: 5 }, 3200); [x, y] = meet(a, b); assert.deepEqual(list(x), ['1 collected', '2 collected', '5 active', '5 active']); assert.deepEqual(list(y), list(x)); assert.deepEqual(D.clashes(x), [5]);
  const undone = D.stamp(x, C.undo(x, id(1)).state, 4000); y = D.hear(y, D.news(x, undone)[0]); assert.equal(y.items.find(i => i.id === id(1)).status, 'active'); assert.deepEqual(D.news(x, x), []);
  assert.equal(D.merge(y, [{ ...D.outward(y.items[0]), u: 1, status: 'cancelled' }]), y, 'an old message changes nothing');
});
test('pair: one device closes the night, also when the other one was away', () => {
  let [x, y] = meet(take(take(start(1000), { hanger: 1, paid: true }, 2000), { hanger: 2 }, 2100), start(1500)); const one = x.items.find(i => i.hanger === 1).id; x = back(x, one, 2500); y = D.hear(y, D.coats(x));
  const closed = C.closeNight(x, 5000), near = D.news(x, closed).reduce(D.hear, y); assert.deepEqual(list(near), ['2 active']); assert.deepEqual([near.night.started, near.past[0].total, near.past[0].paid], [5000, 2, closed.past[0].paid]);
  const away = take(y, { hanger: 9 }, 5200), [p, q] = meet(closed, away); assert.deepEqual(list(p), ['2 active', '9 active']); assert.deepEqual(list(q), list(p)); assert.deepEqual([p.night.started, q.night.started, q.past.length], [5000, 5000, 1]);
  const [g, w] = meet(closed, back(y, y.items.find(i => i.hanger === 2).id, 4000)); assert.deepEqual([list(g), list(w)], [[], []], 'a coat given back before the other one closed is not inside again');
  for (const s of [g, w]) assert.deepEqual([s.past.length, list({ items: s.past[0].items }), s.past[0].total, s.past[0].returned, s.past[0].left], [1, ['1 collected', '2 collected'], 2, 2, 0], 'both count it in the night in which it left');
  const [r, s] = meet(y, closed); assert.deepEqual([list(r), r.night.started, r.past.length], [list(s), 5000, 1], 'the same when the first device was the one away');
});
test('pair: settings travel, and nonsense from outside is dropped', () => {
  const [x, y] = meet(start(1000), start(2000)), set = { ...x, settings: { ...x.settings, price: 5, keepPhones: true } }, n = D.news(x, set); assert.equal(n.length, 1); const z = D.hear(y, n[0]); assert.deepEqual([z.settings.price, z.settings.keepPhones], [5, false], 'keeping phone numbers is each device’s own choice');
  assert.deepEqual(D.hear(y, { t: 'settings', settings: { price: 'free', hangers: -1, currency: '<b>', venue: 7 } }).settings, y.settings);
  assert.equal(D.hear(y, { t: 'items', night: 1000, items: [null, { id: 'x' }, { id: 'x', hanger: 1, status: 'gone', in: 1, u: 1 }, { id: 'x', hanger: 0, status: 'active', in: 1, u: 1 }] }), y); assert.equal(D.hear(y, { t: 'close', at: 'now' }), y); assert.equal(D.hear(y, { t: 'items', night: 999, items: x.items }), y);
});
