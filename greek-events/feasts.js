// Orthodox feast days, name days and Greek national days, worked out from the date of Easter, and the churches that carry each feast's name.
const DAY = 864e5, iso = ms => new Date(ms).toISOString().slice(0, 10), utc = s => Date.parse(s + 'T00:00Z');
/** Orthodox Easter Sunday: the Julian computus (Meeus), moved to today's calendar. */
export function pascha(year) {
  const d = (19 * (year % 19) + 15) % 30, e = (2 * (year % 4) + 4 * (year % 7) - d + 34) % 7, n = d + e + 114, gap = Math.floor(year / 100) - Math.floor(year / 400) - 2;
  return iso(Date.UTC(year, Math.floor(n / 31) - 1, (n % 31) + 1) + gap * DAY);
}

// [id, day, English, Greek, names in English, names in Greek]. The day is "MM-DD", days from Easter, or "MM-DD>n": when Easter falls on or after that date, the feast moves to n days after Easter.
const LIST = [
  ['basil', '01-01', 'Saint Basil and New Year', 'Άγιος Βασίλειος και Πρωτοχρονιά', 'Vasilios, Vasiliki', 'Βασίλης, Βασιλική'],
  ['theophany', '01-06', 'Theophany, the blessing of the waters', 'Θεοφάνεια, ο αγιασμός των υδάτων', 'Fotini, Fotis, Ourania, Theofanis', 'Φωτεινή, Φώτης, Ουρανία, Θεοφάνης'],
  ['baptist', '01-07', 'Saint John the Baptist', 'Άγιος Ιωάννης ο Πρόδρομος', 'Ioannis, Ioanna', 'Γιάννης, Ιωάννα'],
  ['anthony', '01-17', 'Saint Anthony', 'Άγιος Αντώνιος', 'Antonios, Antonia', 'Αντώνης, Αντωνία'],
  ['athanasios', '01-18', 'Saint Athanasios', 'Άγιος Αθανάσιος', 'Athanasios, Athanasia', 'Θανάσης, Αθανασία'],
  ['gregory', '01-25', 'Saint Gregory the Theologian', 'Άγιος Γρηγόριος ο Θεολόγος', 'Grigorios', 'Γρηγόρης'],
  ['hierarchs', '01-30', 'The Three Hierarchs, the feast of Greek letters', 'Τρεις Ιεράρχες, η γιορτή των γραμμάτων'],
  ['ypapanti', '02-02', 'Presentation of Christ in the Temple', 'Υπαπαντή του Χριστού', 'Ypapanti', 'Υπαπαντή'],
  ['language', '02-09', 'World Greek Language Day', 'Παγκόσμια Ημέρα Ελληνικής Γλώσσας'],
  ['haralambos', '02-10', 'Saint Haralambos', 'Άγιος Χαράλαμπος', 'Charalampos, Charoula', 'Χαράλαμπος, Χαρούλα'],
  ['vlasios', '02-11', 'Saint Vlasios', 'Άγιος Βλάσιος', 'Vlasis', 'Βλάσης'],
  ['clean', -48, 'Clean Monday, the start of Lent', 'Καθαρά Δευτέρα'],
  ['theodore', -43, 'Saints Theodore', 'Άγιοι Θεόδωροι', 'Theodoros, Theodora', 'Θοδωρής, Θεοδώρα'],
  ['annunciation', '03-25', 'Annunciation and Greek Independence Day', 'Ευαγγελισμός και 25η Μαρτίου', 'Evangelos, Evangelia', 'Βαγγέλης, Ευαγγελία'],
  ['eoka', '04-01', 'Cyprus National Day', 'Εθνική επέτειος της Κύπρου'],
  ['lazarus', -8, 'Saturday of Lazarus', 'Σάββατο του Λαζάρου', 'Lazaros', 'Λάζαρος'],
  ['palm', -7, 'Palm Sunday', 'Κυριακή των Βαΐων', 'Vaios, Vaia', 'Βάιος, Βάια'],
  ['friday', -2, 'Good Friday, the procession of the Epitaphios', 'Μεγάλη Παρασκευή, η περιφορά του Επιταφίου'],
  ['pascha', 0, 'Easter Sunday (Pascha)', 'Κυριακή του Πάσχα', 'Anastasios, Anastasia, Lampros, Lamprini', 'Τάσος, Αναστασία, Λάμπρος, Λαμπρινή'],
  ['raphael', 2, 'Saints Raphael, Nicholas and Irene', 'Άγιοι Ραφαήλ, Νικόλαος και Ειρήνη', 'Rafail', 'Ραφαήλ'],
  ['fountain', 5, 'The Life-giving Fountain', 'Ζωοδόχος Πηγή', 'Zoi, Pigi', 'Ζωή, Πηγή'],
  ['thomas', 7, 'Sunday of Saint Thomas', 'Κυριακή του Θωμά', 'Thomas', 'Θωμάς'],
  ['george', '04-23>1', 'Saint George', 'Άγιος Γεώργιος', 'Georgios, Georgia', 'Γιώργος, Γεωργία'],
  ['mark', '04-25>2', 'Saint Mark', 'Άγιος Μάρκος', 'Markos', 'Μάρκος'],
  ['irene', '05-05', 'Saint Irene', 'Αγία Ειρήνη', 'Eirini', 'Ειρήνη'],
  ['theologian', '05-08', 'Saint John the Theologian', 'Άγιος Ιωάννης ο Θεολόγος'],
  ['cyril', '05-11', 'Saints Cyril and Methodios', 'Άγιοι Κύριλλος και Μεθόδιος', 'Methodios', 'Μεθόδιος'],
  ['constantine', '05-21', 'Saints Constantine and Helen', 'Άγιοι Κωνσταντίνος και Ελένη', 'Konstantinos, Konstantina, Eleni', 'Κώστας, Κωνσταντίνα, Ελένη'],
  ['ascension', 39, 'Ascension', 'Ανάληψη του Κυρίου'],
  ['pentecost', 49, 'Pentecost', 'Πεντηκοστή'],
  ['spirit', 50, 'Monday of the Holy Spirit', 'Δευτέρα του Αγίου Πνεύματος', 'Triada', 'Τριάδα'],
  ['allsaints', 56, 'All Saints', 'Κυριακή των Αγίων Πάντων'],
  ['barnabas', '06-11', 'Saint Barnabas', 'Άγιος Βαρνάβας', 'Varnavas', 'Βαρνάβας'],
  ['midsummer', '06-24', 'Nativity of Saint John the Baptist, the midsummer fires', 'Γενέθλιο του Προδρόμου, οι φωτιές του Κλήδονα'],
  ['peterpaul', '06-29', 'Saints Peter and Paul', 'Άγιοι Πέτρος και Παύλος', 'Petros, Pavlos, Pavlina', 'Πέτρος, Παύλος, Παυλίνα'],
  ['apostles', '06-30', 'The Twelve Apostles', 'Άγιοι Απόστολοι', 'Apostolos', 'Αποστόλης'],
  ['anargyroi7', '07-01', 'Saints Anargyroi, Kosmas and Damian', 'Άγιοι Ανάργυροι', 'Kosmas, Damianos, Argyris', 'Κοσμάς, Δαμιανός, Αργύρης'],
  ['kyriaki', '07-07', 'Saint Kyriaki', 'Αγία Κυριακή', 'Kyriaki, Kyriakos', 'Κυριακή, Κυριάκος'],
  ['marina', '07-17', 'Saint Marina', 'Αγία Μαρίνα', 'Marina, Marinos', 'Μαρίνα, Μαρίνος'],
  ['elias', '07-20', 'Prophet Elias', 'Προφήτης Ηλίας', 'Ilias', 'Ηλίας'],
  ['magdalene', '07-22', 'Saint Mary Magdalene and Saint Markella', 'Αγία Μαρία η Μαγδαληνή και Αγία Μαρκέλλα', 'Magdalini, Markella', 'Μαγδαληνή, Μαρκέλλα'],
  ['christina', '07-24', 'Saint Christina', 'Αγία Χριστίνα', 'Christina', 'Χριστίνα'],
  ['anna', '07-25', 'Dormition of Saint Anna', 'Κοίμηση της Αγίας Άννας'],
  ['paraskevi', '07-26', 'Saint Paraskevi', 'Αγία Παρασκευή', 'Paraskevi, Paraskevas', 'Παρασκευή, Παρασκευάς'],
  ['panteleimon', '07-27', 'Saint Panteleimon', 'Άγιος Παντελεήμων', 'Pantelis', 'Παντελής'],
  ['chrysovalantou', '07-28', 'Saint Irene Chrysovalantou', 'Αγία Ειρήνη η Χρυσοβαλάντου', 'Chrysovalantis', 'Χρυσοβαλάντης'],
  ['transfiguration', '08-06', 'Transfiguration', 'Μεταμόρφωση του Σωτήρος', 'Sotiris, Sotiria', 'Σωτήρης, Σωτηρία'],
  ['dormition', '08-15', 'Dormition of the Virgin Mary', 'Κοίμηση της Θεοτόκου, Δεκαπενταύγουστος', 'Maria, Panagiotis, Panagiota, Despina', 'Μαρία, Παναγιώτης, Παναγιώτα, Δέσποινα'],
  ['aitolos', '08-24', 'Saint Kosmas Aitolos', 'Άγιος Κοσμάς ο Αιτωλός'],
  ['fanourios', '08-27', 'Saint Fanourios', 'Άγιος Φανούριος', 'Fanouris, Fanouria', 'Φανούρης, Φανουρία'],
  ['beheading', '08-29', 'Beheading of Saint John the Baptist', 'Αποτομή της κεφαλής του Προδρόμου'],
  ['alexandros', '08-30', 'Saint Alexandros', 'Άγιος Αλέξανδρος', 'Alexandros, Alexandra', 'Αλέξανδρος, Αλεξάνδρα'],
  ['nativitymary', '09-08', 'Nativity of the Virgin Mary', 'Γενέθλιο της Θεοτόκου'],
  ['cross', '09-14', 'Holy Cross', 'Ύψωση του Τιμίου Σταυρού', 'Stavros, Stavroula', 'Σταύρος, Σταυρούλα'],
  ['sophia', '09-17', 'Saint Sophia and her daughters', 'Αγία Σοφία και οι τρεις κόρες της', 'Sofia, Agapi, Elpida, Pisti', 'Σοφία, Αγάπη, Ελπίδα, Πίστη'],
  ['efstathios', '09-20', 'Saint Efstathios', 'Άγιος Ευστάθιος', 'Stathis, Efstathia', 'Στάθης, Ευσταθία'],
  ['theologian9', '09-26', 'Repose of Saint John the Theologian', 'Μετάσταση του Αγίου Ιωάννη του Θεολόγου'],
  ['cyprus', '10-01', 'Cyprus Independence Day', 'Ημέρα Ανεξαρτησίας της Κύπρου'],
  ['thomas10', '10-06', 'Saint Thomas the Apostle', 'Άγιος Θωμάς ο Απόστολος'],
  ['luke', '10-18', 'Saint Luke', 'Άγιος Λουκάς', 'Loukas', 'Λουκάς'],
  ['gerasimos', '10-20', 'Saint Gerasimos of Kefalonia', 'Άγιος Γεράσιμος', 'Gerasimos', 'Γεράσιμος'],
  ['demetrios', '10-26', 'Saint Demetrios', 'Άγιος Δημήτριος', 'Dimitris, Dimitra', 'Δημήτρης, Δήμητρα'],
  ['ohi', '10-28', 'Ohi Day and the Holy Protection of the Virgin Mary', 'Ημέρα του Όχι και Αγία Σκέπη'],
  ['anargyroi11', '11-01', 'Saints Anargyroi, Kosmas and Damian of Asia', 'Άγιοι Ανάργυροι οι εκ Μικράς Ασίας'],
  ['archangels', '11-08', 'Archangels Michael and Gabriel', 'Ταξιάρχες Μιχαήλ και Γαβριήλ', 'Michalis, Gavriil, Angeliki, Stamatis', 'Μιχάλης, Γαβριήλ, Αγγελική, Σταμάτης'],
  ['nektarios', '11-09', 'Saint Nektarios', 'Άγιος Νεκτάριος', 'Nektarios, Nektaria', 'Νεκτάριος, Νεκταρία'],
  ['chrysostom', '11-13', 'Saint John Chrysostom', 'Άγιος Ιωάννης ο Χρυσόστομος', 'Chrysostomos', 'Χρυσόστομος'],
  ['philip', '11-14', 'Saint Philip', 'Άγιος Φίλιππος', 'Filippos', 'Φίλιππος'],
  ['matthew', '11-16', 'Saint Matthew', 'Άγιος Ματθαίος', 'Matthaios', 'Ματθαίος'],
  ['entry', '11-21', 'Presentation of the Virgin Mary', 'Εισόδια της Θεοτόκου'],
  ['catherine', '11-25', 'Saint Catherine', 'Αγία Αικατερίνη', 'Aikaterini, Katerina', 'Αικατερίνη, Κατερίνα'],
  ['stylianos', '11-26', 'Saint Stylianos', 'Άγιος Στυλιανός', 'Stelios, Styliani', 'Στέλιος, Στυλιανή'],
  ['andrew', '11-30', 'Saint Andrew', 'Άγιος Ανδρέας', 'Andreas, Andriana', 'Ανδρέας, Ανδριάνα'],
  ['barbara', '12-04', 'Saint Barbara', 'Αγία Βαρβάρα', 'Varvara', 'Βαρβάρα'],
  ['savvas', '12-05', 'Saint Savvas', 'Άγιος Σάββας', 'Savvas', 'Σάββας'],
  ['nicholas', '12-06', 'Saint Nicholas', 'Άγιος Νικόλαος', 'Nikolaos, Nikoleta', 'Νίκος, Νικολέτα'],
  ['anna12', '12-09', 'Conception of Saint Anna', 'Σύλληψη της Αγίας Άννας', 'Anna', 'Άννα'],
  ['spyridon', '12-12', 'Saint Spyridon', 'Άγιος Σπυρίδων', 'Spyros, Spyridoula', 'Σπύρος, Σπυριδούλα'],
  ['eleftherios', '12-15', 'Saint Eleftherios', 'Άγιος Ελευθέριος', 'Lefteris, Eleftheria', 'Λευτέρης, Ελευθερία'],
  ['dionysios', '12-17', 'Saint Dionysios of Zakynthos', 'Άγιος Διονύσιος ο εν Ζακύνθω', 'Dionysis, Dionysia', 'Διονύσης, Διονυσία'],
  ['christmas', '12-25', 'Christmas', 'Χριστούγεννα', 'Christos, Chrysa', 'Χρήστος, Χρύσα'],
  ['synaxis', '12-26', 'Gathering in honor of the Virgin Mary', 'Σύναξη της Θεοτόκου', 'Emmanouil, Emmanouela', 'Μανώλης, Εμμανουέλα'],
  ['stephen', '12-27', 'Saint Stephen', 'Άγιος Στέφανος', 'Stefanos, Stefania', 'Στέφανος, Στεφανία'],
];
const dateOf = (day, year) => {
  const p = pascha(year); if (typeof day === 'number') return iso(utc(p) + day * DAY);
  const [fixed, move] = day.split('>'), d = `${year}-${fixed}`; return move && d <= p ? iso(utc(p) + move * DAY) : d;
};
/** Every feast between two dates, both included, in order. */
export function feasts(from, to) {
  const out = []; for (let y = +from.slice(0, 4); y <= +to.slice(0, 4); y++) for (const [id, day, en, el, enNames = '', elNames = ''] of LIST) { const date = dateOf(day, y); if (date >= from && date <= to) out.push({ id, date, moves: typeof day === 'number' || day.includes('>'), title: { en, el }, names: { en: enNames, el: elNames } }); }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

// Church name -> feasts. The first rules hold several saints in one name; what a rule matched is taken out, so "Saints Raphael, Nicholas and Irene" is not also a church of Saint Nicholas.
const MARY = '( of)?( the| our)?( most)?( holy| blessed)?( virgin mary| virgin| theotokos| mother of god| lady)?', RULES = [
  [/ra(ph|f)ael.*?(iren\w*|eirini)|ραφαηλ.*?ειρην\S*/, 'raphael'], [/ra(ph|f)ael|ραφαηλ/, 'raphael'], [/(iren\w*|eirini) (the )?chrys\w+|ειρην\S* (η |τησ )?χρυσοβ\S*/, 'chrysovalantou'],
  [/three hierarchs|tr(e|i)is ierarch\w*|τριων ιεραρχων|τρεισ ιεραρχ\S*/, 'hierarchs'], [/(john|ioannis)( the)? (baptist|forerunner|prodromos)|prodromos|forerunner|προδρομ\S*/, 'baptist midsummer beheading'], [/(john|ioannis)( the)? (theologian|evangelist|divine)|ιωανν\S* (του |ο )?θεολογ\S*/, 'theologian theologian9'], [/chrysostom\w*|χρυσοστομ\S*/, 'chrysostom'],
  [/peter (and|&) (saint )?paul|πετρου και παυλου/, 'peterpaul'], [/(holy|twelve|12) apostles|αγι\S+ αποστολ\S*/, 'apostles'], [/(cyril|kyrill?os) (and|&) meth\w+|κυριλλ\S* και μεθοδ\S*/, 'cyril'], [/kosmas (the )?(aitolos|aetolos)|κοσμα\S* (του |ο )?αιτωλ\S*/, 'aitolos'],
  [new RegExp(`(annunciation|evangelismos|evagelismos)${MARY}|ευαγγελισμ\\S*( τησ)?( υπεραγιασ)?( θεοτοκου)?`), 'annunciation'], [/(nativity|birth) of (our lord|christ|the lord)|γεννησ\S* του (χριστου|σωτηροσ)/, 'christmas'], [new RegExp(`(nativity|birth)${MARY}|γενε(θλι|σι)\\S* τησ (υπεραγιασ )?θεοτοκου`), 'nativitymary'], [/(presentation|entry) of (christ|our lord|the lord)|[yi]papanti\w*|υπαπαντ\S*/, 'ypapanti'], [new RegExp(`(presentation|entry|entrance)${MARY}|εισοδι\\S*( τησ)?( θεοτοκου)?`), 'entry'],
  [/protection of the (virgin mary|theotokos|mother of god)|agia skepi|αγια\S* σκεπη\S*/, 'ohi'], [/zoodoch\w+( p\w+)?|life.?giving (fountain|spring|font)|ζωοδοχ\S*( πηγη\S*)?/, 'fountain'],
  [new RegExp(`(dormition|assumption|koimisis|kimisis)${MARY}|κοιμησ\\S*( τησ)?( υπεραγιασ)?( θεοτοκου)?`), 'dormition'], [/(mary )?magdalene?|markella|μαγδαλην\S*|μαρκελλ\S*/, 'magdalene'], [/virgin mary|saint mary|panagia\w*|theotokos|our lady|παναγι\S*|θεοτοκ\S*/, 'dormition'],
  [/transfiguration|metamorphosis|μεταμορφωσ\S*/, 'transfiguration'], [/ascension|anal[iy]psis|αναληψ\S*/, 'ascension'], [/resurrection|anastasis|αναστασεωσ/, 'pascha'], [/holy trinity|agias? triad\w+|αγια\S* τριαδ\S*/, 'pentecost spirit'], [/all saint\b|agi\w+ pant\w+|αγι\S+ παντ(ων|εσ)/, 'allsaints'], [/holy cross|timios stavros|τιμι\S+ σταυρ\S*/, 'cross'], [/theophany|epiphany|θεοφανε\S*/, 'theophany'],
  [/anargyr\w+|unmercenar\w+|(kosmas|cosmas) (and|&) dami\w+|αναργυρ\S*/, 'anargyroi7 anargyroi11'], [/taxiar\w+|archangel\w*|saint michael|gabriel|ταξιαρχ\S*|αρχαγγελ\S*/, 'archangels'], [/saints? constantin\w*|konstantin\w*|κωνσταντιν\S*/, 'constantine'],
  [/basil|vas+ili\w+|βασιλει\S*/, 'basil'], [/saint anthon\w+|antoni\w+|αντωνι\S*/, 'anthony'], [/athana[st]\w+|αθανασι\S*/, 'athanasios'], [/saint gregor\w+|γρηγορι\S*/, 'gregory'], [/c?hara?l+am?[bp]\w+|χαραλαμ\S*/, 'haralambos'], [/saint (vlas|blas)\w+|βλασι\S*/, 'vlasios'], [/theodore?s?\b|theodoros|theodoroi|αγι\S+ θεοδωρ\S*/, 'theodore'], [/lazar(us|os)|λαζαρ\S*/, 'lazarus'], [/thomas|θωμα\S*/, 'thomas thomas10'], [/george|georgios|γεωργι\S*/, 'george'], [/saint mark\b|αγι\S+ μαρκ\S*/, 'mark'], [/iren\w*|eirini|ειρην\S*/, 'irene'], [/barnabas|varnavas|βαρναβ\S*/, 'barnabas'], [/saint paul|αποστολου παυλου/, 'peterpaul'], [/kyriaki|αγια\S* κυριακ\S*/, 'kyriaki'], [/saint marina|μαρινα\S*/, 'marina'], [/elias|elijah|ilias|ηλια\S*/, 'elias'], [/saint ann[ae]?\b|αγια\S* αννα\S*/, 'anna anna12'], [/paraskev\w+|αγια\S* παρασκευ\S*/, 'paraskevi'], [/pantele\w+|παντελεημ\S*/, 'panteleimon'], [/[fp]h?anouri\w+|φανουρι\S*/, 'fanourios'], [/so(ph|f)ia|σοφια\S*/, 'sophia'], [/e[uf]stathi\w+|ευσταθι\S*/, 'efstathios'], [/saint luke|loukas|λουκα\S*/, 'luke'], [/gerasimos|γερασιμ\S*/, 'gerasimos'], [/d[eih]{1,2}m[ei]t[ir]\w+|δημητρι\S*/, 'demetrios'], [/ne[ck]tar\w+|νεκταρι\S*/, 'nektarios'], [/saint philip|filippos|φιλιππ\S*/, 'philip'], [/matthew|matthaios|ματθαι\S*/, 'matthew'], [/[ck]ath?erin\w*|[ae]ikaterini|αικατεριν\S*/, 'catherine'], [/stylian\w+|στυλιαν\S*/, 'stylianos'], [/saint andrew|andreas|ανδρε\S*/, 'andrew'], [/[bv]ar[bv]ara|βαρβαρα\S*/, 'barbara'], [/savv?as|sabbas|αγι\S+ σαββα\S*/, 'savvas'], [/nicholas|nikolaos|νικολα\S*/, 'nicholas'], [/sp[yi]rid\w+|σπυριδ\S*/, 'spyridon'], [/ele[uf]ther\w+|ελευθερι\S*/, 'eleftherios'], [/dion[yi]si\w+|διονυσι\S*/, 'dionysios'], [/ste(ph|f)[ae]nos?|stephen|στεφαν\S*/, 'stephen'],
].map(([re, ids]) => [re, ids.split(' ')]);
const plain = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').replace(/[.,/()’']+/g, ' ').replace(/\b(sts?|agios|agia|aghios|aghia|hagia|hagios)\b/g, 'saint').replace(/\bsaints\b/g, 'saint').replace(/\s+/g, ' ').trim();
/** Feasts of a church, from its name. Only Orthodox churches have one here; "Saint John" alone does not say which John, so it has none. */
export function feastsOf(p) {
  if (p.kind !== 'church' || /evangelical|gospel|apostolic|catholic|ευαγγελικη/i.test(p.name)) return [];
  const read = s => { let left = plain(s); const ids = new Set(); for (const [re, l] of RULES) if (re.test(left)) { left = left.replace(re, ' | '); for (const id of l) ids.add(id); } return ids; };
  return [...new Set([...read(p.name), ...read(p.el)])];
}
/** The feasts between two dates with the churches among these places that carry their name. */
export function agenda(from, to, places) {
  const by = new Map(); for (const p of places) for (const id of feastsOf(p)) by.set(id, [...(by.get(id) || []), p]);
  return feasts(from, to).map(f => ({ ...f, churches: by.get(f.id) || [] }));
}
