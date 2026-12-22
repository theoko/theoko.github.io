// Which words a subject's own results share, per source, counted in two ways. Prints counts and words only.
import { pass, add } from '../argus/deep.js'; import { readManifest, score, keyOf } from '../argus/engine.js'; import { COMMON, again } from '../argus/learn.js';
const say = (...a) => console.log('##', ...a), fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), one = w => (w.length > 4 ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w);
const ANY = new Set('data model learning based approach system paper study result method using analysis research proposed propose show different provide performance application information work process time high number important framework problem order review star vote answer point comment python typescript javascript java rust http https github wikipedia however existing including various across also used first within several large'.split(' ').map(one));
const terms = (x, not) => new Set([...fold(x.source === 'bluesky' || x.sources?.includes('bluesky') ? x.title : `${x.title} ${x.about}`).matchAll(/[\p{L}][\p{L}\p{N}-]{3,}/gu)].map(m => m[0]).filter(w => !COMMON.has(w) && !COMMON.has(one(w)) && !ANY.has(one(w)) && !not.has(one(w))).map(one));
await Promise.all([['federated learning', 'collaborative learning'], ['large language model', 'LLM', 'Bullshit generator'], ['sourdough', 'Natural leaven', 'Sour bread'], ['covered call', 'buy-write', 'covered put'], ['opening range breakout', 'ORB'], ['heart attack', 'myocardial infarction'], ['electric car', 'e-car']].map(async ([p, ...names], i) => {
  const m = readManifest({ name: p, search: { phrases: [p] }, sources: { use: ['hackernews', 'openalex', 'crossref', 'wikipedia', 'stackoverflow', 'bluesky', 'archive', ...(i ? [] : ['github'])] } }).manifest, a = await pass(m, [p]), own = again(add([], a.items, m).results, m);
  for (const n of names) {
    const not = new Set([p, n].flatMap(x => fold(x).match(/[\p{L}\p{N}]+/gu)).map(one)), M = { ...m, also: [n] }, b = (await pass(M, [n])).items, seen = new Map(b.filter(x => score(x, M).score >= 1).map(x => [keyOf(x.url), x])), src = r => (r.sources || [r.source])[0], per = Object.groupBy(own, src), L = new Map(own.map(r => [r, terms(r, not)]));
    if (n === names[0]) for (const [s, l] of Object.entries(per)) { const df = new Map(); for (const r of l) for (const w of L.get(r)) df.set(w, (df.get(w) || 0) + 1); say(p, s, l.length, [...df].sort((x, y) => y[1] - x[1]).slice(0, 9).map(x => x.join(':')).join(' ')); }
    for (const [how, weight] of [['each result', () => 1], ['each source', r => 1 / Math.max(20, per[src(r)].length)]]) {
      const df = new Map(), W = new Map(); for (const r of own) for (const w of L.get(r)) { df.set(w, (df.get(w) || 0) + 1); W.set(w, (W.get(w) || 0) + weight(r)); }
      const words = [...W].filter(x => df.get(x[0]) >= Math.max(3, own.length * 0.02)).sort((x, y) => y[1] - x[1]).slice(0, 40).map(x => x[0]), set = new Set(words), has = x => [...terms(x, not)].filter(w => set.has(w)).length, share = (l, k) => Math.round(100 * l.filter(x => has(x) >= k).length / l.length), l = [...seen.values()];
      say(`${p} / ${n}`, how, `| ${own.length} and ${l.length} |`, [1, 2].map(k => `>=${k}: ${share(own, k)} vs ${share(l, k)}`).join(', '), '|', words.slice(0, 14).join(' '));
    }
  }
}));
process.exit(0);
