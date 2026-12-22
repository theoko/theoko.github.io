// Temporary: writes the generated files into each sample project, and its checks as a workflow of this repository.
import fs from 'node:fs'; import path from 'node:path'; import { readProject } from './t/dev-env-ai/planner.js'; import { projectFiles } from './t/dev-env-ai/files.js';
const root = 'tools/samples', v = JSON.parse(fs.readFileSync(process.argv[2] || 'data/versions/index.json')), wf = process.argv[3];
const walk = (d, o = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? /^(node_modules|\.devcontainer|\.github)$/.test(f.name) || walk(path.join(d, f.name), o) : o.push(path.join(d, f.name)); return o; };
for (const s of fs.readdirSync(root)) {
  const files = walk(path.join(root, s)).map(f => ({ path: path.relative(path.join(root, s), f), text: fs.readFileSync(f, 'utf8') })).filter(f => !/compose\.yaml$/.test(f.path)), p = readProject(files), r = projectFiles({ ...p, real: true }, { lines: v.tools, images: v.images });
  console.log(`== ${s}: ${p.tools.join(' ')} | ${p.project.join(' ; ')} | ${p.tests.join(' ; ')} | ${r.versions.map(x => `${x.id} ${x.version}${x.want ? ` (${x.want})` : ''}`).join(', ')} | left ${r.left} | skipped ${r.skipped}`);
  for (const f of r.files) { const to = path.join(root, s, f.path); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, f.text); if (wf && f.path.endsWith('ci.yml')) fs.writeFileSync(`${wf}/probe-ci-${s}.yml`, f.text.replace('name: CI', `name: Probe CI ${s}`).replace(/^on:[\s\S]*?^permissions:/m, 'on:\n  push:\n    paths: ["tools/**"]\npermissions:').replace(/^    runs-on: ubuntu-latest$/m, `    runs-on: ubuntu-latest\n    defaults:\n      run:\n        working-directory: tools/samples/${s}`)); }
}
