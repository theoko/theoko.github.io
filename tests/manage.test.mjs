import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../0dte/engine.js'; import { simulate } from '../0dte/data.js'; import { reply, wish } from '../0dte/ask.js';
import { HOURS, ahead, compare, named, readWays, risk, share, ways } from '../0dte/manage.js'; import { read, start, write } from '../0dte/link.js';
const days = E.groupDays(simulate({ sessions: 160, seed: 4, end: Date.UTC(2026, 10, 30) })), cfg = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, stopPct: 0.004, targetPct: 0.006, cash: 10000, costPerTrade: 5 }, res = E.runBacktest(days, new E.Gex(cfg), cfg);
// One made-up trade at 100: a stop at 99 and a target at 104. Each bar is [open, high, low, close].
const bars = l => l.map(([o, h, lo, c], i) => ({ min: 590 + 5 * i, o, h, l: lo, c })), c1 = { ...E.DEFAULTS, cash: 10000, costPerTrade: 0 }, long = (l, way) => { const r = E.leave(bars([[100, 100, 100, 100], ...l]), 590, { e: 100, long: true, tp: 104, sl: 99 }, c1, way); return [r.exit, r.exitMin, r.reason]; };
const short = (l, way) => { const r = E.leave(bars([[100, 100, 100, 100], ...l]), 590, { e: 100, long: false, tp: 96, sl: 101 }, c1, way); return [r.exit, r.exitMin, r.reason]; };

test('managing a trade: no way at all leaves the rule as it is', () => {
  const m = compare(days, res, cfg); assert.ok(m.n > 40); assert.equal(m.rows[0].way, null); assert.ok(Math.abs(m.rows[0].total - E.summarize(res).total) < 1e-6); assert.ok(Math.abs(m.rows[0].fall - E.summarize(res).maxDrawdown) < 1e-6); assert.equal(m.rows[0].more, 0); assert.equal(m.rows[0].other, 0);
  for (const r of res.filter(x => x.result === 'TRADED').slice(0, 30)) assert.deepEqual(E.leave(days.get(r.date), r.entryMin, { e: r.entry, long: r.direction === 'LONG', ...E.aims(r, cfg) }, cfg, {}), E.leave(days.get(r.date), r.entryMin, { e: r.entry, long: r.direction === 'LONG', ...E.aims(r, cfg) }, cfg));
});
test('managing a trade: the stop follows the best price from the next bar on', () => {
  assert.deepEqual(long([[100, 102, 99.5, 101.8], [101.8, 102, 100.9, 101]], { trail: 0.01 }), [101, 600, 'Moved stop'], 'one below 102, and the low of the bar that made the high does not count');
  assert.deepEqual(long([[100, 102, 99.5, 101.8], [100.4, 100.6, 100, 100.5]], { trail: 0.01 }), [100.4, 600, 'Moved stop'], 'a bar that opens past it fills there'); assert.deepEqual(long([[100, 100.2, 98.8, 99]], { trail: 0.01 }), [99, 595, 'Stop'], 'the first stop is there from the start');
  assert.deepEqual(long([[100, 102, 99.5, 101.8], [101.8, 101.9, 101.5, 101.6], [101.6, 101.6, 100.9, 101]], { trail: 0.01 }), [101, 605, 'Moved stop'], 'it never goes back'); assert.deepEqual(short([[100, 100.5, 98, 98.2], [98.2, 99.2, 98.1, 99]], { trail: 0.01 }), [99, 600, 'Moved stop']);
  assert.deepEqual(long([[100, 104.5, 99.5, 104]], { trail: 0.01 }), [104, 595, 'Target']); assert.deepEqual(long([[100, 104.5, 99.5, 104], [104, 104, 103, 103]], { trail: 0.01, free: true }), [103.5, 600, 'Moved stop']);
});
test('managing a trade: the stop at the entry, the hour and no target', () => {
  assert.deepEqual(long([[100, 101, 99.5, 101], [101, 101, 99.8, 99.9]], { even: 0.01 }), [100, 600, 'Moved stop']); assert.deepEqual(long([[100, 100.9, 99.5, 100.9], [100.9, 100.9, 99.8, 99.9], [99.9, 100, 98.9, 99]], { even: 0.01 }), [99, 605, 'Stop'], 'not far enough ahead');
  assert.deepEqual(long([[100, 101, 99.5, 101], [101.2, 104.5, 98, 99]], { out: 600 }), [101.2, 600, 'Time'], 'the first price of that minute, whatever the bar does then'); assert.deepEqual(long([[100, 101, 98.9, 101], [101.2, 101.2, 101, 101]], { out: 600 }), [99, 595, 'Stop']);
  assert.deepEqual(long([[100, 105, 99.5, 104.8], [104.8, 106, 104, 105.5]], { free: true }), [105.5, 600, 'Last bar']);
});
test('managing a trade: which ways are compared, and with what', () => {
  assert.equal(risk(cfg), 0.004); assert.equal(risk({ ...cfg, stopPct: 0.99 }), 0.003, 'without a stop half of the way to the target'); assert.equal(risk({ stopPct: 0.99, targetPct: 0.99 }), 0.005); assert.equal(ahead({ stopPct: 0.004, targetPct: 0.003 }), 0.0015);
  assert.deepEqual(ways(cfg).filter(w => w.even).map(w => +w.even.toFixed(4)), [0.002, 0.004], 'none at the target or behind it'); assert.deepEqual(ways(cfg).filter(w => w.out).map(w => w.out), HOURS);
  const none = { ...cfg, targetPct: 0.99 }, r = E.runBacktest(days, new E.Gex(none), none), m = compare(days, r, none), keys = m.rows.map(x => x.total); assert.equal(new Set(keys).size, keys.length, 'a way that changes nothing is no row'); assert.equal(compare(days, res, cfg, [{ even: 0.5 }]).rows.length, 2, 'one that was asked for is'); assert.equal(compare(days, res, cfg, [{ even: 0.5 }]).rows[1].other, 0);
  const row = (way, avg, first, second, o = {}) => ({ way, avg, first, second, more: avg - 1, far: 2, ...o }), l = readWays({ n: 30, rows: [row(null, 1, 2, 0), row({ free: true }, 3, 1, 5, { far: 3.4 }), row({ out: 720 }, 0, 4, -4)] }); assert.deepEqual([l.of, l.better, l.sure, l.best.way, l.early.way], [2, 1, true, { free: true }, { out: 720 }]); assert.equal(readWays({ n: 5, rows: [row(null, 1, 2, 0)] }), null);
  assert.equal(named({ trail: 0.0025, free: true }), 'a stop that follows 0.25% behind the best price and no target'); assert.equal(named({ trail: 0.0025, out: 720 }, true), 'με στοπ που ακολουθεί 0,25% πίσω από την καλύτερη τιμή και με έξοδο στις 12:00');
});
test('managing a trade: asked in plain words, in both languages', () => {
  const way = (t, now = { stop: 0.5, target: 1 }) => { const w = wish(t, now); return w?.ask === 'way' ? w.way : w?.ask ?? null; };
  for (const [want, ...l] of [
    [{ trail: 0.003 }, 'trailing stop 0.3%', '0.3% trailing stop', 'trail the stop by 0.3%', 'κυλιόμενο στοπ 0,3%', 'στοπ που ακολουθεί την τιμή 0,3%'], [{ trail: 0.005 }, 'trailing stop', 'should I use a trailing stop?', 'στοπ που ακολουθεί την τιμή'], [{ trail: 0.005, free: true }, 'a trailing stop of 0.5% and no target'], [{ even: 0.005 }, 'move the stop to break even', 'move my stop to the entry after 0.5%', 'στοπ στην είσοδο', 'stop to break even halfway'], [{ even: 0.004 }, 'move the stop to break even once it is up 0.4%', 'στοπ στην είσοδο μόλις κερδίζει 0,4%'],
    [{ out: 720 }, 'what if I exit at noon?', 'exit at 12', 'αν βγαίνω στις 12;', 'κλείνω το μεσημέρι'], [{ out: 840 }, 'close at 2pm', 'get out by 14:00', 'κλείσε στις 2 το μεσημέρι'], [{ out: 870 }, 'leave at 2:30 pm', 'έξοδος στις 14:30'], [{ late: 1020 }, 'exit at 17:00'], [{ late: 590 }, 'exit at 9:50'], [{ free: true }, 'let winners run', 'άσε τα κέρδη να τρέξουν'],
    ['ways', 'best time to exit', 'when should I exit?', 'καλύτερη ώρα εξόδου', 'πότε να βγω;'], ['date', 'exit at 12 March 2026', 'βγες στις 12 Μαρτίου'], ['total', 'no target', 'did it break even in 2025'], ['time', 'when does it get out', 'πότε κλείνει μια συναλλαγή;'], ['days', 'leave out fridays'], ['rate', 'out of 100 trades how many won'], [null, 'close at 0.5%'],
  ]) for (const t of l) assert.deepEqual(way(t), want, t);
  assert.deepEqual([wish('stop 0.3% with a trailing stop').set, wish('stop 0.3% with a trailing stop').way], [{ stop: 0.3 }, { trail: 0.003 }], 'the stop of the text counts'); assert.deepEqual(wish('trailing stop 0.4%').set, {}, 'the stop of the rule stays');
});
test('managing a trade: the answer sets the way beside the rule', () => {
  const say = (t, o = {}) => reply(wish(t, { stop: 0.4, target: 0.6 }), res, { cfg, days, today: '2026-12-26', ...o }), all = compare(days, res, cfg, [{ out: 720 }]).rows, usd = v => `${v < 0 ? '−' : '+'}$${Math.abs(v).toFixed(2)}`;
  const a = say('exit at noon'); assert.equal(a.go, 'exits'); assert.equal(a.lines[0], `With an exit at 12:00, the average trade was ${usd(all[1].avg)}. With your rule as it is: ${usd(all[0].avg)}.`); assert.match(a.lines[1], new RegExp(`^${all[1].other} of the same ${all[0].n} trades`)); assert.match(a.lines.join(' '), /New York time/);
  assert.match(say('exit at 17:00').lines.join(' '), /No trade is open at 17:00\..*until 10:15.*15:55/); assert.match(say('έξοδος στις 17:00').lines.join(' '), /Στις 17:00 δεν είναι ανοιχτή/);
  for (const t of ['στοπ που ακολουθεί την τιμή', 'άσε τα κέρδη να τρέξουν', 'στοπ στην είσοδο', 'κλείσε στις 14:30', 'πότε να βγω;', 'κυλιόμενο στοπ τις Παρασκευές']) for (const x of say(t).lines) assert.doesNotMatch(x, /[a-z]{3}|undefined|NaN/i, `${t}: ${x}`);
  const f = say('trailing stop on fridays'), friday = res.filter(r => new Date(r.date + 'T12:00Z').getUTCDay() === 5 && r.result === 'TRADED').length; assert.match(f.lines[1], new RegExp(`of the same ${friday} trades`)); assert.match(f.lines.join(' '), /Counted on Friday\./); assert.match(say('exit at noon', { days: null }).lines[0], /Too few/);
  assert.match(say('best time to exit').lines[0], /^(?:On these days the best of \d+ ways was|None of \d+ other ways)/);
});
test('a link brings the same settings, and only what differs from the first ones', () => {
  assert.equal(write(start('BTC')), ''); assert.equal(write(start('sim')), '?market=sim'); assert.equal(read(''), null); assert.equal(read('?x=1'), null, 'an address with something else in it is no link to a rule');
  for (const f of [{ ...start('BTC'), stop: '0.3', direction: 'SHORT' }, { ...start('ETH'), span: '1826', maxOrb: '0.4', chop: '-1.5', dirgex: true, skipnews: true, fill: 'level', cost: '0', mult: '2500' }, { ...start('sim'), seed: '12', maxOrb: '30', target: '99' }]) { const q = write(f), r = read(q); assert.deepEqual(r, { set: f, odd: [] }, q); assert.equal(write(r.set), q); }
  assert.equal(write({ ...start('BTC'), stop: '0.3', direction: 'SHORT' }), '?side=short&stop=0.3');
  const file = { ...start('sim'), market: 'csv', stop: '0.3', maxOrb: '30' }; assert.equal(write(file), '?stop=0.3', 'a file stays here, and so does what counts in its points'); assert.equal(write({ ...file, orbUnit: 'pct', maxOrb: '0.4', chop: '1' }), '?stop=0.3&range=0.4&gamma=1');
  const bad = read('?stop=0.001&target=2&cost=-4&market=spx&days=9&side=up&news=1&size=1e9'); assert.deepEqual(bad.odd.sort(), ['cost', 'days', 'market', 'news', 'side', 'size', 'stop']); assert.deepEqual(bad.set, { ...start('BTC'), target: '2' }, 'what does not fit is left at the first setting');
});
test('a rule of 0.25% is written as 0.25% wherever the page says it in words', () => {
  assert.deepEqual([share(0.0025), share(0.005), share(0.01), share(0.0025, true)], ['0.25%', '0.5%', '1%', '0,25%']);
  for (const f of ['app', 'home-page', 'moves-page']) assert.doesNotMatch(fs.readFileSync(new URL(`../0dte/${f}.js`, import.meta.url), 'utf8'), /\bpct\((?:c\.stopPct|c\.targetPct|target)(?:, 1)?\)/, f);
});
