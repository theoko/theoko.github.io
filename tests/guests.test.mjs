import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js'; import * as D from '../getmycoat/pair.js'; import { COUNTRIES, G, LANGS, forgotText, fromPhone, homeCode, pick, ticketText } from '../getmycoat/guest.js'; import { MOST, SIZES, choice, range, sheets } from '../getmycoat/prints.js';

test('guests: every language has every text, and no text is left in English', () => {
  const keys = Object.keys(G.en).sort(); assert.equal(LANGS.length, 13);
  for (const l of LANGS) { const g = G[l], own = Object.keys(g).filter(k => k !== 'rtl' && k !== 'keep').sort(); assert.deepEqual(own, keys.filter(k => k !== 'keep'), l); assert.equal(g.steps.length, 4); assert.match(g.come, /\{h\}/); assert.match(g.when, /\{h\}/); for (const k of own) for (const s of [g[k]].flat()) assert.ok(typeof s === 'string' && s.trim(), `${l}.${k}`); if (l !== 'en') for (const k of ['h', 'show', 'drop', 'dropS', 'desk', 'bad', 'forgot']) assert.notEqual(g[k], G.en[k], `${l}.${k}`); assert.equal(g.cut.length, 2, l); if (l !== 'en') assert.ok(g.cut.every(s => !G.en.cut.includes(s)), l); }
  assert.ok(G.el.keep && G.en.keep); assert.deepEqual(LANGS.filter(l => G[l].rtl), ['ar']);
});
test('guests: a link of ours that has lost its end, or got something hung on it, says so and is nobody’s ticket', () => {
  const st = C.fresh(); st.settings.venue = 'Μπαρ'; const links = [C.ticketLink('', C.checkIn(st, { hanger: 4 }).item, st), C.dropLink('', st), C.requestLink('', { phone: '+12025550143', name: 'Sam', lang: 'de' })]; assert.deepEqual(links.map(l => C.openLink(l).kind), ['ticket', 'drop', 'request']);
  for (const l of links) { for (let n = 3; n < l.length; n++) assert.deepEqual(C.openLink(l.slice(0, n)), { kind: 'cut' }, l.slice(0, n)); for (const more of ['.', ' thanks', '%20']) assert.deepEqual(C.openLink(l + more), { kind: 'cut' }); }
  for (const other of ['', '#', '#desk', '#home', '#coat=abc', '#t', '#p=abc', '#h=0']) assert.equal(C.openLink(other), null, other); assert.equal(C.openLink('#h=7').kind, 'hanger');
});
test('guests: the phone decides the language, and English is what remains', () => {
  assert.equal(pick(['de-AT', 'en']), 'de'); assert.equal(pick(['sv-SE', 'fr-CA']), 'fr'); assert.equal(pick(['zh-Hans-CN']), 'zh'); for (const l of [['pt-BR'], [], undefined, [''], ['constructor']]) assert.equal(pick(l), 'en');
});
test('guests: the country code starts from the language of the phone, and from the venue when that says nothing', () => {
  assert.equal(homeCode('de-AT', '30'), '43'); assert.equal(homeCode('de', '30'), '49'); assert.equal(homeCode('sv-SE', '30'), '46'); assert.equal(homeCode('en-US', '30'), '30'); assert.equal(homeCode('ar', '30'), '30'); assert.equal(homeCode('', '44'), '44'); assert.ok(Object.values(COUNTRIES).every(n => /^\d{1,3}$/.test(n)));
});
test('guests: a number with its country code, in the ways people type it', () => {
  for (const [raw, code, want] of [['691 234 5678', '30', '+306912345678'], ['306912345678', '30', '+306912345678'], ['2025550143', '30', null], ['0151 23456789', '49', '+4915123456789'], ['4915123456789', '49', '+4915123456789'], ['612 345 678', '34', '+34612345678'], ['8 916 123 45 67', '7', '+79161234567'], ['20123456', '45', '+4520123456'], ['1 202 555 0143', '1', '+12025550143'], ['+12025550143', '30', '+12025550143'], ['0044 7400 123456', '30', '+447400123456'], ['12345', '49', null], ['', '30', null], ['612345678', '', null]]) assert.equal(C.guestPhone(raw, code), want, `${raw} ${code}`);
});
test('guests: the language goes with the code to the desk and stays on the coat, and never to a second device', () => {
  const link = C.requestLink('https://x.example/', { phone: '+4915123456789', name: 'Sam', lang: 'de' }), x = C.readLink(link); assert.equal(x.lang, 'de'); assert.equal('lang' in C.readLink(C.requestLink('https://x.example/', { phone: '+1', name: '', lang: 'xx' })), false);
  const st = C.fresh(), r = C.checkIn(st, { hanger: 1, phone: x.phone, name: x.name, lang: x.lang }); assert.equal(r.item.lang, 'de'); assert.match(ticketText(r.item, st, 'u', r.item.lang), /^Willkommen!\nGarderobennummer: 1\n/); assert.equal(C.speak(r.state, r.item.id, 'fr').item.lang, 'fr'); assert.equal('lang' in C.checkIn(st, { hanger: 1 }).item, false);
  assert.equal('lang' in D.outward(r.item), false); const back = { ...D.outward(r.item), status: 'collected', out: r.item.in + 5, u: Date.now() + 9 }; assert.equal(D.merge(r.state, [back]).items[0].lang, 'de'); assert.equal(D.merge(r.state, [back]).items[0].status, 'collected');
  assert.equal(fromPhone('+4915123456789', 'el'), 'de'); assert.equal(fromPhone('+35799123456', 'en'), 'el'); assert.equal(fromPhone('+12025550143', 'el'), 'en'); assert.equal(fromPhone('', 'el'), 'el'); st.settings = { ...st.settings, venue: 'Bar', pickup: '11:00 - 15:00' }; assert.match(forgotText({ hanger: 9 }, st, 'it'), /^Bar: .*\n.*\(11:00 - 15:00\).*\nNumero del guardaroba: 9$/);
});
test('prints: a number on a hanger opens that hanger and carries nothing else', () => {
  assert.equal(C.hangerLink('https://x.example/', 7), 'https://x.example/#h=7'); assert.deepEqual(C.readLink('https://x.example/#h=7'), { kind: 'hanger', hanger: 7 }); for (const s of ['#h=0', '#h=', '#h=123456', '#h=1a', 'h=7']) assert.equal(C.readLink(s), null);
});
test('prints: every number stands on one sheet, once', () => {
  for (const [k, { across, down }] of Object.entries(SIZES)) { const l = sheets(1, 130, k), per = across * down; assert.deepEqual(l.flat(), Array.from({ length: 130 }, (_, i) => i + 1)); assert.equal(l.length, Math.ceil(130 / per)); assert.ok(l.every(x => x.length <= per)); }
  assert.deepEqual(range('5', '9'), [5, 9]); assert.deepEqual(range(1, MOST), [1, MOST]); for (const [a, b] of [[0, 5], [9, 5], ['', 5], [1, MOST + 1], ['x', 3], [1, 1e6]]) assert.equal(range(a, b), null);
});
test('prints: a saved choice from another version cannot break the poster', () => {
  assert.deepEqual(choice(undefined, 'el'), { langs: ['el', 'en'], form: 'a4', price: false, until: true }); assert.equal(choice({ until: false }, 'el').until, false); assert.deepEqual(choice(null, 'en').langs, ['en']); assert.deepEqual(choice({ langs: ['de', 'de', 'xx', 5, 'el'], form: 'huge', price: 1 }, 'el'), { langs: ['de', 'el'], form: 'a4', price: true, until: true }); assert.equal(choice({ langs: LANGS }, 'el').langs.length, 6);
});
test('a phone number with a digit too many or too few is refused, and the short ones of other countries are read', () => {
  for (const [raw, cc, want] of [['697 123 4567', '30', '+306971234567'], ['69712345678', '30', null], ['697123456', '30', null], ['+30 697 123 456', '44', null], ['0697 1234567', '30', '+306971234567'], ['12125550123', '30', null], ['99 123456', '357', '+35799123456'], ['+357 99 1234567', '30', null], ['612 345 678', '34', '+34612345678'], ['0151 23456789', '49', '+4915123456789'], ['8 912 345-67-89', '7', '+79123456789'], ['٦٩٧١٢٣٤٥٦٧', '30', '+306971234567'], ['+۳۰۶۹۷۱۲۳۴۵۶۷', '1', '+306971234567'], ['6971234567', '', '+6971234567'], ['697123', '', null]]) assert.equal(C.phone(raw, cc), want, `${raw} in ${cc}`);
  assert.equal(C.guestPhone('2101234567', '30'), null); assert.equal(C.guestPhone('+30 210 1234567', '30'), '+302101234567'); assert.equal(C.guestPhone('6971234567', ''), null);
});
test('the desk finds a phone by its first and by its last digits', () => {
  const st = { ...C.fresh(), items: [['a', 1, '+306971234567'], ['b', 2, '+306999971230'], ['c', 3, '+447700900123']].map(([id, hanger, phone]) => ({ id, hanger, phone, name: '', note: '', status: 'active', in: hanger })) }, ids = q => C.search(st, q).map(i => i.id);
  assert.deepEqual(ids('4567'), ['a']); assert.deepEqual(ids('69 71'), ['a']); assert.deepEqual(ids('+30697'), ['a']); assert.deepEqual(ids('7700 9'), ['c']); assert.deepEqual(ids('1234'), []); assert.deepEqual(ids('0697 123 4567'), ['a']); assert.deepEqual(ids('2'), ['b']);
});
