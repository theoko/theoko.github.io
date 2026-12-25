// The card for a draw: a name, an order, teams, or who gives a present to whom. pick.js reads the question and draws.
import { h, fill } from '../assets/lib/dom.js';
import { apart, names, santa, shuffled, teams } from './pick.js';
import { tongue } from './tongue.js';

export function pickCard({ say, big, note, strong }) {
  const button = (text, onclick) => h('button', { class: 'linkish', type: 'button', onclick }, text);
  return {
    pick: q => {
      const { t } = tongue(q.el), out = h('div', { 'aria-live': 'polite' }), word = say(), field = !q.names.length && h('textarea', { rows: 5, placeholder: t('Anna, Nikos, Maria', 'Άννα, Νίκος, Μαρία'), 'aria-label': t('The names, with commas or one on each line', 'Τα ονόματα, με κόμματα ή ένα σε κάθε γραμμή') });
      const parts = q.ask === 'teams' && field && h('input', { type: 'number', min: 2, max: 50, value: q.n, 'aria-label': t('How many teams', 'Πόσες ομάδες') }), least = q.ask === 'santa' ? 3 : 2;
      const presents = l => {
        const who = say(), row = santa(l).map(([a, b]) => { const own = button(a, () => { fill(own, t(`${a}, seen`, `${a}, το είδε`)); fill(who, t(`${a} gives a present to `, `${a}, παίρνεις δώρο για: `), strong(b), '. ', button(t('Hide it', 'Κρύψε το'), () => fill(who))); }); return own; });
        return [h('div', { class: 'acts' }, row), who];
      };
      const go = () => {
        const l = field ? apart(names(field.value)) : q.names, n = parts ? Math.floor(+parts.value) || 2 : q.n; fill(word); if (l.length < least || (q.ask === 'teams' && n > l.length)) { fill(out); fill(word, l.length < least ? t(`Write at least ${least} names.`, `Γράψε τουλάχιστον ${least} ονόματα.`) : t('There are more teams than names.', 'Οι ομάδες είναι περισσότερες από τα ονόματα.')); return; }
        fill(out, q.ask === 'santa' ? presents(l) : q.ask === 'teams' ? teams(l, Math.max(2, n)).map((x, i) => say(strong(t(`Team ${i + 1}: `, `Ομάδα ${i + 1}: `)), x.join(', '))) : q.ask === 'order' ? shuffled(l).map((x, i) => say(`${i + 1}. ${x}`)) : big(shuffled(l).slice(0, Math.min(n, l.length)).join(', ')));
      };
      if (!field) go();
      const label = { one: t('DRAW', 'ΚΛΗΡΩΣΗ'), order: t('RANDOM ORDER', 'ΤΥΧΑΙΑ ΣΕΙΡΑ'), teams: t('TEAMS', 'ΟΜΑΔΕΣ'), santa: 'SECRET SANTA' }[q.ask], many = q.names.length;
      const ask = field ? t('Write the names, with commas or one on each line.', 'Γράψε τα ονόματα, με κόμματα ή ένα σε κάθε γραμμή.') : q.ask === 'santa' ? t('Each one presses their own name, reads it and hides it:', 'Ο καθένας πατάει το όνομά του, διαβάζει και το κρύβει:') : q.ask === 'one' ? (q.n > 1 ? t(`${q.n} out of ${many}:`, `${q.n} από ${many}:`) : t(`One out of ${many}:`, `Ένα από ${many}:`)) : t(`${many} by chance:`, `${many} στην τύχη:`);
      return [label, say(ask), field, parts && say(t('Teams: ', 'Ομάδες: '), parts), out, word, h('div', { class: 'acts' }, button(field ? t('Draw', 'Κλήρωση') : t('Again', 'Ξανά'), go)), q.ask === 'santa' && say(t('Everybody buys a present for one other person and does not say for whom. Nobody draws themselves. When the page is loaded again, there is a new draw.', 'Ο καθένας παίρνει δώρο για έναν άλλον και δεν λέει για ποιον. Κανείς δεν τραβάει τον εαυτό του. Αν η σελίδα φορτώσει ξανά, γίνεται νέα κλήρωση.')), note(t('Drawn in your browser, with every outcome as likely as the others.', 'Η κλήρωση γίνεται στον browser σου, και όλα τα αποτελέσματα έχουν την ίδια πιθανότητα.'))];
    },
  };
}
