// Wikipedia: which form of the question leaves out navigation boxes and still finds the plural? And do short descriptions come along? Counts and words only.
const say = (...a) => console.log('##', ...a), clean = s => s.replace(/<[^>]+>/g, '').replace(/&\w+;/g, ' ').toLowerCase(), wait = ms => new Promise(r => setTimeout(r, ms));
for (const [p, s] of [['electric car', 'electric cars'], ['large language model', 'large language models'], ['vector database', 'vector databases']]) {
  for (const [n, q] of Object.entries({ now: `"${p}"`, both: `"${p}" insource:"${p}"`, words: `"${p}" ${p.split(' ').map(w => 'insource:' + w).join(' ')}`, or: `insource:"${p}" OR insource:"${s}"`, plural: `insource:"${s}"` })) {
    const t = Date.now(), r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=100&prop=description&list=search&srsearch=${encodeURIComponent(q)}&srlimit=100&format=json&formatversion=2&origin=*`), j = await r.json().catch(() => ({})); if (!j.query) { say(p, n, r.status, JSON.stringify(j).slice(0, 200)); await wait(4000); continue; }
    const l = j.query.search, d = new Map((j.query.pages || []).map(x => [x.title, x.description]));
    say(p, '|', n, 'total', j.query.searchinfo?.totalhits, 'read', l.length, 'phrase in snippet or title', l.filter(x => clean(x.snippet).includes(p) || x.title.toLowerCase().includes(p)).length, 'plural', l.filter(x => clean(x.snippet).includes(s)).length, 'with a description', l.filter(x => d.get(x.title)).length, 'ms', Date.now() - t, 'continue', Object.keys(j.continue || {}).join(','), 'warn', JSON.stringify(j.warnings || 0).slice(0, 200)); await wait(2500);
  }
}
