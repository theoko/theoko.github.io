// Other names of a page: "ww2" is World War II, "flu" is Influenza, "ΗΠΑ" is United States. No DOM here, so the crawler, the page and the tests share it.
// Most names come from Wikipedia, where other spellings lead to the same page. The list below holds short forms that Wikipedia answers with a page of meanings, everyday words, and Greek short forms.
import { words, tokens } from './text.js';
import { Cases } from './greek.js';

export const SHORT = {
  'Machine learning': 'ml', 'Artificial intelligence': 'ai|τν', 'Reinforcement learning': 'rl', 'Computer vision': 'cv', 'Large language model': 'llm|llms', 'Retrieval-augmented generation': 'rag', 'Natural language processing': 'nlp',
  JavaScript: 'js', TypeScript: 'ts', 'Python (programming language)': 'python|py', 'Java (programming language)': 'java', Database: 'db|databases', Kubernetes: 'k8s', 'Computer programming': 'coding|programming|learn to code|how to code|προγραμματισμος', 'User experience': 'ux', 'User interface': 'ui',
  'Operating system': 'os', 'Graphics processing unit': 'gpu|gpus|graphics card|καρτα γραφικων', 'Central processing unit': 'cpu|cpus|επεξεργαστης', 'Random-access memory': 'ram', 'Solid-state drive': 'ssd', 'Search engine optimization': 'seo', 'Virtual private network': 'vpn', 'Domain Name System': 'dns',
  'United States': 'usa|us|u.s.|america|ηπα|αμερικη', 'United Kingdom': 'uk|u.k.|britain|ηβ', 'European Union': 'eu|e.u.|εε', 'New York City': 'nyc|new york|νεα υορκη', 'Los Angeles': 'la', 'San Francisco': 'sf', 'United Nations': 'un|οηε', 'World War I': 'ww1|wwi|πρωτος παγκοσμιος πολεμος', 'World War II': 'ww2|wwii|δευτερος παγκοσμιος πολεμος', 'Cold War': 'ψυχρος πολεμος',
  'Federal Reserve': 'fed|the fed', 'U.S. Securities and Exchange Commission': 'sec', 'United States Securities and Exchange Commission': 'sec', 'Gross domestic product': 'gdp|αεπ', 'Value-added tax': 'vat|φπα', 'Exchange-traded fund': 'etf|etfs', 'Initial public offering': 'ipo|ipos', 'International Monetary Fund': 'imf|δντ', 'European Central Bank': 'ecb|εκτ', 'Consumer price index': 'cpi', 'Price–earnings ratio': 'pe ratio|p/e',
  Cryptocurrency: 'crypto', Bitcoin: 'btc', Ethereum: 'eth', 'Option (finance)': 'options|calls and puts|stock options', 'Greeks (finance)': 'option greeks|the greeks', 'Volatility (finance)': 'volatility|vol', 'Foreign exchange market': 'fx|forex', Stock: 'stocks|shares|μετοχη|μετοχες', 'Stock exchange': 'χρηματιστηριο',
  Influenza: 'flu|γριπη', 'Myocardial infarction': 'heart attack|εμφραγμα', 'Medical doctor': 'doctor|doctors|physician|γιατρος', Exercise: 'workout|workouts|working out|γυμναστικη|προπονηση', 'Strength training': 'lifting weights|weightlifting|βαρη', 'COVID-19': 'covid|corona|coronavirus|κορονοιος', 'COVID-19 pandemic': 'covid|corona|coronavirus|κορονοιος', 'Attention deficit hyperactivity disorder': 'adhd|δεπυ',
  'Association football': 'soccer|football|ποδοσφαιρο', Film: 'movie|movies|ταινια|ταινιες', Television: 'tv|τηλεοραση', 'Mobile phone': 'cell phone|κινητο', Car: 'cars|automobile|αμαξι', Nutrition: 'διατροφη',
  Kidney: 'νεφρο|νεφρα', Electricity: 'ηλεκτρικο ρευμα', 'Kidney failure': 'νεφρικη ανεπαρκεια', Tooth: 'δοντι|δοντια', Pharmacy: 'φαρμακειο', Puberty: 'εφηβεια', Ageing: 'γηρανση|γηρας', Anxiety: 'αγχος', Fox: 'αλεπου|αλεπουδες', Mouse: 'ποντικι', Rat: 'αρουραιος', Salmon: 'σολομος', Grass: 'γρασιδι|χορταρι', 'Solar panel': 'ηλιακο πανελ|φωτοβολταικο πανελ',
  'Search engine': 'μηχανη αναζητησης', 'Knowledge graph': 'γραφημα γνωσης', Electromagnetism: 'ηλεκτρομαγνητισμος', 'Cognitive bias': 'γνωστικη προκαταληψη', Typography: 'τυπογραφια', 'Detective fiction': 'αστυνομικο μυθιστορημα|αστυνομικη λογοτεχνια', 'Job interview': 'συνεντευξη εργασιας|συνεντευξη για δουλεια', Résumé: 'βιογραφικο|βιογραφικο σημειωμα', 'Interior design': 'διακοσμηση', Pronunciation: 'προφορα', Punctuation: 'σημεια στιξης', Business: 'επιχειρηση',
};
const shout = s => /\p{Lu}.*\p{Lu}|\p{Lu}\d/u.test(s) && !/\p{Ll}/u.test(s) && s.replace(/[^\p{L}\p{N}]/gu, '').length <= 6;

/** The names worth keeping out of all the spellings that lead to a page: short ones that say something the title does not. */
export function otherNames(title, list, max = 8) {
  const own = new Set(tokens(title)), seen = new Set([words(title).join(' ')]), out = [];
  for (const s of list) {
    const w = words(s), k = w.join(' '); if (!k || seen.has(k) || s.length > 30 || w.length > 4 || /[()|\/:#]/.test(s) || /^\d+$/.test(k) || /^(list|history|causes|effects|types|outline|timeline) of /i.test(s)) continue; seen.add(k);
    const t = tokens(s); if (!shout(s) && (!t.length || t.every(x => own.has(x)))) continue; out.push([s, (shout(s) ? 0 : 10) + w.length * 2 + s.length / 10]);
  }
  return out.sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).slice(0, max).map(x => x[0]);
}

/** Finds the other names inside a query. `titles` maps the words of a title to its page, `lists` holds "WW2|WWII" for each page. */
export class Names {
  constructor(docs, titles, lists = []) {
    this.titles = titles; this.at = new Map(); this.cases = new Cases(); const put = (s, i, short, mine) => { const w = words(s), k = w.join(' '); if (k && !this.at.has(k)) { this.at.set(k, { i, short, mine }); if (mine) this.cases.add(w, { i, short, mine }); } };
    for (const [t, s] of Object.entries(SHORT)) { const i = titles.get(words(t).join(' ')); if (i != null) for (const x of s.split('|')) put(x, i, true, true); }
    lists.forEach((s, i) => { if (s && docs[i]) for (const x of s.split('|')) put(x, i, shout(x)); });
  }
  /** A Greek name from the list above may stand in another case. */
  look(key) { return this.at.get(key) || (this.titles.has(key) ? undefined : this.cases.get(key.split(' '))); }
  get(key) { return this.look(key)?.i; }
  /** [{ i: page, from, to: place in the words of the query, name: as typed }]. A query that is itself a title has none. */
  find(query) {
    const raw = query.match(/[\p{L}\p{N}\p{M}]+(?:[+#]+)?/gu) || [], w = raw.map(x => words(x).join('')), n = w.length, busy = Array(n).fill(false), out = []; if (w.join(' ') !== words(query).join(' ')) return out;
    for (let len = Math.min(5, n); len; len--) for (let a = 0; a + len <= n; a++) {
      const b = a + len, k = w.slice(a, b).join(' '); if (busy.slice(a, b).some(Boolean)) continue; const x = this.look(k), all = len === n;
      if (this.titles.has(k) && !x?.mine) { if (len > 1 || all) busy.fill(true, a, b); continue; }
      if (!x) continue; const typed = raw.slice(a, b).join(' ');
      // "it", "who" and "us" inside a sentence are words, unless they are typed in capitals ("us gdp" starts with the country). A single everyday word is only read as another name when it stands alone.
      if (!all && len === 1 && (!x.short || ((k === 'us' ? a > 0 : !tokens(k).length) && typed !== typed.toUpperCase()))) continue;
      busy.fill(true, a, b); out.push({ i: x.i, from: a, to: b, name: typed });
    }
    return out.sort((p, q) => p.from - q.from);
  }
}
