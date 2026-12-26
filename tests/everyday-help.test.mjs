// A computer that gives trouble, small jobs at home, what a body needs in a day, a job interview, the way from the airport of Athens, a bank account, a credit score and who made this site.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TROUBLES, pcs } from '../tsearch/pcs.js'; import { JOBS_AT_HOME, house } from '../tsearch/house.js'; import { BODY, body, needs, person, rest } from '../tsearch/body.js'; import { JOBS, career } from '../tsearch/career.js'; import { transfer } from '../tsearch/transfer.js'; import { banking } from '../tsearch/banking.js'; import { owner } from '../tsearch/owner.js';
import { fits, without } from '../tsearch/rows.js'; import { PROJECTS } from '../tsearch/answers.js'; import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-26', whole = a => { assert.ok(a.source[1].startsWith('https://') && [...(a.also || []), ...(a.go || [])].every(p => p[0] && p[1].startsWith('https://')), a.ask); assert.ok(a.answer && a.lines.length && a.lines.every(l => typeof l === 'string' && l && !/undefined|NaN|null/.test(l)), a.ask); assert.ok((a.dial || []).every(([n, w]) => /^[\d ]{3,14}$/.test(n) && !/\(\)/.test(w || '')), a.ask); return a; }
const asks = (f, l, want, ...rest) => { for (const q of l) { const a = f(q, ...rest); assert.ok(a, q); assert.equal(whole(a).ask, want, q); } }, none = (f, l, ...rest) => { for (const q of l) assert.equal(f(q, ...rest), null, q); };

test('a question is taken apart by its ideas, and every word that is left has to be known', () => {
  assert.deepEqual(without('how to fix my tap', ['tap', 'fix']), ['how', 'to', 'my']); assert.equal(without('how to fix my bike', ['tap', 'fix']), null); assert.equal(without('tap', ['tap', 'tap']), null, 'one word cannot be two ideas');
  assert.equal(fits('fix my tap', ['tap', 'fix'], /^my$/), true); assert.equal(fits('fix my beer tap', ['tap', 'fix'], /^my$/), false);
});

test('a computer that gives trouble', () => {
  asks(pcs, ["laptop won't turn on", "why won't my laptop turn on", 'my laptop is not turning on'], 'A laptop that does not turn on'); asks(pcs, ["computer won't boot", "pc won't start"], 'A computer that does not turn on'); asks(pcs, ['το λάπτοπ δεν ανοίγει', 'δεν ανοίγει το λάπτοπ μου'], 'Laptop που δεν ανοίγει'); asks(pcs, ['δεν ανοίγει ο υπολογιστής'], 'Υπολογιστής που δεν ανοίγει');
  for (const q of ["macbook won't turn on", 'laptop not charging', 'laptop overheating', 'no sound on my computer', 'laptop microphone not working', 'blue screen', 'laptop keyboard not working', 'bluetooth not working on laptop', 'printer not printing', 'printer offline', 'connect laptop to tv', 'το λάπτοπ δεν φορτίζει', 'το λάπτοπ ζεσταίνεται', 'δεν έχει ήχο ο υπολογιστής', 'μπλε οθόνη', 'ο εκτυπωτής δεν τυπώνει', 'σύνδεση λάπτοπ με τηλεόραση']) { const a = pcs(q); assert.ok(a, q); whole(a); }
  none(pcs, ['laptop', 'best laptop', 'laptop bag', 'computer', 'blue', 'printer', 'keyboard', 'phone not charging', 'iphone no sound', 'car won\'t start', 'λάπτοπ', 'εκτυπωτής', 'τηλεόραση', 'computer science']);
  // The names in the menus of a Greek Windows, as Microsoft writes them.
  assert.match(pcs('σύνδεση λάπτοπ με τηλεόραση').lines.join(' ') + pcs('σύνδεση λάπτοπ με τηλεόραση').answer, /Δημιουργία αντιγράφου/);
  for (const [want, l] of Object.entries({ 'A computer that restarts or shuts down by itself': ['computer keeps restarting', 'laptop keeps shutting down', 'why does my pc randomly restart', 'my computer turns off by itself'], 'A laptop battery that lasts longer': ['laptop battery draining fast', 'how to make laptop battery last longer'], 'A USB stick or device that the computer does not see': ['usb not recognized', 'flash drive not showing up', 'usb device not recognized'], 'A screen that flickers in Windows': ['screen flickering', 'laptop screen flickering'], 'A camera that does not work in Windows': ['webcam not working', 'camera not working on laptop'], 'An app that closes by itself or does not open': ['app keeps crashing', 'apps keep crashing on my phone'], 'A forgotten password': ['forgot my password', 'reset password'] })) asks(pcs, l, want);
  for (const [want, l] of Object.entries({ 'Υπολογιστής που κλείνει ή κάνει επανεκκίνηση μόνος του': ['ο υπολογιστής κάνει συνέχεια επανεκκίνηση', 'το λάπτοπ κλείνει μόνο του'], 'Μπαταρία laptop που κρατά περισσότερο': ['η μπαταρία του λάπτοπ τελειώνει γρήγορα'], 'USB που δεν το βλέπει ο υπολογιστής': ['δεν αναγνωρίζει το usb'], 'Οθόνη που τρεμοπαίζει στα Windows': ['η οθόνη του λάπτοπ τρεμοπαίζει'], 'Κάμερα που δεν δουλεύει στα Windows': ['δεν δουλεύει η κάμερα στο λάπτοπ'], 'Εφαρμογή που κλείνει μόνη της ή δεν ανοίγει': ['η εφαρμογή κλείνει μόνη της'], 'Ξεχασμένος κωδικός': ['ξέχασα τον κωδικό μου', 'ξέχασα τον κωδικό πρόσβασης'] })) asks(pcs, l, want);
  // To restart it is another question, and the password of a thing with a name has its own answer.
  none(pcs, ['restart computer', 'how to restart a laptop', 'turn off computer', 'usb', 'usb c', 'webcam', 'app', 'app store', 'password', 'strong password', 'forgot wifi password', 'forgot laptop password', 'forgot instagram password', 'ξέχασα τον κωδικό του iphone', 'battery', 'screen', 'apps']);
  const is = q => instant(q, DAY)?.ask; assert.equal(is('forgot wifi password'), 'Your Wi-Fi password'); assert.equal(is('ξέχασα τον κωδικό του iphone'), 'Ξέχασα τον κωδικό του iPhone'); assert.equal(is('forgot outlook password'), 'Forgotten Microsoft, Outlook or Hotmail password'); assert.equal(is('why is my iphone slow'), 'A slow iPhone'); assert.equal(is('slow phone'), 'A slow phone'); assert.equal(is('restart computer'), 'Restarting a Windows PC');
});

test('small jobs at home', () => {
  asks(house, ['how to fix a dripping tap', 'leaking tap', 'leaky faucet', 'kitchen tap leaking what to do'], 'A dripping tap'); asks(house, ['στάζει η βρύση', 'στάζει η βρύση τι κάνω', 'πώς αλλάζω λαστιχάκι βρύσης'], 'Βρύση που στάζει'); asks(house, ['how to paint a wall', 'how to paint a room'], 'How to paint a wall'); asks(house, ['πώς βάφω έναν τοίχο'], 'Πώς βάφω έναν τοίχο');
  asks(house, ['how to hang a picture', 'how to hang a heavy mirror', 'how to hang a picture on drywall'], 'How to hang a picture'); asks(house, ['πώς κρεμάω έναν πίνακα'], 'Πώς κρεμάω έναν πίνακα'); asks(house, ['how to open a bottle of wine'], 'How to open a bottle of wine'); asks(house, ['how to open wine without a corkscrew', 'wine no corkscrew'], 'Wine without a corkscrew'); asks(house, ['πώς ανοίγω κρασί χωρίς ανοιχτήρι'], 'Κρασί χωρίς ανοιχτήρι');
  asks(house, ['how to change a light bulb', 'replace light bulb'], 'Changing a light bulb'); asks(house, ['πώς αλλάζω λάμπα'], 'Πώς αλλάζω μια λάμπα'); asks(house, ['squeaky door', 'how to fix a squeaky door hinge', 'my door squeaks'], 'A door that squeaks'); asks(house, ['η πόρτα τρίζει'], 'Πόρτα που τρίζει'); asks(house, ['how to put up a shelf', 'how to hang shelves on drywall'], 'Putting up a shelf'); asks(house, ['πώς βάζω ράφι στον τοίχο'], 'Πώς βάζω ένα ράφι στον τοίχο');
  none(house, ['light bulb', 'who invented the light bulb', 'how many people to change a light bulb', 'door', 'shelf', 'shelf life', 'ice shelf', 'λάμπα', 'ράφι', 'the doors', 'change of address']);
  none(house, ['tap', 'tap water', 'paint', 'paint it black', 'how to paint', 'wine', 'picture', 'rice', 'rice cooker', 'how much is rice', 'hang in there', 'leaking', 'water', 'βρύση', 'μπογιά', 'ρύζι', 'κρασί', 'paint the town red', 'paint shop', 'paint for 1000000 m2']);
});

test('rice and water', () => {
  const says = q => { const a = whole(house(q)); return `${a.ask}: ${a.answer}`; };
  assert.equal(says('rice to water ratio'), 'White rice: 2 cups of water for 1 of rice, 15 to 18 minutes'); assert.equal(says('how long to boil brown rice'), 'Brown rice: 2¼ cups of water for 1 of rice, 40 to 45 minutes'); assert.equal(says('how much water for short grain rice'), 'Short-grain rice: 1¼ cups of water for 1 of rice, 15 to 18 minutes');
  assert.equal(says('αναλογία ρύζι νερό'), 'Άσπρο ρύζι: 2 φλιτζάνια νερό για 1 ρύζι, 15 έως 18 λεπτά'); assert.equal(says('πόσο νερό θέλει το ρύζι μπασμάτι'), 'Ρύζι μπασμάτι: 2 φλιτζάνια νερό για 1 ρύζι, 15 έως 18 λεπτά');
});

test('paint for an area or a room', () => {
  // With a size room.js works it out, and what it says fits what this card says: 40 m² twice, 12 m² to the litre.
  none(house, ['paint for 40 m²', 'how much paint for a room 4 x 5', 'μπογιά για 40 τετραγωνικά', 'tiles 30x60 for 12 m2', 'wallpaper for 20 m2']); assert.equal(instant('paint for 40 m²', DAY).answer, 'about 7 litres'); assert.equal(instant('how much paint for a room 4.5 x 5', DAY).answer, 'about 8 litres');
  assert.equal(whole(house('how much paint do i need')).answer, '1 litre covers 12 to 14 m², once'); assert.equal(whole(house('πόση μπογιά χρειάζομαι')).el, true);
  asks(house, ['how many tiles do i need', 'tile calculator'], 'How many tiles to buy'); asks(house, ['πόσα πλακάκια χρειάζομαι'], 'Πόσα πλακάκια χρειάζονται'); asks(house, ['how much wallpaper do i need', 'wallpaper calculator', 'how many rolls of wallpaper do i need'], 'How much wallpaper to buy'); asks(house, ['πόση ταπετσαρία χρειάζομαι'], 'Πόση ταπετσαρία χρειάζεται'); none(house, ['tiles', 'wallpaper', 'wallpaper for iphone', '4k wallpaper', 'how many tiles in scrabble', 'πλακάκια μπάνιου']);
});

test('what a body needs in a day', () => {
  assert.deepEqual(person('woman 35 years 65 kg 168 cm'), { kg: 65, cm: 168, age: 35, sex: 'w' }); assert.deepEqual(person('80 κιλα 180 εκ 35 ετων'), { kg: 80, cm: 180, age: 35 });
  // By hand for a man of 40 with 80 kg and 180 cm: 799.2 + 1125 - 196.8 + 5, and 753.07 - 433.2 + 1170 + 1128.
  const man = { kg: 80, cm: 180, age: 40, sex: 'm' }; assert.equal(Math.round(rest(man) * 10) / 10, 1732.4); assert.deepEqual(needs(man).map(Math.round), [2618, 2837, 3018, 3388]);
  // And for a woman of 30 with 60 kg and 165 cm: 584.9 - 210.3 + 943.8 + 702.6.
  assert.deepEqual(needs({ kg: 60, cm: 165, age: 30, sex: 'w' }).map(Math.round), [2021, 2183, 2319, 2552]);
  const a = whole(body('calories man 40 years 80 kg 180 cm')); assert.equal(a.ask, 'A man, 40 years, 80 kg, 180 cm'); assert.equal(a.answer, 'About 2,620 kcal a day'); assert.equal(a.lines[1], 'Lying still: 1,730.'); assert.match(a.lines[2], /2,840\..* 3,020\./);
  assert.equal(whole(body('θερμίδες άντρας 40 ετών 80 κιλά 1,80')).answer, 'Περίπου 2.620 kcal την ημέρα'); assert.equal(whole(body('bmr man 40 years 80 kg 180 cm')).answer, 'About 1,730 kcal a day at rest'); assert.match(whole(body('80 kg 180 cm 40 years calories')).answer, /\(woman\), 2,620 \(man\) kcal a day/);
  assert.equal(whole(body('tdee male 30 years 180 lbs 5\'11"')).ask, 'A man, 30 years, 82 kg, 180 cm');
  asks(body, ['how many calories do i need', 'how many calories should i eat a day', 'daily calorie intake', 'tdee calculator'], 'Calories in a day for an adult'); asks(body, ['πόσες θερμίδες χρειάζομαι την ημέρα'], 'Θερμίδες την ημέρα για έναν ενήλικα');
  // 70 kg by 0.83, 1.4 and 2 g.
  const p = whole(body('protein for 70 kg')); assert.equal(p.answer, '58 g'); assert.match(p.lines[1], /98 to 140 g/); assert.equal(whole(body('πρωτεΐνη για μυϊκή μάζα 80 κιλά')).answer, '112 έως 160 g'); assert.equal(whole(body('how much protein do i need')).answer, '0.83 g for every kilo you weigh'); assert.equal(whole(body('how much protein to build muscle')).answer, '1.4 to 2 g for every kilo you weigh');
  // What is in a food is told by its own card. Children and diets are for a doctor.
  none(body, ['calories', 'protein', 'how many calories in turkey', 'calories in wine', 'calories in a glass of beer', 'protein in eggs', 'calories 12 years old', 'how many calories for a child 8 years', 'how many calories to lose weight', 'calorie deficit', 'πόσες θερμίδες για να χάσω κιλά', 'protein shake', 'θερμίδες μπύρα']); assert.equal(instant('how many calories in turkey', DAY).kind, 'food'); assert.equal(instant('calories in wine', DAY).kind, 'food');
});

test('exercise, rest, smoking and a drink with antibiotics', () => {
  asks(body, ['how to plank', 'how long should i hold a plank'], 'How to do a plank'); asks(body, ['breathing exercises', 'breathing exercise for anxiety'], 'A breathing exercise that calms'); asks(body, ['ασκήσεις αναπνοής για άγχος'], 'Άσκηση αναπνοής για ηρεμία'); asks(body, ['how to meditate'], 'How to meditate'); asks(body, ['διαλογισμός για αρχάριους'], 'Πώς γίνεται ο διαλογισμός');
  asks(body, ['how to quit smoking', 'quit smoking', 'how to stop smoking'], 'How to stop smoking'); asks(body, ['πώς να κόψω το κάπνισμα', 'διακοπή καπνίσματος', 'θέλω να κόψω το τσιγάρο'], 'Πώς κόβεται το κάπνισμα'); assert.deepEqual(body('διακοπή καπνίσματος').dial.map(x => x[0]), ['1566']); assert.equal(body('quit smoking').dial.length, 2);
  asks(body, ['antibiotics and alcohol', 'can you drink alcohol on antibiotics', 'can i drink wine while taking antibiotics'], 'Antibiotics and alcohol'); asks(body, ['μπορώ να πιω με αντιβίωση'], 'Αντιβίωση και αλκοόλ'); asks(body, ['how many steps a day'], 'Steps in a day'); asks(body, ['πόσα βήματα την ημέρα'], 'Βήματα την ημέρα');
  none(body, ['wooden plank', 'meditation', 'steps', 'antibiotics', 'alcohol', 'smoking', 'smoking area', 'βήματα', 'κάπνισμα', 'the 39 steps', 'breathing']); assert.match(String(instant('how many steps in a mile', DAY).ask), /mile/);
});

test('a job interview and a raise', () => {
  asks(career, ['my first job interview', 'how to prepare for a job interview', 'interview tips', 'online interview tips'], 'Getting ready for a job interview', 'US'); asks(career, ['συνέντευξη για δουλειά', 'προετοιμασία συνέντευξης'], 'Προετοιμασία για συνέντευξη δουλειάς', 'GR'); asks(career, ['job interview questions', 'why should we hire you', 'what are your weaknesses', 'tell me about yourself', 'common interview questions and answers'], 'Usual questions in a job interview', 'US'); asks(career, ['ερωτήσεις συνέντευξης', 'γιατί να σε προσλάβουμε'], 'Συνηθισμένες ερωτήσεις σε συνέντευξη δουλειάς', 'GR');
  asks(career, ['star method', 'star interview method'], 'The STAR method', 'US'); asks(career, ['how to ask for a raise', 'how to ask my boss for a pay rise', 'how to negotiate salary'], 'How to ask for a raise', 'US'); asks(career, ['πώς ζητάω αύξηση', 'πώς να ζητήσω αύξηση μισθού'], 'Πώς ζητάω αύξηση', 'GR');
  none(career, ['interview', 'job interview', 'interview with the vampire', 'star', 'star wars', 'raise', 'how to raise a dog', 'job', 'συνέντευξη', 'συνέντευξη πρωθυπουργού', 'αύξηση', 'αύξηση μισθού'], 'GR'); assert.equal(instant('how to prepare for a job interview', DAY).kind, 'basic', 'and it is no recipe');
});

test('between the airport of Athens, the centre and the port', () => {
  asks(transfer, ['athens airport to piraeus', 'how to get from athens airport to piraeus port', 'piraeus to athens airport', 'x96 bus'], 'Between Athens airport and Piraeus', 'US'); asks(transfer, ['athens airport to city center', 'how to get from athens airport to syntagma', 'x95'], 'Between Athens airport and the centre', 'US'); asks(transfer, ['αεροδρόμιο Πειραιάς', 'πώς πάω από το αεροδρόμιο στο λιμάνι', 'λεωφορείο Χ96'], 'Από το αεροδρόμιο της Αθήνας στον Πειραιά', 'GR'); asks(transfer, ['από Σύνταγμα στο αεροδρόμιο', 'πώς πάω από το αεροδρόμιο στο κέντρο της Αθήνας'], 'Από το αεροδρόμιο της Αθήνας στο κέντρο', 'GR');
  none(transfer, ['airport', 'athens airport', 'piraeus', 'port', 'heathrow to london', 'athens to piraeus', 'αεροδρόμιο Θεσσαλονίκης κέντρο', 'taxi from athens airport to piraeus', 'olympiacos piraeus', 'airport to city center'], 'US'); assert.ok(transfer('airport to city center', 'GR'));
  // The fares are the ones that the card about tickets names.
  const fare = q => instant(q, DAY).answer; assert.equal(fare('εισιτήριο μετρό αεροδρόμιο'), '9 €'); assert.match(transfer('αεροδρόμιο πειραιάς', 'GR').answer, /9 €$/); assert.match(fare('taxi from athens airport to city center'), /€50/); assert.match(transfer('athens airport to city center', 'US').answer, /€9.*€5\.50.*€50/);
});

test('a bank account, Tiresias and a credit score', () => {
  asks(banking, ['how to open a bank account in greece', 'open a bank account in greece as a foreigner'], 'Opening a bank account in Greece', 'US'); asks(banking, ['άνοιγμα τραπεζικού λογαριασμού', 'τι χρειάζεται για να ανοίξω λογαριασμό σε τράπεζα', 'δικαιολογητικά για άνοιγμα λογαριασμού'], 'Άνοιγμα λογαριασμού σε τράπεζα', 'GR'); asks(banking, ['Τειρεσίας', 'πώς βλέπω αν είμαι στον Τειρεσία'], 'Τι έχει ο Τειρεσίας για σένα', 'GR');
  const is = (q, home) => { const a = whole(banking(q, home)); return `${a.ask}: ${a.answer}`; };
  assert.equal(is('what is a good credit score', 'US'), 'A good credit score (FICO): 670 or more'); assert.equal(is('what is a good credit score', 'GB'), 'A good credit score (Experian): 861 or more'); assert.equal(is('what is a good credit score uk', 'US'), 'A good credit score (Experian): 861 or more');
  // The edges of the bands.
  for (const [n, name] of [[300, 'Poor'], [579, 'Poor'], [580, 'Fair'], [669, 'Fair'], [670, 'Good'], [739, 'Good'], [740, 'Very good'], [799, 'Very good'], [800, 'Exceptional'], [850, 'Exceptional']]) assert.equal(banking(`credit score ${n}`, 'US').answer, name, n); for (const [n, name] of [[640, 'Low'], [641, 'Fair'], [861, 'Good'], [1001, 'Very good'], [1121, 'Excellent'], [1250, 'Excellent']]) assert.equal(banking(`experian score ${n}`, 'US').answer, name, n);
  assert.ok(banking('credit score 720', 'US').lines.includes('20 points more would be very good.')); asks(banking, ['how to improve my credit score', 'how to raise my credit score'], 'A better credit score', 'US');
  none(banking, ['credit', 'credit score', 'credit rating', 'credit score in the united states', 'credit card', 'score', 'credit score 200', 'credit score 1300', 'bank', 'bank account', 'open an account', 'how to open a bank account', 'credit suisse', 'tiresias', 'άνοιγμα λογαριασμού', 'λογαριασμός ΔΕΗ', 'credit score of italy'], 'US');
});

test('who made this site, and what is on it', () => {
  const name = /<title>[^<]*?— ([^<]+)<\/title>/.exec(fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'))[1].trim();
  asks(owner, ['who made this site', 'who built tsearch', 'who is behind this website'], 'Who made this site'); asks(owner, ['ποιος έφτιαξε αυτό το site', 'ποιος έφτιαξε το tsearch'], 'Ποιος έφτιαξε αυτό το site'); assert.equal(owner('who made this site').answer, name, 'as the home page has it');
  const a = whole(owner('projects on this site')); assert.equal(a.go.length, PROJECTS.length); assert.equal(a.answer, `${PROJECTS.length} projects, all open here`); for (const [, url] of a.go) assert.ok(fs.existsSync(new URL('..' + new URL(url).pathname + 'index.html', import.meta.url)), url); asks(owner, ['τα projects του site', 'τα projects αυτού του site'], 'Τα projects σε αυτό το site');
  none(owner, ['who are you', 'theodore', 'theodore roosevelt', 'who is theodore', 'who made this', 'projects', 'site', 'who made this cake', 'who owns this house', 'ποιος έφτιαξε το ίντερνετ', 'science projects']);
});

test('the new answers in both languages: no text is missing, and none stands in the wrong one', () => {
  const greek = /[α-ωά-ώ]/i, pair = (p, at) => { assert.equal(p.length, 2, at); assert.ok(p[0] && p[1], at); assert.ok(!greek.test(p[0]), `${at}: ${p[0]}`); assert.ok(greek.test(p[1]) || /^[^\p{Ll}]*$/u.test(p[1]), `${at}: ${p[1]}`); };
  for (const [name, set] of Object.entries({ TROUBLES, JOBS_AT_HOME, BODY, JOBS })) for (const [key, x] of Object.entries(set)) { pair(x.ask, `${name}.${key}`); if (x.answer) pair(x.answer, `${name}.${key}`); for (const p of [...(x.steps || []), ...(x.lines || [])]) pair(p, `${name}.${key}`); for (const p of x.from) assert.ok(p[1].startsWith('https://'), p[1]); }
});
