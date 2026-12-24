// Who won the big competitions, year by year: World Cups, European Championships, the European cups of football and basketball, the championships of Greece, the NBA, the Super Bowl, Formula 1, the Eurovision Song Contest, and where the Olympic Games were. Facts read from the pages named in COMPS on the day in READ. No DOM and no network here.

export const READ = '2026-12-24';

/** Names that are no countries of today: key -> [English, Greek, how people write it, folded]. Countries stand by their two letters, and clubs.js knows their names. */
const names = text => Object.fromEntries(text.trim().split('\n').map(l => { const [key, en, el, re] = l.split(' = '); return [key, [en, el, re]]; }));
export const NAMES = names(`
SU = Soviet Union = Σοβιετική Ένωση = soviet union|ussr|σοβιετικ(?:η|ησ) ενωσ(?:η|ησ)|εσσδ
YU = Yugoslavia = Γιουγκοσλαβία = yugoslavia|γιουγκοσλαβια[σ]?
CS = Czechoslovakia = Τσεχοσλοβακία = czechoslovakia|τσεχοσλοβακια[σ]?
WG = West Germany = Δυτική Γερμανία = west germany|δυτικ(?:η|ησ) γερμανια[σ]?
EN = England = Αγγλία = england|αγγλια[σ]?
real = Real Madrid = Ρεάλ Μαδρίτης = real(?: madrid)?|ρεαλ(?: μαδριτησ)?
barca = Barcelona = Μπαρτσελόνα = (?:fc )?barcelona|barca|μπαρτσελονα[σ]?|μπαρτσα[σ]?
atletico = Atlético Madrid = Ατλέτικο Μαδρίτης = atletico(?: madrid)?|ατλετικο(?: μαδριτησ)?
valencia = Valencia = Βαλένθια = valencia|βαλενθια[σ]?
betis = Real Betis = Μπέτις = (?:real )?betis|μπετισ
rayo = Rayo Vallecano = Ράγιο Βαγεκάνο = rayo(?: vallecano)?|ραγιο(?: βαγεκανο)?
milan = Milan = Μίλαν = (?:ac )?milan|(?:α\\.?τσ\\.? )?μιλαν
inter = Inter = Ίντερ = inter(?: milan)?|internazionale|ιντερ
juve = Juventus = Γιουβέντους = juventus|juve|γιουβεντουσ|γιουβε
roma = Roma = Ρόμα = (?:as )?roma|ρομα[σ]?
fiorentina = Fiorentina = Φιορεντίνα = fiorentina|φιορεντινα[σ]?
sampdoria = Sampdoria = Σαμπντόρια = sampdoria|σαμπντορια[σ]?
united = Manchester United = Μάντσεστερ Γιουνάιτεντ = man(?:chester)?\\.? (?:united|utd)|(?:μαντσεστερ )?γιουναιτεντ
city = Manchester City = Μάντσεστερ Σίτι = man(?:chester)?\\.? city|(?:μαντσεστερ )?σιτι
liverpool = Liverpool = Λίβερπουλ = liverpool|λιβερπουλ
chelsea = Chelsea = Τσέλσι = chelsea|τσελσι
arsenal = Arsenal = Άρσεναλ = arsenal|αρσεναλ
spurs = Tottenham = Τότεναμ = tottenham(?: hotspur)?|τοτεναμ
villa = Aston Villa = Άστον Βίλα = aston villa|αστον βιλα
forest = Nottingham Forest = Νότιγχαμ Φόρεστ = nottingham(?: forest)?|νοτιγχαμ(?: φορεστ)?
leeds = Leeds = Λιντς = leeds(?: united)?|λιντσ
westham = West Ham = Γουέστ Χαμ = west ham(?: united)?|γουεστ χαμ
palace = Crystal Palace = Κρίσταλ Πάλας = crystal palace|κρισταλ παλασ
celtic = Celtic = Σέλτικ = celtic(?: glasgow)?|σελτικ
bayern = Bayern Munich = Μπάγερν Μονάχου = bayern(?: munich| munchen)?|μπαγερν(?: μοναχου)?
dortmund = Borussia Dortmund = Μπορούσια Ντόρτμουντ = (?:borussia )?dortmund|bvb|(?:μπορουσια )?ντορτμουντ
gladbach = Borussia Mönchengladbach = Μπορούσια Μενχενγκλάντμπαχ = (?:borussia )?(?:monchen)?gladbach|(?:μπορουσια )?(?:μενχεν)?γκλαντμπαχ
hamburg = Hamburg = Αμβούργο = hamburg(?:er sv)?|hsv|αμβουργο[υ]?
leverkusen = Bayer Leverkusen = Μπάγερ Λεβερκούζεν = (?:bayer )?leverkusen|(?:μπαγερ )?λεβερκουζεν
frankfurt = Eintracht Frankfurt = Άιντραχτ Φρανκφούρτης = (?:eintracht )?frankfurt|(?:αιντραχτ )?φρανκφουρτησ?
psg = Paris Saint-Germain = Παρί Σεν Ζερμέν = psg|paris(?: saint| st\\.?)?[ -]germain|παρι(?: σεν)?(?: ζερμεν)?
marseille = Marseille = Μαρσέιγ = (?:olympique )?(?:de )?marseille|(?:ολυμπικ )?μαρσειγ
monaco = Monaco = Μονακό = (?:as )?monaco|μονακο
reims = Reims = Ρεμς = (?:stade de )?reims|ρεμσ
etienne = Saint-Étienne = Σεντ Ετιέν = saint[ -]etienne|σεντ ετιεν
ajax = Ajax = Άγιαξ = ajax|αγιαξ
psv = PSV Eindhoven = Αϊντχόφεν = psv(?: eindhoven)?|(?:πσβ )?αιντχοφεν
feyenoord = Feyenoord = Φέγενορντ = feyenoord|φεγενορντ
benfica = Benfica = Μπενφίκα = benfica|μπενφικα[σ]?
porto = Porto = Πόρτο = (?:fc )?porto|πορτο
brugge = Club Brugge = Μπριζ = (?:club )?brugge|(?:κλαμπ )?μπριζ
steaua = Steaua Bucharest = Στεάουα Βουκουρεστίου = steaua(?: bucharest| bucuresti)?|στεαουα(?: βουκουρεστιου)?
redstar = Red Star Belgrade = Ερυθρός Αστέρας = red star(?: belgrade)?|crvena zvezda|ερυθρο(?:σ|υ) αστερα[σ]?
partizan = Partizan = Παρτιζάν = partizan(?: belgrade)?|παρτιζαν
ipswich = Ipswich Town = Ίπσουιτς = ipswich(?: town)?|ιπσουιτσ
goteborg = IFK Göteborg = Γκέτεμποργκ = (?:ifk )?(?:goteborg|gothenburg)|γκετεμποργκ
anderlecht = Anderlecht = Άντερλεχτ = anderlecht|αντερλεχτ
napoli = Napoli = Νάπολι = napoli|ναπολι
parma = Parma = Πάρμα = parma|παρμα[σ]?
schalke = Schalke = Σάλκε = schalke(?: 04)?|σαλκε
galatasaray = Galatasaray = Γαλατασαράι = galatasaray|γαλατασαραι
sevilla = Sevilla = Σεβίλλη = sevilla|σεβιλλ?η[σ]?
zenit = Zenit = Ζενίτ = zenit(?: st\\.? petersburg| saint petersburg)?|ζενιτ
shakhtar = Shakhtar Donetsk = Σαχτάρ Ντόνετσκ = shakhtar(?: donetsk)?|σαχταρ(?: ντονετσκ)?
villarreal = Villarreal = Βιγιαρεάλ = villarreal|βιγιαρεαλ
atalanta = Atalanta = Αταλάντα = atalanta|αταλαντα
blackburn = Blackburn Rovers = Μπλάκμπερν = blackburn(?: rovers)?|μπλακμπερν
newcastle = Newcastle = Νιούκαστλ = newcastle(?: united)?|νιουκαστλ
leicester = Leicester City = Λέστερ = leicester(?: city)?|λεστερ
malmo = Malmö = Μάλμε = malmo(?: ff)?|μαλμε
OLY = Olympiacos = Ολυμπιακός = olympiacos|olympiakos|ολυμπιακο[συ]?
PAO = Panathinaikos = Παναθηναϊκός = panathinaikos|παναθηναικο[συ]?|παο
AEK = AEK Athens = ΑΕΚ = aek(?: athens)?|αεκ
PAOK = PAOK = ΠΑΟΚ = paok|παοκ
ARIS = Aris = Άρης = aris(?: thessaloniki)?|αρησ?
AEL = AEL = ΑΕΛ = ael(?: larissa)?|larissa|αελ|λαρισα[σ]?
IRA = Iraklis = Ηρακλής = iraklis|ηρακλησ?
ETHN = Ethnikos Piraeus = Εθνικός Πειραιώς = ethnikos(?: piraeus)?|εθνικο[συ]?(?: πειραιωσ)?
APO = Apollon Athens = Απόλλων Αθηνών = apollon(?: athens| smyrnis)?|απολλων(?:α|ασ)?(?: αθηνων| σμυρνησ)?
PANI = Panionios = Πανιώνιος = panionios|πανιωνιο[συ]?
OFI = OFI = ΟΦΗ = ofi(?: crete)?|οφη
PANE = Panellinios = Πανελλήνιος = panellinios|πανελληνιο[συ]?
NEAR = Near East = Νήαρ Ηστ = near east|νηαρ ηστ
UNI = Athens University = Πανεπιστήμιο Αθηνών = athens university|πανεπιστημιο αθηνων
riga = ASK Riga = ΑΣΚ Ρίγας = (?:ask )?riga|(?:ασκ )?ριγα[σ]?
academic = Academic Sofia = Ακαντέμικ Σόφιας = academic(?: sofia)?|ακαντεμικ(?: σοφιασ)?
cska = CSKA Moscow = ΤΣΣΚΑ Μόσχας = cska(?: moscow)?|τσσκα(?: μοσχασ)?
cska_f = CSKA Moscow = ΤΣΣΚΑ Μόσχας = cska(?: moscow)?|τσσκα(?: μοσχασ)?
tbilisi = Dinamo Tbilisi = Ντιναμό Τιφλίδας = dinamo tbilisi|ντιναμο τιφλιδασ
brno = Spartak Brno = Σπάρτακ Μπρνο = (?:spartak )?brno|(?:σπαρτακ )?μπρνο
milano = Olimpia Milano = Ολίμπια Μιλάνο = (?:olimpia|emporio armani|armani) milano?|(?:ολιμπια|αρμανι) μιλανο[υ]?
praha = Slavia Prague = Σλάβια Πράγας = slavia(?: prague| praha)?|σλαβια(?: πραγασ)?
varese = Varese = Βαρέζε = varese|βαρεζε
split = Split = Σπλιτ = split|jugoplastika(?: split)?|(?:γιουγκοπλαστικα )?σπλιτ|γιουγκοπλαστικα
maccabi = Maccabi Tel Aviv = Μακάμπι Τελ Αβίβ = maccabi(?: tel aviv)?|μακαμπι(?: τελ αβιβ)?
bosna = Bosna = Μπόσνα = bosna(?: sarajevo)?|μποσνα(?: σαραγεβο)?
virtus = Virtus Bologna = Βίρτους Μπολόνια = virtus(?: bologna)?|kinder(?: bologna)?|βιρτουσ(?: μπολονια)?|κιντερ(?: μπολονια)?
fortitudo = Fortitudo Bologna = Φορτιτούντο Μπολόνια = fortitudo(?: bologna)?|φορτιτουντο(?: μπολονια)?
cantu = Cantù = Καντού = cantu|καντου
rome = Virtus Roma = Μπάνκο Ντι Ρόμα = (?:virtus|banco di) roma|μπανκο ντι ρομα
cibona = Cibona = Τσιμπόνα = cibona(?: zagreb)?|τσιμπονα(?: ζαγκρεμπ)?
zalgiris = Žalgiris = Ζαλγκίρις = zalgiris(?: kaunas)?|ζαλγκιρισ(?: καουνασ)?
joventut = Joventut Badalona = Χουβεντούτ Μπανταλόνα = (?:joventut )?badalona|joventut|(?:χουβεντουτ )?μπανταλονα|χουβεντουτ
limoges = Limoges = Λιμόζ = limoges|λιμοζ
treviso = Benetton Treviso = Μπενετόν Τρεβίζο = (?:benetton )?treviso|(?:μπενετον )?τρεβιζο
baskonia = Baskonia = Μπασκόνια = baskonia|tau(?: ceramica| vitoria)?|μπασκονια|ταου(?: κεραμικα)?
fener = Fenerbahçe = Φενέρμπαχτσε = fener(?:bahce)?|φενερ(?:μπαχτσε)?
efes = Anadolu Efes = Αναντολού Εφές = (?:anadolu )?efes|(?:αναντολου )?εφεσ
BOS = Boston Celtics = Μπόστον Σέλτικς = (?:boston )?celtics|boston|(?:μποστον )?σελτικσ|μποστον
LAL = Los Angeles Lakers = Λος Άντζελες Λέικερς = (?:(?:los angeles|la|minneapolis) )?lakers|(?:λοσ αντζελεσ )?λεικερσ
GSW = Golden State Warriors = Γκόλντεν Στέιτ Γουόριορς = (?:(?:golden state|philadelphia|san francisco) )?warriors|golden state|(?:γκολντεν στειτ )?γουοριορσ|γκολντεν στειτ
CHI = Chicago Bulls = Σικάγο Μπουλς = (?:chicago )?bulls|(?:σικαγο )?μπουλσ
SAS = San Antonio Spurs = Σαν Αντόνιο Σπερς = san antonio(?: spurs)?|spurs|σαν αντονιο(?: σπερσ)?|σπερσ
PHI = Philadelphia 76ers = Φιλαδέλφεια 76ερς = (?:philadelphia )?(?:76ers|sixers)|syracuse nationals|(?:φιλαδελφεια )?σιξερσ
DET = Detroit Pistons = Ντιτρόιτ Πίστονς = (?:(?:detroit|fort wayne) )?pistons|(?:ντιτροιτ )?πιστονσ
MIA = Miami Heat = Μαϊάμι Χιτ = miami heat|heat|(?:μαιαμι )?χιτ
NYK = New York Knicks = Νιου Γιορκ Νικς = (?:(?:new york|ny) )?knicks|(?:νιου γιορκ |νεα υορκη )?νικσ
HOU = Houston Rockets = Χιούστον Ρόκετς = (?:houston )?rockets|(?:χιουστον )?ροκετσ
MIL = Milwaukee Bucks = Μιλγουόκι Μπακς = (?:milwaukee )?bucks|(?:μιλγουοκι )?μπακσ
CLE = Cleveland Cavaliers = Κλίβελαντ Καβαλίερς = (?:cleveland )?(?:cavaliers|cavs)|cleveland|(?:κλιβελαντ )?καβαλιερσ|καβσ
DAL = Dallas Mavericks = Ντάλας Μάβερικς = (?:dallas )?(?:mavericks|mavs)|(?:νταλασ )?μαβερικσ
OKC = Oklahoma City Thunder = Οκλαχόμα Σίτι Θάντερ = (?:oklahoma(?: city)? )?thunder|okc|(?:οκλαχομα(?: σιτι)? )?θαντερ|seattle supersonics|supersonics|sonics
TOR = Toronto Raptors = Τορόντο Ράπτορς = (?:toronto )?raptors|(?:τοροντο )?ραπτορσ
DEN = Denver Nuggets = Ντένβερ Νάγκετς = (?:denver )?nuggets|(?:ντενβερ )?ναγκετσ
WAS = Washington Wizards = Ουάσιγκτον Ουίζαρντς = (?:washington )?wizards|(?:(?:washington|baltimore) )?bullets|(?:ουασινγκτον )?ουιζαρντσ
SAC = Sacramento Kings = Σακραμέντο Κινγκς = (?:sacramento )?kings|rochester royals|(?:σακραμεντο )?κινγκσ
ATL = Atlanta Hawks = Ατλάντα Χοκς = (?:(?:atlanta|st\\.? louis) )?hawks|(?:ατλαντα )?χοκσ
POR = Portland Trail Blazers = Πόρτλαντ Τρέιλ Μπλέιζερς = (?:portland )?(?:trail )?blazers|(?:πορτλαντ )?(?:τρειλ )?μπλειζερσ
PHO = Phoenix Suns = Φοίνιξ Σανς = (?:phoenix )?suns|(?:φοινιξ )?σανσ
ORL = Orlando Magic = Ορλάντο Μάτζικ = (?:orlando )?magic|(?:ορλαντο )?ματζικ
UTA = Utah Jazz = Γιούτα Τζαζ = (?:utah )?jazz|(?:γιουτα )?τζαζ
IND = Indiana Pacers = Ιντιάνα Πέισερς = (?:indiana )?pacers|(?:ιντιανα )?πεισερσ
BRK = Brooklyn Nets = Μπρούκλιν Νετς = (?:(?:brooklyn|new jersey) )?nets|(?:μπρουκλιν )?νετσ
STAGS = Chicago Stags = Σικάγο Σταγκς = chicago stags
CAPS = Washington Capitols = Ουάσιγκτον Κάπιτολς = washington capitols
BAL = Baltimore Bullets (1944–1954) = Μπάλτιμορ Μπούλετς (1944–1954) = baltimore bullets 1948
packers = Green Bay Packers = Green Bay Packers = (?:green bay )?packers|green bay
chiefs = Kansas City Chiefs = Kansas City Chiefs = (?:kansas city )?chiefs|kansas city
raiders = Las Vegas Raiders = Las Vegas Raiders = (?:(?:las vegas|oakland|los angeles) )?raiders
jets = New York Jets = New York Jets = (?:(?:new york|ny) )?jets
colts = Indianapolis Colts = Indianapolis Colts = (?:(?:indianapolis|baltimore) )?colts
vikings = Minnesota Vikings = Minnesota Vikings = (?:minnesota )?vikings
cowboys = Dallas Cowboys = Dallas Cowboys = (?:dallas )?cowboys
dolphins = Miami Dolphins = Miami Dolphins = (?:miami )?dolphins
commanders = Washington Commanders = Washington Commanders = (?:washington )?(?:commanders|redskins)
steelers = Pittsburgh Steelers = Pittsburgh Steelers = (?:pittsburgh )?steelers
broncos = Denver Broncos = Denver Broncos = (?:denver )?broncos
rams = Los Angeles Rams = Los Angeles Rams = (?:(?:los angeles|la|st\\.? louis) )?rams
eagles = Philadelphia Eagles = Philadelphia Eagles = (?:philadelphia )?eagles
niners = San Francisco 49ers = San Francisco 49ers = (?:san francisco )?(?:49ers|niners)
bengals = Cincinnati Bengals = Cincinnati Bengals = (?:cincinnati )?bengals
bears = Chicago Bears = Chicago Bears = (?:chicago )?bears
patriots = New England Patriots = New England Patriots = (?:new england )?(?:patriots|pats)|new england
giants = New York Giants = New York Giants = (?:(?:new york|ny) )?giants
bills = Buffalo Bills = Buffalo Bills = (?:buffalo )?bills
chargers = Los Angeles Chargers = Los Angeles Chargers = (?:(?:los angeles|la|san diego) )?chargers
falcons = Atlanta Falcons = Atlanta Falcons = (?:atlanta )?falcons
titans = Tennessee Titans = Tennessee Titans = (?:tennessee )?titans
ravens = Baltimore Ravens = Baltimore Ravens = (?:baltimore )?ravens
bucs = Tampa Bay Buccaneers = Tampa Bay Buccaneers = (?:tampa bay )?(?:buccaneers|bucs)|tampa bay
panthers = Carolina Panthers = Carolina Panthers = (?:carolina )?panthers
seahawks = Seattle Seahawks = Seattle Seahawks = (?:seattle )?seahawks
cardinals = Arizona Cardinals = Arizona Cardinals = (?:arizona )?cardinals
saints = New Orleans Saints = New Orleans Saints = (?:new orleans )?saints
farina = Giuseppe Farina = Τζουζέπε Φαρίνα = (?:giuseppe |nino )?farina|(?:τζουζεπε )?φαρινα
fangio = Juan Manuel Fangio = Χουάν Μανουέλ Φάντζιο = (?:juan manuel )?fangio|(?:χουαν μανουελ )?φαντζιο
ascari = Alberto Ascari = Αλμπέρτο Ασκάρι = (?:alberto )?ascari|(?:αλμπερτο )?ασκαρι
hawthorn = Mike Hawthorn = Μάικ Χόθορν = (?:mike )?hawthorn|(?:μαικ )?χοθορν
brabham = Jack Brabham = Τζακ Μπράμπαμ = (?:jack )?brabham|(?:τζακ )?μπραμπαμ
phill = Phil Hill = Φιλ Χιλ = phil hill|φιλ χιλ
ghill = Graham Hill = Γκράχαμ Χιλ = graham hill|γκραχαμ χιλ
clark = Jim Clark = Τζιμ Κλαρκ = (?:jim )?clark|(?:τζιμ )?κλαρκ
surtees = John Surtees = Τζον Σερτίς = (?:john )?surtees|(?:τζον )?σερτισ
hulme = Denny Hulme = Ντένι Χουλμ = (?:denny )?hulme|(?:ντενι )?χουλμ
stewart = Jackie Stewart = Τζάκι Στιούαρτ = (?:jackie )?stewart|(?:τζακι )?στιουαρτ
rindt = Jochen Rindt = Γιόχεν Ριντ = (?:jochen )?rindt|(?:γιοχεν )?ριντ
fittipaldi = Emerson Fittipaldi = Έμερσον Φιτιπάλντι = (?:emerson )?fittipaldi|(?:εμερσον )?φιτιπαλντι
lauda = Niki Lauda = Νίκι Λάουντα = (?:niki )?lauda|(?:νικι )?λαουντα
hunt = James Hunt = Τζέιμς Χαντ = (?:james )?hunt|(?:τζειμσ )?χαντ
andretti = Mario Andretti = Μάριο Αντρέτι = (?:mario )?andretti|(?:μαριο )?αντρετι
scheckter = Jody Scheckter = Τζόντι Σέκτερ = (?:jody )?scheckter|(?:τζοντι )?σεκτερ
jones = Alan Jones = Άλαν Τζόουνς = (?:alan )?jones|(?:αλαν )?τζοουνσ
piquet = Nelson Piquet = Νέλσον Πικέ = (?:nelson )?piquet|(?:νελσον )?πικε
krosberg = Keke Rosberg = Κέκε Ρόσμπεργκ = keke rosberg|κεκε ροσμπεργκ
prost = Alain Prost = Αλέν Προστ = (?:alain )?prost|(?:αλεν )?προστ
senna = Ayrton Senna = Άιρτον Σένα = (?:ayrton )?senna|(?:αιρτον )?σενα
mansell = Nigel Mansell = Νάιτζελ Μάνσελ = (?:nigel )?mansell|(?:ναιτζελ )?μανσελ
schumacher = Michael Schumacher = Μίχαελ Σουμάχερ = (?:michael )?schumacher|(?:μιχαελ |μαικλ )?σουμαχερ
dhill = Damon Hill = Ντέιμον Χιλ = damon hill|ντειμον χιλ
villeneuve = Jacques Villeneuve = Ζακ Βιλνέβ = (?:jacques )?villeneuve|(?:ζακ )?βιλνεβ
hakkinen = Mika Häkkinen = Μίκα Χάκινεν = (?:mika )?hakkinen|(?:μικα )?χακινεν
alonso = Fernando Alonso = Φερνάντο Αλόνσο = (?:fernando )?alonso|(?:φερναντο )?αλονσο
raikkonen = Kimi Räikkönen = Κίμι Ράικονεν = (?:kimi )?raikkonen|(?:κιμι )?ραικονεν
hamilton = Lewis Hamilton = Λιούις Χάμιλτον = (?:lewis )?hamilton|(?:λιουισ )?χαμιλτον
button = Jenson Button = Τζένσον Μπάτον = (?:jenson )?button|(?:τζενσον )?μπατον
vettel = Sebastian Vettel = Σεμπάστιαν Φέτελ = (?:sebastian )?vettel|(?:σεμπαστιαν )?φετελ
nrosberg = Nico Rosberg = Νίκο Ρόσμπεργκ = (?:nico )?rosberg|(?:νικο )?ροσμπεργκ
verstappen = Max Verstappen = Μαξ Φερστάπεν = (?:max )?verstappen|(?:μαξ )?φερσταπεν
norris = Lando Norris = Λάντο Νόρις = (?:lando )?norris|(?:λαντο )?νορισ
antonelli = Kimi Antonelli = Κίμι Αντονέλι = (?:(?:andrea )?kimi )?antonelli|(?:κιμι )?αντονελι
`);

/** Wembley to some, "a.e.t." to others: P goals on penalties, X extra time. A row is "year winner runner-up score host", and - stands for what is not known. Two winners or hosts have a + between them. */
const rows = text => text.trim().split('\n').flatMap(l => l.split(' | ')).map(r => { const [y, w, r2, s, h] = r.split(' '); const l = v => (v && v !== '-' ? v.split('+') : []); return { y: +y, w: l(w), r: l(r2), s: s && s !== '-' ? s : '', h: l(h) }; });
const run = (from, text) => text.trim().split(/\s+/).flatMap((w, i) => (w === '-' ? [] : [{ y: from + i, w: w.split('+'), r: [], s: '', h: [] }]));

export const COMPS = {
  world: { name: ['World Cup', 'Μουντιάλ'], many: ['World Cups', 'Μουντιάλ'], page: 'FIFA World Cup', until: '2030-07-21', rows: rows(`
1930 UY AR 4–2 UY | 1934 IT CS 2–1X IT | 1938 IT HU 4–2 FR | 1950 UY BR 2–1 BR | 1954 WG HU 3–2 CH | 1958 BR SE 5–2 SE | 1962 BR CS 3–1 CL | 1966 EN WG 4–2X EN | 1970 BR IT 4–1 MX | 1974 WG NL 2–1 WG | 1978 AR NL 3–1X AR | 1982 IT WG 3–1 ES | 1986 AR WG 3–2 MX | 1990 WG AR 1–0 IT
1994 BR IT 0–0P3–2 US | 1998 FR BR 3–0 FR | 2002 BR DE 2–0 KR+JP | 2006 IT FR 1–1P5–3 DE | 2010 ES NL 1–0X ZA | 2014 DE AR 1–0X BR | 2018 FR HR 4–2 RU | 2022 AR FR 3–3P4–2 QA | 2026 ES AR 1–0X CA+MX+US`), more: { 1950: ['There was no final that year. This was the last match of a group of four.', 'Εκείνη τη χρονιά δεν έγινε τελικός. Αυτός ήταν ο τελευταίος αγώνας ενός ομίλου τεσσάρων.'] },
    next: [{ y: 2030, h: ['MA', 'PT', 'ES'], from: '2030-06-08', to: '2030-07-21', also: ['Three matches are in Uruguay, Argentina and Paraguay, for the hundred years of the World Cup.', 'Τρεις αγώνες γίνονται σε Ουρουγουάη, Αργεντινή και Παραγουάη, για τα εκατό χρόνια του Μουντιάλ.'] }, { y: 2034, h: ['SA'] }] },
  women: { name: ['Women’s World Cup', 'Μουντιάλ Γυναικών'], many: ['Women’s World Cups', 'Μουντιάλ Γυναικών'], page: "FIFA Women's World Cup", until: '2027-07-25', rows: rows('1991 US NO 2–1 CN | 1995 NO DE 2–0 SE | 1999 US CN 0–0P5–4 US | 2003 DE SE 2–1X US | 2007 DE BR 2–0 CN | 2011 JP US 2–2P3–1 DE | 2015 US JP 5–2 CA | 2019 US NL 2–0 FR | 2023 ES EN 1–0 AU+NZ'),
    next: [{ y: 2027, h: ['BR'], from: '2027-06-24', to: '2027-07-25' }, { y: 2031, h: ['US', 'MX', 'CR', 'JM'] }] },
  euro: { name: ['Euro', 'Euro'], many: ['Euros', 'Euro'], page: 'UEFA European Championship', until: '2028-07-09', rows: rows(`
1960 SU YU 2–1X FR | 1964 ES SU 2–1 ES | 1968 IT YU 2–0 IT | 1972 WG SU 3–0 BE | 1976 CS WG 2–2P5–3 YU | 1980 WG BE 2–1 IT | 1984 FR ES 2–0 FR | 1988 NL SU 2–0 WG | 1992 DK DE 2–0 SE | 1996 DE CZ 2–1X EN | 2000 FR IT 2–1X BE+NL
2004 GR PT 1–0 PT | 2008 ES DE 1–0 AT+CH | 2012 ES IT 4–0 PL+UA | 2016 PT FR 1–0X FR | 2020 IT EN 1–1P3–2 - | 2024 ES EN 2–1 DE`), more: { 1968: ['The first final ended 1–1, so it was played again two days later.', 'Ο πρώτος τελικός τελείωσε 1–1, και ξαναπαίχτηκε δύο ημέρες μετά.'], 2020: ['It was played in 2021 because of the pandemic, in eleven countries. The final was in London.', 'Παίχτηκε το 2021 λόγω της πανδημίας, σε έντεκα χώρες. Ο τελικός έγινε στο Λονδίνο.'] },
    next: [{ y: 2028, h: ['EN', 'scot', 'wales', 'IE'], from: '2028-06-09', to: '2028-07-09', also: ['The final is at Wembley in London.', 'Ο τελικός είναι στο Γουέμπλεϊ του Λονδίνου.'] }, { y: 2032, h: ['IT', 'TR'] }] },
  ucl: { name: ['Champions League', 'Champions League'], many: ['Champions League titles', 'Champions League'], page: 'List of European Cup and UEFA Champions League finals', until: '2027-06-05', club: true, rows: rows(`
1956 real reims 4–3 | 1957 real fiorentina 2–0 | 1958 real milan 3–2X | 1959 real reims 2–0 | 1960 real frankfurt 7–3 | 1961 benfica barca 3–2 | 1962 benfica real 5–3 | 1963 milan benfica 2–1 | 1964 inter real 3–1 | 1965 inter benfica 1–0 | 1966 real partizan 2–1 | 1967 celtic inter 2–1 | 1968 united benfica 4–1X | 1969 milan ajax 4–1
1970 feyenoord celtic 2–1X | 1971 ajax PAO 2–0 | 1972 ajax inter 2–0 | 1973 ajax juve 1–0 | 1974 bayern atletico 4–0 | 1975 bayern leeds 2–0 | 1976 bayern etienne 1–0 | 1977 liverpool gladbach 3–1 | 1978 liverpool brugge 1–0 | 1979 forest malmo 1–0 | 1980 forest hamburg 1–0 | 1981 liverpool real 1–0 | 1982 villa bayern 1–0 | 1983 hamburg juve 1–0
1984 liverpool roma 1–1P4–2 | 1985 juve liverpool 1–0 | 1986 steaua barca 0–0P2–0 | 1987 porto bayern 2–1 | 1988 psv benfica 0–0P6–5 | 1989 milan steaua 4–0 | 1990 milan benfica 1–0 | 1991 redstar marseille 0–0P5–3 | 1992 barca sampdoria 1–0X | 1993 marseille milan 1–0 | 1994 milan barca 4–0 | 1995 ajax milan 1–0 | 1996 juve ajax 1–1P4–2 | 1997 dortmund juve 3–1
1998 real juve 1–0 | 1999 united bayern 2–1 | 2000 real valencia 3–0 | 2001 bayern valencia 1–1P5–4 | 2002 real leverkusen 2–1 | 2003 milan juve 0–0P3–2 | 2004 porto monaco 3–0 | 2005 liverpool milan 3–3P3–2 | 2006 barca arsenal 2–1 | 2007 milan liverpool 2–1 | 2008 united chelsea 1–1P6–5 | 2009 barca united 2–0 | 2010 inter bayern 2–0 | 2011 barca united 3–1
2012 chelsea bayern 1–1P4–3 | 2013 bayern dortmund 2–1 | 2014 real atletico 4–1X | 2015 barca juve 3–1 | 2016 real atletico 1–1P5–3 | 2017 real juve 4–1 | 2018 real liverpool 3–1 | 2019 liverpool spurs 2–0 | 2020 bayern psg 1–0 | 2021 chelsea city 1–0 | 2022 real liverpool 1–0 | 2023 city inter 1–0 | 2024 real dortmund 2–0 | 2025 psg inter 5–0 | 2026 psg arsenal 1–1P4–3`),
    more: { 1974: ['The first final ended 1–1, so it was played again two days later.', 'Ο πρώτος τελικός τελείωσε 1–1, και ξαναπαίχτηκε δύο ημέρες μετά.'] }, old: [1992, ['Until 1992 it was called the European Cup.', 'Ως το 1992 λεγόταν Κύπελλο Πρωταθλητριών.']], next: [{ y: 2027, city: ['Madrid', 'Μαδρίτη'], final: '2027-06-05' }] },
  weuro: { name: ['Women’s Euro', 'Euro Γυναικών'], many: ['Women’s Euros', 'Euro Γυναικών'], page: "UEFA Women's Championship", until: '2029-06-01', rows: rows('1984 SE EN 1–1P4–3 | 1987 NO SE 2–1 NO | 1989 WG NO 4–1 WG | 1991 DE NO 3–1X DK | 1993 NO IT 1–0 IT | 1995 DE SE 3–2 | 1997 DE IT 2–0 NO+SE | 2001 DE SE 1–0X DE | 2005 DE NO 3–1 EN | 2009 DE EN 6–2 FI | 2013 DE NO 1–0 SE | 2017 NL DK 4–2 NL | 2022 EN DE 2–1X EN | 2025 EN ES 1–1P3–1 CH'), next: [{ y: 2029, h: ['DE'] }] },
  europa: { name: ['Europa League', 'Europa League'], many: ['Europa League titles', 'Europa League'], page: 'UEFA Europa League', until: '2027-05-15', club: true, rows: run(1972, 'spurs liverpool feyenoord gladbach liverpool juve psv gladbach frankfurt ipswich goteborg anderlecht spurs real real goteborg leverkusen napoli juve inter ajax juve inter parma bayern schalke inter parma galatasaray liverpool feyenoord porto valencia cska_f sevilla sevilla zenit shakhtar atletico porto atletico chelsea sevilla sevilla sevilla united atletico chelsea sevilla villarreal frankfurt sevilla atalanta spurs villa'), old: [2009, ['Until 2009 it was called the UEFA Cup.', 'Ως το 2009 λεγόταν Κύπελλο ΟΥΕΦΑ.']] },
  premier: { name: ['Premier League', 'Premier League'], many: ['Premier League titles', 'Premier League'], page: 'List of English football champions', until: '2027-05-01', club: true, season: true, rows: rows(`
1993 united villa | 1994 united blackburn | 1995 blackburn united | 1996 united newcastle | 1997 united newcastle | 1998 arsenal united | 1999 united arsenal | 2000 united arsenal | 2001 united arsenal | 2002 arsenal liverpool | 2003 united arsenal | 2004 arsenal chelsea | 2005 chelsea arsenal | 2006 chelsea united | 2007 united chelsea | 2008 united chelsea | 2009 united liverpool | 2010 chelsea united
2011 united chelsea | 2012 city united | 2013 united city | 2014 city liverpool | 2015 chelsea city | 2016 leicester arsenal | 2017 chelsea spurs | 2018 city united | 2019 city liverpool | 2020 liverpool city | 2021 city united | 2022 city liverpool | 2023 city arsenal | 2024 city arsenal | 2025 liverpool arsenal | 2026 arsenal city`), ever: { liverpool: 20, united: 20, arsenal: 14, city: 10, chelsea: 6, blackburn: 3, leicester: 1, villa: 7, newcastle: 4, spurs: 2 } },
  conference: { name: ['Conference League', 'Conference League'], many: ['Conference League titles', 'Conference League'], page: 'UEFA Conference League', until: '2027-06-02', club: true, rows: rows('2022 roma feyenoord 1–0 | 2023 westham fiorentina 2–1 | 2024 OLY fiorentina 1–0 | 2025 chelsea betis 4–1 | 2026 palace rayo 1–0'), next: [{ y: 2027, city: ['Istanbul', 'Κωνσταντινούπολη'], final: '2027-06-02' }] },
  euroleague: { name: ['EuroLeague', 'EuroLeague'], many: ['EuroLeague titles', 'EuroLeague'], page: 'EuroLeague Championship Game', until: '2027-05-30', club: true, rows: rows(`
1958 riga academic | 1959 riga academic | 1960 riga tbilisi | 1961 cska riga | 1962 tbilisi real 90–83 | 1963 cska real | 1964 real brno | 1965 real cska | 1966 milano praha 77–72 | 1967 real milano 91–83 | 1968 real brno 98–95 | 1969 cska real 103–99X | 1970 varese cska 79–74 | 1971 cska varese 67–53 | 1972 varese split 70–69 | 1973 varese cska 71–66 | 1974 real varese 84–82
1975 varese real 79–66 | 1976 varese real 81–74 | 1977 maccabi varese 78–77 | 1978 real varese 75–67 | 1979 bosna varese 96–93 | 1980 real maccabi 89–85 | 1981 maccabi virtus 80–79 | 1982 cantu maccabi 86–80 | 1983 cantu milano 69–68 | 1984 rome barca 79–73 | 1985 cibona real 87–78 | 1986 cibona zalgiris 94–82 | 1987 milano maccabi 71–69 | 1988 milano maccabi 90–84 | 1989 split maccabi 75–69
1990 split barca 72–67 | 1991 split barca 70–65 | 1992 partizan joventut 71–70 | 1993 limoges treviso 59–55 | 1994 joventut OLY 59–57 | 1995 real OLY 73–61 | 1996 PAO barca 67–66 | 1997 OLY barca 73–58 | 1998 virtus AEK 58–44 | 1999 zalgiris virtus 82–74 | 2000 PAO maccabi 73–67 | 2001 maccabi+virtus PAO+baskonia | 2002 PAO virtus 89–83 | 2003 barca treviso 76–65 | 2004 maccabi fortitudo 118–74
2005 maccabi baskonia 90–78 | 2006 cska maccabi 73–69 | 2007 PAO cska 93–91 | 2008 cska maccabi 91–77 | 2009 PAO cska 73–71 | 2010 barca OLY 86–68 | 2011 PAO maccabi 78–70 | 2012 OLY cska 62–61 | 2013 OLY real 100–88 | 2014 maccabi real 98–86X | 2015 real OLY 78–59 | 2016 cska fener 101–96X | 2017 fener OLY 80–64 | 2018 real fener 85–80 | 2019 cska efes 91–83
2021 efes barca 86–81 | 2022 efes real 58–57 | 2023 real OLY 79–78 | 2024 PAO real 95–80 | 2025 fener monaco 81–70 | 2026 OLY real 92–85`), more: { 2001: ['There were two top competitions that year. Maccabi won the SuproLeague against Panathinaikos, 81–67. Virtus won the EuroLeague in five games.', 'Εκείνη τη χρονιά υπήρχαν δύο κορυφαίες διοργανώσεις. Η Μακάμπι πήρε τη Σουπρολίγκα με αντίπαλο τον Παναθηναϊκό, 81–67. Η Βίρτους πήρε την EuroLeague σε πέντε αγώνες.'] },
    none: { 2020: ['The season stopped in 2020 because of the pandemic, and there was no champion.', 'Το 2020 η σεζόν σταμάτησε λόγω της πανδημίας, και δεν βγήκε πρωταθλητής.'] }, next: [{ y: 2027, city: ['Abu Dhabi', 'Άμπου Ντάμπι'], from: '2027-05-28', to: '2027-05-30' }] },
  greece: { name: ['Football championship of Greece', 'Πρωτάθλημα Ελλάδας στο ποδόσφαιρο'], many: ['championships of Greece in football', 'πρωταθλήματα στο ποδόσφαιρο'], page: 'List of Greek football champions', until: '2027-05-01', club: true, season: true, rows: rows(`
1928 ARIS ETHN | 1930 PAO ARIS | 1931 OLY PAO | 1932 ARIS PAO | 1933 OLY ARIS | 1934 OLY IRA | 1936 OLY PAO | 1937 OLY PAOK | 1938 OLY APO | 1939 AEK IRA | 1940 AEK PAOK | 1946 ARIS AEK | 1947 OLY IRA | 1948 OLY APO | 1949 PAO OLY | 1951 OLY PANI | 1953 PAO OLY | 1954 OLY PAO | 1955 OLY PAO | 1956 OLY ETHN | 1957 OLY PAO | 1958 OLY AEK | 1959 OLY AEK | 1960 PAO AEK
1961 PAO OLY | 1962 PAO OLY | 1963 AEK PAO | 1964 PAO OLY | 1965 PAO AEK | 1966 OLY PAO | 1967 OLY AEK | 1968 AEK OLY | 1969 PAO OLY | 1970 PAO AEK | 1971 AEK PANI | 1972 PAO OLY | 1973 OLY PAOK | 1974 OLY PAO | 1975 OLY AEK | 1976 PAOK AEK | 1977 PAO OLY | 1978 AEK PAOK | 1979 AEK OLY | 1980 OLY ARIS | 1981 OLY AEK | 1982 OLY PAO | 1983 OLY AEL | 1984 PAO OLY | 1985 PAOK PAO
1986 PAO OFI | 1987 OLY PAO | 1988 AEL AEK | 1989 AEK OLY | 1990 PAO AEK | 1991 PAO OLY | 1992 AEK OLY | 1993 AEK PAO | 1994 AEK PAO | 1995 PAO OLY | 1996 PAO AEK | 1997 OLY AEK | 1998 OLY PAO | 1999 OLY AEK | 2000 OLY PAO | 2001 OLY PAO | 2002 OLY AEK | 2003 OLY PAO | 2004 PAO OLY | 2005 OLY PAO | 2006 OLY AEK | 2007 OLY AEK | 2008 OLY PAO | 2009 OLY PAO | 2010 PAO PAOK
2011 OLY PAO | 2012 OLY PAO | 2013 OLY PAOK | 2014 OLY PAO | 2015 OLY PAO | 2016 OLY PAOK | 2017 OLY AEK | 2018 AEK PAOK | 2019 PAOK OLY | 2020 OLY PAOK | 2021 OLY PAOK | 2022 OLY PAOK | 2023 AEK PAO | 2024 PAOK AEK | 2025 OLY PAO | 2026 AEK OLY`) },
  basket: { name: ['Basketball championship of Greece', 'Πρωτάθλημα Ελλάδας στο μπάσκετ'], many: ['championships of Greece in basketball', 'πρωταθλήματα στο μπάσκετ'], page: 'Greek Basketball League', until: '2027-05-20', club: true, season: true, rows: [...run(1928, 'IRA PANE ARIS - - - - IRA NEAR UNI - PANE PANE - - - - - PAO PAO - OLY PAO PAO - PANE PAO PANE - PANE AEK PAOK OLY PAO PAO AEK AEK AEK AEK PAO AEK PAO AEK PAO PAO PAO PAO PAO OLY PAO OLY ARIS PAO PAO PAO ARIS PAO ARIS ARIS ARIS ARIS ARIS ARIS ARIS PAOK OLY OLY OLY OLY OLY PAO PAO PAO PAO AEK PAO PAO PAO PAO PAO PAO PAO PAO PAO OLY PAO PAO OLY OLY PAO PAO PAO PAO PAO OLY OLY PAO OLY OLY')] },
  nba: { name: ['NBA championship', 'Πρωτάθλημα NBA'], many: ['NBA championships', 'πρωταθλήματα NBA'], page: 'List of NBA champions', until: '2027-06-01', club: true, games: true, rows: rows(`
1947 GSW STAGS 4–1 | 1948 BAL GSW 4–2 | 1949 LAL CAPS 4–2 | 1950 LAL PHI 4–2 | 1951 SAC NYK 4–3 | 1952 LAL NYK 4–3 | 1953 LAL NYK 4–1 | 1954 LAL PHI 4–3 | 1955 PHI DET 4–3 | 1956 GSW DET 4–1 | 1957 BOS ATL 4–3 | 1958 ATL BOS 4–2 | 1959 BOS LAL 4–0 | 1960 BOS ATL 4–3 | 1961 BOS ATL 4–1 | 1962 BOS LAL 4–3 | 1963 BOS LAL 4–2 | 1964 BOS GSW 4–1 | 1965 BOS LAL 4–1 | 1966 BOS LAL 4–3
1967 PHI GSW 4–2 | 1968 BOS LAL 4–2 | 1969 BOS LAL 4–3 | 1970 NYK LAL 4–3 | 1971 MIL WAS 4–0 | 1972 LAL NYK 4–1 | 1973 NYK LAL 4–1 | 1974 BOS MIL 4–3 | 1975 GSW WAS 4–0 | 1976 BOS PHO 4–2 | 1977 POR PHI 4–2 | 1978 WAS OKC 4–3 | 1979 OKC WAS 4–1 | 1980 LAL PHI 4–2 | 1981 BOS HOU 4–2 | 1982 LAL PHI 4–2 | 1983 PHI LAL 4–0 | 1984 BOS LAL 4–3 | 1985 LAL BOS 4–2 | 1986 BOS HOU 4–2
1987 LAL BOS 4–2 | 1988 LAL DET 4–3 | 1989 DET LAL 4–0 | 1990 DET POR 4–1 | 1991 CHI LAL 4–1 | 1992 CHI POR 4–2 | 1993 CHI PHO 4–2 | 1994 HOU NYK 4–3 | 1995 HOU ORL 4–0 | 1996 CHI OKC 4–2 | 1997 CHI UTA 4–2 | 1998 CHI UTA 4–2 | 1999 SAS NYK 4–1 | 2000 LAL IND 4–2 | 2001 LAL PHI 4–1 | 2002 LAL BRK 4–0 | 2003 SAS BRK 4–2 | 2004 DET LAL 4–1 | 2005 SAS DET 4–3 | 2006 MIA DAL 4–2
2007 SAS CLE 4–0 | 2008 BOS LAL 4–2 | 2009 LAL ORL 4–1 | 2010 LAL BOS 4–3 | 2011 DAL MIA 4–2 | 2012 MIA OKC 4–1 | 2013 MIA SAS 4–3 | 2014 SAS MIA 4–1 | 2015 GSW CLE 4–2 | 2016 CLE GSW 4–3 | 2017 GSW CLE 4–1 | 2018 GSW CLE 4–0 | 2019 TOR GSW 4–2 | 2020 LAL MIA 4–2 | 2021 MIL PHO 4–2 | 2022 GSW BOS 4–2 | 2023 DEN MIA 4–1 | 2024 BOS DAL 4–1 | 2025 OKC IND 4–3 | 2026 NYK SAS 4–1`), moved: ['Teams that moved or changed their name count under the name of today.', 'Οι ομάδες που άλλαξαν πόλη ή όνομα μετράνε με το σημερινό τους όνομα.'] },
  bowl: { name: ['Super Bowl', 'Super Bowl'], many: ['Super Bowls', 'Super Bowl'], page: 'List of Super Bowl champions', until: '2027-02-14', club: true, rows: rows(`
1967 packers chiefs 35–10 | 1968 packers raiders 33–14 | 1969 jets colts 16–7 | 1970 chiefs vikings 23–7 | 1971 colts cowboys 16–13 | 1972 cowboys dolphins 24–3 | 1973 dolphins commanders 14–7 | 1974 dolphins vikings 24–7 | 1975 steelers vikings 16–6 | 1976 steelers cowboys 21–17 | 1977 raiders vikings 32–14 | 1978 cowboys broncos 27–10 | 1979 steelers cowboys 35–31 | 1980 steelers rams 31–19 | 1981 raiders eagles 27–10
1982 niners bengals 26–21 | 1983 commanders dolphins 27–17 | 1984 raiders commanders 38–9 | 1985 niners dolphins 38–16 | 1986 bears patriots 46–10 | 1987 giants broncos 39–20 | 1988 commanders broncos 42–10 | 1989 niners bengals 20–16 | 1990 niners broncos 55–10 | 1991 giants bills 20–19 | 1992 commanders bills 37–24 | 1993 cowboys bills 52–17 | 1994 cowboys bills 30–13 | 1995 niners chargers 49–26 | 1996 cowboys steelers 27–17
1997 packers patriots 35–21 | 1998 broncos packers 31–24 | 1999 broncos falcons 34–19 | 2000 rams titans 23–16 | 2001 ravens giants 34–7 | 2002 patriots rams 20–17 | 2003 bucs raiders 48–21 | 2004 patriots panthers 32–29 | 2005 patriots eagles 24–21 | 2006 steelers seahawks 21–10 | 2007 colts bears 29–17 | 2008 giants patriots 17–14 | 2009 steelers cardinals 27–23 | 2010 saints colts 31–17 | 2011 packers steelers 31–25
2012 giants patriots 21–17 | 2013 ravens niners 34–31 | 2014 seahawks broncos 43–8 | 2015 patriots seahawks 28–24 | 2016 broncos panthers 24–10 | 2017 patriots falcons 34–28 | 2018 eagles patriots 41–33 | 2019 patriots rams 13–3 | 2020 chiefs niners 31–20 | 2021 bucs chiefs 31–9 | 2022 rams bengals 23–20 | 2023 chiefs eagles 38–35 | 2024 chiefs niners 25–22 | 2025 eagles chiefs 40–22 | 2026 seahawks patriots 29–13`), moved: ['Teams that moved or changed their name count under the name of today.', 'Οι ομάδες που άλλαξαν πόλη ή όνομα μετράνε με το σημερινό τους όνομα.'], next: [{ y: 2027, city: ['Inglewood, California', 'Ίνγκλγουντ της Καλιφόρνιας'], final: '2027-02-14' }] },
  f1: { name: ['Formula 1 World Champion', 'Παγκόσμιος πρωταθλητής της Formula 1'], many: ['Formula 1 world titles', 'παγκόσμιοι τίτλοι στη Formula 1'], page: "List of Formula One World Drivers' Champions", until: '2027-10-01', club: true, rows: [...run(1950, 'farina fangio ascari ascari fangio fangio fangio fangio hawthorn brabham brabham phill ghill clark surtees clark brabham hulme ghill stewart rindt stewart fittipaldi stewart fittipaldi lauda hunt lauda andretti scheckter jones piquet krosberg piquet lauda prost prost piquet senna prost senna senna mansell prost schumacher schumacher dhill villeneuve hakkinen hakkinen schumacher schumacher schumacher schumacher schumacher alonso alonso raikkonen hamilton button vettel vettel vettel vettel hamilton hamilton nrosberg hamilton hamilton hamilton hamilton verstappen verstappen verstappen verstappen norris antonelli')],
    with: 'Alfa Romeo|Alfa Romeo|Ferrari|Ferrari|Maserati, Mercedes|Mercedes|Ferrari|Maserati|Ferrari|Cooper|Cooper|Ferrari|BRM|Lotus|Ferrari|Lotus|Brabham|Brabham|Lotus|Matra|Lotus|Tyrrell|Lotus|Tyrrell|McLaren|Ferrari|McLaren|Ferrari|Lotus|Ferrari|Williams|Brabham|Williams|Brabham|McLaren|McLaren|McLaren|Williams|McLaren|McLaren|McLaren|McLaren|Williams|Williams|Benetton|Benetton|Williams|Williams|McLaren|McLaren|Ferrari|Ferrari|Ferrari|Ferrari|Ferrari|Renault|Renault|Ferrari|McLaren|Brawn|Red Bull|Red Bull|Red Bull|Red Bull|Mercedes|Mercedes|Mercedes|Mercedes|Mercedes|Mercedes|Mercedes|Red Bull|Red Bull|Red Bull|Red Bull|McLaren|Mercedes'.split('|') },
  eurovision: { name: ['Eurovision', 'Eurovision'], many: ['Eurovision wins', 'νίκες στη Eurovision'], page: 'List of Eurovision Song Contest winners', until: '2027-05-15', rows: [...run(1956, 'CH NL FR NL FR LU FR DK IT LU AT GB ES ES+GB+NL+FR IE MC LU LU SE NL GB FR IL IL IE GB DE LU SE NO BE IE CH YU IT SE IE IE IE NO IE GB IL SE DK EE LV TR UA GR FI RS RU NO DE AZ SE DK AT SE UA PT IL NL - IT UA SE CH AT BG')],
    songs: `Lys Assia=Refrain|Corry Brokken=Net als toen|André Claveau=Dors, mon amour|Teddy Scholten=Een beetje|Jacqueline Boyer=Tom Pillibi|Jean-Claude Pascal=Nous les amoureux|Isabelle Aubret=Un premier amour|Grethe and Jørgen Ingmann=Dansevise|Gigliola Cinquetti=Non ho l’età|France Gall=Poupée de cire, poupée de son|Udo Jürgens=Merci, Chérie|Sandie Shaw=Puppet on a String|Massiel=La La La|Salomé=Vivo cantando;Lulu=Boom Bang-a-Bang;Lenny Kuhr=De troubadour;Frida Boccara=Un jour, un enfant|Dana=All Kinds of Everything|Séverine=Un banc, un arbre, une rue|Vicky Leandros=Après toi|Anne-Marie David=Tu te reconnaîtras|ABBA=Waterloo|Teach-In=Ding-a-dong|Brotherhood of Man=Save Your Kisses for Me|Marie Myriam=L’Oiseau et l’Enfant|Izhar Cohen and the Alphabeta=A-Ba-Ni-Bi|Milk and Honey=Hallelujah|Johnny Logan=What’s Another Year|Bucks Fizz=Making Your Mind Up|Nicole=Ein bißchen Frieden|Corinne Hermès=Si la vie est cadeau|Herreys=Diggi-Loo Diggi-Ley|Bobbysocks!=La det swinge|Sandra Kim=J’aime la vie|Johnny Logan=Hold Me Now|Céline Dion=Ne partez pas sans moi|Riva=Rock Me|Toto Cutugno=Insieme: 1992|Carola=Fångad av en stormvind|Linda Martin=Why Me?|Niamh Kavanagh=In Your Eyes|Paul Harrington and Charlie McGettigan=Rock ’n’ Roll Kids|Secret Garden=Nocturne|Eimear Quinn=The Voice|Katrina and the Waves=Love Shine a Light|Dana International=Diva|Charlotte Nilsson=Take Me to Your Heaven|Olsen Brothers=Fly on the Wings of Love|Tanel Padar, Dave Benton and 2XL=Everybody|Marie N=I Wanna|Sertab Erener=Everyway That I Can|Ruslana=Wild Dances|Helena Paparizou=My Number One|Lordi=Hard Rock Hallelujah|Marija Šerifović=Molitva|Dima Bilan=Believe|Alexander Rybak=Fairytale|Lena=Satellite|Ell and Nikki=Running Scared|Loreen=Euphoria|Emmelie de Forest=Only Teardrops|Conchita Wurst=Rise Like a Phoenix|Måns Zelmerlöw=Heroes|Jamala=1944|Salvador Sobral=Amar pelos dois|Netta=Toy|Duncan Laurence=Arcade|Måneskin=Zitti e buoni|Kalush Orchestra=Stefania|Loreen=Tattoo|Nemo=The Code|JJ=Wasted Love|Dara=Bangaranga`.split('|').map(l => l.split(';').map(s => s.split('='))),
    more: { 1969: ['Four countries had the same points, and all four won.', 'Τέσσερις χώρες είχαν τους ίδιους βαθμούς, και νίκησαν και οι τέσσερις.'] }, none: { 2020: ['The contest of 2020 was cancelled because of the pandemic.', 'Ο διαγωνισμός του 2020 ακυρώθηκε λόγω της πανδημίας.'] },
    next: [{ y: 2027, h: ['BG'], city: ['Burgas', 'Μπουργκάς'], from: '2027-05-11', to: '2027-05-15', also: ['The semi-finals are on May 11 and 13, the final on May 15.', 'Οι ημιτελικοί είναι στις 11 και 13 Μαΐου, ο τελικός στις 15 Μαΐου.'] }] },
};

/** The Olympic Games: "year, city, country, first day, last day", the first and last day as MM-DD. */
const games = text => text.trim().split('\n').map(l => { const [y, en, el, land, from, to] = l.split(' = '); return { y: +y, city: [en, el], h: [land], ...(from && { from: `${y === '2020' ? 2021 : y}-${from}`, to: `${y === '2020' ? 2021 : y}-${to}` }) }; });
export const GAMES = {
  summer: { name: ['Summer Olympics', 'Θερινοί Ολυμπιακοί Αγώνες'], page: 'List of Olympic Games host cities', none: { 1916: ['They were to be in Berlin and were cancelled because of the First World War.', 'Θα γίνονταν στο Βερολίνο και ακυρώθηκαν λόγω του Α΄ Παγκοσμίου Πολέμου.'], 1940: ['They were to be in Tokyo and then in Helsinki, and were cancelled because of the Second World War.', 'Θα γίνονταν στο Τόκιο και μετά στο Ελσίνκι, και ακυρώθηκαν λόγω του Β΄ Παγκοσμίου Πολέμου.'], 1944: ['They were to be in London and were cancelled because of the Second World War.', 'Θα γίνονταν στο Λονδίνο και ακυρώθηκαν λόγω του Β΄ Παγκοσμίου Πολέμου.'] },
    more: { 1956: ['The horses competed in Stockholm in June.', 'Η ιππασία έγινε στη Στοκχόλμη, τον Ιούνιο.'], 2020: ['They were held a year later because of the pandemic.', 'Έγιναν έναν χρόνο αργότερα λόγω της πανδημίας.'] }, rows: games(`
1896 = Athens = Αθήνα = GR = 04-06 = 04-15
1900 = Paris = Παρίσι = FR = 05-14 = 10-28
1904 = St. Louis = Σεντ Λούις = US = 07-01 = 11-23
1908 = London = Λονδίνο = GB = 04-27 = 10-31
1912 = Stockholm = Στοκχόλμη = SE = 07-06 = 07-22
1920 = Antwerp = Αμβέρσα = BE = 08-14 = 09-12
1924 = Paris = Παρίσι = FR = 07-05 = 07-27
1928 = Amsterdam = Άμστερνταμ = NL = 07-28 = 08-12
1932 = Los Angeles = Λος Άντζελες = US = 07-30 = 08-14
1936 = Berlin = Βερολίνο = DE = 08-01 = 08-16
1948 = London = Λονδίνο = GB = 07-29 = 08-14
1952 = Helsinki = Ελσίνκι = FI = 07-19 = 08-03
1956 = Melbourne = Μελβούρνη = AU = 11-22 = 12-08
1960 = Rome = Ρώμη = IT = 08-27 = 09-11
1964 = Tokyo = Τόκιο = JP = 10-10 = 10-24
1968 = Mexico City = Πόλη του Μεξικού = MX = 10-12 = 10-27
1972 = Munich = Μόναχο = WG = 08-26 = 09-11
1976 = Montreal = Μόντρεαλ = CA = 07-17 = 08-01
1980 = Moscow = Μόσχα = SU = 07-19 = 08-03
1984 = Los Angeles = Λος Άντζελες = US = 07-28 = 08-12
1988 = Seoul = Σεούλ = KR = 09-17 = 10-02
1992 = Barcelona = Βαρκελώνη = ES = 07-25 = 08-09
1996 = Atlanta = Ατλάντα = US = 07-19 = 08-04
2000 = Sydney = Σίδνεϊ = AU = 09-15 = 10-01
2004 = Athens = Αθήνα = GR = 08-13 = 08-29
2008 = Beijing = Πεκίνο = CN = 08-08 = 08-24
2012 = London = Λονδίνο = GB = 07-27 = 08-12
2016 = Rio de Janeiro = Ρίο ντε Τζανέιρο = BR = 08-05 = 08-21
2020 = Tokyo = Τόκιο = JP = 07-23 = 08-08
2024 = Paris = Παρίσι = FR = 07-26 = 08-11
2028 = Los Angeles = Λος Άντζελες = US = 07-14 = 07-30
2032 = Brisbane = Μπρίσμπεϊν = AU = 07-23 = 08-08`) },
  winter: { name: ['Winter Olympics', 'Χειμερινοί Ολυμπιακοί Αγώνες'], page: 'List of Olympic Games host cities', none: { 1940: ['The Winter Games of 1940 were cancelled because of the Second World War.', 'Οι Χειμερινοί Αγώνες του 1940 ακυρώθηκαν λόγω του Β΄ Παγκοσμίου Πολέμου.'], 1944: ['The Winter Games of 1944 were to be in Cortina d’Ampezzo and were cancelled because of the Second World War.', 'Οι Χειμερινοί Αγώνες του 1944 θα γίνονταν στην Κορτίνα ντ’ Αμπέτσο και ακυρώθηκαν λόγω του Β΄ Παγκοσμίου Πολέμου.'] }, rows: games(`
1924 = Chamonix = Σαμονί = FR = 01-25 = 02-05
1928 = St. Moritz = Σεντ Μόριτς = CH = 02-11 = 02-19
1932 = Lake Placid = Λέικ Πλάσιντ = US = 02-04 = 02-13
1936 = Garmisch-Partenkirchen = Γκάρμις-Παρτενκίρχεν = DE = 02-06 = 02-16
1948 = St. Moritz = Σεντ Μόριτς = CH = 01-30 = 02-08
1952 = Oslo = Όσλο = NO = 02-14 = 02-25
1956 = Cortina d’Ampezzo = Κορτίνα ντ’ Αμπέτσο = IT = 01-26 = 02-05
1960 = Squaw Valley = Σκουό Βάλεϊ = US = 02-18 = 02-28
1964 = Innsbruck = Ίνσμπρουκ = AT = 01-29 = 02-09
1968 = Grenoble = Γκρενόμπλ = FR = 02-06 = 02-18
1972 = Sapporo = Σαπόρο = JP = 02-03 = 02-13
1976 = Innsbruck = Ίνσμπρουκ = AT = 02-04 = 02-15
1980 = Lake Placid = Λέικ Πλάσιντ = US = 02-13 = 02-24
1984 = Sarajevo = Σαράγεβο = YU = 02-08 = 02-19
1988 = Calgary = Κάλγκαρι = CA = 02-13 = 02-28
1992 = Albertville = Αλμπερβίλ = FR = 02-08 = 02-23
1994 = Lillehammer = Λιλεχάμερ = NO = 02-12 = 02-27
1998 = Nagano = Ναγκάνο = JP = 02-07 = 02-22
2002 = Salt Lake City = Σολτ Λέικ Σίτι = US = 02-08 = 02-24
2006 = Turin = Τορίνο = IT = 02-10 = 02-26
2010 = Vancouver = Βανκούβερ = CA = 02-12 = 02-28
2014 = Sochi = Σότσι = RU = 02-07 = 02-23
2018 = Pyeongchang = Πιονγκτσάνγκ = KR = 02-09 = 02-25
2022 = Beijing = Πεκίνο = CN = 02-04 = 02-20
2026 = Milan and Cortina d’Ampezzo = Μιλάνο και Κορτίνα ντ’ Αμπέτσο = IT = 02-06 = 02-22
2030 = French Alps = Γαλλικές Άλπεις = FR = 02-01 = 02-17
2034 = Utah = Γιούτα = US`) },
};
/** Parts of the United Kingdom that host or play by themselves. */
export const PARTS = { scot: ['Scotland', 'Σκωτία'], wales: ['Wales', 'Ουαλία'] };
