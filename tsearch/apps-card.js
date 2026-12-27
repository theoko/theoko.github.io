// The card with what another app of this site answers. apps.js says which one to ask. The app reads the question itself, and without an answer there is no card.
import { h, fill, safeUrl } from '../assets/lib/dom.js';
import { cmd } from './cards.js';

const say = (...t) => h('div', { class: 'in-say' }, ...t), big = (...t) => h('div', { class: 'in-big' }, ...t), note = (...t) => h('div', { class: 'in-note' }, ...t), out = (url, t) => { const u = safeUrl(url); return u ? h('a', { href: u, target: '_blank', rel: 'noopener' }, t) : t; }, here = (href, t) => h('a', { href }, t);
/** The system of the visitor, for the commands. */
export const systemOf = ({ userAgentData: d, platform, userAgent } = navigator) => { const s = `${d?.platform || platform || ''} ${userAgent || ''}`; return /iphone|ipad|android/i.test(s) ? 'mac' : /win/i.test(s) ? 'win' : /linux/i.test(s) ? 'linux' : 'mac'; };
const NAME = { mac: 'macOS', win: 'Windows', linux: 'Ubuntu', fedora: 'Fedora', arch: 'Arch Linux' };

const ASK = {
  /** A command or a word of computers, from Dev Env AI. A word that has a page here is left to the page, and so are two that both have one. */
  async computers(q, { page, pair }) {
    const { job, work } = await import('../dev-env-ai/jobs.js'), j = job(q); if (!j || j.do === 'all' || (pair && j.do !== 'versus') || (j.do === 'what' && j.list.some(x => page(x.name))) || (j.do === 'versus' && j.list.every(x => page(x.name)))) return null;
    const os = j.on === 'any' ? 'linux' : j.on || systemOf(), w = work(j, os), { el } = j, L = (en, gr) => (el ? gr : en), told = w.parts.filter(p => p.text), steps = w.parts.filter(p => p.lines.length); if (!told.length && !steps.length) return null;
    const run = steps.some(p => p.lines.some(l => l.run != null)), few = steps.slice(0, 3), all = `../dev-env-ai/?ask=${encodeURIComponent(q)}`;
    // The lines of one part are copied together, and a sentence between them stands where it belongs.
    const lines = p => { const l = []; for (const x of p.lines) if (x.run != null && l.at(-1)?.run) l.at(-1).run.push(x.run); else l.push(x.run != null ? { run: [x.run] } : x); return l.map(x => (x.run ? cmd(x.run.join('\n'), el) : note(x.note, x.href && [' ', out(x.href, new URL(x.href).hostname.replace(/^www\./, ''))]))); };
    return { el, sure: run, body: [told.length ? L('From Dev Env AI', 'Από το Dev Env AI') : L('Commands', 'Εντολές υπολογιστή'), w.title && big(w.title), told.map(p => say(h('b', {}, p.title), ': ', p.text)), few.map((p, i) => [steps.length > 1 && say(!w.loose && `${i + 1}. `, p.title), lines(p)]), w.say.map(s => note(s)),
      note(run && L(`For ${NAME[os]}. Nothing runs until you paste it. `, `Για ${NAME[os]}. Τίποτα δεν τρέχει αν δεν το επικολλήσεις. `), w.from && [L('The manual: ', 'Οι οδηγίες: '), out(w.from[1], w.from[0]), '. '], here(all, told.length ? L('More in Dev Env AI', 'Περισσότερα στο Dev Env AI') : steps.length > 3 ? L(`All ${steps.length} parts in Dev Env AI`, `Και τα ${steps.length} μέρη στο Dev Env AI`) : L('The same in Dev Env AI, also for other systems', 'Το ίδιο στο Dev Env AI, και για άλλα συστήματα')))] };
  },
  /** Who trades a share, how fearful it is, and the words that filings use, from Stock Trends. What it only guesses stays there. */
  async shares(q) {
    const [{ answer }, { split }, { facts }] = await Promise.all([import('../stock-trends/ask.js'), import('../stock-trends/ask-page.js'), import('../stock-trends/sources.js')]), a = await answer(q, facts()); if (a.none || a.odd || a.go || a.lost) return null;
    const [first, rest] = split(a.say), parts = (a.parts || []).filter(p => p.lines?.length), n = parts.length > 1 ? 3 : 5, more = `../stock-trends/#ask=${encodeURIComponent(q)}`, what = l => (l.url ? out(l.url, l.name || l.text) : l.name || l.text), under = l => [l.name && l.text, l.note].filter(Boolean).join('. '), line = l => (l.t ? h('div', { class: 'fin' }, h('span', {}, l.t), h('span', {}, what(l)), h('span', { class: 'amt' }), h('span', { class: 'by' }, under(l))) : say(what(l), under(l) && ` · ${under(l)}`));
    return { sure: true, body: ['From Stock Trends', first.length > 60 ? say(h('b', {}, first)) : big(first), rest && say(rest), parts.slice(0, 3).map(p => [say(h('b', {}, p.name)), p.lines.slice(0, n).map(line)]), note((a.based || []).join(' '), ' ', here(more, 'All of it in Stock Trends'), a.term && (a.links || []).filter(([u]) => /^https:/.test(u)).map(([u, t]) => [' · ', out(u, t)]))] };
  },
};
/** Fills the box with the answer of an app and gives true, or takes the box away. page(name): whether a page here is called so. pair: only a comparison is wanted. */
export async function ask(box, app, q, { page, pair, live }) {
  const x = await ASK[app](q, { page, pair }).catch(() => null); if (!x || !live()) { box.remove(); return false; }
  if (x.el) box.lang = 'el'; fill(box, h('div', { class: 'ov-label' }, x.body[0]), x.body.slice(1)); if (x.sure) box.classList.add('sure'); box.hidden = false; return true;
}
