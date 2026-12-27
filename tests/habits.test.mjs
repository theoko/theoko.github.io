// What the days themselves do: made-up days whose habits are known, simulated days that have none, and the questions about them in both languages.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { opposite } from '../0dte/ask-habits.js'; import { reply, wish } from '../0dte/ask.js'; import { rng, simulate } from '../0dte/data.js'; import * as E from '../0dte/engine.js'; import { KEYS, habits, turned } from '../0dte/habits.js';

const TODAY = '2026-12-26', cfg = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, cash: 10000, costPerTrade: 5 }, now = { stop: 0.5, target: 1, size: 10000 }, sim = (seed, sessions = 260) => E.groupDays(simulate({ sessions, seed, end: Date.parse('2026-12-24T21:00Z') }));
const days = sim(5), go = c => E.runBacktest(days, new E.Gex(c), c), rows = go(cfg), said = (t, o = {}) => reply(wish(t, now), rows, { cfg, days, today: TODAY, run: go, zone: 'Europe/Athens', ...o }), text = (t, o) => said(t, o).lines.join(' '), key = t => { const w = wish(t, now); return w?.ask === 'habit' ? w.habit.key : w?.ask ?? null; }, pct = v => `${(v * 100).toFixed(v > 0 && v < 0.1 ? 1 : 0)}%`;
/** Weekdays from 5 January 2026 on, each with bars of five minutes through the prices that `path` gives: [open, …closes]. */
function made(n, path) {
  const out = new Map(); let d = Date.parse('2026-01-05T00:00Z');
  for (let i = 0; i < n; d += 864e5) { if ([0, 6].includes(new Date(d).getUTCDay())) continue; const p = path(i), date = new Date(d).toISOString().slice(0, 10); out.set(date, p.slice(1).map((c, k) => ({ date, min: 570 + k * 5, o: p[k], h: Math.max(p[k], c), l: Math.min(p[k], c), c }))); i++; }
  return out;
}
const line = (from, to, n = 78) => Array.from({ length: n + 1 }, (_, k) => from + (to - from) * k / n);

test('a coin turns the bars but leaves how far each one goes', () => {
  const bars = [...days.values()][3], far = b => Math.abs(Math.log(b.c / b.o)), wide = b => Math.log(b.h / b.l);
  const same = turned(bars, () => 0.9), other = turned(bars, () => 0.1), mixed = turned(bars, rng(3));
  same.forEach((b, i) => { for (const k of ['o', 'h', 'l', 'c']) assert.ok(Math.abs(b[k] / bars[i][k] - 1) < 1e-9, 'not turned at all it is the same day'); });
  assert.equal(other[0].o, bars[0].o); assert.ok(Math.abs((other.at(-1).c / other[0].o) * (bars.at(-1).c / bars[0].o) - 1) < 1e-9, 'every bar turned gives the mirror of the day');
  for (const l of [other, mixed]) l.forEach((b, i) => { assert.ok(Math.abs(far(b) - far(bars[i])) < 1e-9 && Math.abs(wide(b) - wide(bars[i])) < 1e-9); assert.ok(b.h >= Math.max(b.o, b.c) - 1e-9 && b.l <= Math.min(b.o, b.c) + 1e-9); });
});

test('days that only rise are seen as such', () => {
  const h = habits(made(30, i => line(100 + i, 101 + i))), t = h.traits;
  assert.equal(h.n, 30); for (const [k, p] of Object.entries({ up: 1, first: 1, rest: 1, last: 1, again: 1, low: 1, high: 0, early: 1, home: 0, end: 1, both: 0, none: 0, fail: 0, held: 1, over: 1, under: 0, inside: 0 })) assert.equal(t[k].p, p, k);
  assert.equal(t.fill.n, 0, 'without a gap nothing can close'); assert.ok(t.up.real && t.rest.real && t.home.real); assert.equal(h.rows.up.n, 30); assert.equal(h.rows.down.n, 0); assert.equal(h.slots[0].low, 1); assert.equal(h.slots[12].high, 1);
  assert.deepEqual([h.opening.up, h.opening.down, h.opening.none], [30, 0, 0]); assert.ok(Math.abs(h.opening.part - 3 / 78) < 1e-9, 'three of 78 bars that all go the same way'); assert.deepEqual(h.rows.after.up3, { n: 27, up: 27 }); assert.ok(Math.abs(h.night.shut.total) < 1e-9 && h.night.open.total > 0.28); assert.equal(h.week.reduce((n, d) => n + d.n, 0), 30);
});

test('a gap counts as closed only when the price comes back to the last close', () => {
  // Every day closes at 100 and opens at 101. Every second one falls to 100 at once, the others only at 100.5 before the last bar… and those end at 100.5.
  const h = habits(made(40, i => (i % 2 ? line(i ? 101 : 100, 100.4) : line(i ? 101 : 100, 99.9)))), f = h.traits.fill;
  assert.equal(f.n, 39); assert.ok(Math.abs(f.p - 19 / 39) < 1e-9, `closed on the 19 that went under the last close, not ${f.p * f.n}`);
  assert.equal(habits(made(40, () => line(100.05, 100))).traits.fill.n, 0, 'a gap under 0.1% is left out');
});

test('days in a row stop at a day that fell and at a hole in the prices', () => {
  const h = habits(made(40, i => (i % 4 === 3 ? line(100, 99) : line(100, 101)))); assert.equal(h.rows.up.n, 3); assert.equal(h.rows.down.n, 1); assert.deepEqual(h.rows.after.up3, { n: 10, up: 0 }); assert.deepEqual(h.rows.after.down1, { n: 9, up: 9 });
  const all = made(60, () => line(100, 101)), holes = new Map([...all].filter((_, i) => i % 20 < 10)); assert.equal(habits(holes).rows.up.n, 10);
});

test('too few or broken sessions give no numbers', () => {
  assert.equal(habits(made(19, () => line(100, 101))), null); assert.equal(habits(made(40, () => line(100, 101, 40))), null, 'half days do not count'); assert.equal(habits(new Map()), null);
  assert.match(text('how often does the gap fill', { days: new Map([...days].slice(0, 12)) }), /at least 20 whole sessions/); assert.match(text('πόσο συχνά κλείνει το κενό', { days: new Map([...days].slice(0, 12)) }), /τουλάχιστον 20/);
});

test('on simulated days hardly any habit stands out', () => {
  let out = 0; for (let seed = 1; seed <= 12; seed++) { const h = habits(sim(seed)); assert.equal(Object.keys(h.traits).length, KEYS.length); out += KEYS.filter(k => h.traits[k].real).length; assert.ok(Math.abs(h.slots.reduce((n, s) => n + s.high, 0) - 1) < 1e-9); assert.ok(Math.abs(h.slots.reduce((n, s) => n + s.coin, 0) - 1) < 1e-9); }
  assert.ok(out <= 3, `${out} of ${12 * KEYS.length} habits of random prices look real`);
});

test('each question goes to its habit, in both languages', () => {
  for (const [want, ...l] of [
    ['fill', 'how often does the gap fill', 'do gaps fill', 'gap fill probability', 'what are the odds the gap closes', 'how often does bitcoin’s gap fill', 'πόσο συχνά κλείνει το κενό', 'κλείνουν τα κενά;', 'πόσο συχνά καλύπτεται το κενό'],
    ['extreme', 'when is the high of the day', 'when is the low of the day usually made', 'what time does the low of the day form', 'how often is the high of the day made in the first hour', 'πότε γίνεται το υψηλό της ημέρας', 'χαμηλό της ημέρας την πρώτη ώρα'],
    ['hours', 'which hour moves the most', 'best time of day to trade', 'best time to trade', 'when is it most volatile', 'lunch hour', 'power hour', 'what time is it quietest', 'ποια ώρα κινείται περισσότερο', 'τι γίνεται το μεσημέρι', 'ποια είναι η πιο ήσυχη ώρα', 'morning vs afternoon', 'πρωί ή απόγευμα'],
    ['yester', "how often is yesterday's high broken", 'previous day high breakout', 'how often does it break the previous day low', 'σπάει το χθεσινό υψηλό', 'πόσο συχνά σπάει το χθεσινό χαμηλό'], ['inside', 'inside day', 'outside days'], ['both', 'how often do both sides of the opening range break', 'πόσο συχνά σπάνε και οι δύο πλευρές'],
    ['fail', 'false breakout', 'how often does the breakout fail', 'how often do breakouts reverse', 'wait for a retest', 'enter on the retest', 'does the opening range high hold', 'ψευδές σπάσιμο', 'γυρίζει πίσω στο εύρος', 'αποτυχημένα σπασίματα'],
    ['streak', 'three green days in a row', 'what happens after 3 red days', 'how many red days in a row', 'longest green streak', 'τι γίνεται μετά από τρεις κόκκινες μέρες', 'μεγαλύτερο σερί κόκκινων ημερών'], ['size', 'average daily range', 'atr', 'how much does bitcoin move a day', 'how far does it move in a day', 'ημερήσιο εύρος', 'πόσο κινείται η τιμή την ημέρα'],
    ['night', 'overnight vs intraday', 'do gains come overnight', 'ανεβαίνει τη νύχτα'], ['week', 'is monday bearish', 'which day of the week moves the most', 'is tuesday volatile', 'είναι η Δευτέρα πτωτική', 'ποια μέρα είναι πιο ανοδική'], ['first', 'does the first hour set the direction', 'if the first candle is red what happens the rest of the day', 'αν το πρώτο κερί είναι κόκκινο'],
    ['up', 'what percentage of days are green', 'how often does it close up', 'πόσες μέρες είναι ανοδικές'], ['last', 'does the last hour follow the first hour'], ['home', 'how often does price come back to the open'], ['end', 'how often does it close near the high'],
    ['side', 'how often does it break up', 'how often do breakouts go up', 'πόσο συχνά σπάει προς τα πάνω'], ['range', 'how big is the opening range', 'average opening range', 'πόσο μεγάλο είναι το αρχικό εύρος'],
    ['reverse', 'do the opposite', 'what if i do the opposite', 'fade the breakout', 'trade the reversal', 'does the opposite make money', 'κάνε το αντίθετο'], ['none', 'above vwap', 'rsi', 'does it use macd', 'nr7'], ['second', 'enter at the second break', 'second entry'],
  ]) for (const t of l) assert.equal(key(t), want, t);
});

test('questions about the rule keep their answers', () => {
  for (const [want, ...l] of [
    ['prior', 'after an inside day', 'after a gap up', 'fade the gap', 'do the opposite of the gap', 'how often does it gap up', 'does the overnight move matter', 'after a red day', 'μετά από κόκκινη μέρα'], ['length', 'first hour range', 'first 5 minutes instead of 15', 'εύρος 30 λεπτών'], ['cutoff', 'only trades before 10:00'], ['after', 'what happens after a losing day'],
    ['term', 'what is a gap', 'what is an inside day', 'what is vwap', 'what is atr', 'τι είναι το vwap', 'what is a false breakout'], ['days', 'monday vs friday', 'how does monday do', 'πώς πάνε οι Παρασκευές'], ['date', 'yesterday', 'how did yesterday go', "yesterday's range"], ['row', 'longest losing streak', 'how many losses in a row'], ['weekday', 'which day of the week is best'], ['ways', 'what time should i exit', 'best time to exit'], ['way', 'κλείνω το μεσημέρι', 'what if i exit at noon'], ['other', 'how often does the spy gap fill'], ['rule', 'what is the opening range'],
  ]) for (const t of l) assert.equal(key(t), want, t);
  assert.equal(wish('stop 0.3%', now).set.stop, 0.3); assert.equal(wish('how much does ether move a day', now).set.market, 'ETH'); assert.deepEqual(wish('how often does the gap fill', now).set, {});
});

test('an answer says the share, the days, what a coin does and whether that is far from it', () => {
  const h = habits(days), f = h.traits.fill, v = h.traits.fail; let r = said('how often does the gap fill');
  assert.equal(r.go, 'habits'); assert.ok(r.lines[0].startsWith(`On ${pct(f.p)} of ${f.n} days`), r.lines[0]); assert.ok(r.lines[1].includes(pct(f.coin)) && r.lines[1].includes('no habit'));
  assert.ok(text('πόσο συχνά κλείνει το κενό').startsWith(`Στο ${pct(f.p)} από ${f.n} ημέρες`)); assert.ok(text('false breakout').includes(pct(v.p)) && text('false breakout').includes(pct(h.traits.held.p)));
  const up = made(40, i => line(100 + i, 101 + i)); assert.match(text('how often does it close near the high', { days: up }), /^On 100% of 40 days.*more often than chance explains/); assert.match(text('how many red days in a row', { days: up }), /^No day fell here/);
  const top = [...h.slots].sort((a, b) => b.high - a.high)[0]; assert.ok(text('when is the high of the day').includes(pct(top.high))); assert.match(text('lunch hour'), /^From 12:00 to 13:00 New York time/); assert.match(text('morning vs afternoon'), /^From 9:30 to 12:00.*From 13:00 to 16:00/);
  const o = h.opening; assert.equal(o.up + o.down + o.none, h.n); assert.ok(text('how often does it break up').includes(`above it ${o.up} times`)); assert.ok(text('how big is the opening range').includes(pct(o.part)));
  assert.ok(text('how often does the first 30 minutes predict the day').includes(pct(habits(days, 30).traits.rest.p)), 'the minutes that the text names count'); assert.match(text('how often does the gap fill in march'), /Counted on \d+ days, .*Mar/);
  const ask = fs.readFileSync(new URL('../0dte/ask-box.js', import.meta.url), 'utf8'), app = fs.readFileSync(new URL('../0dte/app.js', import.meta.url), 'utf8'); assert.match(ask, /SEE = \{[^\n]*habits: \[/); assert.match(app, /\['habits', 'What days do'/);
});

test('every answer comes in the language of its question', () => {
  for (const t of ['πόσο συχνά κλείνει το κενό', 'πότε γίνεται το υψηλό της ημέρας', 'ποια ώρα κινείται περισσότερο', 'τι γίνεται το μεσημέρι', 'σπάει το χθεσινό υψηλό', 'ψευδές σπάσιμο', 'τρεις πράσινες ημέρες στη σειρά', 'ημερήσιο εύρος', 'ανεβαίνει τη νύχτα', 'είναι η Δευτέρα πτωτική', 'ποια μέρα κινείται περισσότερο', 'αν το πρώτο κερί είναι κόκκινο', 'πόσες μέρες είναι ανοδικές', 'κάνε το αντίθετο']) for (const l of said(t).lines) assert.ok(!/\b(?:the|of|days?|price)\b/i.test(l) && /[α-ω]/.test(l), l);
  for (const t of ['how often does the gap fill', 'power hour', 'is monday bearish', 'atr', 'do the opposite', 'above vwap']) for (const l of said(t).lines) assert.ok(!/[α-ωά-ώ]/.test(l), l);
});

test('the opposite takes the other side of the same trades and pays the same costs', () => {
  const free = { ...cfg, costPerTrade: 0, slipEntry: 0, targetPct: 0.005, stopPct: 0.005 }, t = go(free).filter(r => r.result === 'TRADED'), o = opposite(t, days, free); assert.equal(o.length, t.length); assert.ok(t.length > 50);
  let mirror = 0; t.forEach((r, i) => { assert.notEqual(o[i].direction, r.direction); assert.equal(o[i].entryMin, r.entryMin); assert.equal(o[i].entry, r.entry); if (Math.abs(o[i].dollars + r.dollars) < 0.02) mirror++; else assert.ok(o[i].dollars + r.dollars < 0 || /wall/.test(r.reason + o[i].reason), 'without a wall in the way both cannot gain'); }); assert.ok(mirror > t.length * 0.8, `${mirror} of ${t.length}`);
  const both = [rows.filter(r => r.result === 'TRADED'), opposite(rows.filter(r => r.result === 'TRADED'), days, cfg)].map(E.summarize); assert.ok(both[0].avg + both[1].avg < 0, 'together they lose the costs');
  assert.ok(text('do the opposite').includes('no field'));
});
