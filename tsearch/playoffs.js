// "When is the Rose Bowl", "college football playoff schedule", "when do the NFL playoffs start", "who is performing at the Super Bowl": the American football of January and February 2027.
// Read on 26 December 2026 at the pages that each answer names. A result is not in here, and the page says so once a game is over. No DOM and no network.
import { fold } from './figures.js';
import { clock, dayIn, moment } from './zones.js';

const ESPN = ['ESPN, the bowls of 2026-27', 'https://www.espn.com/college-football/story/_/id/48958840/2026-college-football-playoff-bowl-schedule-46-games'], NCAA = ['the NCAA, the playoff of 2026-27', 'https://www.ncaa.com/news/football/article/2026-12-06/2026-27-college-football-playoff-schedule-dates-tv-channel-sites'];
const FBS = ['FBSchedules, the playoffs of the NFL', 'https://fbschedules.com/nfl-playoff-schedule/'], HALF = ['the NFL, on the halftime show', 'https://www.nfl.com/super-bowl/halftime-show'], NBC = ['NBC New York, on Super Bowl LXI', 'https://www.nbcnewyork.com/news/sports/nfl/super-bowl-61-location-2027-host-stadium-date-time-watch-tv-stream/'];
const EAST = 'America/New_York';
/** The last seven games of the college season: [id, name, day, minutes on the clock of New York, teams, stadium, television]. */
export const BOWLS = [
  ['fiesta', 'Fiesta Bowl', '2026-12-30', 1170, 'Utah (2) and Miami (7)', 'State Farm Stadium, Glendale, Arizona', 'TNT', 'Quarterfinal'],
  ['cotton', 'Cotton Bowl', '2027-01-01', 720, 'Notre Dame (3) and Iowa (11)', 'AT&T Stadium, Arlington, Texas', 'TNT', 'Quarterfinal'],
  ['peach', 'Peach Bowl', '2027-01-01', 960, 'Georgia (1) and BYU (8)', 'Mercedes-Benz Stadium, Atlanta', 'ABC and ESPN', 'Quarterfinal'],
  ['rose', 'Rose Bowl', '2027-01-01', 1200, 'Wake Forest (4) and Texas (5)', 'Rose Bowl, Pasadena, California', 'ESPN', 'Quarterfinal'],
  ['orange', 'Orange Bowl', '2027-01-14', 1170, '', 'Hard Rock Stadium, Miami Gardens, Florida', 'TNT', 'Semifinal'],
  ['sugar', 'Sugar Bowl', '2027-01-15', 1170, '', 'Caesars Superdome, New Orleans', 'ABC and ESPN', 'Semifinal'],
  ['final', 'National championship of college football', '2027-01-25', 1170, '', 'Allegiant Stadium, Las Vegas', 'ABC and ESPN', 'Final'],
];
/** The rounds of the NFL after the season of 2026: [id, name, first day, last day]. */
export const ROUNDS = [['wild', 'Wild card round', '2027-01-16', '2027-01-18'], ['division', 'Divisional round', '2027-01-23', '2027-01-24'], ['conference', 'Conference championships, AFC and NFC', '2027-01-31', '2027-01-31'], ['super', 'Super Bowl LXI', '2027-02-14', '2027-02-14']];

const LEAD = "(?:(?:when|what|where|who|what time|what day|what channel|which teams?|what teams?)(?: is| are| do| does| will| s|'?s)? )?(?:the )?", TAIL = '(?: (?:game|games|bowl game|date|dates|time|kickoff|kick off|schedule|start|starts|begin|begins|on|tv|channel|teams?|matchups?|play(?:s|ing)?|played|bracket|location|stadium|where|be|this year|in|january|1|2026|2027|2026-27|2026 27|college football|playoffs?|quarterfinals?|semifinals?|cfp))*';
const form = x => new RegExp(`^${LEAD}(?:2026 |2027 |2026-27 )?(?:${x})${TAIL}$`);
const BOWL = Object.fromEntries(BOWLS.slice(0, 6).map(([k]) => [k, form(`(?:${k} bowl)|(?:is |are )?(?:playing|play|plays) (?:in )?(?:the )?${k} bowl`)]));
const TITLE = form('(?:cfp|college football|ncaa football|college football playoff|ncaa)(?: playoff)? (?:national )?(?:championship|title|final)|(?:cfp )?national championship(?: game)?(?: football)?'), BRACKET = form('(?:cfp|college football playoffs?|ncaa football playoffs?|college playoffs?)(?: (?:quarterfinals?|semifinals?|semis))?|(?:college football|college) bowls?(?: games?)?|new years? (?:day )?(?:bowls?|bowl games?|college football)|bowl games? (?:on )?(?:new years?(?: day| eve)?|today)');
const NFL = form('nfl (?:playoffs?|post ?season)(?: (?:rounds?|weekends?))?|super bowl playoffs?'), ROUND = { wild: form('(?:nfl )?wild ?card(?: (?:weekend|round|games?|playoffs?))*'), division: form('(?:nfl )?divisional(?: (?:round|playoffs?|weekend|games?))+'), conference: form('(?:nfl )?(?:afc|nfc|afc and nfc|nfc and afc|conference)(?: (?:championships?|title|games?))+') };
const SHOW = /^(?:(?:who(?:'?s| is| will be|s)?|whos) (?:be )?(?:performing|singing|playing|doing|headlining|the performer|the headliner)?(?: (?:at|in|for|of))? ?(?:the )?)?(?:(?:2027 )?(?:apple music )?super ?bowl(?: (?:2027|lxi|61))? ?(?:halftime|half time)(?: ?show)?(?: (?:performer|performers|artist|singer|headliner|2027|lxi|61))*|(?:halftime|half time) show (?:at |in |of )?(?:the )?super ?bowl(?: (?:2027|lxi|61))?)$|^who(?:'?s| is)? (?:performing|singing|playing) (?:at|in) (?:the )?super ?bowl(?: (?:2027|lxi|61))?$|^ποιοσ (?:τραγουδαει|τραγουδα|εμφανιζεται|θα τραγουδησει|θα εμφανιστει) στο (?:halftime (?:show )?(?:του )?)?super ?bowl(?: (?:2027|lxi|61))?$/u;
const here = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };

/** The answer in the shape of basics.js, or null. `zone`: the clock of the visitor. */
export function playoffs(query, today, zone = here()) {
  if (today > '2027-02-28') return null; const s = fold(String(query).normalize('NFC')).replace(/[’`]/g, "'").replace(/[?!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 6 || s.length > 90) return null;
  const said = d => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }), hour = min => (min === 720 ? 'noon' : clock(min).replace(':00', '')), out = (ask, answer, lines, from, more = {}) => ({ el: false, label: 'AMERICAN FOOTBALL', ask, answer, lines: lines.filter(Boolean), source: from[0], ...(from[1] && { also: from.slice(1) }), small: answer.length > 34, ...more });
  const mine = (d, min) => { if (!zone) return ''; const t = moment(d, min, EAST), day = dayIn(zone, t), own = Math.round((t - moment(day, 0, zone)) / 6e4); return day === d && own === min ? '' : `On your clock: ${said(day)} at ${hour(own)}.`; }, over = d => d < today && 'It has been played. The result is not in here.';
  if (SHOW.test(s)) { const el = /[α-ω]/.test(s), t = (en, gr) => (el ? gr : en); return today > '2027-02-14' ? null : out(t('The halftime show of Super Bowl LXI', 'Το halftime show του Super Bowl LXI'), 'Jay-Z', [t('Sunday, February 14, 2027, at SoFi Stadium in Inglewood, near Los Angeles.', 'Κυριακή 14 Φεβρουαρίου 2027, στο SoFi Stadium, στο Ίνγκλγουντ κοντά στο Λος Άντζελες.')], [HALF, NBC], { el, ...(el && { label: 'ΑΜΕΡΙΚΑΝΙΚΟ ΠΟΔΟΣΦΑΙΡΟ' }) }); }
  const game = ([, name, d, min, teams, place, tv, round]) => out(`${name}, ${round === 'Final' ? '2027' : `${round.toLowerCase()} of the college playoff`}`, `${said(d)}, ${hour(min)} in New York`, [over(d), teams ? `${teams.replace(' and ', ' against ')}. The number is the seed, and 1 is the best of the twelve.` : 'The teams come from the round before.', mine(d, min), `${place}. In the United States on ${tv}.`], [ESPN, NCAA], { small: true });
  const k = Object.keys(BOWL).find(x => BOWL[x].test(s)); if (k) return game(BOWLS.find(b => b[0] === k)); if (TITLE.test(s)) return game(BOWLS[6]);
  if (BRACKET.test(s)) { const left = BOWLS.filter(b => b[2] >= today), l = left.length ? left : BOWLS; return out('College football playoff, 2026-27', left.length ? `Next: ${left[0][1]}, ${said(left[0][2])}` : 'It ended on January 25, 2027', [...l.map(([, name, d, min, teams,, tv]) => `${name}: ${said(d)}, ${hour(min)}${teams ? `, ${teams}` : ''}. ${tv}.`), 'The hours are those of New York. The numbers are the seeds, and 1 is the best of the twelve.'], [ESPN, NCAA], { small: true }); }
  const span = ([, , a, b]) => (a === b ? said(a) : `${said(a)} to ${said(b)}`), r = Object.keys(ROUND).find(x => ROUND[x].test(s));
  if (r || NFL.test(s)) { const l = ROUNDS.filter(x => x[3] >= today), one = ROUNDS.find(x => x[0] === r); return out(one ? `${one[1]}, 2027` : 'The playoffs of the NFL, 2027', one ? span(one) : l[0] === ROUNDS[0] ? `They begin on ${said(ROUNDS[0][2])}` : l[0] ? `Next: ${l[0][1]}, ${span(l[0])}` : 'They ended on February 14, 2027', [...ROUNDS.filter(x => x !== one).map(x => `${x[1]}: ${span(x)}.`), 'Seven teams of the AFC and seven of the NFC play. The first of each side rests in the wild card round.', 'The Super Bowl is at SoFi Stadium in Inglewood, near Los Angeles.'], [FBS, NBC], { small: true }); }
  return null;
}
