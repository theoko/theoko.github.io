#!/usr/bin/env node
// Writes assets/vendor/fastapi-docs/docs.json from a checkout of the FastAPI documentation (MIT License), for /supportbot/. The texts and the code examples stay as they are.
// Left out: the release notes, which are as long as everything else together, and pages for the people who make FastAPI.
// Usage: node scripts/docs.mjs /path/to/fastapi   the commit that github.com/theoko/llm-app-build uses is 05e6df7e906c3decba377c37548019973f40bf15
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const root = process.argv[2]; if (!root) { console.error('Usage: node scripts/docs.mjs /path/to/fastapi'); process.exit(1); }
const at = path.join(root, 'docs/en/docs'), OUT = /^(?:release-notes|_llm-test|agent-banner|translation-banner|fastapi-people|external-links|newsletter|management|contributing|translations|ai-development)\.md$/;
const pages = fs.readdirSync(at, { recursive: true }).map(f => String(f).split(path.sep).join('/')).filter(f => f.endsWith('.md') && !OUT.test(f)).sort().map(f => [f, fs.readFileSync(path.join(at, f), 'utf8')]);
const code = {}; for (const [, md] of pages) for (const [, f] of md.matchAll(/\{\*\s*(?:\.\.\/)+(docs_src\/\S+)/g)) if (!code[f] && fs.existsSync(path.join(root, f))) code[f] = fs.readFileSync(path.join(root, f), 'utf8');
const commit = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), dir = 'assets/vendor/fastapi-docs'; fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'docs.json'), JSON.stringify({ source: 'https://github.com/fastapi/fastapi', commit, site: 'https://fastapi.tiangolo.com/', license: 'MIT', pages, code }) + '\n'); fs.copyFileSync(path.join(root, 'LICENSE'), path.join(dir, 'LICENSE'));
console.log(`${pages.length} pages, ${Object.keys(code).length} examples, ${fs.statSync(path.join(dir, 'docs.json')).size} bytes`);
