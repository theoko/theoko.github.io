// The files that give everyone on a project the same tools: a dev container, the databases and the checks on GitHub. Pure functions that return text, nothing in here runs.
import { TOOLS } from './registry.js'; import { fits, lowest } from './doctor.js'; import { forSystem } from './start.js';
const byId = new Map(TOOLS.map(t => [t.id, t])), F = 'ghcr.io/devcontainers/features/', today = () => new Date().toISOString().slice(0, 10);

/**
 * The languages that have an image of their own at mcr.microsoft.com/devcontainers, slowest to add by hand first: the first one that a project uses gives the image, the others come on top as features.
 * tag: how the image writes a version. ci: the step that puts it on a GitHub runner.
 */
const LANGUAGES = {
  php: { feature: 'php:1', ci: v => ['shivammathur/setup-php@v2', { 'php-version': v, tools: 'composer' }] }, python: { feature: 'python:1', ci: v => ['actions/setup-python@v7', { 'python-version': v }] }, ruby: { feature: 'ruby:2', ci: v => ['ruby/setup-ruby@v1', { 'ruby-version': v }] },
  dotnet: { tag: v => (v.includes('.') ? v : v + '.0'), feature: 'dotnet:2', ci: v => ['actions/setup-dotnet@v6', { 'dotnet-version': (v.includes('.') ? v : v + '.0') + '.x' }] }, java: { feature: 'java:1', ci: v => ['actions/setup-java@v6', { distribution: 'temurin', 'java-version': v }] },
  rust: { feature: 'rust:1' }, go: { feature: 'go:1', ci: v => ['actions/setup-go@v7', { 'go-version': v }] }, node: { image: 'javascript-node', feature: 'node:2', ci: v => ['actions/setup-node@v7', { 'node-version': v }] },
};
const DATABASES = {
  postgres: { image: 'postgres', port: 5432, env: { POSTGRES_USER: 'dev', POSTGRES_PASSWORD: 'dev', POSTGRES_DB: 'app' }, data: v => (parseFloat(v) >= 18 ? '/var/lib/postgresql' : '/var/lib/postgresql/data'), health: 'pg_isready -U dev -d app', url: h => ['DATABASE_URL', `postgresql://dev:dev@${h}:5432/app`] },
  mysql: { image: 'mysql', port: 3306, env: { MYSQL_ROOT_PASSWORD: 'dev', MYSQL_USER: 'dev', MYSQL_PASSWORD: 'dev', MYSQL_DATABASE: 'app' }, data: () => '/var/lib/mysql', health: 'mysqladmin ping -h 127.0.0.1 -udev -pdev', url: h => ['MYSQL_URL', `mysql://dev:dev@${h}:3306/app`] },
  mongodb: { image: 'mongo', port: 27017, env: {}, data: () => '/data/db', health: `mongosh --quiet --eval 'db.runCommand({ ping: 1 }).ok'`, url: h => ['MONGODB_URI', `mongodb://${h}:27017/app`] },
  redis: { image: 'redis', port: 6379, env: {}, data: () => '/data', health: 'redis-cli ping', url: h => ['REDIS_URL', `redis://${h}:6379`] },
};
/** What a Linux package or npm brings into the container, and what has a feature of its own. The rest stays on the computer. */
const CLUSTER = 'kubectl-helm-minikube:1', FEATURES = { docker: ['docker-in-docker:4', {}], kubectl: [CLUSTER], helm: [CLUSTER], minikube: [CLUSTER], conda: ['conda:1', {}], terraform: ['terraform:1', {}], awscli: ['aws-cli:1', {}], gh: ['github-cli:1', {}], azurecli: ['azure-cli:1', {}] }, NPM = ['typescript', 'pnpm', 'yarn', 'bun', 'deno', 'firebase'], APT = ['cpp', 'cmake', 'r', 'sqlite', 'nginx', 'ffmpeg', 'perl', 'elixir', 'haskell', 'lua', 'ansible', 'latex'], PIPX = ['uv', 'poetry', 'pipenv'];
/** Images whose tags the daily job looks up, so that no file names a version that nobody can download. */
export const IMAGES = { ...Object.fromEntries(Object.entries(LANGUAGES).filter(([id]) => id !== 'rust').map(([id, l]) => [id, { at: `mcr.microsoft.com/devcontainers/${l.image || id}`, tag: l.tag || (v => v) }])), ...Object.fromEntries(Object.entries(DATABASES).map(([id, d]) => [id, { at: `docker.io/library/${d.image}`, tag: v => v }])) };

/**
 * The version a file names: one that the project accepts, still gets fixes, has an image, and gets fixes the longest. lines and images come from the site's daily data.
 * Returns { version, over }, where over says that a project asks for a line without fixes, or null when nothing is known about the tool.
 */
export function pickLine(id, want, lines = [], images = null, day = today()) {
  const open = l => (typeof l[1] === 'string' ? l[1] : id === 'mysql' ? '' : '9999'), ok = lines.filter(l => l[1] !== true && !(typeof l[1] === 'string' && l[1] <= day) && (!images || images.includes(l[0]))), fit = ok.filter(l => !want || fits(l[2] || l[0], want)); // MySQL names no end for its short-lived releases
  // .NET runs a program only on the line it was built for, so there the one that the project names wins.
  if (fit.length) return { version: id === 'dotnet' && want ? fit.at(-1)[0] : fit.reduce((a, b) => (open(b) > open(a) ? b : a))[0], over: false }; const low = lowest(want).split('.').slice(0, /^(node|java|dotnet|postgres)$/.test(id) ? 1 : 2).join('.'); return low ? { version: low, over: lines.some(l => l[0] === low) } : null;
}

// ---------- YAML, only as much as these files need ----------
const scalar = v => (typeof v !== 'string' ? String(v) : /^[A-Za-z/][\w@./ -]*[\w@./-]$|^[A-Za-z]$/.test(v) && !/^(true|false|yes|no|on|off|null|y|n)$/i.test(v) ? v : JSON.stringify(v));
/** The extensions of VS Code that belong to these tools. */
export const extensions = tools => [...new Set(tools.flatMap(id => byId.get(id)?.code || []))];
/** Objects, lists and plain values as YAML. Texts that YAML could read as something else are quoted. */
export function yaml(v, pad = '') {
  const child = x => (x && typeof x === 'object' && (Array.isArray(x) ? x.length : Object.keys(x).length) ? '\n' + yaml(x, pad + '  ') : ' ' + (x === null ? '' : typeof x === 'object' ? (Array.isArray(x) ? '[]' : '{}') : scalar(x))).trimEnd();
  if (Array.isArray(v)) return v.map(x => (x && typeof x === 'object' ? `${pad}- ${yaml(x, pad + '  ').trimStart()}` : `${pad}- ${scalar(x)}`)).join('\n'); return Object.entries(v).map(([k, x]) => `${pad}${/^[\w-]+$/.test(k) ? k : JSON.stringify(k)}:${child(x)}`).join('\n');
}

export const safe = c => !/^cd "/.test(c) || /^cd "[\w ./@+-]+" && /.test(c), one = c => (/^cd "/.test(c) ? `(${c})` : c);
/**
 * tools, asks, project and tests as readProject returns them. lines: the versions data. images: the tags that exist.
 * Returns { files: [{ path, text, about }], versions: [{ id, name, version, want, from, over }], left: names of tools that stay outside, skipped: commands left out }.
 */
export function projectFiles({ tools, asks = new Map(), project = [], tests = [], real = false }, { lines = {}, images = {}, day } = {}) {
  const has = id => tools.includes(id), versions = [], at = id => { const a = asks.get(id), p = pickLine(id, a?.range, lines[id], images[id], day); if (p) versions.push({ id, name: byId.get(id).name.replace(/ (LTS|3|\d+ \(Temurin\))$/, ''), ...p, ...(a && { want: a.range, from: a.from }) }); return p?.version || ''; };
  const npm = NPM.filter(has), langs = Object.keys(LANGUAGES).filter(id => has(id) || (id === 'node' && npm.length) || (id === 'java' && ['maven', 'gradle', 'kotlin', 'scala', 'sbt', 'tomcat'].some(has)) || (id === 'python' && [...PIPX, 'jupyter'].some(has)) || (id === 'php' && has('composer'))), v = Object.fromEntries(langs.map(id => [id, id === 'rust' ? '' : at(id)])), dbs = Object.keys(DATABASES).filter(has).map(id => ({ id, ...DATABASES[id], v: at(id) }));
  const commands = [...new Set(project.map(c => forSystem(c, 'linux')))].filter(c => c && c !== 'VENV'), run = commands.filter(safe), skipped = [...commands, ...tests].filter(c => !safe(c)), checks = tests.filter(safe), tagOf = id => (id === 'rust' ? '1' : (LANGUAGES[id].tag || (x => x))(v[id])), inside = id => images[id]?.includes(v[id]) ?? true;
  // A language gives the image only when that image exists. Otherwise a plain one gets the version as a feature.
  const main = langs.find(id => (id === 'rust' || v[id]) && inside(id)), image = main ? `mcr.microsoft.com/devcontainers/${LANGUAGES[main].image || main}:${tagOf(main)}` : 'mcr.microsoft.com/devcontainers/base:ubuntu', features = {};
  for (const id of langs) if (id !== main) features[F + LANGUAGES[id].feature] = v[id] ? { version: id === 'dotnet' ? tagOf(id) : v[id] } : {}; const build = { ...(has('maven') && { installMaven: true }), ...(has('gradle') && { installGradle: true }) }; if (Object.keys(build).length) features[F + 'java:1'] = { version: main === 'java' ? 'none' : v.java || 'latest', ...build };
  for (const id of Object.keys(FEATURES)) if (has(id)) features[F + FEATURES[id][0]] = FEATURES[id][0] === CLUSTER ? { ...(!has('helm') && { helm: 'none' }), ...(!has('minikube') && { minikube: 'none' }) } : { ...FEATURES[id][1] };
  const apt = APT.filter(has).map(id => byId.get(id).apt), early = APT.filter(has).flatMap(id => byId.get(id).before?.linux || []), own = langs[0] && [npm.length && `npm install -g ${npm.map(id => byId.get(id).npm).join(' ')}`, ...PIPX.filter(has).map(id => `pipx install ${id}`), has('jupyter') && 'pip install jupyterlab'], extra = [apt.length && `sudo apt-get update && ${[...early, `sudo apt-get install -y ${apt.join(' ')}`].join(' && ')}`, ...(own || [])].filter(Boolean), after = [...extra, ...(real ? run.map(one) : [])];
  const files = [], dev = { name: 'Development', ...(dbs.length ? { dockerComposeFile: ['../compose.yaml', 'compose.yaml'], service: 'dev', workspaceFolder: '/workspace' } : { image }), ...(Object.keys(features).length && { features }), ...(after.length && { postCreateCommand: after.join(' && ') }), ...(extensions(tools).length && { customizations: { vscode: { extensions: extensions(tools) } } }) };
  files.push({ path: '.devcontainer/devcontainer.json', text: JSON.stringify(dev, null, 2) + '\n', about: 'VS Code, GitHub Codespaces and JetBrains open the project in a container that has these tools. It needs Docker, and nothing else is installed on the computer.' });
  if (dbs.length) {
    files.push({ path: '.devcontainer/compose.yaml', about: `The container you work in, next to the databases. Your program gets their addresses in ${dbs.map(d => d.url(d.id)[0]).join(', ')}.`, text: yaml({ services: { dev: { image, command: 'sleep infinity', volumes: ['.:/workspace'], environment: Object.fromEntries(dbs.map(d => d.url(d.id))), depends_on: Object.fromEntries(dbs.map(d => [d.id, { condition: 'service_healthy' }])) } } }) + '\n' });
    files.push({ path: 'compose.yaml', about: `The databases by themselves. “docker compose up -d” starts them, also without the dev container. They listen on this computer only, and the password is “dev”, so never use the file on a server.`, text: yaml({ services: Object.fromEntries(dbs.map(d => [d.id, { image: `${d.image}:${d.v || 'latest'}`, ...(Object.keys(d.env).length && { environment: d.env }), ports: [`127.0.0.1:${d.port}:${d.port}`], volumes: [`${d.id}-data:${d.data(d.v || '99')}`], healthcheck: { test: ['CMD-SHELL', d.health], interval: '5s', timeout: '5s', retries: 20 } }])), volumes: Object.fromEntries(dbs.map(d => [`${d.id}-data`, null])) }) + '\n' });
  }
  if (real) {
    const steps = [{ uses: 'actions/checkout@v7' }], use = l => { if (l) steps.push({ uses: l[0], ...(l[1] && { with: l[1] }) }); }; for (const id of langs) if (id === 'rust') steps.push({ run: 'rustup toolchain install stable && rustup default stable' }); else if (v[id]) use(LANGUAGES[id].ci(v[id])); if (has('terraform')) use(['hashicorp/setup-terraform@v4']);
    for (const c of [npm.length && `npm install -g ${npm.map(id => byId.get(id).npm).join(' ')}`, ...PIPX.filter(has).map(id => `pipx install ${id}`), apt.length && `sudo apt-get update && ${[...early, `sudo apt-get install -y ${apt.join(' ')}`].join(' && ')}`, ...run, ...checks]) if (c) steps.push({ run: c }); if (!checks.length) steps.push({ run: 'echo "Add the command that tests this project."' });
    files.push({ path: '.github/workflows/ci.yml', about: checks.length ? `GitHub installs the project and runs its checks on every push: ${checks.join(', ')}.` : 'GitHub installs the project on every push. The files name no tests, so the last step is a place for yours.', text: yaml({ name: 'CI', on: { push: { branches: ['main', 'master'] }, pull_request: null }, permissions: { contents: 'read' }, jobs: { test: { 'runs-on': 'ubuntu-latest', ...(dbs.length && { services: Object.fromEntries(dbs.map(d => [d.id, { image: `${d.image}:${d.v || 'latest'}`, ...(Object.keys(d.env).length && { env: d.env }), ports: [`${d.port}:${d.port}`], options: `--health-cmd "${d.health.replace(/"/g, '\\"')}" --health-interval 5s --health-timeout 5s --health-retries 20` }])), env: Object.fromEntries(dbs.map(d => d.url('127.0.0.1'))) }), steps } } }).replace(/^on:/m, 'on:') + '\n' });
  }
  const covered = new Set([...langs, ...npm, ...APT, ...Object.keys(FEATURES), ...Object.keys(DATABASES), 'git', 'maven', 'gradle', 'composer', ...PIPX, 'jupyter']); return { files, versions, left: tools.filter(id => !covered.has(id) && byId.has(id)).map(id => byId.get(id).name), skipped };
}

// ---------- a zip without compression ----------
const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
/** [{ path, text }] as the bytes of a zip file. Folders that start with a dot survive a download that way. */
export function zip(files, when = new Date()) {
  const e = new TextEncoder(), parts = [], list = []; let at = 0; const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1), date = ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate(), rec = (sig, fields) => { const b = new DataView(new ArrayBuffer(4 + fields.reduce((n, f) => n + f[0], 0))); b.setUint32(0, sig, true); let i = 4; for (const [n, x] of fields) { n === 2 ? b.setUint16(i, x, true) : b.setUint32(i, x, true); i += n; } return new Uint8Array(b.buffer); };
  for (const f of files) { const n = e.encode(f.path), d = e.encode(f.text), common = [[2, 0x800], [2, 0], [2, time], [2, date], [4, crc(d)], [4, d.length], [4, d.length], [2, n.length], [2, 0]], head = rec(0x04034b50, [[2, 20], ...common]); parts.push(head, n, d); list.push(rec(0x02014b50, [[2, 0x0314], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0o100644 * 65536], [4, at]]), n); at += head.length + n.length + d.length; }
  const size = list.reduce((n, x) => n + x.length, 0), all = [...parts, ...list, rec(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])], out = new Uint8Array(all.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of all) { out.set(x, i); i += x.length; } return out;
}
