// The days of the Fed's decisions, the CPI and the jobs report, and what the 0DTE page does with them. The prices here are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { FROM, KINDS, NONE, UNTIL, clock, gap, known, newsName, newsOn, nextNews, notice, split } from '../0dte/news.js';
import * as E from '../0dte/engine.js'; import { session } from '../0dte/live.js';

const all = []; for (let t = Date.parse(FROM); t <= Date.parse(UNTIL); t += 864e5) all.push(new Date(t).toISOString().slice(0, 10));
const of = (kind, y) => all.filter(d => d.startsWith(y) && newsOn(d).includes(kind)), dow = d => new Date(d).getUTCDay();

test('every year has the news that came out, on weekdays, never twice in ten days', () => {
  for (const y of ['2021', '2022', '2023', '2024', '2025', '2026', '2027']) {
    const some = y === '2021' || y === '2025' ? 11 : 12;   // the list starts in February 2021, and October 2025 was never published
    assert.deepEqual([of('cpi', y).length, of('jobs', y).length, of('fed', y).length], [some, some, y === '2021' || y === '2027' ? 7 : 8], y);
    for (const k of Object.keys(KINDS)) { const l = of(k, y); assert.ok(l.every(d => dow(d) > 0 && dow(d) < 6), `${k} ${y}`); assert.ok(l.every((d, i) => !i || Date.parse(d) - Date.parse(l[i - 1]) > 10 * 864e5), `${k} ${y}`); }
  }
  assert.deepEqual(all.filter(d => newsOn(d).includes('fed') && dow(d) !== 3), ['2024-11-07'], 'the Fed decides on a Wednesday, but not in the week of the election of 2024');
  assert.deepEqual(all.filter(d => newsOn(d).includes('jobs') && dow(d) !== 5), ['2025-07-03', '2025-11-20', '2025-12-16', '2026-02-11', '2026-07-02']);
  assert.deepEqual(all.filter(d => newsOn(d).length > 1), ['2024-06-12']); assert.equal(newsName('2024-06-12'), 'CPI and Fed decision'); assert.equal(newsName('2026-12-24'), null);
});
test('the next news and the sentence of the day', () => {
  assert.deepEqual(nextNews('2026-12-24'), { date: '2027-01-08', kinds: ['jobs'] }); assert.deepEqual(nextNews('2026-12-24', 'fed'), { date: '2027-01-27', kinds: ['fed'] }); assert.equal(nextNews('2027-12-11'), null); assert.equal(nextNews('2026-12-09').date, '2026-12-09');
  assert.equal(notice('2026-12-24'), 'The next news day is Friday, January 8: the jobs report at 8:30 AM, New York time. '); assert.match(notice('2024-06-12'), /^News today, New York time: consumer prices \(CPI\) at 8:30 AM and the Fed’s decision on interest rates at 2:00 PM\. $/);
  assert.equal(notice('2027-12-20'), ''); assert.equal(notice('2028-01-12'), ''); assert.deepEqual([clock(510), clock(840), clock(720), clock(5)], ['8:30 AM', '2:00 PM', '12:00 PM', '12:05 AM']);
});
test('groups of days: two kinds count twice, and days outside the lists do not count as quiet', () => {
  const g = split(['2020-06-10', '2024-06-12', '2024-06-13', '2024-06-07', '2028-01-05'].map(date => ({ date }))); assert.deepEqual(g.map(x => [x.name, x.rows.length]), [['Any of the three', 2], ['CPI', 1], ['Jobs report', 1], ['Fed decision', 1], [NONE, 1]]); assert.equal(known('2020-06-10'), false);
});
test('the difference of two averages', () => {
  // Two samples with averages 20 and 23 and variances 10 and 2.5: Welch gives a standard error of 1.5811 and 5.88 degrees of freedom.
  const d = gap([16, 18, 20, 22, 24], [21, 22, 23, 24, 25]); assert.equal(d.gap, -3); assert.ok(Math.abs(d.ci[1] - d.gap - 2.571 * Math.sqrt(2.5)) < 1e-9); assert.ok(Math.abs(d.gap - d.ci[0] - (d.ci[1] - d.gap)) < 1e-12);
  assert.equal(gap([1, 2, 3, 4], [1, 2, 3, 4, 5]), null); assert.deepEqual(gap([1, 1, 1, 1, 1], [1, 1, 1, 1, 1]).ci, [0, 0]);
});

const made = (closes, date, open = 100) => { let o = open; return closes.map((c, i) => { const b = { min: 570 + 5 * i, date, o, h: Math.max(o, c), l: Math.min(o, c), c }; o = c; return b; }); };
const any = { ...E.DEFAULTS, chopThreshold: Infinity, direction: null, maxOrbRange: null }, up = [101, 99, 100, 102, 102.1, 102.2];
test('the rule skips days with news, and only those', () => {
  const days = new Map(['2026-01-12', '2026-01-13', '2026-01-28'].map(d => [d, made(up, d)])), run = cfg => E.runBacktest(days, new E.Gex(cfg), cfg);
  assert.deepEqual(run(any).map(r => r.result), ['TRADED', 'TRADED', 'TRADED']); const l = run({ ...any, skipNews: true }); assert.deepEqual(l.map(r => r.result), ['TRADED', 'FILTERED', 'FILTERED']); assert.deepEqual(l.map(r => r.reason).slice(1), ['News day: CPI', 'News day: Fed decision']);
  const has = (cfg, label) => E.sweepGrid(cfg).some(v => v.label === label); assert.ok(has(any, 'Skip news days') && !has(any, 'News days too')); assert.ok(has({ ...any, skipNews: true }, 'News days too')); assert.equal(E.sweepGrid({ ...any, skipNews: true }).find(v => v.label === 'No filters at all').cfg.skipNews, false);
});
test('the live session says that there is news, and why it stays out', () => {
  const go = (date, n, min, cfg = {}) => session({ date, bars: made(up, date).slice(0, n), min, cfg: { ...any, ...cfg } }), line = s => s.checks.find(c => c.name === 'News');
  assert.equal(line(go('2026-01-12', 5, 596)), undefined); assert.deepEqual([line(go('2026-01-12', 5, 596, { skipNews: true })).state, line(go('2026-01-13', 5, 596)).state, line(go('2026-01-13', 5, 596, { skipNews: true })).state, line(go('2028-01-12', 5, 596, { skipNews: true })).state], ['ok', 'off', 'no', 'off']);
  assert.ok(go('2026-01-13', 5, 596).log.some(l => l.text === 'News today: CPI at 8:30 AM.')); assert.equal(go('2026-01-13', 5, 596).state, 'open');
  const early = go('2026-01-13', 3, 586, { skipNews: true }), after = go('2026-01-13', 5, 596, { skipNews: true }); assert.deepEqual([early.state, early.title, early.why], ['done', 'No trade today', 'The rules skip days with news: CPI.']); assert.deepEqual([after.state, after.title, after.trade], ['done', 'Long breakout skipped', null]); assert.match(after.why, /skip days with news: CPI/);
  const flat = d => made(Array(78).fill(0).map((_, i) => (i === 0 ? 101 : i === 1 ? 99 : 100)), d), texts = min => session({ date: '2026-01-28', bars: flat('2026-01-28').filter(b => b.min + 5 <= min), min, cfg: any }).log; assert.ok(!texts(839).some(l => /due at this minute/.test(l.text))); const l = texts(960); assert.equal(l.find(x => /due at this minute/.test(x.text)).min, 840); assert.ok(l.every((x, i) => !i || x.min >= l[i - 1].min));
});
