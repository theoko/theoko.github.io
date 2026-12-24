// The Greek side of the results: for a search in Greek the names, the texts, the links and the overview come from the Greek Wikipedia, for every page that has one there. native.js has the rules, this file asks and draws.
import { h, fill, getJson, safeUrl } from '../assets/lib/dom.js';
import { MOST, askOpenings, askedFor, marked, openingsIn, overviewOf, passage } from './native.js';

const kept = new Map(), ext = { target: '_blank', rel: 'noopener' }; let queue = [], timer = 0;
/** All titles that are wanted at the same moment go into one question. */
function flush() {
  const l = queue; queue = []; timer = 0; for (let i = 0; i < l.length; i += MOST) { const part = l.slice(i, i + MOST), titles = part.map(x => x.t); getJson(askOpenings(titles), { timeout: 9000 }).then(j => { const m = openingsIn(j, titles); for (const x of part) x.ok(m.get(x.t) || null); }).catch(() => { for (const x of part) { kept.delete(x.t); x.ok(null); } }); }
}
/** The page with this title, or null when there is none and when Wikipedia does not answer: what stands there in English then stays. */
const page = t => { if (!kept.has(t)) kept.set(t, new Promise(ok => { queue.push({ t, ok }); timer ||= setTimeout(flush, 0); })); return kept.get(t); };
const inWiki = d => !!d.e && !d.note && !d.own;

/** For one search: rows() puts the Greek page in the place of the English one, panel() does it beside the results, overview() above them. `wait` holds back while a search is still being typed. */
export function native(query, { live = () => true, wait = 0 } = {}) {
  const asked = askedFor(query), ready = new Promise(ok => setTimeout(ok, wait)), pieces = s => marked(s, asked).map(([t, on]) => (on ? h('b', {}, t) : t)), of = d => ready.then(() => (live() ? page(d.e) : null)).then(p => (live() ? p : null));
  return {
    rows(list) {
      for (const [d, el] of list) if (inWiki(d)) of(d).then(p => {
        if (!p) return; const [a, other] = el.querySelectorAll('h2 a'), snip = el.querySelector('.snip'), at = el.querySelector('.url'); fill(at, 'el.wikipedia.org/wiki/' + p.t.replace(/ /g, '_')); a.href = safeUrl(p.url); a.lang = snip.lang = 'el'; fill(a, pieces(p.t)); fill(snip, pieces(passage(p.text, asked)));
        if (other) { other.lang = 'en'; other.href = d.url; fill(other, d.t); }
      });
    },
    panel(box, d) { if (inWiki(d)) of(d).then(p => { if (!p) return; const name = box.querySelector('h2'), lead = box.querySelector('.lead'), a = box.querySelector('.acts a'); name.lang = lead.lang = 'el'; box.dataset.el = '1'; fill(box.querySelector('.src span'), p.about || 'el.wikipedia.org'); fill(name, p.t); fill(lead, passage(p.text, [], 330)); a.href = safeUrl(p.url); }); return box; },
    /** picked: what the overview in English is made of. It stays when it begins with a note or has something from the files of the visitor. The notes are in English and stand among the results. */
    overview(el, picked) {
      const docs = [...new Set(picked.map(x => x.d))]; if (!inWiki(docs[0]) || docs.some(d => d.own)) return el; const box = h('div', {}, el), show = () => { el.style.visibility = ''; }; el.style.visibility = 'hidden'; setTimeout(show, wait + 1500);
      Promise.all(docs.filter(inWiki).slice(0, 4).map(of)).then(l => { const list = l[0] ? overviewOf(l.filter(Boolean), asked) : []; if (!live() || !list.length) return show(); fill(box, drawn(list, pieces)); }, show); return box;
    },
  };
}
function drawn(list, pieces) {
  const vis = list.slice(0, 4), rest = list.slice(4), src = [...new Set(list.map(x => x.p))], first = new Set(vis.map(x => x.p)), at = p => ({ href: safeUrl(p.url), ...ext }), say = l => l.map(x => [pieces(x.s), h('a', { class: 'ov-cite', title: x.p.t, ...at(x.p) }, src.indexOf(x.p) + 1), ' ']), source = p => h('a', { class: 'ov-src', ...at(p) }, `${src.indexOf(p) + 1} · ${p.t}`), extra = src.filter(p => !first.has(p)).map(source), more = rest.length > 0 && h('span', { hidden: true }, say(rest)); for (const e of extra) e.hidden = true;
  const btn = rest.length > 0 && h('button', { class: 'ov-deeper', type: 'button', 'aria-expanded': 'false', onclick: () => { const on = more.hidden; more.hidden = !on; for (const e of extra) e.hidden = !on; btn.setAttribute('aria-expanded', on); fill(btn, on ? 'λιγότερα ▴' : 'περισσότερα ▾'); } }, 'περισσότερα ▾');
  return h('div', { class: 'overview', lang: 'el' }, h('div', { class: 'ov-label' }, '✦ TEDDY OVERVIEW'), h('div', { class: 'ov-text' }, say(vis), more), h('div', { class: 'ov-sources' }, [...first].map(source), extra), btn, h('div', { class: 'ov-note' }, 'Λέξη προς λέξη από την ελληνική Βικιπαίδεια (', h('a', { href: 'https://creativecommons.org/licenses/by-sa/4.0/', ...ext }, 'CC BY-SA 4.0'), '), όπως είναι τώρα. Οι αριθμοί δείχνουν τη σελίδα κάθε πρότασης.'));
}
