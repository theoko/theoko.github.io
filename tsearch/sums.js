// Sums typed into the search box. Whole numbers and fractions are worked out exactly, so 2^64 keeps its last digit and 0.1 + 0.2 is 0.3. Nothing is evaluated as code. No DOM.
import { NUM, PARTS, SCALE, WORDS, fold, greek, number, plain, power, show } from './figures.js';

// ---------- exact numbers: { n, d } with a positive d and no common factor. What is not exact is a plain number. ----------
const size = n => (n < 0n ? -n : n), gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; }, long = n => size(n).toString(2).length;
const exact = (n, d = 1n) => { if (d < 0n) [n, d] = [-n, -d]; const g = gcd(size(n), d) || 1n; return { n: n / g, d: d / g }; }, isExact = x => typeof x === 'object';
/** The first `p` digits and the power of ten of the first one, rounded half up. */
function digits(x, p) {
  const a = size(x.n); let e = a.toString().length - x.d.toString().length; const at = e => { const k = p - 1 - e, [n, d] = k >= 0 ? [a * 10n ** BigInt(k), x.d] : [a, x.d * 10n ** BigInt(-k)]; return ((2n * n + d) / (2n * d)).toString(); };
  let s = at(e); if (s.length < p) s = at(--e); if (s.length > p) s = at(++e); return { s, e };
}
const float = x => { if (!isExact(x)) return x; if (!x.n) return 0; const { s, e } = digits(x, 20); return +`${x.n < 0n ? '-' : ''}${s[0]}.${s.slice(1)}e${e}`; };
const decimal = t => { const [m, e = '0'] = t.split('e'), [w, f = ''] = m.split('.'), k = +e - f.length; return k >= 0 ? exact(BigInt(w + f) * 10n ** BigInt(k)) : exact(BigInt(w + f), 10n ** BigInt(-k)); };
const root = n => { if (n < 2n) return n; let x = 1n << BigInt((long(n) + 1) >> 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } };

const ROOM = 30000, both = (a, b, f, g) => (isExact(a) && isExact(b) && long(a.n) + long(a.d) + long(b.n) + long(b.d) < ROOM ? f(a, b) : g(float(a), float(b)));
const plus = (a, b) => both(a, b, (x, y) => exact(x.n * y.d + y.n * x.d, x.d * y.d), (x, y) => x + y), minus = x => (isExact(x) ? { n: -x.n, d: x.d } : -x), times = (a, b) => both(a, b, (x, y) => exact(x.n * y.n, x.d * y.d), (x, y) => x * y);
const over = (a, b) => { if (isExact(b) ? !b.n : !b) throw NO; return both(a, b, (x, y) => exact(x.n * y.d, x.d * y.n), (x, y) => x / y); };
function raise(a, b) {
  if (isExact(a) && isExact(b) && b.d === 1n) { const k = size(b.n); if (!a.n && b.n < 0n) throw NO; if (k <= 100000n && BigInt(long(a.n) + long(a.d)) * k < ROOM) return b.n < 0n ? exact(a.d ** k, a.n ** k) : exact(a.n ** k, a.d ** k); }
  if (isExact(a) && isExact(b) && b.n === 1n && b.d === 2n) return sqrt(a); return float(a) ** float(b);
}
const sqrt = a => { if (isExact(a) && a.n >= 0n) { const n = root(a.n), d = root(a.d); if (n * n === a.n && d * d === a.d) return { n, d }; } return Math.sqrt(float(a)); };
const cbrt = a => { const r = Math.cbrt(float(a)); if (isExact(a) && a.d === 1n && Number.isSafeInteger(Math.round(r)) && BigInt(Math.round(r)) ** 3n === a.n) return exact(BigInt(Math.round(r))); return r; };
const floor = x => (isExact(x) ? exact(x.n >= 0n ? x.n / x.d : -((-x.n + x.d - 1n) / x.d)) : Math.floor(x)), round = x => { const neg = isExact(x) ? x.n < 0n : x < 0, r = floor(plus(neg ? minus(x) : x, exact(1n, 2n))); return neg ? minus(r) : r; };
const rest = (a, b) => plus(a, minus(times(b, floor(over(a, b)))));
// Sines and cosines of large angles miss zero by the width of a digit.
const wave = f => x => { const r = f(x); return Math.abs(x) > 1 && Math.abs(r) < Math.abs(x) * 4e-16 ? 0 : r; }, sin = wave(Math.sin), cos = wave(Math.cos), tan = x => { if (!cos(x)) throw NO; return sin(x) && Math.tan(x); };

const NO = Symbol('not a sum'), PI = { pi: Math.PI, 'π': Math.PI }, TURN = { sin, cos, tan };
const FN = { sqrt, '√': sqrt, cbrt, '∛': cbrt, abs: x => (isExact(x) ? { n: size(x.n), d: x.d } : Math.abs(x)), round, floor, ceil: x => minus(floor(minus(x))) };
for (const [k, f] of Object.entries({ ...TURN, asin: Math.asin, acos: Math.acos, atan: Math.atan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, ln: Math.log, log: Math.log10, exp: Math.exp })) FN[k] = x => f(float(x));
const BASE = /^log(\d+)$/, FACT = 1000;

/** The value of a sum in signs -> { x, pct, radians } or null. `pct`: per cents were added to per cents. `radians`: an angle came without a sign for degrees and without pi. */
function work(s, o) {
  const toks = s.match(new RegExp(`log\\d+|${NUM}(?:e[+-]?\\d+(?![a-zα-ω]))?|[a-zα-ω]+|[-+*/^%()!|°√∛]|\\S`, 'g')) || []; let at = 0, ops = 0, turns = false, bare = false;
  const eat = t => (toks[at] === t ? (at++, true) : false), starts = t => t !== undefined && (t === '(' || t in PI || t in FN || BASE.test(t)), begins = t => starts(t) || /^[\d.,]/.test(t || '');
  const call = f => { ops++; return f(toks[at] === '(' ? post() : unary().x); };
  const atom = () => {
    const t = toks[at++]; if (t === undefined) throw NO;
    if (t === '(') { const v = add().x; if (!eat(')') && at < toks.length) throw NO; return v; }
    if (t === '|') { const v = add().x; if (!eat('|')) throw NO; ops++; return FN.abs(v); }
    if (/^[\d.,]/.test(t)) { const [m, e] = t.split('e'), d = number(m, o); if (d == null || Math.abs(+e || 0) > 5000) throw NO; let v = decimal(d + (e ? 'e' + +e : '')); while (toks[at] in SCALE) v = times(v, decimal('1e' + SCALE[toks[at++]])); return v; }
    if (t in PI) { turns = true; return PI[t]; } if (t === 'e') return Math.E;
    // "log2(8)" has the base 2; "log2" alone is the logarithm of 2.
    const base = BASE.exec(t); if (base) { if (!begins(toks[at])) { ops++; return Math.log10(+base[1]); } if (+base[1] < 2) throw NO; return call(x => { const v = float(x), r = Math.log(v) / Math.log(+base[1]), near = Math.round(r); return (+base[1]) ** near === v ? exact(BigInt(near)) : r; }); }
    if (Object.hasOwn(FN, t)) { if (!(t in TURN)) return call(FN[t]); turns = false; const v = call(FN[t]); bare ||= !turns; return v; } throw NO;
  };
  const post = () => {
    let v = atom(); for (;;) {
      if (eat('!')) { ops++; if (!isExact(v) || v.d !== 1n || v.n < 0n || v.n > FACT) throw NO; let f = 1n; for (let i = 2n; i <= v.n; i++) f *= i; v = exact(f); }
      else if (eat('°')) { ops++; turns = true; v = float(v) * Math.PI / 180; } else return v;
    }
  };
  const lift = () => { const v = post(); if (eat('^')) { ops++; return raise(v, unary().x); } return v; };
  const unary = () => (eat('-') ? { x: minus(unary().x) } : eat('+') ? unary() : { x: lift() });
  const share = () => { const { x } = unary(); if (toks[at] === '%' && !begins(toks[at + 1])) { at++; ops++; return { x: over(x, exact(100n)), part: true }; } return { x }; };
  const mul = () => { let { x, part } = share(); for (;;) { const t = toks[at]; if (t === '*' || t === '/') { at++; ops++; const r = share().x; x = t === '*' ? times(x, r) : over(x, r); part = false; } else if (t === 'mod' || t === '%') { at++; ops++; x = rest(x, share().x); part = false; } else if (starts(t) && /[\d)!]$/.test(toks[at - 1])) { ops++; x = times(x, lift()); part = false; } else return { x, part }; } };
  // 200 + 10% means ten per cent more, and 10% + 5% is 15%.
  const add = () => { let { x, part } = mul(), pct = false; for (;;) { const t = toks[at]; if (t !== '+' && t !== '-') return { x, pct }; at++; ops++; const r = mul(), d = r.part && !part ? times(x, r.x) : r.x; x = plus(x, t === '+' ? d : minus(d)); pct = part = part && r.part; } };
  try { const { x, pct } = add(); return at === toks.length && ops && (isExact(x) || Number.isFinite(x)) ? { x, pct: !!pct, radians: bare } : null; } catch (e) { if (e === NO || e instanceof RangeError) return null; throw e; }
}

const w = (re, by) => [new RegExp(`(?<![a-zα-ω])(?:${re})(?![a-zα-ω])`, 'g'), by], POWERS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SAY = [
  [/[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, x => `^(${[...x].map(c => (c === '⁻' ? '-' : c === '⁺' ? '' : POWERS.indexOf(c))).join('')})`], [/[×·∙⋅∗]/g, '*'], [/[÷∕⁄]/g, '/'], [/(\d|\))\s+:\s+(?=[\d(])/g, '$1/'], [/[−–—]/g, '-'], [/\*\*/g, '^'], [/([\d)%]|\dk|squared|cubed)\s*[xχ]\s*(?=[\d(.,√-])/g, '$1*'],
  w('(?:raised )?to the power(?: of)?|raised to(?: the)?|εισ την', '^'), [/\bto the (\d+)(?:st|nd|rd|th)(?: power)?/g, '^$1'], w('squared|στο τετραγωνο', '^2'), w('cubed|στον κυβο|στην τριτη', '^3'),
  w('(?:the )?cube root(?: of)?|(?:η )?κυβικη ριζα(?: του)?', '∛'), w('(?:the )?square root(?: of)?|(?:η )?(?:τετραγωνικη )?ριζα(?: του)?', '√'), [/\blog(?:_| base )(\d+)(?: of)?/g, 'log$1 '], [/\b(log|ln|sin|cos|tan) of\b/g, '$1'],
  w('half of|(?:το )?μισο του', '1/2*'), w('(?:a |one )?third of', '1/3*'), w('(?:a |one )?quarter of|(?:το )?ενα τεταρτο του', '1/4*'), w('twice|(?:το )?διπλασιο του', '2*'), [/(\d\/\d+)\s*(?:of|του|τησ|των|απο)(?: το| τα)?\s+/g, '($1)*'],
  w('multiplied by|times|επι|φορεσ', '*'), w('divided by|δια', '/'), w('minus|μειον|πλην', '-'), w('plus|συν', '+'), w('modulo', 'mod'), w('degrees?|deg|μοιρεσ|μοιρων', '°'), w('per ?cent|τοισ (?:εκατο|100)|τα εκατο|%', '%'), [/%\s*(?:of|on|του|τησ|των|στα|στο|στισ|απο)(?: το| τα)?\s+/g, '%*'], [/(\d)k(?![a-zα-ω\d])/g, '$1 thousand'], [/(%)\s*(?:vat|tax|φπα|tip)$/, '$1'],
];
// Questions about per cents. A and B stand for sums of their own.
const A = '(.+?)', B = '(.+)', PART = [
  [`what (?:percent(?:age)?|%) of ${A} (?:is|are) ${B}`, 2, 1], [`(?:τι |ποιο )?(?:ποσοστο|%)(?: %| τοισ εκατο)? (?:του |των |απο το )?${A} ειναι (?:το |τα )?${B}`, 2, 1], [`${A} (?:is|are) what (?:percent(?:age)?|%) of ${B}`, 1, 2], [`${A} (?:as|in) (?:an? )?(?:percent(?:age)?|%) of ${B}`, 1, 2],
  [`(?:what )?(?:percent(?:age)?|%) (?:is |are |of )?([\\d.,]+) (?:of|out of|from) ([\\d.,]+)`, 1, 2], [`(?:τι |ποιο )?ποσοστο ειναι (?:το |τα )?([\\d.,]+) (?:του|των|στο|στα|απο(?: το| τα)?) ([\\d.,]+)`, 1, 2],
  [`(?:το |τα )?${A} (?:ειναι )?(?:τι|ποιο) ποσοστο (?:του |των )?${A}(?: ειναι)?`, 1, 2], [`${A} (?:out of|στα) ([\\d.,]+) (?:as |in |σε |τι |ειναι )?(?:an? |τι )?(?:percent(?:age)?|%|ποσοστο|τοισ εκατο)(?: ειναι)?`, 1, 2],
].map(([re, i, k]) => [new RegExp(`^${re}$`), i, k]), GROWN = [`(?:what is )?(?:the )?(?:percent(?:age)?|%) (?:change|increase|decrease|difference|rise|drop) (?:from|between) ${A} (?:to|and) ${B}`, `(?:from )?${A} to ([\\d.,]+) (?:in |as )?(?:an? )?(?:percent(?:age)?|%)(?: change| increase| decrease)?`, `(?:ποσοστιαια |% )(?:μεταβολη|αυξηση|μειωση|διαφορα) απο (?:το |τα )?${A} (?:σε|στο|στα) ${B}`].map(re => new RegExp(`^${re}$`));
const LESS = [`${A}\\s*% (?:off|less than|lower than|εκπτωση (?:σε|στα|στο|απο))(?: of)? ${B}`, `${A}\\s*% (?:more than|higher than|above) ${B}`], AFTER = [[`${B} (?:less|with|με)(?: a)? ${A}\\s*%(?: off| discount| εκπτωση)?`, '-'], [`${B}\\s*- ${A}\\s*% (?:off|discount|εκπτωση)`, '-']].map(([re, d]) => [new RegExp(`^${re}$`), d]);

/** A sum -> { value, text, more, note } or null when the text is anything else. `text` is the answer to show and `more` the exact answer when `text` had to be rounded. */
export function sum(question) {
  let s = plain(fold(question).replace(/(\d+)?\s*([½⅓⅔¼¾⅛⅜⅝⅞])/g, (_, a, c) => `(${a ? a + '+' : ''}${PARTS[c]})`)).replace(/(?<![\d.,/]\s?)(\d+) (\d+)\/(\d+)(?![\d/])/g, (t, a, b, c) => (+b < +c ? `(${a}+${b}/${c})` : t)).replace(/[\s?;]+$/, '').replace(/=\s*\??$/, ' = '); const told = / = $/.test(s), o = { greek: greek(s) }; s = s.replace(/ = $/, '').replace(/^(?:what(?:'?s| is)|calculate|compute|how much (?:is|are)|ποι(?:ο|α) ειναι(?: το| η| τα)?(?= (?:[\d(√∛]|τετραγωνικη|κυβικη|ριζα))|ποσο (?:κανει|κανουν|ειναι)(?: το| τα)?|υπολογισε)\s+/, '').trim();
  if (!/\d|pi|π/.test(s)) { const l = s.split(' '); if (l.length < 3 || !l.every(x => x in WORDS || /^(plus|minus|times|divided|by|multiplied|συν|μειον|επι|δια|φορεσ)$/.test(x))) return null; s = l.map(x => WORDS[x] ?? x).join(' '); }
  // 9/11, 24/7, 2024-2025 and 555-0100 are no sums, unless "=" says so. 1200/12 is one, and 2026/12 is a month.
  if (!told && /^\+?\d+(?:([/.])\d+(?:\1\d+)*|[\d.]*(?:[–-][\d.]+)+)$/.test(s) && !(/^\d{3,}\/\d+$/.test(s) && !/^(1[5-9]|2[01])\d\d\//.test(s))) return null;
  const signs = [...new Set(s.match(/[$€£¥]/g))], coins = (s.match(/[$€£¥]/g) || []).length; if (signs.length > 1) return null; if (coins) s = s.replace(/[$€£¥]\s*(?=[\d.,])|(?<=\d)\s*[$€£¥]/g, ''); if (/[$€£¥]|\d%\s+[\d(]/.test(s)) return null;
  const tidy = t => SAY.reduce((x, [re, by]) => x.replace(re, by), t), get = t => work(tidy(t), o), one = t => get(`(${t})+0`); let m, r;
  const pair = (a, b, f) => { const x = one(a), y = one(b); try { return x && y && f(x.x, y.x); } catch (e) { if (e === NO) return null; throw e; } }, hundred = exact(100n);
  for (const [re, i, k] of PART) if (!r && (m = re.exec(s))) { const x = pair(m[i], m[k], (a, b) => over(a, b)); if (x) r = { x, pct: true }; }
  for (const re of GROWN) if (!r && (m = re.exec(s))) { const x = pair(m[1], m[2], (a, b) => over(plus(b, minus(a)), FN.abs(a))); if (x) r = { x, pct: true, grown: true }; }
  LESS.forEach((re, i) => { if (!r && (m = new RegExp(`^${re}$`).exec(s))) { const x = pair(m[1], m[2], (a, b) => times(b, plus(exact(1n), (i ? x => x : minus)(over(a, hundred))))); if (x) r = { x }; } });
  for (const [re, d] of AFTER) if (!r && (m = re.exec(s)) && /off|discount|εκπτωση|less/.test(s)) { const x = pair(m[2], m[1], (a, b) => times(b, plus(exact(1n), minus(over(a, hundred))))); if (x) r = { x }; }
  r ||= get(s); if (!r) return null;
  const x = r.pct ? times(r.x, exact(100n)) : r.x, a = answer(x), money = coins === 1 || (coins > 1 && !/[*/^!]/.test(tidy(s))), sign = signs[0], v = float(x);
  const out = { value: float(r.x), text: (r.grown && v > 0 ? '+' : '') + a.text + (r.pct ? '%' : ''), more: a.more && !r.pct ? a.more : '', note: r.radians ? 'The angle is read in radians. For degrees write the sign: sin(30°).' : '' };
  if (sign && money && !r.pct && Math.abs(v) < 1e15) { out.text = `${v < 0 ? '-' : ''}${sign}${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`; out.more = ''; }
  if (out.more.replace(/,/g, '') === s.replace(/[\s,]/g, '')) out.more = ''; return out;
}
const commas = t => t.replace(/\B(?=(\d{3})+$)/g, ',');
/** The number as text, and exactly when the text is rounded: 2^64 to its last digit, 1/3 + 1/3 as 2/3. */
function answer(x) {
  if (!isExact(x)) return { text: show(x), more: '' }; const neg = x.n < 0n ? '-' : '', a = size(x.n); if (!a) return { text: '0', more: '' };
  const lone = digits(x, 7), sci = () => `${neg}${`${lone.s[0]}.${lone.s.slice(1)}`.replace(/\.?0+$/, '')} × 10^${lone.e}`;
  if (x.d === 1n) { const t = a.toString(); return t.length <= 21 ? { text: neg + commas(t), more: '' } : { text: sci(), more: t.length <= 60 ? neg + commas(t) : '' }; }
  if (lone.e >= 15 || lone.e < -6) return { text: sci(), more: '' };
  const k = 10n ** 10n, r = (2n * a * k + x.d) / (2n * x.d), part = (r % k).toString().padStart(10, '0').replace(/0+$/, ''), text = neg + commas((r / k).toString()) + (part ? '.' + part : '');
  return { text, more: (a * k) % x.d && x.d < 10000n && a < 1000000n ? `${neg}${commas(a.toString())}/${commas(x.d.toString())}` : '' };
}
/** The value alone, or null. */
export const calc = question => sum(question)?.value ?? null;
