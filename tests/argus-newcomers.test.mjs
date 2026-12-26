import test from 'node:test';
import assert from 'node:assert/strict';
import { heard, understood } from '../argus/sentence.js';
import { vague } from '../argus/vague.js';

const NOW = new Date('2026-12-26T14:00:00Z'), of = s => understood(s, NOW), PAPERS = ['openalex', 'crossref'], NEWS = ['hackernews', 'bluesky', 'gdelt'];
/** Each row: the question, the phrases, and what else has to be right about it. */
const all = rows => { for (const [s, phrases, { prefer, sources } = {}] of rows) { const x = of(s); assert.deepEqual(x?.phrases, phrases, s); if (prefer) assert.ok(x.prefer.includes(prefer), `${s}: ${x.prefer}`); if (sources) assert.deepEqual(x.sources, sources, s); } };

test('what studies show, and what is evidence of something', () => {
  all([['find me studies showing that exercise helps anxiety', ['exercise + anxiety'], { sources: PAPERS }], ['evidence that vitamin d works', ['vitamin d'], { prefer: 'works', sources: PAPERS }], ['is there any evidence that homeopathy works', ['homeopathy'], { sources: PAPERS }], ['research showing that red wine is good for the heart', ['red wine + heart'], { sources: PAPERS }], ['studies that prove climate change is real', ['climate change'], { sources: PAPERS }]]);
  assert.deepEqual(['μελέτες που δείχνουν ότι ο καφές βοηθάει', 'υπάρχουν αποδείξεις ότι δουλεύει ο βελονισμός', 'τι λέει η έρευνα για τη νηστεία'].map(s => of(s).phrases), [['καφές'], ['βελονισμός'], ['νηστεία']]);
});
test('what somebody says or thinks about something', () => {
  all([['what do doctors think about ozempic', ['ozempic'], { prefer: 'doctors' }], ['what does the bible say about divorce', ['bible + divorce']], ['what does nasa say about ufos', ['nasa + ufos']], ["who's behind the lab leak theory", ['lab leak theory']], ['who is behind bitcoin', ['bitcoin']]]);
  assert.deepEqual(of('τι είπε ο υπουργός για το μετρό').phrases, ['υπουργός + μετρό']);
});
test('what something costs, how many there are, how long it takes', () => {
  all([['what does claude code cost', ['claude code + cost']], ['how much does it cost to build a house in greece', ['house + greece + cost']], ['how much is a tesla model 3', ['tesla model 3 + price']], ['price of gold', ['price of gold', 'gold + price']], ['how many people use tiktok', ['tiktok + users']], ['how many calories does an egg have', ['calories + egg']], ['how long does paint take to dry', ['paint + dry']], ['πόσο κοστίζει ένα ηλεκτρικό αυτοκίνητο', ['ηλεκτρικό αυτοκίνητο + τιμή']]]);
});
test('cures, comparisons, and what is better for something', () => {
  all([["new treatments for alzheimer's", ["alzheimer's + treatments"]], ['νέες θεραπείες για το αλτσχάιμερ', ['αλτσχάιμερ + θεραπείες']], ['υπάρχει θεραπεία για τις εμβοές', ['θεραπεία + εμβοές']], ['are electric cars better for the environment', ['electric cars + environment'], { prefer: 'better' }], ['is remote work more productive', ['remote work'], { prefer: 'productive' }], ['is athens safe at night', ['athens + night'], { prefer: 'safe' }],
    ['should i learn go or rust', ['go', 'rust']], ['is claude better than chatgpt at coding', ['claude + coding', 'chatgpt + coding']], ['tools like notion', ['notion + alternative']], ['something like obsidian but open source', ['obsidian + alternative'], { prefer: 'open source' }], ['should i buy a tesla', ['tesla'], { prefer: 'buy' }]]);
});
test('when, where, who and why', () => {
  all([['when is the next election in greece', ['election + greece']], ['when does gta 6 come out', ['gta 6 + release']], ['where did covid come from', ['covid + origin']], ['where do sea turtles nest in greece', ['sea turtles + greece'], { prefer: 'nest' }], ['what caused the blackout in spain', ['blackout + spain'], { prefer: 'caused' }], ['why is housing so expensive in greece', ['housing + greece + expensive']], ["why don't we have flying cars", ['flying cars']], ['has anyone tried the carnivore diet', ['carnivore diet'], { prefer: 'tried' }], ['do i need a vpn', ['vpn']],
    ['ποιος κέρδισε τις εκλογές', ['εκλογές'], { prefer: 'κέρδισε' }], ['πότε θα τελειώσει ο πόλεμος', ['πόλεμος']], ['γιατί είναι ακριβά τα ενοίκια', ['ενοίκια + ακριβά']], ['πού γεννούν οι χελώνες στην ελλάδα', ['χελώνες + ελλάδα']], ['δουλεύει ο βελονισμός για τον πόνο στη μέση', ['βελονισμός + πόνο + μέση']]]);
});
test('news of a place or a subject, and papers, without a word for the time', () => {
  all([['news from greece today', ['greece'], { sources: NEWS }], ['tesla news', ['tesla'], { sources: NEWS }], ['reinforcement learning papers', ['reinforcement learning'], { sources: PAPERS }], ['github projects for home automation', ['home automation'], { sources: ['github'] }], ["what's the deal with microplastics", ['microplastics']], ['anything new on gta 6', ['gta 6']], ['νέα από την ελλάδα σήμερα', ['ελλάδα']], ['τι ξέρουμε για τα μικροπλαστικά', ['μικροπλαστικά']]]);
  for (const s of ['fake news', 'hacker news', 'apple news', 'sports news', 'world news', 'greek news', 'the news', 'white papers', 'panama papers', 'research papers', 'case studies', 'gender studies', 'folklore studies', 'νέα υόρκη', 'νέα δημοκρατία']) assert.equal(of(s), null, s);
});
test('a subject with what is asked about it is looked for both ways, and a title stays a title', () => {
  all([['problems with kubernetes', ['problems with kubernetes', 'kubernetes + problems']], ['laws about drones in greece', ['laws about drones in greece', 'drones + greece + laws']], ['the future of nuclear energy', ['the future of nuclear energy', 'nuclear energy + future']], ['foods that lower cholesterol', ['foods that lower cholesterol', 'foods + cholesterol']], ['νόμος για το airbnb', ['νόμος για το airbnb', 'airbnb + νόμος']], ['greek wildfires 2025', ['greek wildfires 2025', 'greek wildfires + 2025']], ['my rights as a tenant in greece', ['my rights as a tenant in greece', 'rights + tenant + greece']]]);
  for (const s of ['future of work', 'the future of work', 'history of the world', 'a history of violence', 'laws of thermodynamics', 'attack on titan', 'the man who knew infinity', 'blade runner 2049', 'τι να κάνω']) assert.equal(of(s), null, s);
  assert.match(heard(of('problems with kubernetes')), /^Looks for “problems with kubernetes”, and for “kubernetes” together with “problems”\./);
});
test('the thing in the middle keeps all of its words', () => {
  all([['do heat pumps save money', ['heat pumps + money'], { prefer: 'save' }], ['is bitcoin a bubble', ['bitcoin'], { prefer: 'bubble' }], ['what are the best noise cancelling headphones', ['noise cancelling headphones'], { prefer: 'best' }], ['where is the best place to see turtles in zakynthos', ['turtles + zakynthos']], ['are there any new drugs for obesity', ['obesity + drugs']], ['is there research on cold showers and depression', ['cold showers and depression', 'cold showers + depression'], { sources: PAPERS }], ['πόσο ύπνο χρειάζονται οι έφηβοι', ['ύπνο + έφηβοι']], ['πρέπει τα σχολεία να απαγορεύσουν τα κινητά', ['σχολεία + κινητά'], { prefer: 'απαγορεύσουν' }], ['αξίζουν οι αντλίες θερμότητας', ['αντλίες θερμότητας']]]);
  assert.equal(of('do androids dream of electric sheep'), null);
});
test('a line without a subject is known, with the pages that show what is on', () => {
  const names = s => vague(s)?.pages.map(p => p[0]);
  assert.deepEqual(names('trending on hacker news'), ['Hacker News', 'GitHub Trending']); assert.deepEqual(names('cool projects on github this week'), ['GitHub Trending', 'Hacker News']); assert.equal(names('top stories today')[0], 'Wikipedia’s current events'); assert.equal(names('τι νέα;')[0], 'Greek news sites'); assert.deepEqual(vague('interesting papers this week'), { papers: true, pages: [] });
  for (const s of ["what's new", 'What’s happening in the world?', 'news', 'latest news', 'show me something interesting', 'what is everyone talking about', 'ειδήσεις σήμερα', 'τι συμβαίνει στον κόσμο', 'κάτι ενδιαφέρον']) assert.ok(vague(s), s);
  for (const s of ['', 'hacker news', 'github', 'tesla news', 'what’s new in rust', 'the world today', 'people', 'news of the world', 'new world', 'this is us', 'top gun', 'νέα υόρκη', 'ο κόσμος']) assert.equal(vague(s), null, s);
  for (const [, url] of ['news', 'τι νέα', 'cool projects'].flatMap(s => vague(s).pages)) assert.match(url, /^https:\/\/|^\.\.\/greece-news-sites\/$/);
});
