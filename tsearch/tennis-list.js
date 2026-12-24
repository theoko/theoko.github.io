// Who won the four big tennis tournaments in singles since they opened to professionals: 1968, and 1969 in Australia. Facts read from two pages of the English Wikipedia on the day in READ of champion-list.js. No DOM and no network here.
import { people } from './champion-rows.js';

export const PAGES = { men: "List of Grand Slam men's singles champions", women: "List of Grand Slam women's singles champions" };

/** The players of the lists, and a few who are asked for although they have won none or won before. */
export const PLAYERS = people(`
laver = Rod / Laver = Ροντ / Λέιβερ
rosewall = Ken / Rosewall = Κεν / Ρόουζγουολ
ashe = Arthur / Ashe = Άρθουρ / Ας
kodes = Jan / Kodeš = Γιαν / Κόντες
newcombe = John / Newcombe = Τζον / Νιούκομπ
smith = Stan / Smith = Σταν / Σμιθ
gimeno = Andrés / Gimeno = Αντρές / Χιμένο
nastase = Ilie / Năstase = Ίλιε / Ναστάζε
connors = Jimmy / Connors = Τζίμι / Κόνορς
borg = Björn / Borg = Μπιορν / Μποργκ
orantes = Manuel / Orantes = Μανουέλ / Οράντες
edmondson = Mark / Edmondson = Μαρκ / Έντμοντσον
panatta = Adriano / Panatta = Αντριάνο / Πανάτα
tanner = Roscoe / Tanner = Ρόσκο / Τάνερ
gerulaitis = Vitas / Gerulaitis = Βίτας / Γκερουλάιτις
vilas = Guillermo / Vilas = Γκιγέρμο / Βίλας
mcenroe = John / McEnroe = Τζον / ΜακΕνρό
teacher = Brian Teacher = Μπράιαν Τίτσερ
kriek = Johan / Kriek = Γιόχαν / Κρικ
wilander = Mats / Wilander = Ματς / Βιλάντερ
noah = Yannick / Noah = Γιανίκ / Νοά
lendl = Ivan / Lendl = Ιβάν / Λεντλ
edberg = Stefan / Edberg = Στέφαν / Έντμπεργκ
becker = Boris / Becker = Μπόρις / Μπέκερ
cash = Pat Cash = Πατ Κας
chang = Michael / Chang = Μάικλ / Τσανγκ
gomez = Andrés / Gómez = Αντρές / Γκόμες
sampras = Pete / Sampras = Πιτ / Σάμπρας
courier = Jim / Courier = Τζιμ / Κούριερ
stich = Michael / Stich = Μίκαελ / Στιχ
agassi = Andre / Agassi = Αντρέ / Αγκάσι
bruguera = Sergi / Bruguera = Σέρζι / Μπρουγκέρα
muster = Thomas / Muster = Τόμας / Μούστερ
kafelnikov = Yevgeny / Kafelnikov = Γεβγκένι / Καφέλνικοφ
krajicek = Richard / Krajicek = Ρίχαρντ / Κράιτσεκ
kuerten = Gustavo / Kuerten = Γκουστάβο / Κουέρτεν
rafter = Patrick / Rafter = Πάτρικ / Ράφτερ = pat rafter
korda = Petr / Korda = Πετρ / Κόρντα
moya = Carlos / Moyá = Κάρλος / Μόγια
safin = Marat / Safin = Μαράτ / Σάφιν
hewitt = Lleyton / Hewitt = Λέιτον / Χιούιτ
ivanisevic = Goran / Ivanišević = Γκόραν / Ιβανίσεβιτς
johansson = Thomas / Johansson = Τόμας / Γιόχανσον
costa = Albert / Costa = Αλμπέρτ / Κόστα
ferrero = Juan Carlos / Ferrero = Χουάν Κάρλος / Φερέρο
roddick = Andy / Roddick = Άντι / Ρόντικ
federer = Roger / Federer = Ρότζερ / Φέντερερ
gaudio = Gastón / Gaudio = Γκαστόν / Γκάουντιο
nadal = Rafael / Nadal = Ράφαελ / Ναδάλ = (?:rafa|ραφα)(?: nadal| ναδαλ)?
djokovic = Novak / Djokovic = Νόβακ / Τζόκοβιτς = nole|νολε
delpotro = Juan Martín / del Potro = Χουάν Μαρτίν / ντελ Πότρο
murray = Andy / Murray = Άντι / Μάρεϊ
wawrinka = Stan / Wawrinka = Σταν / Βαβρίνκα
cilic = Marin / Čilić = Μάριν / Τσίλιτς
thiem = Dominic / Thiem = Ντόμινικ / Τιμ
medvedev = Daniil / Medvedev = Ντανίλ / Μεντβέντεφ
alcaraz = Carlos / Alcaraz = Κάρλος / Αλκαράθ
sinner = Jannik / Sinner = Γιανίκ / Σίνερ
zverev = Alexander / Zverev = Αλεξάντερ / Ζβέρεφ
emerson = Roy / Emerson = Ρόι / Έμερσον
tsitsipas = Stefanos / Tsitsipas = Στέφανος / Τσιτσιπάς = (?:στεφανου? )?τσιτσιπα
king = Billie Jean / King = Μπίλι Τζιν / Κινγκ
richey = Nancy / Richey = Νάνσι / Ρίτσι
wade = Virginia / Wade = Βιρτζίνια / Γουέιντ
court = Margaret Court = Μάργκαρετ Κορτ
annjones = Ann Jones = Αν Τζόουνς = ann haydon[ -]jones
goolagong = Evonne / Goolagong = Ιβόν / Γκουλαγκόνγκ = (?:evonne )?goolagong cawley
evert = Chris / Evert = Κρις / Έβερτ
barker = Sue / Barker = Σου / Μπάρκερ
reid = Kerry / Reid = Κέρι / Ριντ
jausovec = Mima / Jaušovec = Μίμα / Γιαούσοβετς
oneil = Chris O’Neil = Κρις Ο’Νιλ
ruzici = Virginia / Ruzici = Βιρτζίνια / Ρούζιτσι
navratilova = Martina / Navratilova = Μαρτίνα / Ναβρατίλοβα
jordan = Barbara Jordan = Μπάρμπαρα Τζόρνταν
austin = Tracy / Austin = Τρέισι / Όστιν
mandlikova = Hana / Mandlíková = Χάνα / Μαντλίκοβα
graf = Steffi / Graf = Στέφι / Γκραφ
sanchez = Arantxa / Sánchez Vicario = Αράντσα / Σάντσες Βικάριο
seles = Monica / Seles = Μόνικα / Σέλες
sabatini = Gabriela / Sabatini = Γκαμπριέλα / Σαμπατίνι
martinez = Conchita / Martínez = Κοντσίτα / Μαρτίνες
pierce = Mary / Pierce = Μαρί / Πιρς
hingis = Martina / Hingis = Μαρτίνα / Χίνγκις
majoli = Iva / Majoli = Ίβα / Μάγιολι
novotna = Jana / Novotná = Γιάνα / Νοβότνα
davenport = Lindsay / Davenport = Λίντσεϊ / Ντάβενπορτ
serena = Serena Williams = Σερένα Γουίλιαμς = serena|σερενα(?: ουιλιαμσ)?
venus = Venus Williams = Βίνους Γουίλιαμς = venus|βινουσ(?: ουιλιαμσ)?
capriati = Jennifer / Capriati = Τζένιφερ / Καπριάτι
henin = Justine / Henin = Ζιστίν / Ενέν
myskina = Anastasia / Myskina = Αναστασία / Μίσκινα
sharapova = Maria / Sharapova = Μαρία / Σαράποβα
kuznetsova = Svetlana / Kuznetsova = Σβετλάνα / Κουζνέτσοβα
clijsters = Kim / Clijsters = Κιμ / Κλάιστερς
mauresmo = Amélie / Mauresmo = Αμελί / Μορέσμο
ivanovic = Ana / Ivanovic = Άνα / Ιβάνοβιτς
schiavone = Francesca / Schiavone = Φραντσέσκα / Σκιαβόνε
lina = Li Na = Λι Να
kvitova = Petra / Kvitová = Πέτρα / Κβίτοβα
stosur = Samantha / Stosur = Σαμάνθα / Στόσουρ
azarenka = Victoria / Azarenka = Βικτόρια / Αζαρένκα
bartoli = Marion / Bartoli = Μαριόν / Μπαρτολί
pennetta = Flavia / Pennetta = Φλάβια / Πενέτα
kerber = Angelique / Kerber = Ανγκελίκ / Κέρμπερ
muguruza = Garbiñe / Muguruza = Γκαρμπίνιε / Μουγκουρούθα
ostapenko = Jeļena / Ostapenko = Γέλενα / Οσταπένκο
stephens = Sloane / Stephens = Σλόουν / Στίβενς
wozniacki = Caroline / Wozniacki = Καρολίν / Βοζνιάκι
halep = Simona / Halep = Σιμόνα / Χάλεπ
osaka = Naomi / Osaka = Ναόμι / Οσάκα
barty = Ashleigh / Barty = Άσλεϊ / Μπάρτι = ash barty
andreescu = Bianca / Andreescu = Μπιάνκα / Αντρεέσκου
kenin = Sofia / Kenin = Σοφία / Κένιν
swiatek = Iga / Świątek = Ίγκα / Σβιόντεκ
krejcikova = Barbora / Krejčíková = Μπαρμπόρα / Κρεϊτσίκοβα
raducanu = Emma / Raducanu = Έμα / Ραντουκάνου
rybakina = Elena / Rybakina = Έλενα / Ριμπάκινα
sabalenka = Aryna / Sabalenka = Αρίνα / Σαμπαλένκα
vondrousova = Markéta / Vondroušová = Μαρκέτα / Βοντρούσοβα
gauff = Coco / Gauff = Κόκο / Γκοφ
keys = Madison Keys = Μάντισον Κις
andreeva = Mirra / Andreeva = Μίρα / Αντρέεβα
noskova = Linda / Nosková = Λίντα / Νόσκοβα
wills = Helen Wills Moody = Έλεν Γουίλς Μούντι = (?:helen )?wills(?: moody)?
sakkari = Maria / Sakkari = Μαρία / Σάκκαρη = (?:μαρια )?σακαρη
`);

/** All the titles of those who also won before the tournaments opened, or only then: [how many, the year of the first]. */
export const BEFORE = { laver: [11, 1960], rosewall: [8, 1953], newcombe: [7, 1967], emerson: [12, 1961], wills: [19, 1923], court: [24, 1960], king: [12, 1966], annjones: [3, 1961], richey: [2, 1967] };

const run = (from, text) => text.trim().split(/\s+/).map((w, i) => [from + i, w === '-' ? [] : w.split('+')]);
/** The four tournaments in the order of the year. next: the days of the coming one. */
export const SLAMS = {
  ao: { name: ['Australian Open', 'Αυστραλιανό Όπεν'], next: { y: 2027, from: '2027-01-17', to: '2027-01-31' }, where: ['Melbourne', 'Μελβούρνη'],
    men: run(1969, 'laver ashe rosewall rosewall newcombe connors newcombe edmondson tanner+gerulaitis vilas vilas teacher kriek kriek wilander wilander edberg - edberg wilander lendl lendl becker courier courier sampras agassi becker sampras korda kafelnikov agassi agassi johansson agassi federer safin federer federer djokovic nadal federer djokovic djokovic djokovic wawrinka djokovic djokovic federer federer djokovic djokovic djokovic nadal djokovic sinner sinner alcaraz'),
    women: run(1969, 'court court court wade court goolagong goolagong goolagong reid+goolagong oneil jordan mandlikova navratilova evert navratilova evert navratilova - mandlikova graf graf graf seles seles seles graf pierce seles hingis hingis hingis davenport capriati capriati serena henin serena mauresmo serena sharapova serena serena clijsters azarenka azarenka lina serena kerber serena wozniacki osaka kenin osaka barty sabalenka sabalenka keys rybakina') },
  fo: { name: ['French Open (Roland Garros)', 'Ρολάν Γκαρός'], next: { y: 2027, from: '2027-05-23', to: '2027-06-06' }, where: ['Paris', 'Παρίσι'],
    men: run(1968, 'rosewall laver kodes kodes gimeno nastase borg borg panatta vilas borg borg borg borg wilander noah lendl wilander lendl lendl wilander chang gomez courier courier bruguera bruguera muster kafelnikov kuerten moya agassi kuerten kuerten costa ferrero gaudio nadal nadal nadal nadal federer nadal nadal nadal nadal nadal wawrinka djokovic nadal nadal nadal nadal djokovic nadal djokovic alcaraz alcaraz zverev'),
    women: run(1968, 'richey court court goolagong king court evert evert barker jausovec ruzici evert evert mandlikova navratilova evert navratilova evert evert graf graf sanchez seles seles seles graf sanchez graf graf majoli sanchez graf pierce capriati serena henin myskina henin henin henin ivanovic kuznetsova schiavone lina sharapova serena sharapova serena muguruza ostapenko halep barty swiatek krejcikova swiatek swiatek swiatek gauff andreeva') },
  wi: { name: ['Wimbledon', 'Γουίμπλεντον'], next: { y: 2027, from: '2027-06-28', to: '2027-07-11' }, where: ['London', 'Λονδίνο'],
    men: run(1968, 'laver laver newcombe newcombe smith kodes connors ashe borg borg borg borg borg mcenroe connors mcenroe mcenroe becker becker cash edberg becker edberg stich agassi sampras sampras sampras krajicek sampras sampras sampras sampras ivanisevic hewitt federer federer federer federer federer nadal federer nadal djokovic federer murray djokovic djokovic murray federer djokovic djokovic - djokovic djokovic alcaraz alcaraz sinner sinner'),
    women: run(1968, 'king annjones court goolagong king king evert king evert wade navratilova navratilova goolagong evert navratilova navratilova navratilova navratilova navratilova navratilova graf graf navratilova graf graf graf martinez graf graf hingis novotna davenport venus venus serena serena sharapova venus mauresmo venus venus serena serena kvitova serena bartoli kvitova serena serena muguruza kerber halep - barty rybakina vondrousova krejcikova swiatek noskova') },
  us: { name: ['US Open (tennis)', 'US Open (τένις)'], next: { y: 2027, from: '2027-08-29', to: '2027-09-12' }, where: ['New York', 'Νέα Υόρκη'],
    men: run(1968, 'ashe laver rosewall smith nastase newcombe connors orantes connors vilas connors mcenroe mcenroe mcenroe connors connors mcenroe lendl lendl lendl wilander becker sampras edberg edberg sampras agassi sampras sampras rafter rafter agassi safin hewitt sampras roddick federer federer federer federer federer delpotro nadal djokovic murray nadal cilic djokovic wawrinka nadal djokovic nadal thiem medvedev alcaraz djokovic sinner alcaraz zverev'),
    women: run(1968, 'wade court court king king court king evert evert evert evert austin evert austin evert navratilova navratilova mandlikova navratilova navratilova graf graf sabatini seles seles graf sanchez graf graf hingis davenport serena venus venus serena henin kuznetsova clijsters sharapova henin serena clijsters clijsters stosur serena serena serena pennetta kerber stephens osaka andreescu osaka raducanu swiatek gauff sabalenka sabalenka rybakina') },
};
/** Why a year has nobody, or two. */
export const NOTES = { 'ao 1977': ['It was held twice that year, in January and in December.', 'Εκείνη τη χρονιά έγινε δύο φορές, τον Ιανουάριο και τον Δεκέμβριο.'], 'ao 1986': ['It moved from December to January, so there was none in 1986.', 'Άλλαξε ημερομηνία, από τον Δεκέμβριο στον Ιανουάριο, και το 1986 δεν έγινε.'], 'wi 2020': ['It was cancelled because of the pandemic.', 'Ακυρώθηκε λόγω της πανδημίας.'] };
