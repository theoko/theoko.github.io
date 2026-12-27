// Shops in Greece: which days they are open, the Sundays that the law allows, when the sales start, and the hours of quiet. No DOM and no network.
// The Sundays come from article 16 of law 4177/2013 as law 5157/2024 changed it, and the list for 2026 was compared with the one that the papers printed. Read on 2026-12-24.
import { pascha } from '../greek-events/feasts.js';
import { named } from './calendar.js';
import { at, nth, plus } from './days.js';
import { here as country } from './dayoff.js';
import { townOf } from './dial.js';
import { fold } from './figures.js';
import { LANDS, holidays, weekday } from './lands.js';

const LAW = ['article 16 of law 4177/2013', 'https://www.taxhorizon.club/el/%CE%B2%CE%B9%CE%B2%CE%BB%CE%B9%CE%BF%CE%B8%CE%AE%CE%BA%CE%B7-4764', 'το άρθρο 16 του ν. 4177/2013'], CHANGE = ['its change by law 5157/2024', 'https://www.pim.gr/enimerosi/ergasiaka/arthra/9-11-2024-tropologia-gia-leitourgia-emporikon-katastimaton-tin-kyriaki-pou-akolouthei-tin-teleftaia-paraskevi-tou-noemvriou-black-friday-se-sxedio-nomou-tou-yp-ygeias', 'την αλλαγή του με τον ν. 5157/2024'];
const HOURS = ['the hours in article 16 of law 4177/2013', 'https://www.lawspot.gr/nomikes-plirofories/nomothesia/n-4177-2013/arthro-16-nomos-4177-2013-leitoyrgia-katastimaton-tis', 'το ωράριο στο άρθρο 16 του ν. 4177/2013'], DAYS_OFF = LANDS.GR.source;
const POLICE = ['the Hellenic Police', 'https://www.astynomia.gr/odigos-tou-politi/chrisimes-symvoules/diafores/poies-einai-oi-ores-koinis-isychias/', 'την Ελληνική Αστυνομία'], SALES = ['the Athens Chamber of Tradesmen', 'https://www.eea.gr/arthra-eea/xekinoyn-ti-deytera-13-7-oi-kalokairines-ekptoseis-2026/', 'το Επαγγελματικό Επιμελητήριο Αθηνών'];
/** What the traders' association of Athens proposes for one season: [day, hours, or '' for closed]. When the season is over nothing is said about the next one. */
const FESTIVE = { from: '2026-12-10', to: '2027-01-02', source: ['the hours that the Athens Traders’ Association proposes', 'https://www.skai.gr/news/greece/to-eortastiko-orario-ton-emporikon-katastimaton-gia-ta-xristougenna-2026', 'το ωράριο που προτείνει ο Εμπορικός Σύλλογος Αθηνών'],
  days: { '2026-12-10': '9-21', '2026-12-11': '9-21', '2026-12-12': '9-16', '2026-12-13': '11-16', '2026-12-14': '9-16', '2026-12-15': '9-21', '2026-12-16': '9-21', '2026-12-17': '9-21', '2026-12-18': '9-21', '2026-12-19': '9-18', '2026-12-20': '11-18', '2026-12-21': '9-21', '2026-12-22': '9-21', '2026-12-23': '9-21', '2026-12-24': '9-18', '2026-12-25': '', '2026-12-26': '', '2026-12-27': '11-18', '2026-12-28': '9-21', '2026-12-29': '9-21', '2026-12-30': '9-21', '2026-12-31': '9-18', '2027-01-01': '', '2027-01-02': '' } };

const off = d => holidays('GR', +d.slice(0, 4)).find(h => h.date === d), must = d => { const h = off(d); return h && h.how !== 'custom' ? h : null; };
const winter = y => ({ from: nth(y, 1, 1, 2), to: plus(at(y, 3, 1), -1) }), summer = y => ({ from: nth(y, 7, 1, 2), to: at(y, 8, 31) });
/** The Sundays of a year on which every shop of Greece may open: [day, why in English, why in Greek]. A Sunday that is a public holiday is not one of them. */
export function sundays(y) {
  const last = nth(y, 12, 0, -1), before = [18, 19, 20, 21, 22, 23, 24].map(d => at(y, 12, d)).find(d => weekday(d) === 0);
  const rows = [[plus(winter(y).from, 6), 'first Sunday of the winter sales', 'πρώτη Κυριακή των χειμερινών εκπτώσεων'], [plus(winter(y).from, 13), 'second Sunday of the winter sales', 'δεύτερη Κυριακή των χειμερινών εκπτώσεων'], [plus(pascha(y), -7), 'Palm Sunday', 'Κυριακή των Βαΐων'], [plus(summer(y).from, 6), 'first Sunday of the summer sales', 'πρώτη Κυριακή των θερινών εκπτώσεων'],
    [plus(nth(y, 11, 5, -1), 2), 'after Black Friday', 'μετά την Black Friday'], [plus(before, -7), 'before Christmas', 'πριν από τα Χριστούγεννα'], [before, 'before Christmas', 'πριν από τα Χριστούγεννα'], [last, 'last Sunday of the year', 'τελευταία Κυριακή του έτους']];
  return rows.filter(([d], i) => !must(d) && rows.findIndex(r => r[0] === d) === i).sort((a, b) => a[0].localeCompare(b[0]));
}
/** From May to October some areas may open every Sunday but the second one of August, or the first one when that is a holiday. */
const summerSunday = d => { const second = nth(+d.slice(0, 4), 8, 0, 2); return d.slice(5) >= '05-01' && d.slice(5) <= '10-31' && d !== (must(second) ? plus(second, -7) : second); };
const nextSunday = d => { const y = +d.slice(0, 4); return [...sundays(y), ...sundays(y + 1)].find(r => r[0] > d); };
/** The first day after this one on which shops open as on any working day. */
const nextOpen = (d, market) => { do d = plus(d, 1); while (weekday(d) === 0 || must(d) || (!market && FESTIVE.days[d] === '')); return d; };

const MARKET = 'σουπερ ?μαρκετ|super ?markets?|grocery stores?', WHAT = new RegExp(`(?<![\\p{L}])(?:${MARKET}|μαγαζια|μαγαζιων|καταστηματα|καταστηματων|πολυκαταστηματα|πολυκαταστηματων|εμπορικα|εμπορικων|shops?|stores?|malls?)(?![\\p{L}])`, 'gu');
const WHEN = /(?<![\p{L}])(?:ανοιχτα|ανοικτα|κλειστα|ανοιγουν|ανοιγει|κλεινουν|κλεινει|λειτουργουν|λειτουργει|δουλευουν|ανοιξουν|κλεισουν|ωραριο|ωραρια|ωρεσ|ωρα|open|opens|opening|close|closes|closed|closing|hours?)(?![\p{L}])/gu;
const FILL = new Set('τι ποιο ποια ποιεσ ποτε ειναι ειν το τα η οι των τησ την τη τισ του στην στη στισ στα στο στον σ θα να αν και με για μεχρι ωσ εωσ απο πια τωρα λειτουργιασ εορταστικο εορταστικα γιορτινο ελλαδα ελλαδασ ελληνικα κυριακεσ εμπορικα κεντρα κεντρων αλυσιδεσ what are is the do does at when until till time times in of greece greek and on which sundays business shopping today\'s for now'.split(' '));
const said = (d, el) => new Date(d + 'T00:00Z').toLocaleDateString(el ? 'el-GR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const span = (hours, el) => hours.split('-').map(h => `${h}:00`).join(el ? ' έως ' : ' to ');
const clean = text => fold(String(text)).replace(/[’`]/g, "'").replace(/[?;!,\u037e]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
const made = (el, ask, answer, lines, sources) => { const from = sources.filter(Boolean).map(([en, url, gr]) => [el ? gr : en, url]); return { el, label: el ? 'ΧΡΗΣΙΜΟ' : 'GOOD TO KNOW', ask, answer, lines: lines.filter(Boolean), source: from[0], also: from.slice(1) }; };

/** One day: open, closed, or open if the shop wants to. */
function oneDay(d, el, market) {
  const t = (en, gr) => (el ? gr : en), who = market ? t('Supermarkets', 'Σούπερ μάρκετ') : t('Shops', 'Καταστήματα'), ask = `${who} ${t('in Greece', 'στην Ελλάδα')}, ${said(d, el)}`, holiday = off(d), forced = must(d), sunday = weekday(d) === 0, may = sunday && sundays(+d.slice(0, 4)).find(r => r[0] === d), proposed = FESTIVE.days[d], athens = proposed !== undefined && !market && FESTIVE.source;
  const open = nextOpen(d, market), between = nextSunday(d)[0], first = between < open ? between : '', again = first ? t(`On ${said(first, el)} the shops that want to may open, and all of them on ${said(open, el)}.`, `${said(first, el)}: μπορούν να ανοίξουν όσα θέλουν. ${said(open, el)}: ανοίγουν όλα.`) : t(`They open again on ${said(open, el)}.`, `Ανοίγουν ξανά: ${said(open, el)}.`), own = market ? t('Each chain announces its own hours.', 'Κάθε αλυσίδα ανακοινώνει το δικό της ωράριο.') : t('Each shop keeps its own hours.', 'Κάθε κατάστημα έχει το δικό του ωράριο.');
  if (forced) return made(el, ask, t('Closed', 'Κλειστά'), [t(`${holiday.en}, a public holiday.`, `${holiday.el}, υποχρεωτική αργία.`), t('The law excepts a few kinds of shops.', 'Ο νόμος εξαιρεί λίγα είδη καταστημάτων.'), again], [DAYS_OFF, LAW]);
  if (may) return made(el, ask, t('May open, 11:00 to 20:00', 'Μπορούν να ανοίξουν, 11:00 έως 20:00'), [t(`The law allows this Sunday (${may[1]}). No shop has to open.`, `Ο νόμος επιτρέπει αυτή την Κυριακή (${may[2]}). Κανένα κατάστημα δεν είναι υποχρεωμένο.`), athens && t(`The Athens Traders’ Association proposes ${span(proposed, el)}.`, `Ο Εμπορικός Σύλλογος Αθηνών προτείνει ${span(proposed, el)}.`), own], [athens, LAW, CHANGE]);
  if (sunday) { const n = nextSunday(d); return made(el, ask, summerSunday(d) ? t('Closed in most of Greece', 'Κλειστά στην περισσότερη Ελλάδα') : t('Closed', 'Κλειστά'), [summerSunday(d) && t('From May to October shops may open on this Sunday in the City of Athens, its southern suburbs, parts of Piraeus, the historic centre of Thessaloniki and near Athens airport.', 'Από Μάιο έως Οκτώβριο μπορούν να ανοίξουν αυτή την Κυριακή στον Δήμο Αθηναίων, στα νότια προάστια, σε μέρη του Πειραιά, στο ιστορικό κέντρο της Θεσσαλονίκης και γύρω από το αεροδρόμιο της Αθήνας.'), t('Some areas have Sundays of their own.', 'Κάποιες περιοχές έχουν και δικές τους Κυριακές.'), t(`The next Sunday for all shops: ${said(n[0], el)}, ${n[1]}.`, `Επόμενη Κυριακή για όλα τα καταστήματα: ${said(n[0], el)}, ${n[2]}.`)], [LAW, CHANGE]); }
  if (athens && !proposed) return made(el, ask, t('Closed, by proposal', 'Κλειστά, κατά πρόταση'), [t('Not a public holiday. The Athens Traders’ Association proposes that shops stay closed, and each one decides.', 'Δεν είναι αργία. Ο Εμπορικός Σύλλογος Αθηνών προτείνει να μείνουν κλειστά και κάθε κατάστημα αποφασίζει.'), again], [athens]);
  if (athens) return made(el, ask, span(proposed, el), [t('Proposed by the Athens Traders’ Association. In other cities the hours can differ, and each shop decides.', 'Το προτείνει ο Εμπορικός Σύλλογος Αθηνών. Σε άλλες πόλεις μπορεί να διαφέρει και κάθε κατάστημα αποφασίζει.')], [athens]);
  if (holiday) return made(el, ask, t('Each shop decides', 'Κάθε κατάστημα αποφασίζει'), [t(`${holiday.en} is a holiday by custom, not by law. Many shops close or open for fewer hours.`, `${holiday.el}: αργία κατά έθιμο, όχι από τον νόμο. Πολλά καταστήματα κλείνουν ή ανοίγουν λιγότερες ώρες.`)], [DAYS_OFF]);
  const eve = market && /12-(24|31)$/.test(d) && t('On this day many close earlier than usual.', 'Αυτή τη μέρα πολλά κλείνουν νωρίτερα.');
  const late = weekday(d) === 6 ? '20:00' : '21:00'; return made(el, ask, t(`Open, until ${late} at the latest`, `Ανοιχτά, έως τις ${late} το αργότερο`), [eve, own, t(`${late} is the limit of the law on ${weekday(d) === 6 ? 'Saturdays' : 'weekdays'}.`, `Οι ${late} είναι το όριο του νόμου για ${weekday(d) === 6 ? 'το Σάββατο' : 'τις καθημερινές'}.`)], [HOURS]);
}

/** "είναι ανοιχτά τα μαγαζιά σήμερα", "τι ώρα κλείνουν τα σούπερ μάρκετ", "ποιες Κυριακές είναι ανοιχτά τα μαγαζιά", "εορταστικό ωράριο", in the shape of basics.js, or null. In English only when the question names Greece or a town of it, or comes from there. */
export function shops(text, today, home = country()) {
  const s = clean(text); if (!s || s.length > 100) return null; const el = /[α-ω]/.test(s), festive = /εορταστικο ωραριο|γιορτινο ωραριο/.test(s);
  const asks = new RegExp(WHEN.source, 'u').test(s); if (!festive && !(new RegExp(WHAT.source, 'u').test(s) && (asks || el))) return null; // without a word for the hours, as in "σούπερ μάρκετ πρωτοχρονιά", the rest has to be a day
  const market = new RegExp(MARKET).test(s), list = /(?<![\p{L}])(?:κυριακεσ|sundays)(?![\p{L}])/u.test(s); let here = el || home === 'GR' || /greece|greek/.test(s), year = 0, t = (en, gr) => (el ? gr : en);
  let rest = s.replace(WHAT, ' ').replace(WHEN, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(w => w && !townOf(w) ? true : (here ||= Boolean(w), false));
  if (!here) return null;
  // The day is what is left: first as it stands, because "των Βαΐων" belongs to its Sunday, then without the small words.
  const words = rest.join(' '), bare = rest.filter(w => !FILL.has(w)).join(' '), day = x => x && named(x.replace(/^(?:στισ|στην|στη|στα|στο|την|τη|τισ|τα|το|on|the) /, '').replace(/^(?:κυριακη|δευτερα|τριτη|τεταρτη|πεμπτη|παρασκευη|σαββατο|sunday|monday|tuesday|wednesday|thursday|friday|saturday) (?=\d|σημερα|αυριο|today|tomorrow|[a-z]+ \d)/, ''), { today, el: true })?.date;
  if ((list && asks) || festive) { const m = /^(?:χριστουγενν(?:α|ων) ?|πρωτοχρονια(?:σ)? ?|christmas ?|year ?)*(20\d\d)?(?: ?(?:2)?0?\d\d)?(?: ?(?:χριστουγεννα|χριστουγεννων|πρωτοχρονιασ))*$/.exec(bare); if (m) year = +m[1] || -1; }
  if (year && festive && !list) {
    if (today < plus(FESTIVE.from, -10) || today > FESTIVE.to || (year > 0 && year !== 2026 && year !== 2027)) return null;
    const rows = Object.entries(FESTIVE.days).filter(([d]) => d >= today).slice(0, 10).map(([d, h]) => `${said(d, el)}: ${h ? span(h, el) : t('closed', 'κλειστά')}`);
    return made(el, t('Festive hours of the shops, Athens', 'Εορταστικό ωράριο καταστημάτων, Αθήνα'), FESTIVE.days[today] === undefined ? said(FESTIVE.from, el) : `${t('Today', 'Σήμερα')} ${FESTIVE.days[today] ? span(FESTIVE.days[today], el) : t('closed', 'κλειστά')}`, [...rows, t('It is a proposal: each shop decides. Supermarkets and other cities have their own hours.', 'Είναι πρόταση και κάθε κατάστημα αποφασίζει. Τα σούπερ μάρκετ και οι άλλες πόλεις έχουν δικό τους ωράριο.')], [FESTIVE.source]);
  }
  if (year) {
    const y = year > 0 ? year : +today.slice(0, 4), all = year > 0 ? sundays(y) : [...sundays(y), ...sundays(y + 1)].filter(r => r[0] >= today).slice(0, 8); if (y < 2025 || y > +today.slice(0, 4) + 5 || !all.length) return null; const next = all.find(r => r[0] >= today) || all[0];
    return made(el, year > 0 ? t(`Sundays with open shops in Greece, ${y}`, `Κυριακές με ανοιχτά καταστήματα, ${y}`) : t('The next Sundays with open shops in Greece', 'Οι επόμενες Κυριακές με ανοιχτά καταστήματα'), said(next[0], el), [...all.map(r => `${said(r[0], el)}${year < 0 && r[0].slice(0, 4) !== today.slice(0, 4) ? ' ' + r[0].slice(0, 4) : ''}: ${el ? r[2] : r[1]}`), t('From 11:00 to 20:00 at most, and only the shops that want to. From May to October the City of Athens and a few other areas may open on nearly every Sunday.', 'Από τις 11:00 έως τις 20:00 το πολύ, και μόνο όσα καταστήματα θέλουν. Από Μάιο έως Οκτώβριο ο Δήμος Αθηναίων και λίγες ακόμη περιοχές μπορούν σχεδόν κάθε Κυριακή.')], [LAW, CHANGE]);
  }
  const d = day(words) || day(bare); if (d) return Math.abs(+d.slice(0, 4) - +today.slice(0, 4)) > 2 ? null : oneDay(d, el, market);
  if (bare || !asks) return null;
  const now = oneDay(today, el, market), plan = !market && FESTIVE.days[today] && weekday(today), who = market ? t('Supermarkets', 'Σούπερ μάρκετ') : t('Shops', 'Καταστήματα');
  return /(?<![\p{L}])(?:τωρα|now)(?![\p{L}])/u.test(s) ? now : made(el, `${who} ${t('in Greece', 'στην Ελλάδα')}`, t('Until 21:00 at the latest, Saturday until 20:00', 'Έως τις 21:00 το αργότερο, Σάββατο έως τις 20:00'), [`${t('Today', 'Σήμερα')}, ${said(today, el)}: ${now.answer[0].toLowerCase() + now.answer.slice(1)}${plan ? t(', as proposed for Athens', ', όπως προτείνεται για την Αθήνα') : ''}.`, t('These are the limits of the law, and each shop keeps its own hours.', 'Αυτά είναι τα όρια του νόμου και κάθε κατάστημα έχει το δικό του ωράριο.'), t('Closed on public holidays and on most Sundays.', 'Κλειστά στις αργίες και τις περισσότερες Κυριακές.')], [HOURS, plan && FESTIVE.source, DAYS_OFF]);
}

const SALE = /^(?:(?:ποτε|απο ποτε|μεχρι ποτε|τι μερα) )?(?:(?:ειναι|αρχιζουν|ξεκινουν|ξεκινανε|αρχιζουνε|τελειωνουν|ληγουν|θα (?:αρχισουν|ξεκινησουν|τελειωσουν)|εχουμε|διαρκουν|κρατανε) )?(?:οι )?(?:(χειμερινεσ|θερινεσ|καλοκαιρινεσ|επομενεσ) )?εκπτωσεισ(?: (?:(?:το )?(20\d\d)|φετοσ|ειναι|στην ελλαδα|αρχιζουν|ξεκινουν|τελειωνουν|(?:του )?(ιανουαριου|φεβρουαριου|ιουλιου|αυγουστου)))*$/, SALE_EN = /^(?:when (?:do|are|is|does) )?(?:the )?(?:(winter|summer|next) )?sales?(?: season| period)?(?: (?:start|begin|end|in|greece|athens|greek|(20\d\d)))*$/;
/** "πότε αρχίζουν οι χειμερινές εκπτώσεις", in the shape of basics.js, or null. */
export function sales(text, today) {
  const s = clean(text), el = /[α-ω]/.test(s), m = el ? SALE.exec(s) : /greece|athens/.test(s) && SALE_EN.exec(s.replace(/^(when (?:do|are) (?:the )?(?:winter |summer )?)greek /, '$1')); if (!m || /^(?:οι )?εκπτωσεισ$/.test(s)) return null;
  const t = (en, gr) => (el ? gr : en), y = +today.slice(0, 4), year = +m[2] || 0; if (year && (year < y - 1 || year > y + 5)) return null;
  const month = m[3], which = /χειμ|winter/.test(m[1] || '') || /^(?:ιαν|φεβ)/.test(month || '') ? 'winter' : /θερι|καλο|summer/.test(m[1] || '') || /^(?:ιουλ|αυγ)/.test(month || '') ? 'summer' : '';
  const all = (year ? [year] : [y, y + 1]).flatMap(n => [{ kind: 'winter', ...winter(n) }, { kind: 'summer', ...summer(n) }]).filter(p => year || p.to >= today), pick = all.find(p => !which || p.kind === which), other = all.find(p => p !== pick && p.kind !== pick.kind), name = k => (k === 'winter' ? t('Winter sales', 'Χειμερινές εκπτώσεις') : t('Summer sales', 'Θερινές εκπτώσεις'));
  const full = d => `${said(d, el)} ${d.slice(0, 4)}`, days = sundays(+pick.from.slice(0, 4)).filter(r => r[0] > pick.from && r[0] <= pick.to && /sales/.test(r[1])).map(r => said(r[0], el));
  return made(el, `${name(pick.kind)}${el ? '' : ' in Greece'} ${pick.from.slice(0, 4)}`, pick.from <= today && pick.to >= today ? t(`Now, until ${said(pick.to, el)}`, `Τώρα, έως ${said(pick.to, el)}`) : full(pick.from), [t(`From ${said(pick.from, el)} until ${said(pick.to, el)}.`, `Από ${said(pick.from, el)} έως ${said(pick.to, el)}.`), days.length && t(`Sundays on which shops may open: ${days.join(' and ')}.`, `Κυριακές που μπορούν να ανοίξουν τα καταστήματα: ${days.join(' και ')}.`), other && `${name(other.kind)}: ${full(other.from)}.`, t('The law starts them on the second Monday of January and of July.', 'Ο νόμος τις αρχίζει τη δεύτερη Δευτέρα του Ιανουαρίου και του Ιουλίου.')], [SALES, LAW]);
}

const QUIET = /^(?:(?:ποιεσ|ποια|τι ωρα|τι ωρεσ|ποτε|απο τι ωρα|μεχρι τι ωρα)(?: ειναι)? )?(?:(?:οι |η |το )?(?:ωρεσ|ωρα|ωραριο) )?(?:(?:τησ|η|ειναι η) )?(?:μεσημεριανησ |μεσημβρινησ |νυχτερινησ )?κοινησ? ησυχιασ?(?: (?:το |του )?(καλοκαιρι|καλοκαιριου|χειμωνα|χειμωνασ|σημερα|τωρα|στην ελλαδα|ωρεσ|ωρα|ωραριο|20\d\d|μεσημερι|βραδυ))*$|^(?:what are (?:the )?)?quiet hours(?: in)? greece$|^greek quiet hours$|^greece quiet hours$/;
/** "ώρες κοινής ησυχίας", in the shape of basics.js, or null. */
export function quiet(text, today) {
  const s = clean(text), m = QUIET.exec(s); if (!m) return null; const el = /[α-ω]/.test(s), t = (en, gr) => (el ? gr : en), md = today.slice(5), hot = /καλοκ/.test(s) || (!/χειμ/.test(s) && md >= '04-01' && md <= '09-30');
  const H = { hot: t('15:00 to 17:30 and 23:00 to 7:00', '15:00 έως 17:30 και 23:00 έως 7:00'), cold: t('15:30 to 17:30 and 22:00 to 7:30', '15:30 έως 17:30 και 22:00 έως 7:30') }, W = { hot: t('From 1 April to 30 September', 'Από 1 Απριλίου έως 30 Σεπτεμβρίου'), cold: t('From 1 October to 31 March', 'Από 1 Οκτωβρίου έως 31 Μαρτίου') }, a = hot ? 'hot' : 'cold', b = hot ? 'cold' : 'hot';
  return made(el, t('Hours of quiet in Greece', 'Ώρες κοινής ησυχίας'), H[a], [`${W[a]}.`, `${W[b]}: ${H[b]}.`, t('Police order 3/1996.', 'Αστυνομική Διάταξη 3/1996.')], [POLICE]);
}
/** All three. */
export const trade = (text, today) => shops(text, today) || sales(text, today) || quiet(text, today);
