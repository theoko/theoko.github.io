// More champions, year by year: the football leagues of Spain, Italy, Germany and France, the Greek Cup, the Copa América, the Nations League and the Tour de France. champion-list.js puts them together with its own. Facts read from the pages named here on the day in READ of champion-list.js. No DOM and no network here.
import { lands, names, people, rows, run } from './champion-rows.js';

const PELOTON = `
garin = Maurice / Garin = Μορίς / Γκαρέν = FR
cornet = Henri / Cornet = Ανρί / Κορνέ = FR
trousselier = Louis / Trousselier = Λουί / Τρουσελιέ = FR
pottier = René / Pottier = Ρενέ / Ποτιέ = FR
petitbreton = Lucien / Petit-Breton = Λουσιέν / Πετί-Μπρετόν = FR
faber = François / Faber = Φρανσουά / Φαμπέρ = LU
lapize = Octave / Lapize = Οκτάβ / Λαπίζ = FR
garrigou = Gustave / Garrigou = Γκιστάβ / Γκαριγκού = FR
defraye = Odile / Defraye = Οντίλ / Ντεφράγ = BE
thys = Philippe / Thys = Φιλίπ / Τις = BE
lambot = Firmin / Lambot = Φιρμέν / Λαμπό = BE
scieur = Léon / Scieur = Λεόν / Σιέρ = BE
pelissier = Henri / Pélissier = Ανρί / Πελισιέ = FR
bottecchia = Ottavio / Bottecchia = Οτάβιο / Μποτέκια = IT
buysse = Lucien / Buysse = Λουσιέν / Μπουίς = BE
frantz = Nicolas / Frantz = Νικολά / Φραντς = LU
dewaele = Maurice / De Waele = Μορίς / Ντε Βάλε = BE
leducq = André / Leducq = Αντρέ / Λεντίκ = FR
magne = Antonin / Magne = Αντονέν / Μαν = FR
speicher = Georges / Speicher = Ζορζ / Σπεσέρ = FR
rmaes = Romain Maes = Ρομέν Μες = BE
smaes = Sylvère Maes = Σιλβέρ Μες = BE
lapebie = Roger / Lapébie = Ροζέ / Λαπεμπί = FR
bartali = Gino / Bartali = Τζίνο / Μπαρτάλι = IT
robic = Jean / Robic = Ζαν / Ρομπίκ = FR
coppi = Fausto / Coppi = Φάουστο / Κόπι = IT
kubler = Ferdinand / Kübler = Φέρντιναντ / Κίμπλερ = CH
koblet = Hugo / Koblet = Ούγκο / Κόμπλετ = CH
bobet = Louison / Bobet = Λουιζόν / Μπομπέ = FR
walkowiak = Roger / Walkowiak = Ροζέ / Βαλκοβιάκ = FR
anquetil = Jacques / Anquetil = Ζακ / Ανκετίλ = FR
gaul = Charly / Gaul = Σαρλί / Γκολ = LU
bahamontes = Federico / Bahamontes = Φεδερίκο / Μπααμόντες = ES
nencini = Gastone / Nencini = Γκαστόνε / Νεντσίνι = IT
gimondi = Felice / Gimondi = Φελίτσε / Τζιμόντι = IT
aimar = Lucien / Aimar = Λουσιέν / Εμάρ = FR
pingeon = Roger / Pingeon = Ροζέ / Πενζόν = FR
janssen = Jan / Janssen = Γιαν / Γιάνσεν = NL
merckx = Eddy / Merckx = Έντι / Μερξ = BE
ocana = Luis / Ocaña = Λουίς / Οκάνια = ES
thevenet = Bernard / Thévenet = Μπερνάρ / Τεβενέ = FR
vanimpe = Lucien / Van Impe = Λουσιέν / Φαν Ίμπε = BE
hinault = Bernard / Hinault = Μπερνάρ / Ινό = FR
zoetemelk = Joop / Zoetemelk = Γιοπ / Ζούτεμελκ = NL
fignon = Laurent / Fignon = Λοράν / Φινιόν = FR
lemond = Greg / LeMond = Γκρεγκ / Λεμόντ = US
roche = Stephen / Roche = Στίβεν / Ρόουτς = IE
delgado = Pedro / Delgado = Πέδρο / Ντελγκάδο = ES
indurain = Miguel / Induráin = Μιγκέλ / Ιντουράιν = ES
riis = Bjarne / Riis = Μπιάρνε / Ρις = DK
ullrich = Jan / Ullrich = Γιαν / Ούλριχ = DE
pantani = Marco / Pantani = Μάρκο / Παντάνι = IT
pereiro = Óscar / Pereiro = Όσκαρ / Περέιρο = ES
contador = Alberto / Contador = Αλμπέρτο / Κονταδόρ = ES
sastre = Carlos / Sastre = Κάρλος / Σάστρε = ES
schleck = Andy / Schleck = Άντι / Σλεκ = LU
evans = Cadel / Evans = Κάντελ / Έβανς = AU
wiggins = Bradley / Wiggins = Μπράντλεϊ / Γουίγκινς = GB
froome = Chris / Froome = Κρις / Φρουμ = GB
nibali = Vincenzo / Nibali = Βιντσέντσο / Νιμπάλι = IT
gthomas = Geraint / Thomas = Γκέραϊντ / Τόμας = GB
bernal = Egan / Bernal = Έγκαν / Μπερνάλ = CO
pogacar = Tadej / Pogačar = Ταντέι / Πογκάτσαρ = SI
vingegaard = Jonas / Vingegaard = Γιόνας / Βίνγκεγκορ = DK
armstrong = Lance / Armstrong = Λανς / Άρμστρονγκ = US
`, OF = lands(PELOTON);

export const MORE_NAMES = { ...names(`
athletic = Athletic Bilbao = Αθλέτικ Μπιλμπάο = athletic(?: club)?(?: (?:de )?bilbao)?|bilbao|(?:αθλετικ )?μπιλμπαο
sociedad = Real Sociedad = Ρεάλ Σοσιεδάδ = (?:real )?sociedad|(?:ρεαλ )?σοσιεδαδ
depor = Deportivo La Coruña = Ντεπορτίβο Λα Κορούνια = deportivo(?: (?:de )?la coruna)?|la coruna|ντεπορτιβο(?: λα κορουνια)?|λα κορουνια
torino = Torino = Τορίνο = torino|τορινο
genoa = Genoa = Τζένοα = genoa|τζενοα
bologna = Bologna = Μπολόνια = bologna|μπολονια
provercelli = Pro Vercelli = Προ Βερτσέλι = pro vercelli|προ βερτσελι
novese = Novese = Νοβέζε = novese|νοβεζε
casale = Casale = Καζάλε = casale|καζαλε
cagliari = Cagliari = Κάλιαρι = cagliari|καλιαρι
verona = Verona = Βερόνα = (?:hellas )?verona|(?:ελλασ )?βερονα
lazio = Lazio = Λάτσιο = (?:ss )?lazio|λατσιο
koln = Köln = Κολωνία = (?:1 )?(?:fc )?koln|cologne|κολωνια[σ]?|κελν
bremen = Werder Bremen = Βέρντερ Βρέμης = (?:werder )?bremen|werder|(?:βερντερ )?(?:βρεμησ?|μπρεμεν)|βερντερ
m1860 = 1860 Munich = Μόναχο 1860 = (?:tsv )?(?:1860 munich|1860 munchen|munich 1860)|μοναχο 1860
braunschweig = Eintracht Braunschweig = Άιντραχτ Μπράουνσβαϊγκ = (?:eintracht )?braunschweig|(?:αιντραχτ )?μπραουνσβαιγκ
nurnberg = Nürnberg = Νυρεμβέργη = (?:1 )?(?:fc )?(?:nurnberg|nuremberg)|νυρεμβεργησ?
kaiserslautern = Kaiserslautern = Καϊζερσλάουτερν = kaiserslautern|καιζερσλαουτερν
stuttgart = Stuttgart = Στουτγκάρδη = (?:vfb )?stuttgart|στουτγκαρδησ?|στουτγκαρτησ?
wolfsburg = Wolfsburg = Βόλφσμπουργκ = (?:vfl )?wolfsburg|βολφσμπουργκ
lille = Lille = Λιλ = lille|losc|λιλ
sete = Sète = Σετ = sete|σετ
sochaux = Sochaux = Σοσό = sochaux|σοσο
racing = RC Paris = Ρασίγκ Παρισιού = rc paris|racing(?: club)?(?: de)? paris|ρασιγκ παρισιου
roubaix = Roubaix-Tourcoing = Ρουμπέ-Τουρκουάν = (?:co )?roubaix(?:[- ]tourcoing)?|ρουμπε
bordeaux = Bordeaux = Μπορντό = (?:girondins (?:de )?)?bordeaux|μπορντο
nice = Nice = Νις = (?:ogc )?nice|νισ
nantes = Nantes = Ναντ = (?:fc )?nantes|ναντ
strasbourg = Strasbourg = Στρασβούργο = strasbourg|στρασβουργο[υ]?
auxerre = Auxerre = Οσέρ = (?:aj )?auxerre|οσερ
lens = Lens = Λανς = (?:rc )?lens|λανσ
lyon = Lyon = Λιόν = (?:olympique )?(?:lyonnais|lyon)|λιον
montpellier = Montpellier = Μονπελιέ = montpellier|μονπελιε
KAS = Kastoria = Καστοριά = kastoria|καστορια[σ]?
DOX = Doxa Drama = Δόξα Δράμας = doxa(?: drama(?:s)?)?|δοξα[σ]?(?: δραμασ)?
PIER = Pierikos = Πιερικός = pierikos|πιερικο[συ]?
ATHI = Athinaikos = Αθηναϊκός = athinaikos|αθηναικο[συ]?
ION = Ionikos = Ιωνικός = ionikos|ιωνικο[συ]?
ATR = Atromitos = Ατρόμητος = atromitos|ατρομητο[συ]?
AST = Asteras Tripolis = Αστέρας Τρίπολης = asteras(?: tripolis?)?|αστερα[σ]?(?: τριπολησ)?
XAN = Xanthi = Ξάνθη = (?:skoda )?xanthi|(?:σκοντα )?ξανθησ?
`), ...people(PELOTON) };

const tour = run(1903, `garin cornet trousselier pottier petitbreton petitbreton faber lapize garrigou defraye thys thys - - - - lambot thys scieur lambot pelissier bottecchia bottecchia buysse frantz frantz dewaele leducq magne leducq speicher magne rmaes smaes lapebie bartali smaes - - - - - - - robic bartali coppi kubler koblet coppi bobet bobet bobet walkowiak anquetil gaul bahamontes nencini anquetil anquetil anquetil anquetil gimondi aimar pingeon janssen
  merckx merckx merckx merckx ocana merckx thevenet vanimpe thevenet hinault hinault zoetemelk hinault hinault fignon fignon hinault lemond roche delgado lemond lemond indurain indurain indurain indurain indurain riis ullrich pantani - - - - - - - pereiro contador sastre contador schleck evans wiggins froome nibali froome froome froome gthomas bernal pogacar pogacar vingegaard vingegaard pogacar pogacar pogacar`);
const years = (from, to, note) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, note]));

export const MORE = {
  laliga: { name: ['La Liga', 'La Liga'], many: ['Spanish championships', 'πρωταθλήματα Ισπανίας'], page: 'List of Spanish football champions', until: '2027-04-01', club: true, season: 1930, rows: run(1929, `barca athletic athletic real real athletic betis athletic - - - atletico atletico valencia athletic valencia barca sevilla valencia barca barca atletico atletico barca barca real real athletic real real barca barca real real real real real atletico real real real atletico valencia real atletico barca real real atletico real real real
    sociedad sociedad athletic athletic barca real real real real real barca barca barca barca real atletico real barca barca depor real valencia real valencia barca barca real real barca barca barca real barca atletico barca barca real barca barca real atletico real barca real barca barca`), none: years(1937, 1939, ['There was no league because of the civil war.', 'Δεν έγινε πρωτάθλημα λόγω του εμφυλίου πολέμου.']) },
  seriea: { name: ['Serie A', 'Serie A'], many: ['Italian championships', 'πρωταθλήματα Ιταλίας'], page: 'List of Italian football champions', until: '2027-04-01', club: true, season: 1910, old: [1929, ['Serie A began in 1929. Before it the championship had other forms.', 'Η Serie A ξεκίνησε το 1929. Πριν από αυτήν το πρωτάθλημα είχε άλλες μορφές.']], rows: run(1898, `genoa genoa genoa milan genoa genoa genoa juve milan milan provercelli provercelli inter provercelli provercelli provercelli casale genoa - - - - inter provercelli provercelli+novese genoa genoa bologna juve - torino bologna inter juve juve juve juve juve bologna bologna inter bologna inter bologna roma torino - -
    torino torino torino torino juve milan juve inter inter milan fiorentina milan juve milan juve juve milan inter bologna inter inter juve milan fiorentina cagliari inter juve juve lazio juve torino juve juve milan inter juve juve roma juve verona juve napoli milan inter napoli sampdoria milan milan milan juve milan juve juve milan lazio roma juve juve milan - inter inter inter inter inter milan juve juve juve juve juve juve juve juve juve inter milan napoli inter napoli inter`),
    more: { 1922: ['There were two championships that year, of two federations.', 'Εκείνη τη χρονιά έγιναν δύο πρωταθλήματα, από δύο ομοσπονδίες.'] }, none: { ...years(1916, 1919, ['There was no championship because of the First World War.', 'Δεν έγινε πρωτάθλημα λόγω του Α΄ Παγκοσμίου Πολέμου.']), 1927: ['Torino came first, and the title was taken from the club over a bribe.', 'Πρώτη βγήκε η Τορίνο, και της αφαιρέθηκε ο τίτλος για δωροδοκία.'], ...years(1944, 1945, ['There was no championship because of the Second World War.', 'Δεν έγινε πρωτάθλημα λόγω του Β΄ Παγκοσμίου Πολέμου.']), 2005: ['Juventus came first, and the title was taken from the club in the Calciopoli affair.', 'Πρώτη βγήκε η Γιουβέντους, και της αφαιρέθηκε ο τίτλος στην υπόθεση Calciopoli.'] } },
  bundesliga: { name: ['Bundesliga', 'Bundesliga'], many: ['Bundesliga titles', 'πρωταθλήματα Bundesliga'], page: 'List of German football champions', until: '2027-04-01', club: true, season: true, rows: run(1964, `koln bremen m1860 braunschweig nurnberg bayern gladbach gladbach bayern bayern bayern gladbach gladbach gladbach koln hamburg bayern bayern hamburg hamburg stuttgart bayern bayern bayern bremen bayern bayern kaiserslautern stuttgart bremen bayern dortmund dortmund bayern kaiserslautern bayern bayern bayern dortmund bayern bremen bayern bayern stuttgart bayern wolfsburg bayern dortmund dortmund
    bayern bayern bayern bayern bayern bayern bayern bayern bayern bayern bayern leverkusen bayern bayern`), ever: { bayern: 35, nurnberg: 9, dortmund: 8, schalke: 7, hamburg: 6, stuttgart: 5, gladbach: 5, bremen: 4, kaiserslautern: 4, koln: 3, leverkusen: 1, m1860: 1, frankfurt: 1, wolfsburg: 1, braunschweig: 1 }, all: ['German championships since 1903', 'Πρωταθλήματα Γερμανίας από το 1903'] },
  ligue1: { name: ['Ligue 1', 'Ligue 1'], many: ['French championships', 'πρωταθλήματα Γαλλίας'], page: 'List of French football champions', until: '2027-04-01', club: true, season: true, rows: run(1933, `lille sete sochaux racing marseille sochaux sete - - - - - - lille roubaix marseille reims bordeaux nice nice reims lille reims nice etienne reims nice reims monaco reims monaco etienne nantes nantes etienne etienne etienne etienne marseille marseille nantes etienne etienne etienne nantes monaco strasbourg nantes etienne monaco nantes bordeaux bordeaux psg bordeaux monaco marseille marseille marseille marseille -
    psg nantes auxerre monaco lens bordeaux monaco nantes lyon lyon lyon lyon lyon lyon lyon bordeaux marseille lille montpellier psg psg psg psg monaco psg psg psg lille psg psg psg psg psg`), none: { ...years(1940, 1945, ['There was no championship because of the Second World War.', 'Δεν έγινε πρωτάθλημα λόγω του Β΄ Παγκοσμίου Πολέμου.']), 1993: ['Marseille came first, and the title was taken from the club for a fixed match. Nobody else got it.', 'Πρώτη βγήκε η Μαρσέιγ, και της αφαιρέθηκε ο τίτλος για έναν στημένο αγώνα. Δεν δόθηκε σε άλλον.'] } },
  cup: { name: ['Greek Cup', 'Κύπελλο Ελλάδας'], many: ['Greek Cups', 'Κύπελλα Ελλάδας'], page: 'List of Greek Cup finals', until: '2027-05-22', club: true, rows: rows(`
1932 AEK ARIS 5–3 | 1933 ETHN ARIS 2–1 | 1939 AEK PAOK 2–1 | 1940 PAO ARIS 3–1 | 1947 OLY IRA 5–0 | 1948 PAO AEK 2–1 | 1949 AEK PAO 2–1 | 1950 AEK ARIS 4–0 | 1951 OLY PAOK 4–0 | 1952 OLY PANI 2–0 | 1953 OLY AEK 3–2 | 1954 OLY DOX 2–0 | 1955 PAO PAOK 2–0 | 1956 AEK OLY 2–1 | 1957 OLY IRA 2–0 | 1958 OLY DOX 5–1 | 1959 OLY DOX 2–1 | 1960 OLY PAO 3–0 | 1961 OLY PANI 3–0
1963 OLY PIER 3–0 | 1964 AEK | 1965 OLY PAO 1–0 | 1966 AEK OLY | 1967 PAO PANI 1–0 | 1968 OLY PAO 1–0 | 1969 PAO OLY 1–1 | 1970 ARIS PAOK 1–0 | 1971 OLY PAOK 3–1 | 1972 PAOK PAO 2–1 | 1973 OLY PAOK 1–0 | 1974 PAOK OLY 2–2P4–3 | 1975 OLY PAO 1–0 | 1976 IRA OLY 4–4P6–5 | 1977 PAO PAOK 2–1 | 1978 AEK PAOK 2–0 | 1979 PANI AEK 3–1 | 1980 KAS IRA 5–2 | 1981 OLY PAOK 3–1
1982 PAO AEL 1–0 | 1983 AEK PAOK 2–0 | 1984 PAO AEL 2–0 | 1985 AEL PAOK 4–1 | 1986 PAO OLY 4–0 | 1987 OFI IRA 1–1P3–1 | 1988 PAO OLY 2–2P4–3 | 1989 PAO PANI 3–1 | 1990 OLY OFI 4–2 | 1991 PAO ATHI 5–1 | 1992 OLY PAOK 3–1 | 1993 PAO OLY 1–0 | 1994 PAO AEK 3–3P4–2 | 1995 PAO AEK 1–0 | 1996 AEK APO 7–1 | 1997 AEK PAO 0–0P5–3 | 1998 PANI PAO 1–0 | 1999 OLY PAO 2–0
2000 AEK ION 3–0 | 2001 PAOK OLY 4–2 | 2002 AEK OLY 2–1 | 2003 PAOK ARIS 1–0 | 2004 PAO OLY 3–1 | 2005 OLY ARIS 3–0 | 2006 OLY AEK 3–0 | 2007 AEL PAO 2–1 | 2008 OLY ARIS 2–0 | 2009 OLY AEK 4–4P15–14 | 2010 PAO ARIS 1–0 | 2011 AEK ATR 3–0 | 2012 OLY ATR 2–1 | 2013 OLY AST 3–1 | 2014 PAO PAOK 4–1 | 2015 OLY XAN 3–1 | 2016 AEK OLY 2–1 | 2017 PAOK AEK 2–1
2018 PAOK AEK 2–0 | 2019 PAOK AEK 1–0 | 2020 OLY AEK 1–0 | 2021 PAOK OLY 2–1 | 2022 PAO PAOK 1–0 | 2023 AEK PAOK 2–0 | 2024 PAO ARIS 1–0 | 2025 OLY OFI 2–0 | 2026 OFI PAOK 3–2`),
    more: { 1933: ['The first final ended 2–2, so it was played again.', 'Ο πρώτος τελικός τελείωσε 2–2, και ξαναπαίχτηκε.'], 1949: ['The first final ended 0–0, so it was played again.', 'Ο πρώτος τελικός τελείωσε 0–0, και ξαναπαίχτηκε.'], 1952: ['The first final ended 2–2, so it was played again.', 'Ο πρώτος τελικός τελείωσε 2–2, και ξαναπαίχτηκε.'], 1960: ['The first final ended 1–1, so it was played again.', 'Ο πρώτος τελικός τελείωσε 1–1, και ξαναπαίχτηκε.'], 1964: ['There was no final. The cup was given to AEK.', 'Δεν έγινε τελικός. Το κύπελλο δόθηκε στην ΑΕΚ.'], 1966: ['The final was not played. The cup was given to AEK.', 'Ο τελικός δεν παίχτηκε. Το κύπελλο δόθηκε στην ΑΕΚ.'], 1969: ['The winner was found by tossing a coin.', 'Ο νικητής βγήκε με το στρίψιμο ενός νομίσματος.'], 1991: ['There were two matches, 3–0 and 2–1.', 'Έγιναν δύο αγώνες, 3–0 και 2–1.'], 1992: ['There were two matches, 1–1 and 2–0.', 'Έγιναν δύο αγώνες, 1–1 και 2–0.'] },
    none: { ...years(1934, 1938, ['The cup was not held.', 'Δεν έγινε κύπελλο.']), 1941: ['The cup stopped after the first round, because of the war.', 'Το κύπελλο σταμάτησε μετά τον πρώτο γύρο, λόγω του πολέμου.'], ...years(1942, 1946, ['The cup was not held.', 'Δεν έγινε κύπελλο.']), 1962: ['The final between Olympiacos and Panathinaikos stopped at 0–0 and was not played again.', 'Ο τελικός Ολυμπιακός – Παναθηναϊκός διακόπηκε στο 0–0 και δεν ξαναπαίχτηκε.'] }, next: [{ y: 2027, final: '2027-05-22' }] },
  copa: { name: ['Copa América', 'Κόπα Αμέρικα'], many: ['Copas América', 'Κόπα Αμέρικα'], page: 'Copa América', until: '2028-06-01', group: true, rows: rows(`
1916 UY AR - AR | 1917 UY AR - UY | 1919 BR UY - BR | 1920 UY AR - CL | 1921 AR BR - AR | 1922 BR PY - BR | 1923 UY AR - UY | 1924 UY AR - UY | 1925 AR BR - AR | 1926 UY AR - CL | 1927 AR UY - PE | 1929 AR PY - AR | 1935 UY AR - PE | 1937 AR BR - AR | 1939 PE UY - PE | 1941 AR UY - CL | 1942 UY AR - UY | 1945 AR BR - CL | 1946 AR BR - AR | 1947 AR PY - EC | 1949 BR PY - BR | 1953 PY BR - PE | 1955 AR CL - CL | 1956 UY CL - UY | 1957 AR BR - PE | 1959 AR+UY - - AR+EC
1963 BO PY - BO | 1967 UY AR - UY | 1975 PE CO | 1979 PY CL | 1983 UY BR | 1987 UY CL 1–0 AR | 1989 BR UY - BR | 1991 AR BR - CL | 1993 AR MX 2–1 EC | 1995 UY BR 1–1P5–3 UY | 1997 BR BO 3–1 BO | 1999 BR UY 3–0 PY | 2001 CO MX 1–0 CO | 2004 BR AR 2–2P4–2 PE | 2007 BR AR 3–0 VE | 2011 UY PY 3–0 AR | 2015 CL AR 0–0P4–1 CL | 2016 CL AR 0–0P4–2 US | 2019 BR PE 3–1 BR | 2021 AR BR 1–0 BR | 2024 AR CO 1–0X US`),
    more: { 1959: ['There were two that year: Argentina won the one in Argentina, and Uruguay the one in Ecuador.', 'Εκείνη τη χρονιά έγιναν δύο: η Αργεντινή πήρε αυτό που έγινε στην Αργεντινή, και η Ουρουγουάη αυτό που έγινε στον Ισημερινό.'], ...Object.fromEntries([1975, 1979, 1983].map(y => [y, ['It had no host. The teams played at home and away.', 'Δεν είχε διοργανώτρια χώρα. Οι ομάδες έπαιξαν εντός και εκτός έδρας.']])) } },
  nations: { name: ['Nations League', 'Nations League'], many: ['Nations League titles', 'Nations League'], page: 'UEFA Nations League', until: '2027-06-13', rows: rows('2019 PT NL 1–0 PT | 2021 FR ES 2–1 IT | 2023 ES HR 0–0P5–4 NL | 2025 PT ES 2–2P5–3 DE'), next: [{ y: 2027, h: [], from: '2027-06-09', to: '2027-06-13', also: ['The host is chosen in the spring of 2027.', 'Η διοργανώτρια χώρα βγαίνει την άνοιξη του 2027.'] }] },
  tour: { name: ['Tour de France', 'Γύρος Γαλλίας'], many: ['wins in the Tour de France', 'νίκες στον Γύρο Γαλλίας'], page: 'List of Tour de France general classification winners', until: '2027-07-25', club: true, rows: tour, lands: tour.map(r => OF[r.w[0]]), struck: { armstrong: ['He came first seven times in a row, from 1999 to 2005. All seven wins were taken from him in 2012 for doping, and nobody else got them.', 'Βγήκε πρώτος εφτά φορές στη σειρά, από το 1999 ως το 2005. Και οι εφτά νίκες του αφαιρέθηκαν το 2012 για ντόπινγκ, και δεν δόθηκαν σε άλλον.'] },
    more: { 1904: ['Maurice Garin came first and was disqualified.', 'Πρώτος βγήκε ο Μορίς Γκαρέν, και αποκλείστηκε.'], 1996: ['He later said that he had used doping. The win still counts officially.', 'Αργότερα παραδέχτηκε ότι είχε κάνει ντόπινγκ. Επίσημα η νίκη μετρά ακόμα.'], 2006: ['Floyd Landis came first and lost the win for doping.', 'Πρώτος βγήκε ο Φλόιντ Λάντις, και έχασε τη νίκη για ντόπινγκ.'], 2010: ['Alberto Contador came first and lost the win for doping.', 'Πρώτος βγήκε ο Αλμπέρτο Κονταδόρ, και έχασε τη νίκη για ντόπινγκ.'] },
    none: { ...years(1915, 1918, ['There was no race because of the First World War.', 'Δεν έγινε αγώνας λόγω του Α΄ Παγκοσμίου Πολέμου.']), ...years(1940, 1946, ['There was no race because of the Second World War.', 'Δεν έγινε αγώνας λόγω του Β΄ Παγκοσμίου Πολέμου.']), ...years(1999, 2005, ['Lance Armstrong came first. The win was taken from him in 2012 for doping, and nobody else got it.', 'Πρώτος βγήκε ο Λανς Άρμστρονγκ. Η νίκη του αφαιρέθηκε το 2012 για ντόπινγκ, και δεν δόθηκε σε άλλον.']) },
    next: [{ y: 2027, h: [], city: ['Edinburgh to Paris', 'από το Εδιμβούργο ως το Παρίσι'], from: '2027-07-02', to: '2027-07-25' }] },
};
