// The text that goes to a news site: written from what somebody filled in, and looked over before it is sent. In Greek or English. No DOM.
// `today` is a day as "2026-12-27".
import { fold } from '../tsearch/figures.js';
import { linksOf, whose } from './links.js';
import { fromPlace, spot } from './whom.js';

/** Without accents and in small letters, every letter at its place, so that what is found can be shown as it was written. */
const same = s => [...s].map(c => fold(c) || c).join('');
const DAY = 864e5, utc = d => Date.parse(d + 'T00:00Z'), iso = ms => new Date(ms).toISOString().slice(0, 10), greek = s => /[α-ωά-ώ]/i.test(s || '');
/** "Σάββατο 16 Ιανουαρίου 2027", "Saturday, 16 January 2027". */
export const long = (d, el, weekday = true) => new Date(utc(d)).toLocaleDateString(el ? 'el-GR' : 'en-GB', { ...(weekday && { weekday: 'long' }), day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const hour = (t, el) => { const [h, m] = t.split(':').map(Number), n = `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}`; return h === 12 && !m ? (el ? '12 το μεσημέρι' : 'noon') : `${n} ${el ? (h > 11 ? 'μ.μ.' : 'π.μ.') : h > 11 ? 'p.m.' : 'a.m.'}`; };
const end = s => (/[.!?;…»"]$/.test(s) ? s : s + '.'), clean = s => String(s || '').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();

/** What the form holds. `photos` says that pictures are attached which the sites may publish. */
export const FIELDS = ['title', 'first', 'day', 'hour', 'where', 'cost', 'more', 'quote', 'who', 'host', 'about', 'name', 'phone', 'email', 'url'];
/** Greek or not: what the words of the title and the first sentences are in. */
export const isGreek = v => greek(`${v.title || ''} ${v.first || ''}`);
/** The whole text from the form, with the town that stands before its date. Only what was filled in is in it. */
export function release(v, { town = '', today }) {
  const el = isGreek(v), g = Object.fromEntries(FIELDS.map(k => [k, clean(v[k])])), line = (en, gr, x) => x && `${el ? gr : en}: ${x}`, valid = /^\d{4}-\d\d-\d\d$/.test(g.day), when = [valid && long(g.day, el), /^\d\d:\d\d$/.test(g.hour) && hour(g.hour, el)].filter(Boolean).join(', ');
  const facts = [line('When', 'Πότε', when), line('Where', 'Πού', g.where), line('Entrance', 'Είσοδος', g.cost)].filter(Boolean).join('\n'), quote = g.quote.replace(/^[«"“]|[»"”]$/g, ''), said = quote && `${g.who ? `${g.who}: ` : ''}${el ? `«${quote}»` : `“${quote}”`}`, reach = [[g.name, g.phone].filter(Boolean).join(', '), g.email, g.url].filter(Boolean).join('\n');
  return [el ? 'ΔΕΛΤΙΟ ΤΥΠΟΥ' : 'PRESS RELEASE', [town, long(today, el, false)].filter(Boolean).join(', '), g.title, g.first && end(g.first), facts, g.more, said, g.host && (g.about ? `${g.host}\n${end(g.about)}` : g.host), v.photos && (el ? 'Φωτογραφίες: στο συνημμένο, μπορείτε να τις δημοσιεύσετε.' : 'Photos: attached, you may publish them.'), reach && `${el ? 'Για πληροφορίες' : 'For more'}:\n${reach}`].filter(Boolean).join('\n\n') + '\n';
}
/** What stands above the text in every such message, and is no title. */
const HEAD = /^(?:δελτιο(?:υ)? τυπου|press release|for immediate release|προσ (?:δημοσιευση|τα μμε|μμε)|ανακοινωση|θεμα\s*:?)$/;
/** The lines of a text without those above the title. */
function body(text) { const l = clean(text).split('\n').filter(Boolean); while (l.length > 1 && (HEAD.test(fold(l[0]).replace(/[:.]$/, '').trim()) || (l[0].length < 60 && days(l[0], '2026-01-01').length && !/[.!;]$/.test(l[0]) && /,/.test(l[0]) && l[0].split(' ').length < 8))) l.shift(); return l; }
export const titleOf = text => body(text)[0] || '';
/** The subject of the mail: the title, and the day of the event where the title does not say it. */
export function subject(text, el = greek(text)) { return `${el ? 'Δελτίο τύπου' : 'Press release'}: ${titleOf(text)}`; }
/** The mail to one site: a greeting that says why it gets this, and the text. */
export function mail(text, r, { place = '', el = greek(text) } = {}) { const why = place && r.place ? (el ? `σας στέλνω μια είδηση ${fromPlace(place, true)}.` : `here is a piece of news ${fromPlace(place, false)}.`) : el ? 'σας στέλνω μια είδηση που ίσως σας ενδιαφέρει.' : 'here is a piece of news that may be of interest to you.'; return `${el ? 'Καλημέρα σας' : 'Hello'},\n\n${why}\n\n${clean(text)}\n`; }

const MONTHS = ['ιαν(?:ουαρι\\S+)?|jan(?:uary)?', 'φεβ(?:ρουαρι\\S+)?|feb(?:ruary)?', 'μαρ(?:τι\\S+)?|mar(?:ch)?', 'απρ(?:ιλι\\S+)?|apr(?:il)?', 'μαι(?:ο\\S+)?|may', 'ιουν(?:ι\\S+)?|june?', 'ιουλ(?:ι\\S+)?|july?', 'αυγ(?:ουστ\\S+)?|aug(?:ust)?', 'σεπ(?:τ(?:εμβρι\\S+)?)?|sept?(?:ember)?', 'οκτ(?:ωβρι\\S+)?|oct(?:ober)?', 'νοε(?:μβρι\\S+)?|nov(?:ember)?', 'δεκ(?:εμβρι\\S+)?|dec(?:ember)?'], WEEK = ['κυριακη\\S?|sunday', 'δευτερα\\S?|monday', 'τριτη\\S?|tuesday', 'τεταρτη\\S?|wednesday', 'πεμπτη\\S?|thursday', 'παρασκευη\\S?|friday', 'σαββατο\\S?|saturday'];
const M = `(${MONTHS.map(m => `(?:${m})`).join('|')})\\.?`, W = `(?:(${WEEK.join('|')}),? )?`, ofList = (l, s) => l.findIndex(x => new RegExp(`^(?:${x})$`).test(s)), YEAR = '(?:,? (20\\d\\d))?(?![\\d:.])', END = '(?=$|[^a-zα-ω\\d])';
const FORMS = [[new RegExp(`(?:^|[^\\d.,/])${W}(?:the )?(\\d{1,2})(?:η|ησ|st|nd|rd|th)?(?: of)? ${M}${END}${YEAR}`, 'g'), m => [m[1], m[2], ofList(MONTHS, m[3]) + 1, m[4]]], [new RegExp(`(?:^|[^a-zα-ω])${W}${M} (\\d{1,2})(?:st|nd|rd|th)?${END}${YEAR}`, 'g'), m => (/[a-z]/.test(m[2]) ? [m[1], m[3], ofList(MONTHS, m[2]) + 1, m[4]] : null)], [new RegExp(`(?:^|[^\\d.,/])${W}(\\d{1,2})[/.-](\\d{1,2})(?:[/.-](20\\d\\d|\\d\\d))?(?![\\d/])`, 'g'), m => (m[0].includes('/') || m[4] ? [m[1], m[2], +m[3], m[4] && (m[4].length === 2 ? '20' + m[4] : m[4])] : null)]];
/** The day before "and" or "to": "16 και 17 Ιανουαρίου", "Σάββατο 16 ως Κυριακή 17 Ιανουαρίου". */
const AND = new RegExp(`(?:^|[^\\d.,/:a-zα-ω])${W}(\\d{1,2})(?:η|ησ|st|nd|rd|th)? ?(?:και|εωσ|ωσ|μεχρι|το|to|and|until|[-–&])(?: τ(?:ην?|ο))? ?$`);
/** The days that a text names, in the order in which they stand there: [{ day, year: was one written, week: the weekday written before it, or -1, said }]. A day without a year is the next one to come, or one of the last four months. */
export function days(text, today) {
  const t = String(text).replace(/\s+/g, ' '), s = same(t), out = [], now = +today.slice(0, 4);
  const put = (w, d, mo, y, at, n) => {
    if (+d < 1 || +d > 31 || mo < 1 || mo > 12 || out.some(o => o.at < at + n && at < o.at + o.n)) return; const of = Y => { const x = `${Y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`; return Number.isFinite(utc(x)) && iso(utc(x)) === x ? x : ''; };
    out.push({ day: y ? of(y) : [now - 1, now, now + 1].map(of).filter(Boolean).find(x => utc(x) > utc(today) - 120 * DAY) || '', year: !!y, week: w ? ofList(WEEK, w) : -1, at, n, said: t.slice(at, at + n).trim() });
  };
  for (const [re, read] of FORMS) for (const m of s.matchAll(re)) {
    const r = read(m); if (!r) continue; const at = m.index + m[0].search(/[a-zα-ω\d]/), n = m.index + m[0].length - at, pair = AND.exec(s.slice(0, at)); put(...r, at, n); if (pair) put(pair[1], pair[2], r[2], r[3], pair.index + pair[0].search(/[a-zα-ω\d]/), pair[0].trim().length);
  }
  return out.sort((a, b) => a.at - b.at);
}
const PRAISE = /(?:^|[^α-ωa-z])((?:μοναδικ|απιστευτ|κορυφαι|μαγευτικ|ονειρεμεν|αξεχαστ|ανεπαναληπτ|εκπληκτικ|συναρπαστικ|φαντασμαγορικ|πρωτογνωρ)[α-ω]*|μην (?:το|τη|την|τον) χασ[α-ω]+|unique|amazing|unforgettable|stunning|world-class|breathtaking|incredible|spectacular|do(?:n't|nt| not) miss)(?![α-ωa-z])/g;
const COMING = /(?:^|[^α-ω])θα (?:γιν|πραγματοποιηθ|διεξαχθ|λαβει|ξεκιν|αρχισ|παρουσιαστ|εγκαινιαστ|προβληθ|διοργαν|φιλοξεν|ειναι|εχει|ανοιξ)|will (?:be|take|begin|start|open|host|present)|takes place|is taking place/, SOON = /(?:^|[^α-ω])(αυριο|μεθαυριο|σημερα|χθεσ|χτεσ|αποψε|την επομενη εβδομαδα|αυτο το σαββατοκυριακο|την κυριακη που μασ ερχεται)(?![α-ω])|(?:^|[^a-z])(tomorrow|yesterday|tonight|today|next week|this weekend)(?![a-z])/;

/** What to look at before a text goes out: [{ id, bad, say }], what is wrong first and then what could be better. An empty list says that nothing was found, not that the text is good. */
export function look(text, { today, el = greek(text) }) {
  const t = (en, gr) => (el ? gr : en), raw = clean(text), out = [], add = (id, bad, en, gr) => out.push({ id, bad, say: t(en, gr) }); if (!raw) return out;
  const l = body(raw), title = l[0], rest = l.slice(1).join('\n'), s = same(raw), all = days(raw, today), count = raw.split(/\s+/).length, future = COMING.test(s), show = d => long(d, el, false), hours = /(?:^|\D)\d{1,2}[:.]\d\d(?!\d|[./]\d)|\d\s?(?:π\.?\s?μ|μ\.?\s?μ|a\.?m|p\.?m|το (?:πρωι|μεσημερι|απογευμα|βραδυ))|noon|(?:^| )στισ \d{1,2}(?= |,|\.)(?! (?:ιαν|φεβ|μαρ|απρ|μαι|ιουν|ιουλ|αυγ|σεπ|οκτ|νοε|δεκ))/;
  // The days.
  for (const x of all) {
    if (!x.day) { add('noday', true, `There is no such day: “${x.said}”.`, `Δεν υπάρχει τέτοια μέρα: «${x.said}».`); continue; }
    const real = new Date(utc(x.day)).getUTCDay(), name = i => new Date(Date.UTC(2023, 0, 1 + i)).toLocaleDateString(el ? 'el-GR' : 'en-GB', { weekday: 'long', timeZone: 'UTC' });
    const next = `${+x.day.slice(0, 4) + 1}${x.day.slice(4)}`, then = new Date(utc(next)).getUTCDay();
    if (x.year && x.day < today && next >= today && (x.week >= 0 ? x.week === then && x.week !== real : false)) add('year', true, `${show(x.day)} has passed and was a ${name(real)}. In ${next.slice(0, 4)} it is a ${name(then)}, so the year looks wrong.`, `Η ${show(x.day).replace(/^1 /, '1η ')} πέρασε και ήταν ${name(real)}. Το ${next.slice(0, 4)} πέφτει ${name(then)}, άρα μάλλον είναι λάθος το έτος.`);
    else if (x.week >= 0 && x.week !== real) add('weekday', true, `${show(x.day)} is a ${name(real)}, and the text says ${name(x.week)}.`, `Η ${show(x.day).replace(/^1 /, '1η ')} είναι ${name(real)}, και το κείμενο γράφει ${name(x.week)}.`);
    else if (x.year && utc(x.day) < utc(today) - 200 * DAY && future) add('year', true, `${show(x.day)} was long ago. Is the year right?`, `Η ημέρα ${show(x.day)} έχει περάσει προ πολλού. Είναι σωστό το έτος;`);
  }
  const known = all.filter(x => x.day), after = known.filter(x => utc(x.day) >= utc(today)), stamp = known.some(x => x.day === today) && !HEAD.test(title) ? 1 : 0;
  if (future && known.length && !out.some(x => x.id === 'year') && !after.some(x => x.day !== today) && known.some(x => x.day < today)) add('past', true, 'The text speaks of something to come, but every day in it has passed.', 'Το κείμενο μιλάει για κάτι που θα γίνει, αλλά όλες οι μέρες του έχουν περάσει.');
  const near = SOON.exec(s.replace(/\b(?:of|until) today\b/g, x => ' '.repeat(x.length))), it = near && raw.slice(near.index, near.index + near[0].length).replace(/^[^\p{L}]+/u, '');
  if (all.length - stamp < 1 || (near && !stamp)) near ? add('soon', all.length - stamp < 1, `“${it}” means another day for whoever reads it later. Write the date.`, `Το «${it}» σημαίνει άλλη μέρα για όποιον το διαβάσει αργότερα. Γράψε την ημερομηνία.`) : add('when', true, 'No day is written, so nobody knows when.', 'Δεν γράφει ημερομηνία, άρα δεν φαίνεται πότε.');
  if (all.length > stamp && future && !hours.test(s)) add('hour', false, 'The day is there, the hour is not.', 'Γράφει την ημέρα, όχι την ώρα.');
  if (!spot(raw.replace(/\s+/g, ' '), true)) add('where', false, 'No town or island is named that this page knows. A reader elsewhere does not see where it is.', 'Δεν γράφει πόλη ή νησί που να ξέρει αυτή η σελίδα. Όποιος είναι αλλού δεν βλέπει πού γίνεται.');
  // How to reach whoever wrote it.
  const numbers = [...raw.matchAll(/(?:\+|00)?\d[\d ().-]{6,}\d/g)].map(m => m[0].trim()).filter(x => !days(x, today).length && !/^\d{4}\s?-\s?\d{4}$/.test(x)), digits = x => x.replace(/^(?:\+|00)30/, '').replace(/\D/g, ''), phones = numbers.filter(x => /^(?:2\d{9}|69\d{8}|800\d{7}|801\d{7})$/.test(digits(x)) || /^(?:\+|00)(?!30)/.test(x)), odd = numbers.find(x => /^(?:2[1-8]|69)/.test(digits(x)) && [8, 9, 11].includes(digits(x).length) && !phones.includes(x)), mails = raw.match(/[^\s,;<>()]+@[^\s,;<>()]+\.[a-zα-ω]{2,}/gi) || [], broken = !mails.length && /\S*@\S*/.exec(raw)?.[0];
  if (odd) add('digits', true, `“${odd}” has ${digits(odd).length} digits. A Greek number has 10.`, `Το «${odd}» έχει ${digits(odd).length} ψηφία. Ένας ελληνικός αριθμός έχει 10.`);
  if (broken) add('mail', true, `“${broken}” is no whole email address.`, `Το «${broken}» δεν είναι ολόκληρη διεύθυνση email.`);
  if (!phones.length && !odd && !mails.length && !broken) add('reach', true, 'There is no phone number and no email address, so nobody can ask you anything.', 'Δεν έχει τηλέφωνο ούτε email, άρα κανείς δεν μπορεί να σε ρωτήσει κάτι.'); else if (!phones.length && !odd) add('phone', false, 'There is no phone number. Whoever writes today may want to call today.', 'Δεν έχει τηλέφωνο. Όποιος γράφει σήμερα ίσως θέλει να πάρει σήμερα.');
  const short = linksOf(raw).find(x => whose(x, []).kind === 'short'); if (short) add('link', false, `${short.host} hides where it leads. Write the whole address.`, `Το ${short.host} κρύβει πού οδηγεί. Γράψε ολόκληρη τη διεύθυνση.`);
  // The words.
  const gap = /\[[^\]\n]{0,40}\]|_{3,}|\.{4,}|…{2,}|(?:^|\s)[XΧ]{3,}(?=\s|$|[.,])/.exec(raw); if (gap) add('gap', true, `Something is still to be filled in: “${gap[0].trim()}”.`, `Κάτι δεν συμπληρώθηκε ακόμα: «${gap[0].trim()}».`);
  const letters = title.replace(/[^\p{L}]/gu, ''); if (letters.length > 12 && letters === letters.toUpperCase()) add('capitals', false, 'The title is in capitals. Write it in small letters, so that it can be copied as it is.', 'Ο τίτλος είναι με κεφαλαία. Γράψ’ τον με πεζά, για να αντιγράφεται όπως είναι.');
  if (title.length > 100) add('title', false, `The first line has ${title.length} letters. A title of up to 100 is easier to use.`, `Η πρώτη γραμμή έχει ${title.length} γράμματα. Ένας τίτλος ως 100 μπαίνει πιο εύκολα.`);
  const praise = [...new Set([...s.matchAll(PRAISE)].map(m => raw.slice(m.index, m.index + m[0].length).replace(/^[^\p{L}]+/u, '').toLowerCase()))].slice(0, 4), cries = (raw.match(/!/g) || []).length; if (praise.length || cries > 1) add('praise', false, `${praise.length ? `Words of an advertisement: ${praise.map(x => `“${x}”`).join(', ')}.` : 'There are several exclamation marks.'} Say what there is, and leave the praise to others.`, `${praise.length ? `Λόγια διαφήμισης: ${praise.map(x => `«${x}»`).join(', ')}.` : 'Έχει πολλά θαυμαστικά.'} Γράψε τι έχει, και άσε τους άλλους να το παινέψουν.`);
  const lead = l[1]?.split(/\s+/).length || 0; if (lead > 80) add('lead', false, `The first paragraph has ${lead} words. Who, what, where and when fit in 50.`, `Η πρώτη παράγραφος έχει ${lead} λέξεις. Το ποιος, τι, πού και πότε χωράνε σε 50.`);
  if (count > 500) add('long', false, `The text has ${count} words. One page is about 400.`, `Το κείμενο έχει ${count} λέξεις. Μία σελίδα είναι περίπου 400.`); else if (count < 40 || !rest) add('brief', false, 'The text is very short. Two or three sentences more give a site something to publish.', 'Το κείμενο είναι πολύ μικρό. Με δύο τρεις προτάσεις ακόμα έχει κάτι να δημοσιεύσει ένα site.');
  if (/συνημμεν|επισυναπτ|attached|attachment/.test(s)) add('attach', false, 'The text speaks of an attachment. Put it into the mail before you send it.', 'Το κείμενο μιλάει για συνημμένο. Βάλ’ το στο email πριν το στείλεις.');
  if (!greek(raw)) add('language', false, 'The text is in English. These sites write in Greek, so a Greek text is used more easily.', 'Το κείμενο είναι στα αγγλικά. Αυτά τα sites γράφουν στα ελληνικά, άρα ένα ελληνικό κείμενο μπαίνει πιο εύκολα.');
  const seen = new Set(); return [...out.filter(x => x.bad), ...out.filter(x => !x.bad)].filter(x => !seen.has(x.say) && seen.add(x.say));
}
