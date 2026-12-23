// Stock Trends: how a sale of an insider came about. The footnotes are made up, in the words that filings use.
import test from 'node:test'; import assert from 'node:assert/strict';
import { chosen, howMade, howSold, proceeds, shares, soldBy, withPlan } from '../stock-trends/sales.js'; import { parseForm4 } from '../stock-trends/parse.js'; import { dayOf } from '../stock-trends/daily.js'; import { counted, leaning } from '../stock-trends/market.js';

const NOTES = {
  t: ['Represents shares sold to cover tax withholding obligations in connection with the vesting of restricted stock units. This sale is mandated by the Issuer and does not represent a discretionary trade by the Reporting Person.', 'The sale was made to satisfy the reporting person’s tax obligations upon settlement of RSUs, pursuant to a Rule 10b5-1 instruction.', 'Shares were sold in a "sell to cover" transaction.', 'Shares automatically sold for the payment of withholding taxes.', 'The shares were sold solely to cover taxes due.'],
  d: ['The sales reported on this Form 4 were effected pursuant to a Rule 10b5-1 trading plan adopted by the Reporting Person on March 14, 2026.', 'Sold under a 10b5-1 plan. The price is a weighted average.'],
  c: ['The shares were repurchased by the Issuer from the Reporting Person under a share repurchase agreement.', 'These shares were sold to the Issuer in a directed share placement described in the prospectus.', 'Sold back to the Company at the closing price.'],
  n: ['Immediately following the merger, the Reporting Person sold all 1,000 shares of Common Stock it received to Example Investments S.a r.l., an affiliate of the Reporting Person, at $75.67 per share.', 'Shares were sold in a privately negotiated transaction.'],
  o: ['Represents shares sold to the underwriters in an underwritten public offering.', 'The price is net of underwriting discounts and commissions.', 'Sold in the Issuer’s initial public offering.'],
  g: ['At the effective time of the merger, each share of common stock was automatically converted into the right to receive $12.50 per share in cash, without interest.', 'Each share was converted into the right to receive the Merger Consideration.', 'The shares were tendered to Example Buyer Inc. in the tender offer that expired on December 1.'],
  m: ['The price is a weighted average. These shares were sold in multiple transactions at prices ranging from $15.88 to $16.25, inclusive. The reporting person undertakes to provide to the Issuer, any security holder of the Issuer, or the staff of the SEC, upon request, full information regarding the number of shares sold at each separate price.', 'Sold in the open market under Rule 144.'],
  '': ['Includes the unvested part of the reporting person’s RSU grants.', 'The shares are held by a trust that was set up for estate and tax planning.', 'Consists of 28,808 shares sold by Example Fund XIII, L.P. and 9 shares sold by its affiliates. The Reporting Person disclaims ownership except to the extent of its pecuniary interest.', 'Consists of shares acquired under the Employee Stock Purchase Plan.', ''],
};
test('what the footnotes say about a sale', () => {
  for (const [way, l] of Object.entries(NOTES)) for (const n of l) assert.equal(soldBy([n]), way, n);
  assert.equal(soldBy([NOTES.m[0], NOTES.d[0]]), 'd'); assert.equal(soldBy([NOTES.d[0], NOTES.t[0]]), 't'); assert.equal(soldBy(['This trade was not made pursuant to a Rule 10b5-1 plan. It was made on the open market.']), 'm'); assert.equal(soldBy([]), '');
});
test('details on request and a part that the company took are no sale to the company', () => {
  const ask = ['Represents the average price of shares sold. Full information regarding the number of shares sold and specific prices will be made available upon request to the Company’s Office of the General Counsel.', 'The breakdown of the shares sold at each price will be provided to the Issuer, any security holder or the staff upon request.'];
  assert.deepEqual(ask.map(n => soldBy([n])), ['', '']); assert.equal(soldBy(['These shares were sold in multiple transactions at prices ranging from $108.58 to $109.575. A breakdown of the shares sold to the company’s satisfaction is available on request.']), 'm');
  // Banks bought all of it, and the company took some of it from them.
  assert.equal(soldBy(['Sold in connection with a secondary offering at the public offering price less the underwriting discount. A portion of such shares of Common Stock sold were repurchased by the Issuer from the underwriters in a concurrent share repurchase.']), 'o');
  assert.equal(soldBy(['In connection with the closing of the secondary offering of the Issuer and an Issuer repurchase, Example Holdco LP sold shares at the price that the underwriters paid. The price in the Share Repurchase Agreement was the same.']), 'o');
  assert.equal(soldBy(['Consists of 90 shares sold by Example Fund I and 10 sold by Example Fund II.', 'Represents the following shares repurchased by the Issuer: (i) 5 shares of Example Fund I.']), '');
  assert.equal(soldBy(['On December 1, Example Capital sold 800 shares in a privately negotiated transaction pursuant to the Share Repurchase Agreement with Example Corp.']), 'c');
  assert.equal(soldBy(['Each restricted stock unit represents the right to receive one share of common stock.']), '');
});
test('the box for a plan holds for every sale, unless a footnote names the one', () => {
  assert.deepEqual(withPlan(['', 'm', 't'], true), ['d', 'd', 't']); assert.deepEqual(withPlan(['d', 'm'], true), ['d', 'm']); assert.deepEqual(withPlan(['', 'm'], false), ['', 'm']);
});
const form = (box, rows, notes) => `<ownershipDocument><issuer><issuerCik>42</issuerCik><issuerName>Example Corp</issuerName><issuerTradingSymbol>EXA</issuerTradingSymbol></issuer><reportingOwner><reportingOwnerId><rptOwnerName>Roe Sam</rptOwnerName></reportingOwnerId><reportingOwnerRelationship><isDirector>1</isDirector></reportingOwnerRelationship></reportingOwner><aff10b5One>${box}</aff10b5One>${rows.map(([n, p, f]) => `<nonDerivativeTransaction><securityTitle><value>Common Stock</value></securityTitle><transactionDate><value>2026-12-10</value></transactionDate><transactionCoding><transactionCode>S</transactionCode></transactionCoding><transactionAmounts><transactionShares><value>${n}</value>${f ? `<footnoteId id="${f}"/>` : ''}</transactionShares><transactionPricePerShare><value>${p}</value></transactionPricePerShare></transactionAmounts><postTransactionAmounts><sharesOwnedFollowingTransaction><value>500</value><footnoteId id="F9"/></sharesOwnedFollowingTransaction></postTransactionAmounts></nonDerivativeTransaction>`).join('')}<footnotes>${Object.entries(notes).map(([id, t]) => `<footnote id="${id}">${t}</footnote>`).join('')}</footnotes></ownershipDocument>`;
test('one filing with two reasons becomes two sales', () => {
  const notes = { F1: NOTES.t[0], F2: NOTES.m[0], F9: 'The rest was sold to the Issuer.' }, a = parseForm4(form(0, [[100, 10, 'F1'], [300, 11, 'F2'], [100, 12, 'F1']], notes)); assert.deepEqual(a.trades.map(t => [t.code, t.way, t.shares, t.value]), [['S', 't', 200, 2200], ['S', 'm', 300, 3300]]);
  assert.deepEqual(parseForm4(form(1, [[100, 10, 'F1'], [300, 11, 'F2']], notes)).trades.map(t => t.way), ['t', 'd']); assert.deepEqual(parseForm4(form(0, [[100, 10]], notes)).trades.map(t => t.way), ['']);
});
test('what a seller gets in an offering', () => {
  const doc = '<table><tr><td>Public offering price</td><td>$</td><td>25.00</td><td>$650,000,000</td></tr><tr><td>Underwriting discounts</td><td>$0.51</td></tr><tr><td>Proceeds, before expenses, to the selling stockholders</td><td>$&nbsp;24.49</td><td>$636,740,000</td></tr></table> We will receive no proceeds. The last price was $26.10. Our proceeds were $1.5 billion in 2025.';
  assert.deepEqual(proceeds(doc).filter(x => x !== 26.1), [24.49]);
});
const row = (o, w, v, x = 0) => ({ t: 'EXA', c: 'Example Corp', k: 42, o, r: 'Director', b: 0, d: '2026-12-10', f: '2026-12-11', s: v / 10, p: 10, v, a: 5, x, ...(w != null && { w }), u: `1/${o}-${w}.txt` });
test('sentiment and the brief tell a choice from a duty', () => {
  const rows = [row('A', 'd', 400000), row('B', 't', 300000), row('C', '', 200000), row('D', 'm', 150000), row('E', 'n', 5e9), row('F', null, 100000, 1), row('G', null, 110000), row('H', 'o', 900000)];
  assert.deepEqual(rows.filter(chosen).map(r => r.o), ['C', 'D', 'G', 'H']); assert.deepEqual(shares(rows), { d: 500000, t: 300000, o: 900000, c: 0, n: 5e9, g: 0, rest: 460000 }); assert.equal(leaning(rows, [], 1)[0].insidersDown, 4);
  const p = dayOf('2026-12-11', { insiders: rows }).parts.find(x => x.id === 'sales'); assert.match(p.about, /^8 sales of \$100,000 or more in 1 company for \$5B\. By their filings, \$5B went privately to another holder, \$900K went in offerings, \$500K followed a plan set earlier and \$300K paid taxes on shares received\. The other \$460K was sold on the market or the filing does not say how\.$/); assert.equal(p.lines.length, 1); assert.match(p.lines[0].text, /^\$1\.4M sold at \$10\.00 by 4 insiders.*, in an offering$/);
  assert.equal(howSold(rows.slice(0, 2)), 'on a plan set earlier and to pay taxes on shares received'); assert.equal(howMade([{ b: 1, w: 'o', v: 1, t: 'EXA' }]), 'in an offering'); assert.equal(counted(rows, {}).rows.length, 8);
});
