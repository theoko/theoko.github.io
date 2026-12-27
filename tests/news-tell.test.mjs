// Whom to tell a piece of news, the text for it, and what is looked at before it goes out. Every person, club and number here is made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TOWNS, town, townIn } from '../greece-news-sites/towns.js';
import { contact, forPlace, fromPlace, inPlace, regionOf, sheet, spot, whom } from '../greece-news-sites/whom.js';
import { days, look, mail, release, subject, titleOf } from '../greece-news-sites/letter.js';
import { telling, told } from '../greece-news-sites/telling.js';
import { fits, say } from '../greece-news-sites/ask.js';
import { ranked } from '../greece-news-sites/logic.js';
import { fold } from '../tsearch/figures.js';

const today = '2026-12-27', data = JSON.parse(fs.readFileSync(new URL('../data/greek-news/index.json', import.meta.url), 'utf8')), rows = ranked(data), ids = (s, o) => look(s, { today, ...o }).map(x => (x.bad ? '!' : '') + x.id);

test('towns: every name leads to its own town, and every place is one of the list or has a region', () => {
  assert.ok(TOWNS.length > 400); for (const t of TOWNS) for (const n of t.all) assert.equal(town(n), t, n); for (const t of TOWNS) assert.ok(regionOf(rows, t.place), t.place);
  for (const [s, en, place] of [['Μονεμβασιάς', 'Monemvasia', 'Laconia'], ['στη Ναύπακτο', 'Nafpaktos', 'Aetolia-Acarnania'], ['Τρικάλων', 'Trikala', 'Trikala'], ['Αγίου Νικολάου', 'Agios Nikolaos', 'Lasithi'], ['Πύλης', 'Pyli', 'Trikala'], ['Πύλου', 'Pylos', 'Messenia'], ['kalampaka', 'Kalabaka', 'Trikala'], ['xania', 'Chania', 'Chania'], ['kerkira', 'Corfu', 'Corfu'], ['nafpaktou', 'Nafpaktos', 'Aetolia-Acarnania'], ['Άργους', 'Argos', 'Argolis']]) { const t = town(s); assert.deepEqual([t?.en, t?.place], [en, place], s); }
  for (const s of ['Paris', 'London', 'Κύπρος', '', 'x']) assert.equal(town(s), null, s);
});
test('towns in a sentence: a word that is a town too needs an "in" before it', () => {
  for (const [s, en] of [['news from monemvasia', 'Monemvasia'], ['γιορτή κρασιού στη Νεμέα', 'Nemea'], ['μέσα στην Πύλη', 'Pyli'], ['έργα στο Παλαιό Φάληρο', 'Palaio Faliro'], ['news in Agios Nikolaos', 'Agios Nikolaos'], ['drama', 'Drama']]) assert.equal(townIn(s)?.town.en, en, s);
  for (const s of ['νέα πύλη εισόδου', 'a new drama series', 'το ελληνικό σινεμά', 'two pillows', 'my patron', 'νέος ιός στα σχολεία']) assert.equal(townIn(s), null, s);
});
test('places: a town, a prefecture and a region, with the words around them', () => {
  assert.deepEqual(spot('Μονεμβασιά'), { place: 'Laconia', el: 'Μονεμβασιά', en: 'Monemvasia' }); assert.deepEqual(spot('Crete'), { place: 'Crete', el: '', en: 'Crete' }); assert.equal(spot('στη Λακωνία').place, 'Laconia'); assert.equal(spot('Paris'), null); assert.equal(spot('η γιορτή στη Νεμέα'), null); assert.equal(spot('η γιορτή στη Νεμέα', true).place, 'Corinthia');
  assert.deepEqual([inPlace('Laconia', true), forPlace('Laconia', true), fromPlace('Laconia', true), forPlace('Volos and Magnesia', true)], ['στη Λακωνία', 'για τη Λακωνία', 'από τη Λακωνία', 'για τον Βόλο και τη Μαγνησία']); assert.deepEqual([inPlace('Dodecanese', false), forPlace('South Aegean', false), fromPlace('Crete', false)], ['in the Dodecanese', 'about the South Aegean', 'from Crete']);
});
test('whom to tell: the place first, then around it, then the subject, and every site once', () => {
  const g = whom(rows, { place: 'Volos and Magnesia', about: 'Culture' }); assert.deepEqual(g.map(x => x.id), ['here', 'around', 'region', 'about', 'all']); assert.ok(g[0].list.every(r => r.place === 'Volos and Magnesia') && g[2].list.every(r => r.region === 'Thessaly') && g[3].list.every(r => r.about === 'Culture'));
  const all = g.flatMap(x => x.list); assert.equal(new Set(all).size, all.length); assert.deepEqual(g.map(x => Boolean(x.far)), [false, false, true, false, true]);
  const isles = whom(rows, { place: 'Naxos' }); assert.ok(isles[1].id === 'around' && isles[1].list.some(r => r.place === 'Syros') && !isles[1].list.some(r => r.place === 'Rhodes'), 'the islands near Naxos are the Cyclades'); assert.ok(whom(rows, { place: 'Dodecanese' })[0].list.some(r => r.place === 'Rhodes'));
  const none = whom(rows, { place: 'Boeotia' }); assert.ok(none[0].id === 'region' && !none[0].far, 'a place without a site shows the region at once'); const crete = whom(rows, { place: 'Crete' }); assert.deepEqual(crete.map(x => x.id), ['here', 'all']);
  for (const { list } of g) { const seen = list.map(r => r.from === 'n'); assert.ok(seen.every((x, i) => !x || seen.slice(i).every(Boolean)), 'sites that nobody has looked at come last'); }
  assert.deepEqual(whom(rows, {}).map(x => x.id), ['all']); assert.match(contact(rows[0]), /^https:\/\/www\.google\.com\/search\?q=site%3A/);
  const s = sheet(g, { mails: { [g[0].list[0].domain]: 'desk@example.gr' }, sent: { [g[0].list[0].domain]: today } }); assert.equal(s.length, all.length + 1); assert.deepEqual(s[1].slice(-2), ['desk@example.gr', today]);
});
const v = { title: 'Συναυλία για τη νέα χρονιά', first: 'Η μπάντα του συλλόγου παίζει έργα νέων συνθετών', day: '2027-01-16', hour: '19:30', where: 'Δημοτικό Θέατρο, Βόλος', cost: 'ελεύθερη', more: 'Θα παίξουν 40 μουσικοί, και το πρόγραμμα κρατάει 90 λεπτά με ένα διάλειμμα. Στην είσοδο μαζεύονται βιβλία για το σχολείο.', quote: '«Θέλουμε να ακουστούν νέοι συνθέτες»', who: 'Νίκη Δοκιμή, μαέστρος', host: 'Σύλλογος Παράδειγμα', about: '', name: 'Άννα Δοκιμή', phone: '24210 00000', email: 'info@example.gr', url: '', photos: false };
test('the text from the answers, in the language in which they were written', () => {
  const s = release(v, { town: 'Βόλος', today }); assert.ok(s.startsWith('ΔΕΛΤΙΟ ΤΥΠΟΥ\n\nΒόλος, 27 Δεκεμβρίου 2026\n\nΣυναυλία για τη νέα χρονιά\n\n')); assert.match(s, /Πότε: Σάββατο 16 Ιανουαρίου 2027, 7:30 μ\.μ\.\nΠού: Δημοτικό Θέατρο, Βόλος\nΕίσοδος: ελεύθερη\n/); assert.match(s, /Νίκη Δοκιμή, μαέστρος: «Θέλουμε να ακουστούν νέοι συνθέτες»/); assert.match(s, /Για πληροφορίες:\nΆννα Δοκιμή, 24210 00000\ninfo@example\.gr\n$/); assert.doesNotMatch(s, /undefined|null|\n{3}/);
  assert.deepEqual(ids(s), [], 'a complete text has nothing to look at'); assert.equal(titleOf(s), v.title); assert.equal(subject(s), `Δελτίο τύπου: ${v.title}`);
  const en = release({ title: 'A concert for the new year', day: '2027-01-16', hour: '12:00' }, { town: 'Volos', today }); assert.match(en, /^PRESS RELEASE\n\nVolos, 27 December 2026\n\nA concert/); assert.match(en, /When: Saturday,? 16 January 2027, noon/); assert.equal(release({}, { today }).includes('Πότε'), false);
  const m = mail(s, { place: 'Volos and Magnesia' }, { place: 'Volos and Magnesia' }); assert.match(m, /^Καλημέρα σας,\n\nσας στέλνω μια είδηση από τον Βόλο και τη Μαγνησία\.\n\nΔΕΛΤΙΟ ΤΥΠΟΥ/); assert.match(mail(s, { place: '' }, { place: 'Volos and Magnesia' }), /που ίσως σας ενδιαφέρει/);
});
test('the days that a text names', () => {
  for (const [s, l] of [['από 16 έως 18 Ιανουαρίου', ['2027-01-16', '2027-01-18']], ['Σάββατο 16 και Κυριακή 17 Ιανουαρίου', ['2027-01-16', '2027-01-17']], ['16.1.2027', ['2027-01-16']], ['16/1', ['2027-01-16']], ['25η Μαρτίου', ['2027-03-25']], ['May 5th', ['2027-05-05']], ['Friday, January 15, 2027', ['2027-01-15']], ['στις 20 Δεκεμβρίου', ['2026-12-20']], ['στις 3.5 εκατ. ευρώ', []], ['το 1821', []], ['στις 12.30', []], ['3 Μαρίας', []], ['31/2/2027', ['']]]) assert.deepEqual(days(s, today).map(x => x.day), l, s);
});
test('before it is sent: what is wrong comes first, and only what is wrong', () => {
  const end = '\n\nΘα παίξουν τρία συγκροτήματα και θα ανοίξουν δέκα οινοποιεία για όλους τους επισκέπτες της πόλης και των γύρω χωριών, με ποτήρι που πληρώνει ο καθένας στην είσοδο της πλατείας.\n\nΠληροφορίες: 27460 00000', at = (when, title = 'Γιορτή κρασιού στη Νεμέα') => `${title}\n\nΗ γιορτή θα γίνει ${when}.${end}`;
  assert.deepEqual(ids(at('το Σάββατο 16 Ιανουαρίου 2027 στις 19:00')), []); assert.deepEqual(ids(at('την Παρασκευή 16 Ιανουαρίου 2027 στις 19:00')), ['!weekday']); assert.match(look(at('την Παρασκευή 16 Ιανουαρίου 2027 στις 19:00'), { today })[0].say, /Η 16 Ιανουαρίου 2027 είναι Σάββατο, και το κείμενο γράφει Παρασκευή/);
  assert.deepEqual(ids(at('το Σάββατο 16 Ιανουαρίου 2026 στις 19:00')), ['!year', '!past'].slice(0, 1)); assert.deepEqual(ids(at('στις 20 Δεκεμβρίου στις 19:00')), ['!past']); assert.deepEqual(ids(at('στις 29 Φεβρουαρίου 2027 στις 19:00')), ['!noday']); assert.deepEqual(ids(at('στις 16 Ιανουαρίου')), ['hour']);
  assert.deepEqual(ids(at('αύριο στις 7 μ.μ.')), ['!soon']); assert.match(look(at('αύριο στις 7 μ.μ.'), { today })[0].say, /«αύριο»/, 'the word is shown as it was written'); assert.deepEqual(ids(at('σύντομα')), ['!when']);
  assert.deepEqual(ids(at('στις 16 Ιανουαρίου στις 7 μ.μ.').replace('27460 00000', '27460 0000')), ['!digits']); assert.deepEqual(ids(at('στις 16 Ιανουαρίου στις 7 μ.μ.').replace('27460 00000', '[τηλέφωνο]')), ['!reach', '!gap']); assert.deepEqual(ids(at('στις 16 Ιανουαρίου στις 7 μ.μ.').replace('27460 00000', 'info@example')), ['!mail', 'phone']);
  assert.deepEqual(ids(at('στις 16 Ιανουαρίου στις 7 μ.μ.', 'ΜΟΝΑΔΙΚΗ ΓΙΟΡΤΗ ΚΡΑΣΙΟΥ ΣΤΗ ΝΕΜΕΑ')), ['capitals', 'praise']); assert.deepEqual(ids(at('στις 16 Ιανουαρίου στις 7 μ.μ.', 'Γιορτή κρασιού').replace('Νεμέα', 'πόλη')), ['where']);
  assert.deepEqual(ids('Βραβείο για το σχολείο\n\nΤο 3ο Δημοτικό Σχολείο Σερρών πήρε στις 20 Δεκεμβρίου το πρώτο βραβείο σε διαγωνισμό ρομποτικής. Οι μαθητές έφτιαξαν ένα ρομπότ που ποτίζει φυτά μόνο του και μετράει το νερό που ξοδεύει κάθε μέρα η τάξη.\n\nΕπικοινωνία: 6900000000'), [], 'what has happened may lie in the past');
  assert.deepEqual(ids('A concert in Volos\n\nThe concert will take place on Saturday, January 16, 2027 at 7 p.m. in the town theatre. Forty musicians will play works by composers of today, and the entrance is free for everybody who comes early enough to find a seat in the hall.\n\n+30 24210 00000'), ['language']); assert.deepEqual(look('', { today }), []);
});
test('questions about telling the papers', () => {
  const a = q => { const f = fits(rows, { text: q }), r = say(rows, data, f); return { ...r, rows: f.rows, el: f.q?.el }; };
  for (const [q, place] of [['where can i send a press release in volos', 'Volos and Magnesia'], ['δελτίο τύπου στα χανιά', 'Chania'], ['who should i tell about my concert in Patras', 'Achaea'], ['θέλω να στείλω μια είδηση στα τοπικά μέσα της Λαμίας', 'Phthiotis'], ['i have an event in Monemvasia, who do i tell', 'Laconia']]) { const r = a(q); assert.ok(r.rows.length && r.rows[0].place === place, q); assert.match(r.links.at(-1)[1], /^tell\.html\?place=/, q); assert.equal(/[α-ωά-ώ]/i.test(r.lines.join('').replace(/[A-Z][\w-]+/g, '')), /[α-ω]/.test(fold(q)), q); }
  for (const q of ['press release', 'πού να στείλω δελτίο τύπου', 'how do i get my event in the news', 'πώς θα γράψουν για την εκδήλωσή μου']) { const r = a(q); assert.equal(r.links.length, 1, q); assert.ok(r.links[0][1].startsWith('tell.html'), q); } for (const q of ['how to write a press release', 'πώς γράφεται ένα δελτίο τύπου']) assert.equal(a(q).links[0][1], 'tell.html#what', q);
  assert.match(a('how do i send a story to kathimerini').links[0][1], /site%3Akathimerini\.gr/); assert.match(a('πώς επικοινωνώ με την καθημερινή').links[0][1], /site%3Akathimerini\.gr/); assert.match(told(rows, telling('where do i send a concert announcement in Thebes')).lines[0], /^No site of the list writes only about Boeotia\. The nearest are /);
  for (const q of ['how do i get the news in crete', 'which site writes about books', 'who reads kathimerini', 'πού διαβάζω νέα για τα χανιά', 'kathimerini or protothema', 'news in volos', 'what went up']) assert.equal(telling(q), null, q);
});
test('a question about a town that no name has in it is answered for its prefecture', () => {
  const a = q => { const f = fits(rows, { text: q }); return [f.rows.map(r => r.region), say(rows, data, f)?.lines[0]]; }; assert.deepEqual(a('news from monemvasia'), [['Peloponnese', 'Peloponnese'], 'Monemvasia is in Laconia.']); assert.equal(a('νέα από τη Μονεμβασιά')[1], 'Μονεμβασιά: στη Λακωνία.'); assert.equal(a('Ορεστιάδα')[1], 'Ορεστιάδα: στον Έβρο.'); assert.equal(a('london')[0].length, 0);
});
test('the page has its words in both languages and sends nothing', () => {
  const js = fs.readFileSync(new URL('../greece-news-sites/tell-page.js', import.meta.url), 'utf8'), html = fs.readFileSync(new URL('../greece-news-sites/tell.html', import.meta.url), 'utf8'), T = new Function(`return ${js.split('const T = ')[1].split('\n};')[0]}\n}`)(); assert.deepEqual(Object.keys(T.en).sort(), Object.keys(T.el).sort()); assert.equal(T.en.tips.length, T.el.tips.length);
  for (const [, k] of html.matchAll(/data-(?:t|aria)="(\w+)"/g)) assert.equal(typeof T.en[k], 'string', k); for (const [, k] of js.matchAll(/\bt\('(\w+)'\)/g)) assert.ok(T.en[k], k); assert.doesNotMatch(js, /fetch\(|sendBeacon|XMLHttpRequest/);
});
