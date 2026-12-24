import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { answer, opening, reach, told } from '../0dte/home-page.js'; import * as E from '../0dte/engine.js';

const cfg = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, cash: 10000, costPerTrade: 5 }, row = (o = {}) => ({ date: '2026-01-05', result: 'TRADED', direction: 'LONG', entryMin: 600, exitMin: 690, reason: 'Stop', dollars: -55, ...o }), say = (o, c = cfg, at) => told(row(o), c, at).join(' ');

test('a trade in words: why it went in, why it came out, and what it made', () => {
  assert.equal(say(), 'The rule lost $55 on $10,000 At 10:05 the price ended a bar (5 minutes of trading) above the range, so the rule bought. At 11:35 it hit the stop, the level where the rule gives up. Costs of $5 are included.');
  assert.match(say({ direction: 'SHORT', reason: 'Target', dollars: 95 }), /^The rule made \$95 on \$10,000 .*below the range, so the rule sold short, which pays when the price falls\. At 11:35 it reached the target, the level where the rule takes its profit/);
  // A wall can stand so close to the entry that the costs eat the gain, so this exit is never called a profit.
  assert.doesNotMatch(say({ reason: 'Target at call wall', dollars: -1.25 }), /profit/); assert.match(say({ reason: 'Target at call wall', dollars: -1.25 }), /^The rule lost \$1\.25 .*gamma wall/);
  assert.match(say({ reason: 'End of day', exitMin: 955, dollars: 12.5 }), /^The rule made \$12\.50 .*At 16:00 the day was over/); assert.match(say({ dollars: 0 }), /^The rule broke even/);
  assert.match(told(row(), { ...cfg, cash: null, costPerTrade: 0 })[0], /^The rule lost \$55 at \$5 a point$/); assert.match(say({ entryMin: 601 }, cfg, { step: 1 }), /At 10:02 the price ended a bar \(1 minute of trading\) above/); assert.match(say({ entryMin: 585 }), /At 9:50 the price/);
  assert.match(say({ reason: 'Target at put wall' }), /gamma wall.*\(an estimate here\)/); assert.doesNotMatch(say({ reason: 'Target at put wall', gexSource: 'file' }), /estimate/);
});
test('a session that is still running is never told as if it were over', () => {
  const at = now => ({ now }); assert.match(say({ reason: 'Last bar', dollars: 12 }, cfg, at(700)), /^The rule is in a trade .*At 11:35 the trade was open, at \+\$12 after costs\.$/); assert.match(say({ reason: 'Last bar', dollars: 12 }), /^The rule made \$12 /, 'the last bar of a day that is over is an end');
  assert.equal(told(undefined, cfg, at(575))[0], 'The range is still forming'); assert.equal(told(undefined, cfg)[0], 'No opening range'); assert.equal(told(undefined, cfg, at(585))[0], 'The rule is waiting', 'at 9:45 the range is fixed, although no later bar has closed');
  const four = to => new Map([['2026-01-05', [570, 575, 580, 585].map((min, i) => ({ min, date: '2026-01-05', o: 100, h: 100.1, l: 99.9, c: i < 3 ? 100 : to }))]]), first = to => told(E.runBacktest(four(to), new E.Gex(cfg), cfg)[0], cfg, at(591))[0]; assert.equal(first(100), 'The rule is waiting'); assert.equal(first(101), 'The rule is in a trade', 'the first bar that can break the range counts at 9:50');
  const none = { result: 'NO_BREAKOUT', reason: null }; assert.match(say(none, cfg, at(610)), /^The rule is waiting .*until 10:20/); assert.match(say(none, cfg, at(615)), /^The rule is waiting By 10:15 the price had not/); assert.match(say(none, cfg, at(620)), /^The rule stayed out .*by 10:20/, 'the bar that ends at 10:20 is the last one that counts'); assert.match(say(none), /^The rule stayed out/);
});
test('a session is told up to the last price that is here, whatever the clock says', () => {
  const day = n => Array.from({ length: n }, (_, i) => ({ min: 570 + 5 * i })), S = read => ({ step: 5, read: Date.parse(read), all: new Map([['2026-12-18', day(78)], ['2026-12-21', day(36)]]) });
  assert.equal(reach(S('2026-12-21T17:34Z'), '2026-12-21'), 750, 'read at 12:34 in New York, so up to 12:30'); assert.equal(reach(S('2026-12-21T17:34Z'), '2026-12-18'), 960); assert.equal(reach(S('2026-12-21T21:00Z'), '2026-12-21'), 960, 'read after the close: a short day in a file is over too'); assert.equal(reach(S('2026-12-21T14:00Z'), '2026-12-22'), 960);
});
test('a skipped day says which filter skipped it, in the words that the engine gives', () => {
  const run = (o, to = 101, date = '2026-01-05') => { const day = [...Array(40)].map((_, i) => ({ min: 570 + 5 * i, o: 100, h: 100.1, l: 99.9, c: i < 4 ? 100 : to })); const c = { ...cfg, wallOffset: 0, ...o }, g = new E.Gex(c); return told(E.simulateDay(day, E.buildOrb(day, c), g, date, c), c)[1]; };
  assert.match(run({ direction: 'SHORT' }), /but the rule follows falls only/); assert.match(run({ maxOrbPct: 0.0001 }), /wider than your cap/); assert.match(run({ maxOrbRange: 0.01 }), /wider than your cap/); assert.match(run({ chopThreshold: -5e9 }), /net gamma was over your limit/); assert.match(run({ directionalGex: true }, 99), /below the range, but gamma pointed the other way/); assert.match(run({ directionalGex: true }), /so the rule bought/);
  assert.match(run({ skipNews: true }, 101, '2024-06-12'), /but it was a day with news \(CPI and Fed decision\)\.$/); assert.match(run({ skipNews: true }), /so the rule bought/);
});
test('the answer says what luck has to do with it', () => {
  const s = (pnl, days = 50) => ({ ...E.summarize([...pnl.map(dollars => ({ result: 'TRADED', dollars })), ...Array(days - pnl.length).fill({ result: 'NO_BREAKOUT' })]) }), many = (a, b, n) => Array.from({ length: n }, (_, i) => (i % 4 ? a : b)), head = x => answer(x).slice(0, 2).join(' ');
  assert.equal(head(s(many(-55, 95, 20))), 'It lost $350, which bad luck could explain.'); assert.equal(head(s(many(-55, -50, 20))), 'It lost $1,075, more than bad luck explains.'); assert.equal(head(s(many(-55, 200, 20))), 'It made $175, but luck could explain it.'); assert.equal(head(s(many(55, 50, 20))), 'It made $1,075, more than luck explains.');
  assert.equal(head(s([])), 'It never traded on these 50 days.'); assert.equal(head(s([], 1)), 'It never traded on this one day.'); assert.equal(head(s([-50, 50, -50, 50])), 'It broke even, no more and no less.'); assert.match(answer(s([40]))[2], /traded once, too little to judge/); assert.match(answer(s(many(-55, 95, 20)))[2], /On 50 days it traded 20 times\. The average trade lost \$17\.50 after costs, .*95% range.*Zero is in there/); assert.match(answer(s(many(55, 50, 20)))[2], /above zero\. Try it on other days/);
});
test('the first screen opens with today while it runs, then with the newest day that traded', () => {
  const days = ['01', '02', '03', '04', '05', '06', '07'], t = d => ({ date: d, result: 'TRADED' }); assert.equal(opening(days, [t('03'), t('05')], '07'), '07'); assert.equal(opening(days, [t('03'), t('05')], false), '05'); assert.equal(opening(days, [t('03'), t('05')], '08'), '05'); assert.equal(opening(days, [t('02')], false), '07', 'only the five days that can be picked');
});
test('every address of the page still opens a page of its own', () => {
  const s = fs.readFileSync(new URL('../0dte/index.html', import.meta.url), 'utf8'), panels = [...s.matchAll(/data-panel="(\w+)"/g)].map(m => m[1]); assert.deepEqual([...panels].sort(), ['backtest', 'forward', 'gamma', 'home', 'legs', 'live', 'moves', 'replay', 'rules', 'sets', 'spread']);
  for (const id of panels) assert.ok(s.includes(`href="#${id}" data-tab="${id}"`), id); assert.match(s.match(/<nav class="parts[^>]*><a href="#spread".*?<\/nav>/s)[0], /href="#legs".*href="#moves"/s, 'a trade is priced beside the spread of 3:30'); assert.ok((s.match(/<nav class="site-nav".*?<\/nav>/s)[0].match(/<a /g) || []).length <= 6);
  assert.doesNotMatch(s.match(/<title>.*?<meta name="theme-color"/s)[0] + s.match(/<header.*?<\/header>/s)[0] + [...s.matchAll(/<h[12].*?<\/h[12]>/g)].join(''), /bitcoin|ether/i, 'which market the free prices come from stands with the numbers, not in a title');
  for (const [, first] of s.matchAll(/<p class="sub[^>]*>(.*?)<\/p>/g)) assert.doesNotMatch(first, /bitcoin|\bether\b/i); assert.match(s, /<a class="skip" href="#main"/); assert.ok(!panels.includes('main'));
  assert.deepEqual([...s.matchAll(/<h(\d)[^>]*>[^<]*(?:<i>[^<]*<\/i>)?[^<]*<\/h(\d)>/g)].filter(m => m[1] !== m[2]).map(m => m[0]), [], 'every heading ends as the one that it began'); assert.equal((s.match(/<section/g) || []).length, (s.match(/<\/section>/g) || []).length);
});
