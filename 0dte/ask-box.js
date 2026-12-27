// The field on the backtest page that takes plain words. It sets the form, runs the test and answers from its results. What the words mean and what the results say is in ask.js.
import { $, $$, h, fill } from '../assets/lib/dom.js';
import { changed, missed, needs, reply, wish } from './ask.js';
import { DRY } from './ask-more.js';
import { DEFAULTS, nyParts } from './engine.js';

const FIELDS = ['#direction', '#stop', '#target', '#mult', '#sizeUnit', '#cost', '#fill', '#maxOrb', '#orbUnit', '#chop', '#span', '#gap', '#before', '#trend', '#pace'], CHECKS = ['#dirgex', '#skipnews'], SAFE = ['rule', 'file', 'other', ...DRY];
/** Where the answer can be seen in full: what the button says. */
const SEE = { habits: ['See what the days do', 'Δες τι κάνουν οι ημέρες'], trades: ['See every trade', 'Δες όλες τις συναλλαγές'], news: ['See the news days', 'Δες τις ημέρες ειδήσεων'], before: ['See what came before', 'Δες τι είχε προηγηθεί'], runs: ['See how bad it can get', 'Δες πόσο άσχημα μπορεί να πάει'], options: ['See these trades with an option', 'Δες τις συναλλαγές με option'], exits: ['See every stop and target', 'Δες όλα τα στοπ και τους στόχους'], luck: ['See the luck check', 'Δες τον έλεγχο τύχης'], chart: ['See that day bar by bar', 'Δες εκείνη την ημέρα'], overview: ['See the charts', 'Δες τα γραφήματα'], rules: ['How the rule works', 'Πώς δουλεύει ο κανόνας'], sweep: ['See other settings', 'Δες άλλες ρυθμίσεις'], legs: ['Price a trade with options', 'Υπολόγισε μια θέση με δικαιώματα'], moves: ['See the expected move', 'Δες την αναμενόμενη κίνηση'], gamma: ['See the gamma of today', 'Δες το σημερινό gamma'], live: ['Open the live session', 'Άνοιξε τη σημερινή συνεδρίαση'], file: ['Open your own file', 'Άνοιξε δικό σου αρχείο'] };
let page = null, turn = 0; const touch = () => matchMedia('(hover:none)').matches;

/** What a field of the form holds. Where that is no number, it is the one that counts in its place. */
const holds = id => ($(id).validity.valid ? $(id).value : `${page.num(id) ?? ''}`);
const taken = () => ({ source: $('#source').value, fields: FIELDS.map(holds), checks: CHECKS.map(id => $(id).checked) }), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Another market brings its own units with it, so it goes first and the fields after it. */
const market = v => { if ($('#source').value !== v) { $('#source').value = v; $('#source').onchange(); } };
const giveBack = x => { market(x.source); FIELDS.forEach((id, i) => { $(id).value = x.fields[i]; }); CHECKS.forEach((id, i) => { $(id).checked = x.checks[i]; }); };
/** Writes what was asked for into the form, where it can be seen and changed by hand. */
function put(set) {
  if (set.market) market(set.market);
  const cash = $('#sizeUnit').value === 'cash', to = (id, v) => { if (v !== undefined) $(id).value = v; };
  if (set.preset) {
    const strict = set.preset === 'strict'; to('#direction', strict ? 'SHORT' : ''); to('#stop', DEFAULTS.stopPct * 100); to('#target', DEFAULTS.targetPct * 100); to('#maxOrb', strict ? (page.live() ? 0.5 : 30) : ''); to('#orbUnit', page.live() ? 'pct' : 'pts');
    to('#chop', strict && page.S.gexText ? 1 : ''); to('#fill', 'close'); if (!strict) { to('#mult', cash ? 10000 : 5); to('#cost', 5); } for (const id of CHECKS) $(id).checked = false; for (const id of ['#gap', '#before', '#trend', '#pace']) $(id).value = '';
  }
  to('#direction', set.direction); to('#stop', set.stop); to('#target', set.target); to('#cost', set.cost);
  if (set.size) { to('#sizeUnit', 'cash'); to('#mult', set.size); } if (set.cap) { to('#orbUnit', 'pct'); to('#maxOrb', set.cap); } if (set.news) $('#skipnews').checked = true;
  for (const [k, v] of Object.entries(set.prior || {})) { $(k === 'day' ? '#before' : `#${k}`).value = v; if (v) $('#priors').open = true; }
}
/** Answers one text. The answer of an older one that is still waiting for its prices is dropped. */
async function ask(text, again = false) {
  const field = $('#askText'), host = $('#heard'), { S } = page, mine = ++turn; field.value = text; if (!text.trim()) { fill(host); return field.focus(); }
  const w = wish(text, { stop: +holds('#stop'), target: +holds('#target'), size: $('#sizeUnit').value === 'cash' ? +holds('#mult') : null }), el = w ? w.el : /[α-ω]/i.test(text), L = (en, gr) => (el ? gr : en), say = (...x) => { host.lang = el ? 'el' : 'en'; fill(host, h('div', { class: 'stack' }, x)); };
  if (!w) return say(h('p', {}, L('These words say neither a setting nor a question about the results.', 'Αυτές οι λέξεις δεν λένε ούτε μια ρύθμιση ούτε μια ερώτηση για τα αποτελέσματα.')), h('p', { class: 'muted' }, L('Name a stop, a target, a side, a size, a weekday, a year or a day, or ask how often the rule won, how bad it got or whether it was luck.', 'Γράψε ένα στοπ, έναν στόχο, μια πλευρά, ένα ποσό, μια ημέρα της εβδομάδας, μια χρονιά ή μια ημερομηνία, ή ρώτησε πόσο συχνά κέρδισε ο κανόνας, πόσο άσχημα πήγε ή αν ήταν τύχη.')));
  const old = taken(), rows = S.results, key = S.key, today = nyParts(Date.now()).date; put(w.set);
  const far = page.live() && needs(w, today, S.days?.size && S.live ? [...S.days.keys()][0] : null); if (far > +$('#span').value) $('#span').value = w.far = far;
  const moved = !same(old, taken()), dry = !moved && SAFE.includes(w.ask);
  if (!dry && (moved || again || !rows || S.lost)) { say(h('p', { class: 'row' }, h('span', { class: 'spin' }), h('span', {}, L('Working it out', 'Το υπολογίζω')))); await page.run(); if (mine !== turn) return; }
  if (touch()) field.blur(); // the keyboard of a phone would lie over the answer
  const undo = moved && h('button', { class: 'btn', type: 'button', onclick: () => { turn++; giveBack(old); fill(host); field.value = ''; if (!touch()) field.focus(); page.run(); } }, L('Undo the change', 'Αναίρεση της αλλαγής'));
  if (S.lost && !dry) return say(h('p', {}, L('No prices came, so there is no answer yet.', 'Δεν ήρθαν τιμές, άρα δεν υπάρχει ακόμα απάντηση.')), undo && h('div', { class: 'row' }, undo));
  const longer = w.changes || w.back || w.period || w.date ? null : () => { $('#span').value = '1826'; ask(text, true); };
  const r = reply(w, S.results || [], { cfg: S.cfg || page.config(), before: moved && S.key === key ? rows : null, days: S.days, today, step: S.step || 5, run: page.test }), [lead, ...more] = r.lines, set = moved && changed(w), told = [set && L(`Now set: ${set}.`, `Μπήκε: ${set}.`), missed(w)].filter(Boolean).join(' ');
  say(told && h('p', { class: 'muted small' }, told), h('p', { class: 'h3' }, lead), more.length > 0 && h('div', { class: 'told' }, more.map(x => h('p', {}, x))), (r.go || undo || r.few) && h('div', { class: 'row' }, r.few && longer && page.live() && $('#span').value !== '1826' && h('button', { class: 'btn', type: 'button', onclick: longer }, L('Count 5 years instead', 'Μέτρα 5 χρόνια')), r.go && h('button', { class: 'btn', type: 'button', onclick: () => page.show(r.go, r.day) }, SEE[r.go][el ? 1 : 0]), undo));
}
/** `x` is what the page lends: its state S, config(), num(field), live(), run(), and show(view, day), which opens a part of the results. */
export function setup(x) { page = x; $('#askForm').onsubmit = e => { e.preventDefault(); ask($('#askText').value); }; for (const b of $$('#askTips button')) b.onclick = () => ask(b.textContent); }
