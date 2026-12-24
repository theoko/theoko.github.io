// The card with a recipe: what goes in, what to do and for how many, word for word from the Wikibooks Cookbook, whose recipes volunteers write. recipe.js reads the question and the pages, this file asks for them and draws.
import { h as make, fill } from '../assets/lib/dom.js';
import { api } from './compare-card.js';
import { match, metric, nominative, others, read, sameDish, spelled } from './recipe.js';
import { fold, words } from './text.js';
import { tongue } from './tongue.js';

const BOOK = 'en.wikibooks.org', bare = t => t.replace(/^Cookbook:\s*/i, ''), first = s => s[0].toUpperCase() + s.slice(1), url = t => `https://${BOOK}/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`, LINKS = { action: 'query', prop: 'langlinks', lllang: 'en', lllimit: 'max', redirects: '1' };
/** What a Greek dish is called in English: the English page of the same dish, its Greek name in Latin letters, or its words one by one ("κέικ σοκολάτας" is chocolate cake). */
export async function english(dish, ask = api) {
  const pages = ((await ask('el.wikipedia.org', { ...LINKS, generator: 'search', gsrsearch: dish, gsrlimit: '6' })).query?.pages || []).sort((a, b) => a.index - b.index), same = pages.find(p => sameDish(dish, p.title)), to = p => p.langlinks?.[0]?.title.replace(/\s*\([^)]*\)$/, '');
  if (same) return [...new Set([to(same), spelled(same.title)].filter(Boolean))]; const l = words(dish).length > 1 ? dish.split(/\s+/).filter(w => !/^(?:με|και|στο|στον|στη|στην|σε|του|της|των|από)$/i.test(w)) : []; if (l.length < 2) return [spelled(dish)];
  const { query: q = {} } = await ask('el.wikipedia.org', { ...LINKS, titles: l.flatMap(nominative).slice(0, 40).join('|') }), at = t => { const n = q.redirects?.find(r => r.from === t)?.to || t; return (q.pages || []).find(p => p.title === n && p.langlinks?.length); }, each = l.map(w => { const p = nominative(w).map(at).find(Boolean); return p ? to(p) : null; });
  return each.every(Boolean) ? [each.reverse().join(' ').toLowerCase()] : [spelled(dish)];
}
const texts = async (titles, ask) => { const { query: q = {} } = await ask(BOOK, { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: titles.join('|') }); return (q.pages || []).map(p => ({ title: p.title, text: p.revisions?.[0]?.slots?.main?.content || '' })).filter(p => p.text); };
/** The recipe for a dish and the names of others for it: { best: { title, recipe }, more: [title] }. best is null when there are many and none of them is the plain one. null when the book has none. */
export async function cook({ dish, el, sure = true }, ask = api) {
  const names = el ? await english(dish, ask) : [dish], fits = t => Math.max(...names.map(n => match(n, t, el))), found = (await Promise.all(names.map(n => ask(BOOK, { action: 'query', list: 'search', srsearch: n, srnamespace: '102', srlimit: '20', srprop: '' })))).flatMap(j => (j.query?.search || []).map(x => x.title));
  const titles = [...new Set([...names.map(n => 'Cookbook:' + first(n)), ...found])].map((t, i) => [t, fits(t), i]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(([t]) => t).slice(0, 24); if (!titles.length) return null;
  const seen = (await texts(titles, ask)).map(p => ({ ...p, recipe: read(p.text), v: fits(p.title) })), list = seen.filter(p => p.recipe);
  // A page that lists the recipes for a dish: they are all recipes for it, whatever they are called.
  const named = new Set(seen.filter(p => p.v > 0.9 && !p.recipe && /\{\{\s*cookdp|several recipes|== *recipes/i.test(p.text)).flatMap(p => others(p.text)).slice(0, 16)), left = [...named].filter(t => !seen.some(p => p.title === t));
  if (left.length) for (const p of await texts(left, ask)) { const recipe = read(p.text); named.add(p.title); if (recipe && !list.some(x => x.title === p.title)) list.push({ title: p.title, recipe, v: fits(p.title) }); }
  const all = list.map(p => ({ ...p, v: named.has(p.title) ? Math.max(named.size > 5 ? 0.6 : 0.9, p.v) : p.v })), good = all.some(p => p.v > 0.5) ? all.filter(p => p.v > 0.5) : sure ? all : []; if (!good.length) return null;
  // Of recipes that fit as well as each other the one that says the most comes first.
  const near = x => Math.round(x.v * 10), full = x => [...x.recipe.needs, ...x.recipe.steps].flatMap(p => p.items).join(' ').length + (x.recipe.time ? 400 : 0) + (x.recipe.servings || x.recipe.yields ? 400 : 0), [best, ...more] = good.sort((a, b) => near(b) - near(a) || full(b) - full(a));
  if (best.v < 0.9 && more.length > 2) return { best: null, more: good.map(p => p.title).sort((a, b) => a.length - b.length).slice(0, 12) };
  return best.v < 0.9 && !sure ? null : { best, more: more.map(p => p.title).slice(0, 8) };
}
const kept = new Map(), once = q => { const k = fold(q.dish) + (q.sure ? '' : '?'); if (!kept.has(k)) kept.set(k, cook(q).catch(e => { kept.delete(k); throw e; })); return kept.get(k); };

export const recipeCard = ({ gone, say, big, note, link, strong }) => ({
  recipe: (q, box, go) => {
    const { t } = tongue(q.el), h = make, body = h('div', { role: 'status' }, say(t('Looking in the cookbook…', 'Ψάχνω στο βιβλίο μαγειρικής…'))), en = q.el ? { lang: 'en' } : {}; if (!q.sure) box.hidden = true; // "how to make" is asked about many things that nobody eats
    const book = [link(`https://${BOOK}/wiki/Cookbook:Table_of_Contents`, 'Wikibooks Cookbook'), ' (', link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), ')'], names = l => h('div', { class: 'in-word', ...en }, l.flatMap((x, i) => [i > 0 && ' · ', h('button', { class: 'linkish', type: 'button', onclick: () => go('recipe for ' + bare(x)) }, bare(x))]));
    once(q).then(r => {
      if (!r) return gone(box); box.hidden = false; if (!r.best) return fill(body, say(t(`The cookbook has no recipe called just “${q.dish}”. These come closest:`, `Το βιβλίο δεν έχει συνταγή που να λέγεται σκέτο «${q.dish}». Οι πιο κοντινές:`)), names(r.more), note(t('From the ', 'Από το '), book, t('. Volunteers write the recipes.', '. Τις συνταγές τις γράφουν εθελοντές, στα αγγλικά.')));
      const { title, recipe: x } = r.best, facts = [x.servings && t(`Serves ${x.servings}`, `Μερίδες: ${x.servings}`), x.yields && t(`Makes ${x.yields}`, `Βγαίνουν: ${x.yields}`), x.time && t(`Time: ${x.time}`, `Χρόνος: ${x.time}`), x.hard > 0 && t(`Difficulty ${x.hard} of 5`, `Δυσκολία ${x.hard} στα 5`)].filter(Boolean), lists = (l, tag) => l.map(p => [p.name && say(strong(p.name)), h('div', { class: 'in-word', ...en }, h(tag, {}, p.items.map(s => h('li', {}, metric(s)))))]), all = [...x.needs, ...x.steps].flatMap(p => p.items);
      fill(body, big(h('span', en, bare(title))), facts.length > 0 && say(facts.join(' · ')), x.about && h('p', { class: 'in-say', ...en }, x.about), say(strong(t('What you need', 'Υλικά'))), lists(x.needs, 'ul'), say(strong(t('What to do', 'Εκτέλεση'))), lists(x.steps, 'ol'), r.more.length > 0 && [say(t('Other recipes: ', 'Άλλες συνταγές: ')), names(r.more)],
        note(t('Word for word from “', 'Λέξη προς λέξη από το «'), link(url(title), bare(title)), t('” in the ', '» στο '), book, t('. Volunteers write the recipes, and nobody here has cooked this one.', '. Τις συνταγές τις γράφουν εθελοντές στα αγγλικά, και κανείς εδώ δεν έχει μαγειρέψει αυτήν.'), all.some(s => metric(s) !== s) && t(' The measures in square brackets were worked out here.', ' Τα μέτρα μέσα σε αγκύλες τα υπολόγισα εδώ.')));
    }).catch(() => (q.sure ? fill(body, say(t('The cookbook did not answer. Try again in a moment.', 'Το βιβλίο μαγειρικής δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))) : gone(box)));
    return [t('RECIPE', 'ΣΥΝΤΑΓΗ'), body];
  },
});
