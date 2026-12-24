// "files I changed today", "biggest PDFs", "τι άλλαξα χθες", "how many files do I have": questions about the files themselves and not about what stands in them. Rules only, in English and Greek. No network and no DOM.
import { plain } from './engine.js';

const CODE = 'py js mjs cjs jsx ts tsx java kt swift c h cc cpp hpp cs go rs rb php sql r sh css'.split(' ');
/** What a kind is called on the page, its endings, the words that name it alone, and those that need "files" beside them. */
const KINDS = [
  ['PDFs', ['pdf'], 'pdfs?(?: files?| documents?)?|(?:αρχεια |εγγραφα )?pdf', ''], ['Word documents', ['docx', 'odt'], 'word (?:documents?|files?|docs)|docx(?: files?)?|(?:αρχεια|εγγραφα)(?: του)? word', ''],
  ['presentations', ['pptx', 'odp'], 'powerpoints?(?: files?| presentations?)?|presentations|slides|slide decks?|παρουσιασεισ|(?:αρχεια )?powerpoint', ''], ['spreadsheets', ['xlsx', 'ods', 'csv', 'tsv'], 'spreadsheets?|excel (?:files?|sheets?)|csvs?(?: files?)?|αρχεια excel|υπολογιστικα φυλλα|λογιστικα φυλλα', ''],
  ['books', ['epub'], 'e-?books?|epubs?(?: files?)?', ''], ['documents', ['pdf', 'docx', 'odt', 'pptx', 'odp', 'xlsx', 'ods', 'epub'], 'documents?|docs|εγγραφα', ''],
  ['Python files', ['py', 'ipynb'], '', 'python'], ['JavaScript files', ['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx'], '', 'javascript|typescript|js|ts'], ['web pages', ['html', 'htm', 'css'], '', 'html|web'], ['Markdown files', ['md'], 'markdowns?', 'markdown|md'], ['text files', ['txt', 'md'], '', 'text|txt|κειμενου'], ['code files', CODE, '', 'code|source|κωδικα'],
];
const MONTHS = ['january|jan|ιανουαρι(?:οσ|ο|ου)', 'february|feb|φεβρουαρι(?:οσ|ο|ου)', 'march|μαρτι(?:οσ|ο|ου)', 'april|απριλι(?:οσ|ο|ου)', 'may|μαι(?:οσ|ο|ου)', 'june|ιουνι(?:οσ|ο|ου)', 'july|ιουλι(?:οσ|ο|ου)', 'august|aug|αυγουστ(?:οσ|ο|ου)', 'september|sept?|σεπτεμβρι(?:οσ|ο|ου)', 'october|oct|οκτωβρι(?:οσ|ο|ου)', 'november|nov|νοεμβρι(?:οσ|ο|ου)', 'december|dec|δεκεμβρι(?:οσ|ο|ου)'];
const DAYS = ['sunday|κυριακησ?', 'monday|δευτερασ?', 'tuesday|τριτησ?', 'wednesday|τεταρτησ?', 'thursday|πεμπτησ?', 'friday|παρασκευησ?', 'saturday|σαββατο(?:υ)?'];
const NAMES = 'January February March April May June July August September October November December'.split(' '), DAY = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const PRE = '(?:(?:from|in|on|of|since|during|within|over|απο|τον|την|τη|το|τισ|τα|του|τησ|στισ|στα|στο|μεσα στισ|μεσα στα) )*', NOUN = 'files?|αρχει(?:α|ο|ων)';
const FILL = new Set('the a an my me i of all show list find open which what were are is have do did there that was here please with in on by to ones one τα το οι τισ τησ του των μου ολα ολεσ δειξε βρεσ ποια ποιεσ ειναι εχω που απο με σε μεσα που και then them it τι'.split(' '));

/** The time that a text names, as { from, to, said } with moments of the visitor's own clock, and the text without it. */
function when(s, now) {
  const d = new Date(now), y = d.getFullYear(), m = d.getMonth(), t = d.getDate(), at = (a, b, c) => new Date(a, b, c).getTime(), monday = t - (d.getDay() + 6) % 7, end = Infinity; let x;
  const cut = re => { x = new RegExp(`(?:^| )${PRE}(?:${re})(?= |$)`).exec(s); if (x) s = `${s.slice(0, x.index)} ${s.slice(x.index + x[0].length)}`.replace(/\s+/g, ' ').trim(); return x; }, one = (from, to, said) => ({ from, to, said, left: s });
  if (cut('today|σημερα|σημερινα')) return one(at(y, m, t), end, 'today'); if (cut('yesterday|(?:ε?χθεσ|ε?χτεσ)|χθεσινα')) return one(at(y, m, t - 1), at(y, m, t), 'yesterday');
  if (cut('last week|previous week|(?:περασμενη(?:σ)?|προηγουμενη(?:σ)?) (?:ε?βδομαδα)(?:σ)?')) return one(at(y, m, monday - 7), at(y, m, monday), 'last week'); if (cut('this week|(?:αυτη |αυτησ )?(?:την |τησ )?εβδομαδα(?:σ)?(?: αυτη| αυτησ)?')) return one(at(y, m, monday), end, 'this week');
  if (cut('last month|previous month|(?:περασμενο(?:υ)?|προηγουμενο(?:υ)?) μηνα')) return one(at(y, m - 1, 1), at(y, m, 1), 'last month'); if (cut('this month|(?:αυτον |αυτου )?(?:τον |του )?μηνα(?: αυτον)?')) return one(at(y, m, 1), end, 'this month');
  if (cut('this year|φετοσ|φετινα')) return one(at(y, 0, 1), end, 'this year'); if (cut('last year|περυσι|περσι|περσινα')) return one(at(y - 1, 0, 1), at(y, 0, 1), 'last year');
  if (cut('(?:the )?(?:last|past|τελευταιεσ|τελευταιουσ|τελευταια|τελευταιων) (\\d{1,3}) (hours?|days?|weeks?|months?|ωρ(?:εσ|ων)|η?μερ(?:εσ|ων)|ε?βδομαδ(?:εσ|ων)|μην(?:εσ|ων))')) { const n = +x[1], u = /^(?:h|ωρ)/.test(x[2]) ? 'hour' : /^(?:d|η?μερ)/.test(x[2]) ? 'day' : /^(?:w|ε?βδ)/.test(x[2]) ? 'week' : 'month'; if (n) return one(u === 'month' ? at(y, m - n, t) : now - n * { hour: 36e5, day: 864e5, week: 6048e5 }[u], end, `in the last ${n === 1 ? u : `${n} ${u}s`}`); }
  for (let i = 0; i < 12; i++) if (cut(`(?:${MONTHS[i]})(?: (20\\d\\d|19\\d\\d))?`)) { const year = +x[1] || (i > m ? y - 1 : y); return one(at(year, i, 1), at(year, i + 1, 1), `in ${NAMES[i]} ${year}`); }
  for (let i = 0; i < 7; i++) if (cut(`(?:last |περασμενη )?(?:${DAYS[i]})`)) { const back = (d.getDay() - i + 7) % 7 || 7; return /(?:^| )(?:since|απο) /.test(x[0]) ? one(at(y, m, t - back), end, `since ${DAY[i]}`) : one(at(y, m, t - back), at(y, m, t - back + 1), `on ${DAY[i]}`); }
  if (cut('(20\\d\\d|19[89]\\d)')) return one(at(+x[1], 0, 1), at(+x[1] + 1, 0, 1), `in ${x[1]}`); return null;
}

/** { sort: `new` | `old` | `large` | `small`, from, to, said, ends, kind, count, bare } for a question about the files themselves, or null. bare: only the name of a kind, "slides", which can also be a word to look for. */
export function wantsFiles(text, now = Date.now()) {
  let s = plain(String(text)).replace(/[?;!.,\u037e]+/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 4 || s.length > 90) return null; const whole = s;
  const cut = re => { const m = new RegExp(`(?:^| )(?:${re})(?= |$)`).exec(s); if (m) s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim(); return !!m; };
  const count = cut('how many|number of|ποσα|ποσεσ'), t = when(s, now); if (t) s = t.left; let sort = '';
  if (cut('(?:the )?(?:biggest|largest|heaviest|big|large|(?:τα )?(?:πιο )?(?:μεγαλυτερα|μεγαλα|βαρια)|by size)')) sort = 'large'; else if (cut('(?:the )?(?:smallest|(?:τα )?(?:πιο )?(?:μικροτερα|μικρα))')) sort = 'small'; else if (cut('(?:the )?(?:oldest|(?:τα )?(?:πιο )?(?:παλια|παλαιοτερα|παλιοτερα))')) sort = 'old'; else if (cut('(?:the )?(?:most )?(?:recent(?:ly)?|latest|newest|last)|(?:τα )?(?:πιο )?(?:προσφατα|τελευταια|καινουρια|νεοτερα)')) sort = 'new';
  const deed = cut('(?:did|have|had|was|am) i (?:been )?(?:change|changed|edit|edited|modify|modified|save|saved|touch|touched|write|written|(?:work|worked|working)(?: on)?)|(?:i )?(?:changed|edited|modified|saved|touched|wrote|worked on|was working on)|αλλαξα|αλλαξαν|τροποποιησα|τροποποιηθηκαν|επεξεργαστηκα|αποθηκευσα|πειραξα|δουλευα|δουλεψα|εγραψα|φτιαξα|εφτιαξα');
  let kind = '', ends = null; for (const [name, l, alone, beside] of KINDS) if ((alone && cut(alone)) || (beside && cut(`(?:${beside}) (?:${NOUN})|(?:${NOUN}) (?:${beside})`))) { kind = name; ends = l; break; }
  const noun = cut(NOUN); if (s.split(' ').some(w => w && !FILL.has(w))) return null;
  // A kind alone asks for all of that kind; "files" alone, and a day alone, ask for nothing.
  if (!(noun || kind || deed) || !(sort || t || count || (deed && /^(?:what|which|τι|ποια) /.test(whole)) || (kind && !/^(?:documents|web pages)$/.test(kind)))) return null;
  return { sort: sort || (count ? '' : 'new'), from: t?.from ?? 0, to: t?.to ?? Infinity, said: t?.said || '', ends, kind, count, bare: Boolean(kind && !new RegExp(NOUN).test(whole) && !sort && !t && !count && !deed) };
}

export const ending = name => (/\.([a-z0-9]{1,8})$/i.exec(name)?.[1] || '').toLowerCase(), size = n => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : n >= 1000 ? `${Math.round(n / 1000)} KB` : `${n} ${n === 1 ? 'byte' : 'bytes'}`);
/** The files that fit, in order: { title, list, bytes, kinds }. kinds: how many there are of each ending, the most first. Files are { name, path, size, time }. */
export function pickFiles(q, files) {
  const list = files.filter(f => (!q.ends || q.ends.includes(ending(f.name))) && (f.time || 0) >= q.from && (f.time || 0) < q.to), by = { new: (a, b) => b.time - a.time, old: (a, b) => a.time - b.time, large: (a, b) => b.size - a.size, small: (a, b) => a.size - b.size }[q.sort || 'new'], m = new Map(); for (const f of list) { const e = ending(f.name); m.set(e, (m.get(e) || 0) + 1); }
  const n = list.length.toLocaleString('en-US'), what = q.kind ? (list.length === 1 ? q.kind.replace(/s$/, '') : q.kind) : list.length === 1 ? 'file' : 'files', order = { new: 'the newest first', old: 'the oldest first', large: 'the biggest first', small: 'the smallest first' }[q.sort || 'new'];
  return { title: `${n} ${what}${q.said ? ` changed ${q.said}` : ''}${list.length > 1 ? `, ${order}` : ''}`, list: list.sort((a, b) => by(a, b) || a.path.localeCompare(b.path)), bytes: list.reduce((s, f) => s + (f.size || 0), 0), kinds: [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) };
}
