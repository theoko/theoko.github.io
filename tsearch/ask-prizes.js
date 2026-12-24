// Who won which prize, for an assistant: by year, by name, or the latest ones. The list is the one of the page, data/prizes/index.json.
import { NAMES, answerPrize, prizeOf } from './prize-ask.js';
import { AskError, text, tool, whole } from '../assets/lib/tools.js';

export const PRIZE_TOOLS = [
  tool('prize_winners', 'Winners of prizes', `Who won a prize: in a year, the latest ones, or all the prizes of one person or film. Known are the six Nobel Prizes since 1901, with the reason of the committee, and ${Object.entries(NAMES).filter(([id]) => !id.startsWith('nobel')).map(([, n]) => n[0]).join(', ')}.`, { prize: text('The prize, such as "Nobel Prize in Physics", "Nobel", "Oscar for Best Actor", "Oscars" or "Ballon d\'Or"'), year: whole('The year, for the Oscars the one of the ceremony', 1901, 2100), name: text('A person, organization or film, to get what it won instead') }, ['prize']),
];

/** What the tool does. `get(path)` answers with a parsed file of /data. */
export const prizeTools = get => ({
  async prize_winners({ prize, year, name }) {
    const ids = prizeOf(prize); if (!ids) throw new AskError(`"${prize}" is not among the prizes known here: ${Object.values(NAMES).map(n => n[0]).join(', ')}.`);
    const d = await get('prizes/index.json'), a = answerPrize(name ? { ids, ask: 'name', sub: 'count', name, el: false } : year ? { ids, ask: 'year', year, el: false } : { ids, ask: 'latest', el: false }, d); if (!a) throw new AskError(name ? `Several winners fit "${name}". Give the full name.` : 'The list has no answer to that.');
    const say = l => (Array.isArray(l) ? l : [l]).map(x => (typeof x === 'string' ? x : x.quote ? `"${x.quote}"` : d.things[x.i][0])).join('');
    return [`${say(a.ask)}${a.answer.length ? `: ${say(a.answer)}` : ''}`, ...[...a.lines, ...a.more].map(l => `- ${say(l)}`), a.note, `From ${[a.nobel && 'the service of the Nobel Prize (api.nobelprize.org)', a.wiki && 'Wikidata, with corrections'].filter(Boolean).join(' and ')}, collected ${d.updated.slice(0, 10)}.`].filter(Boolean).join('\n');
  },
});
