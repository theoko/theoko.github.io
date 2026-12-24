// "Recipe for moussaka", "συνταγή για παστίτσιο", "how to make pancakes": which dish is asked for, and what the page of a cookbook says: what goes in, what to do, for how many. No DOM and no network; recipe-card.js reads the pages of the Wikibooks Cookbook.
import { root } from './greek.js';
import { ML } from './measures.js';
import { fold, stem, words } from './text.js';

const LIKE = '(?:very |really )?(?:easy|simple|quick|fast|best|good|great|perfect|traditional|authentic|original|classic|basic|homemade|home ?made|healthy|cheap|proper|real)', LIKE_EL = '(?:πολυ )?(?:ευκολη|απλη|γρηγορη|καλυτερη|καλη|παραδοσιακη|αυθεντικη|κλασικη|κλασσικη|σπιτικη|τελεια|νηστισιμη)', THE = 'an?|the|some|your|my|own|perfect|good|great|easy|simple|quick|homemade|home ?made|traditional|authentic|classic|basic|real|proper', THE_EL = 'ο|η|το|οι|τα|τον|την|τη|του|τησ|των|ενα|εναν|μια|για|με|σπιτικο|σπιτικη|σπιτικα|σπιτικεσ|ευκολο|ευκολη|ευκολα|ευκολεσ|παραδοσιακο|παραδοσιακη|παραδοσιακα|σωστο|τελειο|τελεια|αφρατο|αφρατη|αφρατα|αφρατεσ';
const ASKS = [
  [new RegExp(`^(?:(?:${LIKE} )+)?recipes? (?:for|of) (.+)$`), true], [new RegExp(`^(?:(?:an? |the )?(?:${LIKE} )*)?(.+?) recipes?$`), true], [/^(?:what (?:are|is) (?:the )?)?ingredients (?:for|of|in) (.+)$/, true],
  [/^(?:how (?:to|do (?:i|you|we)|can i|would you)|ways? to) (?:make|cook|bake|prepare) (.+)$/, false],
], ASKS_EL = [
  [new RegExp(`^(?:η |μια )?(?:(?:${LIKE_EL}) )*συνταγ(?:η|εσ|ησ|ων)(?: (?:για|του|τησ|των|με))? (.+)$`), true], [/^(.+?) συνταγ(?:η|εσ)$/, true], [/^(?:τι )?υλικα (?:για|του|τησ|των) (.+)$/, true],
  [/^πωσ (?:να |θα )?(?:φτιαχν(?:ω|εισ|ουμε|ετε|ουν|εται|ονται)|φτιαξω|φτιαξουμε|μαγειρευ(?:ω|εισ|ουμε|ετε|ουν|εται|ονται)|μαγειρεψω|ψην(?:ω|εισ|ουμε|εται|ονται)|ψησω|κανω|κανουμε|γινεται|γινονται) (.+)$/, false],
], ENDS = /(?: (?:at home|from scratch|step by step|easily|quickly|for beginners|without (?:an? )?oven|in the oven|for (?:two|four|a crowd|\d+ (?:people|persons))|στο σπιτι|βημα βημα|ευκολα|γρηγορα|στο φουρνο|για αρχαριουσ|για \d+ ατομα))+$/;
/** The dish that a question asks a recipe for: { dish, el, sure } with the dish in the letters of the question. "Recipe" says it for sure, "how to make" is asked about other things too. */
export function recipe(query) {
  const q = String(query).normalize('NFC').replace(/[?;\u037e!.,"“”«»]+/g, ' ').replace(/\s+/g, ' ').trim(), f = fold(q); if (f.length !== q.length || q.length > 80) return null;
  const el = /\p{Script=Greek}/u.test(q); for (const [re, sure] of el ? ASKS_EL : ASKS) {
    const m = re.exec(f); if (!m) continue; let at = f.indexOf(m[1], m[0].length - m[1].length < 1 || re.source.startsWith('^(.+?)') || re.source.endsWith('recipes?$') ? 0 : m[0].length - m[1].length), end = at + m[1].length;
    for (let t; (t = new RegExp(`^(?:${el ? THE_EL : THE}) `).exec(f.slice(at, end)));) at += t[0].length; const tail = ENDS.exec(f.slice(at, end)); if (tail) end = at + tail.index;
    const dish = q.slice(at, end).trim(), n = words(dish).length; return n && n < 6 && dish.length > 2 && !/^(?:it|this|that|them|one|something|dinner|lunch|food|cooking|new|easy|αυτο|φαγητο|κατι)$/.test(fold(dish)) ? { dish, el, sure } : null;
  } return null;
}

const one = w => (/\p{Script=Greek}/u.test(w) ? root(w.replace(/([αε])δεσ$/, '$1σ')) : stem(w.normalize('NFD').replace(/\p{M}/gu, ''))), small = /^(?:of|the|and|with|a|an|in|for|alla|al|la|de|με|και|του|τησ|των|το|τα|η|ο|recipe|recipes)$/, set = s => new Set(words(s).filter(w => !small.test(w)).map(one));
/** Is the page with this Greek title the dish, in whatever case the question has it? */
export const sameDish = (a, b) => { const x = set(a), y = set(b.replace(/\s*\([^)]*\)$/, '')); return x.size > 0 && x.size === y.size && [...x].every(w => y.has(w)); };
/** A Greek word as the title of a page would have it: "Σοκολάτα" for "σοκολάτας". */
export const nominative = w => [...new Set([w, ...[[/άδες$/, 'άς'], [/έδες$/, 'ές'], [/ας$/, 'α'], [/ης$/, 'η'], [/άς$/, 'ά'], [/ής$/, 'ή'], [/ά$/, 'άς'], [/έ$/, 'ές'], [/ού$/, 'ό'], [/ού$/, 'ός'], [/ου$/, 'ο'], [/ου$/, 'ος'], [/ο$/, 'ος'], [/ό$/, 'ός'], [/ες$/, 'α'], [/ες$/, 'η'], [/α$/, 'ο'], [/ιά$/, 'ί'], [/ια$/, 'ι'], [/ιού$/, 'ί'], [/ιου$/, 'ι'], [/ές$/, 'ή'], [/ές$/, 'ά']].filter(([end]) => end.test(w)).map(([end, by]) => w.replace(end, by))])].map(x => x[0].toUpperCase() + x.slice(1));
const LETTERS = { ου: 'ou', μπ: 'b', ντ: 'd', γκ: 'g', γγ: 'ng', τζ: 'tz', τσ: 'ts', αυ: 'av', ευ: 'ev', αι: 'e', ει: 'i', οι: 'i', α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
/** A dish that keeps its Greek name in English: "spanakopita". */
export const spelled = dish => fold(dish).replace(/ου|μπ|ντ|γκ|γγ|τζ|τσ|αυ|ευ|αι|ει|οι|[α-ω]/g, c => LETTERS[c] || c);

const PLAIN = /\b(?:basic|simple|plain|classic|traditional|homemade)\b/i;
/** How well a page of the cookbook fits the dish: 1 for its own page, less for every word that it has besides, 0 when a word is missing. */
export function match(dish, title, greek = false) {
  const t = title.replace(/^Cookbook:\s*/i, ''), side = /\(([^)]*)\)/.exec(t)?.[1] || '', main = set(t.replace(/\([^)]*\)/g, ' ').replace(/ (?:[IVX]+|\d+)$/, '')), all = new Set([...main, ...set(side)]), want = set(dish); if (!want.size || [...want].some(w => !all.has(w))) return 0; const alias = set(side); if (alias.size === want.size && [...want].every(w => alias.has(w)) && ![...want].every(w => main.has(w))) return 0.9; // "Pasta Casserole (Pastitsio)"
  const head = words(t.replace(/\([^)]*\)/g, ' ').replace(/ (?:[IVX]+|\d+)$/, '').split(/ (?:with|and|in|on|from|for|à la) /i)[0]).at(-1), about = main.size && [...want].every(w => main.has(w)) && head && !want.has(one(head)); // a bread pudding is no bread
  const more = [...main].filter(w => !want.has(w) && !(greek && w === 'greek')), extra = more.filter(w => !PLAIN.test(w)).length; return Math.max(0.05, 1 - (about ? 0.3 : 0) - 0.2 * extra - 0.02 * (more.length - extra) - (side && !/greek/i.test(side) ? 0.06 : 0) - ([...want].some(w => !main.has(w)) ? 0.05 : 0) - (/ (?:[IVX]+|\d+)$/.test(t) ? 0.01 : 0) + (greek && /greek/i.test(t) ? 0.03 : 0));
}

const ENTITY = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', frac12: '½', frac14: '¼', frac34: '¾', deg: '°', ndash: '–', mdash: '—', times: '×' }, FRAC = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞' };
/** The words of a line of wiki text. */
export function clean(s) {
  let t = String(s).replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/gi, '').replace(/\{\{\s*(?:frac|fraction|sfrac)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*(?:\|\s*(\d+)\s*)?\}\}/gi, (_, a, b, c) => (c ? `${a} ${FRAC[`${b}/${c}`] || `${b}/${c}`}` : FRAC[`${a}/${b}`] || `${a}/${b}`)).replace(/\{\{\s*(?:convert|cvt)\s*\|\s*([\d.,/ ]+)\s*\|\s*([^|}]+)[^}]*\}\}/gi, (_, n, u) => `${n.trim()} ${/^[FC]$/.test(u.trim()) ? '°' : ''}${u.trim()}`);
  for (let i = 0; i < 4 && /\{\{/.test(t); i++) t = t.replace(/\{\{[^{}]*\}\}/g, ''); for (let i = 0; i < 2; i++) t = t.replace(/\[\[(?:File|Image|Category):(?:[^[\]]|\[\[[^\]]*\]\])*\]\]/gi, '');
  return t.replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, (_, x) => x.replace(/^(?:Cookbook|w|wikipedia):\s*/i, '')).replace(/\[https?:\S+\s?([^\]]*)\]/g, '$1').replace(/'{2,}/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&(\w+);/g, (m, e) => ENTITY[e] ?? m).replace(/(?<![\d/])(\d)\/(\d)(?![\d/])/g, m => FRAC[m] || m).replace(/(\d) (?=[½⅓⅔¼¾⅛⅜⅝⅞])/g, '$1').replace(/\s+/g, ' ').replace(/ ([,.;:)])/g, '$1').replace(/\( /g, '(').trim();
}
const IN = /^(?:ingredients?|what you need|materials)\b/i, DO = /^(?:procedures?|preparation|directions?|methods?|instructions?|steps|cooking|making|assembly|to make)\b/i;
/** What the box at the top of a recipe says: { servings, yield, time, difficulty, … }. */
function box(src) {
  const at = /\{\{\s*recipe ?summary/i.exec(src); if (!at) return {}; let deep = 0, from = at.index + at[0].length; const out = [], put = i => { const m = /^\s*([\w ]+?)\s*=([\s\S]*)$/.exec(src.slice(from, i)); if (m) out.push([m[1].toLowerCase(), clean(m[2].replace(/<br\s*\/?>\s*/gi, ', '))]); from = i + 1; };
  for (let i = at.index; i < src.length; i++) { const two = src.slice(i, i + 2); if (two === '{{' || two === '[[') { deep++; i++; } else if (two === '}}' || two === ']]') { if (!--deep) { put(i); break; } i++; } else if (src[i] === '|' && deep === 1) put(i); }
  return Object.fromEntries(out);
}
/** Rows of a table as lines: "Flour: 360 g, 3 cups". Shares in per cent are for bakers. */
const rows = text => text.replace(/\{\|[\s\S]*?\|\}/g, t => '\n' + t.split(/\n\s*\|-[^\n]*/).slice(1).map(r => r.split(/\n\s*\||\|\|/).map(c => clean(c.replace(/^[^|[\]{}]*(?:align|style|class|width|colspan)[^|[\]{}]*\|/i, ''))).filter(c => c && !/%$|^\|?\}?$|^n\/?a$|^[-–—]$/i.test(c))).filter(c => c.length && !/^(?:total|ingredient)/i.test(c[0])).map(c => `* ${c[0]}${c.length > 1 ? ': ' + c.slice(1, 4).reverse().join(', ') : ''}`).join('\n') + '\n');
/** A page of the cookbook as a recipe: { servings, yields, time, hard, about, needs: [{ name, items }], steps: [{ name, items }] }, or null when it is no recipe. */
export function read(text = '') {
  const src = String(text).replace(/<!--[\s\S]*?-->/g, ''), parts = { needs: [], steps: [] }; let into = null, depth = 0;
  for (const line of rows(src).split('\n')) {
    const head = /^\s*(={2,5})\s*(.+?)\s*\1\s*$/.exec(line); if (head) { const name = clean(head[2]).replace(/:$/, ''), n = head[1].length; if (into && n > depth) { parts[into].push({ name, items: [] }); continue; } into = IN.test(name) ? 'needs' : DO.test(name) ? 'steps' : null; depth = n; if (into) parts[into].push({ name: '', items: [] }); continue; }
    if (!into) continue; const group = /^\s*(?:;\s*(.+)|'''([^']+)'''\s*:?)\s*$/.exec(line), item = /^\s*([*#:]+)\s*(.+)$/.exec(line), list = parts[into]; if (group) { const name = clean(group[1] || group[2]).replace(/:$/, ''); if (name) list.push({ name, items: [] }); continue; }
    const s = clean(item ? item[2] : into === 'steps' ? line : ''); if (!s || /^(?:\||!|__)/.test(s) || s.length < 2) continue; if (item && item[1].length > 1 && list.at(-1).items.length && into === 'steps') list.at(-1).items[list.at(-1).items.length - 1] += ' ' + s; else list.at(-1).items.push(s);
  }
  const needs = parts.needs.filter(p => p.items.length), steps = parts.steps.filter(p => p.items.length); if (!needs.length || !steps.length) return null;
  const said = box(src), about = src.split(/^\s*==/m)[0].replace(/\{\{[\s\S]*?\n\}\}/g, '').split('\n').map(clean).find(l => l.length > 25 && !/^\|/.test(l)) || '';
  return { servings: said.servings || said.serves || '', yields: said.yield || said.yields || '', time: said.time || '', hard: parseInt(said.difficulty, 10) || 0, about, needs, steps };
}
/** The recipes that a page with several of them names, such as the one for baklava. */
export const others = text => [...String(text).matchAll(/\[\[\s*(Cookbook:[^|\]#]+)(?:\|[^\]]*)?\]\]/gi)].map(m => m[1].replace(/^Cookbook:\s*/i, 'Cookbook:').replace(/_/g, ' ').trim()).filter((t, i, a) => a.indexOf(t) === i && !/^Cookbook:(?:Cuisine|Recipes|Table of)/i.test(t));

const NUMBER = '(?:\\d+(?:[.,]\\d+)?\\s?[½⅓⅔¼¾⅛⅜⅝⅞]?|[½⅓⅔¼¾⅛⅜⅝⅞])', PART = { '½': 1 / 2, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 1 / 4, '¾': 3 / 4, '⅛': 1 / 8, '⅜': 3 / 8, '⅝': 5 / 8, '⅞': 7 / 8 }, value = s => { const p = /[½⅓⅔¼¾⅛⅜⅝⅞]/.exec(s)?.[0], n = parseFloat(s.replace(/[½⅓⅔¼¾⅛⅜⅝⅞]/, '').replace(',', '.')) || 0; return n + (p ? PART[p] : 0); };
const TO = [[/\b/.source + 'cups?', v => [v * ML.cup, 'ml'], /\b(?:ml|millilit\w+|g|grams?|kg|l|lit(?:er|re)s?)\b/i], ['(?:fluid ounces?|fl\\.? ?oz\\.?)', v => [v * 29.57, 'ml'], /\bml\b/i], ['(?:ounces?|oz\\.?)', v => [v * 28.35, 'g'], /\b(?:g|grams?|kg)\b/i], ['(?:pounds?|lbs?\\.?)', v => [v * 453.6, 'g'], /\b(?:g|grams?|kg)\b/i], ['(?:°\\s?F|degrees F(?:ahrenheit)?|℉)', v => [((v - 32) * 5) / 9, '°C'], /°\s?C|℃|celsius|degrees C/i], ['(?:inch(?:es)?|in\\.)', v => [v * 2.54, 'cm'], /\bcm\b/i]];
/** The same line with the measures of a kitchen in Europe behind the American ones, in square brackets: "2 cups [475 ml] flour". A line that has them already stays as it is. */
export function metric(line) {
  let s = line; for (const [unit, to, has] of TO) { if (has.test(line)) continue; s = s.replace(new RegExp(`(${NUMBER})(?:\\s?(?:–|-|to|or)\\s?(${NUMBER}))?[\\s-]?${unit}(?![\\p{L}])`, 'giu'), (m, a, b) => { const x = [a, b].filter(Boolean).map(n => to(value(n))), u = x[0][1], round = v => (u === '°C' ? Math.round(v / 5) * 5 : u === 'cm' ? Math.round(v * 10) / 10 : v >= 40 ? Math.round(v / 5) * 5 : Math.round(v)), l = x.map(([v]) => round(v)); return `${m} [${l[0] === l[1] || l.length < 2 ? l[0] : l.join('–')} ${u}]`; }); } return s;
}
