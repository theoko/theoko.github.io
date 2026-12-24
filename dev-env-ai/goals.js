// What somebody wants to build, when the request names no tool: "a website", "an app for my phone", «θέλω να φτιάξω ένα παιχνίδι». No DOM and no network.
import { plain } from '../assets/lib/alike.js'; import { detect } from './planner.js';

/** Greek words without accents, and what they are for the lists of this page. Beginnings of words; "=" stands for the whole word and "+" joins words that follow each other. */
const WORDS = `
μηχανικ+μαθησ: machine learning
βαθια+μαθησ βαθιασ+μαθησ: deep learning
επιστημ+δεδομεν αναλυσ+δεδομεν: data science
τεχνητ+νοημοσυν: ai
βασ+δεδομεν βασεισ+δεδομεν =βαση =βασεισ: database
ηλεκτρονικ+καταστημ: online shop
εφαρμογ+για+κινητ εφαρμογ+κινητ εφαρμογ+στο+κινητ εφαρμογ+για+τηλεφων εφαρμογ+για+smartphone: mobile app
επεκτασ+για+=vs+code επεκτασ+για+το+=vs+code επεκτασ+του+=vs+code επεκτασ+=vs+code επεκτασ+για+=vscode επεκτασ+για+το+=vscode επεκτασ+του+=vscode επεκτασ+=vscode: vs code extension
εφαρμογ+για+υπολογιστ εφαρμογ+υπολογιστ προγραμμα+για+υπολογιστ: desktop app
γραμμη+εντολων τερματικ: command line tool
ιστολογ =μπλογκ: blog
ιστοσελιδ ιστοτοπ ιστοχωρ σελιδ =σαιτ: website
εφαρμογ: app
διαδικτυακ+εφαρμογ εφαρμογ+ιστου =web+εφαρμογ: web app
παιχνιδ: game
στατιστικ: statistics
διπλωματικ πτυχιακ διατριβ: thesis
βιντεο: video
ρομποτ: robot
=μποτ: bot
=ντισκορντ =ντισκορ: discord
=τελεγκραμ =τελεγραμ: telegram
μαθω+προγραμματισμ αρχαρι ξεκινησω+προγραμματισμ μαθω+να+προγραμματιζ μαθω+κωδικα: learn to code
σημειωματαρι: notebook
κοντεινερ: containers
επεκτασ+για+chrome επεκτασ+για+τον+chrome επεκτασ+του+chrome επεκτασ+στον+chrome επεκτασ+chrome: chrome extension
επεκτασ+για+firefox επεκτασ+για+τον+firefox επεκτασ+του+firefox επεκτασ+firefox: firefox extension
επεκτασ+για+browser επεκτασ+για+τον+browser επεκτασ+του+browser επεκτασ+browser επεκτασ+για+περιηγητ επεκτασ+για+τον+περιηγητ επεκτασ+περιηγητ επεκτασ+φυλλομετρητ: browser extension
τρισδιαστατ: 3d
τεκμηριωσ: documentation
πινακ+ελεγχ: dashboard
εκδοσ: version
=παιθον =πυθον: python
=τζαβασκριπτ =γιαβασκριπτ: javascript
=τζαβα =γιαβα: java
=ντοκερ: docker
=ριακτ: react
=τζανγκο: django
=νοουντ: node
=ποστγκρεσ =ποστγκρε: postgres
=γκιτ: git
=γουορντπρεσ =γουορντπρεσσ: wordpress
=λαραβελ: laravel
=και =κι: and
=με =μαζι: with
=σε: in
=ή =η: or
=για: for
=θελω =χρειαζομαι =εγκαταστησε =εγκατασταση =βαλε =στησε =φτιαξε: install
`.trim().split('\n').flatMap(l => { const [from, to] = l.split(': '); return from.split(' ').map(f => ({ parts: f.split('+').map(p => ({ whole: p[0] === '=', at: p.replace('=', '') })), to })); }).sort((a, b) => b.parts.length - a.parts.length);

/** A request with Greek words, in the words that this page knows. A word that it does not know stays, and so does everything in Latin letters. */
export function inEnglish(text) {
  if (!/[α-ωά-ώ]/i.test(text)) return String(text); const l = String(text).split(/(\s+|[,;()«»"!?]+|\.(?=\s|$))/).filter(Boolean), words = l.map((w, i) => ({ w: plain(w), i })).filter(x => /[\p{L}\p{N}]/u.test(x.w)), out = [...l];
  for (let i = 0; i < words.length;) {
    const hit = WORDS.find(({ parts }) => parts.every((p, k) => { const w = words[i + k]?.w; return w && (p.whole ? w === p.at : w.startsWith(p.at)) && (!k || /^\s+$/.test(l.slice(words[i + k - 1].i + 1, words[i + k].i).join(''))); }));
    if (!hit) { i++; continue; } out[words[i].i] = hit.to; for (let k = 1; k < hit.parts.length; k++) for (let j = words[i + k - 1].i + 1; j <= words[i + k].i; j++) out[j] = ''; i += hit.parts.length;
  }
  return out.join('');
}

/**
 * Goals and the ways to reach them that this page has checked commands for: the question, the words, and [a name that detect() knows, what speaks for it].
 * They are a choice for the visitor. The page never takes one of them by itself.
 */
export const GOALS = [
  ['a database', /\bdata ?bases?\b|\bsql\b/, [['PostgreSQL', 'the usual choice for a new project'], ['MySQL', 'what WordPress and many PHP sites use'], ['SQLite', 'one file, no server to run'], ['MongoDB', 'documents in place of tables'], ['Redis', 'a cache or a queue in memory']]],
  ['a mobile app', /\b(?:mobile|phone|smartphone|cell ?phone) apps?\b|\bapps? (?:for|on) (?:my |the |a )?(?:mobile|phones?|smartphones?|cell ?phones?)\b/, [['Flutter', 'one code for Android and iPhone, in Dart'], ['React Native', 'one code for both, in JavaScript'], ['Android Studio', 'Android alone, in Kotlin or Java']], 'An app for iPhone is built on a Mac with Xcode, whichever you take.'],
  ['a desktop app', /\bdesktop (?:apps?|applications?|programs?|software)\b/, [['Electron', 'HTML and JavaScript, a large download'], ['Tauri', 'HTML with Rust behind it, a small download'], ['Flutter', 'Dart, the same code as on a phone'], ['.NET', 'C#, most of all for Windows']]],
  ['a game', /\b(?:video ?)?games?\b|\bgamedev\b/, [['Godot', 'an editor for 2D and 3D games, free'], ['Pygame', 'small 2D games in Python'], ['C++', 'an engine of your own']]],
  ['a Discord bot', /\bdiscord\b[^,.;]{0,30}\bbots?\b|\bbots?\b[^,.;]{0,30}\bdiscord\b(?: servers?)?/, [['discord.js', 'in JavaScript'], ['discord.py', 'in Python']]],
  ['a Telegram bot', /\btelegram\b[^,.;]{0,30}\bbots?\b|\bbots?\b[^,.;]{0,30}\btelegram\b/, [['grammY', 'in JavaScript'], ['python-telegram-bot', 'in Python']]],
  ['a bot', /\b(?:slack|chat|trading)?[ -]?bots?\b/, [['Python', 'has a library for almost every service'], ['Node.js', 'the same in JavaScript'], ['discord.js', 'a bot for Discord'], ['grammY', 'a bot for Telegram']]],
  ['web scraping', /\bscrap(?:e|er|ers|ing)\b|\bcrawl(?:er|ers|ing)?\b/, [['Python', 'requests, Beautiful Soup and Scrapy'], ['Node.js', 'Playwright and Puppeteer, which drive a browser']]],
  ['something with AI', /\bai\b|\bllms?\b|\bchat ?bots?\b|\bchat ?gpt\b|\bopenai\b|\bartificial intelligence\b|\blanguage models?\b/, [['Ollama', 'a model that runs on your own computer'], ['Claude API', 'your own program that talks to Claude, paid by use'], ['Python', 'the libraries of most providers of models'], ['PyTorch', 'to train or change a model yourself']]],
  ['statistics', /\bstatistics?\b|\bstatistical\b|\beconometrics\b/, [['RStudio', 'R with its usual editor'], ['Data science', 'Python with pandas and notebooks'], ['Julia', 'fast numerical work']]],
  ['an API', /\bapis?\b|\bback ?end\b|\bmicroservices?\b|\bweb services?\b|\bweb server\b/, [['FastAPI', 'Python, with documentation that writes itself'], ['Express', 'JavaScript, small'], ['Spring Boot', 'Java, for large systems'], ['Go', 'one small program without anything else'], ['ASP.NET', 'C#']]],
  ['documentation', /\bdocumentation(?: (?:web ?)?(?:sites?|pages?))?\b|\bdocs? (?:web ?)?(?:sites?|pages?)\b/, [['MkDocs', 'pages from Markdown files, with one file of settings'], ['VitePress', 'the same in JavaScript, fast to open'], ['Docusaurus', 'a larger site with versions and a blog, in React']]],
  ['something in 3D', /\b3d (?:web ?)?(?:sites?|pages?|scenes?|graphics|animations?|viewers?)\b/, [['Three.js', 'in a web page, in JavaScript'], ['Godot', 'an editor for games and other programs']]],
  ['a dashboard', /\bdashboards?\b/, [['Streamlit', 'a page from a few lines of Python'], ['Dash', 'charts that react to a click, in Python'], ['Next.js', 'a page of your own design, in JavaScript']]],
  ['a blog or a static site', /\b(?:static|markdown) (?:web ?)?(?:sites?|pages?|blogs?)(?: generators?)?\b|\b(?:web ?)?blogs?(?: (?:web ?)?(?:sites?|pages?))?\b/, [['WordPress', 'you write in the browser, on a server with PHP'], ['Hugo', 'pages from Markdown files, one small program'], ['Jekyll', 'the same in Ruby, and GitHub Pages builds it by itself'], ['Eleventy', 'the same in JavaScript'], ['Astro', 'Markdown too, with parts of React or Vue where you need them']]],
  ['a website', /\bweb ?-?(?:sites?|pages?|apps?|applications?|development|dev)\b|\bsites?\b|\blanding pages?\b|\b(?:online|web) (?:shop|store)s?\b|\be-?(?:shops?|commerce)\b|\bportfolio\b|\bfront ?end\b|\bfull ?-?stack\b|\bhtml\b|\bcss\b/, [['WordPress', 'a site that you write in the browser'], ['Astro', 'pages with mostly text, very fast'], ['Next.js', 'a web app in JavaScript with React'], ['Django', 'users, forms and a database, in Python'], ['Laravel', 'the same in PHP']]],
  ['a thesis or a paper', /\b(?:thesis|theses|dissertation|academic paper|scientific paper|research paper)\b/, [['LaTeX', 'the usual way to write one with formulas']]],
  ['work with video', /\b(?:edit|convert|cut|compress|join)\w* (?:a |the |my |some )?videos?\b|\bvideo (?:editing|editor|conversion|converter)\b|\bvideos?\b/, [['FFmpeg', 'cuts, joins and converts, by command']]],
  ['electronics', /\brobot(?:s|ics)?\b|\bmicrocontrollers?\b|\belectronics\b|\bsensors?\b/, [['Arduino', 'programs for small boards'], ['Python', 'for a Raspberry Pi']]],
  ['running programs on servers', /\bdev ?-?ops\b|\bci\/cd\b|\bdeploy(?:ment|ing)?\b|\bcloud\b|\bservers?\b/, [['Docker', 'programs packed with all they need'], ['Terraform', 'servers and networks from a file'], ['Ansible', 'the same set up on many machines'], ['kubectl', 'to work with a Kubernetes cluster']]],
  ['a command line tool', /\bcommand[ -]line (?:tools?|apps?|programs?|utilit(?:y|ies))\b|\bcli(?: tools?| apps?)?\b/, [['Python', 'quick to write'], ['Go', 'one file that runs anywhere'], ['Rust', 'the same, with the most speed']]],
  ['learning to program', /\blearn(?:ing)?(?: how)?(?: to)? (?:code|coding|programming|program)\b|\b(?:start|begin)(?:ning)? (?:to code|coding|programming)\b|\bbeginners?\b/, [['Python', 'the usual first language'], ['Node.js', 'JavaScript, the language of web pages'], ['Java', 'what many schools and universities teach']]],
  ['an app', /\bapps?\b|\bapplications?\b/, [['Flutter', 'for phones, Android and iPhone'], ['Next.js', 'in the browser'], ['Electron', 'for computers']]],
].map(([name, words, ways, note]) => ({ name, words, ways: ways.map(([way, why]) => ({ way, why })), ...(note && { note }) }));

const SMALL = new Set('a an the my our your own some first new another simple small basic little easy free good nice personal professional modern fast business company shop restaurant online mobile web desktop full complete 2d 3d for with in on of from and to scratch zero home beginners code coding myself yourself me us it kids fun using without'.split(' ')), MIKRA = new Set('ενα εναν μια μιασ ενοσ το τα τη την τησ του των ο η οι δικο δικη μου μασ σου μονοσ μονη απλο απλη απλεσ μικρο μικρη δωρεαν νεο νεα καινουργιο καινουρια πρωτο πρωτη δικια για με σε στο στη στην απο το μηδεν επιχειρηση εταιρεια εστιατοριο μαγαζι'.split(' '));
/** Is a text about its goals and nothing else? "A simple website" is, "a board game" and "a website about the war" are not, because a page of an encyclopedia answers them better. */
export function onlyGoals(text) {
  let s = plain(inEnglish(text)); const had = s; for (const g of GOALS) s = s.replace(new RegExp(g.words, 'g'), ' ');
  return s !== had && s.split(/[^\p{L}\p{N}]+/u).every(w => !w || SMALL.has(w) || MIKRA.has(w));
}

const DATABASES = ['postgres', 'mysql', 'sqlite', 'mongodb', 'redis', 'firebase'];
/** What stands next to a project and does not say what it is made with. “A website with Docker” still leaves the website open. */
const BESIDE = new Set([...DATABASES, 'rabbitmq', 'git', 'gh', 'docker', 'nginx', 'vscode', 'neovim', 'postman']);
/** Languages. “A game in Python” says in what, and leaves open with which library. */
const LANGUAGES = new Set(['node', 'typescript', 'python', 'php', 'ruby', 'java', 'go', 'rust', 'dotnet', 'elixir']);
/**
 * What a request leaves open, in the words of inEnglish(). When it names no tool, that is every goal in it, in the order of the text and three at most. When it names tools, it is a database that none of them is, and the other goals only while every tool is one that stands beside a project. When all that it names is a language, a goal comes with the ways in that language. others: how many names it has that this page only links to. stacks: how many frameworks were found in it.
 */
export function goalsIn(text, tools = [], others = 0, stacks = detect(text, true).stacks.length) {
  let s = plain(text); const l = []; for (const g of GOALS) { const m = g.words.exec(s); if (!m) continue; l.push({ g, at: m.index }); s = s.replace(new RegExp(g.words, 'g'), x => ' '.repeat(x.length)); }
  const goals = l.sort((a, b) => a.at - b.at).map(x => x.g); if (!tools.length) return goals.slice(0, 3); if (others) return [];
  const made = !tools.every(t => BESIDE.has(t)), met = g => g.name === 'learning to program' || g.ways.some(({ way }) => tools.some(t => detect(way, true).why.get(t) === 'You asked for it'));
  const base = tools.some(t => DATABASES.includes(t)), said = tools.filter(t => LANGUAGES.has(t)).map(t => (t === 'typescript' ? 'node' : t)), language = !stacks && said.length > 0 && tools.every(t => LANGUAGES.has(t) || BESIDE.has(t)), inIt = g => ({ ...g, ways: g.ways.filter(({ way }) => { const d = detect(way, true); return d.stacks.length > 0 && said.some(t => d.tools.includes(t)); }) });
  if (language) { const l = goals.filter(g => (g.name === 'a database' ? !base : !met(g))).map(g => (g.name === 'a database' ? g : inIt(g))).filter(g => g.ways.length); if (l.length) return l.slice(0, 3); }
  return goals.filter(g => (g.name === 'a database' ? !base : !made && !met(g))).slice(0, 3);
}
/** The request with one of the ways in it, as somebody would have typed it. */
export const having = (text, way) => `${text.trim().replace(/[.!?;]+$/, '')} ${/[α-ωά-ώ]/i.test(text) ? 'με' : 'with'} ${way}`;
