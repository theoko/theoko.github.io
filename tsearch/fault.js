// Is a search an error that a program printed, or the name of one? "TypeError: Cannot read properties of undefined", "CORS error", "docker daemon not running", "port 3000 already in use".
// The explanations belong to Dev Env AI and are loaded only when this says yes. No DOM and no network.
import { SIGNS, printed } from '../dev-env-ai/signs.js';

/** Words that say that something went wrong. With one of them the name of the error may be a word of every day: "hydration error", "certificate error". */
const WRONG = /(?<!\p{L})(?:errors?|err|exceptions?|fail(?:ed|s|ing|ure)?|bug|σφαλμα\p{L}*|λαθοσ|λαθη|λαθουσ)(?!\p{L})/u;
/** What is an error by its name alone. */
const NAMED = new RegExp(['\\be(?:acces|perm|noent|addrinuse|connrefused|connreset|timedout|resolve|integrity|nospc)\\b', '\\b[a-z]+(?:error|exception)\\b', 'seg(?:mentation )?fault', 'null ?pointer', 'merge conflict', 'detached head', 'unrelated histories', '(?:port|πορτα|θυρα) \\d{2,5} .*(?:use|taken|busy|πιασμεν|χρησιμοποι)', '\\bport (?:is )?(?:already |still )?(?:in use|taken)\\b', '(?:πορτα|θυρα) (?:χρησιμοποιειται ηδη|ειναι (?:ηδη )?πιασμενη)', '\\b(?:exit|status) (?:code|status) 1(?:2[67]|3[079]|43)\\b', '\\boom ?killed', '\\b(?:jwt|token) expired', 'maximum update depth', 'terraform.*state lock|acquiring the state lock', '(?:εντολη [\\w.+-]+ δεν|δεν (?:αναγνωριζ|βρισκ)[α-ω]+ (?:(?:η|την) )?εντολη) ?', '\\b(?:python3?|pip3?|node|npm|npx|git|docker|java|javac|brew|conda|yarn|pnpm|cargo|php|composer|flutter|dotnet|terraform|kubectl|gcc|cmake|mvn|gradle|tsc|curl|wget|sudo|adb) (?:command )?(?:is )?not (?:recogni[sz]ed|found)', '\\b(?:ts\\d{4,5}|e0\\d{3}|cs\\d{4})\\b', 'command not found', 'connection refused', '(?:push|non.fast.forward).*reject|reject.*(?:push|non.fast.forward)', 'active developer path', 'connection (?:is not|isn[’\'t]+) private', 'site can[’\']?t be reached', 'too many redirects', 'permission denied.*(?:publickey|docker|npm|ssh)|(?:docker|npm|ssh|git).*permission denied', 'docker.*(?:not running|daemon)', 'crash ?loop ?back ?off', 'image ?pull ?back ?off',
  'module not found|cannot find module|no module named', 'externally.managed', 'too many re.?renders', 'invalid hook call', 'cannot read propert(?:y|ies)', '(?:window|document) is not defined', 'heap out of memory', 'cuda out of memory', 'unexpected token', 'bad interpreter', 'database is locked', 'list index out of range', 'call stack size', 'not a git repo', 'remote origin already exists', 'src refspec', 'no upstream branch', 'dubious ownership', 'local changes.*overwritten', 'no space left on device', '\\bcors\\b.*(?:block|policy)', '(?:scripts?|powershell).*disabled on this system'].join('|'));
/** A line that a program may have printed without saying "error": the card looks whether one of its rules knows it, and stays away if none does. */
const MAYBE = /\b(?:cannot|can['’]?t|could ?n[o']t|unable to|not found|denied|refused|is not (?:a function|defined|recognized|installed|valid|iterable|allowed)|already (?:in use|allocated|exists)|does not (?:exist|match|appear)|unexpected|undefined|missing|expired|invalid|failed to)\b/i;
/** A flat copy: small letters without accents. */
const plain = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').replace(/\s+/g, ' ').trim();
/** A search is one line. What the terminal wrote below each other gets its lines back, as far as the words show where they began. */
export const lines = s => String(s).replace(/ +(?=(?:File "|Traceback \(|at [\w$.<>]+ ?\(|(?:npm|yarn) (?:ERR!|error) |(?:[a-z_]\w*\.)*[A-Z]\w*(?:Error|Exception): |fatal: |error: |Caused by: ))/g, '\n').trim();

/** { kind: 'error', text, sure, el } or null. text: what the program prints, for explain() of errors.js. sure: it is an error whatever else the words may mean. */
export function faultAsk(query) {
  const raw = String(query).trim(), s = plain(raw); if (raw.length < 4 || raw.length > 4000) return null; const el = /[α-ω]/.test(s);
  const bare = raw.replace(/^error:? +(?=(?:ts|cs|e0)\d+$)/i, ''), one = /^[\w$.]+ is not (?:(defined)|a function|iterable)$/.exec(raw); if (one) return { kind: 'error', text: `${one[1] ? 'ReferenceError' : 'TypeError'}: ${raw}`, sure: true, el };
  if (bare === raw && (SIGNS.test(raw) || SIGNS.test(lines(raw)))) return { kind: 'error', text: lines(raw), sure: true, el: false };
  if (s.length > 160 || /^(?:type (?:i|ii|1|2) |trial and |margin of |standard |medication |human )/.test(s)) return null;
  if (NAMED.test(s) || WRONG.test(s)) { const text = printed(bare, true); if (text && !text.startsWith('status code')) return { kind: 'error', text, asked: raw, sure: NAMED.test(s), el }; }
  return MAYBE.test(raw) && raw.split(/\s+/).length > 2 && !el ? { kind: 'error', text: lines(raw), sure: false, exact: true, el } : null;
}
