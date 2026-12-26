// The news sites of Greece, in the order of how often they are opened in Greece. No network and no DOM.
// It began as update.py in github.com/theoko/greece-news-sites. The order comes from the Chrome UX Report, which puts every site of a country in a group once a month: the top 1,000, the top 5,000 and so on.
export const GROUPS = [1000, 5000, 10000, 50000, 100000, 500000, 1000000];
/** Raise it when a rule below changes, so that the collector reads the months again. */
export const RULES = 4;
/** Left out: pages of front pages, weather and other addresses that are no publisher, such as two town halls, a laboratory and a shop for work clothes, and titles from outside Greece. */
const SKIP = new Set('weather.gr k24.net akous.gr athensparty.com demokritos.gr atticaradios.gr mad.tv protoselidaefimeridon.gr protoselida-efimerides.gr topgeargreece.gr greekreporter.com thenationalherald.com greeknewsonline.com eleftheria.co.uk actioninsports.com cyprusnews.eu cytoday.eu omonoianews.com pafospress.com paideia-news.com philenews.com sigmalive.com sportscy.net biotypos.gr cityofxanthi.gr idealpress.gr trikalacity.gr'.split(' '));
export const skip = d => SKIP.has(d) || /\.cy$/.test(d);

/** The name of a site without "www." and "m.", or '' when it is none. */
export function hostOf(address) {
  const s = String(address || '').trim(); let u; try { u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'http://' + s); } catch { return ''; }
  const d = u.hostname.toLowerCase().replace(/\.$/, '').replace(/^(?:www|m)\.(?=[^.]+\.)/, ''); return /^https?:$/.test(u.protocol) && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) && !/^[\d.]+$/.test(d) ? d : '';
}
/** One month of the report, lines of "origin,rank": site => 1 for the first group, 2 for the second and so on. The best of its addresses counts. */
export function month(text) {
  const all = new Map(); for (const line of text.split('\n')) { const i = line.lastIndexOf(','), g = GROUPS.indexOf(+line.slice(i + 1)) + 1; if (i < 1 || !g) continue; const d = line.slice(0, i).replace(/^https?:\/\/(?:(?:www|m)\.(?=[^.]+\.))?/, ''), old = all.get(d); if (!old || g < old) all.set(d, g); } return all;
}
/** The months that end with the one given, the oldest first: "2026-11" and 3 give 2026-09, 2026-10 and 2026-11. */
export function monthsTo(last, n) { const [y, m] = last.split('-').map(Number); return Array.from({ length: n }, (_, i) => new Date(Date.UTC(y, m - n + i, 1)).toISOString().slice(0, 7)); }

// Region, place, and how the place is written in an address.
const PLACES = [
  ['Attica', 'Piraeus', /peirai|pirae|peirea/], ['Attica', 'Attica', /att?iki|attica|marousi|halandri|xalandri|glyfad|kifisi|perister|elefsin|salamin|aigina|aegina/],
  ['Central Macedonia', 'Thessaloniki', /thess?alonik|salonik|^thess?(?=news|today|post|live|-|today)|-thes$|typosthes|lagada/], ['Central Macedonia', 'Pella', /^pella|aridai|giannits|edessa/], ['Central Macedonia', 'Pieria', /pieri|katerin/], ['Central Macedonia', 'Imathia', /imathi|veroia|veria|naoussa/], ['Central Macedonia', 'Kilkis', /kilkis/], ['Central Macedonia', 'Serres', /^serr(?:es|ai)/], ['Central Macedonia', 'Chalkidiki', /(?:ch|h|x)alkidik/],
  ['Thessaly', 'Larissa', /lariss?a|t[iy]rnav|elasson/], ['Thessaly', 'Volos and Magnesia', /magnisi|magnesi|^volos/], ['Thessaly', 'Trikala', /trikal|trikki|kala(?:mp|b)ak|meteoron/], ['Thessaly', 'Karditsa', /kardits|mouzaki/], ['Thessaly', 'Thessaly', /thessalia/],
  ['Crete', 'Chania', /[hx]ani(?:a|o)|chania|zarpanews/], ['Crete', 'Rethymno', /reth(?:nea|em|im|ym)/], ['Crete', 'Heraklion', /irakl|herakl|candia|maleviz/], ['Crete', 'Lasithi', /lasit|ierapetr|^sitia/], ['Crete', 'Crete', /(?<!se)cret[ae]|krit[ih](?!k)/],
  ['Western Greece', 'Achaea', /patra|patrin|^aigio|ach?aia|axaia|ahaia/], ['Western Greece', 'Aetolia-Acarnania', /agrini|akarnan|aitol|nafpakt|mesolog|messolong|xiromer|katouna/], ['Western Greece', 'Elis', /^ilia(?!s)|ileia|amaliad/],
  ['Peloponnese', 'Argolis', /argol|nafpli/], ['Peloponnese', 'Corinthia', /korinth|corinth/], ['Peloponnese', 'Arcadia', /arkadi|arcadi|tripoli(?!t)/], ['Peloponnese', 'Laconia', /lakoni|laconi|^sparti/], ['Peloponnese', 'Messenia', /mess?ini|kalamata/], ['Peloponnese', 'Peloponnese', /pelop?onn?[ie]s/],
  ['Epirus', 'Ioannina', /ioannin|giannena|yannena/], ['Epirus', 'Preveza', /prevez/], ['Epirus', 'Arta', /^arta(?=news|press|voice|live|-)/], ['Epirus', 'Thesprotia', /thesprot|igoumen/], ['Epirus', 'Epirus', /epirus|epeiros|^ipeiro/],
  ['Eastern Macedonia and Thrace', 'Kavala', /kavala/], ['Eastern Macedonia and Thrace', 'Drama', /^drama(?=news|press|voice|live|-|in$)/], ['Eastern Macedonia and Thrace', 'Xanthi', /xanthi/], ['Eastern Macedonia and Thrace', 'Rhodope', /komotini|rodopi/], ['Eastern Macedonia and Thrace', 'Evros', /evros|alexandroupol|orestiad/], ['Eastern Macedonia and Thrace', 'Thrace', /thraki/],
  ['Western Macedonia', 'Kozani', /kozani|ptolema|eordai/], ['Western Macedonia', 'Kastoria', /kastori/], ['Western Macedonia', 'Florina', /florin/], ['Western Macedonia', 'Grevena', /greven/],
  ['Central Greece', 'Euboea', /^evia|(?:ch|h|x)alkida/], ['Central Greece', 'Boeotia', /viotia|voiotia|livadeia|^thiva/], ['Central Greece', 'Phthiotis', /^lamia|fthioti/], ['Central Greece', 'Phocis', /fokida|amfiss/], ['Central Greece', 'Evrytania', /evr[yi]tan|karpenis/],
  ['Ionian Islands', 'Corfu', /corfu|kerk[yi]ra/], ['Ionian Islands', 'Kefalonia', /kefall?[oi]ni/], ['Ionian Islands', 'Zakynthos', /zak[yi]nth|^zante/], ['Ionian Islands', 'Lefkada', /lefkad/], ['Ionian Islands', 'Ithaca', /^itha[kc]/],
  ['North Aegean', 'Lesbos', /lesvos|m[yi]tilin/], ['North Aegean', 'Chios', /^(?:ch|x|h)ios/], ['North Aegean', 'Samos and Ikaria', /^samos|ikaria/], ['North Aegean', 'Lemnos', /^l[ie]mnos/],
  ['South Aegean', 'Rhodes', /^rodos|^rhodes|rodiaki/], ['South Aegean', 'Kos', /^kos(?=news|voice|today|press|live|24|-)/], ['South Aegean', 'Kalymnos', /kal[yi]mn/], ['South Aegean', 'Leros', /^leros/], ['South Aegean', 'Karpathos', /karpath/], ['South Aegean', 'Syros', /^s[yi]ros/], ['South Aegean', 'Naxos', /^naxos/], ['South Aegean', 'Paros', /^paros|parian/], ['South Aegean', 'Santorini', /santorini/], ['South Aegean', 'Mykonos', /m[yi]konos/], ['South Aegean', 'Milos', /^milos/], ['South Aegean', 'Tinos', /^tinos/], ['South Aegean', 'Cyclades', /[ck][yi][ck]lad/], ['South Aegean', 'Dodecanese', /dode[ck]an/],
];
/** Papers of a place that their address does not name, or names wrongly: Pyli is near Trikala, and Candianews writes about television. */
const HOME = { 'voria.gr': 'Thessaloniki', 'thestival.gr': 'Thessaloniki', 'parallaxi.gr': 'Thessaloniki', 'karfitsa.gr': 'Thessaloniki', 'makthes.gr': 'Thessaloniki', 'emakedonia.gr': 'Thessaloniki', 'patris.gr': 'Heraklion', 'pelop.gr': 'Achaea', 'thebest.gr': 'Achaea', 'taxydromos.gr': 'Volos and Magnesia', 'e-thessalia.gr': 'Volos and Magnesia', 'eleftheria.gr': 'Larissa', 'xronos.gr': 'Rhodope', 'dimokratiki.gr': 'Rhodes', 'alithia.gr': 'Chios', 'tharrosnews.gr': 'Messenia', 'flashnews.gr': 'Crete',
  'parallaximag.gr': 'Thessaloniki', 'rthess.gr': 'Thessaloniki', 'veriotis.gr': 'Imathia', 'faretra.info': 'Imathia', 'olympiobima.gr': 'Pieria', 'gegonota.news': 'Volos and Magnesia', 'neosagon.gr': 'Karditsa', 'goodnet.gr': 'Rethymno', 'tempo24.news': 'Achaea', 'sinidisi.gr': 'Aetolia-Acarnania', 'apela.gr': 'Laconia', 'eleftheriaonline.gr': 'Messenia', 'fouit.gr': 'Kastoria', 'kozan.gr': 'Kozani', 'e-ptolemeos.gr': 'Kozani', 'imerazante.gr': 'Zakynthos', 'enimerosi.com': 'Corfu', 'koinignomi.gr': 'Syros', 'stonisi.gr': 'Lesbos', 'emprosnet.gr': 'Lesbos', 'politischios.gr': 'Chios', 'thriassio.gr': 'Attica',
  'proininews.gr': 'Kavala', 'typos-i.gr': 'Ioannina', 'proinoslogos.gr': 'Ioannina', 'eidisis.gr': 'Kilkis', 'thenewspaper.gr': 'Volos and Magnesia', 'laosnews.gr': 'Imathia', 'anepikairos.gr': 'Imathia', 'ermisnews.gr': 'Zakynthos', 'aixmi-news.gr': 'Aetolia-Acarnania', 'thermonews.gr': 'Aetolia-Acarnania', 'kidiesnews.gr': 'Aetolia-Acarnania', 'paratiritis-news.gr': 'Rhodope', 'milletgazetesi.gr': 'Thrace', 'notospress.gr': 'Peloponnese', 'astrosnews.gr': 'Arcadia', 'stagonnews.gr': 'Trikala', 'pylinews.gr': 'Trikala', 'lionnews.gr': 'Serres', 'infonews24.gr': 'Serres', 'svouranews.gr': 'Kastoria', 'aegeanews.gr': 'Kos', 'newshub.gr': 'Crete', 'antilalospress.gr': 'Heraklion', 'aera.gr': 'Chania', 'proinos-typos.gr': 'Drama', 'thitanews.gr': 'Thessaloniki', 'tomistinenimerosi.gr': 'Preveza', 'matchnews.gr': 'Achaea', 'candianews.gr': '' };
/** Where a site writes about, as { place, region }, or null for the whole country. */
export function placeOf(domain) { const own = HOME[domain], n = domain.replace(/\.[^.]+$/, ''), p = own !== undefined ? PLACES.find(x => x[1] === own) : PLACES.find(x => x[2].test(n)); return p ? { place: p[1], region: p[0] } : null; }

const ABOUT = [
  ['Sport', /(?<!tran)sport|sdna|gazzetta|goal|athlo|athl[ei]tik|filathl|soccer|football|podosf|tennis|voll?ey|basket|running|^contra$|match|^liga|^to10$|fosonline|monobala|thrylos|newspao|^paok|^aek/],
  ['Business', /capital|money|euro2day|bank|financ|econom|oikonom|business|naftempor|powergame|insider|forbes|fortune|sofokleous|^ot$|mononews|energ|imerisia|taxheaven|shipping|nautil|^reporter$/],
  ['Defence', /defen[cs]e|onalert|militaire|army|pentapostagma/], ['Farming', /agro(?!t?ouris)|olivenews|ypaithros/], ['Church', /orthodox|romfea|ekklisi/], ['Cars', /auto|moto(?!r?way)/], ['Health', /health|ygei|pharma|medic/],
  ['Building and transport', /ypodom|limenik|transport/], ['Culture', /culture|book|theat|cinema|^lifo$|athinorama/], ['Technology', /tech/], ['Celebrities', /tlife|gossip|youweekly/], ['Education', /^esos$|alfavita/], ['Local government', /aftodioik/],
];
export const SUBJECTS = new Set(ABOUT.map(a => a[0]));
/** Subjects that an address does not name. Rednews and Pressaris are for the followers of a club. */
const OWN = { 'rednews.gr': 'Sport', 'pressaris.gr': 'Sport', 'fpress.gr': 'Business', 'metaforespress.gr': 'Building and transport', 'znews.gr': 'Celebrities', 'classicalmusic.gr': 'Culture', 'tvfreaks.gr': 'Celebrities', 'yupiii.gr': 'Celebrities' };
/** What a site writes about, read from its address in most cases. '' for news of every kind. */
export const aboutOf = domain => OWN[domain] || ABOUT.find(a => a[1].test(domain.replace(/\.[^.]+$/, '')))?.[0] || '';

const NEWS = /news|(?<!ex)press(?!o)|(?<!cu|en)typos|enimero|enhmero|efimerid|eidis|eidhs|eidhseis|gazet|kathimer|epikair|proino/, SMALL = /live|nea|foni|voice|vima|post|now|today|times|24|city|info|report|opinion|gnomi|apops|online|simera/;
/** Does an address look like a news site? Either it has a word such as news or press, or the name of a place and a smaller word such as live or voice. */
export function looks(domain) { const [n, end, more] = domain.split('.'); if (more || !end) return false; const at = placeOf(domain); if (end !== 'gr' && !(at && /^(com|eu|net|info|news|org)$/.test(end))) return false; return NEWS.test(n) || Boolean(at && SMALL.test(n)); }

/** The answer of Wikidata as site => { name, year }. An address with a path is the page of a paper inside another site, and is left out. */
export function fromWikidata(json) {
  const out = new Map(); for (const b of json?.results?.bindings || []) { const at = b.site?.value || '', d = hostOf(at); let path = ''; try { path = new URL(at).pathname.replace(/\/(?:gr|el|index\.\w+)?\/?$/, ''); } catch { continue; } if (!d || path || skip(d)) continue; const year = +(b.start?.value || '').slice(0, 4) || 0, old = out.get(d); out.set(d, { name: old?.name || b.en?.value || b.el?.value || '', year: old?.year && year ? Math.min(old.year, year) : old?.year || year }); } return out;
}
export const QUERY = 'SELECT ?site ?el ?en ?start WHERE { VALUES ?kind { wd:Q11032 wd:Q1110794 wd:Q1153191 wd:Q17232649 wd:Q192283 } ?item wdt:P31 ?kind ; wdt:P17 wd:Q41 ; wdt:P856 ?site . OPTIONAL { ?item rdfs:label ?el FILTER(lang(?el)="el") } OPTIONAL { ?item rdfs:label ?en FILTER(lang(?en)="en") } OPTIONAL { ?item wdt:P571 ?start } }';

/**
 * The list as it is saved. `read` is a list of [month, site => group or null], the oldest first; null is a month that did not load.
 * A site is [address, name, year it began, where it is known from: s by hand, r read in the report, w Wikidata, n its address alone, and one character a month: 1 to 7 for the group, 0 for not in the report, ? for not read]. With `world`, the worldwide report as site => group, a sixth entry is the group there, 0 for none.
 */
export function build(seed, wiki, read, { moved = {}, more = new Map(), world = null } = {}) {
  const now = [...read].reverse().find(r => r[1])?.[1] || new Map(), all = new Map(); for (const [old, name] of seed) { const d = moved[old] || old; if (!skip(d) && !all.has(d)) all.set(d, [name, wiki.get(d)?.year || wiki.get(old)?.year || 0, 's']); }
  for (const [d, name] of more) if (!all.has(d)) all.set(d, [name, wiki.get(d)?.year || 0, 'r']);
  for (const [d, w] of wiki) if (!all.has(d)) all.set(d, [w.name || d, w.year, 'w']); for (const [d, g] of now) if (g <= 3 && !all.has(d) && !skip(d) && looks(d)) all.set(d, [d, 0, 'n']);
  return [...all].map(([d, [name, year, from]]) => [d, name, year, from, read.map(r => (r[1] ? r[1].get(d) || 0 : '?')).join(''), ...(world ? [world.get(d) || 0] : [])]).filter(s => s[3] === 's' || /[1-7]/.test(s[4])).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}

const OUT = GROUPS.length + 1, steps = codes => [...codes].filter(c => c !== '?').map(c => +c || OUT), mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : OUT);
/** The saved list for the page: ordered by the average group of the last 12 months, then by the newest group, then by the group in the worldwide report, then by all months. Sites with the same numbers share a rank. */
export function ranked(data) {
  const rows = data.sites.filter(s => !skip(s[0])).map(([domain, name, year, from, codes, world = 0]) => ({ domain, name, year, from, codes, world, about: aboutOf(domain), ...(placeOf(domain) || { place: '', region: '' }), group: +codes.at(-1) || 0, year12: mean(steps(codes.slice(-12))), all: mean(steps(codes)) }));
  const by = (a, b) => a.year12 - b.year12 || (a.group || OUT) - (b.group || OUT) || (a.world || OUT) - (b.world || OUT) || a.all - b.all; rows.sort((a, b) => by(a, b) || a.name.localeCompare(b.name, 'en'));
  rows.forEach((r, i) => { const p = rows[i - 1]; r.rank = p && !by(p, r) ? p.rank : i + 1; }); return rows;
}
/** Which sites changed group: the last three months next to the same three a year before, by one group or more. `up` and `down` with the largest change first, `fresh` for those that were not in the report then. */
export function moves(rows) {
  const up = [], down = [], fresh = []; for (const r of rows) { const a = steps(r.codes.slice(-15, -12)), b = steps(r.codes.slice(-3)); if (a.length < 3 || b.length < 3) continue; const was = mean(a), is = mean(b), by = was - is; if (was === OUT) { if (b.every(x => x < OUT)) fresh.push({ ...r, by }); } else if (by >= 1) up.push({ ...r, by, was, is }); else if (by <= -1) down.push({ ...r, by, was, is }); }
  const large = (x, y) => Math.abs(y.by) - Math.abs(x.by) || x.rank - y.rank; return { up: up.sort(large), down: down.sort(large), fresh: fresh.sort(large) };
}
const bare = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ');
/** The rows that fit what was picked. `place` is a region or a place, "-" for the whole country. */
export function filter(rows, { text = '', place = '', about = '', sure = false } = {}) { const w = bare(text).split(/\s+/).filter(Boolean); return rows.filter(r => (!place || (place === '-' ? !r.place : r.region === place || r.place === place)) && (!about || (about === '-' ? !r.about && !r.place : r.about === about)) && (!sure || r.from !== 'n') && w.every(x => bare(`${r.name} ${r.domain} ${r.place} ${r.region} ${r.about}`).includes(x))); }
/** Regions with their places and how many sites each has. */
export function regions(rows) { const m = new Map(); for (const r of rows) if (r.region) { const e = m.get(r.region) || { n: 0, places: new Map() }; e.n++; e.places.set(r.place, (e.places.get(r.place) || 0) + 1); m.set(r.region, e); } return [...m].map(([name, e]) => ({ name, n: e.n, places: [...e.places].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)); }
export const groupName = g => (g ? `top ${GROUPS[g - 1].toLocaleString('en-US')}` : 'not in the report');
/** How long a site has been in its group: "for 24 months", or since when. */
export function since(codes, months) { let i = codes.length - 1; while (i > 0 && codes[i - 1] === codes.at(-1)) i--; return i ? `since ${months[i]}` : `all ${codes.length} months`; }
export const table = (rows, data) => [['news_rank', 'country', 'domain', 'name', 'group', 'average_group_12_months', 'group_worldwide', 'about', 'place', 'region', 'since', 'known_from', 'month'], ...rows.map(r => [r.rank, 'Greece', r.domain, r.name, r.group ? GROUPS[r.group - 1] : '', r.year12.toFixed(2), r.world ? GROUPS[r.world - 1] : '', r.about, r.place, r.region, r.year || '', { s: 'by hand', r: 'the names in the report', w: 'Wikidata', n: 'its address' }[r.from], data.month])];
