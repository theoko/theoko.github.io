// "What do they say?" of Argus. Every paper, story and number in here is made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { asText, basis, begin, gist, judge, sentences, themes } from '../argus/gist.js';
import { itemOf, merged, readManifest } from '../argus/engine.js';
import { refines, through, wanted } from '../argus/finds.js';

const P = (title, date, weight, about, o = {}) => ({ title, url: `https://doi.org/10.1234/made-${title.length}-${weight}`, about, date, weight, source: o.source || 'openalex', notes: o.notes || [] });
const COFFEE = [
  P('Effects of evening coffee on sleep: a systematic review and meta-analysis', '2023-02-01', 214, 'Background: Coffee is one of the most widely consumed drinks in the world, and many people report that it disturbs their sleep. Objective: We aimed to quantify the effect of coffee and caffeine on subsequent sleep. Methods: Four databases were searched up to March 2022. Random-effects models were used, with standardised mean differences (Hedges et al. 1985). Results: Twenty-four studies were included. Coffee reduced total sleep time by 41 min and sleep efficiency by 6%, with an increase in sleep onset latency of 9 min. Conclusions: Coffee within eight hours of bedtime reduces total sleep time and sleep quality in healthy adults. Larger trials in older adults are needed.'),
  P('Habitual coffee intake and insomnia symptoms in 12,400 adults', '2021-06-11', 58, 'Coffee is often blamed for poor sleep, but large cohort data are scarce. We used data from a cohort of 12,400 adults (mean age 47.2 years) who filled in a questionnaire on coffee and sleep quality. In fully adjusted models, habitual coffee intake was not associated with insomnia symptoms (OR 1.03, 95% CI 0.95-1.12). Our findings suggest that regular drinkers may develop tolerance to the effects of caffeine on sleep. However, genetic variation was not measured.'),
  P('Coffee, adenosine and slow wave sleep', '2017-01-09', 640, 'Caffeine from coffee blocks adenosine receptors in the brain. This review summarises what is known about caffeine and slow wave sleep. Studies in animals and humans show that caffeine reduces slow wave sleep even when total sleep time does not change. The role of genetic variation in the adenosine receptor gene remains unclear.'),
  P('Coffee consumption timing in shift workers: a randomised crossover trial', '2025-10-02', 3, 'Abstract Background Night shift workers often use coffee to stay awake. Methods Forty-eight nurses were randomised to coffee before 01:00 or placebo. Results Coffee before 01:00 improved alertness, and there was no significant difference in daytime sleep duration between the groups (p = 0.43). Conclusion Early coffee during night shifts appears to be compatible with daytime sleep. Trial registration NCT00000000.'),
  P('Decaffeinated coffee and sleep quality', '2019-04-04', 21, 'We tested whether decaffeinated coffee affects sleep. Thirty volunteers drank two cups of decaffeinated coffee or water at 8 p.m. for seven nights. Decaffeinated coffee did not affect sleep onset, sleep efficiency or subjective sleep quality. These results indicate that the effect of coffee on sleep is due to caffeine.'),
  P('Coffee, sleep and next-day performance in students', '2020-09-01', 12, 'University students sleep too little. The aim of this study was to examine the relationship between coffee, sleep quality and exam performance. A total of 312 students took part. Poor sleep quality was associated with higher coffee intake the next day. It is possible that students drink coffee because they sleep badly. Further longitudinal research is needed to establish the direction of the relationship between coffee and sleep.'),
  P('A mobile app that predicts sleep loss from coffee', '2024-01-01', 2, 'This paper presents a mobile app that predicts sleep loss from coffee intake. We describe the design, the model and the user interface. The app is available for Android.'),
  P('Polyphenols of green coffee beans from Ethiopia', '2016-01-01', 90, 'Green coffee beans were extracted with ethanol. Chlorogenic acid was the main compound. The extracts showed strong antioxidant activity in vitro, which increased with altitude (Fig. 2).'),
  P('Coffee and sleep in pregnancy', '2022-05-20', 30, 'Pregnant women are advised to limit caffeine. We analysed sleep diaries of 220 pregnant women who drank coffee. Women who drank more than two cups of coffee slept 26 min less per night (95% CI 12 to 40). There were no adverse effects of stopping coffee. Evidence on sleep during the third trimester is limited.'),
  P('Retracted: Coffee cures insomnia', '2015-01-01', 300, 'We found that coffee cures insomnia in all patients. In conclusion, coffee is the best sleeping pill for sleep.', { notes: [{ k: 'retracted', text: 'Retracted' }] }),
  P('Coffee', null, 200, 'Brewed drink prepared from roasted beans. Coffee is a drink … sleep', { source: 'wikipedia' }), P('Sleep', null, 300, 'Naturally recurring resting state of mind and body', { source: 'wikipedia' }),
  P('Coffee after 2 pm ruined my sleep quality', '2024-03-03', 412, '412 points, 230 comments', { source: 'hackernews' }), P('Ask HN: How did you quit coffee?', '2023-03-03', 150, '150 points, 90 comments', { source: 'hackernews' }),
];
const M = readManifest({ name: 'coffee and sleep', search: { phrases: ['coffee + sleep'] }, limits: { max_age_days: 20000 } }).manifest;
const ROWS = merged(COFFEE.map(x => itemOf(x, x.source, M)).filter(Boolean).map(x => ({ ...x, notes: COFFEE.find(c => c.title === x.title).notes })), M), G = gist(ROWS, M);
const KIND = { f: 'found', n: 'no', o: 'open', x: undefined }, from = (l, title) => l.map(x => x.r.title.startsWith(title)).includes(true), read = (text, words, title, at) => sentences(text).map(s => judge(s, words, title, at)).find(Boolean)?.kind;

test('a text is cut into sentences, and not at an abbreviation, an initial or a decimal', () => {
  const of = t => sentences(t).map(x => x.text);
  assert.deepEqual(of('The team of J. Smith and B. Lee found a link. Dr. Brown did not. It cost 3.5 million U.S. dollars. See Fig. 2 for this.'), ['The team of J. Smith and B. Lee found a link.', 'Dr. Brown did not.', 'It cost 3.5 million U.S. dollars.', 'See Fig. 2 for this.']);
  assert.deepEqual(of('People need vitamin D. The dose was 800 IU. In vitro, E. coli grew faster (P < 0.05).'), ['People need vitamin D.', 'The dose was 800 IU.', 'In vitro, E. coli grew faster (P < 0.05).']);
  assert.deepEqual(of('Sleep onset came later, by 9 min. Conclusions: Coffee costs sleep.'), ['Sleep onset came later, by 9 min.', 'Coffee costs sleep.']);
  assert.deepEqual(of('A whole one. This one is cut off in the mid'), ['A whole one.']); assert.deepEqual(of(null), []); assert.deepEqual(of(''), []);
});
test('a sentence knows the heading that it stands under, also one that has lost its space', () => {
  const of = t => sentences(t).map(x => `${x.part}|${x.text}`);
  assert.deepEqual(of('Background: Bees matter. RESULTS: Bees fell by 40%. Conclusion Warmth helps.'), ['background|Bees matter.', 'results|Bees fell by 40%.', 'conclusion|Warmth helps.']);
  assert.deepEqual(of('BackgroundSleep matters. ObjectiveTo test it. ResultsSleep fell by an hour.ConclusionsSleep more.'), ['background|Sleep matters.', 'objective|To test it.', 'results|Sleep fell by an hour.', 'conclusions|Sleep more.']);
  assert.deepEqual(of('1. Introduction Bees matter. 2. Results Bees fell by 40%.'), ['introduction|Bees matter.', 'results|Bees fell by 40%.']);
  assert.deepEqual(of('Σκοπός: Να μελετηθεί ο ύπνος. Αποτελέσματα: Ο καφές μείωσε τον ύπνο κατά 40 λεπτά. Συμπεράσματα: Ο καφές βλάπτει τον ύπνο.').map(x => x.split('|')[0]), ['σκοποσ', 'αποτελεσματα', 'συμπερασματα']);
  // The word alone is no heading.
  assert.deepEqual(of('Results showed a strong link between the two. Methods differ from land to land.'), ['|Results showed a strong link between the two.', '|Methods differ from land to land.']);
});
/** f: says what came out. n: something made no difference. o: leaves a question open. x: none of these. */
const LINES = `f|Intermittent fasting led to greater weight loss than continuous restriction after twelve months.
f|Remote workers reported higher job satisfaction but also longer working hours.
f|We show that sparse attention matches the accuracy of dense attention at half the memory.
f|Our method outperforms all previous baselines on four of the five benchmarks.
f|Meta-analysis of 14 trials showed a moderate reduction in anxiety after mindfulness training (g = 0.42).
f|Mediterranean diet adherence was inversely associated with cardiovascular mortality (HR 0.79, 95% CI 0.70-0.88).
f|Participants in the exercise group improved their memory scores by 12% compared with controls.
f|Higher screen time was linked to shorter sleep in children under five.
f|These findings highlight the importance of early treatment in stroke patients.
f|Taken together, the data suggest that urban trees lower street temperature by up to 3 degrees.
f|The vaccine was 84% effective against severe disease during the first six months.
f|The model achieves a mean error of 2.1 degrees on the held-out cities.
f|It was found that olive oil keeps its phenols for longer in dark glass.
f|Microplastics were detected in 78% of the samples of bottled water.
f|The prevalence of burnout among nurses was 31% (95% CI 27-35).
f|Results showed a strong positive correlation between bee diversity and flowering cover.
n|Vitamin D supplements did not reduce the risk of fractures in healthy adults.
n|No significant difference was found between the two groups in the rate of infection.
n|We found no evidence that standing desks increase calorie use over a working day.
n|There was no association between coffee intake and hypertension (p = 0.61).
n|Homeopathic treatment was not superior to placebo for any of the outcomes.
n|The intervention failed to improve reading scores at the end of the school year.
n|Neither dose changed blood pressure in the participants.
n|Differences between the arms were not statistically significant.
o|The long-term effects of intermittent fasting on muscle mass remain unknown.
o|More research is needed to confirm these results in older adults.
o|Whether remote work harms innovation is still an open question.
o|Large randomised trials with longer follow-up are warranted.
o|The evidence for benefits in children is limited and of low quality.
o|The mechanisms behind this effect are not yet fully understood.
o|Better benchmarks for long texts are needed.
o|There is no consensus on the best dose of melatonin for jet lag.
o|Future studies should examine whether the effect lasts beyond a year.
o|The quality of the evidence was very low, so the results should be read with caution.
x|We searched PubMed, Embase and Cochrane from inception to June 2021.
x|A total of 1,204 participants were randomly assigned to one of three groups.
x|The aim of this study was to evaluate the effect of yoga on back pain.
x|This paper proposes a new framework for remote work policies in universities.
x|Obesity is a major public health problem in many countries.
x|Intermittent fasting has become popular in recent years as a way to lose weight.
x|Data were analysed with mixed-effects models in R version 4.1.
x|Section 2 describes the data and Section 3 presents the results of the model.
x|Two reviewers independently extracted the data and assessed the risk of bias.
x|The primary outcome was change in body weight at twelve months.
x|Sleep quality was measured with the Pittsburgh Sleep Quality Index.
x|This review discusses the current evidence on microplastics in drinking water.
x|We investigated whether higher screen time is associated with shorter sleep in children.
x|To determine whether vitamin D reduces the risk of falls in older people.
x|All rights reserved by the authors and the publisher of this journal.
x|Trial registration: ClinicalTrials.gov number NCT01234567, registered in May 2019.
x|Patients with no history of heart disease were included in the study.
x|Exercise is known to improve mood, but its effect on memory has rarely been studied.
x|We hypothesised that caffeine would reduce reaction time in tired drivers.
x|Copyright 2021 by the authors, published under an open licence by a press.`, COFFEE_LINES = `f|Although drinkers did not sleep less, coffee reduced the time in deep sleep by a fifth.
f|Coffee improved alertness but did not change reaction time in the second half of the night.
f|Coffee reduced not only total sleep time but also the time spent in deep sleep.
n|Coffee did not improve alertness but it was well tolerated by most of the nurses in the trial.
x|Previous studies have shown that coffee reduces sleep time in young adults.
x|Coffee has been associated with poor sleep in several large cohorts of adults.
x|Little is known about the effect of decaffeinated coffee on sleep in the elderly.
x|We hypothesised that coffee would reduce sleep in adolescents more than in adults.
x|However, the effect of coffee on sleep in shift workers remains unclear.
f|Coffee consumption increased with age up to 60 years and fell afterwards.
f|Coffee drinkers slept 26 min less per night than people who drank tea.`;
test('what one sentence says', () => {
  for (const l of LINES.split('\n')) { const text = l.slice(2), words = text.toLowerCase().match(/[a-z]{6,}/g).slice(0, 2); assert.equal(read(text, words, '', 0.8), KIND[l[0]], text); }
  for (const l of COFFEE_LINES.split('\n')) assert.equal(read(l.slice(2), ['coffee', 'sleep'], 'Coffee and sleep', l[0] === 'x' ? 0.1 : 0.7), KIND[l[0]], l);
});
test('a gap that a paper begins with is its reason, and one that it ends with is still open', () => {
  const gap = 'The effect of coffee on sleep in shift workers remains unclear.', w = ['coffee', 'sleep']; assert.equal(read(gap, w, '', 0.1), undefined); assert.equal(read(gap, w, '', 0.9), 'open'); assert.equal(judge({ text: gap, part: 'conclusions' }, w, '', 0.1).kind, 'open');
  assert.equal(read('Is coffee bad for the sleep of people who drink it only in the morning?', w), undefined);
  const did = 'Coffee reduced sleep in every group of the trial that we looked at.'; assert.equal(judge({ text: did, part: 'methods' }, w, ''), null); assert.equal(judge({ text: did, part: 'results' }, w, '').kind, 'found');
});
test('the sentences of a search: what was found, what made no difference, what is open', () => {
  assert.ok(from(G.found, 'Effects of evening')); assert.equal(G.found[0].text, 'Coffee within eight hours of bedtime reduces total sleep time and sleep quality in healthy adults.', 'the conclusion of a meta-analysis comes first');
  assert.ok(G.no.some(x => x.text.startsWith('Decaffeinated coffee did not affect sleep onset'))); assert.ok(G.no.some(x => x.text.startsWith('In fully adjusted models, habitual coffee intake was not associated')));
  assert.ok(G.open.some(x => x.text === 'Evidence on sleep during the third trimester is limited.')); const texts = [...G.found, ...G.no, ...G.open].map(x => x.text), all = COFFEE.map(x => x.about).join(' ');
  for (const t of texts) assert.ok(all.includes(t), `word for word: ${t}`); assert.ok(!texts.some(t => /large cohort data are scarce|no adverse effects|cures|mobile app/.test(t)));
  for (const k of ['found', 'no', 'open']) assert.equal(new Set(G[k].map(x => x.r.key)).size, G[k].length, 'one sentence of a kind from one paper');
});
test('a retracted paper says nothing, and the same paper twice counts once', () => {
  assert.ok(ROWS.some(r => r.title.startsWith('Retracted'))); for (const l of [G.found, G.no, G.open, G.start]) assert.ok(!from(l, 'Retracted'));
  const one = ROWS.find(r => r.title.startsWith('Decaffeinated')), twice = gist([...ROWS, { ...one, key: 'copy', url: 'https://example.org/copy', title: one.title.toUpperCase() + '.' }], M); assert.equal(twice.read, G.read); assert.equal(twice.counts.no, G.counts.no);
});
test('the line above it counts what it rests on', () => {
  assert.equal(basis(G), `Argus read the summaries of ${G.read} papers. ${G.counts.found} say what they found, ${G.counts.no} name something that made no difference and ${G.counts.open} leave a question open. One paper can count more than once.`); assert.equal(G.read, 8);
  const r = (title, sources, about = '') => ({ title, sources, about, key: title, url: 'https://example.org/' + title, score: 1, weight: 0, date: null });
  assert.equal(basis(gist([], M)), 'There are no papers among these results, so nothing here says what was found.'); assert.equal(basis(gist([r('a', ['github'])], M)), 'There are no papers among these results, so nothing here says what was found.');
  assert.equal(basis(gist([r('a', ['openalex'])], M)), 'The one paper here comes without a summary that Argus could read.'); assert.equal(basis(gist([r('a', ['openalex']), r('b', ['crossref'])], M)), 'None of the 2 papers here comes with a summary that Argus could read.');
  assert.equal(basis(gist([r('a', ['openalex'], 'We walked through the city for a day and wrote down what we saw on the way. Then we went home again and slept. The next day we did the same thing once more, in the rain.'), r('b', ['openalex'])], M)), 'Argus read the summary of 1 paper of 2. None has a sentence that says plainly what came out.');
});
test('where to start: a reason for each, and nothing twice', () => {
  const why = Object.fromEntries(G.start.map(x => [x.why, x.r.title])); assert.equal(why['The basics, from Wikipedia'], 'Coffee'); assert.match(why['It sums up other studies'], /meta-analysis/); assert.equal(why['The most cited paper here'], 'Coffee, adenosine and slow wave sleep'); assert.match(why['The newest paper here'], /crossover trial/); assert.match(why['What people discussed most'], /after 2 pm/);
  assert.equal(new Set(G.start.map(x => x.r.key)).size, G.start.length); assert.deepEqual(begin([], M), []);
  const tools = ['big', 'small'].map((t, i) => ({ title: t, sources: ['github'], source: 'github', key: t, url: 'https://example.org/' + t, score: 5, weight: 90 - i * 80, about: '', date: null })); assert.deepEqual(begin(tools, M).map(x => [x.why, x.r.title]), [['The project with the most stars', 'big']]);
});
test('what else comes up: neither the subject itself nor words of every paper', () => {
  const names = G.themes.map(t => t.name); assert.ok(names.includes('caffeine')); assert.ok(names.includes('coffee intake')); for (const no of ['coffee', 'sleep', 'study', 'effect', 'sleep quality of', 'the']) assert.ok(!names.includes(no), no);
  const rows = ['Solar panels on farm land', 'Farm land and solar panels', 'The price of farm land near solar parks', 'Solar parks: a guide'].map((title, i) => ({ title, about: '', sources: ['hackernews'], key: String(i) })), l = themes(rows, { phrases: ['solar'] }); assert.deepEqual(l[0], { name: 'farm land', n: 3, find: 'farm land' }); assert.deepEqual(themes([], M), []);
});
test('a word of that list leaves exactly the results that have it, wherever in the text it stands', () => {
  const w = wanted('coffee intake'), got = through(ROWS, w); assert.equal(w.told, false); assert.equal(got.rows.length, ROWS.filter(r => /coffee intake/i.test(`${r.title} ${r.full || r.about}`)).length);
  const far = { ...ROWS[0], key: 'far', about: 'The beginning.', full: 'The beginning. Much later it speaks of bitter almonds.' }; assert.deepEqual(through([...ROWS, far], wanted('bitter almonds')).rows.map(r => r.key), ['far']);
});
test('the answer as text names each paper with its link', () => { const t = asText(G, 'coffee and sleep'); assert.ok(t.startsWith('What they say about coffee and sleep\n\nArgus read')); for (const x of [...G.found, ...G.no, ...G.open]) assert.ok(t.includes(`“${x.text}”`) && t.includes(x.r.url)); assert.ok(!/undefined|null|NaN/.test(t)); });
test('questions that open it, in English and Greek, and lines that do not', () => {
  const YES = `summarize|summarise these|summary|sum it up|can you sum this up|tl;dr|tldr|give me an overview|what do they say|what do the papers say|what do the studies say?|what does the research say|what does the science say about it|what did they find|what have they found|main findings|key takeaways|what are the main findings of these papers|what's the consensus|is there a consensus|do they agree|do the studies agree|what is still unclear|open questions|what can i learn from this|what do scientists think|what is the bottom line|bottom line|please summarize the results|περίληψη|κάνε μου μια περίληψη|σύνοψη|συνόψισέ τα|τι λένε|τι λένε οι μελέτες;|τι βρήκαν|τι δείχνουν οι έρευνες|τι λέει η επιστήμη|ποιο είναι το συμπέρασμα|ποια είναι τα βασικά ευρήματα|συμφωνούν μεταξύ τους;|τι μένει ανοιχτό|συμπεράσματα|και τι λένε;|θέλω μια περίληψη|give me a quick summary of the papers|make a summary`, NO = `consensus|consensus algorithm|what do the studies say about coffee|digest|overview|gist|only papers|summary of climate report|free to read|key exchange|main memory|the most cited|open source|open access|who is behind it|is it growing|τι να διαβάσω πρώτα|coffee findings|findings since 2020|conclusion of the war`;
  for (const q of YES.split('|')) { assert.equal(wanted(q)?.panel, 'gist', q); if (/\s/.test(q)) assert.equal(refines(q)?.panel, 'gist', q); } for (const q of NO.split('|')) { assert.notEqual(wanted(q)?.panel, 'gist', q); assert.notEqual(refines(q)?.panel, 'gist', q); }
});
