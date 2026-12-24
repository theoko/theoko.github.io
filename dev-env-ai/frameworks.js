// Frameworks whose version a request can name: the command that makes a project with that version, and which Python, PHP or Node.js it runs with. Pure functions, no DOM.
// Which one a version runs with, and until when it gets fixes, comes with the daily list from endoflife.date.
/**
 * slug and field: where endoflife.date has it, and what it calls the versions it runs with. of: the tool that these are versions of.
 * runs: what its versions run with where that list does not say it. For Angular from https://angular.dev/reference/versions, which old versions do not change any more.
 * from is the part of the usual command that to(version) takes the place of. A version there is “4.2.*”, the newest release of that line. With after(version), the usual command stays and that one follows it.
 * For TensorFlow and PyTorch, runs comes from the ready-made packages on PyPI: each line with the newest and the oldest Python that all of Linux, Windows and a Mac get one for. Without one, pip finds nothing to install.
 * with(command, version) changes a command itself, where from and to do not reach: Rails comes in another way on each system.
 * says: what somebody should know about a version. only: the oldest version that the usual project works with.
 */
const npm = (name, v) => `${name}@${v.replace(/\.\*$/, '')}`;   // npm takes “17” for the newest 17, and some shells would look for files called “17.*”
/** Rows of [first line, last line, oldest Python, newest Python], the newest first. “2” alone is the newest line that begins with 2. */
const wheels = (...l) => v => { const [a, b] = v.split('.').map(Number), r = l.find(([x, y]) => a === +x.split('.')[0] && (b === undefined || (b >= +x.split('.')[1] && b <= +y.split('.')[1]))); return r ? `>=${r[2]},<${up(r[3])}` : ''; };
const up = v => v.replace(/\d+$/, x => +x + 1);
export const FRAMEWORKS = {
  Django: { slug: 'django', of: 'python', field: 'supportedPythonVersions', from: 'pip install django', to: v => `pip install "django==${v}"` },
  Flask: { from: 'pip install flask', to: v => `pip install "flask==${v}"` },
  Gradio: { from: 'pip install gradio', to: v => `pip install "gradio==${v}"` },
  Dash: { from: 'pip install dash', to: v => `pip install "dash==${v}"` },
  MkDocs: { from: 'pip install mkdocs', to: v => `pip install "mkdocs==${v}"` },
  'Three.js': { from: 'npm install three', to: v => `npm install ${npm('three', v)}` },
  Fastify: { from: 'npm install fastify', to: v => `npm install ${npm('fastify', v)}` },
  Laravel: { slug: 'laravel', of: 'php', field: 'supportedPhpVersions', from: 'laravel/laravel my-app', to: v => `"laravel/laravel:${v}" my-app` },
  Symfony: { slug: 'symfony', from: 'symfony/skeleton my-app', to: v => `"symfony/skeleton:${v}" my-app` },
  Angular: { slug: 'angular', of: 'node', from: '@angular/cli@latest', to: v => npm('@angular/cli', v), runs: { 22: '^22.22.3 || ^24.15.0 || ^26.0.0', 21: '^20.19.0 || ^22.12.0 || ^24.0.0', 20: '^20.19.0 || ^22.12.0 || ^24.0.0', 19: '^18.19.1 || ^20.11.1 || ^22.0.0', 18: '^18.19.1 || ^20.11.1 || ^22.0.0', 17: '^18.13.0 || ^20.9.0', 16: '^16.14.0 || ^18.10.0', 15: '^14.20.0 || ^16.13.0 || ^18.10.0', 14: '^14.15.0 || ^16.10.0', 13: '^12.20.0 || ^14.15.0 || ^16.10.0' } },
  TensorFlow: { of: 'python', only: 2, says: v => (/^2\.(?:\d|1[0-2])$/.test(v) ? 'A Mac with an Apple chip has no package of TensorFlow before 2.13.' : ''), from: 'pip install tensorflow ', to: v => `pip install "tensorflow==${v}" `, runs: wheels(['2.22', '2.22', '3.10', '3.14'], ['2.21', '2.21', '3.10', '3.13'], ['2.20', '2.20', '3.9', '3.13'], ['2.16', '2.19', '3.9', '3.12'], ['2.14', '2.15', '3.9', '3.11'], ['2.12', '2.13', '3.8', '3.11'], ['2.8', '2.11', '3.8', '3.10'], ['2.5', '2.7', '3.8', '3.9']) },
  // Before 2.3 PyTorch was built for NumPy 1 and says so with an error when a tensor becomes an array.
  PyTorch: { of: 'python', only: 1, from: 'pip install torch torchvision', to: v => `pip install "torch==${v}" torchvision${/^(?:1\.|2\.[0-2]\.)/.test(v) ? ' "numpy<2"' : ''}`, runs: wheels(['2.15', '2.16', '3.11', '3.15'], ['2.9', '2.14', '3.10', '3.14'], ['2.6', '2.8', '3.9', '3.13'], ['2.5', '2.5', '3.9', '3.12'], ['2.2', '2.4', '3.8', '3.12'], ['2.0', '2.1', '3.8', '3.11'], ['1.11', '1.13', '3.8', '3.10']) },
  Streamlit: { from: 'pip install streamlit', to: v => `pip install "streamlit==${v}"` },
  Express: { slug: 'express', from: 'npm install express', to: v => `npm install ${npm('express', v)}` },
  // The project of Vite starts with createRoot, which came with React 18.
  React: { slug: 'react', from: 'npm create vite@latest my-app -- --template react-ts --no-interactive', only: 18, after: v => `npm --prefix my-app install ${['react', 'react-dom', '@types/react', '@types/react-dom'].map(p => npm(p, v.replace(/^(\d+)\..*/, '$1.*'))).join(' ')}` },
  // create-vue has one line for Vue 3 and an old one, called “legacy”, for Vue 2.
  Vue: { slug: 'vue', only: 2, says: v => (/^3\.[0-4]\b/.test(v) ? 'The commands take the newest Vue 3. It runs what was written for an earlier Vue 3.' : ''), from: 'npm create vue@latest my-app -- --typescript --router', to: v => (v.startsWith('2.') ? 'npm create vue@legacy my-app -- --default' : 'npm create vue@latest my-app -- --typescript --router') },
  // The templates of Nuxt: https://nuxt.com/docs/3.x/getting-started/installation
  Nuxt: { slug: 'nuxt', only: 3, from: '--template minimal', to: v => (v.startsWith('3.') ? '--template v3' : '--template minimal') },
  // Version 10 does not know the last three options.
  NestJS: { slug: 'nestjs', only: 9, from: '@nestjs/cli@latest new my-app --package-manager npm --no-interactive --no-observe --skip-skills', to: v => `${npm('@nestjs/cli', v)} new my-app --package-manager npm${/^(?:9|10)\./.test(v) ? '' : ' --no-interactive --no-observe --skip-skills'}` },
  // “~> 7.2.0” is the newest 7.2 for RubyGems. On Ubuntu the usual command starts the newest Rails that is there, so this one names it.
  'Ruby on Rails': { slug: 'rails', only: 7, from: 'rails', with: (c, v) => { const only = `"~> ${v.replace('.*', '.0')}"`; return c.replace('gem exec rails', () => `gem exec -v ${only} rails`).replace(/( rails)$/, `$1 -v ${only}`).replace('"$HOME/.local/share/gem/bin/rails"', () => `ruby -e 'load Gem.activate_bin_path("railties", "rails", ${only})'`); } },
  'Next.js': { slug: 'nextjs', from: 'create-next-app@latest my-app --yes --no-agent-feedback', to: v => `${npm('create-next-app', v)} my-app --yes${parseInt(v, 10) < 16 ? '' : ' --no-agent-feedback'}` },
};
const TITLE = { python: 'Python', php: 'PHP', node: 'Node.js' }, order = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || (x[1] || 0) - (y[1] || 0); };
/** “3.8 - 3.12 (added in 4.2.8)” as “>=3.8,<3.13”. Of several parts the last one counts, because the first of “2.7, 3.4 - 3.5” is another Python. Empty for anything else. */
export function rangeOf(text) { const l = String(text || '').replace(/\([^)]*\)/g, ' ').split(',').map(p => /^\s*(\d+\.\d+)(?:\s*[-–]\s*(\d+\.\d+))?\s*$/.exec(p)).filter(Boolean).at(-1); return l ? `>=${l[1]},<${up(l[2] || l[1])}` : ''; }
/** The answer of endoflife.date as [line, the day its fixes end or null, the range of what it runs with], the newest first. */
export const linesOf = (j, field) => (Array.isArray(j?.result?.releases) ? j.result.releases : []).filter(r => /^\d+(\.\d+)?$/.test(r.name)).map(r => [r.name, /^\d{4}-\d\d-\d\d$/.test(r.eolFrom) ? r.eolFrom : null, field ? rangeOf(r.custom?.[field]) : '']).sort((a, b) => order(b[0], a[0]));
/** The line that a version belongs to: 4.2 for “4.2.8”, and for “5” the newest that begins with 5. */
export const lineOf = (v, lines) => lines.find(([l]) => v === l || v.startsWith(l + '.')) || lines.find(([l]) => l.startsWith(v + '.')) || null;

/**
 * What the versions in a request change. named: [{ name, version }], known: { Django: lines } or null when the list did not load, today: “2026-12-24”.
 * Returns { stacks, need, notes, left }: the stacks with the commands for those versions, what these need as plan() reads it, a line for whatever somebody should know, and the ones that keep the newest version.
 */
export function settle(stacks, named = [], known = null, today = '') {
  const need = new Map(), notes = [], left = [], day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }); const out = stacks.map(s => {
    const n = named.find(x => x.name === s.name), f = FRAMEWORKS[s.name]; if (!n) return s; if (!f || +n.version.split('.')[0] < f.only) { left.push(n); return s; }
    const lines = known?.[s.name] || [], l = lineOf(n.version, lines), title = `${n.name} ${n.version}`; if (f.slug && lines.length && !l) { notes.push(`There is no ${title}. The newest one is ${lines[0][0]}, and the commands take that.`); return s; }
    const v = l && !n.version.startsWith(l[0]) ? n.version : l ? l[0] : n.version.split('.').slice(0, 2).join('.'), range = l?.[2] || (typeof f.runs === 'function' ? f.runs(v) : f.runs?.[v.split('.')[0]]) || ''; if (range) need.set(f.of, { range, from: `${n.name} ${v}` });
    if (l && today && l[1] && l[1] <= today) notes.push(`${n.name} ${l[0]} gets no more security fixes. They ended on ${day(l[1])}.`); if (f.of && !range) notes.push(`Look up which ${TITLE[f.of]} ${title} runs with. The list that this page reads does not say it${known || !f.slug ? '' : ', because it did not load'}.`); if (f.says?.(v)) notes.push(f.says(v));
    if (f.with) return { ...s, project: s.project.map(c => (typeof c === 'string' ? f.with(c, `${v}.*`) : Object.fromEntries(Object.entries(c).map(([os, x]) => [os, f.with(x, `${v}.*`)])))) };
    return { ...s, project: s.project.flatMap(c => (typeof c !== 'string' || !c.includes(f.from) ? [c] : f.after ? [c, f.after(`${v}.*`)] : [c.replace(f.from, () => f.to(`${v}.*`))])) };
  });
  return { stacks: out, need, notes, left };
}
