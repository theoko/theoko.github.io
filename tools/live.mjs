// The new question to Wikipedia, and names that mean something else, with the real sources. Prints counts and words only.
import { pass, add, meant } from '../argus/deep.js'; import { readManifest, score } from '../argus/engine.js';
const say = (...a) => console.log('##', ...a), wait = ms => new Promise(r => setTimeout(r, ms));
await Promise.all([['federated learning', 'collaborative learning'], ['large language model', 'LLM'], ['sourdough', 'Sour bread', 'Natural leaven'], ['covered call', 'buy-write', 'covered put'], ['opening range breakout', 'ORB'], ['heart attack', 'myocardial infarction'], ['electric car', 'e-car']].map(async ([p, ...names], i) => {
  await wait(i * 6000); const m = readManifest({ name: p, search: { phrases: [p] }, sources: { use: ['hackernews', 'openalex', 'crossref', 'wikipedia', 'stackoverflow', 'bluesky', 'archive'] } }).manifest, a = await pass(m, [p]), r = add([], a.items, m).results, w = a.rows.find(x => x.id === 'wikipedia'), W = a.items.filter(x => x.source === 'wikipedia');
  say(p, '| Wikipedia has', w.of, 'read', w.read, w.end, w.error || '', 'fit', W.filter(x => score(x, m).score >= 1).length, 'with leftovers of markup', W.filter(x => /[{}|[\]]|==|''|<|\w=\w/.test(x.about)).length, 'mean length', Math.round(W.reduce((s, x) => s + x.about.length, 0) / W.length), '| all that fit', r.length);
  for (const n of names) { const M = { ...m, also: [n] }, b = (await pass(M, [n])).items, t = meant(r, b, m.phrases, n, M); say(`${p} / ${n}`, 'same', t.same, 'fit', b.filter(x => score(x, M).score >= 1).length, 'left out', t.left, '|', t.words.slice(0, 14).join(' ')); }
}));
process.exit(0);
// again
