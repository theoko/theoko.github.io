// Reads a setup guide that somebody pasted: a README, a wiki page, an e-mail from a colleague. Finds the tools, versions, commands, settings and ports in it. No DOM, and nothing in here runs a command.
import { detect } from './planner.js';
import { TOOLS } from './registry.js';

const NAME = new Map(TOOLS.map(t => [t.id, t.name]));
/** First words of a command, with what must follow. "make sure" and "go to" are sentences, so the second word counts too. */
const CMD = [
  ['tool', /^(sudo )?(brew (install|tap|bundle|services|link)|apt(-get)? (install|update|upgrade)|yum install|dnf (install|upgrade|makecache)|pacman -S\w*|snap install|winget install|choco install|scoop install|port install)\b/], ['tool', /^(nvm|fnm|volta|pyenv|rbenv|asdf|sdk|tfenv) (install|use|local|global|alias|plugin)\b|^corepack enable\b|^rustup \w+|^xcode-select --install/],
  ['get', /^git (clone|submodule|lfs)\b|^gh repo clone\b/], ['cd', /^cd \S+( && \S.*)?$/],
  ['set', /^(export|set|setx) \w+=|^\$env:\w+ ?=|^(cp|copy|mv) \S+ \S+$|^(mkdir|touch|chmod|ln|direnv) \S|^git (init|remote|config|checkout|switch|pull|fetch)\b|^(aws|gcloud|az|gh|heroku|vault|npm|docker) (configure|auth|login)\b|^echo .+>/],
  ['do', /^(npm|pnpm|yarn|bun) (install|i|ci|add|link|init|create|exec|run (build|setup|bootstrap|migrate|seed|prepare|codegen|generate)[\w:.-]*)\b|^(yarn|pnpm i|bun i)$|^(npx|pnpx|bunx|uvx) \S/], ['do', /^(python3? -m )?pip3? install\b|^(python3?|py)( -[\d.]+)? -m \w|^(pipx|uv|poetry|pipenv|conda|mamba|virtualenv) \S|^(source|\.) \S*activate\b|^\S*\\activate(\.\w+)?$/i],
  ['run', /^(npm|pnpm|yarn|bun) (run )?(start|dev|serve|test|watch|storybook|preview)[\w:.-]*\b|^(python3?|node|ruby|php|deno run|ts-node|tsx|java -jar) [\w./\\-]+(\.\w+)|^python3? manage\.py (runserver|test)|^(uvicorn|gunicorn|flask|streamlit|jupyter|celery|rails|php artisan|symfony|air|nodemon|foreman|overmind) \S/],
  ['do', /^docker(-| )compose \S|^docker (build|pull|network|volume|run|exec|start|ps)\b|^(kubectl|helm|terraform|minikube|kind|skaffold|tilt) \w/], ['do', /^make( [\w.-]+)*$|^(just|task|rake|bin\/|\.\/)[\w./-]*( \S+)*$|^(sh|bash|zsh) \S+\.sh\b/],
  ['do', /^go (mod|install|get|generate|build)\b|^go (run|test) \S|^cargo \w+|^(mvn|\.\/mvnw|gradle|\.\/gradlew) \S|^dotnet \w+|^(composer|bundle|gem|bundler) \w+|^(flutter|dart) \w+|^(createdb|createuser|psql|mysql|mongosh|redis-cli|redis-server|pg_ctl|alembic|flyway|prisma|django-admin)\b( -?\S+)*$/], ['do', /^(curl|wget|Invoke-WebRequest|iwr|irm) \S*-?\S*/], ['do', /^(sudo )?(rm|systemctl|service|launchctl|chown|kill|killall|dd|mkfs\S*) \S/], ['do', /^code (\.|--install-extension)/],
];
/** A script of the project, by any name. */
const SCRIPT = /^(npm|pnpm|yarn|bun) (?!publish|unpublish|version|owner|token|deprecate)(run )?[a-z@][\w@:./-]*( \S+)*$/;
const PROSE = /[a-z]\. |[.:!?]$|\b(the|your|you|this|then|that|sure|please|should|will|is|are)\b/i, PROMPT = /^\s*(?:\$|>|%|❯|➜|PS(?: [A-Z]:[^>]*)?>|C:\\[^>]*>|[\w.-]+@[\w.-]+:?[^$#]*[$#])\s+(?=\S)/;
const kindOf = (s, sure) => { if (s.length > 400 || (!sure && PROSE.test(s.replace(/(["']).*?\1/g, '')))) return null; return CMD.find(([, re]) => re.test(s))?.[0] || null; };

/** Why a person should read a command twice before running it, or nothing. */
export function risk(c) {
  if (/\b(curl|wget|iwr|irm|invoke-webrequest)\b.*(\|\s*(sudo\s+)?(ba|z|da)?sh\b|\|\s*(sudo\s+)?(python3?|node|perl|iex)\b|iex)|(ba|z)?sh -c ["']?\$\((curl|wget)|<\((curl|wget)/i.test(c)) return 'It downloads a script and runs it at once. Open the address first and read it.';
  if (/\brm\s+(-\w*[rf]\w*\s+)+|\bdel \/|\bformat [a-z]:|\bmkfs|\bdd if=|remove-item.*-recurse|drop (database|table)|docker system prune|down (-\w+ )*(-v|--volumes)|(volume|image|container|builder|network) prune|terraform destroy|kubectl delete|helm uninstall|\bflush(all|db)\b|git (reset --hard|clean -\w*f)/i.test(c)) return 'It deletes something for good.';
  if (/chmod (-R )?(777|a\+rwx)|--no-check-certificate|curl .*(\s-k\b|--insecure)|strict-ssl false|sslverify false|--privileged|set-executionpolicy (bypass|unrestricted)|NODE_TLS_REJECT_UNAUTHORIZED=0/i.test(c)) return 'It switches a protection off.';
  if (/^sudo (?!apt|snap|dnf|yum|pacman|systemctl|service|npm)/.test(c)) return 'It runs with full rights on your computer.'; return '';
}

const SECRET = /KEY|TOKEN|SECRET|PASS|PWD|CREDENTIAL|PRIVATE|SALT|DSN/i, BLANK = /^(|x+|\*+|\.{3}|…|<.*>|\[.*\]|\{.*\}|your[-_ ].*|change[-_ ]?me|todo|example|placeholder|none|null|secret|password|test|dummy|\$.*)$/i;
/** A value that nobody should paste into a page: a key, a token, or an address with a password in it. */
export const secret = (name, v) => { const s = String(v).trim().replace(/^["']|["']$/g, ''); if (BLANK.test(s)) return false; if (/^(sk|pk|rk|ghp|gho|ghs|github_pat|glpat|xox[abpr]|AKIA|ASIA|AIza|eyJ)[-_A-Za-z0-9]{10,}/.test(s)) return true; const login = s.match(/:\/\/[^/\s:@]+:([^@\s/]+)@/); if (login) return !BLANK.test(login[1]) && !/@(localhost|127\.0\.0\.1|db|postgres|mysql|mongo|redis)(?=[:\/?]|$)/.test(s); return SECRET.test(name) && s.length >= 6; };

const VERSION = new RegExp(String.raw`(?<![\w.-])(node(?:\.?js)?|python|java|jdk|go(?:lang)?|ruby|php|postgres(?:ql)?|mysql|mariadb|redis|mongodb|docker|\.net|dotnet|rust|flutter|gradle|maven|terraform|npm|pnpm|yarn)(?:\s+(?:version|sdk|lts))*\s*[:=]?\s*(?:v|>=?|≥|~|\^|@)?\s*(\d{1,2}(?:\.\d+){0,2})(?:\.x)?(?![\w%/-])(\s*\+|\s*,?\s*(?:or|and)\s+(?:newer|later|higher|above|greater|up)\b|\s*and up\b)?`, 'gi');
const ID = { nodejs: 'node', 'node.js': 'node', jdk: 'java', golang: 'go', postgresql: 'postgres', mariadb: 'mysql', '.net': 'dotnet', npm: 'node' }, short = (s, n = 110) => { s = s.replace(/\s+/g, ' ').replace(/^[\s#>*•\-–\d.)]+(?=\S)/, '').replace(/[*_`]{1,2}(?=\S)|(?<=\S)[*_`]{1,2}/g, '').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const NOT = /\b(?:don['’]?t|do not|no longer|not|never|instead of|without)\s+(?:\w+\s+)?(?:need|use|uses|using|require|required|install|installing|supported|recommended)?\b[^.;\n]*/gi;

/** A tool counts as needed when a command, a version or one of these words stands next to it. Otherwise it is only mentioned. */
const NEED = /\b(need|needs|needed|require[sd]?|requirements?|prerequisites?|install(ed|ing|ation)?|set ?up|setup|before you|make sure|must have|download|getting started|χρειάζ\w*|εγκατ\w*|προαπαιτ\w*)/i;

/** True for text that is a guide and not a wish: several lines with a command among them. */
export const isGuide = text => { const l = text.split('\n').filter(x => x.trim()); return l.length > 2 && (text.length > 600 || l.some(x => kindOf(x.replace(PROMPT, '').trim(), PROMPT.test(x)))); };

/** A README often quotes an error message. Its headings say that it is a guide all the same. */
export const hasHeadings = text => (text.match(/^#{1,4} \S/gm) || []).length > 1;

/** PostgreSQL, MySQL, SQL Server, MongoDB and Redis answer there, and a browser has nothing to open. */
const DATABASES = new Set([5432, 3306, 1433, 27017, 6379]);
export function readGuide(text) {
  const lines = String(text).replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n').slice(0, 1500), sections = [], env = new Map(), ports = new Map(), versions = new Map(), asks = [], why = new Map(), maybe = new Map(), own = new Set(), extra = []; let title = '', fence = null, console_ = false, held = '';
  const add = (cmd, kind) => { let s = sections.at(-1); if (!s || s.title !== title) sections.push(s = { title, commands: [] }); if (!s.commands.slice(s.commands.findLastIndex(c => c.kind === 'cd') + 1).some(c => c.cmd === cmd) && s.commands.at(-1)?.cmd !== cmd) s.commands.push({ cmd, kind, risk: risk(cmd) }); }, tool = (id, line) => { if (NAME.has(id) && !why.has(id)) why.set(id, short(line)); };
  const setting = (name, v, typed = false) => { const val = v == null ? '' : v.trim().replace(/\s+#.*$/, '').replace(/^(["'])(.*)\1$/, '$2'), hide = secret(name, val), old = env.get(name); if (!old || (!old.value && !old.hidden && val)) env.set(name, { name, value: hide ? '' : val, hidden: hide, ...(typed && { typed }) }); };
  lines.forEach((raw, n) => {
    const f = raw.match(/^\s*(```|~~~)\s*([\w+-]*)/); if (f) { fence = fence === null ? f[2].toLowerCase() : null; if (fence !== null) { const end = lines.findIndex((l, i) => i > n && /^\s*(```|~~~)/.test(l)); console_ = lines.slice(n + 1, end < 0 ? undefined : end).some(l => PROMPT.test(l)); } return; }
    const inside = fence !== null, shell = inside && /^(|sh|bash|shell|zsh|console|terminal|text|powershell|ps1|bat|cmd|shell-session)$/.test(fence), typed = PROMPT.test(raw); let line = raw.replace(PROMPT, '').trim(); if (!line) return;
    if (held) { line = held + ' ' + line; held = ''; } if (/\\$/.test(line) && (shell || typed)) { held = line.slice(0, -1).trim(); return; }
    // Settings, as lines of an .env file or as commands.
    const e = line.match(/^(?:export |set |setx |\$env:)?([A-Z][A-Z0-9_]{2,}) ?[=:] ?(.*)$/); if (e && (/=/.test(line) || (inside && /ya?ml|env/.test(fence))) && !/^\s*[A-Z]+:\s*\w+ \w+ \w+/.test(line)) { setting(e[1], e[2], /^(export |set |setx |\$env:)/.test(line)); return; }
    if (!inside && !typed) {
      const h = raw.match(/^\s{0,3}#{1,5}\s+(.+?)\s*#*$/) || raw.match(/^\s*(?:step\s*)?\d+[.):]\s+([^`]{3,70})$/i) || (/^[A-ZΑ-Ω][^.`]{2,60}:?$/.test(raw.trim()) && !(lines[n - 1] || '').trim() ? [0, raw.trim()] : null); if (h && !kindOf(h[1].trim(), false)) title = short(h[1].replace(/:$/, ''), 70);
      for (const m of raw.matchAll(/`([^`]+)`/g)) { const c = m[1].replace(PROMPT, '').trim(), k = kindOf(c, true), x = c.match(/^(?:export |set |setx |\$env:)([A-Z][A-Z0-9_]{2,}) ?= ?(.+)$/); if (x) setting(x[1], x[2], true); else if (/^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(c)) setting(c, null); else if (k && /\s/.test(c)) take(c, k, raw); }
      if (/(?<![-\w])(ask (your|the|a|an|someone|somebody|in|on|for (access|an? )|[@#])|request (access|an? invit|permission)|contact (your|the|[@#])|(need|get|have) (access|permission|an invit)|(added|invited) to the)|\bvpn\b|\blicen[cs]e key\b/i.test(raw) && raw.trim().length > 12 && asks.length < 8 && !/^\s{0,3}#/.test(raw)) asks.push(short(raw, 180));
    }
    const bullet = line.replace(/^[-*•]\s+|^\d+[.)]\s+/, ''), c = inside ? line : bullet, k = inside && !shell ? null : console_ && inside && !typed ? null : kindOf(c.replace(/\s+#\s.*$/, ''), inside || typed); if (k) take(c.replace(/\s+#\s.*$/, ''), k, raw);
    // A line of a shell block that is none of the known commands is still a step of the guide, so it must not get lost.
    else if (inside ? typed || (!console_ && /^(sh|bash|shell|zsh|powershell|ps1|bat|cmd)$/.test(fence)) : typed && !/^\s*>/.test(raw) && !PROSE.test(line)) { const own = line.replace(/\s+#\s.*$/, ''); if (/^[a-z][\w.-]*(\s+\S|$)/i.test(own)) add(own, SCRIPT.test(own) ? 'do' : 'other'); }
    for (const m of raw.matchAll(/(?:\b([a-z][\w+.-]{0,20}):\/\/\S{0,200}?)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0):(\d{2,5})(\/[\w/-]*)?|\bport[s:]?\s+`?(\d{4,5})\b/gi)) { const p = +(m[2] || m[4]); if (p < 65536 && !ports.has(p) && !DATABASES.has(p) && /^(https?)?$/i.test(m[1] || '')) ports.set(p, { port: p, path: m[3] || '', line: short(raw) }); }
    if (inside && !shell) return; const said = raw.replace(NOT, ' ').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\]\([^)]*\)/g, '] ').replace(/https?:\/\/\S+/g, ' '), needed = !!k || typed || NEED.test(said) || NEED.test(title);
    for (const m of said.matchAll(VERSION)) { const k = m[1].toLowerCase(), id = ID[k] || k; if (k === 'go' && !/go(lang)?\s*(version\s*)?v?\d+\.\d+/i.test(m[0])) continue; if (/^(npm|pnpm|yarn)$/.test(k)) { tool(id, raw); continue; } if (id === 'python' && /^[23]$/.test(m[2])) continue; tool(id, raw); if (!versions.has(id)) versions.set(id, { id, name: NAME.get(id) || m[1], version: m[2], min: !!m[3] || />|≥|\^|~/.test(m[0]) }); }
    for (const id of detect(said).tools) { if (id === 'go' && !/\bgo (mod|run|build|install|get|test)\b|\bgolang\b|\bGo\s*v?\d/.test(said)) continue; if (id === 'gh' && !/\bgh (auth|repo|pr)\b|github cli/i.test(said)) continue; if (id === 'nginx' && !/install|nginx -/i.test(said)) continue; if (id === 'docker' && !/docker|\bcontainers\b/i.test(said)) continue; if (needed) tool(id, raw); else if (!maybe.has(id)) maybe.set(id, short(raw)); }
  });
  /** Package managers turn into tools, so that a guide for a Mac also helps on Windows. Everything else keeps its place. */
  function take(c, kind, raw) {
    if (kind !== 'tool') return add(c, kind); const v = c.match(/^(nvm|fnm|pyenv|rbenv|tfenv) (?:install|use|local|global)\s+v?(\d[\d.]*)/); if (v) { const id = { nvm: 'node', fnm: 'node', pyenv: 'python', rbenv: 'ruby', tfenv: 'terraform' }[v[1]]; tool(id, raw); versions.set(id, { id, name: NAME.get(id), version: v[2], min: false, exact: c }); return; }
    const m = c.match(/^(?:sudo )?(brew|apt|apt-get|yum|dnf|pacman|snap|winget|choco|scoop|port) (?:install|-S\w*)\s+(.+)$/); if (!m) return; for (const w of m[2].replace(/--cask|--formula|-e\b|--id|--exact|--classic|-y\b|--yes|&&.*$/g, ' ').split(/\s+/)) { if (!w || w.startsWith('-')) continue; const id = known(w); if (id) { tool(id, raw); own.add(id); } else if (!/^(build-essential|ca-certificates|update|software-properties-common)$/.test(w) && !extra.some(x => x.name === w)) extra.push({ name: w, from: c }); }
  }
  // A database that docker compose starts does not need installing, unless the guide installs it as well.
  const cmds = sections.flatMap(s => s.commands).map(c => c.cmd).join('\n'), inDocker = /docker(-| )compose[^\n]* up/.test(cmds) ? ['postgres', 'mysql', 'mongodb', 'redis', 'nginx'].filter(id => (why.has(id) || maybe.has(id)) && !own.has(id) && !new RegExp({ postgres: 'createdb|psql', mysql: 'mysql ', mongodb: 'mongosh', redis: 'redis-', nginx: 'nginx ' }[id]).test(cmds)) : []; for (const id of inDocker) { why.delete(id); versions.delete(id); }
  for (const id of [...maybe.keys()]) if (why.has(id) || inDocker.includes(id)) maybe.delete(id);
  return { tools: [...why.keys()], why, maybe, versions: [...versions.values()], sections: sections.filter(s => s.commands.length), env: [...env.values()], ports: [...ports.values()].slice(0, 8), asks, extra, inDocker: inDocker.map(id => NAME.get(id)) };
}
/** The tool behind a package name of any package manager: "node@20", "postgresql-14" and "OpenJS.NodeJS.LTS" are all known. */
export function known(pkg) { const p = pkg.toLowerCase().replace(/@.*$/, '').replace(/-?\d+(\.\d+)*(-jdk|-jre)?$/, ''), full = pkg.toLowerCase(); for (const t of TOOLS) { if (t.winget?.toLowerCase() === full || t.brew?.split(' ')[0].replace(/^cask:/, '').replace(/@.*$/, '').split('/').pop() === p || `${t.apt || ''} ${t.dnf || ''} ${t.pac || ''}`.toLowerCase().split(' ').some(a => a.replace(/-?\d+(\.\d+)*(-jdk)?$/, '') === p) || t.words.includes(p)) return t.id; } return { nodejs: 'node', 'nodejs-lts': 'node', 'docker-desktop': 'docker', 'docker.io': 'docker', openjdk: 'java', temurin: 'java', 'visual-studio-code': 'vscode', golang: 'go', python3: 'python', postgresql: 'postgres', 'mongodb-community': 'mongodb' }[p] || null; }

/** A command written for one system, said the way another one wants it. */
export function forOs(c, os) {
  if (os === 'win') return c.replace(/^sudo /, '').replace(/^export (\w+)=(["']?)(.*?)\2$/, '$env:$1="$3"').replace(/^(source|\.) (\S*?)\/?bin\/activate$/, (m, a, d) => `${d.replace(/\//g, '\\')}\\Scripts\\Activate.ps1`).replace(/^python3\b/, 'python').replace(/^pip3\b/, 'pip').replace(/^touch (\S+)$/, 'New-Item $1').replace(/^\.\/(gradlew|mvnw)\b/, '.\\$1');
  return c.replace(/^\$env:(\w+) ?= ?(["']?)(.*?)\2$/, 'export $1="$3"').replace(/^setx? (\w+)=(.*)$/, 'export $1="$2"').replace(/^copy /, 'cp ').replace(/^(\S*?)\\?Scripts\\activate(\.\w+)?$/i, (m, d) => `source ${d.replace(/\\/g, '/').replace(/\/$/, '')}/bin/activate`).replace(/^py /, 'python3 ').replace(/^python (-m venv )/, 'python3 $1');
}
/** An empty .env file with the names the guide mentions. Values that look like secrets are left out. */
export const envFile = env => env.map(e => `${e.name}=${/\s/.test(e.value) ? JSON.stringify(e.value) : e.value}`).join('\n') + '\n';

/** Made up for the example button. No real team, address or key. */
export const SAMPLE = `# Orders service: getting started

Welcome! This takes about half an hour on a new Mac.

## Before you start
- Ask your team lead for access to the orders repository and the staging VPN.
- You need Node 20 or newer, Python 3.11+ and Docker. You don't need Kubernetes for local work.

## Install the tools
\`\`\`bash
brew install node@20 pnpm python@3.11 jq
brew install --cask docker visual-studio-code
\`\`\`

## Get the code
\`\`\`bash
git clone https://github.com/example-team/orders-service.git
cd orders-service
cp .env.example .env
\`\`\`

Fill in the .env file. The defaults work for everything except the payment key:
\`\`\`
DATABASE_URL=postgres://orders:orders@localhost:5432/orders
REDIS_URL=redis://localhost:6379
PAYMENT_API_KEY=<ask your team lead>
LOG_LEVEL=debug
\`\`\`

## Start the databases
Postgres and Redis run in containers:

$ docker compose up -d
$ make migrate

## Start the API
\`\`\`bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn orders.main:app --reload --port 8000
\`\`\`

## Start the web app
Open a second terminal, run \`pnpm install\` and then \`pnpm dev\`. It opens on http://localhost:3000.

If something is broken, start clean with \`docker compose down -v\`.
`;
