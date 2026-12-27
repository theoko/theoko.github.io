// "Ready for tonight?" of GetMyCoat: what a desk should put right before the doors open. All nights here are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LINES, asksReady, most, own, ready } from '../getmycoat/ready.js';
import { checkIn, fresh } from '../getmycoat/store.js';
import { nightOf } from '../getmycoat/nights.js';
import { readFileSync, readdirSync } from 'node:fs';

const H = 36e5, D = 24 * H, now = +new Date(2026, 10, 14, 19, 30); // a Saturday, before the doors open
const of = (l, id) => l.find(x => x.id === id), level = (l, id) => of(l, id)?.level;
/** A closed night: n coats, all hanging at one moment. */
const night = (ago, n) => { const at = now - ago * D + 3 * H; return { from: at, to: at + 7 * H, total: n, returned: n, left: 0, paid: n * 3, items: Array.from({ length: n }, (_, k) => ({ id: `${ago}-${k}`, hanger: k + 1, status: 'collected', in: at + k * 6e4, out: at + 6 * H + k * 1e4, pieces: 1, price: 3, paid: true, name: '', phone: '', note: '' })) }; };
const desk = (over = {}, past = []) => { const s = fresh(); return { ...s, settings: { ...s.settings, venue: 'Made Up Club', hangers: 100, until: '05:00', float: 50, ...over }, past, night: { started: now - H } }; };

test('a list that is just as it came asks about everything that nobody has set', () => {
  const s = fresh(), l = ready({ ...s, night: { started: now } }, {}, { now, cash: n => `€${n}` });
  assert.deepEqual(['room', 'venue', 'price', 'until', 'till'].map(id => level(l, id)), [1, 1, 1, 1, 1]); assert.match(of(l, 'room').text[0], /300 hangers/); assert.match(of(l, 'price').text[1], /€3/);
  assert.equal(l.some(x => x.level > 1), false, 'nothing here stops a night');
});
test('a desk that is set has nothing to put right', () => {
  const l = ready(desk(), { offline: true, kept: true, camera: 'granted', clock: 900, battery: { level: 1, charging: false }, space: 5e9, saved: now }, { now });
  assert.deepEqual(l.filter(x => x.level).map(x => x.id), []); assert.match(of(l, 'until').text[0], /05:00/); assert.match(of(l, 'battery').text[0], /100%\.$/);
});
test('the hangers are held against the nights of the same weekday', () => {
  const past = [7, 14, 21].map((d, i) => night(d, [60, 90, 80][i])), l = n => ready(desk({ hangers: n }, past), {}, { now });
  assert.equal(level(l(100), 'room'), 0); assert.match(of(l(100), 'room').text[0], /^100 hangers are free\. On the last 3 Saturdays up to 90 coats hung at once, usually 80\.$/); assert.match(of(l(100), 'room').text[1], /^100 κρεμάστρες είναι ελεύθερες\. Στα τελευταία 3 Σάββατα κρέμονταν μαζί ως και 90 παλτά, συνήθως 80\.$/);
  assert.equal(level(l(85), 'room'), 1, 'enough on most nights, but not on the fullest'); assert.equal(level(l(70), 'room'), 2, 'too few for a usual night'); assert.equal(of(l(70), 'room').go, 'settings');
});
test('coats that came tonight already do not make the night look smaller', () => {
  let s = desk({ hangers: 82 }, [7, 14, 21].map(d => night(d, 80))); for (let k = 1; k <= 10; k++) s = checkIn(s, { hanger: k }, now - 6e4 * k).state;
  const r = of(ready(s, {}, { now }), 'room'); assert.equal(r.level, 0); assert.match(r.text[0], /^There is room for 82 coats tonight\./); assert.match(r.text[1], /^Απόψε χωράνε 82 παλτά\./);
});
test('the most coats at once are counted by the hour, not by the night', () => {
  const s = desk().settings, i = (a, b, more) => ({ hanger: 1, status: 'collected', in: a, out: b, ...more });
  assert.equal(most([i(1, 5), i(2, 6), i(5, 9), i(7, 9)], s), 2, 'a coat that leaves makes room for the one that comes'); assert.equal(most([i(1, 0), i(2, 0), i(3, 4, { status: 'cancelled' })], s), 2); assert.equal(most([], s), 0);
});
test('a night that was never closed and coats left behind come first', () => {
  let s = desk(); s.night = { started: now - 26 * H }; s = checkIn(s, { hanger: 1, name: 'Example Guest' }, now - 20 * H).state; s = checkIn(s, { hanger: 2 }, now - 20 * H).state;
  const l = ready(s, {}, { now }); assert.equal(l[0].id, 'late'); assert.equal(l[0].level, 2); assert.match(of(l, 'left').text[0], /^2 coats of another night still hang here\. Put them aside/); assert.match(of(l, 'left').text[1], /^2 παλτά .* κρέμονται ακόμη\. Βάλτε τα/);
  assert.equal(JSON.stringify(l).includes('Example'), false, 'no name of a guest in it');
});
test('no hanger is free', () => { const s = checkIn(desk({ hangers: 1 }), { hanger: 1 }, now - 20 * H).state; assert.equal(level(ready(s, {}, { now }), 'room'), 2); });
test('a free coat check needs no change in the drawer', () => { const l = ready(desk({ price: 0, float: 0 }), {}, { now }); assert.match(of(l, 'price').text[0], /free of charge/); assert.equal(of(l, 'till'), undefined); assert.equal(level(ready(desk({ float: 0 }), {}, { now }), 'till'), 1); });
test('the device: what it says counts, and what it does not say is left out', () => {
  const l = d => ready(desk(), d, { now }), ids = ['offline', 'camera', 'battery', 'clock', 'space', 'kept', 'pair', 'backup']; assert.deepEqual(ids.filter(id => of(l({}), id)), []);
  assert.equal(level(l({ offline: false }), 'offline'), 2); assert.equal(level(l({ kept: false }), 'kept'), 1); assert.equal(of(l({ kept: false }), 'kept').act, 'keep'); assert.equal(level(l({ space: 2e7 }), 'space'), 1); assert.equal(of(l({ space: 2e9 }), 'space'), undefined);
  assert.deepEqual(['granted', 'prompt', 'denied', 'none'].map(camera => level(l({ camera }), 'camera')), [0, 1, 2, 1]); assert.equal(of(l({ camera: 'prompt' }), 'camera').act, 'camera'); assert.equal(of(l({ camera: 'none' }), 'camera').act, undefined);
  const b = (n, charging) => level(l({ battery: { level: n, charging } }), 'battery'); assert.deepEqual([b(0.9, false), b(0.5, false), b(0.2, false), b(0.2, true)], [0, 1, 2, 0]);
  assert.equal(level(l({ clock: 90e3 }), 'clock'), 0); assert.match(of(l({ clock: 7 * 6e4 }), 'clock').text[0], /7 minutes fast/); assert.match(of(l({ clock: -H }), 'clock').text[1], /60 λεπτά πίσω/);
});
test('a backup is asked for when some nights are nowhere else', () => {
  const past = n => Array.from({ length: n }, (_, k) => night(k + 1, 3)), b = (n, saved) => of(ready(desk({}, past(n)), { saved }, { now }), 'backup');
  assert.equal(b(0), undefined); assert.equal(b(1).level, 0); assert.match(b(1).text[0], /^1 night is only on this device/); assert.equal(b(3).level, 1); assert.equal(b(3).act, 'backup');
  assert.equal(b(5, now - 2.5 * D).level, 0); assert.equal(b(8, now - 9 * D).level, 1); assert.match(b(8, now - 9 * D).text[1], /πέρασαν 8 βραδιές/); assert.match(b(2, now).text[0], /^The backup is from 2026-11-14\.$/);
});
test('a second device that was tied to this one', () => { const s = { ...desk(), pair: { id: 'x' } }; assert.equal(level(ready(s, { linked: false }, { now }), 'pair'), 1); assert.equal(level(ready(s, { linked: true }, { now }), 'pair'), 0); });
test('a practice night asks nothing about keeping the list', () => { const l = ready(desk({}, [night(1, 3), night(2, 3), night(3, 3)]), { kept: false, linked: false }, { now, practice: true }); assert.deepEqual(['kept', 'pair', 'backup'].filter(id => of(l, id)), []); });
test('every line has both languages, and the Greek one no English sentence', () => {
  const all = [ready(fresh(), { offline: false, kept: false, space: 1, camera: 'prompt', clock: 9e6, battery: { level: 0.1, charging: false } }, { now }), ready(desk({}, [night(7, 9)]), { offline: true, kept: true, camera: 'denied', clock: 0, battery: { level: 0.1, charging: true }, saved: now }, { now })].flat();
  for (const x of all) { assert.equal(x.text.length, 2); assert.match(x.text[0], /[.?]$/); assert.match(x.text[1], /[.;]$/); assert.doesNotMatch(x.text[0], /[α-ω]/i); assert.doesNotMatch(x.text[1].replace(/browser/g, ''), /[a-z]{3,}/i, x.text[1]); assert.doesNotMatch(x.text.join(), /undefined|NaN|null/); }
});
test('the list of the venue: twelve lines, none twice, and the ticks of one night only', () => {
  const x = own({ lines: [' Test the printer ', 'Test the printer', '', 7, 'Poster'], day: '2026-11-13', done: ['Poster'] }, '2026-11-14'); assert.deepEqual(x, { lines: ['Test the printer', 'Poster'], day: '2026-11-14', done: [] });
  assert.deepEqual(own({ ...x, done: ['Poster', 'gone'] }, '2026-11-14').done, ['Poster']); assert.equal(own({ lines: Array.from({ length: 40 }, (_, k) => 'line ' + k) }, 'x').lines.length, LINES); for (const bad of [null, undefined, 3, 'x', { lines: 'x' }]) assert.deepEqual(own(bad, 'd'), { lines: [], day: 'd', done: [] });
});
test('the search of the desk knows the question, and leaves guests and coats alone', () => {
  for (const s of ['are we ready for tonight?', 'Are we ready', 'is everything ready for tonight', "what's missing", 'what is left to do before we open', 'what should we check before opening?', 'checklist', 'ready for tonight', 'είμαστε έτοιμοι;', 'Είμαστε έτοιμοι για απόψε;', 'είναι όλα έτοιμα', 'τι λείπει για απόψε;', 'τι πρέπει να κάνουμε πριν ανοίξουμε;', 'όλα έτοιμα για απόψε']) assert.equal(asksReady(s), true, s);
  for (const s of ['', 'ready', 'Reddy', 'black coat', 'missing', 'what is missing from hanger 12', 'λείπει ένα παλτό', 'τι λείπει από την κρεμάστρα 4', '12', 'Maria', 'έτοιμος', 'who is still here', 'how much did we take tonight', 'πόσα παλτά απόψε', null]) assert.equal(asksReady(s), false, String(s));
  // No question or text of the other tests of the desk is taken for it.
  const seen = readdirSync(new URL('.', import.meta.url)).filter(f => /^(?:coat-(?!ready)|nights|ahead|plan|rack|guests|last-call|shelves|party)/.test(f)).flatMap(f => [...readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/'([^'\n]{3,79})'/g)].map(m => m[1])); assert.ok(seen.length > 300); assert.deepEqual(seen.filter(asksReady), []);
});
test('the files of the page are kept for a night without internet', () => { const sw = readFileSync(new URL('../getmycoat/sw.js', import.meta.url), 'utf8'); for (const f of ['ready.js', 'ready-page.js']) assert.ok(sw.includes(`'${f}'`), f); assert.equal(nightOf(now), '2026-11-14'); });
