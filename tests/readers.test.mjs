import test from 'node:test'; import assert from 'node:assert/strict';
import { clock, festivalOf, hourFor, microEvents, oneEvent, textEvents, timeEvents, wixEvents } from '../greek-events/readers.js'; import { PUPILS, SITES, siteOf, hostOf, withSites } from '../greek-events/sites.js'; import { CITIES } from '../greek-events/cities.js'; import { checkUrl } from '../argus/guard.js';
const opt = { tz: 'Australia/Sydney', from: '2026-12-22', to: '2027-05-21', source: 'Sample Parish', page: 'https://example.org/events' }, short = l => l.map(e => [e.title, e.start, e.end, e.place, e.url]);

test('Wix: the list in the page, in the time of the city, without cancelled or undated ones', () => {
  const ev = (id, title, startDate, more = {}) => ({ id, title, slug: title.toLowerCase().replace(/ /g, '-'), description: 'Food and music', status: 'SCHEDULED', location: { name: 'Hall', address: '1 Sample St' }, scheduling: { config: { startDate, endDate: '2027-01-30T12:00:00.000Z', scheduleTbd: false } }, ...more });
  const data = { platform: { ooi: { x: { events: { events: [ev('1', 'Greek Dance', '2027-01-30T08:00:00.000Z'), ev('1', 'Greek Dance', '2027-01-30T08:00:00.000Z'), ev('2', 'Old Fair', '2026-01-30T08:00:00.000Z'), ev('3', 'Off', '2027-01-30T08:00:00.000Z', { status: 'CANCELED' }), ev('4', 'Later', '2027-01-30T08:00:00.000Z', { scheduling: { config: { startDate: '2027-01-30T08:00:00.000Z', scheduleTbd: true } } })] } } } } };
  const html = `<a href="https://example.org/event-info/other">x</a><script type="application/json" id="wix-warmup-data">${JSON.stringify(data)}</script>`;
  assert.deepEqual(short(wixEvents(html, opt)), [['Greek Dance', '2027-01-30T19:00', '2027-01-30T23:00', 'Hall, 1 Sample St', 'https://example.org/event-info/greek-dance']]); assert.deepEqual(wixEvents('<script id="wix-warmup-data">{broken</script>', opt), []); assert.deepEqual(wixEvents('', opt), []);
});
test('schema.org written as attributes', () => {
  const html = '<div itemscope itemtype="http://schema.org/Event"><a itemprop="url" href="/events/details/ball-12"><span itemprop="name">New Year Ball</span></a><meta itemprop="startDate" content="2027-01-09T19:30"><meta itemprop="endDate" content="2027-01-10T01:00"></div><div itemtype="https://schema.org/Festival"><h3 itemprop="name"><b>Spring</b> Glendi</h3><meta itemprop="startDate" content="2027-03-20"><meta itemprop="endDate" content="2027-03-21"></div><div itemtype="https://schema.org/Event"><span itemprop="name">Gone</span><meta itemprop="startDate" content="2026-03-20"></div>';
  assert.deepEqual(short(microEvents(html, opt)), [['New Year Ball', '2027-01-09T19:30', '2027-01-10T01:00', '', 'https://example.org/events/details/ball-12'], ['Spring Glendi', '2027-03-20', '2027-03-22', '', 'https://example.org/events']]);
});
test('dates in <time>: one event per heading, times from the text, posts of the past left out', () => {
  const item = (title, d1, d2, times) => `<article class="eventlist-event"><h1 class="eventlist-title"><a href="/events/${title.length}" class="eventlist-title-link">${title}</a></h1><ul><li><time class="event-date" datetime="${d1}">Day</time></li>${times.map(t => `<li><time datetime="${d2}">${t}</time></li>`).join('')}<li class="eventlist-meta-address">Parish Hall <a href="https://maps.example">(map)</a></li></ul></article>`;
  const html = '<script>var t = "<time datetime=\\"2027-02-02\\">x</time>";</script>' + item('Vasilopita Night', '2027-01-16', '2027-01-16', ['7:00 PM', '11:30 PM', '19:00', '23:30']) + item('Youth Camp', '2027-01-20', '2027-01-22', []) + item('Written yesterday', '2026-12-21', '2026-12-21', []) + '<time datetime="2027-02-06T18:00:00+11:00">6 Feb</time><h3>Film evening</h3>';
  assert.deepEqual(short(timeEvents(html, opt)), [['Vasilopita Night', '2027-01-16T19:00', '2027-01-16T23:30', 'Parish Hall', 'https://example.org/events/16'], ['Youth Camp', '2027-01-20', null, 'Parish Hall', 'https://example.org/events/10'], ['Film evening', '2027-02-06T18:00', null, '', 'https://example.org/events']]);
});
test('dates written in the text need a year, a heading and a day that is still ahead', () => {
  const html = '<h2>2027 NYE Party, December 31, 2026</h2><p>Doors at 8 pm</p><h2>Apokries Dinner Dance</h2><p>Saturday, March 6, 2027 at 7:30 PM in the hall. Tickets until March 1, 2027.</p><h2>Lecture</h2><p>14 January at 19:00</p><h2>Upcoming Events</h2><p>5 May 2027</p><h2>Report</h2><p>It took place on 3 June 2025.</p><h2>Impossible day</h2><p>February 30, 2027</p><h3>Name day of the parish</h3><p>10th of February 2027</p>';
  assert.deepEqual(textEvents(html, opt).map(e => [e.title, e.start, e.kind]), [['2027 NYE Party', '2026-12-31T20:00', 'event'], ['Apokries Dinner Dance', '2027-03-06T19:30', 'event'], ['Name day of the parish', '2027-02-10', 'event']]);
});
test('clock times as people write them', () => { assert.deepEqual(['5:00 PM', '12 am', '12:15 p.m.', '17:05', 'at 7pm', '2027', '13 pm', 'call 555 1234', ''].map(clock), [1020, 0, 735, 1025, 1140, null, null, null, null]); });
test('organizers added by hand: public addresses, known cities, no site twice', () => {
  const p = (name, web) => ({ id: 'node/1', name, web, address: '', lat: 1, lon: 2, social: [] });
  for (const [city, l] of Object.entries(SITES)) { assert.ok(CITIES.some(c => c.id === city), city); assert.equal(new Set(l.map(s => hostOf(s.web))).size, l.length, city); assert.equal(new Set(l.map(s => s.name)).size, l.length, city); for (const s of l) for (const u of [s.web, ...s.pages]) assert.ok(checkUrl(u).ok, u); }
  const list = withSites([p('Greek Community of Toronto', ''), p('A church', 'https://www.all-saints.ca/home')], 'toronto'), one = list.find(x => x.name === 'Greek Community of Toronto'); assert.equal(one.web, 'https://greekcommunity.org/'); assert.equal(one.id, 'node/1'); assert.equal(list.filter(x => hostOf(x.web) === 'all-saints.ca').length, 1);
  assert.equal(list.length, SITES.toronto.length); assert.deepEqual(withSites(list, 'toronto'), list); assert.deepEqual(withSites([], 'chicago'), []); assert.equal(siteOf('london', 'http://www.theatrotechnis.com/').pages.length, 1); assert.deepEqual(siteOf('chicago', 'https://example.org/'), {}); assert.ok(Object.values(SITES).flat().every(s => !PUPILS.has(hostOf(s.web))));
});
test('a page about one event: its heading and the first full date after it', () => {
  const page = '<h2>Header 1 January 2027</h2><h1>Songs of the Aegean</h1><h2>Saturday 06 Mar 2027</h2><p>Doors 19:00, talk on 9 March 2027</p>'; assert.deepEqual(short(oneEvent(page, opt)), [['Songs of the Aegean', '2027-03-06T19:00', null, '', 'https://example.org/events']]);
  assert.deepEqual(oneEvent('<h1>Report</h1><p>6 March 2025</p>', opt), []); assert.deepEqual(oneEvent('<h1>Talk</h1><p>6 March at 19:00</p>', opt), []); assert.deepEqual(oneEvent('<h2>Talk</h2><p>6 March 2027</p>', opt), []);
});
test('a day without an hour is not called an all-day event', () => { const one = x => oneEvent(`<h1>Talk</h1><p>${x}</p>`, opt)[0]; assert.equal(one('6 March 2027').noHour, true); assert.ok(!('noHour' in one('6 March 2027, 19:00'))); });
test('a heading that labels a detail is not the name of the event', () => { const [e, ...more] = textEvents('<h1>Christmas Eve Vesperal Liturgy</h1><h4>Date</h4><p>December 24, 2026</p><h4>Time</h4><p>5:30 PM</p>', opt); assert.deepEqual([e.title, more.length], ['Christmas Eve Vesperal Liturgy', 0]); assert.equal(textEvents('<h4>Date</h4><p>December 24, 2026</p>', opt).length, 0);  const own = textEvents('<h1>Christmas Eve Liturgy</h1><h5>Event Coordinator &bull; Sample Person</h5><h3>Details</h3><h5>Date</h5><h6>Thursday, December 24, 2026</h6><h5>Time</h5><h6>5:30 pm - 6:30 pm</h6><h5>Room</h5><h6>Hall</h6>', opt); assert.deepEqual(own.map(e => [e.title, e.start]), [['Christmas Eve Liturgy', '2026-12-24T17:30']]); });
test('headings that name a part of the page are not events', () => {
  for (const x of ['Follow Us', 'Upcoming Events', 'Our Parish Calendar', 'Contact', 'News']) { assert.deepEqual(textEvents(`<h3>${x}</h3><p>2 January 2027</p>`, opt), [], x); assert.deepEqual(timeEvents(`<h3>${x}</h3><time datetime="2027-01-02">2</time>`, opt), [], x); }
  assert.equal(textEvents('<h3>News from Epirus, a lecture</h3><p>2 January 2027</p>', opt).length, 1);
});
test('a card that is one link, with its date in a heading of its own', () => {
  const card = (t, d, u) => `<div class="card"><a href="${u}" class="block"><div><h3 class="news">${t}</h3><img alt=""><h4 class="news date">${d}</h4></div><div>Read more</div></a></div>`, html = '<h2>News</h2>' + card('Community AGM', 'September 27, 2026', '/blog/agm') + card('2027 NYE&nbsp;Party', 'December 31, 2026', '/blog/nye') + card('Apokries Dinner Dance', 'March 6, 2027', '/blog/apokries');
  assert.deepEqual(short(textEvents(html, opt)), [['2027 NYE Party', '2026-12-31', null, '', 'https://example.org/blog/nye'], ['Apokries Dinner Dance', '2027-03-06', null, '', 'https://example.org/blog/apokries']]);
});
test('the hour of a list counts only behind the same day', () => {
  const li = '<h2>New Year</h2><p>at the Centre on 16 Jan at 19:30</p><p>Doors 18:00</p>'; assert.equal(hourFor(li, '2027-01-16'), '2027-01-16T19:30'); assert.equal(hourFor(li, '2027-01-17'), '2027-01-17'); assert.equal(hourFor(li, '2027-06-16'), '2027-06-16'); assert.equal(hourFor('January 16th, 7 pm', '2027-01-16'), '2027-01-16T19:00'); assert.equal(hourFor('16 Jan', '2027-01-16'), '2027-01-16'); assert.equal(hourFor('', '2027-01-16'), '2027-01-16');
});
test('the site of a festival gives one event, not one for every heading next to its dates', () => {
  const e = (start, title) => ({ start, title }), about = { title: 'Street Festival', place: 'Main Street', url: 'https://festival.test/', source: 'Street Festival' }, l = festivalOf([e('2027-02-28', 'Stages'), e('2027-02-27T11:00', 'Food'), e('2027-02-28', 'Parking'), e('2027-05-01', 'Applications')], about);
  assert.equal(l.length, 1); assert.deepEqual([l[0].title, l[0].start, l[0].end, l[0].allDay, l[0].kind], ['Street Festival', '2027-02-27', '2027-03-01', true, 'event'], 'the end is the day after, as in a calendar file'); assert.deepEqual(festivalOf([], about), []);
});
test('00:00 in a time tag without an hour next to it means that only the day is known', () => {
  const opt = { tz: 'Europe/London', from: '2027-01-01', to: '2027-06-01', page: 'https://example.org/', source: 'X' }, one = (v, text) => timeEvents(`<h3>Lecture on Rhodes</h3><time datetime="${v}">${text}</time>`, opt)[0];
  assert.equal(one('2027-01-28T00:00:00', '28 January 2027').start, '2027-01-28'); assert.equal(one('2027-01-28T00:00:00Z', '28 January, 6.30pm').start.slice(0, 10), '2027-01-28'); assert.equal(one('2027-01-28T18:30:00', '28 January').start, '2027-01-28T18:30'); assert.equal(one('2027-04-30T00:00', '12:00 am').start, '2027-04-30T00:00');
});
