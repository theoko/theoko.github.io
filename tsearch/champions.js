// "Who won the world cup in 2010", "πόσα Μουντιάλ έχει η Βραζιλία", "euro 2004", "next olympics", "ποιος έχει τα περισσότερα Champions League": which competition a search is about, what it wants to know, and the answer from the lists in champion-list.js. No DOM and no network here.
import { fold } from './figures.js'; import { nameOf, codeOf } from './clubs.js'; import { tongue } from './tongue.js'; import { COMPS, GAMES, NAMES, PARTS } from './champion-list.js'; import { COUNT, FILL, MOST, NEXT, WHEN, WHERE, WINS, WON, w } from './champion-words.js'; import { answerTennis, tennis } from './tennis.js';

const CUP = 'παγκοσμι(?:ο|ου|α|ων) κυπελλ(?:ο|ου|α|ων)(?: ποδοσφαιρου)?';
/** The ways to name the football league of a country: by the country and by the word for its people. The "English championship" is the second league, so it is no way to name the first. */
const league = (en, land, el, xora) => `${en} ${en === 'english' ? '(?:(?:football |soccer )(?:league|championships?)|(?:football |soccer )?champions)' : '(?:football |soccer )?(?:league|championships?|champions)'}|(?:football |soccer )?(?:league|championships?|champions) (?:in|of) ${land}|${el}(?:ο|α|ου) πρωταθλημα(?:τα|τοσ)?(?: ποδοσφαιρου)?|πρωταθλημα(?:τα|τοσ)? (?:ποδοσφαιρου )?(?:στην? |τησ )?${xora}σ?|πρωταθλητ(?:ησ|εσ|ρια|ριεσ) (?:στην? |τησ )?${xora}σ?`, LEAGUES = ['laliga', 'seriea', 'premier', 'bundesliga', 'ligue1'];
/** Every way to name a competition, the narrow ones first. */
const WAYS = Object.entries({
  women: `(?:fifa )?(?:women'?s?|female|ladies'?) (?:football |soccer )?world cups?|(?:μουντιαλ|${CUP}) (?:των )?γυναικων|γυναικειο(?:υ)? μουντιαλ`,
  world: `(?:fifa )?(?:men'?s )?(?:football |soccer )?world cups?(?: football| soccer)?|mundials?|μουντιαλ|${CUP}|παγκοσμια(?= (?:εχει|εχουν|πηρε))`,
  europa: '(?:uefa )?europa leagues?|uefa cups?|γιουροπα λιγκ|κυπελλ(?:ο|ου|α) (?:ουεφα|uefa)', premier: `(?:english )?premier leagues?|epl|πρεμιερ λιγκ|${league('english', 'england', 'αγγλικ', 'αγγλια')}`,
  laliga: `la ?ligas?|λα ?λιγκα|${league('spanish', 'spain', 'ισπανικ', 'ισπανια')}`, seriea: `serie a|σεριε α|scudett[io]s?|σκουντετο|${league('italian', 'italy', 'ιταλικ', 'ιταλια')}`, bundesliga: `bundesligas?|μπουντεσ ?λιγκασ?|${league('german', 'germany', 'γερμανικ', 'γερμανια')}`, ligue1: `ligue (?:1|one)|λιγκ (?:1|εν|ενα)|${league('french', 'france', 'γαλλικ', 'γαλλια')}`,
  cup: `greek (?:football |soccer )?cups?(?: final)?|κυπελλ(?:ο|ου|α) (?:ποδοσφαιρου )?ελλαδ(?:ασ|οσ)(?: ποδοσφαιρου)?|ελληνικ(?:ο|α|ου) κυπελλ(?:ο|α|ου)|κυπελλα(?= (?:εχει|εχουν|πηρε|κερδισε) (?:παρει |κερδισει )?(?:ο |η |το )?(?:${['OLY', 'PAO', 'AEK', 'PAOK', 'ARIS', 'AEL', 'IRA', 'OFI', 'PANI'].map(k => NAMES[k][2]).join('|')})$)`,
  copa: 'copas? americas?|κοπα αμερικα', nations: '(?:uefa )?nations leagues?|νεισονσ λιγκ', tour: '(?:le )?tours? (?:de )?france|τουρ ντε φρανσ|(?:ποδηλατικ(?:οσ|ο|ου) )?γυρ(?:οσ|ο|ου|οι|ουσ) (?:τησ )?γαλλιασ',
  weuro: "(?:uefa )?(?:women'?s?|female|ladies'?) (?:uefa )?(?:euros?|european (?:football |soccer )?championships?)|euro (?:των )?γυναικων",
  ucl: '(?:uefa )?champions leagues?|ucl|european cups?|τσαμπιονσ λιγκ|κυπελλ(?:ο|ου|α) πρωταθλητριων', conference: '(?:uefa )?(?:europa )?conference leagues?|κονφερενσ λιγκ',
  euroleague: 'euroleagues?|ευρωλιγκ(?:α|ασ|εσ)?|γιουρολιγκ|ευρωπαικα(?= (?:εχει|εχουν|πηρε|κερδισε) (?:παρει |κερδισει )?(?:ο |η |το )?(?:παναθηναικοσ|παο|ολυμπιακοσ)$)', eurovision: '(?:esc|eurovision)(?: song contests?)?|γιουροβιζιον',
  euro: '(?:uefa )?european (?:football |soccer )?championships?|ευρωπαικ(?:ο|ου|α) πρωταθλημα(?:τα|τοσ)? ποδοσφαιρου|(?:uefa )?euros?(?: cup| football)?|γιουρο|ευρω(?= (?:του )?(?:19|20)\\d\\d)',
  nba: '(?:πρωταθλημα(?:τα)?|πρωταθλητ(?:ησ|εσ|ρια)|τιτλο(?:σ|ι|υσ)|δαχτυλιδια?) (?:του |στο |του στο )?nba|nba',
  basket: '(?:ελληνικ(?:ο|α) )?πρωταθλημα(?:τα|τοσ)?(?: ελλαδασ)? (?:στο |του )?μπασκετ|πρωταθλητ(?:ησ|εσ|ρια|ριεσ) ελλαδασ (?:στο |του )?μπασκετ|greek basketball (?:league|championships?)(?: titles?)?|greek basket league',
  greece: '(?:ελληνικ(?:ο|α|ου) )?πρωταθλημα(?:τα|τοσ)?(?: ελλαδασ| ελλαδοσ)?(?: (?:στο |του )?ποδοσφαιρου?)?|πρωταθλητ(?:ησ|εσ|ρια|ριεσ) ελλαδασ(?: (?:στο |του )?ποδοσφαιρου?)?|σουπερ λιγκ(?: ελλαδασ)?|super league (?:greece|ελλαδασ)|(?:greek (?:football |soccer )?|football )(?:super league|league|championships?|champions?)(?: (?:of|in) greece)?',
  bowl: 'super ?bowls?|σουπερ μπολ', f1: '(?:f1|f 1|formula (?:1|one)|φορμουλα (?:1|ενα))',
  winter: "(?:winter|χειμεριν(?:οι|ουσ|ων)) (?:olympics?(?: games)?|ολυμπιακ(?:οι|ουσ|ων)(?: αγων(?:εσ|ων))?)|χειμερινη ολυμπιαδα", summer: "(?:summer|θεριν(?:οι|ουσ|ων)) (?:olympics?(?: games)?|ολυμπιακ(?:οι|ουσ|ων)(?: αγων(?:εσ|ων))?)",
  olympics: "olympics(?: games)?|olympic games|olympic(?= (?:host )?cit(?:y|ies)| hosts?)|ολυμπιακ(?:οι|ουσ|ων) αγων(?:εσ|ων)|ολυμπιακοι(?= (?:του )?(?:18|19|20)\\d\\d)|ολυμπιαδ(?:α|ασ|εσ)",
}).map(([id, s]) => [id, new RegExp(`(?<![\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, 'u')]);
const NOT_ONE = w('scotland|wales|northern ireland|σκωτια(?:σ)?|ουαλια(?:σ)?|βορεια(?:σ)? ιρλανδια(?:σ)?');
const roman = s => { const v = { i: 1, v: 5, x: 10, l: 50 }; return [...s].reduce((n, c, i) => n + (v[c] < (v[s[i + 1]] || 0) ? -v[c] : v[c]), 0); };

const whole = new Map(), is = (key, s) => { if (!whole.has(key)) whole.set(key, new RegExp(`^(?:${NAMES[key][2]})$`, 'u')); return whole.get(key).test(s); };
/** The keys that stand in a list: winners, finalists or hosts. */
const inList = new Map(), keysOf = id => { if (!inList.has(id)) inList.set(id, new Set([...(COMPS[id] || GAMES[id]).rows.flatMap(r => [...(r.w || []), ...(r.r || []), ...(COMPS[id]?.club ? [] : r.h)]), ...Object.keys({ ...COMPS[id]?.ever, ...COMPS[id]?.struck })])); return inList.get(id); };
/** What a name means in one competition: a key of the list, the letters of a country, or ''. England plays football by itself and sings with the United Kingdom. */
function named(id, text) {
  const s = text.replace(/^(?:the|ο|η|το|οι|τα|τη|την|τον|του|τησ|των|στην?|στον?) /, '').replace(/['’]s$/, ''), keys = keysOf(id); if (!s || NOT_ONE.test(s)) return '';
  for (const k of keys) if (NAMES[k] && is(k, s)) return k; if (COMPS[id]?.club) return ''; if (is('EN', s)) return keys.has('EN') ? 'EN' : 'GB'; const c = codeOf(s); return c === 'GB' && keys.has('EN') ? '' : c;
}
const cities = l => new Map(l.flatMap(id => GAMES[id].rows.flatMap(r => r.city.map(c => [fold(c).replace(/’/g, "'"), fold(r.city[0])]))));

/** What a search about a competition wants: { comp, ask: 'year' | 'latest' | 'most' | 'name' | 'when' | 'next' | 'host' | 'hosted' | 'hosts', year, name, el, plain }, or null. comp is a key of COMPS, or 'summer', 'winter' or 'olympics', or 'tennis' with what tennis.js reads. plain: only a name and a year, such as "euro 2004". */
export function champions(query, today) {
  let f = fold(String(query).normalize('NFC')).replace(/’/g, "'").replace(/[?;.!,:"“”«»()\u037e]+/g, ' ').replace(/\s+/g, ' ').trim(); if (!f || f.length > 90) return null; const el = /[α-ω]/.test(f), now = +today.slice(0, 4);
  const slam = tennis(f, el, now); if (slam) return slam; let id = '', q = ''; for (const [k, re] of WAYS) { const m = re.exec(f); if (m) { id = k; q = (f.slice(0, m.index) + '§' + f.slice(m.index + m[0].length)).trim(); break; } }
  if (!id) { const x = /^(.+?) (?:championships?|titles?|rings?)$/.exec(f), k0 = x && named('nba', x[1]); if (k0) return { comp: 'nba', ask: 'name', name: k0, el }; const m = /^how many (?:(nba )?(?:championships?|titles?|rings?)|(?:world )(?:championships?|titles?)|(?:football |soccer )?league (?:titles?|championships?)|leagues?) (?:has|have|did|does|do) (.+?)(?: (?:won|win|have|has|got))?$/.exec(f); if (!m) return null; const s = m[2], k = named('nba', s) ? 'nba' : / /.test(s) && named('f1', s) ? 'f1' : /^how many (?:(?:football |soccer )?league (?:titles?|championships?)|championships?|leagues?) /.test(f) ? ['greece', ...LEAGUES].find(c => named(c, s)) : ''; return k ? { comp: k, ask: 'name', name: named(k, s), el } : null; }
  const said = f.slice(q.indexOf('§'), f.length - (q.length - q.indexOf('§') - 1)); let year = 0;
  q = q.replace(/(?<!\d)((?:18|19|20)\d\d) ?[-–/] ?((?:\d\d)?\d\d)(?!\d)/, (m, a, b) => { const y = b.length === 4 ? +b : +(a.slice(0, 2) + b) + (b === '00' ? 100 : 0); if (y !== +a + 1) return m; year = y; return ' '; });
  if (!year) q = q.replace(/(?<!\d)((?:18|19|20)\d\d)(?!\d)/, (m, a) => { year = +a; return ' '; }); if (!year) q = q.replace(/(?:του |')(\d\d)(?!\d)/, (m, a) => { year = +a > 40 ? 1900 + +a : 2000 + +a; return ' '; });
  if (!year) q = q.replace(w("(?:this|last) year(?:'s)?|φετοσ|φετιν\\p{L}*|περυ?σι(?:ν\\p{L}*)?"), m => { year = now - (/^(?:last|περ)/.test(m) ? 1 : 0); return ' '; });
  if (id === 'bowl' && !year) q = q.replace(/§ (\d{1,2}|[ivxl]+)(?= |$)/, (m, a) => { const n = /\d/.test(a) ? +a : roman(a); if (n < 1 || n > 99) return m; year = 1966 + n; return '§'; });
  if (/\d/.test(q)) return null; q = q.replace(/\s+/g, ' ').trim(); const rest = q.replace('§', ' ').replace(/ - | vs?\.? /g, ' ').split(' ').filter(Boolean), left = rest.filter(x => !FILL.test(x)).join(' '); if (id === 'greece' && left && !named(id, left)) id = LEAGUES.find(k => named(k, left)) || id; if (LEAGUES.includes(id) && w('world|cups?|παγκοσμι\\p{L}*|κυπελλ\\p{L}*|ευρωπα\\p{L}*').test(q)) return null;
  const games = !COMPS[id], comp = COMPS[id] || null, base = { comp: id, el, ...(year && { year }) };
  const twin = { world: 'women', euro: 'weuro' }[id]; if (twin && year && !comp.rows.some(r => r.y === year) && !comp.next.some(r => r.y === year) && [...COMPS[twin].rows, ...COMPS[twin].next].some(r => r.y === year)) return champions(f.slice(0, f.indexOf(said)) + (el ? `${said} γυναικων` : `women's ${said}`) + f.slice(f.indexOf(said) + said.length), today);
  const won = WON.test(q) || /πρωταθλητ|champions?$/.test(said) && id !== 'ucl', where = WHERE.test(q) && !WINS.test(q), next = NEXT.test(q);
  if (id === 'euro' && /^euros?$/.test(said) && !(WINS.test(q) || next || (year && !/^\d/.test(f)))) return null;
  if (games) {
    const l = id === 'olympics' ? ['summer', 'winter'] : [id], known = cities(l); if (won && !where) return null;
    if (left) { const name = known.get(left) || named('summer', left) || ''; if (!name || year) return year && name ? { ...base, ask: 'year' } : null; return { ...base, ask: 'hosted', name, ...(!COUNT.test(q) && !WHEN.test(q) && !where && { plain: true }) }; }
    if (year) return { ...base, ask: 'year', ...(!where && !WHEN.test(q) && { plain: true }) }; if (next || WHEN.test(q)) return { ...base, ask: 'next' }; return where ? { ...base, ask: 'hosts' } : null;
  }
  const ends = /^(?:(?:who|what|which|has|have|did|does|do|was|were|is|the|of|by|ποιοσ|ποια|ο|η|το|του|τησ) )+| (?:won|win|has|have|the|of|in|by|πηρε|κερδισε|εχει|του|τησ|στο|στη|στην)$/g; let name = ''; if (left) { name = named(id, left) || named(id, q.replace('§', ' ').replace(/\s+/g, ' ').trim().replace(ends, '')); if (!name) { const two = left.split(' '); for (let i = 1; i < two.length && !name; i++) if (year && named(id, two.slice(0, i).join(' ')) && named(id, two.slice(i).join(' '))) name = named(id, two.slice(0, i).join(' ')); } if (!name) return null; }
  if (year) { if (!won && !where && !WHEN.test(q) && !w('final|finals|τελικ\\p{L}*|score|σκορ').test(q) && (['nba', 'f1', 'greece', 'basket', 'premier'].includes(id) || name)) return null; if (where && comp.rows.some(r => r.h.length)) return { ...base, ask: 'host' }; if (where && !comp.next?.some(r => r.y === year)) return null; return { ...base, ask: 'year', ...(!won && !where && { plain: true }) }; }
  if (name) { if (where) return comp.rows.some(r => r.h.includes(name)) || (!comp.club && comp.rows.some(r => r.h.length)) ? { ...base, ask: 'hosted', name } : null; if (WHEN.test(q) && (won || el)) return { ...base, ask: 'when', name }; return won || COUNT.test(q) || (el && w('εχει|εχουν|πηρε').test(q)) ? { ...base, ask: 'name', name } : null; }
  if (MOST.test(q)) return { ...base, ask: 'most' }; if (COUNT.test(q)) return null; if (next || (WHEN.test(q) && !won)) return comp.next ? { ...base, ask: 'next' } : null; if (where && comp.rows.some(r => r.h.length) && !w('final|τελικ\\p{L}*').test(q)) return { ...base, ask: 'hosts' }; if (where) return comp.next ? { ...base, ask: 'next' } : null;
  return won ? { ...base, ask: 'latest' } : null;
}

const same = k => (k === 'WG' ? 'DE' : k);
/** The name of a winner or a host in one of the two languages. */
export const label = (k, el) => { const l = NAMES[k] || PARTS[k]; return l ? l[el ? 1 : 0] : nameOf(k, el); };
/** "3–3P4–2" -> "3–3, 4–2 on penalties"; "1–0X" -> "1–0 after extra time". */
export function score(s, el) { const [a, b] = s.replace('X', '').split('P'); return s.includes('P') ? `${a}, ${b} ${el ? 'στα πέναλτι' : 'on penalties'}` : s.endsWith('X') ? `${a} ${el ? 'στην παράταση' : 'after extra time'}` : a; }
/** How often each name won, the most first: [[key, count]]. West Germany counts as Germany. */
export function wins(id) { const m = new Map(); for (const r of COMPS[id].rows) for (const k of r.w) m.set(same(k), (m.get(same(k)) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); }

/** The answer to what champions() reads: { ask, answer, lines, more, page, late }, all of it text, or null. more: lines that open on a click, and all: how many things they name when it is not one in a line. late: the list may miss the newest winner. */
export function answerChampions(v, today) {
  if (v.comp === 'tennis') return answerTennis(v, today);
  const { t, or, utc, away, n, up } = tongue(v.el), el = v.el ? 1 : 0, name = k => label(k, v.el), all = l => or(l.map(name)), now = +today.slice(0, 4);
  const span = r => { if (!r.from) return ''; const a = r.from.slice(0, 7) === r.to.slice(0, 7), o = { month: 'long', day: 'numeric' }; return a && el ? `${+r.from.slice(8)}–${utc(r.to, { ...o, year: 'numeric' })}` : a ? `${utc(r.from, o)}–${+r.to.slice(8)}, ${r.to.slice(0, 4)}` : `${utc(r.from, o)} – ${utc(r.to, { ...o, year: 'numeric' })}`; };
  const often = x => (!x ? t('Never so far', 'Καμία φορά ως τώρα') : x === 1 ? t('Once', 'Μία φορά') : x === 2 ? t('Twice', 'Δύο φορές') : t(`${n(x)} times`, `${n(x)} φορές`));
  const left = d => away(Math.round((Date.parse(d) - Date.parse(today)) / 864e5));
  if (!COMPS[v.comp]) return olympics(v, today, { t, span, left, often, el });
  const c = COMPS[v.comp], R = c.rows, title = c.name[el], of = y => `${title}${c.with ? ',' : ''} ${y}`, last = R.at(-1), season = y => (c.season && y >= c.season ? `${y - 1}–${String(y).slice(2)}` : y), page = c.page, late = today > c.until, at = y => R.findIndex(r => r.y === y), next = y => (c.next || []).find(r => r.y === y && (r.to || r.final || `${r.y}-12-31`) >= today), comes = c.next?.find(r => (r.to || r.final || `${r.y}-12-31`) >= today);
  const team = i => (c.lands ? nameOf(c.lands[i], v.el) : c.with?.[i]), who = r => { const i = R.indexOf(r); return c.songs ? c.songs[i].map(([a, s], j) => `${name(r.w[j])}: ${a}, “${s}”`).join('; ') : team(i) ? `${name(r.w[0])}, ${team(i)}` : r.w.length > 1 || !r.r.length || (c.group && !r.s) ? all(r.w) : `${all(r.w)} – ${all(r.r)}${r.s ? ` ${score(r.s, v.el)}` : ''}`; };
  const every = [...R].reverse().map(r => `${season(r.y)}: ${who(r)}`), out = x => ({ lines: [], more: [], page, ...x, ...(late && ['latest', 'most', 'name', 'when'].includes(v.ask) && { late }) });
  const about = r => {
    const i = R.indexOf(r), l = []; if (c.songs) l.push(...c.songs[i].map(([a, s]) => `${a}, “${s}”`)); if (team(i)) l.push(`${c.lands ? t('Country', 'Χώρα') : t('Team', 'Ομάδα')}: ${team(i)}`);
    if (r.r.length && r.w.length === 1) l.push(c.season || (c.group && !r.s) ? `${t('Second', 'Στη δεύτερη θέση')}: ${all(r.r)}` : `${c.games ? t('Finals', 'Τελικοί') : t('Final', 'Τελικός')}: ${who(r)}`); if (r.h.length) l.push(`${t('Held in', 'Πού έγινε')}: ${all(r.h)}`); if (c.more?.[r.y]) l.push(c.more[r.y][el]); if (c.old && r.y <= c.old[0]) l.push(c.old[1][el]); return l;
  };
  const near = i => [R[i - 1] && `${t('Before', 'Πριν')}, ${season(R[i - 1].y)}: ${all(R[i - 1].w)}`, R[i + 1] && `${t('After', 'Μετά')}, ${season(R[i + 1].y)}: ${all(R[i + 1].w)}`].filter(Boolean), won = k => R.filter(r => r.w.some(x => same(x) === same(k))), lost = k => R.filter(r => r.r.some(x => same(x) === same(k)) && !r.w.some(x => same(x) === same(k)));
  const coming = r => out({ ask: `${title} ${r.y}${r.final ? t(', the final', ', ο τελικός') : ''}`, answer: r.final ? utc(r.final, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : span(r) || all(r.h), lines: [(r.final || r.from) && left(r.final || (r.from >= today ? r.from : r.to)), (r.city || r.h?.length > 0) && `${t('Where', 'Πού')}: ${r.city ? r.city[el] + (r.h?.length ? `, ${all(r.h)}` : '') : all(r.h)}`, r.also?.[el], `${t('Last winner', 'Τελευταία νίκη')}, ${season(last.y)}: ${all(last.w)}`].filter(Boolean) });
  if (v.ask === 'next') return comes ? coming(comes) : null;
  if (v.ask === 'year' || v.ask === 'host') {
    const i = at(v.year), r = R[i]; if (r && v.ask === 'host') return r.h.length ? out({ ask: of(v.year), answer: all(r.h), lines: [`${t('Won by', 'Νίκη')}: ${all(r.w)}`, `${t('Final', 'Τελικός')}: ${who(r)}`, c.more?.[r.y]?.[el]].filter(Boolean) }) : c.more?.[r.y] ? out({ ask: of(v.year), answer: c.more[r.y][el] }) : null;
    if (r) return out({ ask: of(season(r.y)), answer: all(r.w), lines: [...about(r), ...near(i)] }); if (next(v.year)) return coming(next(v.year)); if (c.none?.[v.year]) { const j = R.findIndex(x => x.y > v.year); return out({ ask: of(season(v.year)), answer: t('No winner', 'Χωρίς νικητή'), lines: [c.none[v.year][el], `${t('Before', 'Πριν')}, ${season(R[j - 1].y)}: ${all(R[j - 1].w)}`, `${t('After', 'Μετά')}, ${season(R[j].y)}: ${all(R[j].w)}`] }); }
    if (v.comp === 'euro' && v.plain) return null; if (comes && comes.y > v.year && v.year > last.y) return out({ ask: of(v.year), answer: t('There is none that year', 'Δεν γίνεται εκείνη τη χρονιά'), lines: [`${t('Before', 'Πριν')}, ${last.y}: ${all(last.w)}`, `${t('The next one', 'Το επόμενο')}: ${comes.y}${comes.h?.length ? `, ${all(comes.h)}` : ''}`] }); if (v.year > last.y) return v.year - now > 1 || late || (last.y + 1 !== v.year) ? null : out({ ask: of(season(v.year)), answer: t('Not decided yet', 'Δεν έχει κριθεί ακόμα'), lines: [`${t('Last winner', 'Τελευταία νίκη')}, ${season(last.y)}: ${all(last.w)}`] });
    const j = R.findIndex(x => x.y > v.year); return j < 1 ? null : out({ ask: of(season(v.year)), answer: t('There was none that year', 'Δεν υπήρξε εκείνη τη χρονιά'), lines: [`${t('Before', 'Πριν')}, ${season(R[j - 1].y)}: ${all(R[j - 1].w)}`, `${t('After', 'Μετά')}, ${season(R[j].y)}: ${all(R[j].w)}`] });
  }
  if (v.ask === 'hosts') { const l = [...R, ...(c.next || [])].reverse().map(r => `${r.y}: ${r.h.length ? all(r.h) : c.more?.[r.y]?.[el] || ''}`); return out({ ask: title, answer: t('Where it was held', 'Πού έγινε'), lines: l.slice(0, 6), more: l.slice(6), all: l.length }); }
  if (v.ask === 'latest') return out({ ask: of(season(last.y)), answer: all(last.w), lines: about(last), more: every });
  if (v.ask === 'most') { const l = wins(v.comp), by = [...new Set(l.map(x => x[1]))].slice(0, 5), those = k => { const m = l.filter(x => x[1] === k); return m.length > 12 ? t(`${m.length} others`, `Άλλοι ${m.length}`) : or(m.map(x => name(x[0]))); }; return out({ ask: `${t('Most wins', 'Οι περισσότερες νίκες')}: ${c.name[el]}`, answer: `${those(by[0])}: ${by[0]}`, lines: [...by.slice(1).map(k => `${those(k)}: ${k}`), ...(c.moved ? [c.moved[el]] : [])], more: every }); }
  if (v.ask === 'hosted') { const l = [...R, ...(c.next || [])].filter(r => r.h?.some(x => same(x) === same(v.name))), before = l.filter(r => r.y <= last.y); return out({ ask: `${title}: ${name(v.name)}`, answer: often(before.length), lines: [before.length > 0 && before.map(r => r.y).join(', '), ...l.filter(r => r.y > last.y).map(r => `${t('Coming', 'Έρχεται')}: ${r.y}`)].filter(Boolean) }); }
  const l = won(v.name), f = lost(v.name), years = x => x.map(r => season(r.y)).join(', '), finals = f.length ? [`${c.season || c.group ? t('Second', 'Στη δεύτερη θέση') : t('Lost finals', 'Χαμένοι τελικοί')}: ${years(f)}`] : [], ask = up(`${c.many[el]}: ${name(v.name)}`), moved = c.moved ? [c.moved[el]] : [], other = { greece: 'basket', basket: 'greece' }[v.comp], more = other && (wins(other).find(x => x[0] === v.name) || [])[1], beside = c.ever ? (c.ever[v.name] ? [`${c.all[el]}: ${c.ever[v.name]}`] : []) : more ? [`${up(COMPS[other].many[el])}: ${more}`] : [];
  if (!l.length) return out({ ask: `${title}: ${name(v.name)}`, answer: t('Never won', 'Καμία νίκη ως τώρα'), lines: [...(c.struck?.[v.name] ? [c.struck[v.name][el]] : []), ...finals, ...(c.ever ? beside : [])] });
  if (v.ask === 'when') return out({ ask: `${title}: ${name(v.name)}`, answer: l.length < 4 ? years(l) : season(l.at(-1).y), lines: [...(l.length === 1 ? about(l[0]) : l.length < 4 ? [] : [`${t(`${l.length} times in all`, `${l.length} φορές συνολικά`)}: ${years(l)}`]), ...finals, ...moved] });
  if (l.length > 18) return out({ ask, answer: n(l.length), lines: [`${t('Last time', 'Τελευταία φορά')}: ${season(l.at(-1).y)}`, ...beside], more: [years(l), ...finals], all: l.length });
  return out({ ask, answer: n(l.length), lines: [years(l), ...finals, ...beside, ...(l.length === 1 ? about(l[0]).slice(0, 1) : []), ...moved] });
}

function olympics(v, today, { t, span, left, often, el }) {
  const ids = v.comp === 'olympics' ? ['summer', 'winter'] : [v.comp], place = r => `${r.city[el]}, ${label(r.h[0], v.el)}`, page = 'List of Olympic Games host cities', over = r => (r.to || `${r.y}-12-31`) < today, out = x => ({ lines: [], more: [], page, ...x });
  if (v.ask === 'year') {
    const l = ids.flatMap(id => { const g = GAMES[id], r = g.rows.find(x => x.y === v.year); return r ? [{ g, r }] : []; }); if (!l.length) { const g = ids.map(id => GAMES[id]).find(x => x.none[v.year]); return g ? out({ ask: `${g.name[el]} ${v.year}`, answer: t('Cancelled', 'Ακυρώθηκαν'), lines: [g.none[v.year][el]] }) : null; }
    const [{ g, r }, two] = l; return out({ ask: `${g.name[el]} ${r.y}`, answer: place(r), lines: [span(r), !over(r) && r.from && left(r.from), g.more?.[r.y]?.[el], two && `${two.g.name[el]} ${two.r.y}: ${place(two.r)}`].filter(Boolean) });
  }
  if (v.ask === 'next') { const l = ids.flatMap(id => GAMES[id].rows.filter(r => !over(r)).slice(0, 1).map(r => ({ g: GAMES[id], r }))).sort((a, b) => a.r.y - b.r.y); if (!l.length) return null; const [{ g, r }, two] = l; return out({ ask: `${g.name[el]} ${r.y}`, answer: place(r), lines: [span(r), r.from && left(r.from >= today ? r.from : r.to), two && `${two.g.name[el]} ${two.r.y}: ${place(two.r)}${two.r.from ? `, ${span(two.r)}` : ''}`].filter(Boolean) }); }
  const lines = f => ids.flatMap(id => GAMES[id].rows.filter(f).map(r => `${r.y}: ${place(r)}${ids.length > 1 && id === 'winter' ? t(' (winter)', ' (χειμερινοί)') : ''}`)); const title = ids.length > 1 ? t('Olympic Games', 'Ολυμπιακοί Αγώνες') : GAMES[ids[0]].name[el];
  if (v.ask === 'hosts') { const l = lines(() => true).sort((a, b) => parseInt(b, 10) - parseInt(a, 10)); return out({ ask: title, answer: t('Where they were', 'Πού έγιναν'), lines: l.slice(0, 6), more: l.slice(6) }); }
  const of = r => fold(r.city[0]) === v.name || same(r.h[0]) === same(v.name), done = ids.reduce((s, id) => s + GAMES[id].rows.filter(r => of(r) && over(r)).length, 0), city = ids.flatMap(id => GAMES[id].rows).find(r => fold(r.city[0]) === v.name), who = city ? city.city[el] : label(v.name, v.el);
  return out({ ask: `${title}: ${who}`, answer: often(done), lines: lines(of) });
}
