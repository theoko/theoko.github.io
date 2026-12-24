// World records in athletics: who holds it, the mark, and since when. No DOM and no network.
// Read on 2026-12-24 on Wikipedia's list of world records in athletics. The records of 2026 were compared with the notices of World Athletics that they are ratified, except the 110 m hurdles, for which none was found.
import { nameOf } from './clubs.js';
import { fold } from './figures.js';

export const READ = '2026-12-24';
const FROM = ['Wikipedia', 'https://en.wikipedia.org/wiki/List_of_world_records_in_athletics'], M = '(?:m|metres?|meters?|metre|meter|μ|μετρα|μετρων)', K = '(?:km|kilometres?|kilometers?|k|χλμ|χιλιομετρα|χιλιομετρων)';
const DASH = `(?:(?:dash|sprint|race|run|final|δρομοσ|δρομου|δρομο|αγωνισμα)(?: )?)?`, run = n => `${n} ?${M}(?: ${DASH})?`;
/** key: [names in a folded search, English, Greek, unit, men, women]. A record is [mark, name, country, day]; a country that is gone stands as [English, Greek]. `note` belongs to the one before it. */
const GDR = ['East Germany', 'Ανατολική Γερμανία'], USSR = ['Soviet Union', 'Σοβιετική Ένωση'], TCH = ['Czechoslovakia', 'Τσεχοσλοβακία'];
export const EVENTS = {
  100: [run(100), '100 metres', '100 μέτρα', 's', ['9.58', 'Usain Bolt', 'JM', '2009-08-16'], ['10.49', 'Florence Griffith Joyner', 'US', '1988-07-16']],
  200: [run(200), '200 metres', '200 μέτρα', 's', ['19.19', 'Usain Bolt', 'JM', '2009-08-20'], ['21.34', 'Florence Griffith Joyner', 'US', '1988-09-29']],
  400: [run(400), '400 metres', '400 μέτρα', 's', ['43.03', 'Wayde van Niekerk', 'ZA', '2016-08-14'], ['47.60', 'Marita Koch', GDR, '1985-10-06']],
  800: [run(800), '800 metres', '800 μέτρα', '', ['1:40.91', 'David Rudisha', 'KE', '2012-08-09'], ['1:53.28', 'Jarmila Kratochvílová', TCH, '1983-07-26']],
  1500: [run('1[.,]?500'), '1500 metres', '1.500 μέτρα', '', ['3:26.00', 'Hicham El Guerrouj', 'MA', '1998-07-14'], ['3:48.68', 'Faith Kipyegon', 'KE', '2025-07-05']],
  mile: ['(?:the |1 |one |το |ενα )?(?:mile|μιλι|μιλιου)(?: run)?', 'The mile', 'Μίλι', '', ['3:42.66', 'Josh Kerr', 'GB', '2026-07-18'], ['4:06.91', 'Faith Kipyegon', 'KE', '2025-06-26']],
  5000: [`${run('5[.,]?000')}|5 ?${K}`, '5000 metres', '5.000 μέτρα', '', ['12:35.36', 'Joshua Cheptegei', 'UG', '2020-08-14'], ['13:58.06', 'Beatrice Chebet', 'KE', '2025-07-05']],
  10000: [`${run('10[.,]?000')}|10 ?${K}`, '10,000 metres', '10.000 μέτρα', '', ['26:11.00', 'Joshua Cheptegei', 'UG', '2020-10-07'], ['28:54.14', 'Beatrice Chebet', 'KE', '2024-05-25']],
  half: ['half[ -]?marathon|ημιμαραθωνι(?:οσ|ου|ο)', 'Half marathon', 'Ημιμαραθώνιος', '', ['56:51', 'Yomif Kejelcha', 'ET', '2026-08-23'], ['1:02:52', 'Letesenbet Gidey', 'ET', '2021-10-24']],
  marathon: ['marathon|μαραθωνι(?:οσ|ου|ο)', 'Marathon', 'Μαραθώνιος', '', ['1:59:30', 'Sabastian Sawe', 'KE', '2026-04-26'], ['2:09:56', 'Ruth Chepng’etich', 'KE', '2024-10-13']],
  hurdles: [`1[01]0 ?${M} (?:hurdles|(?:με )?εμποδια|(?:με )?εμποδιων)|(?:short |sprint )?hurdles`, '110 and 100 metres hurdles', '110 και 100 μέτρα με εμπόδια', 's', ['12.75', 'Ja’Kobe Tharp', 'US', '2026-06-10'], ['12.09', 'Masai Russell', 'US', '2026-08-27']],
  hurdles400: [`400 ?${M} (?:hurdles|(?:με )?εμποδια|(?:με )?εμποδιων)`, '400 metres hurdles', '400 μέτρα με εμπόδια', 's', ['45.80', 'Alison dos Santos', 'BR', '2026-08-27'], ['50.37', 'Sydney McLaughlin-Levrone', 'US', '2024-08-08']],
  steeple: [`(?:3[.,]?000 ?${M} )?(?:steeplechase|στιπλ)`, '3000 metres steeplechase', '3.000 μέτρα στιπλ', '', ['7:52.11', 'Lamecha Girma', 'ET', '2023-06-09'], ['8:44.32', 'Beatrice Chepkoech', 'KE', '2018-07-20']],
  high: ['high jump|αλμα εισ υψοσ|αλματοσ εισ υψοσ|υψοσ', 'High jump', 'Άλμα εις ύψος', 'm', ['2.45', 'Javier Sotomayor', 'CU', '1993-07-27'], ['2.10', 'Yaroslava Mahuchikh', 'UA', '2024-07-07']],
  pole: ['pole vault|(?:αλμα )?επι κοντω', 'Pole vault', 'Άλμα επί κοντώ', 'm', ['6.31', 'Armand Duplantis', 'SE', '2026-03-12'], ['5.06', 'Yelena Isinbayeva', 'RU', '2009-08-28']],
  long: ['long jump|αλμα εισ μηκοσ|αλματοσ εισ μηκοσ|μηκοσ', 'Long jump', 'Άλμα εις μήκος', 'm', ['8.95', 'Mike Powell', 'US', '1991-08-30'], ['7.52', 'Galina Chistyakova', USSR, '1988-06-11']],
  triple: ['triple jump|(?:αλμα )?τριπλουν', 'Triple jump', 'Άλμα τριπλούν', 'm', ['18.29', 'Jonathan Edwards', 'GB', '1995-08-07'], ['15.74', 'Yulimar Rojas', 'VE', '2022-03-20']],
  shot: ['shot ?put|σφαιροβολια(?:σ)?|σφαιρα', 'Shot put', 'Σφαιροβολία', 'm', ['23.56', 'Ryan Crouser', 'US', '2023-05-27'], ['22.63', 'Natalya Lisovskaya', USSR, '1987-06-07']],
  discus: ['discus(?: throw)?|δισκοβολια(?:σ)?|δισκοσ|δισκο', 'Discus', 'Δισκοβολία', 'm', ['75.56', 'Mykolas Alekna', 'LT', '2025-04-13'], ['76.80', 'Gabriele Reinsch', GDR, '1988-07-09']],
  hammer: ['hammer(?: throw)?|σφυροβολια(?:σ)?|σφυρα', 'Hammer throw', 'Σφυροβολία', 'm', ['86.74', 'Yuriy Sedykh', USSR, '1986-08-30'], ['82.98', 'Anita Włodarczyk', 'PL', '2016-08-28']],
  javelin: ['javelin(?: throw)?|ακοντισμο(?:σ|υ)?|ακοντιο', 'Javelin', 'Ακοντισμός', 'm', ['98.48', 'Jan Železný', 'CZ', '1996-05-25'], ['72.28', 'Barbora Špotáková', 'CZ', '2008-09-13']],
  relay: [`4 ?(?:x|×|χ|επι) ?100(?: ?${M})?(?: relay| σκυταλοδρομια)?|(?:sprint )?relay|σκυταλοδρομια(?:σ)?`, '4 × 100 metres relay', 'Σκυταλοδρομία 4 × 100 μέτρα', 's', ['36.84', ['Jamaica', 'Τζαμάικα'], '', '2012-08-11'], ['40.82', ['United States', 'Ηνωμένες Πολιτείες'], '', '2012-08-10']],
  relay400: [`4 ?(?:x|×|χ|επι) ?400(?: ?${M})?(?: relay| σκυταλοδρομια)?`, '4 × 400 metres relay', 'Σκυταλοδρομία 4 × 400 μέτρα', '', ['2:54.29', ['United States', 'Ηνωμένες Πολιτείες'], '', '1993-08-22'], ['3:15.17', USSR, '', '1988-10-01']],
  combined: ['decathlon|heptathlon|δεκαθλ(?:ο|ου)|επταθλ(?:ο|ου)', 'Decathlon and heptathlon', 'Δέκαθλο και έπταθλο', 'p', ['9126', 'Kevin Mayer', 'FR', '2018-09-16'], ['7291', 'Jackie Joyner-Kersee', 'US', '1988-09-24']],
};
const NAMES = Object.entries(EVENTS).map(([k, r]) => [k, new RegExp(`^(?:the |στα |στο |στην |στη |στον |του |τησ |των |τα |το |η |ο |in |for |of )*(?:${r[0]})$`, 'u')]);
const ASKS = /(?<![\p{L}])(?:world records?|wr|(?:το )?παγκοσμι(?:ο|α|ου) ρεκορ|ρεκορ (?:του )?κοσμου)(?![\p{L}])/u, FAST = /^(?:(?:who|what) (?:is|was|ran|'s) )?(?:the )?fastest (.+?)(?: (?:ever|time|run|in history|of all time|in the world|record))*$|^(?:(?:ποιοσ|ποια|ποιο) (?:ειναι |εχει )?)?(?:ο |η |το |τα )?(?:γρηγοροτερ(?:οσ|η|ο|α)|ταχυτερ(?:οσ|η|ο|α)) (.+?)(?: (?:ποτε|στον κοσμο|του κοσμου|στην ιστορια))*$/;
const WOMEN = /(?<![\p{L}])(?:women'?s?|woman|womens|female|ladies|γυναικων|γυναικεσ|γυναικα|γυναικειο)(?![\p{L}])/u, MEN = /(?<![\p{L}])(?:men'?s?|man|mens|male|ανδρων|αντρων|ανδρεσ|αντρεσ|ανδρασ|αντρασ|ανθρωποσ|human|person|runner|sprinter|δρομεασ)(?![\p{L}])/u;

/** "world record 100m", "παγκόσμιο ρεκόρ μαραθωνίου γυναικών", "fastest man in the world" -> { el, label, ask, answer, lines, source } as in basics.js, or null. */
export function athletics(text) {
  let s = fold(String(text)).replace(/[’`]/g, "'").replace(/[?;!,"“”«»()\u037e]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 6 || s.length > 100) return null;
  const el = /[α-ω]/.test(s), women = WOMEN.test(s); let key = '', m;
  const event = x => NAMES.find(([, re]) => re.test(x.replace(/\s+/g, ' ').trim()))?.[0] || '';
  if (ASKS.test(s)) {
    s = s.replace(ASKS, ' ').replace(WOMEN, ' ').replace(MEN, ' ').replace(/(?<![\p{L}\d])(?:who|what|which|holds?|has|have|set|broke|is|are|the|current|latest|outdoor|track|athletics|running|time|for|in|of|ποιοσ|ποια|ποιο|ποσο|κατεχει|εχει|εκανε|κρατα|κραταει|ειναι|τρεχον|στιβοσ|στιβου|στιβο)(?![\p{L}\d])/gu, ' '); key = event(s);
  } else if ((m = FAST.exec(s))) { const x = (m[1] || m[2]).replace(/ (?:in the world|alive|on earth|στον κοσμο|του κοσμου|in history|ever)/g, ' ').trim(); key = /^(?:man|woman|human|person|runner|sprinter|ανθρωποσ|ανδρασ|αντρασ|γυναικα|δρομεασ)(?: runner)?$/.test(x) ? '100' : event(x.replace(WOMEN, ' ').replace(MEN, ' ')); }
  if (!key) return null; const [, en, gr, unit, him, her] = EVENTS[key], t = (a, b) => (el ? b : a), i = el ? 1 : 0;
  const mark = v => { const x = unit === 'p' ? (+v).toLocaleString(el ? 'el-GR' : 'en-GB') : el ? v.replace('.', ',') : v; return x + { s: t(' s', ' δευτ.'), m: t(' m', ' μ.'), p: t(' points', ' βαθμοί'), '': '' }[unit]; };
  const who = ([, name, land]) => [Array.isArray(name) ? name[i] : name, Array.isArray(land) ? land[i] : land && nameOf(land, el)].filter(Boolean).join(', '), day = d => new Date(d + 'T00:00Z').toLocaleDateString(el ? 'el-GR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const first = women ? her : him, line = (r, w) => `${w}: ${mark(r[0])}, ${who(r)}, ${day(r[3])}.`;
  return { el, label: t('RECORD', 'ΡΕΚΟΡ'), ask: `${t('World record', 'Παγκόσμιο ρεκόρ')}: ${el ? gr : en}`, answer: `${mark(first[0])}, ${Array.isArray(first[1]) ? first[1][i] : first[1]}`, lines: [...(women ? [line(her, t('Women', 'Γυναίκες')), line(him, t('Men', 'Άνδρες'))] : [line(him, t('Men', 'Άνδρες')), line(her, t('Women', 'Γυναίκες'))]), t('As the list stood on 24 December 2026.', 'Όπως ήταν ο κατάλογος στις 24 Δεκεμβρίου 2026.')], source: FROM };
}
