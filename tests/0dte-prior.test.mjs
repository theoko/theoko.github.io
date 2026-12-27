// What came before a day: the gap, the day before, the average of 20 days and how wild it was. Every price here is made up.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { LOOK, UNKNOWN, against, byLuck, clean, deep, onDay, priors, sides, told, words } from '../0dte/prior.js'; import * as E from '../0dte/engine.js'; import { simulate } from '../0dte/data.js'; import { session } from '../0dte/live.js'; import { read, start, write } from '../0dte/link.js';
import { judge, replay } from '../0dte/forward.js'; import { changed, reply, wish } from '../0dte/ask.js';

const cfg = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, cash: 10000, costPerTrade: 5 }, days = E.groupDays(simulate({ sessions: 260, seed: 5, end: Date.parse('2026-12-24T21:00Z') })), go = (c = cfg, d = days) => E.runBacktest(d, new E.Gex(c), c), rows = go(), sum = l => E.summarize(l), won = l => l.filter(r => r.result === 'TRADED');
/** A day of four bars from its open to its close, with a highest and a lowest price. */
const day = (o, c, hi = Math.max(o, c), lo = Math.min(o, c)) => [[o, hi, lo, c], [c, c, c, c], [c, c, c, c], [c, c, c, c]].map(([a, h, l, z], i) => ({ min: 570 + 5 * i, o: a, h, l, c: z }));
/** Weekdays from a Monday on. */
const week = n => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 0, 5) + (i + 2 * Math.floor(i / 5)) * 864e5).toISOString().slice(0, 10));
const round = f => f && Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v == null ? null : +v.toFixed(6) || 0]));

test('the gap and the day before need one session, the average and the usual day twenty', () => {
  const dates = week(23), m = new Map(dates.map((d, i) => [d, i < 21 ? day(100, 100, 101, 99) : i === 21 ? day(102, 105, 106, 101) : day(104, 104)])), p = priors(m);
  assert.deepEqual(p.get(dates[0]), { gap: null, day: null, trend: null, pace: null }); assert.deepEqual(round(p.get(dates[1])), { gap: 0, day: 0, trend: null, pace: null });
  assert.equal(p.get(dates[LOOK - 1]).trend, null); assert.equal(p.get(dates[LOOK]).trend, 0);
  assert.deepEqual(round(p.get(dates[21])), { gap: 0.02, day: 0, trend: 0.02, pace: 0 });
  // The last close was 105, the average of nineteen closes at 100 and one at 105 is 100.25, and the day before went 5 of 102 where the others went 2 of 100.
  const usual = (19 * 0.02 + 5 / 102) / 20; assert.deepEqual(round(p.get(dates[22])), round({ gap: 104 / 105 - 1, day: 105 / 102 - 1, trend: 104 / 100.25 - 1, pace: 5 / 102 / usual - 1 }));
});
test('nothing of the day itself and nothing later is used', () => {
  const list = [...days], whole = priors(days);
  for (const at of [1, 19, 20, 21, 60, 200]) {
    const [date, bars] = list[at], first = [{ ...bars[0], h: bars[0].o, l: bars[0].o, c: bars[0].o }]; assert.deepEqual(onDay(days, date, first), whole.get(date), 'the first price is enough');
    const cut = new Map(list.slice(0, at)); cut.set(date, bars.map((b, i) => (i ? { ...b, o: b.o * 3, h: b.h * 3, l: b.l * 3, c: b.c * 3 } : { ...b, h: b.h * 2, c: b.c * 2 }))); assert.deepEqual(priors(cut).get(date), whole.get(date), 'whatever comes after it');
  }
});
test('a hole in the prices is no gap, and a holiday is none either', () => {
  const m = new Map([['2026-01-05', day(100, 101)], ['2026-01-09', day(103, 104)], ['2026-01-20', day(120, 121)]]), p = priors(m); assert.ok(p.get('2026-01-09').gap > 0.019); assert.deepEqual(p.get('2026-01-20'), { gap: null, day: null, trend: null, pace: null });
  const dates = week(30), far = new Map(dates.map((d, i) => [i < 10 ? d.replace('2026', '2025') : d, day(100, 100, 101, 99)])); assert.equal(priors(far).get(dates[29]).trend, null, 'half of the average is a year old'); assert.equal(priors(far).get(dates[29]).gap, 0);
  const short = new Map([['2026-01-05', day(100, 101)], ['2026-01-06', day(150, 150).slice(0, 2)], ['2026-01-07', day(102, 102)]]); assert.ok(Math.abs(priors(short).get('2026-01-07').gap - 1 / 101) < 1e-9, 'a day of two bars is no session');
});
test('each choice takes its side, a price that did not move is on none, and unknown is not guessed', () => {
  const up = { gap: 0.01, day: 0.01, trend: 0.01, pace: 0.5 }, down = { gap: -0.01, day: -0.01, trend: -0.01, pace: -0.5 }, flat = { gap: 0, day: 0, trend: 0, pace: 0 }, ok = (p, f, d) => against(p, f, d) === null;
  for (const k of ['gap', 'day', 'trend']) {
    assert.deepEqual([up, down, flat].map(f => ok({ [k]: 'up' }, f)), [true, false, false]); assert.deepEqual([up, down, flat].map(f => ok({ [k]: 'down' }, f)), [false, true, false]);
    assert.deepEqual([up, down, flat].map(f => ok({ [k]: 'with' }, f, 'LONG')), [true, false, false]); assert.deepEqual([up, down, flat].map(f => ok({ [k]: 'with' }, f, 'SHORT')), [false, true, false]);
    assert.deepEqual([up, down, flat].map(f => ok({ [k]: 'against' }, f, 'LONG')), [false, true, false]); assert.ok(ok({ [k]: 'with' }, down) && ok({ [k]: 'against' }, up), 'before the break nobody knows its side');
  }
  assert.deepEqual([up, down, flat].map(f => ok({ pace: 'up' }, f)), [true, false, false]); assert.equal(against({ trend: 'up' }, { ...up, trend: null }), UNKNOWN); assert.equal(against({ gap: 'up' }, null), UNKNOWN); assert.equal(against(null, null), null);
  assert.equal(against({ gap: 'up', trend: 'with' }, up, 'SHORT'), 'the break went against the trend'); assert.deepEqual(clean({ gap: 'sideways', trend: 'with', pace: 'with', color: 'red' }), { trend: 'with' }); assert.equal(clean({ gap: '' }), null); assert.ok(deep({ pace: 'up' }) && !deep({ gap: 'up' }) && !deep(null)); assert.equal(words({ gap: 'up', trend: 'with' }).length, 2);
});
test('a rule that asks for it leaves out exactly those days, and one that does not is what it was', () => {
  const facts = priors(days); assert.ok(rows.every(r => r.prior === facts.get(r.date)));
  assert.deepEqual(go({ ...cfg, prior: {} }).map(r => r.dollars), rows.map(r => r.dollars));
  for (const prior of [{ gap: 'up' }, { day: 'down' }, { trend: 'with' }, { trend: 'against', pace: 'up' }]) {
    const l = go({ ...cfg, prior }); assert.equal(l.length, rows.length);
    l.forEach((r, i) => { const was = rows[i]; if (was.result !== 'TRADED') return assert.notEqual(r.result, 'TRADED'); const no = against(prior, was.prior, was.direction); if (no) { assert.equal(r.result, 'FILTERED'); assert.equal(r.reason, `Before: ${no}`); } else assert.equal(r.dollars, was.dollars); });
    assert.ok(won(l).length > 20 && won(l).length < won(rows).length);
  }
});
test('the four tables hold every trade once on each side', () => {
  const s = sides(rows), t = won(rows); for (const [k, pairs] of [['gap', [['up', 'down'], ['with', 'against']]], ['day', [['up', 'down'], ['with', 'against']]], ['trend', [['up', 'down'], ['with', 'against']]], ['pace', [['up', 'down']]]]) for (const [a, b] of pairs) {
    const known = t.filter(r => r.prior[k] != null), one = won(s[k][a]), two = won(s[k][b]); assert.equal(one.length + two.length, known.length, `${k} ${a}`); assert.ok(!one.some(r => two.includes(r))); assert.equal(sum(one).trades, sum(go({ ...cfg, prior: { [k]: a } })).trades, 'as many as the rule would take');
  }
  assert.ok(Math.abs(byLuck(7) - 0.3017) < 1e-3);
});
test('a link carries the choices and refuses others', () => {
  const f = { ...start('sim'), gap: 'up', before: 'down', trend: 'with', pace: 'up' }, q = write(f); for (const part of ['gap=up', 'before=down', 'trend=with', 'pace=up']) assert.ok(q.includes(part), part);
  const back = read(q); assert.deepEqual(['gap', 'before', 'trend', 'pace'].map(k => (back.set || back)[k]), ['up', 'down', 'with', 'up']); assert.ok(!write(start('sim')).includes('gap')); assert.ok(!JSON.stringify(read('?market=sim&gap=sideways').set || {}).includes('sideways'));
});
test('the page that follows the day decides what the backtest decides', () => {
  let skipped = 0, taken = 0;
  for (const prior of [{ gap: 'up' }, { trend: 'with' }, { day: 'against', pace: 'down' }]) { const c = { ...cfg, prior }; for (const [date, bars] of days) { const g = { net: 1e9, callWall: Math.ceil(bars[0].o / 25) * 25, putWall: Math.floor(bars[0].o / 25) * 25 }, facts = onDay(days, date, bars), r = E.simulateDay(bars, E.buildOrb(bars, c), { metrics: () => ({ ...g }) }, date, c, facts), s = session({ date, bars, cfg: c, gamma: g, facts }); assert.equal(!!s.trade, r.result === 'TRADED', date); if (s.trade) { taken++; assert.equal(s.trade.dollars, r.dollars); } else if (r.reason?.startsWith('Before')) { skipped++; assert.ok(s.why.includes(r.reason.slice(8)), s.why); } } }
  assert.ok(skipped > 100 && taken > 100); assert.equal(told(null), ''); assert.equal(told({ gap: 0.0123, day: -0.004, trend: 0.02 }), 'It opened 1.23% above the last close. The day before fell 0.40%. The average of 20 days is 2.00% lower.');
});
test('a forward test keeps the choice and counts the same trades', () => {
  const c = { ...cfg, prior: { trend: 'with' } }, dates = [...days.keys()], from = dates.at(-60), whole = go(c).filter(r => r.date >= from), late = new Map([...days].slice(-60 - 31)), t = replay(days, c, from, 40, Date.parse('2026-12-26T12:00Z')).test; assert.deepEqual(JSON.parse(JSON.stringify(t.cfg)).prior, { trend: 'with' });
  assert.deepEqual(judge(t, late, Date.parse('2026-12-26T12:00Z')).results.map(r => [r.date, r.result, r.dollars]), whole.map(r => [r.date, r.result, r.dollars]), 'the 45 days that the page loads before the start are enough');
});

const now = { stop: 0.5, target: 1, size: 10000 }, set = t => wish(t, now)?.set.prior ?? null, asks = t => { const w = wish(t, now); return w?.ask === 'prior' ? [w.prior.kind, w.prior.side] : null; }, say = (t, o = {}) => reply(wish(t, now), o.rows || rows, { cfg, days, today: '2026-12-26', run: go, zone: 'Europe/Athens', ...o }).lines.join(' ');
test('words set the choices, in both languages', () => {
  for (const [want, ...l] of [
    [{ gap: 'up' }, 'only after a gap up', 'skip gap downs', 'only trade when it opens above the last close', 'gap up only', 'stop 0.3% and only after a gap up', 'μόνο με gap up', 'χωρίς gap down', 'μόνο όταν ανοίγει ψηλότερα'], [{ gap: 'down' }, 'trade only days that open lower'], [{ gap: 'against' }, 'only against the gap'],
    [{ day: 'down' }, 'only after a down day', 'only if yesterday was red', 'only shorts after a red day', 'μόνο μετά από κόκκινη μέρα'], [{ day: 'up' }, 'skip the day after a red day', "don't trade after a red day", 'όχι μετά από πτωτική μέρα', 'μόνο αν χθες ανέβηκε'],
    [{ trend: 'with' }, 'only with the trend', 'trade with the trend', 'never against the trend', 'stop 0.3% with the trend', 'μόνο με την τάση', 'μην παίζεις κόντρα στην τάση', 'στοπ 0,3% και μόνο με την τάση'], [{ trend: 'up' }, 'only above the 20 day average', 'only longs in an uptrend', 'μόνο πάνω από τον μέσο όρο 20 ημερών'], [{ trend: 'down' }, 'only when it is below its 50 day average'],
    [{ pace: 'down' }, 'only after a quiet day', 'skip days after a wild day'], [{ pace: 'up' }, 'μόνο μετά από έντονη μέρα'], [{ gap: 'up', trend: 'with' }, 'only with the trend and after a gap up', 'μόνο με gap up και με την τάση', 'only with the trend, not after a gap down'], [{ gap: 'up', day: 'down' }, 'μόνο μετά από κόκκινη μέρα και με gap up'],
    [{ trend: '' }, 'ignore the trend', 'αγνόησε την τάση', 'no trend filter'], [{ gap: '' }, 'remove the gap filter', 'αγνόησε το κενό'], [{ day: '', pace: '' }, 'ignore the day before', 'αγνόησε την προηγούμενη μέρα'],
  ]) for (const t of l) assert.deepEqual(set(t), want, t);
  assert.equal(wish('stop 0.3% and only with the trend', now).set.stop, 0.3); assert.equal(wish('only shorts after a red day', now).set.direction, 'SHORT');
  assert.match(changed(wish('only when it is below its 50 day average', now)), /^only below the average of 20 days \(this page counts 20 days, not 50\)$/); assert.equal(changed(wish('μόνο με την τάση', now)), 'μόνο σε σπασίματα με την τάση'); assert.equal(changed(wish('ignore the gap', now)), 'wherever it opens');
});
test('questions ask and set nothing', () => {
  for (const [want, ...l] of [
    [['gap', null], 'do gaps matter', 'gap up vs gap down', 'does the overnight move matter', 'παίζει ρόλο το κενό στο άνοιγμα;', 'gap up ή gap down;'], [['gap', 'up'], 'does it work better after a gap up', 'how often does it gap up', 'πώς πάει μετά από gap up;'], [['gap', 'against'], 'fade the gap', 'αξίζει να πηγαίνω κόντρα στο gap;'],
    [['day', null], 'does yesterday matter', 'does the day before matter', 'παίζει ρόλο τι έγινε χθες;'], [['day', 'down'], 'how does it do after a red day', 'the day after a crash', 'μετά από μεγάλη πτώση', 'αν χθες έπεσε'], [['day', 'up'], 'is it better when yesterday closed higher', 'μετά από ανοδική ημέρα πώς πάει;'],
    [['trend', null], 'does the trend matter', 'παίζει ρόλο η τάση;', 'bull market vs bear market'], [['trend', 'with'], 'should i trade with the trend', 'with the trend or against it', 'είναι καλύτερα με την τάση;'], [['trend', 'up'], 'in a bull market', 'when it opens above the 200 day average is it better', 'σε ανοδική τάση'], [['pace', 'down'], 'after a calm day is it better', 'after a small range day', 'μετά από ήσυχη μέρα'],
  ]) for (const t of l) { assert.deepEqual(asks(t), want, t); assert.deepEqual(wish(t, now).set, {}, t); }
});
test('older questions with the same words keep their answers', () => {
  for (const [want, ...l] of [['date', 'how did yesterday go', 'yesterday', 'χθες', 'τι έγινε χθες;'], ['avg', 'what is the average trade', 'is it above average', 'μέσος όρος'], ['after', 'after a losing day', 'after a win', 'μετά από χαμένη μέρα'], ['ranges', 'big ranges or small ranges', 'on volatile days'], ['open', 'what time does the market open', 'τι ώρα ανοίγει η αγορά;'], ['term', 'what is a gap', 'what is a moving average', 'τι είναι η τάση;'], ['total', 'only up', 'skip news days']]) for (const t of l) { assert.equal(wish(t, now)?.ask, want, t); assert.equal(set(t), null, t); }
});
test('an answer counts what the tables count, and says what it cannot do', () => {
  const s = sides(rows), money = v => `${v < 0 ? '−' : '+'}$${Math.abs(v).toFixed(2)}`, down = sum(s.day.down), up = sum(s.day.up), t = say('how does it do after a red day');
  assert.ok(t.startsWith(`The average trade did ${down.avg < up.avg ? 'worse' : 'better'} after a day that fell than after one that rose.`), t); assert.ok(t.includes(`After a day that fell: ${money(down.avg)} a trade in ${down.trades} trades`)); assert.ok(t.includes(`After a day that rose: ${money(up.avg)} a trade in ${up.trades} trades`)); assert.match(t, /luck/i);
  const known = rows.filter(r => r.prior.gap != null), ups = known.filter(r => r.prior.gap > 0).length; assert.ok(say('how often does it gap up').startsWith(`The day opened above the last close on ${ups} of ${known.length} days`)); assert.ok(say('πόσο συχνά ανοίγει ψηλότερα;').includes(`σε ${ups} από ${known.length} ημέρες`));
  const big = known.filter(r => Math.abs(r.prior.gap) >= 0.005); assert.ok(say('only gaps over 0.5%').startsWith(`After a gap of at least 0.5%: ${money(sum(big).avg)} a trade in ${sum(big).trades} trades`)); assert.ok(say('only gaps over 0.5%').includes(`${big.length} of ${known.length} days opened like that.`)); assert.deepEqual(wish('only gaps over 0.5%', now).set, {}, 'the form has no size');
  const monday = r => new Date(r.date + 'T12:00Z').getUTCDay() === 1, m = say('gap up on mondays'); assert.ok(m.includes(`in ${sum(s.gap.up.filter(monday)).trades} trades`) && m.includes('Counted only on Monday.'), m);
  assert.match(say('above the 200 day moving average'), /counts the average of 20 days, not of 200/); assert.match(say('do i win after two red days'), /one day back, not at several/); assert.match(say('what happens after two red days'), /^After 2 days in a row that fell, the next one rose/); const held = { ...cfg, prior: { trend: 'with' } }; assert.match(say('does the trend matter', { rows: go(held), cfg: held }), /Write “ignore the trend” to count them all/);
  const few = new Map([...days].slice(0, 12)); assert.match(say('does the trend matter', { rows: go(cfg, few) }), /^These are too few days: this needs 20 days before each one\./);
  for (const q of ['παίζει ρόλο η τάση;', 'μετά από δύο κόκκινες μέρες', 'κενό πάνω από 0,5%', 'gap up τις δευτέρες', 'μετά από ήσυχη μέρα']) assert.ok(!/[a-z]{3,}/i.test(say(q).replace(/gap/g, '')), say(q));
});
