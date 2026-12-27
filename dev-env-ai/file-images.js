// What the images are that Dockerfiles, compose files and workflows start from: what is in them, their usual port, where they keep their data and what they ask for. No DOM.
// Every text comes twice, as [English, Greek]. What stands between ‹ and › was written in the file, or can be written there.
import { support } from './doctor.js';

const T = (en, el) => [en, el], code = s => `‹${s}›`;
/** name | English | Greek | port | folder of the data | tool in data/versions. The kinds: d a database or something else that keeps data, w a web server, l a language, s a system, t a tool. */
const LIST = String.raw`
node | l | Node.js | | | node
python | l | Python | | | python
golang | l | Go, with what builds programs | Go, με ό,τι χτίζει προγράμματα | | | go
rust | l | Rust, with what builds programs | Rust, με ό,τι χτίζει προγράμματα | |
openjdk | l | Java | |
eclipse-temurin | l | Java | | | java
amazoncorretto | l | Java, from Amazon | Java, από την Amazon | |
maven | l | Java and Maven, with what builds programs | Java και Maven, με ό,τι χτίζει προγράμματα | |
gradle | l | Java and Gradle, with what builds programs | Java και Gradle, με ό,τι χτίζει προγράμματα | |
php | l | PHP | | | php
composer | t | Composer, which fetches the packages of PHP | Composer, που φέρνει τα πακέτα της PHP | |
ruby | l | Ruby | | | ruby
perl | l | Perl | | | perl
elixir | l | Elixir | | | elixir
swift | l | Swift | |
gcc | l | the C and C++ compiler | τον μεταγλωττιστή για C και C++ | |
oven/bun | l | Bun, which runs JavaScript | Bun, που τρέχει JavaScript | | | bun
denoland/deno | l | Deno, which runs JavaScript and TypeScript | Deno, που τρέχει JavaScript και TypeScript | | | deno
mcr.microsoft.com/dotnet/sdk | l | .NET, with what builds programs | .NET, με ό,τι χτίζει προγράμματα | | | dotnet
mcr.microsoft.com/dotnet/aspnet | l | .NET, for running websites | .NET, για να τρέχουν ιστοσελίδες | 8080 | | dotnet
mcr.microsoft.com/dotnet/runtime | l | .NET, for running programs | .NET, για να τρέχουν προγράμματα | | | dotnet
mcr.microsoft.com/playwright | t | Playwright with its browsers | Playwright με τους browsers του | |
ghcr.io/astral-sh/uv | t | uv, which fetches Python and its packages | uv, που φέρνει την Python και τα πακέτα της | |
nginx | w | the web server nginx | τον web server nginx | 80 | | nginx
nginxinc/nginx-unprivileged | w | the web server nginx, without the rights of root | τον web server nginx, χωρίς δικαιώματα root | 8080 |
httpd | w | the web server Apache | τον web server Apache | 80 |
caddy | w | the web server Caddy, which gets its own certificates | τον web server Caddy, που βγάζει μόνος του πιστοποιητικά | 80 | /data
traefik | w | Traefik, which passes visitors on to the right container | Traefik, που στέλνει τους επισκέπτες στο σωστό container | 80 |
haproxy | w | HAProxy, which shares out the visitors | HAProxy, που μοιράζει τους επισκέπτες | 80 |
postgres | d | the database PostgreSQL | τη βάση δεδομένων PostgreSQL | 5432 | /var/lib/postgresql/data | postgres
postgis/postgis | d | PostgreSQL with maps (PostGIS) | PostgreSQL με χάρτες (PostGIS) | 5432 | /var/lib/postgresql/data | postgres
pgvector/pgvector | d | PostgreSQL with vectors (pgvector) | PostgreSQL με διανύσματα (pgvector) | 5432 | /var/lib/postgresql/data |
mysql | d | the database MySQL | τη βάση δεδομένων MySQL | 3306 | /var/lib/mysql | mysql
mariadb | d | the database MariaDB | τη βάση δεδομένων MariaDB | 3306 | /var/lib/mysql
mongo | d | the database MongoDB | τη βάση δεδομένων MongoDB | 27017 | /data/db | mongodb
redis | d | Redis, which keeps data in memory | Redis, που κρατά δεδομένα στη μνήμη | 6379 | /data | redis
valkey/valkey | d | Valkey, which keeps data in memory like Redis | Valkey, που κρατά δεδομένα στη μνήμη όπως το Redis | 6379 | /data
memcached | t | memcached, which keeps data in memory for a while | memcached, που κρατά δεδομένα στη μνήμη για λίγο | 11211 |
rabbitmq | d | RabbitMQ, which passes messages between programs | RabbitMQ, που περνά μηνύματα ανάμεσα σε προγράμματα | 5672 | /var/lib/rabbitmq
apache/kafka | d | Kafka, which passes streams of messages between programs | Kafka, που περνά ροές μηνυμάτων ανάμεσα σε προγράμματα | 9092 |
elasticsearch | d | the search engine Elasticsearch | τη μηχανή αναζήτησης Elasticsearch | 9200 | /usr/share/elasticsearch/data
docker.elastic.co/elasticsearch/elasticsearch | d | the search engine Elasticsearch | τη μηχανή αναζήτησης Elasticsearch | 9200 | /usr/share/elasticsearch/data
getmeili/meilisearch | d | the search engine Meilisearch | τη μηχανή αναζήτησης Meilisearch | 7700 | /meili_data
qdrant/qdrant | d | Qdrant, a database for vectors | Qdrant, βάση δεδομένων για διανύσματα | 6333 | /qdrant/storage
neo4j | d | Neo4j, a database for graphs | Neo4j, βάση δεδομένων για γράφους | 7474 | /data
cassandra | d | the database Cassandra | τη βάση δεδομένων Cassandra | 9042 | /var/lib/cassandra
clickhouse/clickhouse-server | d | the database ClickHouse | τη βάση δεδομένων ClickHouse | 8123 | /var/lib/clickhouse
minio/minio | d | MinIO, which keeps files like Amazon S3 | MinIO, που κρατά αρχεία όπως το Amazon S3 | 9000 | /data
grafana/grafana | d | Grafana, which draws charts of measurements | Grafana, που δείχνει μετρήσεις σε γραφήματα | 3000 | /var/lib/grafana
prom/prometheus | d | Prometheus, which collects measurements | Prometheus, που μαζεύει μετρήσεις | 9090 | /prometheus
adminer | t | Adminer, a page for looking into databases | Adminer, μια σελίδα για να βλέπεις μέσα σε βάσεις | 8080 |
phpmyadmin | t | phpMyAdmin, a page for looking into MySQL | phpMyAdmin, μια σελίδα για να βλέπεις μέσα στη MySQL | 80 |
dpage/pgadmin4 | t | pgAdmin, a page for looking into PostgreSQL | pgAdmin, μια σελίδα για να βλέπεις μέσα στην PostgreSQL | 80 | /var/lib/pgadmin
mongo-express | t | mongo-express, a page for looking into MongoDB | mongo-express, μια σελίδα για να βλέπεις μέσα στη MongoDB | 8081 |
axllent/mailpit | t | Mailpit, which catches e-mails while you test | Mailpit, που πιάνει τα e-mail όσο δοκιμάζεις | 8025 |
wordpress | d | WordPress | | 80 | /var/www/html
ghost | d | Ghost, for blogs | Ghost, για blog | 2368 | /var/lib/ghost/content
nextcloud | d | Nextcloud, for files and calendars | Nextcloud, για αρχεία και ημερολόγια | 80 | /var/www/html
jenkins/jenkins | d | Jenkins, which builds and tests projects | Jenkins, που χτίζει και δοκιμάζει projects | 8080 | /var/jenkins_home
gitea/gitea | d | Gitea, a home for git repositories | Gitea, ένα σπίτι για αποθετήρια git | 3000 | /data
quay.io/keycloak/keycloak | t | Keycloak, which signs people in | Keycloak, που συνδέει τους χρήστες | 8080 |
ollama/ollama | d | Ollama, which runs language models | Ollama, που τρέχει γλωσσικά μοντέλα | 11434 | /root/.ollama
localstack/localstack | t | LocalStack, which plays the services of Amazon on your computer | LocalStack, που παίζει τις υπηρεσίες της Amazon στον υπολογιστή σου | 4566 |
registry | d | a home for images | ένα σπίτι για images | 5000 | /var/lib/registry
docker | t | Docker itself | το ίδιο το Docker | |
busybox | s | BusyBox, a handful of small tools | BusyBox, μερικά μικρά εργαλεία | |
ubuntu | s | Ubuntu | |
debian | s | Debian | |
alpine | s | Alpine Linux, a very small system | Alpine Linux, ένα πολύ μικρό σύστημα | |
fedora | s | Fedora | |
`;
const IMAGES = new Map(LIST.trim().split('\n').map(l => { const c = l.split('|').map(x => x.trim()), [name, kind, en] = c, two = c[3] && !/^[\d/]/.test(c[3]); const [port, data, id] = c.slice(two ? 4 : 3); return [name, { kind, en, el: two ? c[3] : en, port: Number(port) || 0, data: data || '', id: id || '' }]; }));
/** The versions of the systems, with the day their free fixes end. Read at endoflife.date on 27 December 2026. */
const SYSTEMS = {
  Debian: { trixie: ['13', '2030-06-30'], bookworm: ['12', '2028-06-30'], bullseye: ['11', '2026-08-31'], buster: ['10', '2024-06-30'], stretch: ['9', '2022-07-01'], jessie: ['8', '2020-06-30'] },
  Ubuntu: { resolute: ['26.04', '2031-05-29'], noble: ['24.04', '2029-05-31'], jammy: ['22.04', '2027-06-01'], focal: ['20.04', '2025-05-31'], bionic: ['18.04', '2023-05-31'], xenial: ['16.04', '2021-04-02'] },
  'Alpine Linux': { 3.25: ['3.25', '2028-11-01'], 3.24: ['3.24', '2028-06-01'], 3.23: ['3.23', '2027-11-01'], 3.22: ['3.22', '2027-05-01'], 3.21: ['3.21', '2026-11-01'], '3.20': ['3.20', '2026-04-01'], 3.19: ['3.19', '2025-11-01'], 3.18: ['3.18', '2025-05-09'], 3.17: ['3.17', '2024-11-22'], 3.16: ['3.16', '2024-05-23'], 3.15: ['3.15', '2023-11-01'], 3.14: ['3.14', '2023-05-01'] },
};
/** Takes the name of an image apart: "ghcr.io/me/app:1.2@sha256:…" is { name, tag, digest }. The names of Docker's own collection lose their "library/". */
export function apart(ref) { const [rest, digest = ''] = ref.split('@'), m = /^(.*?)(?::([^:/]+))?$/.exec(rest); return { name: m[1].replace(/^(?:docker\.io\/|index\.docker\.io\/)?(?:library\/)?/, ''), tag: m[2] || '', digest, holes: /\$/.test(ref) }; }
const known = name => IMAGES.get(name) || (/^gcr\.io\/distroless\//.test(name) ? { kind: 's', en: 'almost nothing: no shell and no package manager, only what a program needs to run', el: 'σχεδόν τίποτα: ούτε κέλυφος ούτε διαχειριστής πακέτων, μόνο ό,τι χρειάζεται ένα πρόγραμμα για να τρέξει', port: 0, data: '', id: '' } : null);
/** The system that a tag names: "24-alpine3.22", "3.13-slim-bookworm". */
function system(name, tag) {
  for (const [sys, l] of Object.entries(SYSTEMS)) { if (sys === 'Alpine Linux') { const v = /alpine-?(3\.\d+)/.exec(tag)?.[1] || (name === 'alpine' && /^3\.\d+/.exec(tag)?.[0]); if (v) return { sys, v, ends: l[v]?.[1] || '' }; continue; } for (const [word, [v, ends]] of Object.entries(l)) if (new RegExp(`(?:^|-)${word}(?:-|$|\\d)`).test(tag) || (name === sys.toLowerCase() && (tag === v || tag.startsWith(`${v}-`) || tag.startsWith(`${v}.`)))) return { sys, v, ends }; }
  return /alpine/.test(tag) ? { sys: 'Alpine Linux', v: '', ends: '' } : null;
}
const day = (d, el) => new Date(d + 'T12:00Z').toLocaleDateString(el ? 'el-GR' : 'en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
/** What an image is and what speaks against it. lines: the tools of data/versions, when they are there. { name, tag, known, port, data, says: [en, el], warns: [{ level, text }] }. */
export function image(ref, { lines = {}, today = '' } = {}) {
  const a = apart(ref), k = known(a.name), num = /^(?:v|pg)?(\d+(?:\.\d+)*)/.exec(a.tag)?.[1] || '', sys = system(a.name, a.tag), warns = [], small = /(?:^|-)slim(?:-|$)/.test(a.tag), jre = /-jre(?:-|$)/.test(a.tag), warn = (level, en, el) => warns.push({ level, text: T(en, el) });
  const about = i => { if (a.name === 'scratch') return i ? 'τίποτα: ένα άδειο image, όπου μπαίνει μόνο ό,τι αντιγράψεις' : 'nothing: an empty image that holds only what you copy into it'; if (!k) return i ? `το image ${code(a.name)}` : `the image ${code(a.name)}`;
    const own = k.kind === 's' && sys ? '' : num, base = (i ? k.el : k.en).split(/(?=, )/), more = sys && k.kind !== 's' ? (i ? `, πάνω σε ${sys.sys}${sys.v ? ` ${sys.v}` : ''}${sys.sys === 'Alpine Linux' ? ', ένα πολύ μικρό σύστημα' : ''}` : `, on ${sys.sys}${sys.v ? ` ${sys.v}` : ''}${sys.sys === 'Alpine Linux' ? ', a very small system' : ''}`) : '';
    return `${base[0]}${own ? ` ${own}` : k.kind === 's' && sys?.v ? ` ${sys.v}` : ''}${base.slice(1).join('')}${more}${small ? (i ? ', στη μικρή του μορφή' : ', in its small form') : ''}${jre ? (i ? ', μόνο για να τρέχουν προγράμματα' : ', only for running programs') : ''}`; };
  if (!a.holes && a.name !== 'scratch') {
    if (!a.digest && (!a.tag || a.tag === 'latest')) warn('warn', `${code(a.name)} has no version here, so next month the same line may bring another one. Write the version that you use, as in ${code(`${a.name}:${EXAMPLE[a.name] || '1.2'}`)}`, `Το ${code(a.name)} δεν έχει έκδοση εδώ, οπότε τον άλλο μήνα η ίδια γραμμή μπορεί να φέρει άλλη. Γράψε την έκδοση που χρησιμοποιείς, όπως ${code(`${a.name}:${EXAMPLE[a.name] || '1.2'}`)}`);
    const s = k?.id && num && today && support(num, lines[k.id], today); if (s?.over) warn('warn', `${name(k)} ${s.line} gets no more fixes${s.ends ? `, since ${day(s.ends)}` : ''}`, `${name(k)} ${s.line}: δεν βγαίνουν πια διορθώσεις${s.ends ? `, από τις ${day(s.ends, 1)}` : ''}`);
    if (sys?.ends && today && sys.ends <= today) warn('warn', `${sys.sys} ${sys.v} gets no more free fixes, since ${day(sys.ends)}`, `Το ${sys.sys} ${sys.v} δεν παίρνει πια δωρεάν διορθώσεις, από τις ${day(sys.ends, 1)}`);
    if (a.name === 'openjdk') warn('warn', `The image ${code('openjdk')} is no longer looked after. ${code('eclipse-temurin')} holds the same Java`, `Το image ${code('openjdk')} δεν συντηρείται πια. Το ${code('eclipse-temurin')} έχει την ίδια Java`);
    if (/^bitnami\//.test(a.name)) warn('warn', `The images of ${code('bitnami')} left Docker Hub on 29 September 2025. Old ones stand under ${code('bitnamilegacy')} and get no more fixes`, `Τα images του ${code('bitnami')} έφυγαν από το Docker Hub στις 29 Σεπτεμβρίου 2025. Τα παλιά βρίσκονται στο ${code('bitnamilegacy')} και δεν παίρνουν διορθώσεις`);
  }
  return { ...a, known: Boolean(k), kind: k?.kind || '', port: k?.port || 0, data: /^(?:postgres|postgis\/postgis|pgvector\/pgvector)$/.test(a.name) ? (num && Number(num.split('.')[0]) < 18 ? k.data : '/var/lib/postgresql') : k?.data || '', major: Number(num.split('.')[0]) || 0, sys: sys?.sys || '', short: name(k) || a.name, brief: T(k ? `${name(k)}${k.kind !== 's' && num ? ` ${num}` : sys?.v ? ` ${sys.v}` : ''}` : code(a.name), k ? `${name(k)}${k.kind !== 's' && num ? ` ${num}` : sys?.v ? ` ${sys.v}` : ''}` : code(a.name)), says: T(about(0), about(1)), warns };
}
/** The name alone, without what explains it. */
const name = k => (k ? k.en.split(',')[0].replace(/^the (?:database|web server|search engine) /, '').replace(/ (?:with|from) .*$/, '') : '');
/** A version to show in "write the version that you use". It is an example and not a recommendation, so it is one that had fixes when this was written. */
const EXAMPLE = { node: '24-alpine', python: '3.14-slim', golang: '1.26', php: '8.5-fpm', ruby: '4.0', nginx: '1.30', postgres: '18', mysql: '8.4', mariadb: '11.8', mongo: '8.0', redis: '8', ubuntu: '26.04', debian: '13', alpine: '3.24', 'eclipse-temurin': '25-jre', caddy: '2', traefik: 'v3', rabbitmq: '4', wordpress: '6' };
/** What an image asks for before it starts: [any of these variables]. */
export const NEEDS = { postgres: ['POSTGRES_PASSWORD', 'POSTGRES_PASSWORD_FILE', 'POSTGRES_HOST_AUTH_METHOD'], 'postgis/postgis': ['POSTGRES_PASSWORD', 'POSTGRES_PASSWORD_FILE', 'POSTGRES_HOST_AUTH_METHOD'], 'pgvector/pgvector': ['POSTGRES_PASSWORD', 'POSTGRES_PASSWORD_FILE', 'POSTGRES_HOST_AUTH_METHOD'], mysql: ['MYSQL_ROOT_PASSWORD', 'MYSQL_ROOT_PASSWORD_FILE', 'MYSQL_ALLOW_EMPTY_PASSWORD', 'MYSQL_RANDOM_ROOT_PASSWORD'], mariadb: ['MARIADB_ROOT_PASSWORD', 'MARIADB_ROOT_PASSWORD_HASH', 'MARIADB_ROOT_PASSWORD_FILE', 'MARIADB_ALLOW_EMPTY_ROOT_PASSWORD', 'MARIADB_RANDOM_ROOT_PASSWORD', 'MYSQL_ROOT_PASSWORD', 'MYSQL_ROOT_PASSWORD_FILE', 'MYSQL_ALLOW_EMPTY_PASSWORD', 'MYSQL_RANDOM_ROOT_PASSWORD'] };
/** A name that promises a secret, and a value that is one: not empty, not a hole such as ${DB_PASSWORD}, not a path to a file. */
export const SECRET = /(?:^|_)(?:PASS(?:WORD|WD|PHRASE)?|PWD|SECRET|TOKEN|API_?KEY|ACCESS_?KEY|SECRET_?KEY(?:_BASE)?|PRIVATE_?KEY|ENCRYPTION_?KEY|APP_KEY|CREDENTIALS?|AUTH)(?:_\w+)?$/i;
export const secret = (key, value) => SECRET.test(key) && !/_(?:FILE|URL|HOST|PORT|USER|USERNAME|NAME|ID|TTL|EXPIR\w*|METHOD|TYPE|LENGTH|ISSUER|AUDIENCE|ALGORITHM|ENABLED|DISABLED|REQUIRED|EMPTY_PASSWORD|RANDOM_ROOT_PASSWORD|EMPTY_ROOT_PASSWORD)$/i.test(key) && !/ALLOW_EMPTY|RANDOM_ROOT/i.test(key) && Boolean(value) && !/\$\{?\{?\s*\w/.test(value) && !/^(?:true|false|yes|no|on|off|\d|none|null|\/.*)$/i.test(value);
