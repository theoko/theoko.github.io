// What is shown and handed on for a question: the passages with their numbers, and the prompt of the first version. No network and no DOM.
export const NO_ANSWER = 'I don’t know based on the docs.';
const TEXT = 900;
/** The part of a section that is shown at once, and the rest: text up to about 900 characters, and the first example. */
export function cut(blocks) {
  let room = TEXT, code = false, i = 0; for (; i < blocks.length; i++) { const b = blocks[i]; if (b.kind === 'code') { if (code) break; code = true; if (room <= 0) { i++; break; } continue; } if (room <= 0 && code) break; if (room <= 0 && !blocks.slice(i, i + 3).some(x => x.kind === 'code')) break; room -= b.text.length; }
  return { first: blocks.slice(0, i), rest: blocks.slice(i) };
}
/** The passages of the hits with numbers from 1: { n, s, page: { title, url }, section, block }. Text only: an example of code is no sentence. */
export function passages(hits, link, most = 24) {
  const out = []; for (const section of hits.flatMap(x => [x.section, x.code]).filter(Boolean)) { const { first } = cut(section.blocks), page = { title: section.heading === section.title ? section.title : `${section.title}: ${section.heading}`, url: link(section) }; for (const block of first) if (block.kind !== 'code' && block.text.length > 25 && out.length < most) out.push({ n: out.length + 1, s: block.text.replace(/`/g, ''), page, section, block }); } return out;
}
/** The rules that supportbot gives to Claude, answer.py in github.com/theoko/llm-app-build, for the documentation called `name`. */
export const rules = name => `You answer questions about ${name} using only the numbered sources you are given. Cite every claim with its source number in square brackets, like [2]. Keep answers under 120 words and include a short code example when the sources have one. If the sources do not contain the answer, reply exactly: I don't know based on the docs.`;
/** A section as Markdown, up to a length. A cut inside an example closes it. */
export const textOf = (s, most = 4000) => { const t = s.blocks.map(b => (b.kind === 'code' ? '```' + b.lang + '\n' + b.text + '\n```' : b.kind === 'li' ? '- ' + b.text : b.text)).join('\n\n'); if (t.length <= most) return t; const cut = t.slice(0, most).replace(/\s+\S*$/, ''); return cut + (cut.split('```').length % 2 ? '' : '\n```') + '\n[…]'; };
/** The question with its sources, to paste into any assistant. Unlike the first version it carries the examples of code. */
export function promptFor(name, question, hits, link) {
  const l = [...new Set(hits.flatMap(x => [x.section, x.code, x.more[0]]).filter(Boolean))].slice(0, 6); return `${rules(name)}\n\n<sources>\n${l.map((s, i) => `[${i + 1}] ${s.path}, ${s.heading}${link(s) ? ` (${link(s)})` : ''}\n${textOf(s)}`).join('\n\n')}\n</sources>\n\nQuestion: ${question}`;
}
/** For the model in the browser, which gets the numbered passages without code. */
export const SMALL_RULES = 'You answer a question about software. Use only the numbered passages you are given. Do not add facts, names or numbers that are not in them. Write two to four plain sentences in English, the direct answer first. After each statement write the number of its passage in square brackets, such as [2]. If the passages do not answer the question, write only: NO ANSWER. No headings, no lists, no code blocks.';
export const smallPrompt = (question, list) => `Question: ${question}\n\nPassages:\n${list.map(x => `[${x.n}] (from “${x.page.title}”) ${x.s}`).join('\n')}\n\nAnswer:`;

/** Runs questions with known pages. For each: { question, want, first, now, sure }, where first and now are the place of the right page among the first three, 0 for none. */
export function trial(questions, finder, one, { byPage, place }) {
  return questions.map(([question, want]) => { const hits = finder.search(question, 3), { sure } = finder.covers(question, hits); return { question, want, first: want ? place(byPage(one.search(question, 40)).slice(0, 3), want) : null, now: want ? place(hits, want) : null, sure }; });
}
/** The sums of a trial. `silent` are questions with an answer that got "I don't know", `near` those among them where the right page is shown below it, `talked` those without one that got an answer. */
export function sums(l) {
  const a = l.filter(x => x.want), z = l.filter(x => !x.want), n = f => a.filter(f).length; return { asked: a.length, none: z.length, firstTop: n(x => x.first === 1), firstThree: n(x => x.first), nowTop: n(x => x.now === 1), nowThree: n(x => x.now), silent: n(x => !x.sure), near: n(x => !x.sure && x.now === 1), talked: z.filter(x => x.sure).length };
}
