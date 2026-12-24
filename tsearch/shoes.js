// "42 eu to us", "νούμερο παπουτσιού 42 σε uk", "us 9 to eu shoe size", "27 cm shoe size": one shoe size in the other systems. Every system counts the length of the last, the form that a shoe is built on. No DOM and no network here.
import { fold } from './figures.js';

/** How much longer than the foot the last is, in cm. Makers take between 1 and 2. */
const ROOM = 1.5, INCH = 2.54;
/** The length of the last in cm for a size, and the size for a length. EU: two thirds of a cm a size. UK and US: a third of an inch a size. */
const FROM = { eu: n => n / 1.5, uk: n => ((n + 25) / 3) * INCH, men: n => ((n + 24) / 3) * INCH, women: n => ((n + 22.5) / 3) * INCH, ukChild: n => ((n + 12) / 3) * INCH, usChild: n => ((n + 11.75) / 3) * INCH, cm: n => n + ROOM };
const TO = { eu: l => l * 1.5, uk: l => (l / INCH) * 3 - 25, men: l => (l / INCH) * 3 - 24, women: l => (l / INCH) * 3 - 22.5, ukChild: l => (l / INCH) * 3 - 12, usChild: l => (l / INCH) * 3 - 11.75, cm: l => l - ROOM };
const half = v => Math.round(v * 2) / 2;
/** The sizes for a length of the last: { eu, uk, men, women, cm }, or { eu, uk, us, cm } for a child. */
export function sizes(last, child) {
  if (!child) return Object.fromEntries(['eu', 'uk', 'men', 'women', 'cm'].map(k => [k, half(TO[k](last))]));
  // After 13.5 the sizes of children start again from 1.
  const again = v => (half(v) > 13.5 ? half(v - 13) : half(v)); return { eu: half(TO.eu(last)), uk: again(TO.ukChild(last)), us: again(TO.usChild(last)), cm: half(TO.cm(last)) };
}

const WORDS = [[/^(?:eu|eur|european?|ευρωπαικ[οα]|ευρωπησ|ελληνικ[οα]|greek|greece)$/, 'E'], [/^(?:us|usa|american?|αμερικαν?ικ[οα]|αμερικανικ[οα]|αμερικησ)$/, 'S'], [/^(?:uk|gb|british|english|αγγλικ[οα]|βρετανικ[οα]|αγγλιασ)$/, 'K'], [/^(?:cm|cms|centimet(?:er|re)s?|εκατοστα|εκ|ποντοι|ποντουσ)$/, 'C'], [/^(?:to|in|into|as|σε|στα|στο|στην|=)$/, '>']];
const SHOE = /^(?:shoes?|sneakers?|trainers?|boots?|footwear|παπουτσ(?:ι|ια|ιου|ιων)|αθλητικα|μποτ(?:α|εσ)|πατουμενα)$/, SIZE = /^(?:sizes?|sizing|number|numbers|νουμερ(?:ο|α|ου)|μεγεθ(?:οσ|η|ουσ)|αριθμοσ)$/, MAN = /^(?:men|mens|man|male|ανδρικ(?:ο|α|ων)|αντρικ(?:ο|α)|ανδρεσ)$/, WOMAN = /^(?:women|womens|woman|female|ladies|γυναικει(?:ο|α|ων)|γυναικεσ)$/, CHILD = /^(?:kids?|child|childrens?|childs|toddlers?|youth|boys?|girls?|παιδικ(?:ο|α|ων)|παιδια|παιδι)$/, CHART = /^(?:chart|table|conversions?|converter|guide|πινακασ|αντιστοιχι(?:α|εσ)|μετατροπη)$/;
const FILL = new Set('what is whats s a an the my of for convert equivalent equals equal foot feet length long are do i wear with have which ποιο τι ειναι ποσο ενα το τα η ο του των για με ποδι μηκοσ αντιστοιχει ποια φοραω μου και'.split(' ')), SYS = { E: 'eu', S: 'us', K: 'uk', C: 'cm' }, SOURCE = ['Wikipedia, Shoe size', 'https://en.wikipedia.org/wiki/Shoe_size'];

/** The answer in the shape of basics.js, or null. */
export function shoes(text) {
  const s = fold(String(text)).replace(/['’]s\b/g, '').replace(/(\d) ?(?:1\/2|½)/, '$1.5').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)(cm|eu|us|uk|εκ)\b/g, '$1 $2').replace(/\b(eu|us|uk)(\d)/g, '$1 $2').replace(/[?;!,:()]+|\.(?!\d)/g, ' ').replace(/[-–/]/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 6 || s.length > 80) return null;
  const el = /[α-ω]/.test(s), t = (en, gr) => (el ? gr : en), n = v => (el ? String(v).replace('.', ',') : String(v)), out = []; let land = false, shoe = false, size = false, who = '', chart = false, num = null;
  for (const w of s.split(' ')) { const k = WORDS.find(([re]) => re.test(w)); if (/^\d{1,2}(?:\.\d)?$/.test(w)) { if (num !== null) return null; num = +w; out.push('N'); } else if (k) { out.push(k[1]); if (/^(?:usa|american?|european?|greek|greece|british|english)$/.test(w)) land = true; } else if (SHOE.test(w)) shoe = true; else if (SIZE.test(w)) size = true; else if (MAN.test(w)) who = 'men'; else if (WOMAN.test(w)) who = 'women'; else if (CHILD.test(w)) who = 'child'; else if (CHART.test(w)) chart = true; else if (!FILL.has(w)) return null; }
  const say = (ask, answer, lines) => ({ el, label: t('SHOE SIZES', 'ΝΟΥΜΕΡΑ ΠΑΠΟΥΤΣΙΩΝ'), ask, answer, lines, source: SOURCE }), about = t('These are rounded to halves. Every maker has its own last, so a size may differ by a half or by one.', 'Στρογγυλεμένα στο μισό νούμερο. Κάθε εταιρεία έχει το δικό της καλούπι, οπότε μπορεί να διαφέρει μισό ή ένα νούμερο.');
  const clothes = t('For clothes the numbers are different.', 'Για ρούχα τα νούμερα είναι άλλα.'), both = x => t(`US men ${n(x.men)}, US women ${n(x.women)}`, `US ανδρικό ${n(x.men)}, US γυναικείο ${n(x.women)}`), foot = x => t(`a foot of about ${n(x.cm)} cm`, `πόδι περίπου ${n(x.cm)} εκατοστά`);
  if (num === null) {
    const shape = out.join(' '); if (!shoe || !(size || chart) || !(chart || /νουμερα|sizes/.test(s) || /[ESK] >? ?[ESK]/.test(shape)) || !/^(?:[ESKC](?: >)? ?)*$/.test(shape)) return null;
    return say(t('Shoe sizes, EU to UK and US', 'Νούμερα παπουτσιών, ευρωπαϊκά σε αγγλικά και αμερικανικά'), 'EU 42 = UK 8', [...[36, 38, 40, 42, 44, 46].map(v => { const x = sizes(FROM.eu(v)); return `EU ${v}: UK ${n(x.uk)}, ${both(x)}, ${t('foot', 'πόδι')} ${n(x.cm)} ${t('cm', 'εκ.')}`; }), about]);
  }
  // Which system the number is of, and which one is wanted.
  const shape = out.join(' '), m = /^(?:([ESKC]) )?N(?: ([ESKC]))?(?:(?: >)? ([ESKC]))?$/.exec(shape), late = /^([ESKC]) > ([ESKC]) N$/.exec(shape); let from, to;
  if (late) [from, to] = [late[1], late[2]]; else if (m && !(m[1] && m[2] && m[3])) { from = m[1] || (/N >/.test(shape) ? '' : m[2]) || ''; to = m[3] || (m[1] ? m[2] : from === m[2] ? '' : m[2]) || ''; } else return null;
  // Without a word for shoes or sizes only "42 eu to us" is clear: "eu 27 uk" are countries, "20 to uk" may be anything.
  const clear = shoe || size; from = SYS[from] || (num >= 15 && clear ? 'eu' : ''); to = SYS[to] || ''; if (!from || from === to || (!shoe && (!to || from === 'cm' || to === 'cm')) || (!clear && (land || !/>/.test(shape) || (from === 'eu' && num < 34.5)))) return null;
  const child = who === 'child' || (from === 'eu' && num < 34.5) || (from === 'cm' && num < 21), low = child ? 0 : 1; if (from === 'eu' ? num < 16 || num > 52 : from === 'cm' ? num < 8 || num > 34 : num < low || num > 18) return null;
  const last = FROM[from === 'us' ? (child ? 'usChild' : who || 'men') : from === 'uk' && child ? 'ukChild' : from](num), x = sizes(last, child), name = { eu: 'EU', uk: 'UK', us: 'US', cm: t('foot, cm', 'πόδι, εκατοστά') }[from], kind = child ? t(', for children', ', παιδικό') : who === 'men' ? t(', for men', ', ανδρικό') : who === 'women' ? t(', for women', ', γυναικείο') : '';
  const ask = from === 'cm' ? t(`Shoe size for a foot of ${n(num)} cm${kind}`, `Νούμερο για πόδι ${n(num)} εκατοστών${kind}`) : t(`Shoe size ${name} ${n(num)}${kind}`, `Νούμερο ${name} ${n(num)}${kind}`), us = child ? `US ${n(x.us)}` : who ? `US ${n(x[who])}` : both(x);
  // "US 9" is a different shoe for men and for women, so both are said.
  if (from === 'us' && !child && !who) { const y = sizes(FROM.women(num)), one = v => (to === 'uk' ? `UK ${n(v.uk)}` : to === 'cm' ? `${n(v.cm)} ${t('cm', 'εκ.')}` : `EU ${n(v.eu)}`), row = (label, v) => `${label}: EU ${n(v.eu)}, UK ${n(v.uk)}, ${foot(v)}.`; return say(ask, t(`men ${one(x)}, women ${one(y)}`, `ανδρικό ${one(x)}, γυναικείο ${one(y)}`), [row(t(`US men ${n(num)}`, `US ανδρικό ${n(num)}`), x), row(t(`US women ${n(num)}`, `US γυναικείο ${n(num)}`), y), about, !shoe && clothes].filter(Boolean)); }
  const parts = { eu: `EU ${n(x.eu)}`, uk: `UK ${n(x.uk)}`, us, cm: foot(x) }, first = to || (from === 'eu' ? 'uk' : 'eu'), answer = first === 'cm' ? `${n(x.cm)} ${t('cm', 'εκ.')}` : !to && from === 'eu' ? `${parts.uk}, ${us}` : parts[first], rest = ['eu', 'uk', 'us', 'cm'].filter(k => k !== from && k !== first && !answer.includes(parts[k])).map(k => parts[k]).join(', ');
  return say(ask, answer, [rest && `${t('Also', 'Επίσης')}: ${rest}.`, about, !shoe && clothes].filter(Boolean));
}
