// Sites with Greek events that are linked and not read. Some refuse automated visits or forbid them in their terms, and TheGreekend is itself a collection, while the list on the page comes from the organizers.
const EMPIRIA = { name: 'Empiria Events', web: 'https://shop.empiria.events/category/greek', en: 'tickets for Greek concerts, dances and galas in Canada', el: 'εισιτήρια για ελληνικές συναυλίες, χορούς και γκαλά στον Καναδά' };
const AUSTRALIA = { name: 'Greek Orthodox Archdiocese of Australia', web: 'https://greekorthodox.org.au/', en: 'parishes and their news', el: 'ενορίες και τα νέα τους' };
const HCGM = { name: 'Hellenic Community of Greater Montreal', web: 'https://hcgm.org/', en: 'the parade, the churches and the schools of the community', el: 'η παρέλαση, οι εκκλησίες και τα σχολεία της κοινότητας' };
const ALL = [{ name: 'TheGreekend', web: 'https://www.thegreekend.com/upcoming-events', en: 'Greek parties, concerts and festivals in many countries', el: 'ελληνικά πάρτι, συναυλίες και φεστιβάλ σε πολλές χώρες' }];
const OWN = {
  toronto: [EMPIRIA], montreal: [EMPIRIA, HCGM], sydney: [AUSTRALIA], melbourne: [AUSTRALIA],
  london: [{ name: 'National Federation of Cypriots in the UK', web: 'https://www.cypriotfederation.org.uk/', en: 'events of the Cypriot associations', el: 'εκδηλώσεις των κυπριακών συλλόγων' }],
};
/** The links for a city, its own ones first. */
export const elsewhere = city => [...(Object.hasOwn(OWN, city) ? OWN[city] : []), ...ALL];
