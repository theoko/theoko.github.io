// Everything Dev Env AI has a plan for, in groups, for people who would rather press than type. No DOM.
import { TOOLS, STACKS } from './registry.js';

const GROUPS = [
  ['Pages and apps', ['React', 'Next.js', 'React Router', 'Vue', 'Nuxt', 'Astro', 'Svelte', 'SolidJS', 'Preact', 'Angular', 'Ember', 'Three.js', 'Tailwind CSS', 'Browser extension', 'VS Code extension', 'React Native', 'flutter', 'Electron', 'Tauri']],
  ['Servers and sites', ['Express', 'Fastify', 'Hono', 'NestJS', 'Django', 'Flask', 'FastAPI', 'Laravel', 'Symfony', 'WordPress', 'Ruby on Rails', 'Spring Boot', 'ASP.NET', 'Phoenix', 'Gin', 'Axum', 'MERN stack', 'LAMP stack']],
  ['Blogs and documentation', ['Hugo', 'Jekyll', 'Eleventy', 'VitePress', 'Docusaurus', 'MkDocs', 'hugo']],
  ['Data and AI', ['Data science', 'jupyter', 'Streamlit', 'Gradio', 'Dash', 'PyTorch', 'TensorFlow', 'ollama', 'Claude API with Python', 'Claude API with Node.js', 'conda', 'r', 'rstudio', 'julia']],
  ['Bots', ['discord.js', 'discord.py', 'grammY', 'python-telegram-bot']],
  ['Languages', ['node', 'typescript', 'python', 'java', 'kotlin', 'scala', 'go', 'rust', 'cpp', 'dotnet', 'php', 'ruby', 'perl', 'elixir', 'deno', 'bun', 'haskell', 'lua', 'zig']],
  ['Databases and queues', ['postgres', 'mysql', 'mongodb', 'redis', 'sqlite', 'rabbitmq']],
  ['Packages and builds', ['pnpm', 'yarn', 'uv', 'poetry', 'pipenv', 'composer', 'maven', 'gradle', 'sbt', 'cmake']],
  ['Containers and cloud', ['docker', 'kubectl', 'helm', 'minikube', 'terraform', 'awscli', 'gcloud', 'azurecli', 'firebase', 'ansible', 'nginx', 'tomcat']],
  ['For every day', ['git', 'gh', 'vscode', 'neovim', 'androidstudio', 'postman', 'ffmpeg', 'latex', 'claudecode']],
  ['Games and electronics', ['Pygame', 'godot', 'arduino']],
];
const tool = new Map(TOOLS.map(t => [t.id, t])), byName = new Map([...TOOLS.map(t => [t.name, { tool: t }]), ...STACKS.map(s => [s.name, { stack: s }])]);
/** [{ name, items: [names] }]. A name that the registry no longer has is left out. */
export const catalog = () => GROUPS.map(([name, l]) => ({ name, items: l.map(x => tool.get(x)?.name || x).filter(n => byName.has(n)) }));
/** What detect() would say of a text, for names that were pressed: { tools, stacks, why }. `asked` holds the ids of the tools that were pressed themselves. */
export function gather(names) {
  const tools = new Set(), stacks = [], why = new Map(), asked = new Set();
  for (const n of names) { const { stack, tool: t } = byName.get(n) || {}; if (t) { tools.add(t.id); asked.add(t.id); why.set(t.id, 'You asked for it'); } if (stack) { stacks.push(stack); for (const x of stack.tools) { tools.add(x); if (!why.has(x)) why.set(x, stack.name); } } }
  return { tools: [...tools], stacks, why, asked };
}
