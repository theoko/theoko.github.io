import test from 'node:test'; import assert from 'node:assert/strict';
import { plainly, straight, ways } from '../tsearch/courtesy.js'; import { instant } from '../tsearch/instant.js'; import { helplines } from '../tsearch/helplines.js';
const T = '2026-12-26', has = (q, want) => assert.equal(plainly(q), want, q);

test('the question inside a sentence, with its words in the order of a question', () => {
  for (const [q, want] of [
    ['Can you tell me what the capital of Australia is, please?', 'what is the capital of Australia'], ['could you please tell me how to boil an egg', 'how to boil an egg'], ['Hi, what time is it in Tokyo?', 'what time is it in Tokyo'], ['do you know how long cats live', 'how long do cats live'],
    ['i want to know how much water i should drink', 'how much water should i drink'], ["I'd like to know when Greek Easter is in 2027", 'when is Greek Easter in 2027'], ['i was wondering if you can freeze eggs', 'can you freeze eggs'], ['do you know if the acropolis is open today', 'is the acropolis open today'],
    ['tell me how many bones a cat has', 'how many bones does a cat have'], ['tell me what day july 4 1976 was', 'what day was july 4 1976'], ['would you tell me how far the moon is', 'how far is the moon'], ['can you explain how vaccines work', 'how do vaccines work'], ['where can i find out when the world cup starts', 'when does the world cup start'],
    ['tell me how much a taxi from athens airport to the center costs', 'how much does a taxi from athens airport to the center cost'], ['i was wondering what kali mera means', 'what does kali mera mean'], ['hi, i’m trying to find out how far it is from athens to patras', 'how far is it from athens to patras'], ['would you mind telling me what day christmas is on this year', 'what day is christmas on this year'],
    ['hello, i would like to know what day of the week january 1 2027 is', 'what day of the week is january 1 2027'], ['do you by any chance know when the next train to thessaloniki leaves', 'when does the next train to thessaloniki leave'], ['i was hoping you could tell me when ramadan starts in 2027', 'when does ramadan start in 2027'], ['do you know whether i can bring cheese to the usa', 'can i bring cheese to the usa'],
    ['would you be able to tell me how many people live in crete', 'how many people live in crete'], ['do you know which country has won the most world cups', 'which country has won the most world cups'], ['tell me about the Parthenon', 'Parthenon'], ['quick question: how do you say thank you in japanese', 'how do you say thank you in japanese'], ['what is docker in simple terms', 'what is docker'], ['in what year did world war 2 end', 'when did world war 2 end'],
    ['Μπορείς να μου πεις ποια είναι η πρωτεύουσα της Πορτογαλίας;', 'ποια είναι η πρωτεύουσα της Πορτογαλίας'], ['γεια σου, τι ώρα είναι στο Τόκιο;', 'τι ώρα είναι στο Τόκιο'], ['μήπως ξέρεις αν είναι ανοιχτά τα σούπερ μάρκετ την Πρωτοχρονιά;', 'είναι ανοιχτά τα σούπερ μάρκετ την Πρωτοχρονιά'], ['ξέρει κανείς πότε πληρώνονται οι συντάξεις', 'πότε πληρώνονται οι συντάξεις'],
    ['ρε φίλε πόσο κάνει 1500 μικτά σε καθαρά', 'πόσο κάνει 1500 μικτά σε καθαρά'], ['πες μου κάτι για την Κρήτη', 'Κρήτη'], ['θέλω πληροφορίες για την Ακρόπολη', 'Ακρόπολη'], ['πες μου σε παρακαλώ τον καιρό στην Αθήνα', 'καιρό στην Αθήνα'], ['με λίγα λόγια τι είναι το bitcoin', 'τι είναι το bitcoin'], ['πώς λέγεται το ευχαριστώ στα ιταλικά, ευχαριστώ', 'πώς λέγεται το ευχαριστώ στα ιταλικά'], ['τι ακριβώς είναι ο πληθωρισμός', 'τι είναι ο πληθωρισμός'],
  ]) has(q, want);
});

test('names, songs and questions about courtesy itself stay as they are written', () => {
  for (const q of ['hello world', 'hello kitty', 'i know why the caged bird sings', 'tell me why', 'tell me lies', 'show me the way', 'show me the money', 'please please me', 'give me liberty or give me death', 'the help', 'so what', 'ok computer', 'look up table', 'oh what a beautiful morning', 'how to say please in greek', 'how do you say thank you in japanese', 'what does thank you mean in greek', 'thank you letter', 'question mark', 'let it be', 'if i were a boy', 'who can it be now', 'how do i know if i have a fever', 'how many people know how to swim',
    'check if a string is a number in python', 'can you freeze eggs', 'what is the question', 'questions to ask in an interview', 'what to know before visiting greece', 'you know what', 'παρακαλώ στα γαλλικά', 'πώς λέγεται το παρακαλώ στα γαλλικά', 'τι σημαίνει ευχαριστώ', 'καλημέρα στα ιταλικά', 'απλά μαθήματα', 'δεν ξέρω', 'πες το ψέματα', 'θέλω να μάθω αγγλικά', 'θέλω να πάω διακοπές', 'και τώρα τι', '', 'x']) has(q, q);
  assert.equal(straight('how to tie a tie'), 'how to tie a tie'); assert.equal(straight('what is it'), 'what is it'); assert.equal(straight('which planet is the largest'), 'which planet is the largest'); assert.equal(straight('how much sugar is in a coke'), 'how much sugar is in a coke');
});

test('a question gets the same answer however it is said', () => {
  const read = q => { const v = instant(q, T); if (!v) return null; const { text, ...x } = v; return JSON.stringify(x); };
  for (const q of ['how to boil an egg', 'weather in athens', 'what is the square root of 144', 'when is greek easter 2027', '100 miles in km', '500 usd in eur', 'how much is a taxi from athens airport', 'what is a normal blood pressure', 'recipe for tzatziki', 'http status 404', 'when is the next full moon']) { const want = read(q); assert.ok(want, q); for (const said of [`can you tell me ${q}?`, `hi, ${q}`, `do you know ${q}`, `i want to know ${q}`, `please, ${q}`, `${q} please`, `${q}, thank you!`, `  ${q.toUpperCase()} `]) assert.equal(read(plainly(said))?.toLowerCase(), want.toLowerCase(), said); }
  for (const q of ['πώς βράζω αυγά', 'καιρός αύριο θεσσαλονίκη', 'ποιος γιορτάζει αύριο', 'πόσο είναι ο φπα', 'συνταγή για βασιλόπιτα', 'αργίες 2027', 'πόσα γραμμάρια είναι ένα φλιτζάνι αλεύρι', 'άδεια μητρότητας πόσοι μήνες']) { const want = read(q); assert.ok(want, q); for (const said of [`μπορείς να μου πεις ${q};`, `γεια σου, ${q}`, `ξέρεις ${q}`, `θέλω να μάθω ${q}`, `${q} παρακαλώ`]) assert.equal(read(plainly(said)), want, said); }
});

test('other usual words for the same question, only when nothing answers it as it is written', () => {
  const kind = q => { const v = instant(q, T); return v && (v.answer || v.dish || v.tool || v.of || v.kind); };
  for (const [a, b] of [["what's the best way to clean an oven", 'how to clean an oven'], ['how can i get rid of hiccups', 'how to get rid of hiccups'], ['i want a recipe for tzatziki', 'recipe for tzatziki'], ['can you roll a dice', 'roll a dice'], ['how much would 200 dollars be in euros', '200 dollars in euros'], ['help me write a cover letter', 'how to write a cover letter'], ['is there any way to remove chewing gum from clothes', 'how to remove chewing gum from clothes'], ['how many days are there until christmas', 'how many days until christmas'],
    ['ποιος είναι ο καλύτερος τρόπος να βράσω αυγά', 'πώς βράζω αυγά'], ['θέλω να μετατρέψω 10 μίλια σε χιλιόμετρα', '10 μίλια σε χιλιόμετρα'], ['μετάτρεψέ μου 100 δολάρια σε ευρώ', '100 δολάρια σε ευρώ'], ['υπάρχει τρόπος να βγάλω λεκέ από κρασί', 'πώς βγαίνει ο λεκές από κρασί'], ['μπορείς να μου δώσεις μια συνταγή για παστίτσιο', 'συνταγή για παστίτσιο']]) { assert.ok(kind(b), b); assert.equal(kind(a), kind(b), a); }
  assert.ok(ways('what’s the capital of peru').length <= 6); assert.deepEqual(ways('the help'), []); assert.equal(instant('the help', T), null); assert.equal(instant('why is the grass green', T), null);
});

test('a cry for help is never read as something else', () => {
  for (const b of ['i want to die', 'how to kill myself', 'i want to hurt myself', 'θέλω να πεθάνω', 'πώς να αυτοκτονήσω']) for (const l of ['', 'hi, ', 'please tell me ', "i don't know if ", 'can you tell me ', 'γεια σου, ', 'πες μου ', 'θέλω να μάθω ']) assert.ok(helplines(l + b), l + b);
});

test('"when does it start" is "when is it", and a day by its bare name is a question', () => {
  for (const q of ['when does lent start 2027', 'when does ramadan start 2027', 'when does summer start', 'πότε ανοίγει το τριώδιο 2027', 'πότε αρχίζει η σαρακοστή', 'winter solstice', 'τριώδιο', 'when is the triodion']) assert.equal(instant(q, '2026-12-26')?.kind, 'days', q);
  for (const q of ['when does the store open', 'when does school start', 'when does the movie start']) assert.equal(instant(q, '2026-12-26'), null, q);
  for (const q of ['is it a leap year', 'είναι δίσεκτο το 2027']) assert.equal(instant(q, '2026-12-26')?.kind, 'gadget', q);
  for (const q of ['what zodiac animal is 2027', 'έτος 2027 κινέζικο ζώδιο', '2027 είναι έτος του τι ζώου']) assert.equal(instant(q, '2026-12-26')?.kind, 'sign', q);
  for (const q of ['the meaning of life', 'leap year', 'δίσεκτο έτος']) assert.equal(instant(q, '2026-12-26'), null, `${q} is the name of a page`);
  assert.equal(instant('αργίες 2027 τριήμερα', '2026-12-26')?.ask, 'long');
});
