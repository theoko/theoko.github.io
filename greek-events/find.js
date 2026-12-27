// The search box of Greek Events. The calendars write the same church and the same feast in many ways: Saint Demetrios, St. Dimitrios and Άγιος Δημήτριος.
// A word of the search finds all of them, in both alphabets and in every case. No DOM here.

/** Beginnings of words that mean the same, without accents. "=" in front stands for the whole word. */
const SAME = `
saint =st =sts =ss agi =ag αγι =αγ οσι
holy agi αγι
demetr dimitr demitr δημητρ
nichola nicola nikola νικολα
georg yiorg giorg γεωργι
constantin konstantin kostantin κωνσταντιν
helen eleni ελεν
annunciat evangelism ευαγγελισμ
dormit koimis kimis assumpt κοιμησ
trinity =triada =trias τριαδ
cross stavros σταυρ
resurrect anastas ανασταση αναστασε
ascens analips αναληψ
transfigur metamorf metamorph μεταμορφωσ
nativ christmas xmas gennis christoug xristoug χριστουγενν γεννησ
apostl apostol αποστολ
peter petros πετρ
paul pavlos παυλ
john ioann yiann giann ιωανν γιανν
baptis prodrom forerunn βαπτιστ προδρομ
theolog θεολογ
basil vasili βασιλει
spyridon spiridon σπυριδ
paraskev παρασκευ
barbar varvar βαρβαρ
catherin katherin ekaterin aikaterin αικατεριν κατεριν
irene irini eirini ειρην
archangel taxiarch taxiarh ταξιαρχ αρχαγγελ
michael μιχαηλ μιχαλ
hierarch ierarch ιεραρχ
elias elijah ilias ηλια
andrew andreas ανδρε αντρε
athanas αθανασ
anthony antoni αντωνι
gregor grigor γρηγορ
elefther eleuther ελευθερ
nektar nectar νεκταρ
theotok panagi panayi virgin παναγ θεοτοκ
thomas θωμα
luke loukas λουκα
=mark =marks markos =μαρκοσ =μαρκου =μαρκο
stephen stefan steven στεφαν
haralamb haralamp charalamb charalamp χαραλαμπ
kosmas cosmas κοσμα
savior saviour sotir σωτηρ
sophia σοφι
cathedral καθεδρικ μητροπολ
church ekklisi εκκλησι ναοσ ναου
liturg leitourg litourg λειτουργ
vesper esperin εσπεριν
matins orthros ορθρο
festival =fest panigyr panigir πανηγυρ φεστιβαλ
danc =xoros χορο χορευτ
glend γλεντ
party parties =parti παρτι
concert synavli sinavli συναυλι
music mousik μουσικ
theatre theater θεατρ παραστασ
film movie cinema ταινι κινηματογραφ
book vivlio βιβλι
lectur talk speech ομιλι διαλεξ
exhibit ekthes εκθεσ
museum mousei μουσει
=parade =parades parelas παρελασ
school scholei sxolei σχολει
lesson class mathim μαθημα
languag gloss γλωσσ
bible scriptur γραφη
youth young neole νεολαι
senior elder =golden ηλικιωμεν
=school catech κατηχητικ
valentin βαλεντιν
child kids paidi παιδι
women ladies philoptoch filoptoch φιλοπτωχ γυναικ
food fagit φαγητ
dinner deipn δειπν
coffee kafe καφε
easter pascha pasxa pasha πασχα
epiphany theophan theofan θεοφανει =φωτα =φωτων
vasilopit vasilopet βασιλοπιτ
apokri apokre carnival αποκρι
tsiknopempti τσικνοπεμπτ
=lent lenten sarakost σαρακοστ
independenc ανεξαρτησι επαναστασ
lunch γευμα
breakfast πρωιν
=trip =trips excursion εκδρομ
=camp =camps κατασκηνωσ
pilgrimage προσκυν
basketball μπασκετ
volleyball βολει
soccer ποδοσφαιρ
graduation αποφοιτησ
picnic πικνικ
bazaar παζαρ
raffle λαχειοφορ κληρωσ
auction δημοπρασ
blood αιμοδοσ
volunteer εθελοντ
comedy comedian κωμωδ κωμικ
masquerade costume μασκαρ μασκε
halloween χαλοουιν
=kite =kites χαρταετ
=egg =eggs =αυγο =αυγα =αυγων
workshop εργαστηρ
seminar σεμιναρ
iconograph αγιογραφ
cook μαγειρ
=wine =wines =κρασι =κρασια =κρασιου
poet poem ποιημ ποιησ
greek hellen ellini ελλην
cypr kypr kipr κυπρ
cret krit κρητ
ponti ποντι
macedoni makedon μακεδον
=january ιανουαρι
=february φεβρουαρι
=march μαρτι
=april απριλι
=may μαι
=june ιουνι
=july ιουλι
=august αυγουστ
=september σεπτεμβρι
=october οκτωβρι
=november νοεμβρι
=december δεκεμβρι`.trim().split('\n').map(l => l.split(' '));

/** Small letters without accents, and the words among them. */
export const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ');
const wordsOf = s => plain(s).match(/[\p{L}\p{N}]+/gu) || [];
const LETTERS = { θ: 'th', χ: 'ch', ψ: 'ps', ξ: 'x', φ: 'f', α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ο: 'o', π: 'p', ρ: 'r', σ: 's', τ: 't', υ: 'y', ω: 'o' };
/** A Greek word in Latin letters as signs write it: Αστόρια is Astoria, Καβάφης is Kavafis. */
const latin = w => w.replace(/ου/g, 'ou').replace(/μπ/g, 'b').replace(/ντ/g, 'd').replace(/γκ/g, 'g').replace(/[α-ω]/g, c => LETTERS[c] || c);
const begins = (w, b) => (b[0] === '=' ? w === b.slice(1) : w.startsWith(b));
/** What a word of the search may look like in a calendar. Fewer than three letters only find themselves, so that typing "ag" does not bring all the saints. */
function shapes(w) {
  const out = new Set([w]); if (/^[a-z]{3,}(?:[^s\W]s)$/.test(w) && w.length > 4) out.add(/(?:ch|sh|x|ss)es$/.test(w) ? w.slice(0, -2) : /ies$/.test(w) ? w.slice(0, -3) + 'y' : w.slice(0, -1)); if (/[α-ω]/.test(w)) out.add(latin(w)); if ((w.length < 3 && !/^(st|ss|αγ)$/.test(w)) || /^(αγιασμ|agiasm)/.test(w)) return [...out]; // αγιασμός, the blessing of the waters, only begins like a saint
  // A name that is being typed counts from the fourth letter: "demet" is on the way to Demetrios.
  for (const l of SAME) if (l.some(b => begins(w, b) || (w.length > 3 && b[0] !== '=' && b.startsWith(w)))) for (const b of l) out.add(b); return [...out];
}
/** A test for the search: does a text have all its words, in any of their forms? A word of three or four letters stands at the beginning of one, so that "lent" is not in Valentine. An empty search fits everything. */
export function finder(query) {
  const q = plain(query).trim(), need = wordsOf(query).map(shapes); if (!need.length) return () => true;
  return text => { const s = plain(text); if ((q.length > 4 || q.length < 3) && s.includes(q)) return true; const ws = s.match(/[\p{L}\p{N}]+/gu) || []; return need.every(([w, ...more]) => (w.length > 4 || w.length < 3 ? s.includes(w) : ws.some(x => x.startsWith(w))) || more.some(b => ws.some(x => begins(x, b)))); };
}
