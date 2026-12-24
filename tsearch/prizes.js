// The prizes that tSearch knows by year, and what each is called. The winners are in data/prizes/index.json, which scripts/prizes.mjs writes. No DOM and no network here.

/** The six Nobel Prizes, as the service of the Nobel Prize names their categories. */
export const NOBEL = { 'nobel-physics': 'Physics', 'nobel-chemistry': 'Chemistry', 'nobel-medicine': 'Physiology or Medicine', 'nobel-literature': 'Literature', 'nobel-peace': 'Peace', 'nobel-economics': 'Economic Sciences' };

/** The other prizes, by the titles of their pages in the English Wikipedia: a prize that had two names has two. only: what a winner has to be, because Wikidata gives the Oscar for the best film to its producers too. */
export const OTHERS = {
  'oscar-picture': { pages: ['Academy Award for Best Picture'], only: 'film' }, 'oscar-director': { pages: ['Academy Award for Best Director'], only: 'human' }, 'oscar-actor': { pages: ['Academy Award for Best Actor'], only: 'human' }, 'oscar-actress': { pages: ['Academy Award for Best Actress'], only: 'human' },
  'oscar-supporting-actor': { pages: ['Academy Award for Best Supporting Actor'], only: 'human' }, 'oscar-supporting-actress': { pages: ['Academy Award for Best Supporting Actress'], only: 'human' }, 'oscar-foreign': { pages: ['Academy Award for Best International Feature Film'], only: 'film' }, 'oscar-animated': { pages: ['Academy Award for Best Animated Feature'], only: 'film' },
  palme: { pages: ["Palme d'Or"], only: 'film' }, lion: { pages: ['Golden Lion'], only: 'film' }, bear: { pages: ['Golden Bear'], only: 'film' },
  ballon: { pages: ["Ballon d'Or", "FIFA Ballon d'Or"], only: 'human' }, 'ballon-women': { pages: ["Ballon d'Or Féminin"], only: 'human' }, 'nba-mvp': { pages: ['NBA Most Valuable Player Award', 'NBA Most Valuable Player'], only: 'human' },
  fields: { pages: ['Fields Medal'], only: 'human' }, turing: { pages: ['Turing Award'], only: 'human' }, abel: { pages: ['Abel Prize'], only: 'human' }, pritzker: { pages: ['Pritzker Architecture Prize'], only: 'human' }, booker: { pages: ['Booker Prize'], only: 'human' }, pulitzer: { pages: ['Pulitzer Prize for Fiction'], only: 'human' },
};
