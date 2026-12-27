// supportbot with documents of every kind: reading them, finding in them, and the bot that is saved as one file. All documents and companies here are invented.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { EVERYDAY, root, small } from '../supportbot/everyday.js'; import { Finder, words } from '../supportbot/find.js'; import { inGreek } from '../supportbot/greek.js'; import { chapters, sections } from '../supportbot/docs.js';
import { documents, markdownOf, parts, read, readAll } from '../supportbot/own.js'; import { PARTS, bundle, fileName, inCorner, inPage, pack, slim } from '../supportbot/take.js'; import { asker } from '../supportbot/ask.js'; import { named, pagesOf } from '../supportbot/mcp.mjs';

const bytes = s => new TextEncoder().encode(s), file = (path, s) => ({ path, size: bytes(s).length, bytes: async () => bytes(s) }), pause = () => {};
/** Documents with questions as people ask them, and the part that answers, or null when none does. */
const KETTLE = `# Harbour K2 kettle
This manual is for the Harbour K2 electric kettle, a product that does not exist. Read it before you use the kettle for the first time.
## What is in the box
- The kettle
- The base with its cable
- A filter for lime
- This manual
## Before the first use
Fill the kettle with water up to the line, boil it and pour the water away. Do this three times. A slight smell is normal and goes away.
## Boiling water
Put the kettle on its base, fill it with at least 0.5 litres and at most 1.7 litres, close the lid and press the lever down. The blue light goes on. When the water boils, the kettle turns itself off.
## Choosing a temperature
Hold the button on the handle for two seconds. The light blinks. Each press goes one step further: 70, 80, 90 and 100 degrees. Green tea is best at 80 degrees, coffee at 90.
## Keeping the water warm
Press the button twice after the water has boiled. The kettle then holds the temperature for 30 minutes.
## Removing lime
White spots inside the kettle are lime. Mix half a litre of water with 100 millilitres of white vinegar, let it stand for an hour and rinse three times. In places with hard water do this once a month.
## Cleaning the outside
Pull the plug and let the kettle cool. Wipe it with a damp cloth. Never put the kettle or its base in water or in a dishwasher.
## The kettle does not turn on
Check that the kettle sits on its base and that there is water in it. If it was heated without water, the protection has cut it off: let it cool for 15 minutes.
## It leaks
Look at the filter: when it is not in its place, water comes out at the spout. If water comes out at the bottom, stop using the kettle and write to us.
## Safety
- Children under 8 years must not use the kettle.
- The steam is hot. Keep your hands away from the spout.
- Do not use it with a damaged cable.
## Guarantee
The guarantee lasts two years from the day of purchase. It covers faults of material and manufacture. It does not cover lime, falls and repairs by others. Keep the receipt.
## Sending it back
You can return the kettle within 14 days and get your money back. Write to us first, and we will send you a label. The cost of the return is ours.
## Technical data
- Power: 2200 watts
- Voltage: 220 to 240 volts
- Weight: 1.1 kilograms
- Cable: 75 centimetres
- Noise: 68 decibels
`, WASHER = `# Πλυντήριο Ποσειδών 7
Οι οδηγίες αυτές είναι για το πλυντήριο Ποσειδών 7, ένα προϊόν που δεν υπάρχει.
## Εγκατάσταση
Τοποθετήστε το πλυντήριο σε επίπεδο δάπεδο. Αφαιρέστε τις τέσσερις βίδες μεταφοράς από την πίσω πλευρά πριν από την πρώτη χρήση. Συνδέστε τον σωλήνα με τη βρύση.
## Πρώτη πλύση
Κάντε την πρώτη πλύση χωρίς ρούχα, στους 60 βαθμούς, με λίγο απορρυπαντικό.
## Επιλογή προγράμματος
Γυρίστε τον διακόπτη στο πρόγραμμα που θέλετε. Το πρόγραμμα για βαμβακερά διαρκεί δύο ώρες και το γρήγορο πρόγραμμα 30 λεπτά.
## Απορρυπαντικό
Βάλτε το απορρυπαντικό στη μεσαία θήκη και το μαλακτικό στη δεξιά. Για 7 κιλά ρούχα χρειάζονται 90 γραμμάρια.
## Κλείδωμα για παιδιά
Κρατήστε πατημένα τα κουμπιά «θερμοκρασία» και «στροφές» για τρία δευτερόλεπτα. Το σύμβολο με το κλειδί ανάβει.
## Καθαρισμός του φίλτρου
Το φίλτρο βρίσκεται κάτω δεξιά. Καθαρίζετέ το κάθε δύο μήνες: ανοίξτε το πορτάκι, αφήστε το νερό να τρέξει σε μια λεκάνη και ξεβιδώστε το φίλτρο προς τα αριστερά.
## Το πλυντήριο δεν αδειάζει
Συνήθως το φίλτρο είναι βουλωμένο. Καθαρίστε το. Αν ο σωλήνας είναι τσακισμένος, ισιώστε τον.
## Κουνιέται και κάνει θόρυβο
Ρυθμίστε τα πόδια ώστε να πατάνε όλα στο δάπεδο. Μην βάζετε ένα μόνο βαρύ ρούχο.
## Κωδικοί σφαλμάτων
- E1: δεν έρχεται νερό, ελέγξτε τη βρύση.
- E2: το νερό δεν φεύγει, καθαρίστε το φίλτρο.
- E5: η πόρτα δεν έκλεισε καλά.
## Εγγύηση
Η εγγύηση ισχύει για τρία χρόνια από την ημέρα της αγοράς. Καλύπτει βλάβες του κινητήρα και των ηλεκτρονικών. Δεν καλύπτει τη φθορά από άλατα.
## Επιστροφές
Μπορείτε να επιστρέψετε το πλυντήριο μέσα σε 14 ημέρες. Τα χρήματα επιστρέφονται σε μία εβδομάδα και τα μεταφορικά τα πληρώνουμε εμείς.
## Επικοινωνία
Τηλέφωνο εξυπηρέτησης: 210 000 0000, Δευτέρα έως Παρασκευή, 9 με 5.
`;
const ASKED = [['kettle.md', KETTLE, [['how do I get rid of the white spots','Removing lime'],['can I put it in the dishwasher','Cleaning the outside'],['how long is the warranty','Guarantee'],['what temperature for green tea','Choosing a temperature'],['it is broken and does not start','The kettle does not turn on'],['water comes out at the bottom','It leaks'],['how do I get a refund','Sending it back'],['how heavy is it','Technical data'],['how loud is it','Technical data'],['is it safe for kids','Safety'],['what is included','What is in the box'],['how much water fits in it','Boiling water'],['who pays for the return shipping','Sending it back'],['does it work with alexa',null],['can I cook pasta in it',null],['where is the nearest shop',null],['is there a red version',null]]], ['plyntirio.md', WASHER, [['πόσο κρατάει η εγγύηση','Εγγύηση'],['πώς καθαρίζω το φίλτρο','Καθαρισμός του φίλτρου'],['δεν φεύγει το νερό','Το πλυντήριο δεν αδειάζει|Κωδικοί σφαλμάτων'],['πού βάζω το μαλακτικό','Απορρυπαντικό'],['τι σημαίνει E5','Κωδικοί σφαλμάτων'],['πώς κλειδώνω για το παιδί','Κλείδωμα για παιδιά'],['κάνει θόρυβο','Κουνιέται και κάνει θόρυβο'],['μπορώ να το επιστρέψω','Επιστροφές'],['ποιος πληρώνει τα μεταφορικά','Επιστροφές'],['τηλέφωνο επικοινωνίας','Επικοινωνία'],['πόση ώρα κάνει το γρήγορο','Επιλογή προγράμματος'],['πως το εγκαθιστω','Εγκατάσταση'],['συνδέεται με wifi',null],['στεγνώνει τα ρούχα',null],['πόσο κοστίζει',null]]], ...[['handbook.md', `# Handbook of Pebble Works
Pebble Works is an invented company of twelve people who paint stones.
## Working hours
We work from Monday to Thursday, 9:00 to 18:00, with an hour for lunch. Friday is for learning.
## Working from home
Two days a week can be spent at home. Tell your team lead the day before.
## Days off
Everyone has 25 days of leave a year. Ask for it in the calendar two weeks ahead. Up to five days can be carried into the next year.
## Being ill
Send a message to the office before 9:30. From the third day on we need a note from a doctor.
## Pay day
Salaries arrive on the 25th. If that is a weekend, on the Friday before.
## Expenses
Keep every receipt and hand in the form by the fifth of the month. Train tickets are second class. Hotels cost at most 120 euros a night.
## Laptops and phones
Your laptop is encrypted. If it is stolen or lost, call the office at once, also at night.
## Visitors
Visitors sign the book at the entrance and wear a green badge.
## Leaving the company
The notice period is one month. On the last day you return the keys, the badge and the laptop.
## Dogs
Dogs are welcome on Tuesdays if nobody in the room minds.
`, [['how many vacation days do I get','Days off'],['when do I get my salary','Pay day'],['can I work remotely','Working from home'],['I am sick what do I do','Being ill'],['my laptop was stolen','Laptops and phones'],['can I bring my dog','Dogs'],['how much notice do I have to give','Leaving the company'],['what is the limit for a hotel','Expenses'],['do guests need a badge','Visitors'],['when does the day start','Working hours'],['doctors note','Being ill'],['is there a gym',null],['parental leave',null],['who is the CEO',null]]],
['oroi.md', `# Όροι του καταστήματος Πέτρα
Το κατάστημα Πέτρα είναι φανταστικό και πουλάει ζωγραφισμένες πέτρες.
## Παραγγελίες
Παραγγέλνετε από τη σελίδα χωρίς λογαριασμό. Θα λάβετε ένα μήνυμα με τον αριθμό της παραγγελίας.
## Τρόποι πληρωμής
Δεχόμαστε κάρτα, τραπεζική κατάθεση και αντικαταβολή. Η αντικαταβολή έχει επιβάρυνση 2 ευρώ.
## Αποστολή
Στέλνουμε κάθε εργάσιμη ημέρα πριν από τις 14:00. Η παράδοση γίνεται σε μία έως τρεις ημέρες. Για τα νησιά υπολογίστε μία εβδομάδα.
## Έξοδα αποστολής
Τα μεταφορικά είναι 3,50 ευρώ και δωρεάν για αγορές πάνω από 40 ευρώ.
## Αλλαγές
Μπορείτε να αλλάξετε μια πέτρα με άλλη μέσα σε 30 ημέρες, αν είναι στη συσκευασία της.
## Επιστροφή χρημάτων
Για επιστροφή χρημάτων μας γράφετε μέσα σε 14 ημέρες. Τα χρήματα επιστρέφονται με τον ίδιο τρόπο που πληρώσατε.
## Σπασμένα προϊόντα
Αν η πέτρα έφτασε σπασμένη, στείλτε μας μια φωτογραφία και στέλνουμε καινούρια χωρίς χρέωση.
## Προσωπικά δεδομένα
Κρατάμε το όνομα και τη διεύθυνσή σας μόνο μέχρι να παραδοθεί η παραγγελία.
## Κατάστημα
Το κατάστημα βρίσκεται στο Ναύπλιο και είναι ανοιχτό Τρίτη με Σάββατο, 10:00 έως 20:00.
## Δωροκάρτες
Οι δωροκάρτες ισχύουν για έναν χρόνο και δεν εξαργυρώνονται.
`, [['πότε θα έρθει η παραγγελία μου','Αποστολή'],['πόσο κοστίζουν τα μεταφορικά','Έξοδα αποστολής'],['μπορώ να πληρώσω με αντικαταβολή','Τρόποι πληρωμής'],['πώς παίρνω πίσω τα λεφτά μου','Επιστροφή χρημάτων'],['ήρθε σπασμένη','Σπασμένα προϊόντα'],['τι ώρες είστε ανοιχτά','Κατάστημα'],['πού είναι το κατάστημα','Κατάστημα'],['χρειάζομαι λογαριασμό για να αγοράσω','Παραγγελίες'],['θέλω να το αλλάξω','Αλλαγές'],['λήγουν οι δωροκάρτες','Δωροκάρτες'],['τι κάνετε με τα στοιχεία μου','Προσωπικά δεδομένα'],['στέλνετε στην Κρήτη','Αποστολή'],['έχετε θέσεις εργασίας',null],['δέχεστε paypal',null],['πουλάτε αγάλματα',null]]]]];
const trial = async (name, text, questions) => { const { all } = await readAll([file(name, text)], { pause }), f = new Finder(all, EVERYDAY); return questions.map(([q, want]) => { const hits = f.search(q, 3); return { q, want, got: hits[0]?.section.heading, sure: f.covers(q, hits).sure }; }); };

test('a Greek word is found in every form of it, and the small words are left out', () => {
  for (const family of ['μπαταρία μπαταρίας μπαταρίες μπαταριών', 'φορτίζω φορτίσω φόρτιση φορτιστής φορτίζεται φορτισμένη', 'συνδέω συνδέσω σύνδεση συνδέεται συνδέστε', 'αλλάζω αλλάξω αλλαγή αλλαγής', 'εγγύηση εγγύησης εγγυήσεις', 'ακυρώνω ακυρώσω ακύρωση', 'πληρωμή πληρώνω πληρώσω', 'φίλτρο φίλτρου φίλτρα', 'καθαρίζω καθαρισμός', 'ανοίγω ανοίξω', 'καλύπτω καλύψει', 'ΟΘΟΝΗ οθόνης']) assert.equal(new Set(family.split(' ').map(root)).size, 1, family);
  assert.notEqual(root('εγγύηση'), root('επιστροφή')); assert.ok(small('Πώς') && small('είναι') && !small('φίλτρο')); assert.deepEqual(words('Οι μπαταρίες του K2'), ['οι', root('μπαταρία'), root('του'), 'k2']);
});

test('questions about invented documents, in English and in Greek, find the right part, and it says when there is none', async () => {
  // Counted when the ranking was made. Two of the four documents were tried only after the words for the other two were chosen: 22 of their 29 questions were right then, and general words were added after that.
  const least = { 'kettle.md': [17, 15], 'plyntirio.md': [15, 15], 'handbook.md': [13, 14], 'oroi.md': [14, 14] };
  for (const [name, text, questions] of ASKED) { const l = await trial(name, text, questions), right = l.filter(x => (x.want ? x.want.split('|').includes(x.got) : !x.sure)), honest = l.filter(x => x.sure === Boolean(x.want)); assert.ok(right.length >= least[name][0], `${name}: ${right.length} right, not ${l.filter(x => !right.includes(x)).map(x => `${x.q} (${x.got})`)}`); assert.ok(honest.length >= least[name][1], `${name}: ${honest.length}`); }
});

test('a word that is written wrongly still finds its part, but only in documents of your own', async () => {
  const { all } = await readAll([file('kettle.md', KETTLE)], { pause }); assert.equal(new Finder(all, EVERYDAY).search('garantee')[0].section.heading, 'Guarantee'); assert.equal(new Finder(all, EVERYDAY).search('tempreature')[0].section.heading, 'Choosing a temperature'); assert.deepEqual(new Finder(all).search('garantee'), []);
});

test('a small documentation in Greek is known as Greek', async () => {
  const { all } = await readAll([file('a.md', '# Ώρες\nΤο κατάστημα είναι ανοιχτό κάθε πρωί.')], { pause }); assert.equal(inGreek(new Finder(all).df), true); assert.equal(inGreek(new Finder(sections([['a.md', KETTLE]])).df), false);
});

test('which files of a folder are documents', () => {
  const l = ['b/manual.pdf', 'a.md', 'photo.jpg', '.git/x.md', 'node_modules/y/readme.md', 'b/~$letter.docx', 'requirements.txt', 'notes.txt', 'b/.hidden/z.pdf', 'talk.odp'].map(path => ({ path, size: 10 }));
  assert.deepEqual(documents(l).files.map(f => f.path), ['a.md', 'notes.txt', 'talk.odp', 'b/manual.pdf']); const many = documents(Array.from({ length: 450 }, (_, i) => ({ path: `${i}.pdf`, size: 1 }))); assert.deepEqual([many.files.length, many.left], [400, 50]); assert.equal(documents([{ path: 'a.pdf', size: 1e8 }, { path: 'b.pdf', size: 1e8 }]).left, 1);
});

test('a web page keeps its code, its lists and the names of its headings, and loses its menus', async () => {
  const html = '<html><head><title>Boats &amp; ports</title></head><body><nav>Menu <a href=x>Home</a></nav><h1>Boats API</h1><p>Send your key in <code>X-Key</code> &#8211; always, not in <code>&lt;b&gt;</code>.</p><h2 id="auth">Keys<a href="#auth">#</a></h2><pre><code class="language-python">if r.code &lt; 400:\n    print(r)</code></pre><ul><li>60 a minute</li><li>1000 a day</li></ul><table><tr><th>Plan</th><th>Calls</th></tr></table><p>&lt;script&gt; is text</p><script>alert(1)</script><p># no heading</p><footer>Foot</footer></body></html>';
  const l = await read('api.html', bytes(html)), all = JSON.stringify(l); assert.deepEqual(l.map(s => [s.title, s.heading, s.id]), [['Boats API', 'Boats API', 'boats-api'], ['Boats API', 'Keys', 'auth']]); assert.deepEqual(l[1].blocks[0], { kind: 'code', lang: 'python', text: 'if r.code < 400:\n    print(r)' });
  assert.deepEqual(l[1].blocks.slice(1).map(b => [b.kind, b.text]), [['li', '60 a minute'], ['li', '1000 a day'], ['li', 'Plan · Calls'], ['p', '<script> is text'], ['p', '\u200b# no heading']]); assert.equal(l[0].blocks[0].text, 'Send your key in `X-Key` – always, not in `<b>`.'); assert.ok(!/Menu|Foot|alert/.test(all)); assert.equal(markdownOf(html).title, 'Boats & ports');
});

test('a PDF becomes one section for each heading or page, with its number, and the points of a list stand alone', () => {
  const doc = (t, b, p) => ({ t, b, p }), l = parts('m.pdf', { title: 'Manual', kind: 'pdf', docs: [doc('', 'Cover', 1), doc('Parts', 'The box has: • a kettle • a base', 2), doc('Parts', 'More of it', 2), doc('Safety', '• Hot steam', 3), doc('', 'Loose text', 4), doc('', 'Last page', 5)] });
  assert.deepEqual(l.map(s => [s.heading, s.page, s.blocks.map(b => `${b.kind}:${b.text}`)]), [['Page 1', 1, ['p:Cover']], ['Parts', 2, ['p:The box has:', 'li:a kettle', 'li:a base', 'p:More of it']], ['Safety', 3, ['li:Hot steam']], ['Page 4', 4, ['p:Loose text']], ['Page 5', 5, ['p:Last page']]]); assert.ok(l.every(s => !s.group && s.named === 'Page' && s.title === 'Manual'));
  const long = parts('m.pdf', { title: 'Manual', kind: 'pdf', docs: Array.from({ length: 12 }, (_, i) => doc('One chapter', 'word '.repeat(200) + i, i + 1)) }); assert.ok(long.length >= 4 && long.every(s => s.blocks.length <= 3)); assert.equal(parts('t.pptx', { title: 'Talk', kind: 'pptx', docs: [doc('', 'Hello', 1)] })[0].heading, 'Slide 1');
  assert.equal(new Set(parts('m.pdf', { title: 'M', kind: 'pdf', docs: Array.from({ length: 9 }, (_, i) => doc(`H${i}`, 'text', i)) }).map(s => s.group)).size, 9);
});

test('in a long file one chapter does not answer for another', async () => {
  const text = '# Book\nAbout boats.\n' + Array.from({ length: 30 }, (_, i) => `## Chapter ${i}\n${i === 3 ? 'The anchor weighs ten kilos.' : i === 20 ? 'The mast needs varnish in spring.' : `Text number ${i} of the harbour.`}\n`).join(''), { all } = await readAll([file('book.md', text)], { pause }), f = new Finder(all, EVERYDAY);
  const q = 'anchor varnish', hits = f.search(q, 3); assert.ok(hits.length > 1); assert.equal(f.covers(q, hits).missing.length, 1); const whole = new Finder(all.map(s => ({ ...s, group: undefined })), EVERYDAY); assert.equal(whole.covers(q, whole.search(q)).missing.length, 0); assert.equal(f.search('how heavy is the anchor')[0].section.heading, 'Chapter 3'); assert.ok(chapters(sections([['a.md', KETTLE]])).every(s => !s.group));
});

test('a text that writes fi and ffi as one sign, as many PDFs do, is found by the words that people type', async () => {
  const [s] = await read('kettle.txt', bytes('Clean the \ufb01lter once a month. The o\ufb03ce is closed on Sunday.')); assert.equal(s.blocks[0].text, 'Clean the filter once a month. The office is closed on Sunday.'); const f = new Finder([{ ...s, n: 0 }], EVERYDAY); assert.ok(f.covers('when is the office closed', f.search('when is the office closed')).sure);
});

test('a file that cannot be read is named with its reason, and the others are still there', async () => {
  const told = [], got = await readAll([file('a.md', '# Hello\nThere is text here.'), file('b.pdf', 'no pdf at all'), file('c.txt', '')], { pause, said: (n, of) => told.push([n, of]) }); assert.equal(got.count, 1); assert.deepEqual(got.all.map(s => [s.path, s.n]), [['a.md', 0]]); assert.deepEqual(got.bad.map(x => x.path), ['b.pdf', 'c.txt']); assert.ok(got.bad.every(x => /\.$/.test(x.why))); assert.deepEqual(told, [[1, 3], [2, 3], [3, 3]]);
});

const source = f => fs.readFileSync(new URL(['dom.js', 'alike.js'].includes(f) ? `../assets/lib/${f}` : `../supportbot/${f}`, import.meta.url), 'utf8'), FILES = PARTS.map(f => [f, source(f)]);
test('the saved file: all modules in one script that finds the same as the page', async () => {
  const page = source('take-page.js'); for (const p of PARTS) assert.ok(page.includes(`'${p}': import.meta.resolve('`), `the page knows where ${p} is`);
  const code = bundle(FILES); assert.ok(!/^(?:import|export)\b/m.test(code)); new Function(code); assert.throws(() => bundle([['a.js', "import { x } from './b.js';\n"]]), /a\.js needs b\.js/); assert.throws(() => bundle([['a.js', "import * as x from './b.js';\n"]]), /not understood/);
  const probe = bundle([...FILES.slice(0, -1), ['bot.js', "import { Finder } from './find.js';\nimport { EVERYDAY as MORE } from './everyday.js';\nglobalThis.saved = l => new Finder(l, MORE).search('πόσο κρατάει η εγγύηση')[0].section.heading;"]]); new Function('ResizeObserver', probe)(); const { all } = await readAll([file('p.md', WASHER)], { pause }); assert.equal(globalThis.saved(all), 'Εγγύηση'); delete globalThis.saved;
});

test('the saved file holds the text, may load and send nothing, and no text of a document can end its script', async () => {
  const all = sections([['a.md', '# A\nText with </script><script>alert(1)</script> in `</script>` and <!-- it.\n```html\n</script><b>\n```\n']]).map((s, n) => ({ ...s, n, page: 3, named: 'Page' })), data = { name: 'Ask <b>"us"</b>', lang: 'el', about: 'x', note: '', contact: '', questions: [], everyday: true, sections: slim(all, s => `https://example.com/${s.path}`) };
  const html = pack(data, { code: bundle(FILES), css: 'b{color:red}</style>', legal: 'MIT --> License' }); assert.equal(html.match(/<\/script/g).length, 2); assert.equal(html.match(/<\/style>/g).length, 1); assert.match(html, /<title>Ask &lt;b&gt;&quot;us&quot;&lt;\/b&gt;<\/title>/); assert.match(html, /content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"/); assert.match(html, /<html lang="el">/); assert.match(html, /^<!DOCTYPE html>\n<!--[\s\S]*MIT - License\n-->\n<html/);
  const kept = JSON.parse(/id="docs">([\s\S]*?)<\/script>/.exec(html)[1]); assert.deepEqual(kept, data); assert.equal(kept.sections[0].url, 'https://example.com/a.md'); assert.equal(kept.sections[0].page, 3); assert.equal(slim(all, () => 'blob:https://x/1')[0].url, undefined);
  assert.equal(fileName('Ask FastAPI!'), 'ask-fastapi-bot.html'); assert.equal(fileName('Πλυντήριο'), 'ask-bot.html'); assert.match(inPage('a.html', 'x "y"'), /title="x &quot;y&quot;"/); assert.match(inCorner('a.html', 'x', 'el'), /Ρωτήστε μας/);
});

test('Claude reads the documents of a folder too, names the page, and reads a file again only when it changed', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'supportbot-')); try {
    fs.writeFileSync(path.join(dir, 'readme.md'), '# Harbour\nBoats leave at noon.'); fs.writeFileSync(path.join(dir, 'fees.html'), '<h1>Fees</h1><p>A night in the harbour costs ten coins.</p>'); fs.writeFileSync(path.join(dir, 'broken.pdf'), 'x'); fs.mkdirSync(path.join(dir, 'node_modules')); fs.writeFileSync(path.join(dir, 'node_modules', 'a.html'), '<p>not this</p>');
    const kept = new Map(), got = await pagesOf(dir, kept); assert.deepEqual(got.pages.map(p => p[0]), ['readme.md']); assert.deepEqual(got.more.map(s => s.path), ['fees.html']); assert.deepEqual(got.bad.map(x => x.path), ['broken.pdf']); const before = kept.get('fees.html'); await pagesOf(dir, kept); assert.equal(kept.get('fees.html'), before); fs.writeFileSync(path.join(dir, 'fees.html'), '<h1>Fees</h1><p>A night in the harbour costs twelve coins, more than before.</p>'); assert.match(JSON.stringify((await pagesOf(dir, kept)).more), /twelve/);
    const ask = asker({ folders: named([dir]) }), said = await ask.run('ask_the_docs', { question: 'how much is a night' }); assert.match(said, /twelve coins/); assert.match(said, /2 pages/); assert.match(said, /Not read: broken\.pdf/); assert.match(await ask.run('list_pages', {}), /fees\.html: Fees/);
    const pdf = asker({ folders: [['manuals', async () => ({ pages: [], more: parts('k.pdf', { title: 'Kettle', kind: 'pdf', docs: [{ t: 'Lime', b: 'Use vinegar.', p: 7 }] }) })]] }); assert.match(await pdf.run('ask_the_docs', { question: 'lime' }), /k\.pdf, page 7/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
