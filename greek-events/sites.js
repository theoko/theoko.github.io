// Organizers that OpenStreetMap does not list, or lists without a website. Each address is the organizer's own site. `pages` are read first, before the ones the home page links to.
// `each` finds the pages that hold one event each, for a list that leaves the year out. `home` says that the home page itself writes its events with full dates. `festival` says that the whole site is about one festival. `fair` says that the site only announces the days of one festival. `skip` leaves out titles that another organizer decides about. `programs` are the churches that publish the services of each month as a PDF, with the page that links to it. `moved` says that the map still has an old address of the same site, and `was` names the host that the place had before it moved to another one.
import { norm } from './extract.js';
const S = (name, kind, web, address = '', pages = [], more = {}) => ({ name, kind, web, address, pages, ...more });
export const SITES = {
  'new-york': [
    S('Archdiocesan Cathedral of the Holy Trinity', 'church', 'https://www.thecathedralnyc.org/', 'Manhattan'),
    S('Saint Demetrios Cathedral', 'church', 'https://saintdemetriosastoria.com/', 'Astoria'),
    S('Saint John the Baptist Greek Orthodox Church', 'church', 'http://stjohn.ny.goarch.org/', 'Manhattan'),
    S('Transfiguration of Christ Greek Orthodox Church', 'church', 'https://transfigurationcorona.com/', 'Corona'),
    S('Cathedral of Saint Paul', 'church', 'https://www.stpaulhempstead.org/', 'Hempstead'),
    S('Church of the Holy Resurrection', 'church', 'https://www.resurrectiongoc.org/', 'Brookville'),
    S('Archangel Michael Greek Orthodox Church', 'church', 'http://www.archangelmichaelchurch.org/', 'Port Washington'),
    S('Holy Trinity Greek Orthodox Church', 'church', 'http://holytrinityhicksville.ny.goarch.org/', 'Hicksville'),
    S('Saint Demetrios Greek Orthodox Church', 'church', 'http://www.saint-demetrios.com/', 'Merrick'),
    S('Saint Paraskevi Greek Orthodox Shrine Church', 'church', 'https://www.stparaskevi.org/', 'Greenlawn'),
    S('Saint Nicholas Greek Orthodox Church, West Babylon', 'church', 'http://www.stnicholasbabylon.com/', 'West Babylon'),
    S('Saint John the Theologian Cathedral', 'church', 'https://stjohntenafly.org/', 'Tenafly'),
    S('Saint Nicholas Greek Orthodox Church, Wyckoff', 'church', 'https://www.stnicholasnj.org/', 'Wyckoff'),
    S('Hellenic Film Society USA', 'association', 'https://hellenicfilmsociety.org/', 'Astoria'),
    S('Federation of Cypriot American Organizations', 'association', 'https://www.fcaousa.org/', 'Astoria', ['https://www.fcaousa.org/events']),
  ],
  toronto: [
    S('Greek Community Of Toronto', 'association', 'https://greekcommunity.org/', 'Toronto', ['https://members.greekcommunity.org/events/calendar-widget/'], { home: true, programs: [
      { name: 'St. Demetrios Greek Orthodox Church', address: '30 Thorncliffe Park Drive, Toronto', page: 'https://www.greekcommunity.org/st-demetrios-church' },
      { name: 'St. John the Baptist Greek Orthodox Church', address: '1385 Warden Avenue, Toronto', page: 'https://www.greekcommunity.org/st-john' },
      { name: 'St. Irene Chrisovalantou Greek Orthodox Church', address: '66 Gough Avenue, Toronto', page: 'https://www.greekcommunity.org/st-irene-chrisovalantou' },
      { name: 'Greek Orthodox Cathedral Annunciation Of The Virgin Mary Church', address: '136 Sorauren Avenue, Toronto', page: 'https://www.greekcommunity.org/the-virgin-mary-cathedral' },
    ] }),
    S('All Saints Greek Orthodox Church', 'church', 'https://www.allsaintstoronto.ca/', '3125 Bayview Avenue, Toronto', ['https://www.allsaintstoronto.ca/services-events']),
    S('Greek Orthodox Cathedral Annunciation Of The Virgin Mary Church', 'church', 'http://www.panagia.ca/', 'Toronto'),
    S('Sts. Constantine & Helen Greek Orthodox Church', 'church', 'http://www.stsconstantineandhelen.com/', 'Toronto'),
    S("St. George's Greek Orthodox Church", 'church', 'http://www.stgeorgestoronto.org/', 'Toronto'),
    S('Hellenic Home for The Aged', 'association', 'http://www.hellenichome.org/', 'Toronto'),
    S('Hellenic Heritage Foundation', 'association', 'https://hhf.ca/', 'Toronto'),
  ],
  montreal: [
    S('Hellenic Community of Greater Montreal', 'association', 'https://hcgm.org/', 'Montreal', ['https://hcgm.org/category/event/', 'https://hcgm.org/latest-news/']),
    S('Greek Orthodox Community of West Island of Montreal', 'church', 'https://greekwestisland.org/', 'Brunswick, Dollard-des-Ormeaux', ['https://greekwestisland.org/our-church/http-www-greekwestisland-org-wp-content-uploads-2020-11-devineliturgies_nov_2020-pdf/', 'https://greekwestisland.org/greek-school/events/'], { skip: /parade/i }), // Its school puts the city's parade on a Monday.
  ],
  chicago: [
    S('Assumption Greek Orthodox Church', 'church', 'https://www.assumptionorthodoxchurch.org/', '15625 South Bell Road, Homer Glen', [], { was: 'assumptiongreekorthodox.org' }), // Its old site links to this one.
  ],
  atlanta: [
    S('Saint Christopher Hellenic Orthodox Church', 'church', 'https://saintchristopherhoc.org/', '313 Dividend Drive, Peachtree City', ['https://saintchristopherhoc.org/calendar', 'https://saintchristopherhoc.org/events']),
  ],
  london: [
    S('The Hellenic Centre', 'venue', 'https://helleniccentre.org/', 'Paddington Street, Marylebone', ['https://helleniccentre.org/events-culture/', 'https://helleniccentre.org/events/our-programme/', 'https://helleniccentre.org/events/member-society-events/'], { each: /\/event\/[^/]+\/?$/ }),
    S('Greek Orthodox Church of St Panteleimon', 'church', 'https://st-panteleimon.org/', 'Harrow'),
    S('Greek Orthodox Cathedral of St Sophia', 'church', 'https://www.stsophia.org.uk/', 'Moscow Road, Bayswater', [], { moved: true, programs: [{ name: 'Greek Orthodox Cathedral of St Sophia', address: 'Moscow Road, Bayswater', page: 'https://www.stsophia.org.uk/' }] }),
    S('Greek Orthodox Cathedral of St Nicholas', 'church', 'https://stnicholaslondon.org/', '60 Godolphin Road, Shepherd’s Bush', [], { programs: [{ name: 'Greek Orthodox Cathedral of St Nicholas', address: '60 Godolphin Road, Shepherd’s Bush', page: 'https://stnicholaslondon.org/', text: true }] }),
    S('The Greek Orthodox Cathedral of the Holy Cross and St Michael', 'church', 'https://holycrossgreekchurch.org.uk/', 'The Riding, Golders Green', [], { programs: [{ name: 'The Greek Orthodox Cathedral of the Holy Cross and St Michael', address: 'The Riding, Golders Green', page: 'https://holycrossgreekchurch.org.uk/programme/' }] }),
    S('Greek Orthodox Church of Saints Constantine and Helen', 'church', 'https://stsconstantineandhelenchurch.org/', '69a Westow Street, Upper Norwood', [], { programs: [{ name: 'Greek Orthodox Church of Saints Constantine and Helen', address: '69a Westow Street, Upper Norwood', page: 'https://stsconstantineandhelenchurch.org/', text: true }] }),
    S('Greek Orthodox Church of St Anthony the Great and St John the Baptist', 'church', 'https://stanthony.uk/', '1 Sussex Way, Holloway', [], { programs: [{ name: 'Greek Orthodox Church of St Anthony the Great and St John the Baptist', address: '1 Sussex Way, Holloway', page: 'https://stanthony.uk/' }] }),
    S('The Greek Orthodox Church of St Barnabas', 'church', 'https://stbarnabasgreekorthodox.org.uk/', '22 Trinity Road, Wood Green', [], { programs: [{ name: 'The Greek Orthodox Church of St Barnabas', address: '22 Trinity Road, Wood Green', page: 'https://stbarnabasgreekorthodox.org.uk/monthly-programme-of-services/' }] }),
    S('The Hellenic Society', 'association', 'https://www.hellenicsociety.org.uk/', 'Senate House, Bloomsbury', ['https://www.hellenicsociety.org.uk/news/events/']),
    S('Theatro Technis', 'venue', 'https://www.theatrotechnis.com/', 'Crowndale Road, Camden', ['https://www.theatrotechnis.com/whatson']),
    S('Anglo-Hellenic League', 'association', 'https://www.anglohellenicleague.org/', 'London', ['https://www.anglohellenicleague.org/events']),
    S('Hellenic Observatory, LSE', 'association', 'https://www.lse.ac.uk/Hellenic-Observatory', 'Houghton Street, Aldwych', ['https://www.lse.ac.uk/Hellenic-Observatory/Events/events', 'https://www.lse.ac.uk/Hellenic-Observatory/Events/programme']),
  ],
  melbourne: [
    S('Greek Community of Melbourne', 'association', 'https://www.greekcommunity.com.au/', 'Lonsdale Street, Melbourne', ['https://www.greekcommunity.com.au/events/ics-calendar/', 'https://www.greekcommunity.com.au/events/future-events']),
    S('Greek Film Festival', 'association', 'https://greekfilmfestival.com.au/', 'Melbourne'),
    S('Parish of Saint Haralambos', 'church', 'https://stharalambos.org.au/', 'Templestowe'),
    S('Greek Orthodox Parish of St Paraskevi', 'church', 'https://www.stparaskevi.org.au/', '22 Marsden Crescent, St Albans', [], { programs: [{ name: 'Greek Orthodox Parish of St Paraskevi', address: '22 Marsden Crescent, St Albans', page: 'https://www.stparaskevi.org.au/holy-services-events-programme/' }] }),
    S('Antipodes Festival', 'association', 'https://www.antipodesfestival.com.au/', 'Lonsdale Street, Melbourne', [], { home: true, festival: true }),
  ],
  sydney: [
    S('Parish of Saint Spyridon', 'church', 'https://stspyridon.org.au/', 'Gardeners Road, Kingsford', ['https://stspyridon.org.au/events']),
    S('Parish of All Saints', 'church', 'https://www.allsaints.com.au/', 'Belmore', [], { programs: [{ name: 'Parish of All Saints', address: 'Belmore', page: 'https://www.allsaints.com.au/' }] }),
    S('Greek Orthodox Parish and Community of Kogarah', 'church', 'https://www.kogarahgreekorthodox.org.au/', 'Wicks Lane, Kogarah', [], { programs: [{ name: 'Greek Orthodox Parish and Community of Kogarah', address: 'Wicks Lane, Kogarah', page: 'https://kogarahgreekorthodox.org.au/' }] }),
    S('Greek Orthodox Parish of St Ioannis', 'church', 'https://stioannis.org/', 'Parramatta', [], { programs: [{ name: 'Greek Orthodox Parish of St Ioannis', address: 'Parramatta', page: 'https://stioannis.org/church-services-english/', text: true }] }),
    S('St. Gerasimos Greek Orthodox Church', 'church', 'https://stgerasimos.org/', '21 Henry Street, Leichhardt', [], { programs: [{ name: 'St. Gerasimos Greek Orthodox Church', address: '21 Henry Street, Leichhardt', page: 'https://stgerasimos.org/church-program/' }] }),
    S('Greek Orthodox Christian Church of Saint George', 'church', 'https://www.stgeorgerosebay.org.au/', '90-92 Newcastle Street, Rose Bay', ['https://www.stgeorgerosebay.org.au/our-ministries/church-services/calendar/']),
    S('Greek Festival of Sydney', 'association', 'https://greekfestivalofsydney.com.au/', 'Sydney', ['https://greekfestivalofsydney.com.au/program'], { each: /\/program\/event\/[^/]+\/?$/ }),
  ],
  houston: [
    S('The Original Greek Festival', 'association', 'https://www.greekfestival.org/', '3511 Yoakum Blvd, Houston', ['https://www.greekfestival.org/pages/attending'], { fair: true }),
  ],
  'st-louis': [
    S('St. Louis Greek Festival', 'association', 'https://www.stlgreekfest.com/', '1755 Des Peres Road, Des Peres', ['https://www.stlgreekfest.com/'], { fair: true }),
  ],
};
export const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
/** The map gives these places the website of somebody else: a museum in San Jose has the one of the museum in Chicago. */
const WRONG = new Map([['node/368174453', 'nationalhellenicmuseum.org'], ['way/67091519', 'all-saints.ca'], ['way/78188381', 'stbarnabascommunity.wordpress.com']]);
/** The places of the map with these sites added: a listed place without a website gets it, the others join the list. */
export function withSites(list, city) {
  const out = list.map(p => (WRONG.get(p.id) === hostOf(p.web) ? { ...p, web: '', status: undefined, events: undefined } : { ...p })); for (const s of SITES[city] || []) {
    const same = out.filter(p => p.web && [hostOf(s.web), s.was].includes(hostOf(p.web))); if (same.length) { if (s.moved || s.was) for (const p of same) p.web = s.web; continue; } const known = out.find(p => !p.web && norm(p.name) === norm(s.name));
    if (known) { known.web = s.web; if (!known.address) known.address = s.address; } else out.push({ id: 'site/' + hostOf(s.web), name: s.name, el: '', kind: s.kind, lat: null, lon: null, web: s.web, phone: '', address: s.address, social: [] });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
export const siteOf = (city, web) => (SITES[city] || []).find(s => hostOf(s.web) === hostOf(web)) || {};
/** Day schools publish the calendar of their own pupils: exam weeks, dress-down days, half terms. Their dates are not for the community. */
export const PUPILS = new Set(['hccs-nys.org', 'stcypriansprimaryacademy.co.uk']);
