// "Flag of Japan", "greek flag", "τι χρώματα έχει η σημαία της Ιταλίας": the flag of a country, with what Wikipedia says about it. The reader has no DOM, and the card gets its functions from cards.js.
import { fold } from './figures.js'; import { codeOf, nameOf } from './clubs.js'; import { LANDS, land } from './prize-lands.js';

const THE = '(?:the |a )?', X = '(?<x>.{2,40}?)', FLAG = '(?:national )?flag', SIMEA = '(?:εθνικη )?σημαια';
const FORMS = [`(?:what does |show me |picture of |image of )?${THE}${FLAG} of ${X}(?: look like)?`, `(?:what does |show me )?${THE}${X}(?:'s?)? ${FLAG}(?: look like| colou?rs)?`, `(?:what |which )?(?:are the )?colou?rs (?:are |of |in |on |are on |are in )*${THE}${FLAG} of ${X}`, `(?:what |which )?(?:are the )?colou?rs (?:are |of |in |on |are on |are in )*${THE}${X}(?:'s?)? ${FLAG}`, `what colou?rs does ${THE}${FLAG} of ${X} have`,
  `(?:(?:τι|ποια) χρωματα (?:εχει|ειναι) |πωσ ειναι |ποια ειναι |χρωματα )?(?:η |τησ )?${SIMEA} (?:τησ |του |των |απο |στ(?:η|ην|ον?) )?${X}`, `(?:πωσ ειναι |ποια ειναι |(?:τι|ποια) χρωματα εχει )?(?:η )?${X} ${SIMEA}`].map(s => new RegExp(`^${s}$`, 'u'));
/** The letters of a country from its name or from the word for its people: "Japan", "της Ιαπωνίας", "greek", "ελληνική". */
const country = s => codeOf(s) || (land(s) ? codeOf(LANDS[land(s)].en.replace(/ and .*/, '')) : '');
/** { code, el } for a search about the flag of a country, or null. */
export function flag(query) {
  const f = fold(String(query).normalize('NFC')).replace(/’/g, "'").replace(/[?;.!,\u037e]+$/u, '').replace(/\s+/g, ' ').trim(); if (f.length > 90 || !/flag|σημαια/.test(f) || /scotland|wales|northern ireland|england|scottish|welsh|english|σκωτ|ουαλι|αγγλ/.test(f)) return null;
  for (const re of FORMS) { const x = re.exec(f)?.groups.x, code = x && country(x.trim()); if (code) return { code, el: /[α-ω]/.test(f) }; } return null;
}
const api = (lang, o) => `https://${lang}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', ...o });
/** The page about the flag has the name of the country with an article or without one, so both are asked for. */
export const flagUrl = code => api('en', { titles: `Flag of ${nameOf(code)}|Flag of the ${nameOf(code)}`, prop: 'pageimages|extracts|langlinks', piprop: 'thumbnail|name', pithumbsize: '480', exintro: '1', explaintext: '1', exsentences: '2', lllang: 'el' });
export const greekUrl = title => api('el', { titles: title, prop: 'extracts', exintro: '1', explaintext: '1', exsentences: '2' });
/** { title, src, file, about, greek } from the answer of Wikipedia, or null when the page has no picture of a flag. */
export function flagIn(json) { const p = json?.query?.pages?.find(x => !x.missing && x.thumbnail?.source && /flag/i.test(x.pageimage || '')); return p ? { title: p.title, src: p.thumbnail.source, wide: p.thumbnail.width, high: p.thumbnail.height, file: p.pageimage, about: (p.extract || '').trim(), greek: p.langlinks?.[0]?.title || '' } : null; }

export const flagCard = ({ gone, say, big, note, link, h, fill, getJson }) => ({
  flag: (q, box) => {
    const t = (en, gr) => (q.el ? gr : en), body = h('div', { role: 'status' }, h('div', { class: 'in-say asks' }, t('Asking Wikipedia…', 'Ρωτάω τη Βικιπαίδεια…'))), page = (lang, title) => `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`; box.classList.add('sure');
    getJson(flagUrl(q.code), { timeout: 9000 }).then(async json => {
      const f = flagIn(json); if (!f) return gone(box); let about = f.about, lang = 'en', title = f.title; if (q.el && f.greek) { const p = await getJson(greekUrl(f.greek), { timeout: 9000 }).then(x => x?.query?.pages?.[0], () => null); if (p?.extract) [about, lang, title] = [p.extract.trim(), 'el', p.title]; }
      const wide = Math.min(f.wide, 240);
      fill(body, big(nameOf(q.code, q.el)), h('img', { class: 'in-flag', src: f.src, alt: t(`The flag of ${nameOf(q.code)}`, `Η σημαία: ${nameOf(q.code, true)}`), width: wide, height: Math.round(wide * f.high / f.wide), referrerpolicy: 'no-referrer', onerror: () => gone(box) }), about && h('div', { class: 'in-say', lang }, about),
        note(t('Text from ', 'Κείμενο από τη '), link(page(lang, title), t('Wikipedia', 'Βικιπαίδεια')), ' (CC BY-SA 4.0). ', link('https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.file), t('The picture and its license', 'Η εικόνα και η άδειά της')), '.'));
    }).catch(() => gone(box));
    return [t('FLAG', 'ΣΗΜΑΙΑ'), body];
  },
});
