// What somebody writes in the field, in English or Greek: a name, a place or a subject, "kathimerini or protothema", "ποια έπεσαν", "the oldest in Crete". No DOM.
// The names of places and subjects are the ones that tSearch reads, so that both understand the same words.
import { GROUPS, filter, moves } from './logic.js';
import { MOST, find, flat, higher } from './site.js';
import { overall, tell } from './whole.js';
import { ABOUT, REGION, WHERE, WHOLE, answerPress } from '../tsearch/press.js';
import { fold } from '../tsearch/figures.js';

const words = t => new RegExp(`(?:^| )(?:${t})(?= |$)`);
/** Words that say what kind of thing is meant. They are left out of a question, but a text of nothing else is a name, such as "News". */
const FILL = new Set(`a an and are at best between big bigger biggest can compare compared do does each everything find for from get gets give go greece greek has have how i in is it its largest like list main many me media more most much of on online open opened or outlet outlets page pages paper papers people please popular popularity portal portals press rank ranked ranking read readers show site sites so than that the their them there these they this to top traffic versus views visit visited visitors visits vs was website websites were what when where which who whose with year years newspaper newspapers news today now last ones about did city region area town whats hows whos first number one happened going breaking latest
  και ή η ο οι το τα τη την τον του της των τις τους στο στη στην στον στα στις στους από για με σε ένα μια είναι έχει έχουν ποιο ποια ποιος ποιοι ποιες ποιον πόσο πόσα πόσοι πόσους πόσες τι που πού πώς όλα όλες όλοι μου δείξε βρες σύγκρινε σύγκριση ανάμεσα πιο πολύ πολλά περισσότερο περισσότερα περισσότερη περισσότερους περισσότερος περισσότεροι μεγάλο μεγαλύτερο μεγαλύτερα μεγαλύτερη μεγαλύτερες καλύτερα καλύτερο καλύτερες δημοφιλή δημοφιλές δημοφιλής δημοφιλείς δημοφιλέστερα δημοφιλέστερο δημοτικότητα ανοίγει ανοίγουν διαβάζεται διαβάζονται διαβάζει διαβάζουν επισκέπτες επισκέψεις επισκεψιμότητα κίνηση αναγνώστες λίστα κατάταξη σειρά θέση site sites σάιτ σελίδα σελίδες ιστοσελίδα ιστοσελίδες ιστότοποι πόρταλ εφημερίδα εφημερίδες ειδησεογραφικά ειδησεογραφικό ενημερωτικά νέα ειδήσεις ειδήσεων ενημέρωση ενημέρωσης μέσα τύπος σήμερα τώρα φέτος πέρσι χρόνο χρόνια ελλάδα ελλάδας ελληνικά ελληνικό ελληνικές κόσμος κόσμο γίνεται υπάρχει υπάρχουν πόλη περιοχή νομός νομό πρώτο πρώτη πρώτα πρώτος νούμερο έγινε συμβαίνει τελευταία δεν δες θέλω αυτό αυτή αυτά αυτές πότε`.split(/\s+/).map(fold));
const UP = words('(?:went|going|go|gone|move|moved|moving) up|rising|rose|growing|grew|climb(?:ed|ing)?|gain(?:ed|ing|s)?|on the rise|ανεβ\\S+|ανοδ\\S+|κερδισ\\S+|αυξηθ\\S+'), DOWN = words('(?:went|going|go|gone|move|moved|moving) down|fell|fall(?:ing|en|s)?|dropp(?:ed|ing)|drop|lost|losing|declin(?:ed|ing)|επεσ\\S+|πεφτ\\S+|εχασ\\S+|πτωσ\\S+|κατεβ\\S+|κατεβηκ\\S+|μειωθ\\S+'), MOVED = words('changed?|moved?|αλλαξ\\S+'), FRESH = words('newcomers?|new (?:sites?|ones|entries|papers?|newspapers?|portals?)|not (?:there|in the report) (?:a )?(?:last )?year(?: ago)?|πρωτοεμφανιζομεν\\S+|καινουρι\\S+|νεοεμφανιζομεν\\S+');
const OLD = words('old|older|oldest|first founded|παλι(?:α|εσ|ο|οτερ\\S+)|παλαι(?:α|εσ|ο|οτερ\\S+)|αρχαιοτερ\\S+|ιστορικ(?:εσ|α)'), YEAR = /(?:^| )(?:(?:founded|started|began|established|ιδρυ\S+|που|βγηκ\S+|ξεκινησ\S+) )*(before|after|since|from|until|πριν|μετα|απο|μεχρι|ωσ) (?:(?:απο )?(?:το )?)?(1[89]\d\d|20\d\d)(?= |$)/, FOUNDED = words('founded|established|ιδρυθηκ\\S+|ιδρυσ\\S+');
const LOCAL = words('local|regional|τοπικ\\S+|περιφερειακ\\S+|επαρχιακ\\S+'), WIDE = words('national|nationwide|not local|πανελλαδικ\\S+|πανελληνι\\S+|αθηναικ\\S+'), TOP = /(?:^| )(?:the )?(?:(?:top|first|πρωτ(?:α|εσ|οι|ουσ|η)) (\d{1,3}(?:[.,]?000)?(?:[.,]000)?)|(\d{1,3}) (?:first|biggest|largest|most popular|πρωτ(?:α|εσ|οι)|μεγαλυτερ(?:α|εσ)|(?:πιο )?δημοφιλ\S+))(?= |$)/;
const JUDGE = words('reliable|trust\\S*|credible|honest|bias(?:ed)?|objective|fake|(?:left|right|far)[ -]?(?:left|right|wing)?|αξιοπιστ\\S*|αντικειμενικ\\S*|εγκυρ\\S*|ψευτικ\\S*|δεξι\\S*|αριστερ\\S*|independent|φιλοκυβερνητικ\\S*|αντικυβερνητικ\\S*|ανεξαρτητ\\S*'), COUNT = words('visitors|visits|readers|views|traffic|επισκεπτ\\S+|επισκεψ\\S+|αναγνωστ\\S+|κινηση|επισκεψιμοτητα');
const OWN = words('owns?|owned|owners?|ownership|belongs?|ανηκ\\S+|ιδιοκτητ\\S+|ιδιοκτησια'), HOW = words('exact|accurate|precise|ακριβ\\S+|counted|calculated|measured|method\\S*|sources?|data|μετρ(?:α|ατε|ανε|αται|ιεται|ησ\\S+)|υπολογ\\S+|μεθοδ\\S+|πηγ(?:η|εσ)|στοιχεια|προκυπτει'), TODAY = words('today|latest|breaking|right now|happened|σημερα|τωρα|τελευταιεσ|εγινε|συμβαινει'), PREP = '(?:(?:in|of|from|for|on|around|στην|στη|στον|στο|στα|στισ|τησ|του|των|για|απο|σε) )?(?:the |την |τη |τον |το |τα |τισ )?';
/** Words for a subject that only this page takes, since here every text is about news sites. */
const MORE = { Business: 'economy|markets?|χρηματιστηριο', Sport: 'football|soccer|basketball|ποδοσφαιρ\\S*|μπασκετ', Culture: 'theat(?:er|re)|cinema|books?|θεατρο|σινεμα|βιβλι\\S+|τεχνεσ' }, SAME = { αγγλικα: 'english', αγγλικη: 'english' };
/** Several regions that people name with one word. */
const AREA = { place: 'islands', regions: ['Ionian Islands', 'North Aegean', 'South Aegean'], word: words(`${'(?:(?:in|on|of|from|στα|των|για|απο) )?(?:the |τα )?'}(?:greek )?(?:islands?|νησι(?:α|ων)|νησιωτικ\\S+)`), en: 'on the islands of the Aegean and the Ionian Sea', el: 'στα νησιά του Αιγαίου και του Ιονίου' };
/** How a place is called in Greek without "in", and in Greek letters read as Latin ones: "Χανιά" and "hania". */
const GREEK = new Map(WHERE.map(w => [w[0], w[3].replace(/^στ\S+ /, '').replace(/ και στ\S+ /, ' ')])), KIND = { Sport: 'Αθλητικά', Business: 'Οικονομικά', Farming: 'Αγροτικά', Defence: 'Αμυντικά', Cars: 'Αυτοκίνητα', Technology: 'Τεχνολογία', Health: 'Υγεία', Church: 'Εκκλησία', Education: 'Εκπαίδευση', Culture: 'Πολιτισμός', Celebrities: 'Κουτσομπολιό', 'Local government': 'Αυτοδιοίκηση', 'Building and transport': 'Υποδομές και μεταφορές' };
/** The same name on its own: "στην Ήπειρο" is Ήπειρος, "στον Πειραιά" Πειραιάς, and "στη Σάμο και στην Ικαρία" Σάμος και Ικαρία. */
const called = p => (WHERE.find(w => w[0] === p)?.[3] || p).split(' και ').map(x => x.replace(/^(στον \S*[^ς]|στην? \S*[οόωώ])$/, '$1ς').replace(/^στ\S+ /, '')).join(' και ');
const latin = w => flat(w.replace(/x/g, 'h').replace(/8/g, 'th')), LATIN = [...GREEK].filter(([, g]) => !g.includes(' ')).map(([name, g]) => [name, flat(g)]);

const tidy = text => fold(String(text)).replace(/[?;!«»"“”()\u037e]+/g, ' ').replace(/['’](?=s\b)/g, '').replace(/,(?! |\d{3}(?!\d))/g, ', ').replace(/\.(?= |$)/g, ' ').replace(/\s+/g, ' ').trim();
/** The site that a part of a question names, with the words of a question around it or without: "is kathimerini", "το πρώτο θέμα". */
function named(rows, part) {
  const l = part.split(' ').filter(Boolean); for (;;) { const r = find(rows, l.join(' ')) || (/σ$/.test(l.at(-1)) && find(rows, l.join(' ').slice(0, -1))); if (r) return r; if (l.length > 1 && FILL.has(l[0])) l.shift(); else if (l.length > 1 && FILL.has(l.at(-1))) l.pop(); else return null; }
}
/** What stands between two sites. "η" is "or" without its accent, and an article too, so every side has to be the name of a site. */
const BETWEEN = [/ (?:or|vs\.?|versus|against|compared (?:to|with)|than|η|και|and|με|απο|εναντι) |, | ?[+&/] ?/];
function several(rows, s) { for (const re of BETWEEN) { const l = s.split(re).map(p => p.trim()).filter(Boolean); if (l.length < 2 || l.length > 9) continue; const r = l.map(p => named(rows, p)), hit = [...new Set(r.filter(Boolean))]; if (hit.length > 1 && hit.length <= MOST && r.every((x, i) => x || l[i].split(' ').every(w => FILL.has(w)))) return hit; } return []; }

/**
 * A text of the field as { el, picks, one, moved: `up`, `down`, `both` or `fresh`, old, before, after, top, local, place, about, judge, own, how, today, count, rest, asked }. `rest` are the words that a name has to have, `asked` says that more was understood than a name. null for nothing.
 */
export function wish(text, rows) {
  let s = tidy(text); if (!s) return null; const el = /[α-ω]/.test(s), all = s.split(' '), exact = find(rows, s), out = { el, picks: [], one: null, moved: '', old: false, before: 0, after: 0, top: 0, local: false, place: '', about: '', judge: false, own: OWN.test(s), how: false, today: all.length > 1 && TODAY.test(s) && /(?:^| )(?:news|νεα|ειδησεισ|what|whats|τι)(?= |$)/.test(s), count: COUNT.test(s), rest: all, asked: false };
  const same = exact && WHERE.find(w => new RegExp(`^(?:${w[0].toLowerCase()}|${w[1]}|${w[2]})$`).test(s)); if (exact) return same ? { ...out, one: exact, place: same[0], rest: [], asked: true } : { ...out, one: exact, rest: all }; const aged = OLD.test(s) || FOUNDED.test(s), bare = [OLD, FOUNDED, OWN].reduce((x, re) => x.replace(re, ' '), ` ${s}`).replace(/\s+/g, ' ').trim(); out.picks = several(rows, bare); if (out.picks.length) return { ...out, old: aged, rest: [], asked: true };
  const cut = re => { const m = re.exec(s); if (m) s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim(); return m; };
  const single = all.length > 1 && (bare !== s || all.some(w => FILL.has(w))) && bare && named(rows, bare); if (single && !WHERE.some(w => words(`${w[1]}|${w[2]}`).test(s))) return { ...out, one: single, old: aged, rest: [], asked: true };
  if (all.length > 1 && s.split(' ').every(w => FILL.has(w) || HOW.test(w)) && HOW.test(s)) return { ...out, how: true, rest: [], asked: true };
  s = s.split(' ').map(w => SAME[w] || w).join(' '); out.judge = all.length > 1 && !!cut(JUDGE); out.moved = cut(UP) ? 'up' : cut(DOWN) ? 'down' : cut(FRESH) ? 'fresh' : all.length > 1 && cut(MOVED) ? 'both' : '';
  const y = cut(YEAR); if (y) out[/before|until|πριν|μεχρι|ωσ/.test(y[1]) ? 'before' : 'after'] = +y[2]; out.old = !!cut(OLD) || !!cut(FOUNDED); const n = cut(TOP); if (n) out.top = +(n[1] || n[2]).replace(/[.,]/g, '');
  for (const [name, en, gr] of ABOUT) if (cut(words(`${name.toLowerCase()}|${en}|${gr}${MORE[name] ? `|${MORE[name]}` : ''}`))) { out.about = name; break; }
  if (cut(WIDE)) out.place = '-'; else if (cut(LOCAL)) out.local = true;
  if (!out.place && !words(WHERE.filter(w => /slands/.test(w[0])).map(w => `${w[1]}|${w[2]}`).join('|')).test(s) && cut(AREA.word)) out.place = AREA.place;
  if (!out.place) for (const [name, en, gr] of [...WHERE].sort((a, b) => b[1].length - a[1].length)) if (cut(words(`${PREP}(?:${name.toLowerCase()}|${en}|${gr})`))) { out.place = name; break; }
  if (!out.place && cut(words(`${PREP}αθηνα(?:σ)?`))) out.place = 'Attica';
  if (!out.place) for (const w of s.split(' ')) { const f = /^[a-z8]{4,}$/.test(w) && latin(w), hit = f && LATIN.find(([, g]) => f === g || f === g + 's'); if (hit) { cut(words(w)); out.place = hit[0]; break; } }
  let rest = s.split(' ').filter(w => w && !FILL.has(w)); if (all.length > 1 && !out.moved && /^new(?:est)?$/.test(rest.join(' '))) { out.moved = 'fresh'; rest = []; }
  const found = !!(out.moved || out.old || out.before || out.after || out.top || out.place || out.local || out.about || out.judge);
  return { ...out, rest: found || rest.length ? rest : all.length > 1 ? [] : all, asked: found || (all.length > 1 && !rest.length) };
}

const inName = (r, w) => { const f = latin(w), b = fold(` ${r.place} ${r.region} ${r.about} ${GREEK.get(r.place) || ''} ${GREEK.get(r.region) || ''} ${KIND[r.about] || ''}`); return fold(`${r.name} ${r.domain}`).includes(w) || b.includes(' ' + w) || (f.length > 1 && [r.name, r.domain, r.place, GREEK.get(r.place)].some(x => flat(x).includes(f))); };
/** Two names with nothing between them: "proto thema kathimerini". */
function beside(rows, l) { for (let i = 1; i < l.length && l.length < 9; i++) { const a = find(rows, l.slice(0, i).join(' ')), b = a && find(rows, l.slice(i).join(' ')); if (b && a !== b) return [a, b]; } return null; }
/** The sites of a place or a subject that a part of a question names, for whole.js. All of them when nothing is left of it, and null when it says something else. */
function inside(all, o, part) {
  const text = part.split(' ').filter(w => w && !FILL.has(w)).join(' ').replace(/^(?:athens|αθηνα(?:σ)?)$/, 'attica'); if (!text) return { rows: filter(all, { ...o, text: '' }), place: '', about: '' };
  const f = fits(all, { ...o, text, bare: true }), { q } = f; return q && !q.rest.length && !q.one && !q.picks.length && !q.moved && !q.old && !q.top && (q.place || q.about || q.local) ? { rows: f.rows, place: f.place, about: q.about } : null;
}
/** Two places or two subjects with a word between them: "Crete vs Epirus", "αθλητικά ή οικονομικά". */
function sides(all, o, s) {
  if (inside(all, o, s)) return null; for (const re of BETWEEN) { const l = s.split(re).map(p => p.trim()).filter(Boolean); if (l.length !== 2) continue; const r = l.map(p => inside(all, o, p)); if (r.every(x => x && Boolean(x.place) !== Boolean(x.about)) && Boolean(r[0].place) === Boolean(r[1].place) && r[0].place + r[0].about !== r[1].place + r[1].about) return r; } return null;
}
/**
 * The rows that fit, in the order of the list: { rows, q, place }. o is what filter() of logic.js takes, and the text is read by wish(). `place` is the one that was looked at, which is the region when the place itself has no site.
 */
export function fits(all, o) {
  const asked = tidy(o.text || ''), big = !o.bare && asked && !find(all, asked) && overall(asked, /[α-ω]/.test(asked), filter(all, { ...o, text: '' }), { named: part => named(all, part), inside: part => inside(all, o, part), parts: s => sides(all, o, s) }); if (big?.again) return { rows: [big.again], q: { el: /[α-ω]/.test(asked), asked: false }, place: '' }; if (big) return { rows: big.rows, q: { el: big.el, asked: true, big }, place: '' };
  const base = filter(all, { ...o, text: '' }), q = wish(o.text || '', all); if (!q) return { rows: base, q: null, place: '' };
  if (q.picks.length) return { rows: all.filter(r => q.picks.includes(r)), q, place: '' }; if (q.one && q.asked && !q.place) return { rows: [q.one], q, place: '' };
  let l = base.filter(r => q.rest.every(w => inName(r, w))); if (q.one && !q.place && !l.includes(q.one) && base.includes(q.one)) l = [q.one]; if (!l.length && !q.asked) { if (q.rest.every(w => FILL.has(w))) return { rows: base, q, place: '' }; const two = beside(all, q.rest); if (two) return { rows: all.filter(r => two.includes(r)), q: { ...q, picks: two, rest: [], asked: true }, place: '' }; } if (q.about) l = l.filter(r => r.about === q.about); if (q.local) l = l.filter(r => r.place); let place = q.place;
  if (q.place === AREA.place) l = l.filter(r => AREA.regions.includes(r.region)); else if (q.place === '-') l = l.filter(r => !r.place); else if (q.place) { place = WHOLE[place] || place; const at = p => l.filter(r => r.region === p || r.place === p); if (!all.some(r => r.region === place || r.place === place)) place = REGION[place] || place; l = at(place); if (q.one) l = base.filter(r => r === q.one || l.includes(r)); }
  if (q.old || q.before || q.after) l = l.filter(r => r.year && (!q.before || r.year < q.before) && (!q.after || r.year >= q.after));
  if (q.moved) { const m = moves(l), got = new Set((q.moved === 'both' ? [...m.up, ...m.down] : m[q.moved]).map(r => r.domain)); l = l.filter(r => got.has(r.domain)); }
  // The first ten of what is left, and those with the same numbers as the tenth.
  if (q.top) l = GROUPS.includes(q.top) ? l.filter(r => r.group && GROUPS[r.group - 1] <= q.top) : l.filter((r, i) => i < q.top || r.rank === l[q.top - 1].rank);
  return { rows: l, q, place };
}

/** Names close to what was written, for a slip of the finger: "kathimerni". */
export function close(rows, text) {
  const w = latin(tidy(text).split(' ').filter((x, _, l) => l.length < 2 || !FILL.has(x)).join(' ')); if (w.length < 4) return []; const most = w.length > 6 ? 2 : 1;
  const far = (a, b) => { if (Math.abs(a.length - b.length) > most) return 9; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
  return rows.map(r => [Math.min(far(w, flat(r.name)), far(w, flat(r.domain.replace(/\.[^.]+$/, '')))), r]).filter(x => x[0] <= most).sort((a, b) => a[0] - b[0] || a[1].rank - b[1].rank).slice(0, 3).map(x => x[1]);
}

/** A place with the word before it: "in Crete", "στην Κρήτη", "that are not local". */
const whereAt = (place, el) => (place === AREA.place ? AREA[el ? 'el' : 'en'] : place === '-' ? (el ? 'που δεν είναι τοπικά' : 'that are not local') : el ? WHERE.find(w => w[0] === place)?.[3] || '' : `in ${/Aegean|Islands|Peloponnese/.test(place) ? 'the ' : ''}${place}`);
const nf = (n, el) => n.toLocaleString(el ? 'el-GR' : 'en-US');
/**
 * What the page says to a question: { lines, picks, changed, counted, wider }, or null when the list alone is the answer. `picks` can be shown next to each other, `changed` leads to what went up or down, `counted` to how it is counted,
 * and `wider` are other choices with their number of sites: [[name to write, n]].
 */
export function say(all, data, { rows, q, place }) {
  if (!q || !q.asked) return null; if (q.big) return tell(q.big, all, data, { place: p => (q.el ? GREEK.get(p) || p : p), named: p => (q.el ? called(p) : p), about: a => (q.el ? KIND[a] || a : a), at: p => whereAt(p, q.el) });
  const { el } = q, t = (en, gr) => (el ? gr : en), k = rows.length, many = n => t(`${nf(n)} ${n === 1 ? 'site' : 'sites'}`, `${nf(n, true)} ${n === 1 ? 'site' : 'sites'}`), out = { lines: [], picks: [], changed: false, counted: false, wider: [] }, names = l => l.map(r => r.name).join(', ').replace(/, (?=[^,]*$)/, t(' and ', ' και ')), count = q.count ? t('The report gives no visitor counts, only groups.', 'Η έκθεση δεν δίνει αριθμό επισκεπτών, μόνο ομάδες.') : '';
  const year = r => (r.year ? t(`${r.name}: founded in ${r.year}.`, `${r.name}: ιδρύθηκε το ${r.year}.`) : t(`${r.name}: the year is not known.`, `${r.name}: η χρονιά δεν είναι γνωστή.`)), wiki = t('The years come from Wikidata, which has them for few sites.', 'Οι χρονιές είναι από τα Wikidata, που τις έχουν για λίγα sites.'), owner = q.own ? t('The list does not say who owns a site.', 'Η λίστα δεν λέει σε ποιον ανήκει ένα site.') : '';
  if (q.how) return { ...out, counted: true, lines: [t('Google publishes once a month which sites are opened most in Chrome in every country, in groups and without visitor counts. The order here is the average group of twelve months.', 'Η Google δημοσιεύει μία φορά τον μήνα ποια sites ανοίγουν περισσότερο στο Chrome σε κάθε χώρα, σε ομάδες και χωρίς αριθμό επισκεπτών. Η σειρά εδώ είναι η μέση ομάδα δώδεκα μηνών.')] };
  if (q.old && (q.picks.length || (q.one && !q.place))) { const l = q.picks.length ? [...q.picks].sort((a, b) => (a.year || 9999) - (b.year || 9999)) : [q.one]; return { ...out, picks: q.picks.length ? q.picks : [q.one], lines: [l.map(year).join(' '), wiki] }; }
  if (q.picks.length === 2) { const [a, b] = q.picks, r = answerPress({ ask: 'two', a: a.domain, b: b.domain, el }, data), top = higher(a, b); return { ...out, picks: q.picks, lines: [top ? t(`${top.name} is opened more in Greece.`, `Στην Ελλάδα ανοίγει περισσότερο: ${top.name}.`) : `${r.answer}.`, ...r.lines, count].filter(Boolean) }; }
  if (q.picks.length) return { ...out, picks: q.picks, lines: [t(`${names(rows)}: in this order, those opened more first.`, `${names(rows)}: με αυτή τη σειρά, πρώτα όσα ανοίγουν περισσότερο.`), count].filter(Boolean) };
  if (q.one && !q.place) { const r = answerPress({ ask: 'site', site: q.one.domain, el }, data); return { ...out, picks: [q.one], lines: [owner, `${q.one.name}: ${r.answer[0].toLowerCase()}${r.answer.slice(1)}.`, ...r.lines, count].filter(Boolean) }; }
  const area = place === AREA.place, real = place && place !== '-' && !area, region = real && all.find(r => r.place === place && r.region !== place)?.region, where = place ? ` ${whereAt(place, el)}` : '', kind = q.about ? `${t(q.about, KIND[q.about])}: ` : '';
  const write = p => t(p, WHERE.find(w => w[0] === p) ? GREEK.get(p) : p), n = p => fits(all, { text: p }).rows.length;
  if (!k) {
    if (q.rest.length || !(q.place || q.about || q.moved || q.old || q.before || q.after)) return null; const dated = q.old || q.before || q.after; const both = real && q.about; out.lines.push(dated ? t(`${kind}no site${where} has a known year${q.before ? ` before ${q.before}` : q.after ? ` from ${q.after} on` : ''}. The years come from Wikidata, which has them for few sites.`, `${kind}κανένα site${where} δεν έχει γνωστή χρονιά${q.before ? ` πριν από το ${q.before}` : q.after ? ` από το ${q.after} και μετά` : ''}. Οι χρονιές είναι από τα Wikidata, που τις έχουν για λίγα sites.`) : q.moved && !both ? t(`None of the sites${where} did that in a year.`, `Κανένα από τα sites${where} δεν το έκανε αυτό μέσα σε έναν χρόνο.`) : t(`${kind}the list has no site${where}.`, `${kind}η λίστα δεν έχει κανένα site${where}.`)); if (real) out.wider.push([write(place), n(write(place))]); if (q.about) out.wider.push([t(q.about, KIND[q.about]), n(t(q.about, KIND[q.about]))]); out.wider = out.wider.filter(w => w[1]); out.lines[0] = out.lines[0][0].toUpperCase() + out.lines[0].slice(1); return out;
  }
  if (q.today) out.lines.push(t('This page does not collect the news of the day. These are the sites that have them.', 'Αυτή η σελίδα δεν μαζεύει τις ειδήσεις της ημέρας. Αυτά είναι τα sites που τις έχουν.'));
  if (q.judge) out.lines.push(t('The list says how often a site is opened. It does not judge what a site writes.', 'Η λίστα λέει πόσο συχνά ανοίγει ένα site. Δεν κρίνει τι γράφει.'));
  if (q.moved) { out.changed = true; const how = { up: t('in a higher group than a year ago', 'σε υψηλότερη ομάδα από ό,τι πέρσι'), down: t('in a lower group than a year ago', 'σε χαμηλότερη ομάδα από ό,τι πέρσι'), both: t('in another group than a year ago', 'σε άλλη ομάδα από ό,τι πέρσι'), fresh: t('in the report now and not a year ago', 'στην έκθεση τώρα, ενώ πέρσι δεν ήταν') }[q.moved]; out.lines.push(t(`${kind}${many(k)}${where} ${k === 1 ? 'is' : 'are'} ${how}.`, `${kind}${many(k)}${where} είναι ${how}.`)); }
  else if (q.old || q.before || q.after) {
    const l = [...rows].sort((a, b) => a.year - b.year), some = l.slice(0, 5).map(r => `${r.name} (${r.year})`).join(', '); out.lines.push(t(`${kind}${many(k)}${where} with a known year${q.before ? ` before ${q.before}` : q.after ? ` from ${q.after} on` : ''}, the oldest first: ${some}.`, `${kind}${many(k)}${where} με γνωστή χρονιά${q.before ? ` πριν από το ${q.before}` : q.after ? ` από το ${q.after} και μετά` : ''}, πρώτα τα παλαιότερα: ${some}.`), wiki);
  } else if (!q.judge && !q.today) {
    const best = rows.filter(r => r.rank === rows[0].rank), over = q.top && !GROUPS.includes(q.top) ? k - q.top : 0, first = over > 0 ? t(`, the first ${nf(q.top)} and ${nf(over)} more with the same numbers as the last of them`, `, τα πρώτα ${nf(q.top, true)} και άλλα ${nf(over, true)} με τα ίδια νούμερα με το τελευταίο`) : ''; out.lines.push(t(`${kind}${many(k)}${where}${q.local ? ', all local' : ''}${GROUPS.includes(q.top) ? ` in the top ${nf(q.top)} of Greece` : ''}${first}.`, `${kind}${many(k)}${where}${q.local ? ', όλα τοπικά' : ''}${GROUPS.includes(q.top) ? ` στα πρώτα ${nf(q.top, true)} της Ελλάδας` : ''}${first}.`));
    if (k > 1) out.lines.push(best.length === 1 ? t(`${best[0].name} is opened most.`, `Περισσότερο ανοίγει: ${best[0].name}.`) : best.length < 4 ? t(`${names(best)} share the first place: the report does not tell them apart.`, `Την πρώτη θέση τη μοιράζονται ${names(best)}: η έκθεση δεν τα ξεχωρίζει.`) : t(`${nf(best.length)} share the first place: the report does not tell them apart.`, `Την πρώτη θέση τη μοιράζονται ${nf(best.length, true)}: η έκθεση δεν τα ξεχωρίζει.`));
  }
  if (real && place !== q.place) out.lines.push(t('This is the whole region.', 'Αυτή είναι όλη η περιφέρεια.')); if (count) out.lines.push(count); if (region && k < 5) out.wider.push([write(region), n(write(region))]); return out;
}
