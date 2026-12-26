// "What's trending on Hacker News", "top stories today", «τι νέα;»: every word asks for whatever is on, and none names a subject. Argus looks for words, so it would only find texts that say "trending". This tells such a line from a subject and knows the pages that show what is on. No DOM.
import { plain } from '../assets/lib/alike.js';

const set = s => new Set(plain(s).split(/\s+/));
/** Words that name nothing by themselves. */
const EMPTY = set(`what what's whats which who is are was the a an any some all of on in at for from to and or by with i me us we you my want need would like can could show give find get tell see read know let list please hey hi ok
  new newest news latest recent recently breaking top best good great hot cool fun interesting popular viral trending trendy trends trend most biggest important main big current stories story headlines headline topics topic posts post threads thread discussions discussion articles article links things thing stuff something anything everything
  projects project repos repo repositories repository code tools papers paper studies study research preprints today today's tonight now right yesterday this last past week weeks month year day days daily weekly morning lately currently happening happened going up it world globe internet web online everyone everybody people talking reading saying about looking there front page frontpage home hacker hackernews hn github bluesky wikipedia
  τι ποια ποιο ποιεσ ποιοσ ποιοι ειναι υπαρχει υπαρχουν εχουμε εχει το τα τη την τον τισ τουσ οι η ο των του τησ στο στη στην στον στα στισ σε απο για και με μου μασ να θα θελω δω βρω μαθω διαβασω δειξε πεσ βρεσ δωσε φερε
  νεα νεο νεοτερο καινουριο καινουργιο ειδησεισ ειδηση πρωτοσελιδα πρωτοσελιδο επικαιροτητα τελευταια τελευταιεσ προσφατα σημερα τωρα χθεσ αυτη αυτον αυτο αυτην εβδομαδα βδομαδα μηνα χρονο μερα μερεσ κοσμο κοσμοσ διαδικτυο ιντερνετ γινεται γινονται συμβαινει συμβαινουν παιζει παιζουν λεγεται συζητανε συζηταει συζητιεται ολοι ολα δημοφιλη δημοφιλεσ δημοφιλησ τασεισ ταση trend καλυτερα καλυτερεσ ενδιαφερον ενδιαφεροντα κατι οτιδηποτε θεματα θεμα αρθρα αρθρο ερευνεσ μελετεσ`);
/** One of these must be among them, because "the world today" and "New World" may well be titles. */
const ASKS = set(`news latest newest recent breaking top best hot cool interesting popular viral trending trendy trends headlines happening something anything νεα νεο νεοτερο ειδησεισ πρωτοσελιδα επικαιροτητα τελευταια γινεται συμβαινει παιζει συζητανε συζηταει συζητιεται δημοφιλη δημοφιλεσ δημοφιλησ τασεισ ενδιαφερον ενδιαφεροντα κατι οτιδηποτε καλυτερα`);
const WHAT = /^(?:(?:show|tell|find|give) me )?what.*\b(?:new|up|on|about|reading)\b|\bnew (?:projects|repos|repositories|papers|studies|research|stories|tools)\b/, TITLES = new Set(['news of the world']);
const ALONE = set('news headlines trending something anything everything νεα ειδησεισ πρωτοσελιδα επικαιροτητα');
const HN = ['Hacker News', 'https://news.ycombinator.com/'], GITHUB = ['GitHub Trending', 'https://github.com/trending'], WORLD = ['Wikipedia’s current events', 'https://en.wikipedia.org/wiki/Portal:Current_events'], GREECE = ['Greek news sites', '../greece-news-sites/'];

/** The pages for a line that names no subject: { pages, papers }, or null when it names one. */
export function vague(text) {
  const all = plain(String(text || '')).replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}'\s-]/gu, ' ').split(/\s+/).filter(Boolean); if (!all.length || all.length > 14 || !all.every(w => EMPTY.has(w))) return null;
  const said = all.join(' '), rest = said.replace(/\bhacker news\b/g, 'hn').split(' '), has = re => re.test(said);
  if (TITLES.has(said) || (rest.length === 1 ? !ALONE.has(rest[0]) : !rest.some(w => ASKS.has(w)) && !WHAT.test(said))) return null;
  const papers = has(/\b(?:papers?|studies|study|research|preprints)\b|ερευνεσ|μελετεσ/), greek = /[α-ω]/.test(said), code = has(/\b(?:github|projects?|repos?|repositor(?:y|ies)|code|tools)\b/), hn = has(/\b(?:hacker ?news|hn)\b/);
  return { papers, pages: papers ? [] : code ? [GITHUB, HN] : hn ? [HN, GITHUB] : [...(greek ? [GREECE] : []), WORLD, HN, GITHUB] };
}
