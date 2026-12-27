// Questions about what happens once a trade is on: when the stop, the target or a loss comes, how far the price goes after the break, whether noon turns the day. Also the two things that these prices cannot tell: volume and tax. For the field on the backtest page. No DOM.

const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])', re = s => new RegExp(`${B}(?:${s})${E}`, 'u'), NOON = 720;
const STOP = '(?:stop(?:s|ped out|[- ]?loss(?:es)?)?|στοπ)', TARGET = '(?:targets?|take[- ]profits?|στοχο(?:σ|ι|υσ)?)', LOST = '(?:(?:loss(?:es)?|losers?|(?:lost|losing) (?:trades?|ones?|days?))|χαμεν\\p{L}*|ζημι\\p{L}*|χασουρ\\p{L}*)', WON = '(?:winners?|(?:won|winning) (?:trades?|ones?)|wins|κερδισμεν\\p{L}*)', ANY = `(${STOP})|(${TARGET})|(${LOST})|(${WON})`;
const WHEN = '(?:when|(?:at |by |around )?(?:what|which) (?:time|hour)s?(?: of (?:the )?day)?|how (?:soon|early|late|quickly|fast)|ποτε|(?:τι|ποια) ωρα|ποσο (?:νωρισ|αργα|γρηγορα))', COMES = '(?:hits?|hitting|reach(?:es|ed)?|happens?|happened|comes?|came|occurs?|trigger(?:s|ed)?|clos(?:e|es|ed)|ends?|ended|fills?|filled|gets?|over|done|χτυπ\\p{L}*|πιαν\\p{L}*|πιασ\\p{L}*|ερχ\\p{L}*|γινοντ\\p{L}*|κλειν\\p{L}*|τελειων\\p{L}*)';
const CLOCK = '(?:(noon|midday|lunch(?: ?time)?|(?:το )?μεσημερι)|(\\d{1,2})(?:[:.](\\d\\d))? ?(am|pm|πμ|μμ)?)', BY = re(`(?:before|by|until|till|πριν(?: απο)?|εωσ|μεχρι|ωσ)(?: τισ| τη| το| the)? ${CLOCK}`);
const BREAK = '(?:(?:the |a |an |το |ενα |τη |την )?(?:break(?:out|down)?s?|breaks? of the range|entry|σπασιμο|εισοδο))', FAR = re(`how (?:far|much|many percent)(?: further)? (?:does|do|did|will|can|would) (?:\\S+ ){1,3}?(?:go|goes|run|move|travel|continue|extend|rise|fall)(?: \\S+){0,2}? (?:after|past|beyond|from|following|once|when) ${BREAK}|how far (?:does|do|did|will|can) ${BREAK} (?:usually |normally |typically )?(?:go|run|move|travel|extend)|(?:average|typical|usual) (?:move|run|distance) (?:after|from|of) ${BREAK}|(?:ποσο(?: μακρια| πολυ)?|(?:μεχρι|ωσ) που) (?:\\S+ ){0,3}?(?:παει|πηγαινει|φτανει|κινειται|προχωρ\\p{L}*|τρεχει)(?: \\S+){0,2}? (?:μετα(?: απο)?|αφου|οταν) (?:${BREAK}|σπασει|σπαει)`);
const TURN = '(?:revers(?:e|es|ing|al|als)|turns?(?: around)?|flips?|change(?:s)? (?:direction|course)|γυρ(?:ιζ|ν|ισ)\\p{L}*|αναστροφ\\p{L}*|αλλαζ\\p{L}*)', MIDDAY = '(?:noon|midday|lunch(?: ?time)?|μεσημερι|12(?:[:.]00)?(?: ?pm)?)';
const HALVES = re(`${TURN} (?:\\S+ ){0,3}?(?:at |around |after |by |στο |το |μετα το |κατα το )?${MIDDAY}|${MIDDAY} (?:\\S+ )?${TURN}|afternoons? (?:\\S+ ){0,2}?(?:${TURN}|follow\\p{L}*|continue\\p{L}*|repeat\\p{L}*|undo\\p{L}*)|(?:το )?απογευμα (?:\\S+ ){0,2}?(?:${TURN}|ακολουθ\\p{L}*|συνεχιζ\\p{L}*)|(?:does|do|is) (?:the )?morning(?:'?s)? (?:move |trend |direction )?(?:hold|last|continue)s?`);
const TAX = re('tax(?:es|ed|able)?|after[- ]tax|capital gains|φορο(?:σ|ι|υσ|υ|λογ\\p{L}*)?|εφορια\\p{L}*'), VOLUME = re('volumes?|(?:ο |τον |του )?ογκο(?:σ|υσ?)?(?: συναλλαγων)?');

/** What a text asks, { key, which?, by?, rest }, or null. `which` is stop, target, lost or won, `by` a minute of the day, `rest` the text without that time. `s` is small and without accents. */
export function leaving(s) { const a = read(s); return a && { ...a, rest: a.by ? s.replace(BY, ' ').replace(/ {2,}/g, ' ') : s }; }
function read(s) {
  if (TAX.test(s)) return { key: 'tax' }; if (VOLUME.test(s) && !/volume profile|weighted/.test(s)) return { key: 'volume' };
  if (FAR.test(s)) return { key: 'far' }; if (HALVES.test(s)) return { key: 'noon' };
  const m = re(ANY).exec(s); if (!m) return null; const which = m[1] ? 'stop' : m[2] ? 'target' : m[3] ? 'lost' : 'won', b = BY.exec(s), often = /\bhow (?:often|many)\b|(?<!\p{L})(?:ποσο συχνα|ποσεσ)/u.test(s);
  // "When should I stop" and "where do I put the stop" ask for advice, not for the clock.
  if (!often && /\b(?:should|shall|to|i|my)\b(?! (?:usually|normally))|(?<!\p{L})(?:να|θα|πρεπει)(?!\p{L})/u.test(s.replace(/\bmy (?=stops?|targets?|loss|los|win)/g, ''))) return null;
  const by = !b ? null : b[1] ? NOON : +b[2] >= 24 || +(b[3] || 0) > 59 ? null : (+b[2] + (/pm|μμ/.test(b[4]) || (!b[4] && +b[2] < 8) ? 12 * (+b[2] < 12) : 0)) * 60 + +(b[3] || 0);
  if (often) return by && re(COMES).test(s) ? { key: 'when', which, by } : null;
  return re(WHEN).test(s) && re(COMES).test(s) ? { key: 'when', which, by } : null;
}

const mid = l => { const x = [...l].sort((a, b) => a - b), n = x.length; return (x[(n - 1) >> 1] + x[n >> 1]) / 2; };
/** How far the price went the way of the trade and how far against it, from the entry to the last bar in which the rule may trade, whatever the stop and the target did. Shares of the entry price, one row for each trade whose day is here. */
export function reached(trades, days, eod = 955) {
  return trades.flatMap(r => {
    const bars = (days.get(r.date) || []).filter(b => b.min > r.entryMin && b.min <= eod); if (!bars.length || !(r.entry > 0)) return [];
    const top = Math.max(r.entry, ...bars.map(b => b.h)) / r.entry - 1, low = 1 - Math.min(r.entry, ...bars.map(b => b.l)) / r.entry; return [r.direction === 'LONG' ? { on: top, back: low } : { on: low, back: top }];
  });
}
/** On how many days the hours after noon went the other way than those before: { n, turned }. Days that miss either half are left out. */
export function halves(days) {
  let n = 0, turned = 0; for (const [, bars] of days) { const am = bars.filter(b => b.min < NOON), pm = bars.filter(b => b.min >= NOON); if (!am.length || !pm.length || am[0].min > 575 || pm.at(-1).min < 900) continue; const a = Math.sign(am.at(-1).c - am[0].o), p = Math.sign(pm.at(-1).c - pm[0].o); if (a && p) { n++; if (a !== p) turned++; } }
  return { n, turned };
}
/** Whether a share is further from a half than chance takes it, about one time in twenty. */
const odd = (k, n) => Math.abs(k / n - 0.5) > 1 / Math.sqrt(n);

const NAMES = { stop: ['the stop', 'το στοπ'], target: ['the target', 'ο στόχος'], lost: ['a loss', 'ζημιά'], won: ['a gain', 'κέρδος'] };
/** The answer. `x` is what reply() of ask.js has at hand, with `t` the trades that were asked about. */
export function left(w, { L, t, s, days, cfg, step = 5, figures: { pct, many }, out, few, did, at }) {
  const { key, which, by } = w.leaving, i = +w.el, two = v => pct(v, 2), share = v => pct(v, v > 0 && v < 0.1 ? 1 : 0);
  if (key === 'tax') return out([L('No tax is taken off here.', 'Εδώ δεν αφαιρείται φόρος.'), L(`Before tax the rule ${did(s.total)}. What you would pay depends on where you live and on what you trade, so ask somebody who knows the rules there.`, `Πριν από τους φόρους ο κανόνας ${did(s.total)}. Το τι θα πλήρωνες εξαρτάται από το πού ζεις και από το τι αγοράζεις, άρα ρώτησε κάποιον που ξέρει τους κανόνες εκεί.`)]);
  if (key === 'volume') return out([L('This page keeps prices only, no volume.', 'Αυτή η σελίδα κρατάει μόνο τιμές, όχι όγκο συναλλαγών.'), L('A file of your own may have a column with it, but the rule does not look at it.', 'Ένα δικό σου αρχείο μπορεί να έχει στήλη με τον όγκο, αλλά ο κανόνας δεν την κοιτάζει.')]);
  if (key === 'noon') {
    const h = days ? halves(days) : { n: 0 }; if (h.n < 20) return out([few]);
    return out([L(`On ${share(h.turned / h.n)} of ${many(h.n)} days the price went one way until noon and the other way after it, New York time.`, `Στο ${share(h.turned / h.n)} από ${many(h.n)} ημέρες η τιμή πήγε προς τη μία πλευρά ως το μεσημέρι και προς την άλλη μετά, ώρα Νέας Υόρκης.`), odd(h.turned, h.n) ? L('A coin would give about half. This is further from it than chance usually goes. See it on other days too.', 'Ένα νόμισμα θα έδινε περίπου τις μισές. Αυτό απέχει περισσότερο από όσο κάνει συνήθως η τύχη. Δες το και σε άλλες ημέρες.') : L('A coin would give about half too, so noon by itself turns nothing.', 'Περίπου τις μισές θα έδινε και ένα νόμισμα, άρα το μεσημέρι από μόνο του δεν γυρίζει τίποτα.')], 'habits');
  }
  if (key === 'far') {
    const l = days ? reached(t, days, cfg.eodClose) : [], n = l.length; if (n < 10) return out([few]); const on = l.map(r => r.on), more = l.filter(r => r.on > r.back).length, aim = cfg.targetPct, some = aim > 0 && aim < 0.5;
    return out([L(`After the entry the price went another ${two(mid(on))} the way of the break in the middle case, and ${two(mid(l.map(r => r.back)))} against it, until the end of the day.`, `Μετά την είσοδο η τιμή πήγε άλλο ${two(mid(on))} προς την πλευρά του σπασίματος στη μεσαία περίπτωση, και ${two(mid(l.map(r => r.back)))} αντίθετα, ως το τέλος της ημέρας.`),
      L(`It went further with the break than against it in ${share(more / n)} of ${many(n)} trades. ${odd(more, n) ? 'That is further from half than chance usually goes.' : 'Chance alone gives about half.'}`, `Πήγε πιο μακριά με το σπάσιμο παρά αντίθετα στο ${share(more / n)} από ${many(n)} συναλλαγές. ${odd(more, n) ? 'Απέχει από τις μισές περισσότερο από όσο κάνει συνήθως η τύχη.' : 'Περίπου τις μισές δίνει και μόνη της η τύχη.'}`),
      some && L(`The target of ${two(aim)} was within reach in ${share(on.filter(v => v >= aim).length / n)} of them, if no stop came first.`, `Τον στόχο ${two(aim)} θα τον έφτανε το ${share(on.filter(v => v >= aim).length / n)} από αυτές, αν δεν ερχόταν πρώτα το στοπ.`)], 'exits');
  }
  const mine = { stop: r => r.reason === 'Stop', target: r => /^Target/.test(r.reason), lost: r => r.dollars < 0, won: r => r.dollars > 0 }[which], l = t.filter(mine), mins = l.map(r => r.exitMin + step), n = l.length, all = t.length;
  if (!n) return out([L(`In ${many(all)} trades ${NAMES[which][i]} never came.`, `Σε ${many(all)} συναλλαγές δεν ήρθε ποτέ ${NAMES[which][i]}.`)], 'exits');
  const cut = by || NOON, soon = mins.filter(m => m <= cut).length, clock = cut === NOON ? L('noon', 'το μεσημέρι') : L(at(cut), `τις ${at(cut)}`), hour = Math.floor(mid(mins)), busy = (() => { const c = new Map(); for (const { exitMin: m } of l) c.set(Math.floor(m / 60), (c.get(Math.floor(m / 60)) || 0) + 1); return [...c].sort((a, b) => b[1] - a[1])[0]; })();
  const SAY = { stop: [`Half of the ${many(n)} stops had been hit by ${at(hour)}`, `Τα μισά από τα ${many(n)} στοπ είχαν πιάσει έως τις ${at(hour)}`], target: [`Half of the ${many(n)} targets had been reached by ${at(hour)}`, `Οι μισοί από τους ${many(n)} στόχους είχαν πιάσει έως τις ${at(hour)}`], lost: [`Half of the ${many(n)} lost trades were over by ${at(hour)}`, `Οι μισές από τις ${many(n)} χαμένες συναλλαγές είχαν κλείσει έως τις ${at(hour)}`], won: [`Half of the ${many(n)} won trades were over by ${at(hour)}`, `Οι μισές από τις ${many(n)} κερδισμένες συναλλαγές είχαν κλείσει έως τις ${at(hour)}`] };
  const name = NAMES[which][i][0].toUpperCase() + NAMES[which][i].slice(1), first = by && L(`${name} came before ${clock} in ${many(soon)} of ${many(all)} trades, which is ${share(soon / all)}.`, `${name} ήρθε πριν από ${clock} σε ${many(soon)} από ${many(all)} συναλλαγές, δηλαδή στο ${share(soon / all)}.`);
  const main = `${SAY[which][i]}${L(', New York time.', ', ώρα Νέας Υόρκης.')}`, early = L(`Before ${clock}: ${many(soon)} of them, ${share(soon / all)} of all ${many(all)} trades.`, `Πριν από ${clock}: ${many(soon)} από αυτές τις περιπτώσεις, το ${share(soon / all)} και των ${many(all)} συναλλαγών.`);
  return out([...(first ? [first, main] : [main, early]), n >= 10 && L(`The hour with the most was ${at(busy[0] * 60)} to ${at(busy[0] * 60 + 60)}, with ${share(busy[1] / n)} of them.`, `Η ώρα με τις περισσότερες ήταν ${at(busy[0] * 60)} έως ${at(busy[0] * 60 + 60)}, με το ${share(busy[1] / n)}.`), l.some(r => /wall/.test(r.reason)) && which === 'target' && L('A gamma wall that ended a trade counts as its target.', 'Ένας τοίχος gamma που έκλεισε μια συναλλαγή μετράει ως στόχος της.'), n < 10 && few], 'exits');
}
