// Money of one year in the money of another: reading the search and the sum. The prices of each year are made up here.
import test from 'node:test'; import assert from 'node:assert/strict';
import { DRACHMA, answerBuying, askPrices, buying, placeName } from '../tsearch/buying.js'; import { instant } from '../tsearch/instant.js';

const day = '2026-12-24', short = q => { const v = buying(q); return v && `${v.rise ? 'rise' : `${v.v} ${v.coin}`} ${v.from}>${v.to} ${v.code}`; };
/** Prices that double every ten years, with 2010 as 100, the newest year first. */
const rows = (from = 1960, to = 2025) => Array.from({ length: to - from + 1 }, (_, i) => ({ code: 'US', year: to - i, v: 100 * 2 ** ((to - i - 2010) / 10) }));
test('a sum of money and the year it belongs to', () => {
  for (const [q, want] of [['100 dollars in 1980 worth today', '100 USD 1980>0 US'], ['what is $100 from 1980 worth today?', '100 USD 1980>0 US'], ['$100 1980 to 2020', '100 USD 1980>2020 US'], ['$1,000 in 2000 vs today', '1000 USD 2000>0 US'], ['$2.5 million in 1990 worth today', '2500000 USD 1990>0 US'], ['value of 50 pounds in 1970 today', '50 GBP 1970>0 GB'], ['value of a dollar in 1970', '1 USD 1970>0 US'], ['how much is 50 cents from 1960 worth today', '0.5 USD 1960>0 US'], ['salary of $5,000 in 1970 today', '5000 USD 1970>0 US'], ['100 euros in 2005 worth today in Germany', '100 EUR 2005>0 DE'], ['100 ευρώ το 2002 σε σημερινά χρήματα', '100 EUR 2002>0 GR'], ['πόσο αξίζουν 100 ευρώ του 2002 σήμερα', '100 EUR 2002>0 GR'], ['1000 δραχμές το 1980 σε ευρώ', '1000 GRD 1980>0 GR'], ['1.000.000 δραχμές το 1990 σε σημερινά χρήματα', '1000000 GRD 1990>0 GR'], ['500 drachmas in 1985 in euros', '500 GRD 1985>0 GR'], ['πόσο θα άξιζαν σήμερα 100 δολάρια του 1980', '100 USD 1980>0 US']]) assert.equal(short(q), want, q);
});
test('prices alone', () => {
  for (const [q, want] of [['inflation from 2010 to 2020', 'rise 2010>2020 US'], ['inflation since 2010', 'rise 2010>0 US'], ['uk inflation since 2008', 'rise 2008>0 GB'], ['inflation in 2022', 'rise 2021>2022 US'], ['how much have prices risen since 2000', 'rise 2000>0 US'], ['πληθωρισμός από το 2010 ως το 2020', 'rise 2010>2020 GR'], ['πόσο ανέβηκαν οι τιμές στη Γερμανία από το 2010', 'rise 2010>0 DE'], ['ακρίβεια από το 2020', 'rise 2020>0 GR']]) assert.equal(short(q), want, q);
  assert.equal(buying('inflation since 2010').guess, true); assert.equal(buying('uk inflation since 2008').guess, undefined); assert.equal(instant('inflation in greece 2022', day).kind, 'nation', 'one year of a named country has its own card'); assert.equal(instant('inflation in 2022', day).kind, 'buying');
});
test('what is something else', () => {
  for (const q of ['$100 in 1980', '100 dollars in euros', '1000 dollars today', '100 euros in 2005 worth today', '5 euros 2004', '20 dollars 1995 silver', '100 days in 2020', 'inflation', 'inflation december 2026', 'world inflation since 2010', '1000 δραχμές σε ευρώ', '2000 euros in dollars today', 'a dollar in 1970', '100 dollars in 1980 pesos today', '']) assert.equal(buying(q), null, q);
});
test('the sum', () => {
  const us = answerBuying(buying('$100 in 1980 worth today'), rows()); assert.equal(us.answer, '$2,262.74'); assert.equal(us.when, 'in 2025'); assert.equal(us.ask, '$100 of 1980 bought as much as'); assert.match(us.lines[0], /^From 1980 to 2025 prices in the United States became 22\.6 times as high, 7\.2% a year on average\.$/); assert.match(us.lines[1], /\$100 of 2025 had the value of \$4\.42 in 1980/);
  const back = answerBuying(buying('$100 2020 to 2010'), rows()); assert.equal(back.answer, '$50'); assert.match(back.lines[0], /From 2010 to 2020 prices in the United States became 2 times as high/);
  const old = answerBuying(buying('1000 δραχμές το 2000 σε ευρώ'), rows(1960, 2020)); assert.equal(old.answer, `${(4000 / DRACHMA).toLocaleString('el-GR', { maximumFractionDigits: 2 })} €`); assert.equal(old.when, 'το 2020'); assert.match(old.lines[1], /340,75 δραχμές ήταν ένα ευρώ/); assert.match(old.lines[1], /2,93 €/);
  assert.match(answerBuying(buying('100 ευρώ το 1990 σε σημερινά χρήματα'), rows()).lines[2], /Χαρτονομίσματα του ευρώ υπάρχουν από το 2002/); assert.equal(answerBuying(buying('100 ευρώ το 2010 σε σημερινά χρήματα'), rows()).lines.length, 2);
});
test('the rise, one year and many', () => {
  const ten = answerBuying(buying('inflation from 2010 to 2020'), rows()); assert.equal(ten.answer, '+100%'); assert.match(ten.lines[1], /What cost 100 in 2010 cost 200 in 2020/); assert.match(ten.lines[2], /another country/);
  const one = answerBuying(buying('inflation in 2022'), rows()); assert.equal(one.answer, '+7.2%'); assert.equal(one.lines[0], 'Prices in the United States were 7.2% higher in 2022 than in 2021.');
  const fell = answerBuying(buying('πληθωρισμός Ελλάδα από το 2013 ως το 2015'), [{ year: 2015, v: 97 }, { year: 2014, v: 99 }, { year: 2013, v: 100 }]); assert.equal(fell.answer, '−3%'); assert.match(fell.lines[0], /οι τιμές έπεσαν 3%/);
});
test('years without prices, and the address that is asked', () => {
  assert.deepEqual(answerBuying(buying('1 million dollars in 1950 today'), rows()).none, [1960, 2025]); assert.deepEqual(answerBuying(buying('inflation 2027'), rows()).none, [1960, 2025]); assert.deepEqual(answerBuying(buying('inflation since 2025'), rows()).none, [1960, 2025]);
  assert.equal(askPrices('GR'), 'https://api.worldbank.org/v2/country/GR/indicator/FP.CPI.TOTL?format=json&per_page=100'); assert.equal(placeName('NL'), 'the Netherlands'); assert.equal(placeName('GR'), 'Greece'); assert.equal(placeName('US', true), 'Ηνωμένες Πολιτείες');
});
