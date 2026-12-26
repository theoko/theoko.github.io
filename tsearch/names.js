// Other names of a page: "ww2" is World War II, "flu" is Influenza, "ΗΠΑ" is United States. No DOM here, so the crawler, the page and the tests share it.
// Most names come from Wikipedia, where other spellings lead to the same page. The list below holds short forms that Wikipedia answers with a page of meanings, everyday words, and Greek short forms. A name with an accent holds only for that accent: "δουλειά" is work, "δουλεία" is slavery.
import { spoken, written } from './titles.js';
import { words, tokens } from './text.js';
import { Cases, isGreek } from './greek.js';

export const SHORT = {
  'Machine learning': 'ml', 'Artificial intelligence': 'ai|τν', 'Reinforcement learning': 'rl', 'Computer vision': 'cv', 'Large language model': 'llm|llms', 'Retrieval-augmented generation': 'rag', 'Natural language processing': 'nlp',
  JavaScript: 'js', TypeScript: 'ts', 'Python (programming language)': 'python|py', 'Java (programming language)': 'java', Database: 'db|databases', Kubernetes: 'k8s', 'Computer programming': 'coding|programming|learn to code|how to code|προγραμματισμος', 'User experience': 'ux', 'User interface': 'ui',
  'Operating system': 'os', 'Graphics processing unit': 'gpu|gpus|graphics card|καρτα γραφικων', 'Central processing unit': 'cpu|cpus|επεξεργαστης', 'Random-access memory': 'ram', 'Solid-state drive': 'ssd', 'Search engine optimization': 'seo', 'Virtual private network': 'vpn', 'Domain Name System': 'dns',
  'United States': 'usa|us|u.s.|america|ηπα|αμερικη', 'United Kingdom': 'uk|u.k.|britain|ηβ', 'European Union': 'eu|e.u.|εε', 'New York City': 'nyc|new york|νεα υορκη', 'Los Angeles': 'la', 'San Francisco': 'sf', 'United Nations': 'un|οηε', 'World War I': 'ww1|wwi|world war one|πρωτος παγκοσμιος πολεμος', 'World War II': 'ww2|wwii|world war two|δευτερος παγκοσμιος πολεμος', 'Cold War': 'ψυχρος πολεμος',
  'Federal Reserve': 'fed|the fed', 'U.S. Securities and Exchange Commission': 'sec', 'United States Securities and Exchange Commission': 'sec', 'Gross domestic product': 'gdp|αεπ', 'Value-added tax': 'vat|φπα', 'Exchange-traded fund': 'etf|etfs', 'Initial public offering': 'ipo|ipos', 'International Monetary Fund': 'imf|δντ', 'European Central Bank': 'ecb|εκτ', 'Consumer price index': 'cpi', 'Price–earnings ratio': 'pe ratio|p/e',
  Cryptocurrency: 'crypto', Bitcoin: 'btc', Ethereum: 'eth', 'Option (finance)': 'options|calls and puts|stock options', 'Greeks (finance)': 'option greeks|the greeks', 'Volatility (finance)': 'volatility|vol', 'Foreign exchange market': 'fx|forex', Stock: 'stocks|shares|μετοχη|μετοχες', 'Stock exchange': 'χρηματιστηριο',
  Influenza: 'flu|γριπη', 'Myocardial infarction': 'heart attack|εμφραγμα', 'Medical doctor': 'doctor|doctors|physician|γιατρος', Exercise: 'workout|workouts|working out|γυμναστικη|προπονηση', 'Strength training': 'lifting weights|weightlifting|βαρη', 'COVID-19': 'covid|corona|coronavirus|κορονοιος', 'COVID-19 pandemic': 'covid|corona|coronavirus|κορονοιος', 'Attention deficit hyperactivity disorder': 'adhd|δεπυ',
  'Association football': 'soccer|football|ποδοσφαιρο', Film: 'movie|movies|ταινια|ταινιες', Television: 'tv|τηλεοραση', 'Mobile phone': 'cell phone|κινητο', Car: 'cars|automobile|αμαξι', Nutrition: 'διατροφη',
  Kidney: 'νεφρο|νεφρα', 'Kidney failure': 'νεφρικη ανεπαρκεια', Tooth: 'δοντι|δοντια', Pharmacy: 'φαρμακειο', Ageing: 'γηρανση|γηρας', Anxiety: 'αγχος', Fox: 'αλεπου|αλεπουδες', Mouse: 'ποντικι', Rat: 'αρουραιος', Salmon: 'σολομος', Grass: 'γρασιδι|χορταρι', 'Solar panel': 'ηλιακο πανελ|φωτοβολταικο πανελ',
  'Search engine': 'μηχανη αναζητησης', 'Knowledge graph': 'γραφημα γνωσης', Electromagnetism: 'ηλεκτρομαγνητισμος', 'Cognitive bias': 'γνωστικη προκαταληψη', Typography: 'τυπογραφια', 'Detective fiction': 'αστυνομικο μυθιστορημα|αστυνομικη λογοτεχνια', 'Job interview': 'συνεντευξη εργασιας|συνεντευξη για δουλεια', Résumé: 'βιογραφικο|βιογραφικο σημειωμα', 'Interior design': 'διακοσμηση', Pronunciation: 'προφορα', Punctuation: 'σημεια στιξης', Business: 'επιχειρηση',
  // The everyday word, where Wikipedia's Greek title is the formal one.
  Liver: 'συκωτι', Moon: 'φεγγαρι', Headache: 'πονοκεφαλος', Stroke: 'εγκεφαλικο', 'Breast cancer': 'καρκινος του στηθους', Diabetes: 'ζαχαρο', 'Common cold': 'κρυωμα|κρυολογημα', 'Cannabis (drug)': 'χασις|μαριχουανα', Childbirth: 'γεννα', Dentistry: 'οδοντιατρος',
  Tennis: 'τενις', Volleyball: 'βολει|βολλευ', Basketball: 'μπασκετ', Badminton: 'μπαντμιντον', Handball: 'χαντμπολ', 'Water polo': 'πολο', 'FIFA World Cup': 'μουντιαλ', 'UEFA Champions League': 'τσαμπιονς λιγκ', Swimming: 'κολυμπι', Running: 'τρεξιμο',
  Flower: 'λουλουδι', Rose: 'τριανταφυλλο', Fig: 'συκο', 'Black pepper': 'πιπερι', Cattle: 'αγελαδα', Pig: 'γουρουνι', Wolf: 'λυκος', Turtle: 'χελωνα', Chimpanzee: 'χιμπατζης', Chicken: 'κοτα|κοτες', Cloud: 'συννεφο', Lightning: 'κεραυνος',
  Coal: 'καρβουνο', Silver: 'ασημι', Steel: 'ατσαλι', Aluminium: 'αλουμινιο', Boat: 'βαρκα', Tunnel: 'τουνελ', 'Traffic light': 'φαναρι', 'Unmanned aerial vehicle': 'drone|drones|ντρον', 'Air conditioning': 'κλιματιστικο|αιρ κοντισιον', 'Washing machine': 'πλυντηριο', Drum: 'ντραμς',
  Bible: 'βιβλος', Jesus: 'ιησους|χριστος', Carnival: 'καρναβαλι', Teacher: 'δασκαλος|δασκαλα|καθηγητης', Employment: 'δουλειά|δουλειες|εργασια', Pension: 'συνταξη', Clothing: 'ρουχα', Hairstyle: 'κουρεμα', Percentage: 'ποσοστο', Pollution: 'μολυνση', 'Fast food': 'φαστ φουντ',
  Brussels: 'βρυξελλες', Mumbai: 'βομβαη', Netherlands: 'κατω χωρες', 'Alexander the Great': 'μεγας αλεξανδρος|μεγαλος αλεξανδρος|μεγαλεξανδρος', 'Constantine the Great': 'μεγαλος κωνσταντινος', Napoleon: 'ναπολεοντας|ναπολεων', Plato: 'πλατωνας', Xenophon: 'ξενοφωντας', Cicero: 'κικερωνας', Solon: 'σολωνας', Nero: 'νερωνας', Strabo: 'στραβωνας', Charon: 'χαροντας', Chiron: 'χειρωνας', Anacreon: 'ανακρεοντας', Phaethon: 'φαεθοντας', Myron: 'μυρωνας', Sparta: 'σπαρτη', Zeus: 'δία', Google: 'goog|googl', Nvidia: 'nvda', 'Tesla, Inc.': 'tsla', 'Catherine the Great': 'μεγαλη αικατερινη', 'Peter the Great': 'μεγας πετρος', 'Ivan the Terrible': 'ιβαν ο τρομερος', '14th Dalai Lama': 'δαλαι λαμα',
  Currency: 'νομισμα', River: 'ποταμι', God: 'θεά|θεές', Love: 'ερωτας',
  House: 'σπιτι', Apartment: 'διαμερισμα', Street: 'οδος', Desk: 'γραφειο', Mattress: 'στρωμα', Mirror: 'καθρεφτης', Shower: 'ντους', Razor: 'ξυραφι', Bottle: 'μπουκαλι', Concrete: 'μπετον', Screw: 'βιδα', Ink: 'μελανι', Blanket: 'κουβερτα',
  Coat: 'παλτο', 'T-shirt': 'μπλουζακι', Swimsuit: 'μαγιο', Backpack: 'σακιδιο', Sunglasses: 'γυαλια ηλιου', Scarf: 'κασκολ', Elevator: 'ασανσερ',
  Infant: 'μωρο', Hair: 'μαλλια', Leg: 'ποδι', Throat: 'φαρυγγας', 'Sore throat': 'πονολαιμος', Nausea: 'ναυτια', Fatigue: 'κουραση|κοπωση', 'Weight loss': 'αδυνατισμα|απωλεια βαρους', Smoking: 'καπνισμα', Cholesterol: 'χοληστερινη', 'Old age': 'γηρατεια', Name: 'ονομα', Surname: 'επωνυμο',
  Gym: 'γυμναστηριο', Climbing: 'αναρριχηση', Smile: 'χαμογελο', Grief: 'πενθος', Freedom: 'ελευθερια', Bakery: 'αρτοποιειο', Food: 'φαγητο', 'Bell pepper': 'πιπερια', Coconut: 'καρυδα', Kiwifruit: 'ακτινιδιο', Shrimp: 'γαριδα', 'Squid as food': 'καλαμαρακια', Sardine: 'σαρδελα', Olive: 'ελια', Almond: 'αμυγδαλο', Pomegranate: 'ροδι', Melon: 'πεπονι', Peach: 'ροδακινο', Chickpea: 'ρεβιθια', Pineapple: 'ανανας', 'French fries': 'πατατες τηγανιτες',
  Firefighter: 'πυροσβεστης', Engineer: 'μηχανικος', Architect: 'αρχιτεκτονας', Chef: 'μαγειρας|σεφ', Artist: 'καλλιτεχνης', Electrician: 'ηλεκτρολογος', Hairdresser: 'κομμωτης|κομμωτρια', 'Flight attendant': 'αεροσυνοδος', Customer: 'πελατης', Sales: 'πωλησεις', Army: 'στρατος', Tank: 'τανκ', Gun: 'πιστολι', Sword: 'σπαθι', Theft: 'κλεψιμο', Homelessness: 'αστεγοι', 'Identity document': 'ταυτοτητα', "Driver's license": 'διπλωμα οδηγησης',
  'Shopping mall': 'εμπορικο κεντρο', Highway: 'εθνικη οδος|αυτοκινητοδρομος', 'Filling station': 'βενζιναδικο', 'Traffic collision': 'τροχαιο', Port: 'λιμανι', Yacht: 'γιοτ|κοτερο', Tire: 'λαστιχο', Wheel: 'ροδα', Tent: 'σκηνη', Travel: 'ταξιδι|ταξιδια', Vacation: 'διακοπες', Holiday: 'αργια', Password: 'κωδικος', Selfie: 'σελφι', Blog: 'μπλογκ',
  'Church (building)': 'εκκλησια', Lent: 'σαρακοστη', 'Santa Claus': 'αγιος βασιλης', White: 'ασπρο', Year: 'χρονια', Day: 'μερα', Crow: 'κορακι', Cockroach: 'κατσαριδα', Crab: 'καβουρας|καβουρι', Fly: 'μυγα', Voltage: 'ταση', Wildfire: 'πυρκαγια|πυρκαγιες', Sadness: 'θλιψη', Boredom: 'βαρεμαρα', Bribery: 'δωροδοκια', Bankruptcy: 'χρεοκοπια',
};
const plain = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const shout = s => /\p{Lu}.*\p{Lu}|\p{Lu}\d/u.test(s) && !/\p{Ll}/u.test(s) && s.replace(/[^\p{L}\p{N}]/gu, '').length <= 6;

/** The names worth keeping out of all the spellings that lead to a page: short ones that say something the title does not. */
export function otherNames(title, list, max = 8) {
  const own = new Set(tokens(title)), seen = new Set([words(title).join(' ')]), out = [];
  for (const s of list) {
    const w = words(s), k = w.join(' '); if (!k || seen.has(k) || s.length > 30 || w.length > 4 || /[()|\/:#]/.test(s) || /^\d+$/.test(k) || /^(list|history|causes|effects|types|outline|timeline) of /i.test(s)) continue; seen.add(k);
    const t = tokens(s); if (!shout(s) && (!t.length || t.every(x => own.has(x)))) continue; out.push([s, (shout(s) ? 0 : 10) + w.length * 2 + s.length / 10]);
  }
  return out.sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, max).map(x => x[0]);
}

/** Finds the other names inside a query. `titles` maps the words of a title to its page, `lists` holds "WW2|WWII" for each page, `inflected` the Greek titles by their roots. */
/** Everyday Greek words that are spelled like a page about something else: "ποτέ" is not a drink, nor are "10 άτομα" atoms. */
const COMMON = new Set('ποτε πλευρα ατομα ατομο αρχαια αρχαιο αρχαιοσ λογο λογοσ λογοι λογουσ ομαδα ομαδεσ ομαδων θεμα θεματα βαση βασεισ ειδοσ ειδη'.split(' '));
export class Names {
  constructor(docs, titles, lists = [], inflected = null) {
    this.docs = docs; this.titles = titles; this.at = new Map(); this.cases = new Cases(); this.inflected = inflected; this.accents = new Map(); const put = (s, i, short, mine) => { const w = words(s), k = w.join(' '); if (mine && plain(s) !== s.toLowerCase()) this.accents.set(s, { i, short, mine }); else if (k && !this.at.has(k)) { this.at.set(k, { i, short, mine }); if (mine) this.cases.add(w, { i, short, mine }); } };
    for (const [t, s] of Object.entries(SHORT)) { const i = titles.get(words(t).join(' ')); if (i != null) for (const x of s.split('|')) put(x, i, true, true); }
    lists.forEach((s, i) => { if (s && docs[i]) for (const x of s.split('|')) put(x, i, shout(x)); });
  }
  /** A Greek name from the list above may stand in another case, unless a title is spelled closer: "ζάχαρης" is Sugar and not "ζάχαρο", Diabetes. */
  look(key) { if (this.at.has(key) || this.titles.has(key)) return this.at.get(key); const w = key.split(' '), x = this.cases.best(w); return (x?.near >= 4 || x?.sure) && !(this.inflected?.best(w)?.near >= x.near) ? x.value : undefined; }
  get(key) { return this.look(key)?.i; }
  /** A Greek title inside a Greek query, in any case: the texts are in English, so the English title finds more than the Greek one. */
  greek(w, all, typed = w.join(' ')) {
    if (!all && w.length === 1 && COMMON.has(w[0])) return undefined; if (!w.every(x => isGreek(x) || /^\d+$/.test(x)) || !tokens(w[0]).length || !tokens(w.at(-1)).length) return undefined; const i = this.titles.as(typed), d = this.docs[i], t = w.flatMap(x => tokens(x)), x = this.inflected?.best(t, spoken(typed));
    // A title with the same letters, unless its accent makes it another word and a noun that fits is there: "καιρό" is the weather and not Κάιρο.
    if (d && !d.note && words(d.e).join(' ') === w.join(' ') && !(x?.sure && x.fits && x.value !== i && written(d.e).toLowerCase() !== written(typed).toLowerCase())) return { i, short: true, mine: true }; return x && (all || x.sure) ? { i: x.value, short: true, mine: true } : undefined;
  }
  /** [{ i: page, from, to: place in the words of the query, name: as typed }]. A query that is itself a title has none. */
  find(query) {
    const raw = query.match(/[\p{L}\p{N}\p{M}]+(?:[+#]+)?/gu) || [], w = raw.map(x => words(x).join('')), n = w.length, busy = Array(n).fill(false), out = []; if (w.join(' ') !== words(query).join(' ') || (n > 5 && this.titles.has(w.join(' ')))) return out;
    for (let len = Math.min(5, n); len; len--) for (let a = 0; a + len <= n; a++) {
      const b = a + len, k = w.slice(a, b).join(' '); if (busy.slice(a, b).some(Boolean)) continue; const said = raw.slice(a, b).join(' '), all = len === n; let x = this.accents.get(said.toLowerCase()) || this.look(k); if (!x || (!x.mine && this.titles.has(k))) x = this.greek(w.slice(a, b), all, said) || x;
      if (this.titles.has(k) && !x?.mine) { if (len > 1 || all) busy.fill(true, a, b); continue; }
      if (!x) continue; const typed = raw.slice(a, b).join(' ');
      // "it", "who" and "us" inside a sentence are words, unless they are typed in capitals ("us gdp" starts with the country). A single everyday word is only read as another name when it stands alone.
      if (!all && len === 1 && (!x.short || ((k === 'us' ? a > 0 : !tokens(k).length) && typed !== typed.toUpperCase()))) continue;
      busy.fill(true, a, b); out.push({ i: x.i, from: a, to: b, name: typed });
    }
    return out.sort((p, q) => p.from - q.from);
  }
}
