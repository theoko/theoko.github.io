import test from 'node:test';
import assert from 'node:assert/strict';
import { AID, ILLS, unwell } from '../tsearch/unwell.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', asks = l => { for (const [q, want] of l) assert.equal(unwell(q)?.ask ?? null, want, q); };

test('signs of an illness, in both languages', () => {
  asks([['heart attack symptoms', 'Signs of a heart attack'], ['what are the symptoms of covid?', 'Signs of COVID-19'], ['signs of a stroke', 'Signs of a stroke'], ['early symptoms of diabetes', 'Signs of type 2 diabetes'], ['do I have the flu', 'Signs of the flu'], ['how do I know if I have appendicitis', 'Signs of appendicitis'], ['concussion symptoms', 'Danger after a blow to the head'], ['dehydration in babies symptoms', 'Signs of dehydration'],
    ['συμπτώματα γρίπης', 'Συμπτώματα: γρίπη'], ['Ποια είναι τα συμπτώματα του διαβήτη;', 'Συμπτώματα: διαβήτης τύπου 2'], ['εγκεφαλικό συμπτώματα', 'Συμπτώματα: εγκεφαλικό'], ['πώς καταλαβαίνω αν έχω κορονοϊό', 'Συμπτώματα: κορονοϊός (COVID-19)'], ['συμπτώματα θερμοπληξίας', 'Συμπτώματα: θερμική εξάντληση και θερμοπληξία'], ['μήπως έχω σκωληκοειδίτιδα', 'Συμπτώματα: σκωληκοειδίτιδα']]);
  asks(['stroke', 'flu', 'what is a stroke', 'symptoms', 'symptoms of love', 'cold', 'cold weather', 'type 1 diabetes symptoms', 'heart attack symptoms in dogs', 'heart attack symptoms in children', 'γρίπη', 'έχω γρίπη', 'γρίπη των πτηνών συμπτώματα', 'σημάδια των καιρών', 'signs of the zodiac'].map(q => [q, null]));
});

test('where minutes count the number to call is the answer', () => {
  for (const q of ['heart attack symptoms', 'stroke what to do', 'sepsis symptoms', 'meningitis symptoms', 'anaphylaxis symptoms', 'how to do cpr', 'baby cpr', 'electric shock what to do', 'how to stop bleeding', 'swallowed bleach']) { const a = unwell(q); assert.equal(a.answer, 'Call 112 at once, in the US 911', q); assert.ok(a.lines.some(l => /999/.test(l || '')), q); }
  for (const q of ['συμπτώματα εμφράγματος', 'τι κάνω αν κάποιος πάθει εγκεφαλικό', 'πώς κάνω ΚΑΡΠΑ', 'ηλεκτροπληξία', 'το παιδί ήπιε χλωρίνη τι κάνω']) { const a = unwell(q); assert.equal(a.answer, 'Κάλεσε αμέσως το 112', q); assert.ok(a.lines.some(l => /166/.test(l || '')), q); }
  assert.ok(unwell('heart attack symptoms in women').lines.some(l => /^Women/.test(l || ''))); assert.ok(!unwell('heart attack symptoms').lines.some(l => /^Women/.test(l || '')));
  assert.match(unwell('head injury what to do').answer, /^Call an ambulance/);
});

test('how long it lasts, how long others can get it, what helps', () => {
  asks([['how long does a cold last', 'How long it lasts: a cold'], ['πόσο κρατάει η γρίπη', 'Πόσο κρατάει: γρίπη'], ['how long is covid contagious', 'How long others can get it: COVID-19'], ['πόσες μέρες κολλάει η ανεμοβλογιά', 'Πόσο κολλάει: ανεμοβλογιά'], ['how to get rid of a cold', 'What to do: a cold'], ['flu treatment', 'What to do: the flu'], ['καούρα τι κάνω', 'Τι κάνεις: καούρα και παλινδρόμηση'], ['cold vs flu', 'A cold or the flu?'], ['κρυολόγημα ή γρίπη;', 'Κρυολόγημα ή γρίπη;'], ['covid or flu', 'COVID-19 or the flu?'], ['κορονοϊός ή γρίπη', 'Κορονοϊός ή γρίπη;']]);
  asks(['how long does paint last', 'how long is a stroke', 'how long does diabetes last', 'cold and hot', 'covid and flu vaccine', 'cold treatment for kids', 'how to treat acne', 'is anger contagious'].map(q => [q, null]));
  assert.equal(unwell('how long does a cold last').answer, '1 to 2 weeks');
});

test('first aid, with other steps for a baby and a child', () => {
  asks([['choking', 'Choking, an adult'], ['what to do if a baby is choking', 'Choking, a baby under 1'], ['my child is choking', 'Choking, a child'], ['πνίγεται το μωρό', 'Πνιγμονή, σε μωρό κάτω του 1 έτους'], ['το παιδί πνίγεται τι κάνω', 'Πνιγμονή, σε παιδί'], ['cpr for infants', 'CPR for a baby under 1'], ['καρπα σε παιδί', 'ΚΑΡΠΑ σε παιδί'], ['how to stop a nosebleed', 'A nosebleed'], ['burn first aid', 'A burn or a scald'], ['έγκαυμα τι κάνω', 'Έγκαυμα'], ['how to remove a tick', 'A tick'], ['με τσίμπησε μέλισσα', 'Τσίμπημα μέλισσας ή σφήκας'], ['jellyfish sting', 'A sting in the sea: jellyfish, sea urchin, weever'], ['τσίμπημα τσούχτρας', 'Τσίμπημα στη θάλασσα: τσούχτρα, αχινός, δράκαινα'], ['sunburn', 'Sunburn'], ['πώς σταματάει ο λόξιγκας', 'Λόξιγκας'], ['someone fainted what to do', 'Fainting']]);
  asks(['burn', 'έγκαυμα', 'cut', 'tick', 'jellyfish', 'τσούχτρα', 'poison', 'poison ivy', 'baby', 'baby names', 'baby hiccups', 'kids movies', 'how to stop a car', 'how to do yoga', 'bee', 'faint', 'burn notice', 'bleeding edge'].map(q => [q, null]));
  // The grip for grown people must never come up for a baby.
  for (const q of ['baby choking', 'choking newborn', 'πνιγμονή σε βρέφος']) assert.ok(![...unwell(q).lines, unwell(q).answer].some(l => /navel|αφαλ/.test(l || '')), q);
  assert.match(unwell('how to do cpr').lines.join(' '), /5 to 6 cm.*100 to 120.*metronome 110/); assert.equal(instant('metronome 110', DAY).kind, 'bench');
});

test('fever, panic, allergy and what else comes up in every home', () => {
  asks([['how to lower a fever', 'What to do: a fever'], ['πώς πέφτει ο πυρετός', 'Τι κάνεις: πυρετός'], ['my child has a fever', 'What to do: a fever in a child'], ['πυρετός σε παιδί', 'Τι κάνεις: πυρετός σε παιδί'], ['panic attack symptoms', 'Signs of a panic attack'], ['κρίση πανικού τι κάνω', 'Τι κάνεις: κρίση πανικού'], ['pregnancy symptoms', 'Signs of an early pregnancy'], ['asthma attack what to do', 'What to do: asthma'], ['allergy symptoms', 'Signs of hay fever'], ['diarrhea what to eat', 'What to do: diarrhoea and vomiting'], ['is pink eye contagious', 'How long others can get it: conjunctivitis'], ['i feel depressed', 'Signs of depression'], ['έχω κατάθλιψη', 'Συμπτώματα: κατάθλιψη'], ['seizure first aid', 'A seizure'], ['sprained ankle', 'A sprain'], ['snake bite', 'A snake bite'], ['με δάγκωσε οχιά', 'Δάγκωμα φιδιού']]);
  assert.match(unwell('fever in children what to do').lines.join(' '), /under 3 months from 38.*No aspirin|under 3 months from 38/); assert.ok(unwell('έχω κατάθλιψη').lines.some(l => /1018/.test(l || '')));
  asks(['fever', 'fever symptoms', 'fever dream', 'allergy', 'epilepsy', 'διάστρεμμα', 'how to break up', 'how to calm a baby', 'my dog has diarrhea', 'how to reduce taxes'].map(q => [q, null]));
});

test('the poison centre', () => {
  assert.equal(unwell('κέντρο δηλητηριάσεων').answer, '210 7793777'); assert.match(unwell('poison control number').answer, /1-800-222-1222.*210 7793777/); assert.ok(unwell('δηλητηρίαση τι κάνω').lines.some(l => /210 7793777/.test(l || '')));
});

test('every entry says it in both languages, names its page and is asked for by one name only', () => {
  const pairs = x => [x.t, x.signs, x.more, x.call, x.care, x.days, x.catch, x.after, x.women, ...(x.steps || [])].filter(Boolean);
  for (const x of [...ILLS, ...AID]) { for (const p of pairs(x)) { assert.equal(p.length, 2, x.t[0]); assert.ok(p[0] && !/[α-ωά-ώ]/i.test(p[0]), p[0]); assert.ok(/[α-ωά-ώ]/i.test(p[1]), p[1]); assert.doesNotMatch(p[1], /[α-ωά-ώ][a-z]|[a-z][α-ωά-ώ]/i, p[1]); } assert.match(x.from[1], /^https:\/\/www2?\.(nhs|cdc|sja|hse)\./); }
  for (const x of ILLS) assert.ok(x.signs && (x.now || x.call || x.first), x.t[0]);
  for (const l of [ILLS, AID].flatMap(a => ['', 'baby', 'child'].map(w => a.filter(x => (x.who || '') === w)))) for (const x of l) for (const word of x.name.replace(/\(\?:[^()]*\)\??|\([^()]*\)\??/g, '').split('|').filter(w => /^[a-zα-ω ]+$/.test(w))) assert.ok(l.filter(y => new RegExp(`^(?:${y.name})$`, 'u').test(word)).length <= 1, word);
  for (const q of ['flu symptoms', 'cold vs flu', 'how long does a cold last', 'migraine treatment', 'stroke symptoms']) assert.ok(unwell(q).lines.some(l => /no diagnosis/.test(l || '')), q);
});

test('they come before the readers that would only look the words up', () => {
  for (const q of ['covid symptoms', 'how long is covid contagious', 'how long does the flu last', 'how to do cpr', 'συμπτώματα γρίπης']) assert.equal(instant(q, DAY)?.kind, 'basic', q);
});

test('blood pressure, sleep, the back and what else people ask a search engine first', () => {
  asks([['high blood pressure symptoms', 'Signs of high blood pressure'], ['how to lower blood pressure', 'What to do: high blood pressure'], ['συμπτώματα υψηλής πίεσης', 'Συμπτώματα: υψηλή πίεση'], ['low blood pressure symptoms', 'Signs of low blood pressure'], ['χαμηλή πίεση τι κάνω', 'Τι κάνεις: χαμηλή πίεση'], ['how to relieve constipation', 'What to do: constipation'], ['δυσκοιλιότητα τι κάνω', 'Τι κάνεις: δυσκοιλιότητα'], ['hangover cure', 'What to do: a hangover'], ['how long does a hangover last', 'How long it lasts: a hangover'], ['vertigo symptoms', 'Signs of vertigo'], ['ibs symptoms', 'Signs of irritable bowel syndrome'], ['back pain relief', 'What to do: back pain'], ['πονάει η μέση μου τι κάνω', 'Τι κάνεις: πόνος στη μέση'],
    ['strep throat symptoms', 'Signs of strep A'], ['how to fall asleep fast', 'What to do: trouble sleeping'], ["can't sleep", 'What to do: trouble sleeping'], ['trouble sleeping', 'What to do: trouble sleeping'], ['αϋπνία', 'Τι κάνεις: αϋπνία'], ['δεν με παίρνει ο ύπνος', 'Τι κάνεις: αϋπνία'], ['πώς να κοιμηθώ γρήγορα', 'Τι κάνεις: αϋπνία'], ['is shingles contagious', 'How long others can get it: shingles'], ['έρπης ζωστήρας συμπτώματα', 'Συμπτώματα: έρπης ζωστήρας']]);
  asks(['blood pressure', 'constipation', 'the hangover', 'vertigo', 'vertigo movie', 'back pain', 'insomnia', 'how to fall asleep on a plane', 'tax relief', 'the cure', 'πώς να κοιμηθώ το μωρό', 'back'].map(q => [q, null]));
  assert.match(unwell('normal blood pressure')?.ask || '', /^$/); assert.equal(instant('normal blood pressure', DAY).answer, 'Normal is below 120/80'); assert.equal(instant('πίεση ελαστικών', DAY).kind, 'basic'); assert.match(unwell('hangover cure').lines.join(' '), /No paracetamol/); assert.match(unwell('how to cure back pain').lines.join(' '), /both legs/);
});
