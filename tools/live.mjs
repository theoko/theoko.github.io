// Wikipedia finds words in the navigation boxes of a page. How much of what comes back is that, asked in three ways? Prints counts and words only.
const say = (...a) => console.log('##', ...a), clean = s => s.replace(/<[^>]+>/g, '').replace(/&\w+;/g, ' ').toLowerCase();
await Promise.all(['federated learning', 'large language model', 'sourdough', 'electric car', 'covered call', 'vector database', 'olive oil'].map(async (p, i) => { await new Promise(r => setTimeout(r, i * 1500));
  const forms = { now: `"${p}"`, both: `"${p}" insource:"${p}"`, source: `insource:"${p}"`, words: `"${p}" ${p.split(' ').map(w => 'insource:' + w).join(' ')}` }, got = {};
  for (const [n, q] of Object.entries(forms)) {
    const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=100&format=json&origin=*`), j = await r.json().catch(() => ({})); if (!j.query) { say(p, n, r.status, JSON.stringify(j).slice(0, 160)); continue; }
    const l = j.query.search, df = new Map(); got[n] = l.map(x => x.title); for (const x of l) for (const w of new Set(clean(x.snippet).match(/[a-z-]{4,}/g))) df.set(w, (df.get(w) || 0) + 1);
    say(p, '|', n, 'total', j.query.searchinfo.totalhits, 'read', l.length, 'with the words in the snippet', l.filter(x => clean(x.snippet).includes(p) || x.title.toLowerCase().includes(p)).length, 'links or templates in the snippet', l.filter(x => /\[\[|\{\{|\|/.test(x.snippet)).length, 'of the first 20 now', got.now.slice(0, 20).filter(t => got[n].includes(t)).length, [...df].sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x.join(':')).join(' '));
  }
}));
