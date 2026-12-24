// The countries of a union or a continent for an assistant, whose memory of who joined and who left is older than the lists here. No DOM and no network.
import { CLUBS, answerClub, byYear, clubNamed, codeOf, nameOf } from './clubs.js';
import { AskError, text, tool } from '../assets/lib/tools.js';

const GROUPS = Object.values(CLUBS).map(c => c.title?.[0] || c.en.replace(/^the /, ''));
export const CLUB_TOOLS = [
  tool('countries_in', 'Countries of a union or continent', `Which countries are in a union, an alliance or a part of the world, how many they are and, for the European Union, the eurozone, the Schengen area and NATO, since which year. With a country as well: whether that one is in. Groups: ${GROUPS.join(', ')}.`, { group: text('One of the groups, in English or Greek'), country: text('A country, to ask about it alone') }, ['group']),
];

/** What the tool does. */
export const clubTools = () => ({
  async countries_in({ group, country }) {
    const club = clubNamed(group); if (!club) throw new AskError(`There is no list of "${group}" here. The lists are ${GROUPS.join(', ')}.`); const c = CLUBS[club], code = country ? codeOf(country) : ''; if (country && !code) throw new AskError(`"${country}" is not a country that is known here. Try its English name.`);
    const a = answerClub(code ? { club, ask: 'is', code } : { club, ask: 'count' }), list = byYear(a.names.length || code ? a.names : c.all.map(x => ({ n: nameOf(x) })).sort((x, y) => x.n.localeCompare(y.n, 'en')));
    return [`${a.ask}: ${a.answer}.`, ...a.lines, ...list.map(([y, l]) => `- ${y ? y + ': ' : ''}${l.join(', ')}`), `The list is from ${a.source[0]} (${a.source[1]}), as of ${a.date}.`].join('\n');
  },
});
