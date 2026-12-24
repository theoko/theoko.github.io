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
/** The names that stand next to the field from the start. */
export const FEW = ['React', 'Next.js', 'node', 'python', 'Django', 'java', 'go', 'docker', 'postgres', 'redis'].map(x => tool.get(x)?.name || x);
/** A name as a person says it: "Java" for "Java 21 (Temurin)". detect() knows it under this name too. */
export const short = n => n.replace(/ \(.*\)$| LTS$| SDK$| compiler$|^Apache |(?<!^GitHub|^Hugo) CLI$| IDE$/, '').replace(/ \d+$/, '').replace(/^C and /, '');
/** What a name stands for: the id of a tool or the name of a framework, as detect() writes it in `at`. */
export const owner = n => byName.get(n)?.tool?.id || n;
/** What detect() says of a tool that somebody has named. */
export const ASKED = 'You asked for it';
/** Is the name in what detect() found, because somebody said it? Python that only comes with Django is not. */
export const asked = (n, d) => { const { tool: t, stack: s } = byName.get(n) || {}; return s ? d.stacks.includes(s) : d.why.get(t?.id) === ASKED; };
