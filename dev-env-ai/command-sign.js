// Is what stands in the field a command that somebody wants explained? This file is small and answers at every key. The words that explain are in command-tell.js, which the page fetches when it needs them. Pure functions, no DOM.
import { parse } from './command-read.js';

const set = s => new Set(s.trim().split(/\s+/));
/** Programs whose name is no word of a sentence, so the name alone says that a command begins. */
const SURE = set(`ffmpeg ffprobe mogrify ls cd pwd cp mv rm mkdir rmdir wc uniq tr tee grep egrep fgrep rg xargs sed awk gawk ln du df chmod chown chgrp tar unzip gzip gunzip dd mkfs mkfs.ext4 mkfs.vfat mkfs.xfs umount lsblk fdisk rsync shred basename dirname realpath readlink md5sum sha1sum sha256sum sha512sum shasum jq printf iconv
 sudo su apt-get apt-cache dpkg add-apt-repository dnf yum pacman apk flatpak systemctl journalctl ps htop killall pkill pgrep lsof ss netstat nohup env printenv unset whereis cls uname whoami adduser useradd usermod userdel passwd crontab poweroff tmux dmesg sysctl ufw bash sh zsh eval exec fg bg disown seq xdg-open pbcopy pbpaste xcode-select xattr diskutil
 curl wget ssh ssh-keygen ssh-copy-id ssh-agent ssh-add scp nslookup traceroute tracert nc ncat netcat ifconfig base64 iptables remove-item ri del rd get-childitem gci dir set-location sl chdir get-content gc copy-item move-item rename-item ren new-item ni md invoke-webrequest iwr invoke-restmethod irm invoke-expression iex set-executionpolicy powershell pwsh start-process saps stop-process spps get-process gps tasklist taskkill where-object foreach-object sort-object measure-object select-object out-file set-content add-content select-string sls findstr get-command gcm ipconfig sfc chkdsk wsl winget
 gh npx bunx uvx pipx psql pg_dump mysqldump sqlite3 javac gcc g++ clang++ cc`);
/** Programs whose name is also a word of a sentence, or the name of something to install. More has to follow before a command begins. */
const ALSO = set(`convert magick identify touch cat more less head tail sort cut diff find stat file tree zip mount truncate split column echo nano vim vi nvim emacs apt brew snap service top kill export source . alias which type where command history clear exit date id uptime free watch time timeout nice sleep shutdown reboot halt hostname man set true false wait jobs yes open clip defaults ping dig host ip openssl gpg erase copy move format choco scoop
 git npm yarn pnpm bun node pip pip3 uv python python3 py pytest conda deactivate docker podman docker-compose kubectl make cargo go composer gem bundle mysql java clang terraform php ruby perl dotnet flutter claude code ollama`);
/** The commands inside those programs that are clear without anything behind them. */
const INSIDE = Object.fromEntries(`git init status add commit push pull fetch checkout switch restore reset revert clean log diff show blame branch merge rebase stash cherry-pick remote tag config reflog bisect submodule worktree rm mv
npm install i ci run start test uninstall remove update outdated audit init create ls publish
yarn install add remove run dev build start test dlx
pnpm install i add remove run dev build start test dlx
bun install add remove run dev build start test
pip install uninstall freeze list show
pip3 install uninstall freeze list show
pipx install run
uv sync add run venv pip tool
conda create install activate deactivate
docker run exec build ps images stop start restart kill rm rmi logs pull push system volume container image compose
podman run exec build ps images stop start restart kill rm rmi logs pull push system
docker-compose up down logs ps exec build pull stop restart
kubectl get apply delete logs describe exec
cargo build check run test install add new init
go run build test install get mod
composer install require update
gem install
bundle install exec
terraform init plan apply destroy
dotnet run build new add
flutter create run doctor
ollama run pull
apt update upgrade full-upgrade install remove purge autoremove clean search show list
brew install uninstall remove update upgrade list search cleanup doctor services tap shellenv
snap install remove
choco install upgrade uninstall search
scoop install update uninstall search
service
openssl rand
make install clean build test all check dist
exit 0 1`.split('\n').map(l => { const [a, ...b] = l.split(' '); return [a, new Set(b)]; }));
/** Every program that is known here, for the test that holds these lists against the book. */
export const PROGRAMS = new Set([...SURE, ...ALSO]);

// What only a command has: an option, a program that hands on to the next one, a file for the output, a path, a variable, several file names at once.
const SIGN = /(?:^|\s)--?[A-Za-z][\w-]*(?=[\s=:;|&,]|$)|(?:^|\s)-\w*\d|\s-(?=\s|$)|\s\|\|?\s?|&&|\S;\s|\s\d?>>?\s*(?!\s*=?\s*v?\d+(?:\.|\s|$))\S|\s<\s*\S|<\(|<<|(?:^|[\s"'=:])(?:~|\.{1,2})?\/[\w.*~-]|(?:^|\s)(?:~|\.{1,2})(?=\s|$)|:\/\/|\s\/$|(?:^|\s)\S*\*(?:\.\w+)?(?=\s|$)|\$[\w({]|\s\/[a-z]+\b|\\\S|(?:^|\s)@\{?\w|\s[A-Z][A-Z\d_]*=|\s\+x\b|\s[ugoa]+[+-][rwx]+\b|\w@[A-Za-z][\w-]*\.\w/i;
/** What stands in front of a file that a program runs. */
const RUNS = /^(?:node|python3?|py|ruby|php|perl|bash|sh|zsh|source|deno run|go run|bun(?: run)?|java -jar)\s+(?!(?:node|vue|next|react|express|three|nuxt|nest|d3|chart|alpine|ember|backbone|discord|p5|socket|electron|solid|phaser|babylon)\.(?:js|io)\b)[\w./-]+\.(?:m?[jt]s|py|rb|php|pl|sh|go|jar)(?=\s|$)/i;
/** Words of a sentence. No program takes them, so what they stand in is no command: "docker compose tutorial", "find a page with /about in it". */
const PROSE = /(?:^|\s)(?:how|what|why|when|which|vs|versus|or|and|with|without|for|in|on|to|from|the|an|my|your|is|are|using|please|instead|not|does|doesn't|don't|cannot|can't|like|at|into|about|that|this|should|want|need)(?=\s|[?!,]|\.(?:\s|$)|$)|[?!]\s*$|[α-ωά-ώ]/i;
/** The same for a command that shows itself by nothing but its first words: "git merge conflict", "bash while loop". */
const TOPIC = /(?:^|\s)(?:conflicts?|errors?|tutorials?|examples?|meaning|failed|fails|failing|working|work|guide|help|problem|issues?|says?|said|rejected|denied|refused|missing|vulnerabilities|packages?|files?|history|best|difference|between|convention|cheat|sheet|commands?|linux|every|one|line|loop|function|statement|arguments?|script|foundation)(?=\s|[?!,]|\.(?:\s|$)|$)/i;
/** What a program says when it fails is not what somebody typed. */
const FAILED = /^npm\s+(?:WARN|ERR!|error|warn|notice)\b|^[\w./-]+(?:\s+\w[\w./-]*)?:\s|:\s+(?:no such|exec format|command not found|not found|cannot|can't|permission denied)/i;
const CRON = /^(?:(?:\*|\d[\d,-]*)(?:\/\d+)?\s+){2}(?:(?:\*|\d[\d,-]*)(?:\/\d+)?\s+){2}(?:\*|[\d,-]+|[A-Za-z]{3}(?:[,-][A-Za-z]{3})*)(?:\/\d+)?(?=\s|$)|^@(?:reboot|hourly|daily|midnight|weekly|monthly|yearly|annually)(?=\s|$)/;
/** The signs of a shell that somebody may ask about alone. command-signs.js has a line for each. */
export const LONE = /^(?:&&|\|\|?|&|;|>>?|<|<<|2>|2>&1|&>|1>&2|\$\(\)|\$\(…\)|\$\(\.\.\.\)|`|``|~|\.\.?|-|--|\*|\?|\$\?|\$\$|\$!|\$0|\$1|\$@|\$#|!!|!\$|#|#!|#!\/bin\/(?:ba)?sh|#!\/usr\/bin\/env|\\|\/|(?:>\s?|[12]>\s?|&>\s?)?\/dev\/null(?:\s2>&1)?|\$PATH|PATH|\$HOME|\$\{\}|\{\}|\[\]|\[\[ ?\]\]|@|%|\^C|ctrl ?\+ ?c)$/i;

const first = s => { const p = parse(s); for (const x of p.steps) for (const w of x.words) if (!/^(?:then|do|done|fi|else|if|elif|while|until|\{|\}|!|for|in|esac)$/.test(w.text)) return w.text.replace(/^.*[/\\](?=.)/, '').replace(/\.exe$/i, ''); return p.steps[0]?.sets.length ? '=' : p.steps[0]?.into.length ? '>' : ''; };
/** Only Windows does not care about capital letters. */
const WINDOWS = /^(?:[a-z]+-[a-z]+|rd|dir|copy|move|del|erase|ren|md|cls|type|iwr|irm|iex|gci|gc|ni|ri|sl|sls|gps|gcm|spps|saps|tasklist|taskkill|findstr|ipconfig|sfc|chkdsk|format|wsl|winget|choco|scoop|powershell|pwsh)$/i, small = w => (WINDOWS.test(w) ? w.toLowerCase() : w), known = w => PROGRAMS.has(small(w)), own = w => SURE.has(small(w));
/** Programs of the first list that take plain words: "cp old new", "systemctl status nginx". After the others something like a file or an option has to come. */
const PLAIN = /^(?:sudo|su|ls|cd|cp|mv|rm|mkdir|rmdir|wc|ln|chmod|chown|ps|killall|pkill|pgrep|whereis|unset|adduser|useradd|userdel|passwd|apt-get|apt-cache|dnf|yum|pacman|apk|flatpak|systemctl|ufw|tmux|rd|del|md|ren|npx|bunx|uvx|pipx|gh|wsl|winget|ssh|ping)$/i;
/** Programs that are words of a sentence too, but not when a file or an address is all that follows: "cat notes.txt". */
const FILES = /^(?:convert|magick|identify|cat|less|more|head|tail|touch|nano|vim|vi|nvim|source|\.|diff|stat|file|open|tree|zip|sort|ping|dig|host|code|sqlite3)(?:\s+(?!(?!(?:index|main|app|server|test|script|config)\.js$)\w+\.(?:js|io)$)(?:[\w-]*\.\w[\w.-]*|\S*\w\/\S*))+$/;
/** Whether git, with this word behind its command, is what somebody typed: "git checkout main", and not "git commit history". */
const forGit = ([, sub, third, ...rest]) => !third || rest.length < 3 && (/^(?:checkout|switch|merge|rebase|stash|branch|bisect|submodule|worktree|remote|tag|restore|rm|mv|show|config)$/.test(sub) || /[./~^]|^(?:origin|upstream|main|master|HEAD)$/.test(third));
/** 2: surely a command. 1: a command when the text is nothing else. 0: none. */
export function looks(text) {
  const s = text.trim(); if (!s || s.length > 4000) return 0; if (CRON.test(s)) return 2;
  const lines = s.replace(/[\\`]\n/g, ' ').split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'); if (!lines.length) return 0; const doc = /<<-?\s*["']?(\w+)/.exec(s), loop = /^(?:for|while|until|if)\s.*(?:;|\n)\s*(?:do|then)\b/s.test(s);
  const w = first(s), more = s.slice(s.toLowerCase().indexOf(w.toLowerCase()) + w.length); if (loop) return 2; if (/^[\w.-]+\(\)\s*\{|^:\(\)/.test(s)) return 2; if (w === '>' || (w === '=' && /^[A-Za-z_]\w*=\S*$/.test(s))) return w === '>' && /^>{1,2}\s*[\w./~-]+$/.test(s) ? 1 : 0; if (!w) return 0;
  if (/^(?:\.{1,2}|~)?\/[\w.@/-]+(?:\s|$)/.test(s)) return /^(?:\.{1,2}|~)\/\S+\.?\S*(?:\s+-{0,2}\S+){0,8}$/.test(s) ? 1 : known(w) ? 2 : 0; if (!known(w)) return 0;
  if (lines.length > 1 && !doc && !loop && !lines.every(l => known(first(l)) || /^[A-Za-z_]\w*=|^(?:\.{1,2}|~)\//.test(l))) return 0;
  const quiet = more.replace(/"[^"]*"|'[^']*'/g, ''), bare = quiet.replace(/\s[ai](?=\s|$)/g, ' '), l = s.split(/\s+/); if (FAILED.test(w + quiet) || (PROSE.test(own(w) ? bare.replace(/[α-ωά-ώ]/gi, 'x') : bare) && !doc)) return 0;
  if (SIGN.test(more)) return RUNS.test(s) && !SIGN.test(more.replace(/^\s+\S+/, '')) && !/^\S+\s+(?:~|\.)?\//.test(s) ? 1 : 2; if (/^[A-Z][A-Z\d_]*=\S*\s+\S/.test(s)) return 2; if (RUNS.test(s) || FILES.test(s) || /^(?:e?grep|rg|sed|awk)\s+\S+(?:\s+[\w-]+\.[a-z]\w{1,4})+$/.test(s)) return 1; if (TOPIC.test(bare) || l.length > 6) return 0;
  if (own(w)) return l.length === 1 || PLAIN.test(l[0]) && !/^rm\s+rf\b/.test(s) || /[\d./~]/.test(quiet) ? 1 : 0; const inside = INSIDE[w]; return inside && l[1] && (w === 'git' ? inside.has(l[1]) && forGit(l) : w === 'service' ? /\s(?:start|stop|restart|reload|status)$/.test(s) : inside.has(l[1])) ? 1 : 0;
}

const EN = [
  /^(?:please\s+)?(?:can you\s+|could you\s+)?(?:explain|describe)(?:\s+(?:to me|me))?(?:\s+what)?\s+(?:the\s+|this\s+|that\s+)?(?:(?:shell\s+|bash\s+|linux\s+|terminal\s+)?(?:command|line|script|one-?liner)\b\s*:?\s*)?(?<c>.+?)(?:\s+does)?$/is,
  /^what\s+(?:does|do|will|would)\s+(?:the\s+|this\s+|that\s+)?(?:(?:shell\s+|bash\s+|linux\s+|terminal\s+)?(?:command|line|script)\b\s*:?\s*)?(?<c>.+?)\s+(?:actually\s+|really\s+|even\s+)?(?:do|does|mean|stand for|change)(?:\s+(?:exactly|to my (?:computer|system|files)))?$/is,
  /^what\s+(?:does|do)\s+(?:the\s+|this\s+)?(?:command\s+)?(?:do|mean)\s*:?\s+(?<c>.+)$/is,
  /^what(?:'s|\s+is|\s+are)\s+(?:the\s+|this\s+)?(?:command\s+|line\s+)?(?<c>\S+\s.+|\/dev\/null|\$\S{1,4}|[^\w\s]{1,4}|2>&1)$/is,
  /^(?:is|are)\s+(?:it\s+|this\s+)?(?:safe|dangerous|ok|okay|bad|risky|harmful)\s+(?:to\s+(?:run|use|do|paste|type)\s+)?(?:(?:this|the)\s+)?(?:command\s*:?\s*)?(?<c>.+)$/is,
  /^(?:is|are)\s+(?:the\s+|this\s+)?(?:command\s+)?(?<c>.+?)\s+(?:safe|dangerous|ok|okay|bad|risky|harmful)(?:\s+to\s+(?:run|use|do))?$/is,
  /^what\s+(?:happens|will happen|would happen)\s+(?:if|when)\s+(?:i|you|we)\s+(?:run|type|use|do|paste|enter)\s+(?<c>.+)$/is,
  /^(?:should|can|may|could)\s+i\s+(?:safely\s+)?(?:run|paste|type|use)\s+(?:this\s*:\s*)?(?<c>.+)$/is,
  /^(?:the\s+)?(?:meaning|explanation)\s+of\s+(?<c>.+)$/is, /^(?<c>.+?)\s+(?:meaning|explained|explanation|explain|what does (?:it|this) (?:do|mean)|means what)$/is,
];
const EL = [
  /^(?:τι\s+(?:κάνει|κανει|κάνουν|κανουν|σημαίνει|σημαινει|σημαίνουν|σημαινουν|είναι|ειναι|θα\s+κάνει|θα\s+κανει))\s+(?:(?:η|αυτή\s+η|αυτη\s+η)\s+(?:εντολή|εντολη|γραμμή|γραμμη)\s*:?\s+|(?:το|αυτό\s+το|αυτο\s+το|αυτό|αυτο|αυτή|αυτη|η|ο)\s*:?\s+)?(?<c>.+)$/isu,
  /^(?:μπορείς\s+να\s+μου\s+|μπορεις\s+να\s+μου\s+|θέλω\s+να\s+μου\s+|θελω\s+να\s+μου\s+)?(?:εξήγησ\S*|εξηγησ\S*|εξηγήσ\S*)(?:\s+(?:μου|μας))?(?:\s+(?:τι\s+(?:κάνει|κανει)))?\s+(?:(?:την|τη|αυτή\s+την|αυτη\s+την|η)\s+(?:εντολή|εντολη|γραμμή|γραμμη)\s*:?\s+|(?:το|αυτό\s+το|αυτό|αυτο)\s*:?\s+)?(?<c>.+)$/isu,
  /^(?:είναι|ειναι)\s+(?:ασφαλ\S+|επικίνδυν\S+|επικινδυν\S+|κακό|κακο|εντάξει|ενταξει)\s+(?:(?:να\s+(?:τρέξω|τρεξω|κάνω|κανω|γράψω|γραψω|βάλω|βαλω|εκτελέσω|εκτελεσω))\s+)?(?:(?:η|την|τη)\s+(?:εντολή|εντολη)\s*:?\s+|(?:το|αυτό|αυτο)\s*:?\s+)?(?<c>.+)$/isu,
  /^(?:τι\s+(?:θα\s+)?(?:γίνει|γινει|γίνεται|γινεται|συμβαίνει|συμβαινει)\s+(?:αν|όταν|οταν)|(?:μπορώ|μπορω)\s+να|(?:να))\s+(?:τρέξω|τρεξω|γράψω|γραψω|κάνω|κανω|εκτελέσω|εκτελεσω|τρέξεις|τρεξεις)\s+(?:(?:την|τη)\s+(?:εντολή|εντολη)\s*:?\s+|(?:το|αυτό|αυτο)\s*:?\s+)?(?<c>.+)$/isu,
];
const ENDS = /\s+(?:(?:in|on)\s+(?:the\s+)?(?:linux|unix|ubuntu|bash|zsh|a\s+shell|shell|terminal|command\s+line|windows|mac(?:os)?|a\s+mac|powershell|cmd|a\s+command|a\s+script|cron(?:tab)?|git|docker)|(?:command|commands)(?:\s+(?:in|on)\s+(?:linux|ubuntu|a\s+mac|mac|bash))?|(?:στο|στα|στη|στην|σε)\s+(?:linux|ubuntu|τερματικό|τερματικο|bash|shell|mac|windows|powershell|εντολή|εντολη|μια\s+εντολή|μια\s+εντολη)|(?:ακριβώς|ακριβως|exactly|please|παρακαλώ|παρακαλω|pls))$/iu;
const pull = (s, whole) => { let t = s.trim(); if (LONE.test(t)) return t; for (let i = 0; i < 4; i++) { const a = t; t = t.replace(/\s*[?;\u037e]+$/, m => (/\\$/.test(t.slice(0, -m.length)) || (!whole && /\$$/.test(t.slice(0, -m.length))) ? m : '')).replace(ENDS, '').trim(); const q = /^(["'`«“‘])(.+)(["'`»”’])$/s.exec(t); if (q && '"\'`«“‘'.indexOf(q[1]) === '"\'`»”’'.indexOf(q[3]) && !q[2].includes(q[1])) t = q[2].trim(); if (t === a) break; } return t; };
/** "the -p flag in mkdir", "-r in rm", "το -p στο mkdir": the option together with its program. */
const option = s => { const m = /^(?:the\s+|το\s+|(?:η\s+)?(?:επιλογή|επιλογη)\s+|the\s+option\s+)?(--?[A-Za-z][\w-]*)(?:\s+(?:flag|option|switch|parameter|argument|επιλογή|επιλογη))?(?:\s+(?:do|does|mean))?\s+(?:in|for|of|with|on|στο|στη|στην|στον|του|της|με)\s+(?:the\s+|a\s+|το\s+|τη\s+|την\s+)?([\w.-]+(?:\s+[a-z][\w-]*)?)(?:\s+(?:command|εντολή|εντολη))?$/iu.exec(s); return m && known(m[2].split(/\s/)[0]) ? `${m[2]} ${m[1]}` : null; };
const flagOf = s => { const m = /^what\s+does\s+(?:the\s+)?(--?[A-Za-z][\w-]*)(?:\s+(?:flag|option|switch|parameter|argument))?\s+(?:do|mean)\s+(?:in|for|with|on)\s+(?:the\s+)?(.+?)$/i.exec(s.replace(/\s*\?+$/, '')); return m && option(`${m[1]} in ${pull(m[2])}`); };

/**
 * The command in a text: { code, el, sure, sign, asked } or null. el: the sentence around it is Greek. sure: it goes before everything else that the page could make of the text. sign: it is only a sign of the shell, as &&. asked: somebody asks about it in words.
 */
export function command(text) {
  const s = String(text).trim(); if (!s) return null; const flag = flagOf(s); if (flag) return { code: flag, el: false, sure: true, sign: false, asked: true };
  const said = pull(s, true); for (const [list, el] of [[EN, false], [EL, true]]) for (const re of list) {
    const m = re.exec(said); if (!m) continue; const c = pull(m.groups.c), named = /\b(?:command|line|script|one-?liner|run|paste|type)\b|εντολ|τρ[έε]ξ|γραμμ/iu.test(s.slice(0, Math.max(0, s.indexOf(c)))), o = option(c); if (o) return { code: o, el, sure: true, sign: false, asked: true };
    if (LONE.test(c)) return { code: c, el, sure: true, sign: true, asked: true }; const n = looks(c); if (n) return { code: c, el, sure: n === 2 || named || (own(c.split(/\s+/)[0]) && /\s/.test(c)), sign: false, asked: true }; if (known(c) && (own(c) || re === list[0] || re === list[1]) && !INSIDE[c]) return { code: c, el, sure: named || own(c), sign: false, asked: true };
    if (!PROSE.test(c) && /^[\w./-]+(?:\s+\S+)*\s+--?\w/.test(c)) return { code: c, el, sure: true, sign: false, asked: true };
  }
  const cron = /^(?:cron(?:tab)?|schedule)\s*:?\s+(?=\S)(.+)$/is.exec(s); if (cron && CRON.test(cron[1])) return { code: cron[1], el: false, sure: true, sign: false, asked: false }; if (LONE.test(s) && s.length > 1 && !/^(?:PATH|\.\.|--|\[\])$/i.test(s)) return { code: s, el: false, sure: false, sign: true, asked: false };
  const n = looks(s); return n ? { code: s, el: false, sure: n === 2, sign: false, asked: false } : null;
}
