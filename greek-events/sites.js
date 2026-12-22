// Organizers that OpenStreetMap does not list, or lists without a website. Each address is the organizer's own site. `pages` are read first, before the ones the home page links to.
import { norm } from './extract.js';
const S = (name, kind, web, address = '', pages = []) => ({ name, kind, web, address, pages });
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
    S('Federation of Hellenic Societies of Greater New York', 'association', 'https://www.hellenicsocieties.org/', 'Astoria'),
    S('Federation of Cypriot American Organizations', 'association', 'https://www.fcaousa.org/', 'Astoria', ['https://www.fcaousa.org/events']),
  ],
  toronto: [
    S('Greek Community Of Toronto', 'association', 'https://greekcommunity.org/', 'Toronto', ['https://members.greekcommunity.org/events/calendar-widget/']),
    S('All Saints Greek Orthodox Church', 'church', 'http://www.all-saints.ca/', 'Toronto'),
    S('Greek Orthodox Cathedral Annunciation Of The Virgin Mary Church', 'church', 'http://www.panagia.ca/', 'Toronto'),
    S('Sts. Constantine & Helen Greek Orthodox Church', 'church', 'http://www.stsconstantineandhelen.com/', 'Toronto'),
    S("St. George's Greek Orthodox Church", 'church', 'http://www.stgeorgestoronto.org/', 'Toronto'),
    S('Hellenic Home for The Aged', 'association', 'http://www.hellenichome.org/', 'Toronto'),
    S('Hellenic Heritage Foundation', 'association', 'https://hhf.ca/', 'Toronto'),
  ],
  montreal: [S('Hellenic Community of Greater Montreal', 'association', 'https://hcgm.org/', 'Montreal', ['https://hcgm.org/category/event/', 'https://hcgm.org/latest-news/'])],
  london: [
    S('The Hellenic Centre', 'venue', 'https://helleniccentre.org/', 'Paddington Street, Marylebone', ['https://helleniccentre.org/events-culture/', 'https://helleniccentre.org/events/our-programme/', 'https://helleniccentre.org/events/member-society-events/']),
    S('National Federation of Cypriots in the UK', 'association', 'https://cypriotfederation.org.uk/', 'Britannia Road, North Finchley', ['https://cypriotfederation.org.uk/events-calendar/list/']),
    S('Greek Orthodox Church of St Panteleimon', 'church', 'https://st-panteleimon.org/', 'Harrow'),
    S('Theatro Technis', 'venue', 'https://www.theatrotechnis.com/', 'Crowndale Road, Camden', ['https://www.theatrotechnis.com/whatson']),
  ],
  melbourne: [
    S('Greek Community of Melbourne', 'association', 'https://www.greekcommunity.com.au/', 'Lonsdale Street, Melbourne', ['https://www.greekcommunity.com.au/events/ics-calendar/', 'https://www.greekcommunity.com.au/events/future-events']),
    S('Greek Film Festival', 'association', 'https://greekfilmfestival.com.au/', 'Melbourne'),
    S('Parish of Saint Haralambos', 'church', 'https://stharalambos.org.au/', 'Templestowe'),
  ],
  sydney: [
    S('Parish of Saint Spyridon', 'church', 'https://stspyridon.org.au/', 'Gardeners Road, Kingsford', ['https://stspyridon.org.au/events']),
    S('Parish of All Saints', 'church', 'https://www.allsaints.com.au/', 'Belmore'),
  ],
};
export const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
/** The places of the map with these sites added: a listed place without a website gets it, the others join the list. */
export function withSites(list, city) {
  const out = list.map(p => ({ ...p })); for (const s of SITES[city] || []) {
    if (out.some(p => p.web && hostOf(p.web) === hostOf(s.web))) continue; const known = out.find(p => !p.web && norm(p.name) === norm(s.name));
    if (known) { known.web = s.web; if (!known.address) known.address = s.address; } else out.push({ id: 'site/' + hostOf(s.web), name: s.name, el: '', kind: s.kind, lat: null, lon: null, web: s.web, phone: '', address: s.address, social: [] });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
export const firstPages = (city, web) => (SITES[city] || []).find(s => hostOf(s.web) === hostOf(web))?.pages || [];
