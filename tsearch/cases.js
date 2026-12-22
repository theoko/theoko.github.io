// What a search must put first. The self-test page runs these in the browser, and the crawler runs them on every new index. No DOM here.
export const CASES = [
  ['Titles', [['machine learning', 'Machine learning'], ['pagerank', 'PageRank'], ['black hole', 'Black hole'], ['calculus', 'Calculus'], ['world war ii', 'World War II'], ['federal reserve', 'Federal Reserve'], ['parthenon', 'Parthenon'], ['music', 'Music'], ['rebetiko', 'Rebetiko']]],
  ['Questions', [['what is a black hole', 'Black hole'], ['who was plato', 'Plato'], ['how to learn to code', 'Computer programming'], ['what is the federal reserve', 'Federal Reserve']]],
  ['Short forms', [['ai', 'Artificial intelligence'], ['ml', 'Machine learning'], ['llm', 'Large language model'], ['nlp', 'Natural language processing'], ['gpu', 'Graphics processing unit'], ['cpu', 'Central processing unit'], ['js', 'JavaScript'], ['k8s', 'Kubernetes'], ['db', 'Database'], ['usa', 'United States'], ['uk', 'United Kingdom'], ['eu', 'European Union'], ['nyc', 'New York City'], ['ww2', 'World War II'], ['gdp', 'Gross domestic product'], ['etf', 'Exchange-traded fund'], ['fed', 'Federal Reserve'], ['sec', '* Securities and Exchange Commission'], ['btc', 'Bitcoin']]],
  ['Everyday words', [['flu', 'Influenza'], ['heart attack', 'Myocardial infarction'], ['doctor', 'Medical doctor'], ['workout', 'Exercise'], ['soccer', 'Association football'], ['movie', 'Film'], ['cell phone', 'Mobile phone'], ['crypto', 'Cryptocurrency'], ['stocks', 'Stock']]],
  ['Typing mistakes', [['pyhton', 'Python *'], ['kubernets', 'Kubernetes'], ['reggeaton', 'Reggaeton'], ['aristotel', 'Aristotle'], ['volatilty', 'Volatility *'], ['philosofy', 'Philosophy']]],
  ['Greek, with and without accents', [['μηχανική μάθηση', 'Machine learning'], ['μηχανικη μαθηση', 'Machine learning'], ['τεχνητή νοημοσύνη', 'Artificial intelligence'], ['φιλοσοφια', 'Philosophy'], ['ρεμπετικο', 'Rebetiko'], ['θαλασσα', 'Sea'], ['χρηματιστήριο', 'Stock exchange'], ['γριπη', 'Influenza'], ['γυμναστικη', 'Exercise'], ['γιατρος', 'Medical doctor'], ['ποδοσφαιρο', 'Association football'], ['ΗΠΑ', 'United States'], ['ΑΕΠ', 'Gross domestic product'], ['ΦΠΑ', 'Value-added tax']]],
].flatMap(([group, list]) => list.map(([q, want]) => ({ group, q, want })));
/** "Python *" accepts every title that starts with "Python". */
export const fits = (want, title) => (want.endsWith('*') ? title.startsWith(want.slice(0, -1).trim()) : want.startsWith('*') ? title.endsWith(want.slice(1)) : title === want);
/** Runs one case the way the page searches: the spelling is corrected first. `place` is where the wanted page came, 0 when it is not in the first 50. */
export function check(engine, { q, want }) {
  const typed = engine.search(q, { limit: 50 }), better = engine.suggest(q), fixed = better && engine.search(better, { limit: 50 }), r = fixed?.hits.length && fixed.hits[0].score > (typed.hits[0]?.score || 0) * 0.8 ? fixed : typed;
  const place = 1 + r.hits.findIndex(h => fits(want, h.d.t)); return { ok: place === 1, place, got: r.hits[0]?.d || null, known: engine.docs.some(d => fits(want, d.t)) };
}
