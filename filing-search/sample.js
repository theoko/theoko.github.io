// A made-up quarterly report, so that the page can show what it does before somebody opens a real one. The company and every number in it are invented.
const TIMES = [['2026-08-02', '2026-10-31'], ['2025-08-03', '2025-11-01'], ['2026-02-01', '2026-10-31'], ['2025-02-02', '2025-11-01']], PARTS = { all: '', lamps: 'srt:ProductOrServiceAxis pl:LampsMember', kitchen: 'srt:ProductOrServiceAxis pl:KitchenMember', garden: 'srt:ProductOrServiceAxis pl:GardenMember', north: 'srt:StatementGeographicalAxis pl:NortheastMember', south: 'srt:StatementGeographicalAxis pl:SouthMember', west: 'srt:StatementGeographicalAxis pl:WestMember' };
/** The marks that the SEC asks for, here only on the sales: in all, by goods and by region. tags.js reads them. */
const marks = `<ix:header><ix:resources>${Object.entries(PARTS).flatMap(([id, p]) => TIMES.map(([a, b], i) => `<xbrli:context id="${id}${i}"><xbrli:entity>${p && `<xbrli:segment><xbrldi:explicitMember dimension="${p.split(' ')[0]}">${p.split(' ')[1]}</xbrldi:explicitMember></xbrli:segment>`}</xbrli:entity><xbrli:period><xbrli:startDate>${a}</xbrli:startDate><xbrli:endDate>${b}</xbrli:endDate></xbrli:period></xbrli:context>`)).join('')}<xbrli:unit id="usd"><xbrli:measure>iso4217:USD</xbrli:measure></xbrli:unit></ix:resources></ix:header>`;
const sales = (id, label, ...l) => `<tr><td>${label}</td>${l.map((s, i) => `<td>$</td><td><ix:nonFraction name="us-gaap:Revenues" contextRef="${id}${i}" unitRef="usd" scale="6" decimals="-5" format="ixt:num-dot-decimal">${s}</ix:nonFraction></td>`).join('')}</tr>`;
const HEADS = '<tr><td></td><td colspan="4">Thirteen Weeks Ended</td><td colspan="4">Thirty-Nine Weeks Ended</td></tr>\n<tr><td></td><td></td><td>October 31, 2026</td><td></td><td>November 1, 2025</td><td></td><td>October 31, 2026</td><td></td><td>November 1, 2025</td></tr>';
export const SAMPLE = `<html><body>${marks}
<div>UNITED STATES SECURITIES AND EXCHANGE COMMISSION</div><div>FORM 10-Q</div>
<div>For the quarterly period ended October 31, 2026</div>
<div>Paper Lantern Stores, Inc. (made-up)</div><div>(Exact name of registrant as specified in its charter)</div>
<div>Item 1. Financial Statements</div>
<div>Condensed Consolidated Balance Sheets</div>
<div>(Unaudited, in millions)</div>
<table><tr><td></td><td></td><td>October 31, 2026</td><td></td><td>January 31, 2026</td></tr>
<tr><td>Cash and cash equivalents</td><td>$</td><td>214.7</td><td>$</td><td>188.1</td></tr>
<tr><td>Tariff refund receivable</td><td>$</td><td>41.2</td><td></td><td>—</td></tr>
<tr><td>Merchandise inventories</td><td>$</td><td>812.5</td><td>$</td><td>790.3</td></tr>
<tr><td>Long-term debt</td><td>$</td><td>640.0</td><td>$</td><td>655.0</td></tr></table>
<div>Condensed Consolidated Statements of Operations</div>
<div>(Unaudited, in millions)</div>
<table><tr><td></td><td colspan="4">Thirteen Weeks Ended</td><td colspan="4">Thirty-Nine Weeks Ended</td></tr>
<tr><td></td><td></td><td>October 31, 2026</td><td></td><td>November 1, 2025</td><td></td><td>October 31, 2026</td><td></td><td>November 1, 2025</td></tr>
${sales('all', 'Net sales', '1,204.6', '1,163.2', '3,455.6', '3,372.7')}
<tr><td>Cost of sales</td><td>$</td><td>742.0</td><td>$</td><td>745.6</td><td>$</td><td>2,180.4</td><td>$</td><td>2,172.9</td></tr>
<tr><td>Gross profit</td><td>$</td><td>462.6</td><td>$</td><td>417.6</td><td>$</td><td>1,275.2</td><td>$</td><td>1,199.8</td></tr>
<tr><td>Selling, general and administrative expenses</td><td>$</td><td>355.1</td><td>$</td><td>342.8</td><td>$</td><td>1,040.6</td><td>$</td><td>1,010.0</td></tr>
<tr><td>Impairment of stores</td><td>$</td><td>6.4</td><td></td><td>—</td><td>$</td><td>6.4</td><td></td><td>—</td></tr>
<tr><td>Operating income</td><td>$</td><td>101.1</td><td>$</td><td>74.8</td><td>$</td><td>228.2</td><td>$</td><td>189.8</td></tr>
<tr><td>Interest expense, net</td><td></td><td>(8.2)</td><td></td><td>(9.0)</td><td></td><td>(25.1)</td><td></td><td>(27.3)</td></tr>
<tr><td>Income before income taxes</td><td>$</td><td>92.9</td><td>$</td><td>65.8</td><td>$</td><td>203.1</td><td>$</td><td>162.5</td></tr></table>
<div>Note 2. Net Sales by Goods and by Region</div>
<div>(Unaudited, in millions)</div>
<table>${HEADS}
${sales('lamps', 'Lamps', '421.6', '389.3', '1,198.3', '1,120.4')}
${sales('kitchen', 'Kitchen', '398.2', '402.5', '1,140.9', '1,158.6')}
${sales('garden', 'Garden', '384.8', '371.4', '1,116.4', '1,093.7')}
${sales('north', 'Northeast', '468.1', '451.0', '1,339.2', '1,306.9')}
${sales('south', 'South', '402.9', '380.4', '1,158.4', '1,103.5')}
${sales('west', 'West', '333.6', '331.8', '958.0', '962.3')}</table>
<div>Note 7. Import Duties</div>
<p>During the quarter the Company filed claims for a tariff refund with U.S. Customs and Border Protection for duties that it had paid since April 2025.</p>
<p>In the thirty-nine weeks ended October 31, 2026, the Company recognized a benefit of $52.8 million from the tariff refund, of which $47.1 million reduced cost of goods sold for merchandise that had been sold before the end of the period, $3.9 million reduced the carrying amount of inventories, and the remaining $1.8 million was interest that is shown in other income, net, in the condensed consolidated statements of operations.</p>
<p>The Company received $11.6 million of the tariff refund in cash before the end of the quarter.</p>
<p>Refunds of tariffs on goods that are still in transit, which the Company estimates at $2.4 million, will be recognized when the goods are sold.</p>
<div>Note 8. Impairment and Closed Stores</div>
<p>In the third quarter of fiscal 2026 the Company recorded an impairment of $6.4 million on four stores that it plans to close.</p>
<div>Note 9. Credit Agreement and Shares</div>
<p>The Company was in compliance with all covenants of its credit agreement as of October 31, 2026.</p>
<p>The Company repurchased 0.2 million shares of its common stock for $5.9 million in the third quarter of fiscal 2026.</p>
<div>Note 10. Legal Matters</div>
<p>In September 2026 a former supplier filed a lawsuit against the Company over goods that the Company had returned.</p>
<div>Item 2. Management’s Discussion and Analysis of Financial Condition and Results of Operations</div>
<div>Gross Profit</div>
<p>Gross margin rose to 38.4% in the third quarter of fiscal 2026 from 35.9% a year earlier. The tariff refund added about 210 basis points to gross margin. We do not expect a tariff refund of this size in later quarters.</p>
<div>Item 1A. Risk Factors</div>
<p>We may not receive the full tariff refund that we have claimed, and rules on import duties may change again. A delay of the tariff refund would leave us with less cash than we plan for.</p>
</body></html>`;
/** The made-up report of the quarter before, to compare with. */
export const BEFORE = `<html><body>
<div>UNITED STATES SECURITIES AND EXCHANGE COMMISSION</div><div>FORM 10-Q</div>
<div>For the quarterly period ended July 31, 2026</div>
<div>Paper Lantern Stores, Inc. (made-up)</div><div>(Exact name of registrant as specified in its charter)</div>
<div>Item 1. Financial Statements</div>
<div>Condensed Consolidated Balance Sheets</div>
<div>(Unaudited, in millions)</div>
<table><tr><td></td><td></td><td>July 31, 2026</td><td></td><td>January 31, 2026</td></tr>
<tr><td>Cash and cash equivalents</td><td>$</td><td>176.4</td><td>$</td><td>188.1</td></tr>
<tr><td>Tariff refund receivable</td><td></td><td>—</td><td></td><td>—</td></tr>
<tr><td>Merchandise inventories</td><td>$</td><td>801.7</td><td>$</td><td>790.3</td></tr>
<tr><td>Long-term debt</td><td>$</td><td>645.0</td><td>$</td><td>655.0</td></tr></table>
<div>Condensed Consolidated Statements of Operations</div>
<div>(Unaudited, in millions)</div>
<table><tr><td></td><td colspan="4">Thirteen Weeks Ended</td><td colspan="4">Twenty-Six Weeks Ended</td></tr>
<tr><td></td><td></td><td>July 31, 2026</td><td></td><td>August 1, 2025</td><td></td><td>July 31, 2026</td><td></td><td>August 1, 2025</td></tr>
<tr><td>Net sales</td><td>$</td><td>1,152.3</td><td>$</td><td>1,128.0</td><td>$</td><td>2,251.0</td><td>$</td><td>2,209.5</td></tr>
<tr><td>Cost of sales</td><td>$</td><td>735.2</td><td>$</td><td>728.7</td><td>$</td><td>1,438.4</td><td>$</td><td>1,427.3</td></tr>
<tr><td>Gross profit</td><td>$</td><td>417.1</td><td>$</td><td>399.3</td><td>$</td><td>812.6</td><td>$</td><td>782.2</td></tr>
<tr><td>Selling, general and administrative expenses</td><td>$</td><td>346.0</td><td>$</td><td>336.2</td><td>$</td><td>685.5</td><td>$</td><td>667.2</td></tr>
<tr><td>Impairment of stores</td><td></td><td>—</td><td></td><td>—</td><td></td><td>—</td><td></td><td>—</td></tr>
<tr><td>Operating income</td><td>$</td><td>71.1</td><td>$</td><td>63.1</td><td>$</td><td>127.1</td><td>$</td><td>115.0</td></tr>
<tr><td>Interest expense, net</td><td></td><td>(8.4)</td><td></td><td>(9.1)</td><td></td><td>(16.9)</td><td></td><td>(18.3)</td></tr>
<tr><td>Income before income taxes</td><td>$</td><td>62.7</td><td>$</td><td>54.0</td><td>$</td><td>110.2</td><td>$</td><td>96.7</td></tr></table>
<div>Note 7. Import Duties</div>
<p>During the quarter the Company began to prepare claims for a tariff refund with U.S. Customs and Border Protection for duties that it had paid since April 2025.</p>
<p>The Company has not recognized any benefit from a tariff refund, because it cannot yet estimate the amount or the time of a payment.</p>
<div>Note 9. Credit Agreement and Shares</div>
<p>The Company was in compliance with all covenants of its credit agreement as of July 31, 2026.</p>
<p>The Company repurchased 0.4 million shares of its common stock for $12.3 million in the second quarter of fiscal 2026.</p>
<div>Note 10. Legal Matters</div>
<p>The Company is not a party to any material legal proceedings.</p>
<div>Item 2. Management’s Discussion and Analysis of Financial Condition and Results of Operations</div>
<div>Gross Profit</div>
<p>Gross margin rose to 36.2% in the second quarter of fiscal 2026 from 35.4% a year earlier. We do not expect a tariff refund in this fiscal year.</p>
<div>Item 1A. Risk Factors</div>
<p>We may not receive a tariff refund at all, and rules on import duties may change again. A delay of the tariff refund would leave us with less cash than we plan for.</p>
</body></html>`;
