// When the banks of Greece are open. No DOM and no network.
// The hours are those that the members of the Hellenic Bank Association keep since 2 May 2019. Alpha Bank publishes the same ones, with the hours of its counters. Read on 2026-12-24.
import { here } from './dayoff.js';
import { fold } from './figures.js';
import { holidays, weekday } from './lands.js';
import { plus } from './days.js';
import { named } from './calendar.js';

const FROM = ['Alpha Bank', 'https://www.alpha.gr/en/retail/Support-Center/banking-hours'];
const BANK = /(?<![\p{L}])(?:banks?|τραπεζ(?:α|ασ|εσ|ων))(?![\p{L}])/u, WHEN = /(?<![\p{L}])(?:hours?|open|opens|opening|close|closed|closes|closing|ωρα|ωρεσ|ωραριο|ωραρια|ανοιχτ(?:η|εσ|α)|ανοικτ(?:η|εσ|α)|κλειστ(?:η|εσ|α)|ανοιγουν|ανοιγει|κλεινουν|κλεινει|λειτουργουν|δουλευουν)(?![\p{L}])/u;
const FILL = new Set('what are is the do does at when until till time times in greece greek athens working business now today tomorrow on τι ποιο ποιεσ ποτε ειναι το η οι των τησ στην στισ στα ελλαδα ελλαδασ ελληνικεσ ελληνικων μεχρι ωσ απο πια τωρα σημερα αυριο κοινου συναλλαγων συναλλαγεσ λειτουργιασ για εχουν εχει θα δευτερα τριτη τεταρτη πεμπτη παρασκευη σαββατο κυριακη καθημερινεσ το σαββατοκυριακο saturday sunday monday friday weekend saturdays sundays'.split(' '));

/** The answer to "τι ώρα κλείνουν οι τράπεζες", in the shape of basics.js, or null. In English only when the question names Greece or comes from there, because the hours differ from country to country. */
export function bankHours(text, today, home = here()) {
  const s = fold(String(text)).replace(/[?;!.,\u037e]+/g, ' ').replace(/\s+/g, ' ').trim(), el = /[α-ω]/.test(s); if (s.length > 90 || !BANK.test(s) || (!el && home !== 'GR' && !/greece|greek|athens/.test(s))) return null;
  // What is left has to be a day: "τράπεζες 24 Δεκεμβρίου".
  const more = s.split(' ').filter(w => !BANK.test(w) && !WHEN.test(w) && !FILL.has(w)).join(' '), date = more && named(more, { today, el: true })?.date; if (more ? !date : !WHEN.test(s)) return null;
  const t = (en, gr) => (el ? gr : en), day = date || (/αυριο|tomorrow/.test(s) ? plus(today, 1) : /σημερα|τωρα|today|now/.test(s) ? today : ''), off = day && holidays('GR', +day.slice(0, 4)).find(h => h.date === day), closed = off || (day && weekday(day) % 6 === 0);
  const name = day && new Date(day + 'T00:00Z').toLocaleDateString(el ? 'el-GR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }), hours = t('8:00 to 14:00', '8:00 έως 14:00');
  return { el, label: t('GOOD TO KNOW', 'ΧΡΗΣΙΜΟ'), ask: t('Banks in Greece', 'Τράπεζες στην Ελλάδα') + (name ? `, ${name}` : ''), answer: closed ? t('Closed', 'Κλειστές') : day ? hours : t('8:00 to 14:00, Monday to Friday', '8:00 έως 14:00, Δευτέρα με Παρασκευή'),
    lines: [off && `${t(off.en, off.el)}.`, closed && t(`On working days they are open from ${hours}.`, `Τις εργάσιμες είναι ανοιχτές ${hours}.`), t('Closed on Saturdays, Sundays and public holidays. Many branches serve at the counter only for a part of these hours or by appointment, and a few keep hours of their own.', 'Κλειστές Σάββατο, Κυριακή και αργίες. Πολλά καταστήματα εξυπηρετούν στο ταμείο μόνο ένα μέρος αυτών των ωρών ή με ραντεβού, και λίγα έχουν δικό τους ωράριο.')].filter(Boolean), source: FROM };
}
