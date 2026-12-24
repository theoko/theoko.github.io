// The questions that tSearch answers from the data of this site, and what it finds. All companies, events and numbers here are made up.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { daysIn, placeIn, siteAsk } from '../tsearch/site.js';
import { firmOf } from '../stock-trends/names.js';
import { CALLED, eventsFor, foodFor, ownersFor, ratesFor, versionFor } from '../tsearch/site-answers.js';
import { CITIES } from '../greek-events/cities.js'; import { SLUGS } from '../dev-env-ai/doctor.js';

const kind = q => { const a = siteAsk(q); return a && [a.kind, a.city || a.name || a.tool || a.what || a.term].filter(x => x !== undefined && x !== '').join(' '); };

test('questions about Greek events and places to eat', () => {
  for (const [q, want] of [['greek events new york this weekend', 'events new-york'], ['Greek festival Astoria', 'events new-york'], ['what greek events are on in chicago today?', 'events chicago'], ['ελληνικές εκδηλώσεις Νέα Υόρκη', 'events new-york'], ['εκδηλώσεις στην Αστόρια το Σαββατοκύριακο', 'events new-york'], ['greek orthodox liturgy boston tomorrow', 'events boston'], ['glendi in sydney', 'events sydney'], ['greek festival', 'events'], ['best greek restaurant in astoria', 'food new-york'], ['souvlaki in tarpon springs', 'food tampa-tarpon-springs'], ['greek bakery toronto', 'food toronto'], ['greek restaurants near me', 'food'], ['καλύτερο ελληνικό εστιατόριο στη Μελβούρνη', 'food melbourne']]) assert.equal(kind(q), want, q);
  assert.equal(siteAsk('greek bakery toronto').wants, 'cafe'); assert.equal(siteAsk('greek church services boston').wants, 'service'); assert.equal(siteAsk('greek concerts boston').only, 'music'); assert.equal(siteAsk('best greek restaurant in astoria').near.name, 'Astoria');
});
test('questions about companies, yields, versions and installing', () => {
  for (const [q, want] of [['nvidia insider selling', 'insiders nvidia'], ['are insiders buying palantir', 'insiders palantir'], ['who owns gamestop', 'owners gamestop'], ['largest shareholders of tesla', 'owners tesla'], ['apple shareholders', 'owners apple'], ['which funds own nvidia', 'owners nvidia'], ['treasury yields today', 'rates -1'], ['10 year treasury yield', 'rates 9'], ['is the yield curve inverted', 'rates -1'], ['python latest version', 'version python'], ['latest version of node', 'version node'], ['is python 3.9 still supported', 'version python'], ['node 18 end of life', 'version node'], ['when does php 8.2 reach end of life', 'version php'], ['τελευταία έκδοση της python', 'version python'], ['latest go version', 'version go'], ['how to install docker', 'install docker'], ['πώς εγκαθιστώ την python', 'install την python'], ['download docker for windows', 'install docker for windows']]) assert.equal(kind(q), want, q);
  assert.equal(siteAsk('node 18 end of life').version, '18'); assert.equal(siteAsk('is python 3.9 still supported').version, '3.9');
});
test('searches that want a page stay as they are', () => {
  for (const q of ['greek mythology', 'greek god of war', 'what is a greek restaurant', 'how is souvlaki made', 'history of new york', 'python', 'java island', 'what is docker', 'what is a treasury bond', 'what is insider trading', 'insider trading', 'greek language in london', 'go', 'how to get rich', 'new york', 'bun recipe', 'who has the most grammys', 'mortgage rate today', 'current president of france', 'current composer', 'latest news', 'support group boston', '10 year old boy', 'ruby gemstone', 'music festival london', 'elixir of life', 'coffee history', 'greek salad recipe', 'high yield savings rates', 'crop yield today', '10 year greek bond yield']) assert.equal(siteAsk(q), null, q);
});
test('a place is a city or a part of one', () => {
  assert.equal(placeIn(' greektown '), null); assert.equal(placeIn(' greektown detroit ').near.name, 'Greektown, Detroit'); assert.equal(placeIn(' danforth ').city, 'toronto'); assert.equal(placeIn(' nea philadelphia '.replace('nea philadelphia', 'νεα φιλαδελφεια')), null);
  const ids = new Set(CITIES.map(c => c.id)); for (const s of ['new york', 'boston', 'worcester', 'chicago', 'philly', 'baltimore', 'tampa', 'atlanta', 'detroit', 'houston', 'los angeles', 'bay area', 'toronto', 'montreal', 'london', 'melbourne', 'sydney', 'cleveland', 'pittsburgh', 'new haven', 'charlotte', 'fort lauderdale', 'st. louis', 'dallas', 'denver', 'salt lake city', 'phoenix', 'san diego', 'seattle']) { const p = placeIn(` ${s} `); assert.ok(ids.delete(p.city), s); } assert.equal(ids.size, 0);
});
test('the days of a question', () => {
  const on = (s, today) => { const d = daysIn(` ${s} `, today); return `${d.from} ${d.to}`; }; // 2026-12-24 is a Thursday
  assert.equal(on('today', '2026-12-24'), '2026-12-24 2026-12-25'); assert.equal(on('tomorrow', '2026-12-31'), '2027-01-01 2027-01-02'); assert.equal(on('this weekend', '2026-12-24'), '2026-12-26 2026-12-28'); assert.equal(on('this weekend', '2026-12-27'), '2026-12-27 2026-12-28');
  assert.equal(on('next weekend', '2026-12-24'), '2027-01-02 2027-01-04'); assert.equal(on('next week', '2026-12-24'), '2026-12-28 2027-01-04'); assert.equal(on('this week', '2026-12-27'), '2026-12-27 2026-12-28'); assert.equal(on('this month', '2026-12-24'), '2026-12-24 2027-01-01'); assert.equal(on('next month', '2026-12-24'), '2027-01-01 2027-02-01');
  assert.equal(on('in march', '2026-12-24'), '2027-03-01 2027-04-01'); assert.equal(on('december', '2026-12-24'), '2026-12-24 2027-01-01'); assert.equal(on('', '2026-12-24'), '2026-12-24 2027-01-07'); assert.equal(on('σαββατοκυριακο', '2026-12-24'), '2026-12-26 2026-12-28');
});

const at = Date.parse('2026-12-24T17:00Z'), event = (title, start, kind = 'event', more = {}) => ({ title, start, kind, source: 'Saint Made-Up', place: '', url: 'https://example.org/', allDay: start.length < 11, ...more });
const calendar = { tz: 'America/New_York', updated: '2026-12-24T03:00Z', sources: [{ name: 'Saint Made-Up', events: 4 }, { name: 'Empty', events: 0 }], events: [event('Bake Sale', '2026-12-26T10:00'), event('Divine Liturgy', '2026-12-27T09:30', 'service'), event('Greek School', '2026-12-28T17:00', 'regular'), event('Greek Festival', '2027-05-14', 'event', { end: '2027-05-17' }), event('A Saint', '2026-12-26', 'day')] };
test('events of the asked days, and the next ones when there are none', () => {
  const now = q => eventsFor(siteAsk(q), calendar, at); let e = now('greek events new york this weekend'); assert.deepEqual(e.rows.map(x => [x.day, x.time, x.title]), [['2026-12-26', '10:00', 'Bake Sale']]); assert.equal(e.services, 1); assert.equal(e.last, '2026-12-27'); assert.equal(e.sources, 1); assert.deepEqual(e.later, []);
  e = now('greek events new york today'); assert.deepEqual(e.rows, []); assert.deepEqual(e.later.map(x => x.title), ['Bake Sale', 'Greek Festival']); e = now('greek festival new york'); assert.deepEqual(e.rows.map(x => x.day), ['2027-05-14']); assert.deepEqual(now('greek liturgy new york').rows.map(x => x.title), ['Divine Liturgy']); assert.equal(now('greek festival new york in june').rows.length, 0);
  // 17:00Z is noon in New York.
  const today = { ...calendar, events: [event('Over', '2026-12-24T09:30'), event('Just begun', '2026-12-24T11:00'), event('Long', '2026-12-24T08:00', 'event', { end: '2026-12-24T13:00' }), event('Ended', '2026-12-24T11:00', 'event', { end: '2026-12-24T11:45' }), event('Tonight', '2026-12-24T19:00'), event('All day', '2026-12-24')] }; assert.deepEqual(eventsFor(siteAsk('greek events new york today'), today, at).rows.map(x => x.title), ['All day', 'Long', 'Just begun', 'Tonight']);
});
test('places to eat start from the part of the city that was named', () => {
  const j = { updated: '2026-12-22T08:00Z', spots: [{ id: 'N1', name: 'Far', kind: 'eat', lat: 40.7, lon: -74 }, { id: 'N2', name: 'Near', kind: 'eat', lat: 40.7645, lon: -73.9236, hours: 'Mo-Su 10:00-22:00' }, { id: 'N3', name: 'Sweet', kind: 'cafe', lat: 40.76, lon: -73.92 }] };
  const f = foodFor(siteAsk('greek restaurant astoria'), j, at); assert.deepEqual(f.rows.map(x => x.name), ['Near', 'Far']); assert.ok(f.rows[0].far < 50); assert.ok(f.miles); assert.equal(foodFor(siteAsk('greek restaurant new york'), j, at).rows[0].name, 'Far'); assert.deepEqual(foodFor(siteAsk('greek bakery new york'), j, at).rows.map(x => x.name), ['Sweet']);
});
test('a company is found by its whole name, by its ticker in capitals and never by a part of another name', () => {
  const all = [['MUPX', 1, 'Made Up Holdings plc'], ['MUP', 1, 'Made Up Holdings plc'], ['FAKE', 2, 'FAKE CORP'], ['MOON', 3, 'Moon Energy Ltd'], ['THX', 4, 'The Sample Company']];
  assert.equal(firmOf(all, 'made up')[0], 'MUP'); assert.equal(firmOf(all, 'fake')[0], 'FAKE'); assert.equal(firmOf(all, 'moon'), null); assert.equal(firmOf(all, 'sample')[0], 'THX'); assert.equal(firmOf(all, 'made'), null); assert.equal(firmOf(all, ''), null);
  assert.equal(firmOf(all, 'thx', 'who owns thx'), null); assert.equal(firmOf(all, 'thx', 'who owns THX')[0], 'THX'); assert.equal(firmOf(all, 'thx', 'who owns thx', () => true)[0], 'THX');
});
test('owners: the latest report of each large holder, and what managers held at the end of a quarter', () => {
  const holders = [{ cik: 2, holder: 'Old View', pct: 6, form: '13G', f: '2026-12-01', u: 'a' }, { cik: 2, holder: 'Old View', pct: 9, form: '13G/A', f: '2026-12-10', u: 'b' }, { cik: 2, holder: 'Big One', pct: 20, form: '13D', f: '2026-12-02', u: 'c' }, { cik: 3, holder: 'Other', pct: 50, form: '13D', f: '2026-12-02', u: 'd' }];
  const funds = { quarters: ['2026-06-30', '2026-09-30'], managers: 100, shares: [['FAKE', 'FAKE CORP', 0, [40, 38, 5, 3, 2, 1], [], 1, 0]], known: [['Known One', '', '', 1000, 900, 5, 0, 0, [['FAKE', 0.1, 0]], []], ['Known Two', '', '', 9000, 900, 5, 0, 0, [['FAKE', 0.05, 'new']], []], ['Not It', '', '', 1, 1, 1, 0, 0, [['MUP', 0.5, 0]], []]] };
  const o = ownersFor(['FAKE', 2, 'FAKE CORP'], holders, funds); assert.deepEqual(o.big.map(x => [x.holder, x.pct]), [['Big One', 20], ['Old View', 9]]); assert.deepEqual(o.known.map(x => x.name), ['Known Two', 'Known One']); assert.equal(o.now.own, 40); assert.equal(o.now.closed, 3); assert.equal(o.quarter, '2026-09-30');
  assert.equal(ownersFor(['NONE', 9, 'None'], holders, null).now, null);
});
test('yields of one length or of five, and the gap', () => {
  const now = [1, 1, 2, 2, 2, 3, 3, 3, 3, 1.5, 4, 5], j = { now: ['2026-12-23', now], ago: ['2025-12-23', now.map(x => x + 1)] }; let r = ratesFor(siteAsk('10 year treasury yield'), j); assert.deepEqual(r.one, { term: '10-year', now: 1.5, ago: 2.5 }); assert.equal(r.gap, -0.5); r = ratesFor(siteAsk('treasury yields today'), j); assert.equal(r.one, null); assert.deepEqual(r.rows.map(x => x.term), ['3-month', '2-year', '5-year', '10-year', '30-year']);
});
test('the newest version, the lines with fixes and the line that was asked for', () => {
  const j = { updated: '2026-12-23T00:00Z', tools: { python: [['9.2', '2030-01-01', '9.2.1'], ['9.1', '2028-01-01', '9.1.7'], ['9.0', '2025-01-01', '9.0.30']], go: [['8.1', null, '8.1.2'], ['8.0', true, '8.0.9']] } }; let v = versionFor(siteAsk('latest python version'), j, '2026-12-24'); assert.equal(v.latest, '9.2.1'); assert.deepEqual(v.live.map(x => x.line), ['9.2', '9.1']); assert.equal(v.asked, null);
  v = versionFor(siteAsk('is python 9.0 supported'), j, '2026-12-24'); assert.ok(v.asked.over); assert.equal(v.asked.ends, '2025-01-01'); assert.ok(versionFor(siteAsk('is python 4 supported'), j, '2026-12-24').asked.unknown); assert.deepEqual(versionFor(siteAsk('latest go version'), j, '2026-12-24').live.map(x => x.line), ['8.1']); assert.equal(versionFor({ tool: 'php' }, j, '2026-12-24'), null); assert.deepEqual(Object.keys(CALLED).sort(), Object.keys(SLUGS).sort());
});
