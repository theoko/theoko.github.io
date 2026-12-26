// What somebody typed as a request: the tools, the versions that stand next to their names, and the names that this page has no commands for. Pure functions, no DOM.
import { detect } from './planner.js'; import { STACKS } from './registry.js'; import { fits } from './doctor.js';

const from = (low, high = 99) => v => { const n = +v.split('.')[0]; return n >= low && n <= high ? v : ''; }, one = v => (/^1\.\d/.test(v) ? v : '');
/** The names that a version can follow, and which numbers can be one. “C# 12”, “npm 10” and “MariaDB 11” are versions of something else than the tool that they stand for. */
const NAMES = [
  ['node', 'node(?:\\.?js)?', from(4)], ['python', 'python3(?=\\s+3)|python|py', v => (v === '2' ? '2.7' : /^[23]\.\d/.test(v) ? v : '')], ['java', 'java|(?:open)?jdk|jvm', v => from(5)(v.replace(/^1\.(?=[5-8])/, ''))], ['dotnet', '(?:asp)?\\.net(?: core)?(?: sdk)?|dotnet', v => from(5)(v).replace(/\.0$/, '')],
  ['go', 'go(?:lang)?', one], ['php', 'php', from(5, 9)], ['ruby', 'ruby', from(2, 9)], ['postgres', 'postgres(?:ql)?|psql', from(9)], ['mysql', 'mysql', from(5)], ['mongodb', 'mongo(?:db)?', from(3)], ['redis', 'redis', from(3)], ['terraform', 'terraform', v => (/^[01]\.\d/.test(v) ? v : '')], ['kotlin', 'kotlin', v => (/^[12]\.\d/.test(v) ? v : '')], ['gradle', 'gradle', from(4)], ['maven', 'maven', from(3)], ['elixir', 'elixir', one], ['julia', 'julia', one], ['lua', 'lua', v => (/^5\.\d/.test(v) ? v : '')], ['zig', 'zig', v => (/^0\.\d/.test(v) ? v : '')],
];
const NUMBER = '[ @:=_-]*(>=|~=|[\\^~])?\\s*(?:version |ver\\.? ?|v)?(\\d+(?:\\.\\d+){0,3})(?![\\w]*\\d|\\.\\d)(?:\\.[x*])?(\\s*\\+|\\s+(?:or|and)\\s+(?:newer|later|higher|above|up)\\b)?(?!\\s*(?:%|gb|mb|(?:[a-z]+ )?(?:apps|projects|servers|services|files|scripts|people|users|developers|databases|hours|days|weeks|months|times)\\b|(?<=[^.\\d]1)\\s*(?:[a-z]+ )?(?:app|project|server|service|file|script|user|developer|database|hour|day|week|month)\\b))';
/** “python3.12”, “jdk17” and “net8.0” with a space in front of the number, the way the list of tools expects a name. */
// “Next 15” and “nest js” are names with a small slip. “The next 10 days” is not.
export const spaced = text => String(text).replace(/(?<![\w.-])(next|nest)(?: js(?!\w)|(?= ?v?(?:9|1\d)(?:\.\d+)*(?![\w.])(?! (?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|people|times)\b)))/gi, '$1.js').replace(/(?<![\w.])(python(?=3\.)|python|py|node(?:js)?|(?:open)?jdk|java|php|postgres(?:ql)?|dotnet|ruby|mysql|redis|mongo(?:db)?)(?=\d)/gi, '$1 ').replace(/(?<![\w.])\.?net(?=\d)/gi, '.net ').replace(/(?<![\w.])((?:update|upgrade|downgrade|switch|change)(?: to)? (?:my |the )?[a-z.]+) to (?:version )?(?=v?\d)/gi, '$1 ');
/** The versions that a request names, as plan() takes them: id → { range, from }. */
export function versionsIn(text) {
  const out = new Map(); for (const [id, names, ok] of NAMES) for (const m of text.matchAll(new RegExp(`(?<![\\w.+#/-])(?:${names})${NUMBER}`, 'gi'))) { const v = ok(m[2]); if (v) { out.set(id, { range: (m[1] || (m[3] ? '>=' : '')) + v, from: 'your request' }); break; } }
  return out;
}
// “Keras 3” is no version of TensorFlow.
const OWN = { TensorFlow: ['tensorflow', 'tensor flow'], PyTorch: ['pytorch', 'torch'] };
/** Frameworks with a version of their own, as [{ name, version }]. frameworks.js says what each of them changes. */
export function namedStacks(text, stacks) { return stacks.map(s => { const words = (OWN[s.name] || STACKS.find(x => x.name === s.name).words).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), v = new RegExp(`(?<![\\w.+#/-])(?:${words})${NUMBER}`, 'i').exec(text)?.[2]; return v && s.name !== 'ASP.NET' ? { name: s.name, version: v } : null; }).filter(Boolean); }

/** Names that people ask for and that this page has no checked commands for: [name, the words, where its own instructions are]. */
export const OTHERS = [
  ['SQL Server', ['sql server', 'mssql', 'sqlserver'], 'https://learn.microsoft.com/sql/database-engine/install-windows/install-sql-server'], ['Oracle Database', ['oracle database', 'oracle db', 'oracle xe'], 'https://www.oracle.com/database/free/'], ['Supabase', ['supabase'], 'https://supabase.com/docs/guides/local-development'], ['Elasticsearch', ['elasticsearch', 'elastic search'], 'https://www.elastic.co/docs/deploy-manage/deploy/self-managed/installing-elasticsearch'], ['Kafka', ['kafka'], 'https://kafka.apache.org/quickstart'], ['Cassandra', ['cassandra'], 'https://cassandra.apache.org/doc/latest/cassandra/installing/installing.html'], ['Neo4j', ['neo4j'], 'https://neo4j.com/docs/operations-manual/current/installation/'],
  ['Airflow', ['airflow'], 'https://airflow.apache.org/docs/apache-airflow/stable/start.html'], ['dbt', ['dbt'], 'https://docs.getdbt.com/docs/core/installation-overview'], ['Spark', ['apache spark', 'pyspark', 'spark'], 'https://spark.apache.org/docs/latest/'], ['MATLAB', ['matlab'], 'https://www.mathworks.com/help/install/'],
  ['Xcode', ['xcode', 'swiftui', 'ios', 'iphone', 'ipad', 'swift'], 'https://developer.apple.com/xcode/'], ['Unity', ['unity', 'unity3d'], 'https://unity.com/download'], ['Unreal Engine', ['unreal', 'unreal engine'], 'https://www.unrealengine.com/download'], ['OCaml', ['ocaml'], 'https://ocaml.org/install'], ['Clojure', ['clojure'], 'https://clojure.org/guides/install_clojure'],
  ['Jenkins', ['jenkins'], 'https://www.jenkins.io/doc/book/installing/'], ['the Claude API', ['claude library'], 'https://platform.claude.com/docs/en/api/client-sdks'], ['Prisma', ['prisma'], 'https://www.prisma.io/docs'], ['shadcn/ui', ['shadcn/ui', 'shadcn ui', 'shadcn'], 'https://ui.shadcn.com/docs/installation'], ['Storybook', ['storybook'], 'https://storybook.js.org/docs/get-started/install'], ['Playwright', ['playwright'], 'https://playwright.dev/docs/intro'], ['Puppeteer', ['puppeteer'], 'https://pptr.dev/guides/installation'], ['Scrapy', ['scrapy'], 'https://docs.scrapy.org/en/latest/intro/install.html'], ['Strapi', ['strapi'], 'https://docs.strapi.io/cms/quick-start'], ['LangChain', ['langchain'], 'https://docs.langchain.com/oss/python/langchain/install'], ['htmx', ['htmx'], 'https://htmx.org/docs/'], ['Podman', ['podman'], 'https://podman.io/docs/installation'], ['Caddy', ['caddy'], 'https://caddyserver.com/docs/install'], ['Prometheus', ['prometheus'], 'https://prometheus.io/docs/prometheus/latest/installation/'], ['XAMPP', ['xampp'], 'https://www.apachefriends.org/download.html'], ['IntelliJ IDEA', ['intellij', 'intellij idea'], 'https://www.jetbrains.com/idea/download/'], ['PyCharm', ['pycharm'], 'https://www.jetbrains.com/pycharm/download/'], ['WSL', ['wsl', 'wsl2', 'windows subsystem for linux'], 'https://learn.microsoft.com/en-us/windows/wsl/install'],
  ['Vagrant', ['vagrant'], 'https://developer.hashicorp.com/vagrant/install'], ['Drupal', ['drupal'], 'https://www.drupal.org/docs/getting-started/installing-drupal'], ['Magento', ['magento'], 'https://experienceleague.adobe.com/en/docs/commerce-operations/installation-guide/overview.html'], ['ComfyUI and Stable Diffusion', ['stable diffusion', 'comfyui', 'comfy ui'], 'https://docs.comfy.org/installation/desktop/install'], ['MicroPython for the Raspberry Pi Pico', ['raspberry pi pico', 'pi pico', 'micropython', 'micro python'], 'https://micropython.org/download/RPI_PICO/'],
].map(([name, words, link]) => ({ name, words, link }));
/** Which of them a request names. */
export function othersIn(text) { let s = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' '; return OTHERS.filter(o => o.words.some(w => { const re = new RegExp(`(?<![\\w.+#-])${w.replace(/\+/g, '\\+')}(?![\\w+#-]|\\.\\w)`, 'g'), here = re.test(s); if (here) s = s.replace(re, ' '); return here; })); }

/**
 * The whole request: what detect() returns, with asks, notes and others. need: the versions that a framework needs, from begin(). One that somebody named wins as long as the framework can use it.
 */
/** “A Discord bot in Python” names the site and the language, not the library that joins them. */
const BOTS = [['discord', 'python', 'discord.py'], ['discord', 'node', 'discord.js'], ['telegram', 'python', 'python-telegram-bot'], ['telegram', 'node', 'grammY']];
/**
 * A program that talks to Claude, by the names of its two first programs: “a chatbot with Claude in JavaScript” is “Claude API with Node.js”. Claude Code is a tool of its own, and Claude alone says too little.
 * One that names its own language, as the names on the page do, stays with it, whatever else the request asks for.
 * A language that has no first program here gets the way to its library, which othersIn() knows by the words “claude library”.
 */
const CLAUDE = /(?<![\w.@/-])(?:the )?(?:anthropic|claude)(?!(?:'s)? (?:code|desktop)\b)(?:'s)?(?: (?:ai|opus|sonnet|haiku))?(?: (?:api|sdk|client|library))?(?:'s)?(?: with (?:python|node\.js))?(?![\w/-])/gi;
export function claudeIn(text) {
  const all = [...text.matchAll(CLAUDE)].map(m => m[0]); if (!all.length || !(all.some(m => /anthropic|api|sdk|client|library/i.test(m)) || /\b(?:api|sdk|bots?|chat ?bots?|agents?|assistants?|apps?|programs?|scripts?|ai)\b/i.test(text.replace(CLAUDE, ' ')))) return text;
  const own = all.map(m => / with (python|node\.js)$/i.exec(m)?.[1].toLowerCase()).filter(Boolean), says = (name, words) => (own.length ? own.includes(name) : words.test(text)), node = says('node.js', /\b(?:javascript|typescript|js|ts|node(?:\.?js)?|react|next(?:\.js)?|express)\b/i), python = says('python', /\b(?:python|django|flask|fastapi|streamlit)\b/i), other = /\b(?:java|kotlin|go|golang|ruby|rails|php|laravel|rust)\b|(?<!\w)(?:c#|\.net)/i.test(text);
  const to = node && python ? 'claude api with python and claude api with node.js' : node ? 'claude api with node.js' : python || !other ? 'claude api with python' : 'claude library'; let done = false; return text.replace(CLAUDE, () => (done ? '' : ((done = true), to)));
}
function botsIn(s, d) { const t = s.toLowerCase(); return /\bbots?\b/.test(t) ? BOTS.filter(([site, id]) => t.includes(site) && d.why.get(id) === 'You asked for it').map(b => b[2]) : []; }
export function wish(text) { const said = claudeIn(spaced(text)), first = detect(said, true), bots = botsIn(said, first), s = [said, ...bots].join(' '), d = bots.length ? detect(s, true) : first; return { ...d, asks: new Map([...versionsIn(s)].filter(([id]) => d.tools.includes(id))), named: namedStacks(s, d.stacks), others: othersIn(s) }; }
/** The versions for the plan, and a line for each one that a framework cannot use. */
export function agree(asked = new Map(), need = new Map()) {
  const asks = new Map(asked), notes = []; for (const [id, n] of need) { const a = asked.get(id); if (a && /^\d/.test(a.range) && fits(`${a.range}.99`, n.range)) continue; asks.set(id, n); if (a && /^\d/.test(a.range)) notes.push(`${n.from} needs ${{ python: 'Python', php: 'PHP', node: 'Node.js' }[id] || id} ${n.range.replace(/ \|\| /g, ' or ')}, so the plan does not take ${a.range} from your request.`); } return { asks, notes };
}
