// “How does the internet work” is about the internet, and “what causes thunder” about thunder: what a question for a how or a why is about. No DOM.
const THE = '(?:the |a |an |my |your )?', DO = '(?:do|does|did|can|could|would)', RUN = '(?:actually |really |even )?(?:work|function|operate|run)(?: exactly| anyway)?';
/** Verbs that are also the name of something else, with the word that the pages about the subject use. A fly is an insect. */
const NOUN = { fly: 'flight', swim: 'swimming', sleep: 'sleep', sing: 'singing', float: 'buoyancy', burn: 'combustion', rust: 'rust', breathe: 'breathing', grow: 'growth', hunt: 'hunting' };
const LIST = [
  [new RegExp(`^(?:explain )?how ${DO} ${THE}(.+?) ${RUN}$`), m => m[1]], [new RegExp(`^how ${THE}(.+?) (?:works?|functions?|operates?)$`), m => m[1]],
  [new RegExp(`^(?:how|why) ${DO} ${THE}(.+?) (${Object.keys(NOUN).join('|')})$`), m => `${m[1].replace(/^(?:air)?planes?$/, 'airplane')} ${NOUN[m[2]]}`],
  [new RegExp(`^how (?:is|are|was|were) ${THE}(.+?) (?:made|formed|created|produced|built|manufactured|invented)$`), m => m[1]],
  [new RegExp(`^(?:what|which things?) (?:is |are |was |were )?(?:causes?|caused|causing|leads? to|led to|the causes? of|the reasons? for) ${THE}(.+)$`), m => m[1]],
  [new RegExp(`^how long (?:does|do|did|would|will) it take (?:me |you |us |to |for \\S+ )*(?:get to|travel to|go to|fly to|reach|arrive (?:at|on|in)) ${THE}(.+)$`), m => m[1]], [new RegExp(`^what colou?rs? (?:is|are|was|were) ${THE}(.+)$`), m => m[1]], [new RegExp(`^what(?: is|['’]?s) (?:inside|at the cent(?:er|re) of|in the middle of) ${THE}(.+)$`), m => m[1]],
  // “Is coffee bad for you” is about coffee, and for dogs about both.
  [new RegExp(`^(?:is|are) ${THE}(.+?) (?:really |actually |that )?(?:good|bad|healthy|unhealthy|safe|dangerous|harmful|toxic|poisonous)(?: (?:for|to) (?:eat|drink|use|(.+?)))?$`), m => (/^(?:you|me|us|your|my|one|the|human|people|humans)\b/.test(m[2] || 'you') ? m[1] : `${m[1]} ${m[2]}`)],
  [new RegExp(`^when (?:was|were) the (?:very )?first (.+?) (?:invented|built|made|created|sold|developed)$`), m => m[1]],
];
/** Things whose page has another name. */
const CALLED = { thunder: 'lightning thunder' };
/** The search with only its subject, or as it was. titled(text) tells whether a page is called that: “causes of World War I” may have one of its own. */
export function gist(query, titled = () => false) {
  const q = String(query).toLowerCase().replace(/\s+/g, ' ').replace(/[?.!\s]+$/, '').trim(); if (/[^\x20-\x7e’]/.test(q)) return query;
  for (const [re, of] of LIST) { const m = re.exec(q); if (!m) continue; const x = of(m).trim(); if (x.length < 3 || /^(?:it|this|that|they|you|we|i|he|she|people)$/.test(x)) return query; if (/cause|reason/.test(q)) for (const t of [`causes of ${x}`, `causes of the ${x}`, `cause of ${x}`]) if (titled(t)) return t; return CALLED[x] || x; } return query;
}
const roman = n => { let s = ''; for (const [v, r] of [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]) while (n >= v) { s += r; n -= v; } return s; };
/** “World war 1” is World War I. known(text) tells whether that is a page or another name of one; the number stays when it is. */
export function numbered(query, known) {
  if (!/(?<!\S)(?:[1-9]|[12]\d)(?!\S)/.test(query)) return query; const w = String(query).trim().split(/\s+/);
  w.forEach((x, i) => { const n = /^(?:[1-9]|[12]\d)$/.test(x) ? +x : 0; if (!n) return; for (let from = Math.max(0, i - 3); from < i; from++) { const before = w.slice(from, i).join(' '); if (known(`${before} ${n}`)) return; if (known(`${before} ${roman(n)}`)) { w[i] = roman(n).toUpperCase(); return; } } }); return w.join(' ');
}
