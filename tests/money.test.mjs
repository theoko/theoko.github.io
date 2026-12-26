import test from 'node:test'; import assert from 'node:assert/strict';
import { brief, common, drawable, lately, owners } from '../tsearch/money.js';
// The funds, people and companies here are made up.
const fund = (label, ...hold) => ({ label, value: 1e9, hold: hold.map(([k, name, part, change = 0, f]) => ({ k, name, part, change, fund: f })) }), buy = (t, d, value, ...who) => ({ t, d, value, who });
test('owners: companies get the name people use', () => {
  for (const [a, b, k] of [['ACME WIDGETS INC', 'Acme Widgets'], ['Zebra, Inc.', 'Zebra'], ['Example Holdings Ltd. - Class A Ordinary Shares', 'Example'], ['XYZ HEALTH CORP', 'XYZ Health', 'XYZ'], ['SAMPLE & CO INC', 'Sample'], ['The Test Company', 'Test'], ['Co', 'Co']]) assert.equal(brief(a, k), b, a);
});
test('owners: two kinds of shares of one company are one company, and index funds are none', () => {
  const g = owners([fund('One', ['ACMA', 'ACME INC CL A', 0.1], ['ACMB', 'ACME INC CL B', 0.05, 'new'], ['IDX', 'INDEX FUND TR', 0.2, 0, true])], []);
  assert.deepEqual(g.nodes.map(x => [x.kind, x.name]), [['fund', 'One'], ['company', 'Acme']]); assert.equal(g.ties.length, 1); assert.ok(Math.abs(g.ties[0].part - 0.15) < 1e-9); assert.equal(g.ties[0].change, null, 'two different changes are not one');
});
test('owners: a member shows the fifteen largest purchases of the last year, shared amounts split', () => {
  const l = lately([buy('OLD', '2025-01-02', 9e6, 'a'), { ...buy('LATE', '2026-07-01', 9e6, 'a'), lag: 91 }, buy('ACMA', '2026-06-01', 30000, 'a', 'b'), buy('ACMA', '2026-07-01', 1000, 'a'), ...Array.from({ length: 20 }, (_, i) => buy('T' + i, '2026-08-01', 2000 + i, 'a'))], '2026-12-18');
  const a = l.find(x => x.who === 'a').hold; assert.equal(a.length, 15); assert.deepEqual(a[0], { k: 'ACMA', value: 16000, d: '2026-07-01' }); assert.ok(!a.some(x => x.k === 'OLD')); assert.equal(l.find(x => x.who === 'b').hold[0].value, 15000);
});
test('owners: which purchases of the same size stay does not depend on the browser, the newest come first and then the ticker decides', () => {
  const l = Array.from({ length: 20 }, (_, i) => buy('T' + String(i).padStart(2, '0'), i === 19 ? '2026-08-02' : '2026-08-01', 2000, 'a')), want = ['T19', ...Array.from({ length: 14 }, (_, i) => 'T' + String(i).padStart(2, '0'))];
  for (const x of [l, [...l].reverse(), [...l.slice(7), ...l.slice(0, 7)]]) assert.deepEqual(lately(x, '2026-12-18')[0].hold.map(h => h.k), want);
});
const g = common(owners([fund('One', ['AAA', 'AAA INC', 0.3], ['BBB', 'BBB INC', 0.1]), fund('Two', ['AAA', 'AAA INC', 0.2], ['CCC', 'CCC INC', 0.1]), fund('Alone', ['DDD', 'DDD INC', 0.5])], [{ who: 'Member M', hold: [{ k: 'BBB', value: 1001, d: '2026-08-01' }] }], { BBB: 'BBB Inc. - Common Stock' }));
test('owners: only what at least two of them have is drawn, and each still says how much it has in all', () => {
  assert.deepEqual(g.nodes.map(x => [x.name, x.all]), [['One', 2], ['AAA', 2], ['BBB', 2], ['Two', 2], ['Member M', 1]]); assert.equal(g.ties.length, 4); assert.equal(g.tie.get('3|1').part, 0.2); assert.deepEqual(g.nb[1].sort(), [0, 3]);
});
test('owners: the drawing has a place, a cluster and a size for every name', () => {
  const d = drawable(g), n = g.nodes.length; assert.equal(d.base, n); assert.equal(d.ix.xy.length, n); assert.ok(d.ix.xy.flat().every(Number.isFinite)); assert.equal(d.ix.edges.length, 8); assert.equal(d.ix.names.reduce((s, x) => s + x.size, 0), n); assert.ok(d.ix.com.every(c => c >= 0 && c < d.ix.names.length));
  assert.ok(d.ix.pr[1] > d.ix.pr[0], 'a company with two owners is larger than a fund with two companies'); assert.deepEqual([d.rank(0), d.rank(1)], [0, 1]); assert.deepEqual(drawable(g).ix.xy, d.ix.xy, 'the same data gives the same map');
});
test('owners: capitals stay where they are initials, and a name cut at forty letters loses its torn end', () => {
  for (const [a, k, b] of [['META PLATFORMS INC', 'META', 'Meta Platforms'], ['CVS HEALTH CORP', 'CVS', 'CVS Health'], ['ASML HOLDING N V', 'ASML', 'ASML'], ['KLA Corporation - Common Stock', 'KLAC', 'KLA'], ['3M Company Common Stock', 'MMM', '3M'], ['AT&T Inc.', 'T', 'AT&T'], ['Bloom Energy Corporation Class A Common ', 'BE', 'Bloom Energy'], ['International Business Machines Corporat', 'IBM', 'International Business Machines'], ['Eli Lilly and Company Common Stock', 'LLY', 'Eli Lilly'], ['Dow Inc. Common Stock', 'DOW', 'Dow']]) assert.equal(brief(a, k), b, a);
});
