import test from 'node:test';
import assert from 'node:assert/strict';
import { SOURCES, rank, seconds, clock, plainText } from '../tsearch/videos.js';

test('lengths in every form the sources use', () => {
  assert.equal(seconds('14:51'), 891); assert.equal(seconds('1:02:03'), 3723); assert.equal(seconds(49.5), 50); assert.equal(seconds('about ten minutes'), null); assert.equal(seconds(undefined), null);
  assert.equal(clock(891), '14:51'); assert.equal(clock(3723), '1:02:03'); assert.equal(clock(9), '0:09');
  assert.equal(plainText('<b>Deep &amp; blue</b><br>sea'), 'Deep & blue sea');
});

test('Commons: a file that browsers play, and only videos', () => {
  const v = o => ({ duration: 20, mime: 'video/webm', url: 'https://upload.example/a.webm', descriptionurl: 'https://commons.example/a', thumburl: 'https://upload.example/a.jpg', extmetadata: { Artist: { value: '<a href="x">Made Up</a>' }, LicenseShortName: { value: 'CC BY 4.0' }, DateTimeOriginal: { value: '1 January 2016' } }, ...o });
  const d = (height, type, src = `https://upload.example/${height}`) => ({ height, type, src });
  const l = SOURCES.commons.read({ query: { pages: [
    { index: 2, title: 'File:Second_one.webm', videoinfo: [v()] },
    { index: 1, title: 'File:First one.ogv', videoinfo: [v({ mime: 'application/ogg', derivatives: [d(1080, 'video/webm'), d(480, 'video/webm; codecs="vp9"'), d(360, 'video/quicktime'), d(240, 'video/webm', 'http://plain.example/x')] })] },
    { index: 3, title: 'File:Only ogg.ogv', videoinfo: [v({ mime: 'application/ogg' })] },
    { index: 4, title: 'File:Picture.png', videoinfo: [v({ duration: 0 })] }] } });
  assert.deepEqual(l.map(x => x.title), ['First one', 'Second one']); assert.deepEqual(l[0].play.files.map(f => f.src), ['https://upload.example/480', 'https://upload.example/1080']);
  assert.deepEqual([l[1].by, l[1].licence, l[1].year, l[1].length, l[1].play.files[0].src], ['Made Up', 'CC BY 4.0', '2016', 20, 'https://upload.example/a.webm']);
  assert.deepEqual(SOURCES.commons.read({}), []);
});

test('PeerTube: nothing marked as adult, nothing live, no frame without https', () => {
  const v = o => ({ name: 'Octopus', url: 'https://tube.example/w/1', embedUrl: 'https://tube.example/e/1', thumbnailUrl: 'https://tube.example/1.jpg', duration: 60, nsfw: false, isLive: false, publishedAt: '2021-04-28T00:00:00Z', channel: { displayName: 'Sea', host: 'tube.example' }, licence: { id: null, label: 'Unknown' }, tags: ['sea'], ...o });
  const l = SOURCES.peertube.read({ data: [v(), v({ nsfw: true }), v({ isLive: true }), v({ embedUrl: 'http://tube.example/e/2' })] });
  assert.equal(l.length, 2); assert.deepEqual(l[0].play, { frame: 'https://tube.example/e/1?autoplay=1&p2p=0' }); assert.equal(l[1].play, null); assert.deepEqual([l[0].site, l[0].year, l[0].licence], ['tube.example', '2021', '']);
  assert.match(SOURCES.peertube.url('octopus'), /nsfw=false/);
});

test('Internet Archive: only collections that an institution keeps, and the words cannot change the search', () => {
  const q = new URL(SOURCES.archive.url('octopus) OR mediatype:(audio')).searchParams.get('q');
  assert.match(q, /^\(octopus AND or AND mediatype AND audio\) AND mediatype:movies AND collection:\(prelinger OR /);
  const l = SOURCES.archive.read({ response: { docs: [{ identifier: 'film_1', title: 'Old film', year: 1952, runtime: '14:51', description: ['<p>One</p>', 'two'] }, { identifier: '../bad', title: 'x' }] } });
  assert.deepEqual(l.map(x => [x.url, x.year, x.length, x.about, x.play.frame]), [['https://archive.org/details/film_1', '1952', 891, 'One two', 'https://archive.org/embed/film_1?autoplay=1']]);
});

test('one list: words in the title first, unrelated and repeated videos left out', () => {
  const v = (title, about = '', o = {}) => ({ title, about, length: 60, play: { frame: 'https://x.example' }, ...o });
  const l = rank([{ id: 'a', list: [v('A city film'), v('Sea life', 'an octopus hides'), v('The octopus garden')] }, { id: 'b', list: [v('Octopuses in the garden'), v('the OCTOPUS garden'), v('Octopus garden, no player', '', { play: null })] }], 'octopus garden');
  assert.deepEqual(l.map(x => [x.id, x.title]), [['b', 'Octopuses in the garden'], ['a', 'The octopus garden'], ['a', 'Sea life']]);
  assert.deepEqual(rank([{ id: 'a', list: [v('Anything')] }], '?'), []);
});
