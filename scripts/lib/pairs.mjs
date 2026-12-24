// What try-start.mjs and try-start-win.mjs know about Tailwind CSS next to another framework, and what stands in for a start that shows itself in a window or needs an account.
import fs from 'node:fs'; import path from 'node:path';
import { STACKS } from '../../dev-env-ai/registry.js'; import { BRINGS, WITH, inside } from '../../dev-env-ai/tailwind.js';

/** The frameworks whose project gets Tailwind CSS inside. “pairs” as a name means all of them, and “React+Tailwind” one. */
export const PAIRS = [...Object.keys(WITH), ...BRINGS];
const TAILWIND = STACKS.find(s => s.name === 'Tailwind CSS');
/** The stack as the page has it when somebody names Tailwind CSS with it, and nothing of a second project. */
export function paired(s, tools) { const all = inside({ stacks: [s, TAILWIND], tools }); if (all.stacks.length !== 1) throw new Error(`Tailwind CSS did not go into ${s.name}`); return all.stacks[0]; }

/** What builds the styles of such a project, and where they end up. */
const BUILD = { 'Next.js': ['npm run build', '.next/static'], 'React Router': ['npm run build', 'build/client'], Svelte: ['npm run build', '.svelte-kit/output/client'], Laravel: ['npm install', 'npm run build', 'public/build'], Phoenix: ['mix assets.build', 'priv/static/assets'], 'Three.js': ['npx vite build', 'dist'] };
export const building = name => (BUILD[name] || ['npm run build', 'dist']).slice(0, -1);
/** What a finished stylesheet says about itself: the version, or that it is Tailwind's where the build drops the first line (Next.js and Angular do). Nothing without Tailwind CSS. */
export function styled(name, dir) {
  const at = path.join(dir, (BUILD[name] || ['dist']).at(-1)); if (!fs.existsSync(at)) return '';
  for (const f of fs.readdirSync(at, { recursive: true }).map(String).filter(f => f.endsWith('.css'))) { const css = fs.readFileSync(path.join(at, f), 'utf8'), v = /tailwindcss v(\d+\.\d+\.\d+)/.exec(css)?.[1] || (/--default-font-family|--tw-[a-z]/.test(css) && 'without its version'); if (v) return v; }
  return '';
}

// The window opens nowhere and is closed after three seconds.
export const GAME = `python -c "import os, threading; os.environ['SDL_VIDEODRIVER'] = 'dummy'; import pygame; threading.Timer(3, lambda: pygame.event.post(pygame.event.Event(pygame.QUIT))).start(); exec(open('game.py').read())"`;
/** The two programs for Claude, asked without a key and then with a wrong address. The first shows that they say what is missing, the second that the library takes everything they send. No request leaves the computer. */
export const CLAUDE = { 'Claude API with Python': 'python claude_chat.py', 'Claude API with Node.js': 'node claude-chat.js' };
