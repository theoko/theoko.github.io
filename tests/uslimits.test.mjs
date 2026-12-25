import test from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, FREE, RATES, TAX, WHO, YEARS, takeHome, taxOn, uslimits } from '../tsearch/uslimits.js';
import { instant } from '../tsearch/instant.js';
import { stateOf } from '../tsearch/quakes.js';

const day = '2026-12-25', ask = (q, home = 'US', today = day) => uslimits(q, today, home), near = (a, b, d = 0.006) => assert.ok(Math.abs(a - b) < d, `${a} is not ${b}`);
const says = (q, re, home, today) => { const v = ask(q, home, today); assert.ok(v, `no answer: ${q}`); assert.match(`${v.ask} | ${v.answer} | ${v.lines.join(' ')}`, re, q); };

test('the tax at every step is the one that the tables of the IRS print', () => {
  const printed = {
    2026: { head: { 17700: 1770, 67450: 7740, 105700: 16155, 201750: 39207, 256200: 56631, 640600: 191171 }, separate: { 12400: 1240, 50400: 5800, 105700: 17966, 201775: 41024, 256225: 58448, 384350: 103291.75 } },
    2027: { head: { 18250: 1825, 69650: 7993, 109100: 16672, 208300: 40480, 264550: 58480, 661350: 197360 }, separate: { 12800: 1280, 52025: 5987, 109125: 18549, 208325: 42357, 264550: 60349, 396825: 106645.25 } },
  };
  for (const [y, l] of Object.entries(printed)) for (const [who, steps] of Object.entries(l)) { assert.deepEqual(TAX[y].from[who], Object.keys(steps).map(Number), `${y} ${who}`); for (const [x, t] of Object.entries(steps)) near(taxOn(+x, who, y), t); }
});

test('the numbers of a year fit together', () => {
  for (const y of YEARS) { const T = TAX[y];
    for (const k of Object.keys(WHO)) { const l = T.from[k]; assert.equal(l.length, RATES.length - 1); assert.ok(l.every((x, i) => !i || x > l[i - 1]), `${y} ${k}`); }
    for (let i = 0; i < 5; i++) assert.equal(T.from.joint[i], 2 * T.from.single[i], `${y}, step ${i}: a couple has twice the steps of one person`);
    assert.deepEqual(T.from.separate.slice(0, 5), T.from.single.slice(0, 5)); near(T.from.joint[5] / 2, T.from.separate[5], 26); assert.equal(T.std.joint, 2 * T.std.single); assert.equal(T.std.separate, T.std.single);
    let last = -1; for (let x = 0; x < 2e6; x += 7919) { const a = takeHome(x, 'single', y); assert.ok(a.net >= last && a.net <= x); near(a.net + a.tax + a.social + a.medicare, x); last = a.net; } }
  for (const f of FACTS) { assert.ok(f.lines(0, day).every(Boolean) && f.lines(2026, day).length && f.lines(2027, day).length, f.ask); assert.ok(f.from.length && f.from.every(([n, u]) => n && /^https:\/\//.test(u)), f.ask); if (!f.one) assert.ok(f.v[2026] && f.v[2027], f.ask); }
  for (const s of FREE) assert.equal(stateOf(s.toLowerCase()), s);
});

test('take-home pay, worked out by hand', () => {
  // 80,000 less 16,100 is 63,900: 1,240 + 12% of 38,000 + 22% of 13,500 = 8,770; and 7.65% of 80,000 = 6,120.
  const a = takeHome(80000, 'single', 2026); near(a.tax, 8770); near(a.social + a.medicare, 6120); near(a.net, 65110); assert.equal(a.rate, 22);
  // Above the limit of Social Security, and above 200,000 with 0.9% more for Medicare.
  const b = takeHome(300000, 'single', 2026); near(b.social, 184500 * 0.062); near(b.medicare, 300000 * 0.0145 + 100000 * 0.009);
  assert.equal(takeHome(10000, 'single', 2027).tax, 0);
});

test('questions about pay and tax', () => {
  says('80000 after taxes', /^\$80,000 a year after federal taxes, 2026, single \| \$65,110 a year, \$5,426 a month/); says('80k after taxes in texas', /Texas \| \$65,110.*Texas has no income tax on pay/); says('$100,000 salary after tax california', /income tax of California is not in it/);
  says('25 dollars an hour after taxes', /^\$52,000 a year.*40 hours a week/); says('take home pay 120000 married', /married, filing jointly \| \$100,780/); says('how much tax on 100000', /\| \$13,170 \|/); says('what tax bracket am i in if i make 95000', /\| 22% \|/);
  says('80000 after taxes', /2027, single \| \$65,391/, 'US', '2027-03-01'); says('90000 after taxes in nyc', /New York/);
});

test('questions about limits', () => {
  says('401k limit 2027', /\| \$25,500 \|/); says('401k contribution limit', /\| \$24,500 in 2026, \$25,500 in 2027 \|/); says('401k catch up 2027', /from age 50, 2027 \| \$8,500/); says('ira contribution limit 2027', /\| \$7,500 \|/); says('hsa family limit 2027', /\| \$9,000 \|/);
  says('standard deduction married filing jointly 2027', /\| \$33,200 \|/); says('us tax brackets 2027', /10%: up to \$12,800.*37%: above \$661,375/, 'GR'); says('capital gains tax rate', /\| 0%, 15% or 20% \|/); says('gift tax limit 2027', /\| \$20,000 \|/);
  says('social security increase 2027', /\| 3\.6% \|/); says('medicare part b premium 2027', /\| \$209\.40 a month \|/); says('rmd age', /\| At 73 \|/); says('irs mileage rate', /76 cents a mile/); says('mileage rate 2027', /Not out when we looked/); says('when do w2s come out', /February 1, 2027/);
  says('when can i file my taxes 2027', /Late in January/); assert.equal(ask('when can i file my taxes 2027', 'US', '2027-02-10'), null);
});

test('what belongs to every country needs a word about America, or a visitor who is there', () => {
  for (const q of ['tax brackets', 'standard deduction', '80000 after taxes', 'income tax on 50000', 'capital gains tax rate', 'child tax credit', 'when can i file my taxes']) { assert.equal(ask(q, 'GR'), null, q); assert.ok(ask(`${q} us`, 'GR'), `${q} us`); assert.ok(ask(q), q); }
  assert.ok(ask('80000 after taxes in florida', 'GR')); assert.ok(ask('401k limit', 'GR'));
});

test('years that were not read, and other searches, get no answer', () => {
  for (const q of ['standard deduction 2025', '401k limit 2028', 'tax', 'taxes', 'ira', 'roth ira', '401k', 'salt', 'mileage', 'medicare', 'social security', 'salary', '80000', 'income tax', 'capital gains', 'tax on cigarettes', 'tax on 50', 'irish republican army', 'texas', 'brackets', 'deduction', 'gift', 'estate', 'texas after dark', '2000 miles', 'usa', 'us', 'bracket', 'cola', 'φόρος εισοδήματος', 'καθαρός μισθός 1500']) assert.equal(ask(q), null, q);
});

test('one word alone is a guess that gives way to the name of a page', () => { for (const q of ['fica', 'irmaa']) assert.equal(ask(q)?.guess, true, q); assert.equal(ask('fica rate').guess, undefined); });

test('the search box shows them', () => {
  assert.equal(instant('401k limit 2027', day)?.answer, '$25,500'); assert.match(instant('80000 after taxes in texas', day)?.answer, /65,110/); assert.match(instant('us tax brackets 2027', day)?.answer, /10% to 37%/); assert.notEqual(instant('καθαρός μισθός 1500', day)?.label, 'US TAXES');
});
