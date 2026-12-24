// The price files that 0DTE opens. All prices are made up; the ways of writing them are those of the programs named here.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import * as E from '../0dte/engine.js'; import { plainGex, readBars, textOf } from '../0dte/files.js'; import { simulate } from '../0dte/data.js';
const clock = (ms, zone, plus = 0) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ms).map(x => [x.type, x.value])); return new Date(Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) + plus * 6e4).toISOString().slice(0, 16).replace('T', ' '); };
const slim = l => l.map(b => [b.ms, b.date, b.min, b.o, b.h, b.l, b.c].join(' '));

test('the same two bars out of the files of twenty programs', () => {
  const A = Date.parse('2026-12-22T14:30:00Z'), B = A + 3e5, s = A / 1000, FILES = {
    'pandas and yfinance': 'Datetime,Open,High,Low,Close,Volume\n2026-12-22 09:30:00-05:00,6000,6010,5995,6005,1\n2026-12-22 09:35:00-05:00,6005,6012,6001,6010,1',
    'yfinance with three lines of names': 'Price,Close,High,Low,Open,Volume\nTicker,SPY,SPY,SPY,SPY,SPY\nDatetime,,,,,\n2026-12-22 14:30:00+00:00,6005,6010,5995,6000,1\n2026-12-22 14:35:00+00:00,6010,6012,6001,6005,1',
    'a frame without a name for its index': ',open,high,low,close\n2026-12-22 09:30:00,6000,6010,5995,6005\n2026-12-22 09:35:00,6005,6012,6001,6010',
    'seconds since 1970': `time,open,high,low,close,Volume\n${s},6000,6010,5995,6005,1\n${s + 300},6005,6012,6001,6010,1`,
    'milliseconds since 1970': `t,o,h,l,c,v\n${A},6000,6010,5995,6005,1\n${B},6005,6012,6001,6010,1`,
    'no names, microseconds': `${A}000,6000,6010,5995,6005,1,${A + 299999}999\n${B}000,6005,6012,6001,6010,1,${B + 299999}999`,
    'an open and a close time': `Open time,Open,High,Low,Close,Volume,Close time\n${A},6000,6010,5995,6005,1,${A + 299999}\n${B},6005,6012,6001,6010,1,${B + 299999}`,
    'Interactive Brokers': 'Date,Open,High,Low,Close,Volume\n20261222 09:30:00,6000,6010,5995,6005,1\n20261222 09:35:00,6005,6012,6001,6010,1',
    'Interactive Brokers with a zone': 'date,open,high,low,close\n20261222 08:30:00 US/Central,6000,6010,5995,6005\n20261222 08:35:00 US/Central,6005,6012,6001,6010',
    'NinjaTrader': '20261222 093000;6000;6010;5995;6005;1\n20261222 093500;6005;6012;6001;6010;1',
    'TradeStation, whose times are the end of a bar': '"Date","Time","Open","High","Low","Close","Up","Down"\n12/22/2026,09:35,6000,6010,5995,6005,1,1\n12/22/2026,09:40,6005,6012,6001,6010,1,1',
    'MetaTrader': '<DATE>\t<TIME>\t<OPEN>\t<HIGH>\t<LOW>\t<CLOSE>\t<TICKVOL>\n2026.12.22\t09:30:00\t6000\t6010\t5995\t6005\t1\n2026.12.22\t09:35:00\t6005\t6012\t6001\t6010\t1',
    'newest first': 'timestamp,open,high,low,close,volume\n2026-12-22 09:35:00,6005,6012,6001,6010,1\n2026-12-22 09:30:00,6000,6010,5995,6005,1',
    'last in place of close': 'Time,Open,High,Low,Last,Change,%Chg\n"12/22/2026 09:30",6000,6010,5995,6005,1,1%\n"12/22/2026 09:35",6005,6012,6001,6010,1,1%\n"Downloaded on 12/23/2026"',
    'half days of twelve hours': 'Date,Time,Open,High,Low,Close\n12/22/26,9:30 AM,6000,6010,5995,6005\n12/22/26,9:35 AM,6005,6012,6001,6010',
    'names of months': 'Date,Open,High,Low,Close\n"Dec 22, 2026 9:30 AM",6000,6010,5995,6005\n22-Dec-2026 09:35,6005,6012,6001,6010',
    'Greenwich in the name of the column': 'Gmt time,Open,High,Low,Close,Volume\n22.12.2026 14:30:00.000,6000,6010,5995,6005,1\n22.12.2026 14:35:00.000,6005,6012,6001,6010,1',
    'a Greek spreadsheet': 'Ημερομηνία;Ώρα;Άνοιγμα;Υψηλό;Χαμηλό;Κλείσιμο\n22/12/2026;09:30;6000,0;6.010,00;5995;6005,00\n22/12/2026;09:35;6005,0;6.012,00;6001;6010,00',
    'commas between thousands': 'Date,Open,High,Low,Close\n2026-12-22 09:30,"6,000.00","6,010.00","5,995.00","6,005.00"\n2026-12-22 09:35,"$6,005.00","$6,012.00","$6,001.00","$6,010.00"',
    'the symbol in every name and a title above': 'Prices of a made-up index\n\nTime,SPX Open,SPX High,SPX Low,SPX Close,SPX Open Interest\n2026-12-22 09:30,6000,6010,5995,6005,7\n2026-12-22 09:35,6005,6012,6001,6010,7',
  };
  assert.equal(Object.keys(FILES).length, 20); const want = slim([E.makeBar(A, 6000, 6010, 5995, 6005), E.makeBar(B, 6005, 6012, 6001, 6010)]);
  for (const [name, text] of Object.entries(FILES)) { const got = readBars(text); assert.deepEqual(slim(got.bars), want, name); assert.equal(got.bad, name.startsWith('last') ? 1 : 0, name); assert.deepEqual(slim(readBars('\uFEFF' + text.replace(/\n/g, '\r\n') + '\r\n').bars), want, name + ', from Windows'); }
});
test('the hours of the days show the zone, and whether a time is the start or the end of its bar', () => {
  const bars = simulate({ sessions: 70, seed: 5, end: Date.UTC(2026, 11, 1) }), want = slim(bars);
  for (const [zone, plus, name] of [['America/New_York', 0, ''], ['UTC', 0, 'UTC'], ['America/Chicago', 0, 'Chicago time'], ['America/New_York', 420, 'New York time plus seven hours'], ['Europe/London', 0, 'London time'], ['Europe/Berlin', 0, 'Central European time'], ['Europe/Athens', 0, 'Greek time'], ['America/Los_Angeles', 0, 'Los Angeles time']]) for (const end of [0, 5]) {
    const got = readBars('Date,Open,High,Low,Close\n' + bars.map(b => [clock(b.ms + end * 6e4, zone, plus), b.o, b.h, b.l, b.c].join(',')).join('\n')), says = got.notes.join(', '); assert.deepEqual(slim(got.bars), want, `${zone} ${plus} ${end}`); assert.equal(says.includes('times read as'), !!name, says); if (name) assert.ok(says.includes(`times read as ${name},`), says); assert.equal(got.end, end > 0); assert.equal(says.includes('the end of its bar'), end > 0);
  }
  const tokyo = 'Date,Open,High,Low,Close\n' + bars.map(b => [clock(b.ms, 'Asia/Tokyo'), b.o, b.h, b.l, b.c].join(',')).join('\n'); assert.throws(() => readBars(tokyo), /Pick the time zone/); assert.deepEqual(slim(readBars(tokyo, { zone: 'Asia/Tokyo' }).bars), want);
  const exact = readBars('Date,Open,High,Low,Close\n' + bars.map(b => [new Date(b.ms + 3e5).toISOString(), b.o, b.h, b.l, b.c].join(',')).join('\n')); assert.deepEqual(slim(exact.bars), want); assert.equal(exact.end, true);
});
test('futures trade around the clock but for one hour, and that hour shows the zone too', () => {
  const all = []; let p = 6000; for (const d of ['2026-06-15', '2026-06-16', '2026-12-15', '2026-12-16']) for (let m = 0; m < 1440; m += 5) if (m < 1020 || m >= 1080) all.push({ ms: Date.parse(d + 'T00:00Z') + (m + (d < '2026-11' ? 240 : 300)) * 6e4, o: p, h: p + 2, l: p - 2, c: (p += m % 3 - 1) });
  const want = slim(all.map(b => E.makeBar(b.ms, b.o, b.h, b.l, b.c)).filter(b => b.min >= 570 && b.min < 960)); assert.equal(want.length, 4 * 78);
  for (const [zone, plus] of [['America/New_York', 0], ['America/Chicago', 0], ['UTC', 0], ['America/New_York', 420]]) for (const end of [0, 5]) { const got = readBars('time;open;high;low;close\n' + all.map(b => [clock(b.ms + end * 6e4, zone, plus), b.o, b.h, b.l, b.c].join(';')).join('\n')); assert.deepEqual(slim(got.bars), want, `${zone} ${plus} ${end}`); assert.match(got.notes.join(', '), /792 bars outside 9:30 to 16:00 left out/); }
});
test('3/4 is a day in March or in April, and the file decides', () => {
  const file = days => 'Date,Open,High,Low,Close\n' + days.flatMap(d => ['09:30', '09:35'].map(t => `${d} ${t},10,11,9,10`)).join('\n'), dates = days => [...new Set(readBars(file(days)).bars.map(b => b.date))];
  assert.deepEqual(dates(['3/4/2026', '3/13/2026']), ['2026-03-04', '2026-03-13']); assert.deepEqual(dates(['3/4/2026', '13/4/2026']), ['2026-04-03', '2026-04-13']); assert.deepEqual(dates(['04.03.2026', '05.03.2026']), ['2026-03-04', '2026-03-05']);
  assert.deepEqual(dates(['3/4/2026', '3/5/2026', '3/6/2026']), ['2026-03-04', '2026-03-05', '2026-03-06']); assert.deepEqual(dates(['4/3/2026', '5/3/2026', '6/3/2026']), ['2026-03-04', '2026-03-05', '2026-03-06'], 'May 3 is a Sunday'); assert.throws(() => readBars(file(['2026-02-30'])), /No row/);
});
test('a file that cannot be tested says why', () => {
  for (const [text, why] of [['', /empty/], ['name,age\nx,3', /needs columns .* “name age”/], ['Date,Open,High,Low,Close\n2026-12-21,1,2,1,2\n2026-12-22,1,2,1,2', /one row for each day/], ['time,open,high,low,close\n1782086400,1,2,1,2\n1782172800,1,2,1,2', /every day/], ['time,open,high,low,close\n2026-12-22 08:00,1,2,1,2\n2026-12-22 12:00,1,2,1,2', /every 4 hours/], ['open,high,low,close\n1,2,1,2', /no column with the time/], ['time,open,high,low,close\n2026-12-22 03:00,1,2,1,2\n2026-12-22 03:05,1,2,1,2', /Pick the time zone/], ['time,open,high,low,close\nsoon,1,2,1,2', /No row had/]]) assert.throws(() => readBars(text), why, text.slice(0, 40));
  const got = readBars('time,open,high,low,close\n2026-12-22 09:30,1,2,1,2\n2026-12-22 09:35,1,1,2,2\n2026-12-22 09:40,,,,\n2026-12-22 09:45,0,2,1,2\n2026-12-22 09:45,1,2,1,2'); assert.equal(got.bars.length, 2); assert.equal(got.bad, 3); assert.match(got.notes.at(-1), /3 unreadable rows skipped/);
});
test('letters of Windows programs', async () => {
  const file = (...bytes) => ({ arrayBuffer: async () => new Uint8Array(bytes).buffer }), wide = [0xff, 0xfe, ...[...'Ώρα;1'].flatMap(c => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8])];
  assert.equal(await textOf(file(...wide)), 'Ώρα;1'); assert.equal(await textOf(file(0xd9, 0xf1, 0xe1)), 'Ωρα'); assert.equal(await textOf(file(...new TextEncoder().encode('Ώρα'))), 'Ώρα');
});
test('a gamma file in other ways of writing', () => {
  const load = text => { const g = new E.Gex(); g.load(plainGex(text)); return g.dates.map(d => [d, g.rows.get(d).net, g.rows.get(d).cw, g.rows.get(d).pw]); }, want = [['2026-12-21', 2.5e9, 6900, 6700], ['2026-12-22', -3.5e8, 6950, 6750]];
  for (const text of ['date,net_gex,call_wall,put_wall\n2026-12-21,2500000000,6900,6700\n2026-12-22,-350000000,6950,6750', 'Date,Net GEX ($M),Call Wall,Put Wall\n12/21/2026,"2,500","6,900","6,700"\n12/22/2026,-350,"6,950","6,750"', 'date;net gex ($bn);call wall strike;put wall strike\n21.12.2026;2,5;6900;6700\n22.12.2026;-0,35;6950;6750', 'Date\tTotal Net GEX\tCall Wall\tPut Wall\n20261221\t2.5B\t6900\t6700\n20261222\t-350M\t6950\t6750']) assert.deepEqual(load(text), want, text.slice(0, 40));
  assert.throws(() => new E.Gex().load(plainGex('a,b\n1,2')), /needs at least the columns date and net_gex/);
});
