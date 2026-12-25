// The days of central banks and of two American reports for an assistant, whose memory ends before most of them. No DOM and no network.
import { RELEASES, answerRelease } from './releases.js';
import { AskError, text, tool, whole } from '../assets/lib/tools.js';

const NAMES = { fed: 'Federal Reserve', ecb: 'European Central Bank', boe: 'Bank of England', cpi: 'US consumer prices (CPI)', jobs: 'US jobs report', ppi: 'US producer prices (PPI)', pce: 'US personal income and outlays with the PCE price index', gdp: 'US gross domestic product (GDP)', retail: 'US retail sales', jolts: 'US job openings (JOLTS)' };
export const RELEASE_TOOLS = [
  tool('release_dates', 'Days of central banks and US reports', `On which day and at what time a central bank decides on interest rates or a report comes out: the next one, or all of a year. ${Object.entries(NAMES).map(([k, n]) => `${k} is ${/^(?:US [cprgj](?!obs)|US producer)/.test(n) ? '' : 'the '}${n}`).join(', ')}.`, { what: text('Which one', { enum: Object.keys(NAMES) }), year: whole('A year, for all its days. Leave it out for the next one', 2022, 2028) }, ['what']),
];

/** What the tool does. */
export const releaseTools = (clock, todayIn) => ({
  async release_dates({ what, year }) {
    const R = RELEASES[what]; if (!R) throw new AskError(`"${what}" is not known here. Known are ${Object.keys(NAMES).join(', ')}.`); if (year && (year < R.years[0] || year > R.years[1])) throw new AskError(`The days of the ${NAMES[what]} are known here from ${R.years[0]} to ${R.years[1]}.`);
    const today = todayIn(R.zone, clock()), a = answerRelease(year ? { who: what, ask: 'list', year } : { who: what, ask: 'next' }, today, R.zone); if (!a) throw new AskError(`The list ends in ${R.years[1]}. Look at ${R.from[1]}.`);
    return [`${year ? `${a.label}: ${a.answer} days.` : `${a.ask}: ${a.answer}.`}`, ...(a.rows || []).map(r => `- ${r.text}${r.past ? ' (over)' : ''}`), ...a.lines, `Read on 24 December 2026 at ${a.source[0]} (${a.source[1]}). A day can still be moved.`].join('\n');
  },
});
