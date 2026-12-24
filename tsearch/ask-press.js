// The news sites of Greece for an assistant: the ones opened most, those of a place or a subject, and one site. The list is the one of Greece News Sites, data/greek-news/index.json.
import { SUBJECTS, answerPress, placeNamed } from './press.js';
import { hostOf } from '../greece-news-sites/logic.js';
import { AskError, text, tool, whole } from '../assets/lib/tools.js';

export const PRESS_TOOLS = [
  tool('greek_news_sites', 'News sites of Greece', 'News sites of Greece, those that are opened most in Chrome in Greece first: of the whole country, of a place, of a subject, how popular one site is, or which of two is opened more. It is a list of sites, not of articles.', { place: text('A region, island or town of Greece, such as "Crete", "Chania" or "Patras"'), about: text('A subject', { enum: SUBJECTS }), site: text('The address or name of one site, such as "kathimerini.gr", to get its place in the list instead'), against: text('A second site, to compare the first one with month by month'), limit: whole('How many sites', 1, 50, 15) }),
];

/** What the tool does. `get(path)` answers with a parsed file of /data. */
export const pressTools = get => ({
  async greek_news_sites({ place, about, site, against, limit = 15 }) {
    if (against && !site) throw new AskError('Name the first site too, as "site".'); const at = place ? placeNamed(place) : ''; if (place && !at) throw new AskError(`"${place}" is not a place known here. Name a region, an island or a larger town of Greece, or leave it out.`);
    const d = await get('greek-news/index.json'), a = answerPress(site && against ? { ask: 'two', a: site, b: against, el: false } : site ? { ask: 'site', ...(/\.[a-z]{2,}/i.test(site) ? { site: hostOf(site) } : { name: site }), el: false } : { ask: 'list', top: true, n: limit, place: at, about: about || '', el: false }, d); if (!a) throw new AskError(site && against ? `The list does not have both "${site}" and "${against}", as two sites of its ${d.sites.length}.` : site ? `"${site}" is not among the ${d.sites.length} sites of the list.` : `The list has no site${about ? ` about ${about}` : ''}${at ? ` for ${at}` : ''}.`);
    return [a.rows.length ? `${a.ask}:` : `${a.ask}: ${a.answer}.`, ...a.rows.map(r => `- ${r.name === r.domain ? r.domain : `${r.name} (${r.domain})`}, number ${r.rank}${r.group && `, ${r.group}`}`), ...a.lines, a.more > 0 && `${a.more} more.`, a.region && `The whole region, ${a.region.name}, has ${a.region.n} sites.`, `From the Chrome UX Report (CC BY 4.0), ${a.month}: groups by how often a site is opened in Chrome in Greece, no exact numbers and no judgment of a site. The number is the place among ${a.total} sites, by the average of twelve months.`].filter(Boolean).join('\n');
  },
});
