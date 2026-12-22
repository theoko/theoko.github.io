// How well do the words of a subject tell whether another name means the same? Prints counts and words only.
import { pass, add } from '../argus/deep.js'; import { readManifest, score, keyOf } from '../argus/engine.js'; import { COMMON } from '../argus/learn.js';
const say = (...a) => console.log('##', ...a), fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const GEN = new Set('data model models learning based approach system systems paper study result method using analysis research proposed propose show different provide performance application applications information work process time high number important framework problem order review stars votes answers point comments python typescript javascript java rust http https github'.split(' ').map(w => w.replace(/s$/, '')));
const terms = (x, not) => new Set([...fold(`${x.title} ${x.about}`).matchAll(/[\p{L}][\p{L}\p{N}-]{3,}/gu)].map(m => m[0].replace(/([^s])s$/, '$1')).filter(w => !COMMON.has(w) && !GEN.has(w) && !not.has(w)));
const S = ['hackernews', 'openalex', 'wikipedia', 'stackoverflow', 'bluesky', 'archive'];
for (const [p, ...names] of [['vector database', 'vector store', 'Qdrant', 'Vectorized data'], ['federated learning', 'collaborative learning'], ['large language model', 'LLM', 'Bullshit generator'], ['retrieval-augmented generation', 'RAG'], ['sourdough', 'Natural leaven', 'pain au levain'], ['heart attack', 'myocardial infarction'], ['covered call', 'buy-write', 'covered put'], ['cloakroom', 'coat check'], ['electric car', 'e-car'], ['opening range breakout', 'ORB']]) {
  const m = readManifest({ name: p, search: { phrases: [p] }, sources: { use: S } }).manifest, a = await pass(m, [p]), seen = new Set(), uniq = (l, M) => l.filter(x => { const k = keyOf(x.url); if (seen.has(k) || !score(x, M).score) return false; seen.add(k); return true; }), base = uniq(a.items, m);
  for (const n of names) {
    const not = new Set([p, n].flatMap(x => fold(x).match(/[\p{L}\p{N}]+/gu)).map(w => w.replace(/([^s])s$/, '$1'))), M = { ...m, also: [n] }, b = uniq((await pass(M, [n])).items, M), df = new Map(); for (const x of base) for (const w of terms(x, not)) df.set(w, (df.get(w) || 0) + 1); const W = [...df].filter(x => x[1] >= Math.max(3, base.length * 0.02)).sort((x, y) => y[1] - x[1]).slice(0, 40), set = new Set(W.map(x => x[0]));
    const half = base.filter((_, i) => i % 2), share = (l, k) => (l.length ? Math.round((100 * l.filter(x => [...terms(x, not)].filter(w => set.has(w)).length >= k).length) / l.length) : 0); for (const x of b) seen.delete(keyOf(x.url));
    say(`${p} / ${n}`, `| ${base.length} and ${b.length} |`, [1, 2, 3].map(k => `>=${k}: ${share(half, k)} vs ${share(b, k)}`).join(', '), '|', W.slice(0, 22).map(x => x[0]).join(' '));
  }
}
process.exit(0);
