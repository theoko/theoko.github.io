// What a quarterly report says about the subjects that people read one for: loans in trouble, impairments, lawsuits, buybacks and so on, for a reader who does not know yet which phrase to look for. No DOM and no network.
// It goes by words. It does not know whether something is large or matters, and a subject that is told in other words is missed.
import { amounts, sentences } from './search.js';
import { changes } from './changes.js';

const D = '(?:[^.]|\\.\\d)', PC = '(?:\\d|\\.\\d)\\s?%', re = (s, f = 'i') => new RegExp(s, f);
/**
 * [id, group, name, words that make a sentence one of the subject, words that say there is none or that all is well, { and: a second thing it has to have, not: what looks like it and is something else, amount: true when it needs a number, plan: true when it is about the future by its nature, alone: true when the words for none are enough }].
 */
const LIST = [
  ['going', 'Trouble', 'Doubt that the company can go on', /\bgoing concern\b|\bsubstantial doubt\b/i, re(`\\b(?:no|not|without)\\b${D}{0,80}\\b(?:substantial doubt|going concern)|\\balleviat\\w+${D}{0,40}substantial doubt|substantial doubt${D}{0,60}\\b(?:alleviated|does not|did not|no longer)`)],
  ['weakness', 'Trouble', 'Material weakness in its controls', /\bmaterial weakness(?:es)?\b/i, re(`\\bno (?:other )?material weakness|\\bnot (?:identif\\w+|aware of|have|discover\\w*|result in)${D}{0,40}material weakness|material weakness(?:es)?${D}{0,60}\\b(?:was|were|is|are|has been|have been) (?:fully )?remediated`)],
  ['restated', 'Trouble', 'Numbers corrected afterwards', /\brestat(?:e|ed|es|ing|ements?)\b/i, /\bnot (?:been )?restated\b|\bno restatement/i, { not: /\bamended (?:and|&) restated\b|\brestated (?:certificate|articles|by-?laws|credit|loan|memorandum|and amended)\b/i }],
  ['covenants', 'Trouble', 'Conditions of its loans', /\bcovenants?\b/i, /\b(?:was|were|is|are|remain(?:s|ed)?|been) (?:in (?:full )?compliance|compliant)\b/i, { and: /\b(?:compl[iy]\w*|waive\w*|breach\w*|violat\w*|default\w*|amend\w*)\b/i }],
  ['default', 'Trouble', 'Default on a loan', /\bevents? of default\b|\bin default\b|\bdefault(?:ed)? on\b|\bforbearance\b/i, re(`\\b(?:no|not)\\b${D}{0,60}\\b(?:events? of default|in default|defaulted)`)],
  ['listing', 'Trouble', 'Place on the exchange, reverse split', /\bdelist(?:ed|ing)?\b|\bminimum bid price\b|\bcontinued listing\b|\breverse (?:stock|share) split\b/i, /\bregained compliance\b/i],
  ['impairment', 'Trouble', 'Impairments and write-downs', /\bimpair(?:ed|ments?)\b|\bwr(?:ite|itten|ote)[- ]?(?:downs?|offs?)\b/i, re(`\\b(?:no|not|without)\\b${D}{0,60}\\b(?:impair(?:ed|ments?)|write[- ]?(?:downs?|offs?))`)],
  ['layoffs', 'Trouble', 'Restructuring and layoffs', /\brestructuring\b|\bseverance\b|\breductions? in (?:force|workforce|headcount)\b|\bworkforce reductions?\b|\blay-?offs?\b/i, re(`\\b(?:no|not)\\b${D}{0,40}\\b(?:restructuring|severance|lay-?offs?)`)],
  ['law', 'Trouble', 'Lawsuits and investigations', /\blawsuits?\b|\bclass actions?\b|\bsubpoena\w*|\bfiled (?:a|an amended|suit|another) ?(?:complaint|suit)?\b.{0,80}\bcourt\b|\bcivil investigative demands?\b|\bdepartment of justice\b|\bwells notice\b|\bputative\b|\bplaintiffs?\b/i, re(`\\bnot (?:currently |presently )?(?:a )?(?:party|subject)\\b${D}{0,80}\\b(?:legal|litigation|proceedings?|lawsuits?)|\\bno (?:material )?(?:pending )?(?:legal proceedings|lawsuits|litigation)`), { alone: true }],
  ['cyber', 'Trouble', 'Cyberattacks and leaks', /\bcyber-?(?:security )?(?:incidents?|attacks?|events?)\b|\bransomware\b|\bdata breach(?:es)?\b|\bunauthorized access\b|\bsecurity breach(?:es)?\b/i, re(`\\b(?:no|not)\\b${D}{0,80}\\b(?:cyber-?(?:security )?(?:incidents?|attacks?|events?)|(?:data|security) breach(?:es)?)`)],
  ['customers', 'Business', 'Dependence on a few customers', re(`\\b(?:one|two|three|four|five|six|largest|single|ten|top|major)\\b (?:\\w+ ){0,3}customers?\\b${D}{0,120}${PC}|\\bcustomers?\\b${D}{0,80}\\b(?:account(?:ed|s|ing) for|represent(?:ed|s|ing)?|compris(?:ed|es|ing))${D}{0,60}${PC}`), re(`\\bno (?:single |other |individual |one )?customers?\\b`)],
  ['tariffs', 'Business', 'Tariffs and import duties', /\btariffs?\b|\bimport dut(?:y|ies)\b|\bcustoms dut(?:y|ies)\b/i, re(`\\b(?:no|not)\\b${D}{0,40}\\b(?:impact|effect|affected)\\b${D}{0,60}\\btariffs?\\b|\\btariffs?\\b${D}{0,60}\\b(?:not|no)\\b${D}{0,30}\\bmaterial`)],
  ['orders', 'Business', 'Orders not delivered yet', /\bbacklog\b|\bremaining performance obligations?\b/i, null],
  ['deals', 'Business', 'Companies bought and sold', /\bmerger agreement\b|\bdefinitive agreement\b|\bbusiness combinations?\b|\bdivest(?:ed|itures?)\b|\b(?:completed|closed|announced) (?:the|its|our|an) (?:acquisition|sale|purchase|merger)\b|\bto acquire (?:all|100|the (?:outstanding|remaining))\b|\bwe acquired\b|\bthe company acquired\b/i, re(`\\bno (?:material )?(?:acquisitions?|business combinations?|divestitures?)\\b`)],
  ['ai', 'Business', 'Artificial intelligence', /\bartificial intelligence\b|\bgenerative AI\b|\bmachine learning\b/i, null, { also: /\bAI\b/ }],
  ['buyback', 'Money', 'Buying back its own shares', /\brepurchas(?:e|ed|es|ing)\b|\bbuy-?backs?\b/i, re(`\\b(?:no|not)\\b${D}{0,50}\\brepurchas`), { and: /\b(?:shares?|stock|buy-?backs?)\b/i, not: /\brepurchase (?:agreements?|facilit(?:y|ies))\b/i }],
  ['dividend', 'Money', 'Dividends', /\bdividends?\b/i, re(`\\b(?:no|not|never)\\b${D}{0,60}\\bdividends?\\b|\\bsuspend\\w*${D}{0,40}\\bdividends?\\b`)],
  ['shares', 'Money', 'New shares sold', /\bat-the-market\b|\bATM (?:program|offering|agreement|facility)\b|\bregistered direct\b|\bprivate placement\b|\bpublic offering\b|\bfollow-on offering\b|\bequity distribution agreement\b/i, re(`\\bno (?:\\w+ )?shares (?:were|have been) (?:sold|issued)|\\bnot (?:sold|issued|sell|issue)\\b${D}{0,60}\\b(?:shares|at-the-market|ATM)`), { not: /\binitial public offering\b/i }],
  ['debt', 'Money', 'Loans and notes', /\bconvertible (?:senior )?notes\b|\bsenior (?:secured |unsecured )?notes\b|\bterm loans?\b|\brevolving (?:credit|loan)\b|\bcredit (?:agreement|facility)\b/i, re(`\\bno (?:amounts?|borrowings?|balance)\\b${D}{0,60}\\boutstanding\\b|\\bnot (?:borrowed|drawn)\\b`), { amount: true }],
  ['people', 'People and plans', 'Who comes and who goes', /\bresign(?:ed|s|ation)\b|\bstepp(?:ed|ing) down\b|\bappointed\b|\bsucceed(?:ed|s)?\b|\bdeparture\b|\bretire(?:d|ment)\b/i, null, { and: /\b(?:chief \w+(?: and \w+)? officer|president|CEO|CFO|general counsel|board of directors|chair(?:man|woman|person)?)\b/i }],
  ['insiders', 'People and plans', 'Plans of insiders to sell or buy', /\b10b5-1\b/i, re(`\\b(?:no|none|neither|not)\\b${D}{0,160}\\b(?:adopt|terminat|modif)`)],
  ['related', 'People and plans', 'Business with people close to it', /\brelated[- ]part(?:y|ies)\b/i, re(`\\bno (?:material |other )?(?:transactions? with )?related[- ]part`)],
  ['after', 'People and plans', 'After the end of the quarter', /\bsubsequent events?\b|\bsubsequent to (?:the )?(?:quarter|end|balance|\p{Lu}\p{L}+ \d)|\bafter the (?:end of the (?:quarter|period)|balance sheet date|quarter)\b/iu, re(`\\bno (?:material |other |such )?subsequent events?\\b|\\bnot (?:aware of|identif\\w+)\\b${D}{0,40}\\bsubsequent events?\\b`)],
  ['outlook', 'People and plans', 'What it expects, with a number', /\b(?:we|the company) (?:currently |now |also |continues? to )?(?:expects?|anticipates?|estimates?|plans?|intends?)\b/i, null, { amount: true, plan: true }],
].map(([id, group, name, words, none, more = {}]) => ({ id, group, name, words, none, ...more }));
export const SUBJECTS = LIST.map(({ id, group, name }) => ({ id, group, name }));

/** A sentence about what could happen, such as those that fill the risk factors, and not about what did. */
const COULD = /\b(?:may(?! \d)|might|could|would|if|whether|unless|no assurance|cannot (?:assure|guarantee|predict)|there can be no|risks?|potential(?:ly)?|from time to time)\b/i, DID = /\b(?:recorded|recognized|incurred|received|entered into|filed|repurchased|paid|declared|issued|sold|borrowed|repaid|completed|identified|concluded|announced|resigned|appointed|adopted|terminated|accounted for|totaled|amounted to|was|were|had)\b/i;
/** 'none' for a sentence that says there is none or that all is well, 'could' for one about what could happen, 'so' for the rest. */
export function told(subject, s) { if (subject.none?.test(s)) return 'none'; return !subject.plan && COULD.test(s) && !(DID.test(s) && amounts(s).length) ? 'could' : 'so'; }
/** "We expect sales of $60 million" is a plan with a number. "Stores that we plan to close" is none, and neither is a number that stands before the plan. */
const planned = (x, s) => [...s.matchAll(new RegExp(x.words.source, 'gi'))].some(m => !/\b(?:that|which|who) $/i.test(s.slice(0, m.index)) && amounts(s.slice(m.index), 'any').length > 0);
const about = (x, s) => ((x.words.test(s) || x.also?.test(s)) && (!x.and || x.and.test(s)) && !x.not?.test(s) && (x.plan ? planned(x, s) : !x.amount || amounts(s, 'dollars').length > 0)) || Boolean(x.alone && x.none.test(s));

/** The sentences of one subject: [{ s, head, how }], what is so before what is not and what could be. */
export function subjectOf(id, doc) { const x = LIST.find(y => y.id === id), all = new Map(); if (!x) return []; for (const b of doc.blocks) if (!b.row) for (const s of sentences(b.s)) if (s.length > 30 && s.length < 1500 && !all.has(s) && about(x, s)) all.set(s, { s, head: b.head, how: told(x, s) }); return [...all.values()].sort((a, b) => ORDER[a.how] - ORDER[b.how] || (amounts(b.s, 'any').length > 0) - (amounts(a.s, 'any').length > 0)); }
export const subjectName = id => LIST.find(x => x.id === id)?.name || '';
const ORDER = { so: 0, none: 1, could: 2 };
/**
 * The subjects that the report has something about, in the order of the list: { id, group, name, so, none, could, fresh, list: [{ s, head, how, fresh }] }, and the names of the others in `silent`.
 * so, none, could and fresh are counts. With `old`, the report before, `fresh` marks the sentences that have nothing like them there. Table rows are left out.
 */
export function overview(doc, old = null) {
  const all = new Map(); for (const b of doc.blocks) if (!b.row) for (const s of sentences(b.s)) if (s.length > 30 && s.length < 1500 && !all.has(s)) all.set(s, b.head);
  const fresh = new Set(old ? changes(old, doc).fresh.map(x => x.s) : []), got = [], silent = [];
  for (const x of LIST) {
    const list = []; for (const [s, head] of all) if (about(x, s)) list.push({ s, head, how: told(x, s), fresh: fresh.has(s) }); if (!list.length) { silent.push(x.name); continue; }
    const count = how => list.filter(y => y.how === how).length; list.sort((a, b) => ORDER[a.how] - ORDER[b.how] || b.fresh - a.fresh || (amounts(b.s, 'any').length > 0) - (amounts(a.s, 'any').length > 0)); got.push({ id: x.id, group: x.group, name: x.name, so: count('so'), none: count('none'), could: count('could'), fresh: list.filter(y => y.fresh).length, list });
  }
  return { got, silent };
}
/** The words of a subject in a sentence as [text, marked], so that a page can show why the sentence is there. */
export function marks(id, s) { const x = LIST.find(y => y.id === id), out = []; let at = 0; const l = [x.words, x.also].filter(Boolean).flatMap(r => [...s.matchAll(new RegExp(r.source, [...new Set(r.flags + 'g')].join('')))].map(m => [m.index, m.index + m[0].length])).sort((a, b) => a[0] - b[0]); for (const [a, b] of l) { if (a < at) continue; if (a > at) out.push([s.slice(at, a), false]); out.push([s.slice(a, b), true]); at = b; } if (at < s.length) out.push([s.slice(at), false]); return out; }
/** The rows of a spreadsheet. */
export const overviewTable = o => [['Group', 'Subject', 'It says', 'New since the report before', 'Section', 'Sentence'], ...o.got.flatMap(x => x.list.map(y => [x.group, x.name, { so: 'it is so', none: 'there is none, or all is well', could: 'it could happen' }[y.how], y.fresh ? 'yes' : '', y.head, y.s]))];
