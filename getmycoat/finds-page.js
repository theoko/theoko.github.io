// The page of the lost and found: a form for what turned up, a search for who asks, and the lists of both. The rules are in finds.js.
import { h, fill, toast } from '../assets/lib/dom.js';
import { plain } from '../assets/lib/alike.js'; import { noted, tap } from './ask.js'; import { G, LANGS, fromPhone, maybeText } from './guest.js'; import { nightOf } from './nights.js'; import { period } from './tally.js';
import * as F from './finds.js'; import { printLabel } from './slip.js';

/** What is typed stays while the page is drawn again, for example in the other language. */
const form = {}, who = {}; let said = '';
export const ask = { q: '' };
const THINGS = ['Scarf', 'Hat', 'Gloves', 'Umbrella', 'Glasses', 'Keys', 'Phone', 'Wallet', 'Earring', 'Bag', 'Jacket'], COLOURS = ['Black', 'White', 'Grey', 'Blue', 'Red', 'Green', 'Brown', 'Beige', 'Pink', 'Gold', 'Silver'];
const named = w => { const r = F.read(w); return [...r.kinds.values(), ...r.looks.values()][0]; }, DAY = 864e5;

/** Takes the night out of what somebody says: "black scarf, on Saturday" is a black scarf and the date of that Saturday. The other words stay as they were typed. */
export function asked(text, now = Date.now(), american = false) {
  const p = period(plain(text).replace(/[,;?!]/g, ' ').replace(/\s+/g, ' ').trim(), now, american); if (!p || p.names.some(n => n[0] === 'all')) return { what: text.trim(), day: '' };
  let day = ''; for (let k = 0; k < (p.one ? 400 : 60); k++) { const d = nightOf(now - k * DAY); if (p.on(d)) { day = d; if (p.one) break; } } if (!day) return { what: text.trim(), day: '' };
  const left = p.rest.split(' ').filter(Boolean), out = []; for (const w of text.trim().split(/\s+/)) { const s = plain(w).replace(/[,;?!]/g, ''); if (s && s === left[0]) { left.shift(); out.push(w); } }
  return { what: out.join(' ').replace(/[\s,;.]+$/, ''), day };
}

/** `d` is what the desk lends it: the state, the words, the buttons, the camera and the messages. */
export function lostFound(d) {
  const { t, put, btn, lang, app, head, tabs, tel, thumb, camera, send, dots, coat, state, commit } = d, el = lang === 'el', word = x => (typeof x === 'string' ? x : x[el ? 'el' : 'en']), tag = f => F.tag(state(), f), american = () => state().settings.country === '1';
  const night = s => new Date(`${s}T12:00`).toLocaleDateString(el ? 'el-GR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', numberingSystem: 'latn' }), today = () => nightOf(Date.now()), some = a => a.name || (a.phone && tel(a.phone)) || t('fdSome');
  const field = (label, k, o, extra = {}) => h('label', { class: 'f' }, t(label), h('input', { type: 'text', autocomplete: 'off', value: o[k] ?? '', oninput: e => { o[k] = e.target.value; }, ...extra })), undo = (msg, key, was) => toast([h('span', {}, msg), btn(t('undo'), () => { let s = F.again(state(), key, was).state; if (was.with) s = F.again(s, 'asks', was.with).state; if (commit({ ok: true, state: s })) fresh(); })], 9000);
  const label = f => printLabel({ venue: state().settings.venue, title: t('fdH'), no: tag(f), lines: [f.what, [f.where, night(f.day)].filter(Boolean).join(', '), f.kept] });

  // ---------- something was found ----------
  const newBox = h('form', { class: 'panel stack', autocomplete: 'off', onsubmit: e => {
    e.preventDefault(); const shot = form.shot, change = form.id, f = commit(F.keep(state(), form)); if (!f) return what.focus(); for (const k of Object.keys(form)) delete form[k]; said = f.id; if (shot) d.keepPhoto(f.id, shot).then(ok => ok && fresh()); drawForm(); fresh(); if (change) toast(t('fdKeptNow').replace('{n}', tag(f)), 4000); $said.focus({ preventScroll: true });
  } }), $said = h('div', { tabindex: -1 }); let what;
  /** First the chips say what it is, and once that stands there, which colour it has. */
  function drawForm() {
    const chips = (list, name) => { const l = list.map(k => { const w = word(named(k)); return [h('button', { type: 'button', class: 'pick', onclick: () => { form.what = what.value = tap(form.what || '', w); press(); const to = [things, colours].find(x => !x.hidden); if (document.activeElement === document.body || document.activeElement?.closest('[hidden]')) to.querySelector('button').focus({ preventScroll: true }); } }, w), w]; }), box = h('div', { class: 'picks', role: 'group', 'aria-label': t(name) }, l.map(x => x[0])); box.press = () => { for (const [b, w] of l) b.setAttribute('aria-pressed', noted(form.what, w)); }; return box; };
    const things = chips(THINGS, 'fdWhat'), colours = chips(COLOURS, 'fdColour'), papers = h('p', { class: 'small muted' }, t('fdPapers')), press = () => { const r = F.read(form.what); things.hidden = r.kinds.size > 0; colours.hidden = !things.hidden; papers.hidden = !['card', 'papers', 'wallet'].some(k => r.kinds.has(k)); things.press(); colours.press(); };
    what = h('input', { type: 'text', autocomplete: 'off', maxlength: 120, value: form.what ?? '', placeholder: t('fdWhatPh'), oninput: e => { form.what = e.target.value; press(); } });
    const pic = h('div', { class: 'shotform' }), drawPic = () => { const u = form.shot && URL.createObjectURL(form.shot); fill(pic, u && h('img', { src: u, alt: t('fdShot'), onload: () => URL.revokeObjectURL(u) }), h('div', { class: 'row' }, camera(t(u ? 'shotAgain' : 'fdShot'), b => { form.shot = b; drawPic(); }, u ? 'sm' : ''), u && btn(t('shotDrop'), () => { delete form.shot; drawPic(); }, 'sm'))); };
    drawPic(); press(); const n = form.id ? tag(F.finds(state()).find(f => f.id === form.id) || { n: 0 }) : `F${F.next(state())}`;
    fill(newBox, h('h2', {}, form.id ? put('fdChange', { n }) : t('fdNew')), h('label', { class: 'f' }, t('fdWhat'), what), things, colours, papers,
      h('details', { open: !!(form.id || form.where || form.kept || form.shot) }, h('summary', {}, t('fdMore')), h('div', { class: 'fields' }, h('div', { class: 'fields two' }, field('fdWhere', 'where', form, { maxlength: 40, placeholder: t('fdWherePh') }), field('fdKept', 'kept', form, { maxlength: 30, placeholder: t('fdKeptPh') })), field('fdDay', 'day', form, { type: 'date', max: today(), value: form.day || today() }), pic)),
      h('div', { class: 'row' }, h('button', { class: 'btn primary lg' }, form.id ? t('missSave') : put('fdSave', { n })), form.id && btn(t('fdLeave'), () => { for (const k of Object.keys(form)) delete form[k]; drawForm(); })));
  }
  const edit = f => { for (const k of Object.keys(form)) delete form[k]; Object.assign(form, { id: f.id, what: f.what, where: f.where, kept: f.kept, day: f.day }); drawForm(); newBox.scrollIntoView({ block: 'start' }); what.focus({ preventScroll: true }); };

  // ---------- one row ----------
  const fits = x => x && [x.same.length > 0 && put('fdSame', { l: x.same.map(word).join(', ') }), x.off.length > 0 && put('fdOff', { l: x.off.map(word).join(', ') })].filter(Boolean).join(', ');
  const since = f => { const n = F.age(f); return n > 1 && put('fdDays', { n }); };
  /** `why` is how it fits a search, and `a` the search on whose list it stands. */
  function row(f, why = null, a = null) {
    const back = end => { const was = { ...f, with: a && F.asks(state()).find(x => x.id === a.id) }; if (!commit(F.leave(state(), f.id, end, end === 'back' ? a?.id : ''))) return; if (said === f.id) said = ''; fresh(); undo(put(end === 'back' ? 'fdBackDone' : 'fdAwayDone', { n: tag(f) }), 'finds', was); };
    const box = h('div', { class: `call${f.out ? ' done' : ''}`, 'data-id': f.id }, h('div', { class: 'nums' }, h('span', { class: 'n' }, tag(f))), f.shot && thumb({ ...f, hanger: tag(f) }, put('fdShotOf', { n: tag(f) })), h('div', { class: 'who' }, h('div', {}, f.what), fits(why) && h('div', { class: 'small' }, fits(why)), h('div', { class: 'small muted' }, (f.out ? [put(f.end === 'back' ? 'fdWasBack' : 'fdWasAway', { t: night(nightOf(f.out)) })] : [f.where, `${t('fdFound')} ${night(f.day)}`, since(f), f.kept]).filter(Boolean).join(' · '))));
    const more = btn(dots(), () => more.setAttribute('aria-expanded', box.classList.toggle('open')), 'round dots', { 'aria-label': `${t('moreB')}, ${tag(f)}`, 'aria-expanded': false });
    box.append(h('div', { class: 'row' }, f.out ? btn(t('undo'), () => { if (commit(F.again(state(), 'finds', { ...f, out: null, end: '' }))) fresh(); }) : [btn(t('fdGive'), () => back('back')), more])); if (!f.out) box.append(h('div', { class: 'extra' }, a && btn(t('fdNotIt'), () => { if (commit(F.part(state(), a.id, f.id))) fresh(); }, 'sm'), btn(t('fdEdit'), () => edit(f), 'sm'), btn(t('fdLabel'), () => label(f), 'sm'), btn(t('fdAway'), () => back('away'), 'sm'))); return box;
  }
  function tellThem(a) {
    let l = a.lang || lang; const text = h('div', { class: 'stack' }), say = () => { const msg = maybeText(state(), l); fill(text, h('p', { class: 'msg', dir: G[l].rtl ? 'rtl' : 'ltr' }, msg), h('div', { class: 'row' }, send(a, msg, 'primary', () => { if (commit(F.wrote(state(), a.id))) fresh(); }), btn(t('done'), () => box.close()))); };
    const box = h('dialog', { class: 'panel' }, h('div', { class: 'stack' }, h('h3', {}, `${t('msgH')}, ${some(a)}`), h('label', { class: 'f' }, t('msgLang'), h('select', { onchange: e => { l = e.target.value; say(); } }, LANGS.map(k => h('option', { value: k, selected: k === l }, G[k].name)))), text, h('p', { class: 'small muted' }, t('remindS')))); say(); box.addEventListener('close', () => box.remove()); document.body.append(box); box.showModal();
  }
  const askRow = (a, l = []) => [h('div', { class: 'call', 'data-id': a.id }, h('div', { class: 'who' }, h('div', {}, a.what), h('div', { class: 'small muted' }, [a.name, a.phone && tel(a.phone), a.far && !a.name && !a.phone && t('farWho'), a.day && `${t('fdLostOn')} ${night(a.day)}`, a.told && put('toldAt', { t: d.when(a.told) })].filter(Boolean).join(' · '))), h('div', { class: 'row' }, a.phone && btn(t('fdTell'), () => tellThem(a), l.length && !a.told ? 'primary' : ''), btn(t('fdStop'), () => { const was = a; if (commit(F.stop(state(), a.id))) { fresh(); undo(t('fdStopped'), 'asks', was); } }))), l.length > 0 && h('div', { class: 'maybe' }, h('p', { class: 'under small' }, t(l.length > 1 ? 'fdMaybes' : 'fdMaybe')), l.slice(0, 5).map(x => row(x.find, x.fit, a)))];

  // ---------- somebody asks ----------
  const out = h('div'), hits = h('div', { class: 'coats' }), heard = h('p', { class: 'sr', role: 'status' }), field1 = h('input', { type: 'search', autocomplete: 'off', maxlength: 120, value: ask.q, placeholder: t('fdAskPh'), 'aria-label': t('fdAskL'), oninput: e => { ask.q = e.target.value; look(); } });
  const whoBox = h('details'), drawWho = (what, day) => fill(whoBox, h('summary', { onclick: () => { who.open = !whoBox.open; } }, t('fdWrite')), h('form', { class: 'fields', autocomplete: 'off', onsubmit: e => {
    e.preventDefault(); const tel_ = who.phone, a = commit(F.seekFor(state(), { what: what || ask.q, day: who.day ?? day, name: who.name || '', phone: tel_ || '', lang: tel_ ? fromPhone(/^\s*(\+|00)/.test(tel_) ? tel_.trim().replace(/^00/, '+').replace(/[^\d+]/g, '') : `+${state().settings.country}`, lang) : '' })); if (!a) return; for (const k of Object.keys(who)) delete who[k]; ask.q = field1.value = ''; look(); fresh(); toast(t('fdWritten'), 5000);
  } }, h('p', { class: 'small muted' }, what || ask.q), h('div', { class: 'fields two' }, field('fdName', 'name', who, { maxlength: 60 }), field('fdTel', 'phone', who, { type: 'tel', inputmode: 'tel' })), field('fdLost', 'day', who, { type: 'date', max: today(), value: who.day ?? day }), h('div', { class: 'row' }, h('button', { class: 'btn' }, t('missSave')))));
  function look(quiet) {
    const { what, day } = asked(ask.q, Date.now(), american()), r = F.seek(state(), what, day), n = r.finds.length + r.coats.length, all = r.find ? 1 : n; whoBox.hidden = !what || !!r.find; if (!quiet && !whoBox.hidden) { drawWho(what, day); whoBox.open = who.open ?? !all; }
    heard.textContent = !ask.q.trim() ? '' : all ? put('fdCount', { n: all }) : t('fdNo'); if (!ask.q.trim()) { fill(hits); return fill(out); }
    fill(out, day && h('p', { class: 'small muted reading' }, `${t('fdLostOn')} ${night(day)}`), all || r.asks.length ? all > 0 && h('p', { class: 'small' }, t('fdHits')) : h('p', { class: 'muted' }, t('fdNo')));
    fill(hits, r.find && row(r.find), r.finds.slice(0, 8).map(x => row(x.find, x.fit)), r.coats.length > 0 && [h('p', { class: 'under small' }, t('fdCoats')), r.coats.slice(0, 5).map(x => coat(x.coat, () => fresh()))], r.asks.length > 0 && [h('p', { class: 'under small' }, t('fdAsks')), r.asks.map(a => askRow(a))]);
  }

  // ---------- the lists ----------
  const lists = h('div', { class: 'stack' }); let gone = false;
  /** Draws what a press or the other device changed, and leaves what is being typed alone. */
  function fresh() {
    const st = state(), here = [...F.here(st)].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : b.at - a.at)), looking = F.open(st), pairs = new Map(F.pairs(st).map(p => [p.ask.id, p])), left = F.finds(st).filter(f => f.out).sort((a, b) => b.out - a.out), old = here.filter(f => F.age(f) > F.LIMITS.old).length, mine = here.find(f => f.id === said);
    fill($said, mine && h('div', { class: 'note' }, h('p', {}, put('fdSaved', { n: tag(mine) })), h('div', { class: 'row' }, btn(put('fdLabelOf', { n: tag(mine) }), () => label(mine), 'sm')))); look(true);
    const panel = (title, kids, sub) => h('div', { class: 'panel coats' }, h('div', { class: 'coats-h' }, h('h2', { class: 'h3' }, title), sub && h('p', { class: 'small muted' }, sub)), kids);
    fill(lists, looking.length > 0 && panel(`${t('fdAsks')} (${looking.length})`, [...looking].sort((a, b) => pairs.has(b.id) - pairs.has(a.id) || b.at - a.at).map(a => askRow(a, pairs.get(a.id)?.finds))),
      panel(here.length ? `${t('fdHere')} (${here.length})` : t('fdHere'), here.length ? here.map(f => row(f)) : h('div', { class: 'empty' }, h('p', {}, t('fdNone'))), old > 0 && put(old > 1 ? 'fdOld' : 'fdOld1', { n: old })),
      left.length > 0 && h('details', { class: 'panel coats', open: gone, ontoggle: e => { gone = e.target.open; } }, h('summary', { class: 'under' }, `${t('fdGone')} (${left.length})`), left.map(f => row(f))), (looking.length > 0 || left.length > 0) && h('p', { class: 'small muted' }, put('fdPriv', { a: F.LIMITS.asked, b: F.LIMITS.gone })));
  }
  drawForm(); fill(app, head(t('fdH')), tabs(), h('div', { class: 'deskgrid' }, h('div', { class: 'stack' }, newBox, $said), h('div', { class: 'stack' }, h('div', { class: 'panel stack find' }, h('h2', {}, t('fdAskH')), field1, heard, out, hits, whoBox), lists))); fresh(); look(); return fresh;
}
