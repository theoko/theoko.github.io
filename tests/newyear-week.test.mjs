// What is asked in the week before New Year: the countdown by town, "in all languages", food and customs, the minimum wage that goes up, a refund, a bottle to chill, wishes by name, leftovers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { basicCard } from '../tsearch/basics.js';
import { chores } from '../tsearch/chores.js';
import { clothes } from '../tsearch/clothes.js';
import { countdown } from '../tsearch/countdown.js';
import { handy } from '../tsearch/handy.js';
import { hosting } from '../tsearch/hosting.js';
import { instant } from '../tsearch/instant.js';
import { kitchen } from '../tsearch/kitchen.js';
import { everywhere, lexicon, spellings } from '../tsearch/lexicon.js';
import { newyear } from '../tsearch/newyear.js';
import { PAID, uswage } from '../tsearch/uswage.js';
import { uslimits } from '../tsearch/uslimits.js';
import { wishes } from '../tsearch/wishes.js';
import { yule } from '../tsearch/yule.js';

const DAY = '2026-12-26', all = v => `${v.ask} | ${v.answer} | ${v.lines.join(' ')}`, is = (f, q, re) => { const v = f(q); assert.ok(v, `no answer: ${q}`); assert.match(all(v), re, q); assert.equal(v.el, /[α-ω]/i.test(q), q); if (v.source) assert.match(v.source[1], /^https:\/\//); return v; };

test('how long until midnight or the new year on the clock of another town', () => {
  const at = (q, now = '2026-12-31T20:10Z', mine = 'Europe/Athens') => { const v = countdown(q, Date.parse(now), mine); return v && [v.ask, v.answer, ...v.lines].join(' | '); };
  assert.equal(at('how long until midnight in new york'), 'Until midnight, New York | 8 hours and 50 minutes | On your clock: 7:00 AM on Friday, January 1.');
  assert.match(at('how long until midnight new york'), /8 hours and 50/); assert.match(at('σε πόση ώρα είναι μεσάνυχτα στο Λονδίνο;'), /^Λονδίνο: μέχρι τα μεσάνυχτα \| 3 ώρες και 50 λεπτά/);
  assert.equal(at('πόση ώρα μένει μέχρι να μπει το νέο έτος στην Αθήνα'), 'Αθήνα: μέχρι να μπει το 2027 | 1 ώρα και 50 λεπτά', 'the own clock is not told twice');
  assert.match(at('how long until new year in sydney', '2026-12-26T12:00Z'), /^Until 2027 begins, Sydney \| 5 days and 1 hour /);
  // Sydney is there first. The question is about the year that it is waiting for here, and not about 2028.
  assert.match(at('how long until new year in sydney'), /Until 2027 begins, Sydney \| It is already 2027 there \| On your clock it began at 3:00 PM on Thursday, December 31/); assert.match(at('πόση ώρα μέχρι την πρωτοχρονιά στο Σίδνεϊ'), /Εκεί έχει ήδη 2027/);
  assert.match(at('how long until 2028 in tokyo'), /^Until 2028 begins, Tokyo \| 364 days/); assert.equal(at('how long until 2035 in tokyo'), null);
  for (const q of ['how long until midnight in nowhere land', 'how long until midnight', 'midnight in paris', 'countdown to midnight', '']) assert.equal(at(q), null, q);
});
test('an answer without a page behind it says what it is worked out from', () => {
  const flat = x => [x].flat(9).filter(Boolean).join(' '), card = basicCard({ say: (...x) => flat(x), big: flat, note: (...x) => `NOTE ${flat(x)}`, link: (url, name) => `<${name}>`, dial: flat, cmd: flat }).basic, box = { classList: { add() {} } };
  assert.match(flat(card(countdown('how long until midnight in tokyo', Date.parse('2026-12-26T12:00Z'), 'Europe/Athens'), box)), /3 hours .*NOTE Worked out in your browser/); assert.match(flat(card(countdown('πόση ώρα μένει μέχρι τα μεσάνυχτα στη Νέα Υόρκη', Date.parse('2026-12-26T12:00Z'), 'Europe/Athens'), box)), /NOTE Υπολογίστηκε στον browser σου/);
  assert.match(flat(card(yule('gouri', DAY, 'Europe/Athens'), box)), /NOTE From\s+<Greek Reporter/);
});

test('a word in all languages: which question, how the page is spelled, and one meaning for all lines', () => {
  for (const [q, word] of [['happy new year in all languages', 'happy new year'], ['how do you say thank you in different languages', 'thank you'], ['«ευχαριστώ» σε όλες τις γλώσσες', 'ευχαριστώ'], ['πώς λέγεται η καλή χρονιά σε άλλες γλώσσες', 'καλή χρονιά']]) { const v = lexicon(q); assert.equal(v?.ask, 'every', q); assert.equal(v.word, word, q); }
  for (const q of ['movies in all languages', 'the bible in all languages', 'how many languages are there', 'subtitles in different languages']) assert.notEqual(lexicon(q)?.ask, 'every', q);
  assert.ok(spellings('happy new year').includes('happy New Year')); assert.ok(spellings('i love you').includes('I love you')); assert.ok(spellings('merry christmas').includes('merry Christmas'));
  const T = '==English==\n===Noun===\n{{trans-top|animal}}\n* French: {{t+|fr|blonque|m}}\n* Greek: {{t+|el|μπλονκ|m}}\n* Spanish: {{t+|es|blonco|m}}\n{{trans-bottom}}\n{{trans-top|tool}}\n* German: {{t+|de|Blonk|m}}\n* Greek: {{t+|el|σφυρονκ|n}}\n* French: {{t+|fr|faux}}\n{{trans-bottom}}', pages = new Map([['blonk', T]]), words = v => Object.fromEntries(v.rows.map(([c, l]) => [c, l.map(x => x.w).join()]));
  const a = everywhere('blonk', ['blonk'], pages); assert.equal(a.gloss, 'animal'); assert.deepEqual(words(a), { el: 'μπλονκ', fr: 'blonque', es: 'blonco' });
  assert.deepEqual(words(everywhere('σφυρόνκ', ['blonk'], pages, 'σφυρονκ')), { en: 'blonk', fr: 'faux', de: 'Blonk' }, 'only the meaning that the Greek word has'); assert.equal(everywhere('blonk', ['blonk'], new Map()), null);
});

test('customs, food and the charm of the new year', () => {
  const y = (q, re) => is(x => yule(x, DAY, 'Europe/Athens'), q, re);
  y('black eyed peas new years', /luck/i); y('new year food traditions around the world', /Greece: vasilopita/); y('τι τρώνε οι έλληνες την πρωτοχρονιά', /βασιλόπιτα/i); y('έθιμα θεοφανείων', /σταυρ/i); y('κάλαντα πρωτοχρονιάς', /καλένδες/); y('when do christmas decorations come down', /January 6/);
  y('γούρι 2027', /με τη χρονιά επάνω.*Ρόδι: αφθονία/); y('πρωτοχρονιάτικο γούρι', /Πέταλο/); y('τι συμβολίζει το γούρι', /Ματάκι/); y('gouri', /with the new year written on it/); y('greek lucky charm', /Horseshoe/);
  assert.equal(yule('το γούρι του παππού', DAY, 'Europe/Athens'), null); assert.equal(yule('lucky', DAY, 'Europe/Athens'), null);
});

test('New Year’s Eve in Boston, and the ball from home', () => {
  const n = (q, re) => is(x => newyear(x, DAY, ''), q, re);
  for (const q of ['boston first night 2027', 'first night boston fireworks time', "new year's eve fireworks boston"]) n(q, /First Night.*7 pm over Boston Common, midnight over Boston Harbor/);
  n('πρωτοχρονιά στη Βοστώνη', /19:00.*τα μεσάνυχτα πάνω από το λιμάνι/); for (const q of ['where to watch the ball drop', 'ball drop live stream', 'how to watch the times square ball drop online']) n(q, /TimesSquareNYC\.org, from 6 pm/); n('πού βλέπω την μπάλα της Times Square', /18:00 ώρα Νέας Υόρκης/); n("times square new year's eve performers", /Jessica Vosk/);
  for (const q of ['ball drop live stream', 'boston first night']) assert.equal(newyear(q, '2027-01-02', ''), null, `${q}: over`); for (const q of ['boston', 'ball', 'watch ball', 'first night', 'boston dinner new years eve']) assert.equal(newyear(q, DAY, ''), null, q);
});

test('the states whose minimum wage goes up', () => {
  const up = Object.entries(PAID).filter(([, v]) => v[1] > v[0]), v = uswage('which states raise the minimum wage in 2027', DAY, 'US'); assert.equal(v.answer, `In ${up.length} states`); for (const [k, [was, next]] of up) assert.ok(v.lines.join(' ').includes(`${k} $${next.toFixed(2)}, was $${was.toFixed(2)}`), k);
  for (const q of ['is the minimum wage going up in 2027', 'states raising minimum wage january 1', 'minimum wage increase 2027', 'which states are raising minimum wage']) assert.equal(uswage(q, DAY, 'US')?.answer, v.answer, q);
  assert.equal(uswage('which states raise the minimum wage in 2027', DAY, 'GR').answer, v.answer, 'states are American ones wherever the visitor is'); assert.equal(uswage('ποιες πολιτείες ανεβάζουν τον κατώτατο μισθό το 2027', DAY, 'GR').answer, `Σε ${up.length} πολιτείες`); assert.equal(uswage('αυξάνεται ο κατώτατος μισθός', DAY, 'GR'), null);
  assert.equal(uswage('does minimum wage go up in 2027 california', DAY, 'US').answer, '$17.40 an hour'); assert.match(uswage('minimum wage 2027', DAY, 'US').answer, /7\.25/); assert.notEqual(uswage('is the minimum wage going up', '2027-06-01', 'US')?.answer, v.answer);
});

test('when a federal refund comes', () => {
  const u = (q, home = 'US') => uslimits(q, DAY, home); for (const q of ['irs refund schedule 2027', 'when will i get my tax refund 2027', 'how long does a tax refund take', "where's my refund", 'refund status']) assert.match(all(u(q)), /About 3 weeks.*six weeks or more.*middle of February.*24 hours/, q);
  assert.ok(u('irs refund status', 'GR')); for (const q of ["where's my refund", 'how long does a refund take']) assert.equal(u(q, 'GR'), null, `${q}: not in Greece`); for (const q of ['refund policy', 'amazon refund', 'how long does a refund take from amazon']) assert.equal(u(q), null, q);
});

test('a bottle that has to be cold soon, and one that waits in the freezer', () => {
  for (const q of ['how to chill champagne quickly', 'how to chill wine fast', 'fastest way to chill beer']) is(chores, q, /^Chilling a bottle.*ice, half water and a handful of salt/); for (const q of ['πώς παγώνω γρήγορα τη σαμπάνια', 'πώς κρυώνει γρήγορα το κρασί', 'γρήγορο κρύωμα σαμπάνιας']) is(chores, q, /^Γρήγορο κρύωμα.*αλάτι/);
  for (const q of ['how long to chill champagne in freezer', 'can you put champagne in the freezer', 'how long can wine stay in the freezer']) is(chores, q, /^A bottle in the freezer.*30 minutes, lying down, with a timer.*bursts/); is(chores, 'πόση ώρα να βάλω την μπύρα στην κατάψυξη', /30 λεπτά.*σκάει/);
  for (const q of ['how to chill', 'chill music', 'wine freezer', 'how to get wine', 'πώς κρυώνει ο καιρός']) assert.equal(chores(q), null, q);
});

test('wax on a tablecloth', () => { for (const q of ['how to get wax out of tablecloth', 'how to get candle wax out of a linen tablecloth']) { const v = is(clothes, q, /warm iron/); assert.ok(!/No iron/.test(all(v)), 'the answer does not forbid the iron it asks for'); } is(clothes, 'πώς βγαίνει το κερί από τραπεζομάντηλο', /σίδερο/); assert.equal(clothes('how to get water rings off table'), null); assert.match(all(clothes('how to remove red wine stain')), /No iron and no dryer/); });

test('wishes for somebody by name, with the day of the feast', () => {
  const w = q => wishes(q, DAY); for (const q of ['χρόνια πολλά Βασίλη', 'ευχές για τη γιορτή του Βασίλη', 'χρόνια πολλά βασίλη ευχές']) { const v = is(w, q, /^Ονομαστική γιορτή: Βασίλης \| Χρόνια πολλά! \| Πότε: 1 Ιανουαρίου 2027\./); assert.ok(v); }
  assert.match(w('ευχές για τη γιορτή της Μαρίας').ask, /: Μαρία$/); assert.match(w('χρόνια πολλά Αλέξανδρε').ask, /: Αλέξανδρος$/); assert.match(all(w('happy name day vasilis')), /^A name day: Vasilis .*January 1, 2027/); assert.equal(w('χρόνια πολλά για τη γιορτή σου').ask, 'Ονομαστική γιορτή');
  for (const q of ['χρόνια πολλά', 'χρόνια πολλά μαμά', 'χρόνια πολλά ελλάδα', 'happy name day']) assert.ok(!/: /.test(w(q)?.ask || ''), q); assert.equal(w('ευχές για το νέο έτος').ask, 'Πρωτοχρονιά'); assert.equal(w('ευχές για γάμο').ask, 'Γάμος');
});

test('what is left of the feast', () => {
  for (const q of ['leftover turkey ideas', 'what to do with leftover turkey', 'what can i make with leftover ham', 'leftover turkey']) is(x => hosting(x, DAY), q, /^Turkey and ham after the feast.*3 to 4 days/); for (const q of ['τι να κάνω με τη γαλοπούλα που περίσσεψε', 'ιδέες για το φαγητό που περίσσεψε']) is(x => hosting(x, DAY), q, /Σούπα.*3 έως 4 ημέρες/);
  assert.match(kitchen('πόσο κρατάει το ψητό στο ψυγείο').answer, /3 έως 4/); for (const q of ['the leftovers', 'turkey', 'ham']) assert.equal(hosting(q, DAY), null, q);
});

test('the age in a year, and the animal of a year', () => {
  for (const [q, a] of [['how old will i be in 2027 if i was born in 1990', '36 or 37 years'], ['what age will i be in 2030 if born in 2001', '28 or 29 years'], ['πόσο χρονών θα είμαι το 2027 αν γεννήθηκα το 1990', '36 ή 37 χρονών']]) assert.equal(handy(q, DAY)?.answer, a, q); assert.equal(handy('how old will i be in 1980 if i was born in 1990', DAY), null); assert.equal(handy('i was born in 1990 how old am i', DAY)?.answer, '35 or 36 years');
  for (const q of ['τι ζώδιο είναι το 2027 στο κινέζικο', 'κινέζικο ημερολόγιο 2027']) assert.equal(instant(q, DAY)?.kind, 'sign', q);
});
