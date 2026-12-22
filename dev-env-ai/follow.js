// A pasted guide as steps that a terminal can follow: which folder each command belongs in, what runs by itself, what a person has to do, and what stays out. No DOM, and nothing in here runs a command.
import { forOs } from './guide.js'; import { isLinux } from './linux.js';

/** Commands that keep running. They get a task of their own, or everything after them would wait forever. */
const LONG = [
  /^(npm|pnpm|yarn|bun)( run)? (start|dev|serve|watch|storybook|preview)\b/, /^(fastapi|flask|next|nuxt|astro|ng|expo|mkdocs|hugo|php artisan|symfony|(bin\/)?rails)\b.* (run|dev|start|serve|server|s)\b/, /\bmanage\.py runserver\b|\bspring-boot:run\b|\bbootRun\b/,
  /^(uvicorn|gunicorn|streamlit|jupyter|celery|air|nodemon|foreman|overmind|redis-server|http\.server|http-server|serve)\b|^vite( dev| preview)?$/, /^(go|cargo|dotnet|flutter) run\b|^kubectl port-forward\b/,
  /^docker(-| )compose (?=.*\bup\b)(?!.*( -d\b| --detach\b| --wait\b))|^docker(-| )compose (watch\b|logs\b.* (-f|--follow)\b)|^(make|just|task|rake) (server|serve|dev|run|start|watch)\b/, /^docker run (?!.*( -d\b| --detach\b)).*(-p|--publish)\b/, /^(python3?|node|ruby|deno run|ts-node|tsx|java -jar) ([\w.-]+[/\\])*(main|app|server|run|index|start|bot|wsgi|asgi)\.\w+/,
], WRAP = /^(npx|pnpx|bunx|uvx|uv run|poetry run|pipenv run|bundle exec|python3? -m) (?=\S)/, long = c => LONG.some(re => re.test(c) || re.test(c.replace(WRAP, '')));
/** Asks a program that has to be running already. */
const ASKS = /^(curl|wget)\b.*\b(localhost|127\.0\.0\.1)\b/, OPEN = /^(?:source|\.) (\S+?)\/bin\/activate$|^(\S+?)\\Scripts\\activate(?:\.\w+)?$/i, TWIN = /^(npm|pnpm|yarn|bun)(?: run)?(?: (.+))?$/, PLAIN = /^[\w .\/@+-]+$/;
/** Parts of a guide that are not for everyone, or not for the first day. They stay out of the sequence and can still be picked. */
const ASIDE = /\b(optional|alternativ\w*|manual\w*|deploy\w*|production|releas\w*|publish\w*|troubleshoot\w*|debug\w*|logs?|stop\w*|uninstall\w*|clean ?up|reset|remov\w*|upgrad\w*|updat\w*|latest|current version|chang(e|es|ing)|contribut\w*|pre-?commit|lint\w*|format\w*|tests?|testing|e2e|benchmark\w*|examples?|tips?|faq|if|when(ever)?|not installed|instead)\b|προαιρετικ|εναλλακτικ|δοκιμ|τεστ/i;
const EMPTY = /^(|<.*>|\[.*\]|\{.*\}|x+|\*+|\.{3}|…|your[-_ ].*|change[-_ ]?me|todo)$/i;
const JOINED = 'It joins several programs. Read it first, then run it yourself.', BLANK = 'It has a blank for you to fill in.', UNIX = 'It is written for macOS and Linux. Git Bash or WSL can run it.', LINUX = 'It is for Linux only.', CLOUD = 'It changes a cluster or a cloud account.', PUBLIC = 'It puts something online.', GONE = 'It deletes something. Decide yourself.', NEW = 'This page does not know this command.', AWAY = 'It belongs in another folder of your computer.', CONDA = 'A task cannot keep a conda environment open. Do this part in one terminal.';

/** Why a person has to do a command by hand, or nothing. */
function byHand(c, os) {
  const bare = c.replace(/(["']).*?\1/g, ''); if (/<[^>]*>|\byour[-_]\w|\bxxx+\b/i.test(c)) return BLANK; if (/`|\$\(/.test(c) || /[;|<>&"']/.test(bare)) return JOINED;
  if (/^(kubectl|helm|terraform) (apply|create|install|upgrade|replace|patch|scale|rollout|import|set)\b/.test(c)) return CLOUD; if (/^(npm|pnpm|yarn|bun) (run )?(publish|deploy|release)\b|^git push\b|^(npx |bunx |pnpx )?(vercel|netlify|firebase|fly|flyctl|heroku|wrangler|gh-pages|serverless|sls|cdk|pulumi|eb)\b/.test(c)) return PUBLIC; if (/^(sudo )?(rm|rmdir|del|unlink|remove-item|kill|killall)\b/i.test(c)) return GONE; if (/^(sudo )?(systemctl|service)\b/.test(c) && !isLinux(os)) return LINUX;
  return os === 'win' && (/^(sudo |make\b|just\b|sh |bash |zsh |ln |direnv |wget )|^\.\/(?!gradlew|mvnw)|[{}()$]/.test(c) || (/"/.test(c) && /'/.test(c))) ? UNIX : '';
}
/** The folder that a clone makes: the one that is named, or the last part of the address. */
function cloned(c) {
  const l = c.replace(/^(git|gh repo) clone\s*/, '').replace(/(^|\s)(-b|--branch|--depth|-o|--origin|-c|--config)\s+\S+/g, ' ').split(/\s+/).filter(x => x && !x.startsWith('-'));
  return (l[1] || (l[0] || '').split(/[/:]/).pop().replace(/\.git$/, '')).replace(/^\.\/|\/$/g, '');
}

/**
 * Follows the guide from the top, the way a reader does. A folder stays open until the guide names another one, and so does a Python environment.
 * way: the folders and environments to go through before a step, so that each step also works alone in a new terminal.
 * Returns { root, env, steps: [{ title, aside, way, parts }], starts and asks: [{ cmd, aside, way, parts }], left: [{ cmd, why }] }.
 */
export function follow(guide, os) {
  let way = [], root = '', stop = '', again = false; const steps = [], starts = [], asks = [], left = [], blanks = guide.env.filter(e => e.hidden || EMPTY.test(e.value)).map(e => e.name);
  const depth = l => l.reduce((n, x) => n + (x.go || '').split('/').reduce((m, y) => m + (y === '..' ? -1 : y && y !== '.' ? 1 : 0), 0), 0);
  for (const s of guide.sections) {
    const step = { title: s.title || 'Commands', aside: again || ASIDE.test(s.title || ''), way, parts: [] }, seen = new Map(), add = x => step.parts.push(x), move = x => { way = x.root && !way.some(y => y.open) ? [x] : [...way, x]; add(x); };
    const hand = (cmd, why) => { const l = step.parts.at(-1); if (l?.hand && l.why === why) l.hand.push(cmd); else add({ hand: [cmd], why }); };
    for (const c of s.commands) {
      if (/deletes something/.test(c.risk)) { left.push({ cmd: c.cmd, why: c.risk }); continue; } if (c.risk || c.kind === 'other') { hand(c.cmd, c.risk || stop || NEW); continue; }
      for (const cmd of /[;|`]|\$\(/.test(c.cmd) ? [c.cmd] : c.cmd.split(/\s+&&\s+/)) {
        if (!cmd || /^code \.$/.test(cmd)) continue; if (stop) { hand(cmd, stop); continue; }
        // The same thing said for another package manager is a choice and not a second step.
        const twin = cmd.match(TWIN); if (twin) { const k = /^(i|ci|install)?$/.test(twin[2] || '') ? 'install' : twin[2].replace(/ -\S+/g, '').replace(/^(i|install) /, 'add '), was = seen.get(k); if (was && was !== twin[1]) continue; seen.set(k, twin[1]); }
        const to = cmd.match(/^cd (["']?)(.+?)\1$/)?.[2].replace(/\\/g, '/').replace(/^\.\/(?=.)|\/$/g, '');
        if (to) { seen.clear(); if (root && to === root) move({ root }); else if (/^[~/$%-]|^[a-z]:/i.test(to) || !PLAIN.test(to) || depth([...way, { go: to }]) < 0) hand(cmd, stop = AWAY); else move({ go: to }); continue; }
        if (/^conda activate\b/.test(cmd)) { hand(cmd, stop = CONDA); continue; } if (cmd === 'deactivate') { way = way.filter(x => !x.open); add({ close: true }); continue; }
        const env = cmd.match(OPEN); if (env) { const p = env[1] || env[2].replace(/\\/g, '/'); if (!PLAIN.test(p)) hand(cmd, JOINED); else if (step.parts.findLast(x => x.open || x.go || x.root)?.open !== p) move({ open: p }); continue; }
        const why = byHand(forOs(cmd, os), os);
        if (/^(git|gh repo) clone\b/.test(cmd)) { const name = cloned(cmd), first = !root && !way.length; if (why === JOINED || !PLAIN.test(name) || /^\.|\.\./.test(name)) { hand(cmd, why || 'The folder has to be empty for this.'); continue; }
          // The same project fetched once more is another way to the same place, such as Docker after a guide without it.
          if (name === root) { again = step.aside = true; way = []; } if (first) root = name; add({ clone: cmd, name, first: first || name === root, why }); continue; }
        const l = long(cmd) ? starts : ASKS.test(cmd) ? asks : null; if (l && why !== BLANK && why !== JOINED) { if (!l.some(x => x.cmd === cmd && (x.way === way || !step.parts.some(p => p.go)))) l.push({ cmd, way, aside: step.aside, parts: [why ? { hand: [forOs(cmd, os)], why } : { run: cmd }] }); continue; }
        const copy = cmd.match(/^(?:cp|copy) ([\w.@+/-]+) ([\w.@+/-]*[\w.@+-])$/); if (why) hand(forOs(cmd, os), why); else if (copy) add({ copy: [copy[1], copy[2]], fill: /(^|\/)\.env[\w.]*$/.test(copy[2]) ? blanks : [] }); else add({ run: cmd });
      }
    }
    while (step.parts.length && !['run', 'hand', 'copy', 'clone'].some(k => step.parts.at(-1)[k])) step.parts.pop(); if (step.parts.length) steps.push(step);
  }
  return { root, env: guide.env.filter(e => e.typed && e.value && !/[$`%]/.test(e.value) && e.name !== 'PATH'), steps, starts, asks, left };
}

/** A program that winget has just installed is not in the Path that VS Code started with. */
export const PATH = "$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')", STOP = 'if ($LASTEXITCODE) { exit $LASTEXITCODE }';
const PAUSE = 'Press Enter when it is done, or Ctrl+C to stop. ', EARLIER = 'Run the earlier steps first.', calm = s => String(s).replace(/\$\{/g, '$ {');

/** For bash on macOS and Linux. The project may be the open folder itself, or a folder in it that the guide has fetched: $r. "cd web" means a folder in here, or one at the top of the project when the guide speaks of a new terminal. */
const bash = {
  q: s => `'${calm(s).replace(/'/g, "'\\''")}'`, say: s => `echo ${bash.q(s)}`, set: e => `export ${e.name}=${bash.q(e.value)}`,
  here: 'w=$PWD; r=$w', root: n => `if [ -d ${bash.q(n)} ] || ! git remote -v 2>/dev/null | grep -qF ${bash.q(n)}; then r=$w/${bash.q(n)}; fi`,
  walk: `go() { for d in "$PWD/$1" "$r/$1" "$w/$1"; do if [ -d "$d" ]; then case "$(cd "$d" && pwd)/" in "$w"/*) cd "$d"; return;; esac; fi; done; echo "This folder is not here: $1. ${EARLIER}"; return 1; }`,
  go: d => `go ${bash.q(d)}`, top: n => `{ cd "$r" 2>/dev/null || { ${bash.say(`This folder is not here: ${n}. ${EARLIER}`)}; false; }; }`,
  open: d => `{ if [ -f ${bash.q(d + '/bin/activate')} ]; then . ${bash.q((/^\//.test(d) ? '' : './') + d + '/bin/activate')}; else ${bash.say(`There is no Python environment in ${d}. ${EARLIER}`)}; false; fi; }`,
  ask: l => `{ echo "In $PWD"; ${l.map(bash.say).join('; ')}; read -r -p ${bash.q(PAUSE)} _; }`,
  clone: p => `if [ -d ${p.first ? '"$r"' : bash.q(p.name)} ]; then ${bash.say(`${p.name} is already here`)}; else ${p.why ? bash.ask([p.why, '   ' + p.clone]) : `${bash.say('$ ' + p.clone)}; ${p.clone}`}; fi`,
  copy: (a, b, then) => `if [ -e ${bash.q(b)} ]; then ${bash.say(`${b} is already here and stays as it is`)}; else cp ${bash.q(a)} ${bash.q(b)}${then && ' && ' + then}; fi`,
  run: c => `${bash.say('$ ' + c)} && ${c.replace(/\$\{(\w+)\}(?!\w)/g, '$$$1').replace(/\$\{/g, '$ {')}`, end: (set, run) => [...set, run.join(' && ')].join('; '),
};
/** The same for the PowerShell that comes with Windows. */
const power = {
  q: s => `'${calm(s).replace(/['"]/g, "''")}'`, say: s => `Write-Host ${power.q(s)}`, set: e => `$env:${e.name} = ${power.q(e.value)}`,
  here: '$w = $PWD.Path; $r = $w', root: n => `if ((Test-Path ${power.q(n)}) -or -not (git remote -v 2>$null | Select-String -Quiet -SimpleMatch ${power.q(n)})) { $r = Join-Path $w ${power.q(n)} }`,
  walk: `function go($to) { foreach ($d in @((Join-Path $PWD.Path $to), (Join-Path $r $to), (Join-Path $w $to))) { if (Test-Path $d) { $f = (Resolve-Path $d).Path; if ($f.StartsWith($w)) { Set-Location $f; return } } }; Write-Host ('This folder is not here: ' + $to + '. ${EARLIER}'); exit 1 }`,
  go: d => `go ${power.q(d)}`, top: n => `if (Test-Path $r) { Set-Location $r } else { ${power.say(`This folder is not here: ${n}. ${EARLIER}`)}; exit 1 }`,
  open: d => { const f = power.q(`${d.replace(/\//g, '\\')}\\Scripts\\Activate.ps1`); return `if (Test-Path ${f}) { . (Resolve-Path ${f}).Path } else { ${power.say(`There is no Python environment in ${d}. ${EARLIER}`)}; exit 1 }`; },
  ask: l => `Write-Host ('In ' + $PWD.Path); ${l.map(power.say).join('; ')}; Read-Host ${power.q(PAUSE)} | Out-Null`,
  clone: p => `if (Test-Path ${p.first ? '$r' : power.q(p.name)}) { ${power.say(`${p.name} is already here`)} } else { ${p.why ? power.ask([p.why, '   ' + p.clone]) : `${power.say('$ ' + p.clone)}; ${p.clone.replace(/"/g, "'")}; ${STOP}`} }`,
  copy: (a, b, then) => `if (Test-Path ${power.q(b)}) { ${power.say(`${b} is already here and stays as it is`)} } else { Copy-Item ${power.q(a)} ${power.q(b)} -ErrorAction Stop${then && '; ' + then} }`,
  run: c => (/^chmod\b/.test(c) ? '' : `${power.say('$ ' + c)}; ${c.replace(/"/g, "'").replace(/^curl\b/, 'curl.exe').replace(/^mkdir (?:-p )?(\S+)$/, 'New-Item -ItemType Directory -Force $1 | Out-Null').replace(/^New-Item (\S+)$/, "if (-not (Test-Path '$1')) { New-Item '$1' | Out-Null }").replace(/(^|\s)(@[^\s']+)/g, "$1'$2'").replace(/ -- /g, " '--' ")}; ${STOP}`),
  end: (set, run) => [PATH, ...set, ...run].join('; '),
};
/** One step as a single line for the terminal. It holds no ${…}, and for PowerShell no double quotes either, because VS Code reads both itself. */
export function line({ way, parts }, { root, env }, os) {
  const t = os === 'win' ? power : bash, all = [...way, ...parts], set = env.map(t.set), walks = all.some(p => p.go);
  if (walks || all.some(p => p.root || p.first)) set.push(t.here, ...(root ? [t.root(root)] : [])); if (walks) set.push(t.walk);
  return t.end(set, all.map(p => (p.clone ? t.clone(p) : p.root ? t.top(p.root) : p.go ? t.go(p.go) : p.open ? t.open(p.open) : p.close ? 'deactivate' : p.hand ? t.ask([p.why, ...p.hand.map(c => '   ' + c)]) : p.copy ? t.copy(...p.copy, p.fill.length ? t.ask([`Open ${p.copy[1]} and fill in ${p.fill.length > 5 ? `what you need, such as ${p.fill.slice(0, 5).join(', ')}` : p.fill.join(', ')}.`]) : '') : t.run(forOs(p.run, os)))).filter(Boolean));
}
