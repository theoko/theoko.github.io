// The same trades with an option, and the questions about what happens once a trade is on: made-up days whose answer is known, simulated ones on which an option has to be worth its price, and both languages.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { halves, leaving, reached } from '../0dte/ask-exits.js'; import { optional } from '../0dte/ask-instead.js'; import { reply, wish } from '../0dte/ask.js'; import { simulate } from '../0dte/data.js'; import * as E from '../0dte/engine.js';
import { LOOK, STRIKES, TERMS, even, halfGone, own, reach, rest, road, row, swap, swaps, waiting, without } from '../0dte/instead.js'; import { plain } from '../assets/lib/alike.js';

const TODAY = '2026-12-26', cfg = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, cash: 10000, costPerTrade: 5 }, now = { stop: 0.5, target: 1, size: 10000 }, sim = (seed, sessions = 260) => E.groupDays(simulate({ sessions, seed, end: Date.parse('2026-12-24T21:00Z') }));
const days = sim(5), go = (c, d = days) => E.runBacktest(d, new E.Gex(c), c), rows = go(cfg), t = rows.filter(r => r.result === 'TRADED'), said = (q, o = {}) => reply(wish(q, now), rows, { cfg, days, today: TODAY, run: go, zone: 'Europe/Athens', ...o }), text = (q, o) => said(q, o).lines.join(' ');
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`), small = q => ` ${plain(q)} `, copy = m => new Map([...m].map(([d, l]) => [d, l.map(b => ({ ...b }))]));
/** Weekdays from 5 January 2026 on, each with 78 bars of five minutes that go up and down by the same share, `wild` times as far where the day says so. */
function made(n, wild = () => 1) {
  const out = new Map(); let d = Date.parse('2026-01-05T00:00Z'), p = 100;
  for (let i = 0; i < n; d += 864e5) { if ([0, 6].includes(new Date(d).getUTCDay())) continue; const date = new Date(d).toISOString().slice(0, 10), l = []; for (let k = 0; k < 78; k++) { const o = p; p = o * Math.exp((k % 2 ? -1 : 1) * 0.001 * wild(i, k)); l.push({ date, min: 570 + k * 5, o, h: Math.max(o, p), l: Math.min(o, p), c: p }); } out.set(date, l); i++; }
  return out;
}

test('what is left of a day grows smaller with every bar and is nothing at the end', () => {
  const [bars] = made(1).values(), r = rest(bars), one = 1e-6; near(r[390], 78 * one, 1e-12); near(r[0], 77 * one, 1e-12); near(r[4], 77 * one, 1e-12); near(r[5], 76 * one, 1e-12); near(r[385], 0, 1e-12);
  assert.equal(rest(bars.slice(0, 60)), null, 'a day that stopped early'); assert.equal(rest(bars.slice(3)), null, 'a day that began late');
});

test('an option gets its price only from what was known at that minute', () => {
  const d = made(30, (i, k) => 1 + ((i * 7 + k * 3) % 5) / 5), dates = [...d.keys()], known = reach(d), day = dates[25], at = known.get(day)(600);
  assert.equal(known.has(dates[LOOK - 1]), false, `${LOOK} sessions have to come first`); assert.equal(known.has(dates[LOOK]), true); assert.ok(at > 0);
  const late = copy(d); for (const b of late.get(day)) if (b.min > 600) { b.c *= 1.5; b.h *= 1.5; b.o *= 1.5; } for (const x of dates.slice(26)) for (const b of late.get(x)) b.c = b.o * (b.min % 10 ? 2 : 0.5); near(reach(late).get(day)(600), at, 1e-15);
  const early = copy(d); for (const b of early.get(dates[20])) b.c = b.o * (b.min % 10 ? 1.01 : 0.99); assert.ok(reach(early).get(day)(600) > at, 'a wild session before it makes the option dearer');
});

test('a lively day makes the option dearer and a calm one cheaper', () => {
  const at = k => { const d = made(LOOK + 1, i => (i === LOOK ? k : 1)); return reach(d).get([...d.keys()].at(-1))(720); }, usual = at(1); near(usual, Math.sqrt(47e-6), 1e-9); assert.ok(at(3) > 1.5 * usual); assert.ok(at(0.2) < 0.8 * usual && at(0.2) > 0, 'but never for free');
});

test('one trade in dollars: what it cost, what it was worth at the end and what it brought before', () => {
  const l = made(1).values().next().value; l.at(-1).c = 103; const r = { date: '2026-01-05', direction: 'LONG', entry: 100, exit: 101, entryMin: 600, exitMin: 700, dollars: 95 }, still = m => (m === 600 ? 0.01 : 0.008), x = swap(l, r, still, cfg, { dear: 0, cost: 0.02 }), size = 100;
  near(x.legs.at.K, 100); near(x.legs.at.kept, 3 * size); near(x.legs.in.K, 99.5); near(x.legs.in.kept, 3.5 * size); near(x.legs.far.K, 101); near(x.legs.far.kept, 2 * size); near(x.far, 3); near(x.legs.at.paid, x.legs.at.raw * 1.02); near(x.legs.at.raw / size, 0.3989, 2e-3); assert.ok(x.legs.at.sold > 0.98 * size && x.legs.at.sold < 1.3 * size); assert.ok(x.legs.at.idle < x.legs.at.raw); near(x.risk, 10000 * cfg.stopPct + 5);
  const y = swap(l, { ...r, direction: 'SHORT' }, still, cfg, TERMS); for (const { id } of STRIKES) assert.equal(y.legs[id].kept, 0, `a put ${id} is worth nothing after a rise`); near(y.legs.far.K, 99); near(y.far, -3); near(y.legs.at.raw, x.legs.at.raw, 1e-6);
  assert.ok(swap(l, r, still, cfg, { dear: 0.2, cost: 0 }).legs.at.paid > 1.15 * x.legs.at.raw); assert.equal(swap(l.slice(0, 60), r, still, cfg), null, 'no price at the end, no option');
});

test('on prices that wander by chance an option is worth about what it costs', () => {
  const each = { in: [], at: [], out: [], far: [] }, sold = []; for (let seed = 1; seed <= 8; seed++) { const d = sim(seed), { list, of } = swaps(d, go(cfg, d), cfg, { dear: 0, cost: 0 }); assert.ok(list.length <= of && list.length > of * 0.85); for (const x of list) { for (const k in each) each[k].push(x.legs[k].kept / x.legs[k].paid - 1); sold.push(x.legs.at.sold / x.legs.at.paid - 1); } }
  const m = l => l.reduce((a, b) => a + b, 0) / l.length, se = l => Math.sqrt(l.reduce((a, b) => a + (b - m(l)) ** 2, 0) / l.length ** 2); for (const [k, l] of [...Object.entries(each), ['sold', sold]]) assert.ok(Math.abs(m(l)) < 3 * se(l) + 0.03, `${k}: ${m(l).toFixed(3)} on average, one error is ${se(l).toFixed(3)}`);
});

test('the sums of a table', () => {
  const leg = (paid, kept, raw = paid, idle = raw / 2) => ({ in: { paid, kept }, at: { paid, kept, sold: kept, raw, idle }, out: { paid, kept }, far: { paid, kept } }), list = [[10, 0], [10, 40], [20, 0], [10, 10]].map(([a, b], i) => ({ legs: leg(a, b), dollars: [50, -50, 100, 0][i], risk: 50 })), r = row(list, 'at', 'kept');
  assert.equal(r.n, 4); assert.equal(r.wins, 1); assert.equal(r.gone, 2); near(r.avg, (-1 + 3 - 1 + 0) / 4); near(r.trade, (-10 + 30 - 20 + 0) / 4); near(r.paid, 12.5); assert.equal(r.best, 3); assert.ok(r.ci[0] < r.avg && r.ci[1] > r.avg);
  near(waiting(list), 0.5); near(own(list).avg, 0.5); assert.equal(own(list).wins, 2); assert.equal(own([{ ...list[0], risk: null }]).avg, null, 'without a stop nobody knows what is at risk');
  assert.deepEqual(road([1, -2, -1, 4]), { line: [1, -1, -2, 2], fall: -3, most: 2 }); near(without([5, 1, -1, -1], 1), -1 / 3); assert.equal(without([5], 5), null);
});

test('how dear it may be, and when half of the price is gone', () => {
  const known = reach(days), v = even(days, rows, cfg, 'at', 'kept', 0.02, known); assert.ok(v > -0.5 && v < 1); near(row(swaps(days, rows, cfg, { dear: v, cost: 0.02 }, known).list, 'at', 'kept').avg, 0, 1e-3);
  const d = made(30), one = { result: 'TRADED', date: [...d.keys()][25], entryMin: 600 }; assert.equal(halfGone(d, [one]), 875, 'with even movement a quarter of the time is left: 71 bars after 10:00, 17 of them left'); assert.equal(halfGone(d, []), null);
});

test('the questions about options in both languages', () => {
  const of = q => optional(small(q)), L = { made: ['what if i buy calls instead', 'with options instead of the coin', 'does it work with options', 'με options', 'αν αγόραζα call'], strike: ['which strike is best', 'at the money or out of the money', 'ποιο strike είναι καλύτερο'], waiting: ['how much does the option lose by waiting', 'time decay', 'πόσο χάνει το option από τον χρόνο'], worthless: ['how often does the option expire worthless', 'πόσο συχνά λήγει χωρίς αξία'], price: ['how much would a call cost', 'πόσο κοστίζει ένα call'], sell: ['what if i sell otm calls', 'και αν πουλούσα options'], hold: ['hold the option to the close', 'να κρατήσω το option ως τη λήξη'], dear: ['what if options cost 10% more', 'options 10% ακριβότερα'], spread: ['what about an iron condor', 'sell a put spread'] };
  for (const [k, l] of Object.entries(L)) for (const q of l) { assert.equal(of(q)?.key, k, q); assert.equal(wish(q, now)?.ask, 'instead', q); }
  assert.equal(of('what if options cost 10% more').dear, 0.1); assert.equal(of('if options are 20% cheaper').dear, -0.2); assert.equal(of('buy otm calls').id, 'far'); assert.equal(of('buy itm puts').id, 'in'); assert.equal(of('buy calls').id, 'at');
  for (const q of ['what are my options', 'any other option for the stop', 'put 500 dollars in each trade', 'put the stop at 0.3', 'gamma wall', 'call wall', 'what does the 3:30 trade do']) assert.equal(of(q), null, q);
  assert.equal(wish('with options and a 0.3% stop', now).set.stop, 0.3); assert.equal(wish('what if i put $500 in options every day', now).instead.stake, 500); assert.equal(wish('what if i put $500 in options every day', now).set.size, undefined); assert.equal(wish('spx 0dte options', now).ask, 'other');
  for (const q of ['what is a 0dte option', 'what is a put', 'what is theta', 'what is implied volatility', 'τι είναι το call', 'τι είναι το θήτα']) assert.equal(wish(q, now).ask, 'term', q);
});

test('the answers carry the numbers of the table', () => {
  const { list } = swaps(days, rows, cfg), back = (id, how, of = 100) => `$${(of * (1 + row(list, id, how).avg)).toFixed(2)}`, best = STRIKES.map(s => ({ id: s.id, v: row(list, s.id, 'kept').avg })).sort((a, b) => b.v - a.v)[0], made1 = said('what if i buy calls instead');
  assert.ok(made1.lines[0].includes(back('at', 'kept'))); assert.equal(made1.go, 'options'); assert.ok(text('what if i put $500 in options every day').includes(back('at', 'kept', 500))); assert.ok(text('which strike is best').includes(back(best.id, 'kept'))); assert.ok(text('hold the option to the close').includes(back('at', 'sold')));
  assert.match(text('how often does an otm option expire worthless'), new RegExp(`${Math.round(row(list, 'far', 'kept').gone / list.length * 100)}% of ${list.length} trades`)); assert.match(text('what if i buy calls instead'), /formula/, 'it says where the prices come from'); assert.match(text('με options'), /τύπο/);
  const few = new Map([...days].slice(0, 15)); assert.match(reply(wish('with options', now), go(cfg, few), { cfg, days: few, today: TODAY, run: go }).lines.join(' '), new RegExp(`${LOOK} whole sessions`));
});

test('when the stop, the target and the losses come', () => {
  const of = q => { const a = leaving(small(q)); return a && [a.key, a.which, a.by].filter(v => v != null).join(' '); }, L = { 'when lost': ['when do most losses happen', 'when do the losing trades close', 'πότε κλείνουν οι χαμένες'], 'when stop': ['what time does the stop usually hit', 'πότε χτυπάει το stop', 'τι ώρα πιάνει το στοπ συνήθως'], 'when target 720': ['how often does it hit the target before noon', 'πόσες φορές πιάνει ο στόχος πριν το μεσημέρι'], 'when stop 660': ['how often is the stop hit before 11'], 'when stop 630': ['how often do i get stopped out before 10:30'], 'when stop 840': ['how often is the stop hit by 2pm', 'how often is the stop hit before 2'], far: ['how far does it go after the breakout', 'what is the average move after the breakout', 'πόσο μακριά πάει μετά το σπάσιμο'], noon: ['does it reverse at noon', 'does the afternoon follow the morning', 'γυρίζει το μεσημέρι;'], tax: ['what would i pay in taxes', 'πόσο φόρο θα πληρώσω'], volume: ['is there volume data', 'πόσος είναι ο όγκος συναλλαγών'] };
  for (const [k, l] of Object.entries(L)) for (const q of l) { assert.equal(of(q), k, q); assert.equal(wish(q, now)?.ask, 'leaving', q); }
  for (const q of ['when should i move my stop', 'when should i take profits', 'πού να βάλω το στοπ', 'πότε να κλείνω τις χαμένες', 'how many stops', 'how much did it lose', 'what if the stop is 0.3', 'stop trading at noon', 'volume profile', 'how far does the price go in a day']) assert.equal(of(q), null, q);
  const stops = t.filter(r => r.reason === 'Stop'), soon = stops.filter(r => r.exitMin < 660).length; assert.ok(stops.length > 20 && soon > 0); assert.ok(text('how often is the stop hit before 11').startsWith(`The stop came before 11:00 in ${soon} of ${t.length} trades`)); assert.match(text('when does the stop hit'), new RegExp(`of the ${stops.length} stops`)); assert.match(text('what would i pay in taxes'), /No tax/);
  for (const q of ['one trade a day', 'what if i trade twice a day', 'δεύτερη συναλλαγή την ημέρα']) assert.equal(wish(q, now).habit?.key, 'second', q); assert.equal(wish('buy the dip', now).habit.key, 'reverse'); assert.equal(wish('πιο συχνά πάνω ή κάτω', now).habit.key, 'side');
});

test('how far the price goes after the entry, both ways, and days that turn at noon', () => {
  const bars = [[600, 100, 101, 99], [605, 100, 103, 98], [610, 100, 102, 100], [960, 100, 200, 1]].map(([min, c, h, l]) => ({ min, o: 100, c, h, l })), d = new Map([['2026-01-05', bars]]), r = { date: '2026-01-05', entry: 100, entryMin: 600 };
  const [a] = reached([{ ...r, direction: 'LONG' }], d), [b] = reached([{ ...r, direction: 'SHORT' }], d); near(a.on, 0.03); near(a.back, 0.02); near(b.on, 0.02); near(b.back, 0.03); assert.deepEqual(reached([{ ...r, date: '2026-01-06', direction: 'LONG' }], d), [], 'a day that is not here');
  const whole = turn => Array.from({ length: 78 }, (_, k) => { const p = k < 30 ? 100 + k : 129 + (turn ? -1 : 1) * (k - 29); return { min: 570 + k * 5, o: p, c: p + (k < 30 || !turn ? 0.5 : -0.5), h: p + 1, l: p - 1 }; }); assert.deepEqual(halves(new Map([['a', whole(true)], ['b', whole(false)], ['c', whole(true)], ['d', whole(true).slice(0, 40)]])), { n: 3, turned: 2 });
  const l = reached(t, days, cfg.eodClose); assert.match(text('how far does it go after the breakout'), new RegExp(`in ${Math.round(l.filter(x => x.on > x.back).length / l.length * 100)}% of ${l.length} trades`));
});

test('an answer stays in one language and has no hole', () => {
  const own = /With an option|options?|calls?|puts?|strike|spreads?|iron condor|gamma|theta|Bitcoin|Ether/gi;
  for (const q of ['με options', 'ποιο strike είναι καλύτερο', 'πόσο χάνει το option από τον χρόνο', 'πόσο συχνά λήγει χωρίς αξία', 'πόσο κοστίζει ένα call', 'και αν πουλούσα options', 'να κρατήσω το option ως τη λήξη', 'options 10% ακριβότερα', 'τι είναι το call', 'τι είναι το θήτα', 'πότε κλείνουν οι χαμένες', 'πότε χτυπάει το stop', 'πόσες φορές πιάνει ο στόχος πριν το μεσημέρι', 'πόσο μακριά πάει μετά το σπάσιμο', 'γυρίζει το μεσημέρι;', 'πόσο φόρο θα πληρώσω', 'πόσος είναι ο όγκος συναλλαγών']) { const all = text(q); assert.ok(all.length > 40 && !/undefined|NaN|null|\.\.|Infinity/.test(all), `${q}: ${all}`); assert.doesNotMatch(all.replace(own, ''), /[a-z]{3,}|\$\d/i, q); }
  for (const q of ['with options', 'which strike is best', 'time decay', 'how much would a call cost', 'what if i sell otm calls', 'what if options cost 10% more', 'what about an iron condor', 'when do most losses happen', 'how far does it go after the breakout', 'does it reverse at noon', 'is there volume data', 'what would i pay in taxes']) { const all = text(q); assert.ok(all.length > 40 && !/[α-ω]|undefined|NaN|null|\.\.|Infinity/i.test(all), `${q}: ${all}`); }
});
