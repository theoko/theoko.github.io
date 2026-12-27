// What the pages about files share: the commands inside a file in one line each, and the word that somebody probably meant. No DOM.
import { tell, JOINS } from './command-tell.js'; import { learn } from './command-book.js'; import more from './command-serve.js';

learn(more);
/** The commands of a line or a script as [{ code, text: [en, el], join, known }]. A ${{ … }} of GitHub counts as one word. */
export function commands(text) {
  const kept = [], t = tell(text.replace(/\$\{\{[\s\S]*?\}\}/g, m => { kept.push(m); return `GITHUB_VALUE_${kept.length}_`; })), back = s => s.replace(/GITHUB_VALUE_(\d+)_/g, (_, n) => kept[n - 1]);
  return t.steps.map((s, i) => {
    // A few answers of the terminal mean something else inside a container or a job.
    const quit = /^exit\s*(\d*)$/.exec(s.code), file = /^Runs this file of your computer/.test(s.says?.[0] || ''); if (quit) s.says = quit[1] && quit[1] !== '0' ? ['Ends here and says that it failed', 'Τελειώνει εδώ και λέει ότι απέτυχε'] : ['Ends here and says that all is well', 'Τελειώνει εδώ και λέει ότι όλα πήγαν καλά']; else if (file) s.says = ['Runs this file. What it does stands in the file itself', 'Τρέχει αυτό το αρχείο. Τι κάνει το γράφει το ίδιο το αρχείο'];
    const inner = s.inner?.find(x => x.step)?.step, own = s.through && inner ? inner : null, says = own?.says || s.says, first = s.say?.length ? s.say[0] : null, link = i ? s.link || JOINS[s.join] : null; return { code: back(s.code), text: [0, 1].map(k => back([first?.[k], says?.[k]].filter(Boolean).join(' '))), join: link || null, known: s.known !== false }; }).filter(s => s.code);
}
/** The name in a list that is one or two letters away, or null. */
/** The sentence above several commands: one after the other, or each handing its result to the next. */
export const lead = (l, end = ['', '']) => (l.length > 1 && l.slice(1).every(c => c.join && /^What it gives/.test(c.join[0])) ? ['Runs these at the same time. Each hands what it gives to the next', 'Τρέχει αυτά μαζί. Το καθένα δίνει ό,τι βγάζει στο επόμενο'] : [`Runs these, one after the other${end[0]}`, `Τρέχει αυτά, το ένα μετά το άλλο${end[1]}`]);
export function near(word, list) {
  const w = word.toLowerCase(); let best = null, least = w.length > 4 ? 2.5 : 1.5; for (const x of list) { const v = x.toLowerCase(); if (Math.abs(v.length - w.length) > 2) continue; let row = [...v, 0].map((_, i) => i); for (let i = 1; i <= w.length; i++) { const next = [i]; for (let j = 1; j <= v.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (w[i - 1] === v[j - 1] ? 0 : 1)); row = next; } if (row[v.length] < least) { least = row[v.length]; best = x; } } return best;
}
