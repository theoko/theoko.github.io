// Greece News Sites reads a link that somebody was sent: which addresses stand in a message, whose each one is, and what the page says. The list and all addresses that pretend are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { domainToASCII, domainToUnicode } from 'node:url';
import { ranked } from '../greece-news-sites/logic.js';
import { baseOf, isLinks, letters, linksOf, near, whose } from '../greece-news-sites/links.js';
import { verdict } from '../greece-news-sites/links-box.js';

const M = 24, site = (domain, name) => [domain, name, 0, 's', '2'.repeat(M), 0], ALL = ranked({ rules: 3, month: '2026-11', months: Array(M).fill('2026-11'), sites: [site('protofyllo.gr', 'Proto Fyllo'), site('imerologio.gr', 'Imerologio'), site('madein.gr', 'Made In'), site('kafe.gr', 'Kafe'), site('capital.gr', 'Capital Made'), site('newpost.gr', 'New Post Made'), site('typosthes.gr', 'Typosthes')] });
const one = s => linksOf(s)[0], kind = s => { const w = whose(one(s), ALL); return [w.kind, w.site?.domain || w.name || w.at || ''].join(' ').trim(); }, box = (s, el = false) => { const v = verdict(one(s), ALL, { el, tell: () => ['TOLD.'] }); return { ...v, text: [v.lead, ...v.lines].join(' ') }; };

test('the links of a message, without the dot or the bracket after them, and no mail address or file name', () => {
  assert.deepEqual(linksOf('Δες https://www.protofyllo.gr/a/1. Και (https://kafe.gr/b), imerologio.gr; φωτο.jpg, κ.λπ. π.χ. someone@kafe.gr Τέλος.It was').map(l => l.host), ['www.protofyllo.gr', 'kafe.gr', 'imerologio.gr']);
  assert.equal(one('https://example.com/a_(b)').url, 'https://example.com/a_(b)'); assert.equal(linksOf('https://kafe.gr/a https://kafe.gr/a').length, 1); assert.deepEqual(linksOf('no link here, only 3.5 and v1.2'), []); assert.deepEqual(linksOf(null), []); assert.equal(one('HTTPS://WWW.KAFE.GR/A').host, 'www.kafe.gr'); assert.equal(one('kafe.gr.').host, 'kafe.gr');
});
test('what follows a reader comes off, and the rest of the address stays', () => {
  assert.equal(one('https://kafe.gr/a?id=5&utm_source=x&fbclid=y#top').clean, 'https://kafe.gr/a?id=5#top'); assert.equal(one('https://kafe.gr/a?id=5').clean, ''); assert.equal(one('https://kafe.gr/a?igsh=1').clean, 'https://kafe.gr/a');
});
test('a link that only leads on is read to its end', () => {
  for (const [s, through] of [['https://l.facebook.com/l.php?u=https%3A%2F%2Fwww.kafe.gr%2Fa%3Ffbclid%3Dx&h=y', 'l.facebook.com'], ['https://www.google.com/url?q=https://www.kafe.gr/a&sa=U', 'google.com'], ['https://www-kafe-gr.translate.goog/a?_x_tr_sl=el', 'translate.goog'], ['https://www-kafe-gr.cdn.ampproject.org/c/s/www.kafe.gr/a', 'cdn.ampproject.org'], ['https://www.google.com/amp/s/www.kafe.gr/a', 'google.com'], ['https://web.archive.org/web/20240101000000/https://www.kafe.gr/a', 'web.archive.org'], ['https://l.facebook.com/l.php?u=https%3A%2F%2Fwww.google.com%2Furl%3Fq%3Dhttps%253A%252F%252Fwww.kafe.gr%252Fa', 'l.facebook.com']]) { const l = one(s); assert.deepEqual([l.host, l.through, l.clean], ['www.kafe.gr', through, 'https://www.kafe.gr/a'], s); }
  assert.equal(one('https://l.facebook.com/l.php?u=javascript:alert(1)').host, 'l.facebook.com');
});
test('letters behind xn-- read as Node reads them', () => {
  for (const s of ['καφές.ελ', 'рrotofyllo.gr', 'münchen.de', '日本語.jp', 'bücher-καφέ.gr', 'αβγδεζηθικλμνξοπρστυφχψω.gr', 'ü.com', '😀.com']) assert.equal(letters(domainToASCII(s)), domainToUnicode(domainToASCII(s)), s); for (const s of ['xn--', 'xn--99999999999', 'xn--a!', 'xn--kafe']) assert.equal(typeof letters(s), 'string');
});
test('a site of the list, also with a part before its name and at its earlier address', () => {
  for (const r of ALL) for (const s of [`https://${r.domain}/a`, `https://www.${r.domain}/a`, `https://m.news.${r.domain}/a`]) assert.equal(kind(s), `site ${r.domain}`, s); assert.equal(kind('https://typos-thes.gr/a'), 'site typosthes.gr'); assert.match(box('https://typos-thes.gr/a').text, /typos-thes\.gr is another address of the same title\. TOLD\./); assert.equal(box('https://www.kafe.gr/a').text, 'This is the address of Kafe, kafe.gr. TOLD.');
});
test('an address that looks like one of the list is told apart from it', () => {
  for (const s of ['https://pr0tofyllo.gr/a', 'https://proto-fyllo.gr/a', 'https://рrotofyllo.gr/a', 'https://protofyIlo.gr/a'.replace('I', '1'), 'https://ρrοtοfyllo.gr/a']) assert.equal(kind(s), 'twin protofyllo.gr', s); assert.match(box('https://рrotofyllo.gr/a').text, /A computer reads it as xn--/);
  for (const s of ['https://protofyllo.gr.made-up.com/a', 'https://protofyllo.made-up.com/a', 'https://protofyllo.gr@made-up.com/a', 'https://kafe-gr.com/a', 'https://protofyllo.gr@203.0.113.5/a', 'https://www.protofyllo.gr@bit.ly/a']) assert.equal(whose(one(s), ALL).kind, 'within', s); assert.match(box('https://protofyllo.gr.made-up.com/a').lead, /^This is not protofyllo\.gr\. It opens made-up\.com\.$/); assert.match(box('https://protofyllo.gr@203.0.113.5/a').text, /It opens 203\.0\.113\.5\..*“protofyllo\.gr” stands before an @/);
  assert.equal(kind('https://protofyllo.com.cy/a'), 'ending protofyllo.gr'); assert.equal(kind('https://protofyllo-news.com/a'), 'more protofyllo.gr'); assert.equal(kind('https://protofylo.gr/a'), 'near protofyllo.gr'); assert.equal(kind('https://imerolgoio.gr/a'), 'near imerologio.gr');
  for (const s of ['gov-gr.com', 'gov.gr.made-up.com', 'my-gov.gr', 'mygov.gr', 'govgr.info']) assert.match(kind(`https://${s}/a`), /^(?:within|more) gov\.gr$/, s); for (const s of ['gov.gr', 'my.gov.gr']) assert.equal(kind(`https://${s}/a`), 'state', s);
});
test('other sites are only not on the list, and nothing is held against them', () => {
  for (const s of ['capitalbank.gr', 'mynewpost.com', 'example.com', 'kafes.gr', 'madeinitaly.it', 'mail.example.co.uk']) assert.equal(kind(`https://${s}/a`), `unknown ${baseOf(s)}`, s); assert.equal(box('https://example.com/a').look, 'example.com'); assert.doesNotMatch(box('https://example.com/a').text, /fake|scam|danger/i);
  assert.equal(kind('https://www.facebook.com/a'), 'anybody Facebook'); assert.equal(kind('https://protofyllo.blogspot.com/a'), 'anybody Blogger'); assert.equal(kind('https://bit.ly/3a'), 'short'); assert.equal(kind('http://203.0.113.5/a.apk'), 'number'); assert.match(box('http://203.0.113.5/a.apk').text, /leads to a file \(\.apk\).*begins with http/);
});
test('one letter more, less, other, or two that changed places', () => { for (const [a, b, yes] of [['kafe', 'kafes', true], ['kafe', 'kfe', true], ['kafe', 'kofe', true], ['kafe', 'kfae', true], ['kafe', 'kafe', false], ['kafe', 'kfea', false], ['kafe', 'kofo', false]]) assert.equal(near(a, b), yes, a + b); });
test('the clean link is offered only where nothing speaks against the address', () => {
  assert.equal(box('https://kafe.gr/a?fbclid=x').copy, 'https://kafe.gr/a'); for (const s of ['https://pr0tofyllo.gr/a?fbclid=x', 'https://protofyllo.gr@made-up.com/a', 'https://example.com/a.apk?fbclid=x', 'https://bit.ly/a?fbclid=x']) assert.equal(box(s).copy, '', s);
});
test('a name or a bare address of the list stays a search, a whole link or a question about trust does not', () => {
  for (const s of ['kafe', 'kafe.gr', 'kafe.gr or imerologio.gr', 'what is kafe.gr', 'example.com', '', 'Τι ανέβηκε φέτος;']) assert.equal(isLinks(s, ALL), false, s); for (const s of ['https://kafe.gr/', 'kafe.gr/a', 'protofylo.gr', 'is kafe.gr real?', 'είναι αληθινό το kafe.gr;', 'bit.ly/3a', 'facebook.com', 'kafe.gr protofyllo-news.com']) assert.equal(isLinks(s, ALL), true, s);
});
test('every kind speaks both languages, and a Greek answer has no English sentence', () => {
  for (const s of ['https://kafe.gr/a', 'https://my.gov.gr/', 'https://pr0tofyllo.gr/', 'https://protofyllo.gr.made-up.com/', 'https://protofyllo.com/', 'https://protofyllo-news.com/', 'https://protofylo.gr/', 'https://x.com/a', 'https://bit.ly/a', 'http://203.0.113.5/a.exe', 'https://example.com/', 'https://l.facebook.com/l.php?u=https%3A%2F%2Fkafe.gr%2Fa']) { const el = box(s, true), en = box(s); for (const x of [el.lead, ...el.lines].filter(x => x !== 'TOLD.')) assert.match(x, /[α-ω]{3}/, x); assert.doesNotMatch(en.text, /[α-ω]{3}/, en.text); assert.equal(el.lines.length, en.lines.length); }
});
