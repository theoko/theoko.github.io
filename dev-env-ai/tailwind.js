// Tailwind CSS next to a framework that somebody names with it: what changes in that project, instead of a second project beside it. Pure data and functions, no DOM.
// The files are those of https://tailwindcss.com/docs/installation and of its guides. scripts/try-start.mjs builds each pair and looks for Tailwind in what comes out.
import { START } from './start.js';

const NAME = 'Tailwind CSS', ADD = 'npm install tailwindcss @tailwindcss/vite', CSS = '@import "tailwindcss";\n';
/** Frameworks whose new project has Tailwind in it already. */
export const BRINGS = ['Next.js', 'React Router', 'Laravel', 'Phoenix'];
/** The first version of a framework that this is true for, where somebody may ask for an older one. */
const SINCE = { 'Next.js': 14, Laravel: 12, Angular: 21, Vue: 3 }, fits = (s, named) => !(parseInt(named?.find(n => n.name === s.name)?.version, 10) < SINCE[s.name]);
/** The commands among them that can leave it out, when a sentence says no to it. */
const SWITCH = { 'Next.js': /^npx create-next-app\S* \S+/, Phoenix: /^mix phx\.new \S+/ };
const PLAIN = START[NAME][0].files[0].text, config = (own, from) => `import { defineConfig } from 'vite';
import ${own} from '${from}';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({ plugins: [${own}(), tailwindcss()] });
`;
const VUE = `import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
`;
const ASTRO = `import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({ vite: { plugins: [tailwindcss()] } });
`;
// The word stands apart, because scripts/heads.mjs reads every import of this folder as one of the page itself.
const PAGE = `---
${'import'} '../styles/global.css';
---
<html lang="en">
  <head><meta charset="utf-8" /><title>My site</title></head>
  <body><h1 class="text-3xl font-bold underline">It works.</h1></body>
</html>
`;
const SEE = word => `Tailwind CSS is on. Give something ${word}="text-3xl font-bold underline" to see it.`, vite = (text, css, word = 'class', dir = 'my-app') => ({ first: ['npm install', ADD], files: () => [{ path: `${dir}/vite.config.ts`, text }, { path: `${dir}/${css}`, text: CSS }], says: `These two files take the place of those that are there. ${SEE(word)}` });
/** What the start of a framework becomes. project changes a command that makes the project. files gets the start as it was. part: the one of its starts that this is about. */
export const WITH = {
  React: vite(config('react', '@vitejs/plugin-react'), 'src/index.css', 'className'),
  Preact: vite(config('preact', '@preact/preset-vite'), 'src/index.css'),
  SolidJS: vite(config('solid', '@solidjs/vite-plugin'), 'src/index.css'),
  Vue: vite(VUE, 'src/assets/main.css'),
  'MERN stack': { part: 'the page', ...vite(config('react', '@vitejs/plugin-react'), 'src/index.css', 'className', 'client') },
  'Three.js': { first: [ADD], files: x => [{ path: 'vite.config.mjs', text: PLAIN }, { path: 'style.css', text: CSS }, { path: x.file.path, text: x.file.text.replace('</title>\n', '</title>\n<link rel="stylesheet" href="/style.css">\n') }], says: SEE('class') },
  Astro: { first: ['npm install', ADD], files: () => [{ path: 'my-app/astro.config.mjs', text: ASTRO }, { path: 'my-app/src/styles/global.css', text: CSS }, { path: 'my-app/src/pages/index.astro', text: PAGE }], says: 'Every page that uses Tailwind CSS brings in global.css, as this one does.' },
  Angular: { first: ['npx ng add tailwindcss --skip-confirmation'], says: SEE('class') },
  Svelte: { project: c => c.replace('--no-add-ons', '--add tailwindcss=plugins:none'), says: SEE('class') },
};

/**
 * The same plan with Tailwind CSS inside the frameworks it goes into. d: { stacks, tools, why, named }.
 * Returns { stacks, tools, why, notes }. Alone, or next to frameworks that it has no way into here, it stays a project of its own.
 */
export function inside({ stacks, tools = [], why = new Map(), named = [] }) {
  const own = stacks.find(s => s.name === NAME), rest = stacks.filter(s => s !== own), has = rest.filter(s => BRINGS.includes(s.name) && fits(s, named)), goes = rest.filter(s => WITH[s.name] && fits(s, named)); if (!own || !rest.length) return { stacks, tools, why, notes: [] };
  if (!has.length && !goes.length) return { stacks, tools, why, notes: [`${NAME} gets a project of its own here. How it goes into ${rest.map(s => s.name).join(' or ')} may be in its guides, at tailwindcss.com/docs/installation/framework-guides.`] };
  const left = rest.map(s => { const w = goes.includes(s) && WITH[s.name]; return w ? { ...s, project: w.project ? s.project.map(c => (typeof c === 'string' ? w.project(c) : c)) : s.project, starts: START[s.name].map(x => (w.part && w.part !== x.part ? x : { ...x, first: w.first || x.first, ...(w.files && { files: w.files(x) }), says: [x.says, w.says].filter(Boolean).join(' ') })) } : s; });
  const kept = tools.filter(id => !own.tools.includes(id) || why.get(id) !== NAME || left.some(s => s.tools.includes(id)));
  const reasons = new Map([...why].map(([id, w]) => [id, w === NAME ? left.find(s => s.tools.includes(id))?.name || w : w]));
  return { stacks: left, tools: kept, why: reasons, notes: has.map(s => `A new project of ${s.name} has ${NAME} in it already.${s.name === 'Laravel' ? ' “npm install” and “npm run dev” in its folder, in a second terminal, build the styles.' : ''}`) };
}

const refused = d => d.not.some(x => x[2] === NAME) && !d.stacks.some(s => s.name === NAME);
/** Names of frameworks that have Tailwind CSS in a new project although the sentence says no to it, because their command has no switch for that. d: { stacks, not, named }. */
export const stays = d => (refused(d) ? d.stacks.filter(s => BRINGS.includes(s.name) && !SWITCH[s.name] && fits(s, d.named)).map(s => s.name) : []);
/** The commands of a project without Tailwind CSS, where the sentence says no to it and a command can leave it out. */
export const without = (d, project) => { const off = refused(d) ? d.stacks.filter(s => SWITCH[s.name] && fits(s, d.named)).map(s => SWITCH[s.name]) : []; return project.map(c => (typeof c === 'string' ? off.reduce((c, re) => c.replace(re, '$& --no-tailwind'), c) : c)); };
