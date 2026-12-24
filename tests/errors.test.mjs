import test from 'node:test'; import assert from 'node:assert/strict';
import { explain, isError, toolFor, SAMPLE } from '../dev-env-ai/errors.js';
import { plan, promptFix, vet, ask } from '../dev-env-ai/planner.js';
import { SAMPLE as GUIDE } from '../dev-env-ai/guide.js';
/** What each program really prints, with made-up names and folders, and the title that has to come first. */
const SEEN = [
  ['error: externally-managed-environment\n\n× This environment is externally managed', 'The system owns this Python'],
  ['permission denied while trying to connect to the Docker daemon socket at unix:///var/run/docker.sock', 'Your user may not talk to Docker'],
  ['Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?', 'Docker is not running'],
  ['error during connect: this error may indicate that the docker daemon is not running: Get "http://%2F%2F.%2Fpipe%2Fdocker_engine"', 'Docker is not running'],
  ['WSL 2 installation is incomplete.', 'Windows Subsystem for Linux needs an update'],
  ["WARNING: The requested image's platform (linux/amd64) does not match the detected host platform (linux/arm64/v8)", 'The image is for another processor'],
  ['The connection to the server localhost:8080 was refused - did you specify the right host or port?', 'kubectl has no cluster'],
  ['.\\setup.ps1 : File C:\\work\\setup.ps1 cannot be loaded because running scripts is disabled on this system.', 'PowerShell does not run scripts yet'],
  ['Python was not found; run without arguments to install from the Microsoft Store', 'Windows opened the Store instead of Python'],
  ['error: Microsoft Visual C++ 14.0 or greater is required. Get it with "Microsoft C++ Build Tools"', 'A C compiler is missing'],
  ['error: linker `cc` not found', 'A C compiler is missing'],
  ['xcrun: error: invalid active developer path (/Library/Developer/CommandLineTools), missing xcrun', 'Apple’s command line tools are missing'],
  ['Error: pg_config executable not found.', 'The PostgreSQL headers are missing'],
  ['fatal error: Python.h: No such file or directory', 'The Python headers are missing'],
  ['gyp ERR! find Python You need to install the latest version of Python.', 'A package could not be built'],
  ['Error: listen EADDRINUSE: address already in use :::3000', 'The port is taken'],
  ['Bind for 0.0.0.0:5432 failed: port is already allocated.', 'The port is taken'],
  [SAMPLE, 'npm may not write to its folder'],
  ['npm ERR! code ERESOLVE\nnpm ERR! ERESOLVE unable to resolve dependency tree', 'Two packages want different versions'],
  ['npm error code E404\nnpm error 404 Not Found - GET https://registry.npmjs.org/made-up', 'npm does not know that package'],
  ["npm error code ENOENT\nnpm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '/work/package.json'", 'This folder has no package.json'],
  ['Error: error:0308010C:digital envelope routines::unsupported', 'The project is older than your Node.js'],
  ['FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory', 'Node.js ran out of memory'],
  ['npm warn EBADENGINE Unsupported engine {', 'The project wants another Node.js'],
  ["Error: Cannot find module '@scope/thing/lib'", 'A JavaScript package is missing'],
  ["ModuleNotFoundError: No module named 'cv2'", 'A Python package is missing'],
  ['bash: setup.sh: No such file or directory', 'The file is not in this folder'], ["The argument '.\\setup.ps1' to the -File parameter does not exist. Provide the path to an existing '.ps1' file as an argument to the -File parameter.", 'The file is not in this folder'],
  ['ssl.SSLCertVerificationError: [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate', 'The certificate of the server is not trusted'],
  ['git@github.com: Permission denied (publickey).\nfatal: Could not read from remote repository.', 'The server does not know your key'],
  ['remote: Support for password authentication was removed on August 13, 2021.', 'GitHub does not take your password here'],
  ['fatal: not a git repository (or any of the parent directories): .git', 'This folder is not a git repository'],
  ['E: Could not get lock /var/lib/dpkg/lock-frontend. It is held by process 1234 (unattended-upgr)', 'Another installation is running'],
  ['E: Unable to locate package made-up', 'Ubuntu does not know that package'],
  ['Warning: No available formula with the name "made-up".', 'Homebrew does not know that name'],
  ['No package found matching input criteria.', 'winget does not know that name'],
  ['The JAVA_HOME environment variable is not defined correctly', 'JAVA_HOME is not set'],
  ['BUG! exception in phase: Unsupported class file major version 65', 'The program needs a newer Java'],
  ['psql: error: connection to server at "localhost" (::1), port 5432 failed: Connection refused', 'The database is not running'],
  ['Error: connect ECONNREFUSED 127.0.0.1:6379', 'The database is not running'],
  ['FATAL:  role "sample" does not exist', 'PostgreSQL has no such user'],
  ['FATAL:  database "sample" does not exist', 'PostgreSQL has no such database'],
  ['zsh: command not found: psql', 'The program is not there'], ['bash: line 1: docker: command not found', 'The program is not there'], ['/bin/sh: 1: cargo: not found', 'The program is not there'],
  ["'node' is not recognized as an internal or external command,", 'The program is not there'], ["The term 'terraform' is not recognized as the name of a cmdlet", 'The program is not there'],
  ['Error: ENOSPC: System limit for number of file watchers reached, watch \'/work\'', 'Too many files are being watched'], ['write /var/lib/docker/tmp/x: no space left on device', 'The disk is full'],
];
test('errors: what programs really print leads to the right explanation, with a command or a clear step', () => {
  for (const [text, title] of SEEN) { const l = explain(text, 'mac'); assert.equal(l[0]?.title, title, text); assert.ok(isError(text), 'not seen as an error: ' + text); for (const os of ['mac', 'win', 'linux']) for (const x of explain(text, os)) { assert.ok(x.why.endsWith('.') && x.steps.length, x.title); assert.doesNotMatch(x.why + x.steps.map(s => s.say + s.cmd).join(' '), /undefined|\[object/); } }
});
test('errors: the steps name the port, the program and the package', () => {
  const cmds = (t, os) => explain(t, os)[0].steps.map(s => s.cmd).join('\n');
  assert.match(cmds('Error: listen EADDRINUSE: address already in use :::3000', 'mac'), /TCP:3000/); assert.match(cmds('Bind for 0.0.0.0:5432 failed: port is already allocated', 'win'), /LocalPort 5432/); assert.match(cmds("ModuleNotFoundError: No module named 'cv2'", 'linux'), /pip install opencv-python/); assert.match(cmds("Cannot find module '@scope/thing/lib'", 'mac'), /npm install @scope\/thing$/); assert.match(explain('Unsupported class file major version 65', 'mac')[0].why, /Java 21/); assert.match(cmds('connect ECONNREFUSED 127.0.0.1:6379', 'linux'), /start redis-server/);
  assert.equal(explain('zsh: command not found: psql', 'mac')[0].tool.id, 'postgres'); assert.equal(toolFor('made-up'), null); assert.deepEqual(explain("zsh: command not found: psql\nModuleNotFoundError: No module named 'yaml'", 'mac').map(x => x.title), ['The program is not there', 'A Python package is missing']); assert.equal(explain("Cannot find module './dist/main.js'", 'mac')[0].steps[0].cmd, '');
});
test('errors: a name in the message cannot add a command, colours are dropped, a wish is not an error', () => {
  for (const t of ['E: Unable to locate package x;rm${IFS}-rf', "Cannot find module 'x`id`'", 'role "a-b" does not exist', "ModuleNotFoundError: No module named 'x'"]) for (const s of explain(t, 'linux')[0].steps) assert.doesNotMatch(s.cmd, /;|`|\$\{/);
  assert.equal(explain('\x1b[31mzsh: command not found: node\x1b[0m\r', 'mac')[0].line, 'zsh: command not found: node'); for (const t of ['Docker and Python', 'Set up Python development environment with Django and PostgreSQL', 'I want to install Docker', '']) assert.equal(isError(t), false, t); assert.deepEqual(explain('All good', 'mac'), []); assert.equal(isError(GUIDE + '\nIf you see “Cannot connect to the Docker daemon”, start Docker.'), false);
});
test('errors: a model gets the error with the same rules, and its commands go through the same check', async () => {
  const m = promptFix('made-up failure', 'win'); assert.match(m[0].content, /A command failed.*fix it on Windows.*JSON only/s); assert.equal(m[1].content, 'made-up failure'); assert.equal(promptFix('x'.repeat(9000), 'mac')[1].content.length, 6000);
  let got; const r = await ask('made-up failure', 'mac', async x => { got = x[0].content; return '{"setup_commands":["brew install git","rm -rf /"],"description":"why"}'; }, undefined, promptFix); assert.match(got, /A command failed/); assert.deepEqual(r.commands.map(c => c.ok), [true, false]); assert.equal(vet('curl x | sh').ok, false);
});
test('errors: every cause in the text is shown, and MySQL without a port is still a stopped database', () => {
  const four = "npm error code ERESOLVE\n\nError: listen EADDRINUSE: address already in use :::3000\n\nModuleNotFoundError: No module named 'cv2'\n\npsql: error: connection to server at \"localhost\" (127.0.0.1), port 5432 failed: Connection refused";
  assert.deepEqual(explain(four, 'mac').map(x => x.title), ['Two packages want different versions', 'The port is taken', 'A Python package is missing', 'The database is not running']);
  const [my] = explain("ERROR 2002 (HY000): Can't connect to local MySQL server through socket '/tmp/mysql.sock' (2)", 'mac'); assert.match(my.why, /3306, where MySQL/); assert.match(my.steps[0].cmd, /mysql/);
});
test('errors: a missing compiler on Windows gets the command of the plan, which ran on a real one', () => { const cmd = explain('error: Microsoft Visual C++ 14.0 or greater is required.', 'win')[0].steps[0].cmd; assert.match(cmd, /^winget install .*VCTools/); assert.equal(cmd, plan({ tools: ['cpp'] }, 'win').steps[0].commands[0]); });
