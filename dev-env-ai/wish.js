// What somebody typed as a request: the tools, the versions that stand next to their names, and the names that this page has no commands for. Pure functions, no DOM.
import { detect } from './planner.js'; import { STACKS } from './registry.js'; import { fits } from './doctor.js';

const from = (low, high = 99) => v => { const n = +v.split('.')[0]; return n >= low && n <= high ? v : ''; }, one = v => (/^1\.\d/.test(v) ? v : '');
/** The names that a version can follow, and which numbers can be one. “C# 12”, “npm 10” and “MariaDB 11” are versions of something else than the tool that they stand for. */
const NAMES = [
  ['node', 'node(?:\\.?js)?', from(4)], ['python', 'python3(?=\\s+3)|python|py', v => (v === '2' ? '2.7' : /^[23]\.\d/.test(v) ? v : '')], ['java', 'java|(?:open)?jdk|jvm', v => from(5)(v.replace(/^1\.(?=[5-8])/, ''))], ['dotnet', '(?:asp)?\\.net(?: core)?(?: sdk)?|dotnet', v => from(5)(v).replace(/\.0$/, '')],
  ['go', 'go(?:lang)?', one], ['php', 'php', from(5, 9)], ['ruby', 'ruby', from(2, 9)], ['postgres', 'postgres(?:ql)?|psql', from(9)], ['mysql', 'mysql', from(5)], ['mongodb', 'mongo(?:db)?', from(3)], ['redis', 'redis', from(3)], ['terraform', 'terraform', v => (/^[01]\.\d/.test(v) ? v : '')], ['kotlin', 'kotlin', v => (/^[12]\.\d/.test(v) ? v : '')], ['gradle', 'gradle', from(4)], ['maven', 'maven', from(3)], ['elixir', 'elixir', one],
];
const NUMBER = '[ @:=_-]*(>=|~=|[\\^~])?\\s*(?:version |ver\\.? ?|v)?(\\d+(?:\\.\\d+){0,3})(?![\\w]*\\d|\\.\\d)(?:\\.[x*])?(\\s*\\+|\\s+(?:or|and)\\s+(?:newer|later|higher|above|up)\\b)?(?!\\s*(?:%|gb|mb|(?:[a-z]+ )?(?:apps?|projects?|servers?|services?|files?|scripts?|people|users?|developers?|databases?|days?|times)\\b))';
/** “python3.12”, “jdk17” and “net8.0” with a space in front of the number, the way the list of tools expects a name. */
export const spaced = text => String(text).replace(/(?<![\w.])(python(?=3\.)|python|py|node(?:js)?|(?:open)?jdk|java|php|postgres(?:ql)?|dotnet|ruby|mysql|redis|mongo(?:db)?)(?=\d)/gi, '$1 ').replace(/(?<![\w.])\.?net(?=\d)/gi, '.net ');
/** The versions that a request names, as plan() takes them: id → { range, from }. */
export function versionsIn(text) {
  const out = new Map(); for (const [id, names, ok] of NAMES) for (const m of text.matchAll(new RegExp(`(?<![\\w.+#/-])(?:${names})${NUMBER}`, 'gi'))) { const v = ok(m[2]); if (v) { out.set(id, { range: (m[1] || (m[3] ? '>=' : '')) + v, from: 'your request' }); break; } }
  return out;
}
/** Frameworks with a version of their own. The commands of this page take the newest one, so the plan has to say so. */
export function namedStacks(text, stacks) { return stacks.map(s => { const words = STACKS.find(x => x.name === s.name).words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), v = new RegExp(`(?<![\\w.+#/-])(?:${words})${NUMBER}`, 'i').exec(text)?.[2]; return v && s.name !== 'ASP.NET' ? `${s.name} ${v}` : ''; }).filter(Boolean); }

/** Names that people ask for and that this page has no checked commands for: [name, the words, where its own instructions are]. */
export const OTHERS = [
  ['SQL Server', ['sql server', 'mssql', 'sqlserver'], 'https://learn.microsoft.com/sql/database-engine/install-windows/install-sql-server'], ['Oracle Database', ['oracle database', 'oracle db', 'oracle xe'], 'https://www.oracle.com/database/free/'], ['Firebase', ['firebase', 'firestore'], 'https://firebase.google.com/docs/cli'], ['Supabase', ['supabase'], 'https://supabase.com/docs/guides/local-development'], ['Elasticsearch', ['elasticsearch', 'elastic search'], 'https://www.elastic.co/docs/deploy-manage/deploy/self-managed/installing-elasticsearch'], ['Kafka', ['kafka'], 'https://kafka.apache.org/quickstart'], ['RabbitMQ', ['rabbitmq'], 'https://www.rabbitmq.com/docs/download'], ['Cassandra', ['cassandra'], 'https://cassandra.apache.org/doc/latest/cassandra/installing/installing.html'], ['Neo4j', ['neo4j'], 'https://neo4j.com/docs/operations-manual/current/installation/'],
  ['Airflow', ['airflow'], 'https://airflow.apache.org/docs/apache-airflow/stable/start.html'], ['dbt', ['dbt'], 'https://docs.getdbt.com/docs/core/installation-overview'], ['Spark', ['apache spark', 'pyspark', 'spark'], 'https://spark.apache.org/docs/latest/'], ['RStudio', ['rstudio'], 'https://posit.co/download/rstudio-desktop/'], ['LaTeX', ['latex', 'tex live', 'texlive', 'miktex'], 'https://www.latex-project.org/get/'], ['Julia', ['julia'], 'https://julialang.org/downloads/'], ['MATLAB', ['matlab'], 'https://www.mathworks.com/help/install/'],
  ['Xcode', ['xcode', 'swiftui', 'ios', 'iphone', 'ipad', 'swift'], 'https://developer.apple.com/xcode/'], ['Unity', ['unity', 'unity3d'], 'https://unity.com/download'], ['Unreal Engine', ['unreal', 'unreal engine'], 'https://www.unrealengine.com/download'], ['Godot', ['godot'], 'https://godotengine.org/download'], ['Arduino', ['arduino', 'esp32', 'esp8266'], 'https://www.arduino.cc/en/software/'], ['Haskell', ['haskell', 'ghc', 'cabal'], 'https://www.haskell.org/ghcup/'], ['OCaml', ['ocaml'], 'https://ocaml.org/install'], ['Zig', ['zig'], 'https://ziglang.org/learn/getting-started/'], ['Lua', ['lua'], 'https://www.lua.org/start.html'], ['Clojure', ['clojure'], 'https://clojure.org/guides/install_clojure'],
  ['Google Cloud CLI', ['gcloud', 'google cloud', 'gcp'], 'https://cloud.google.com/sdk/docs/install'], ['Azure CLI', ['azure', 'azure cli'], 'https://learn.microsoft.com/cli/azure/install-azure-cli'], ['Ansible', ['ansible'], 'https://docs.ansible.com/projects/ansible/latest/installation_guide/intro_installation.html'], ['Jenkins', ['jenkins'], 'https://www.jenkins.io/doc/book/installing/'], ['Vagrant', ['vagrant'], 'https://developer.hashicorp.com/vagrant/install'], ['Neovim', ['neovim', 'nvim'], 'https://neovim.io/doc/install/'], ['Postman', ['postman'], 'https://www.postman.com/downloads/'], ['Drupal', ['drupal'], 'https://www.drupal.org/docs/getting-started/installing-drupal'], ['Magento', ['magento'], 'https://experienceleague.adobe.com/en/docs/commerce-operations/installation-guide/overview.html'],
].map(([name, words, link]) => ({ name, words, link }));
/** Which of them a request names. */
export function othersIn(text) { let s = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' '; return OTHERS.filter(o => o.words.some(w => { const re = new RegExp(`(?<![\\w.+#-])${w.replace(/\+/g, '\\+')}(?![\\w+#-]|\\.\\w)`, 'g'), here = re.test(s); if (here) s = s.replace(re, ' '); return here; })); }

/**
 * The whole request: what detect() returns, with asks, notes and others. need: the versions that a framework needs, from begin(). One that somebody named wins as long as the framework can use it.
 */
export function wish(text) { const s = spaced(text), d = detect(s, true); return { ...d, asks: new Map([...versionsIn(s)].filter(([id]) => d.tools.includes(id))), named: namedStacks(s, d.stacks), others: othersIn(s) }; }
/** The versions for the plan, and a line for each one that a framework cannot use. */
export function agree(asked = new Map(), need = new Map()) {
  const asks = new Map(asked), notes = []; for (const [id, n] of need) { const a = asked.get(id); if (a && /^\d/.test(a.range) && fits(`${a.range}.99`, n.range)) continue; asks.set(id, n); if (a && /^\d/.test(a.range)) notes.push(`${n.from} needs ${id === 'python' ? 'Python' : id} ${n.range}, so the plan does not take ${a.range} from your request.`); } return { asks, notes };
}
