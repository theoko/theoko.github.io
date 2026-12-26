// What the words in a title mean, for somebody who comes for the first time: GOYA, Vasilopita, Orthros, Artoklasia. And whether the organizer calls the event settled.
// In Greek only the names and customs of America are explained, the rest needs no explanation there. No DOM here.

/** [pattern, what to call it in English, what it means, the same in Greek]. The pattern sees the title as it is written, so that HOPE the group and hope the word stay apart. */
const TERMS = [
  // Groups
  [/\bGOYA(?:ns?)?\b/i, 'GOYA', 'Greek Orthodox Youth of America, the group for teenagers, about 12 to 18 years old.', 'GOYA', 'Greek Orthodox Youth of America, η ομάδα των εφήβων της ενορίας, περίπου 12 έως 18 ετών.'],
  [/\bHOPE\b(?! (?:for|of|in|is|to|FOR|OF|IN|IS|TO)\b)|\bHope ?(?:&|and|\/|\|)? ?Joy\b/, 'HOPE', 'The parish’s group for the youngest children, about 5 to 7 years old.', 'HOPE', 'Η ομάδα της ενορίας για τα πιο μικρά παιδιά, περίπου 5 έως 7 ετών.'],
  [/\bJOY\b(?! (?:of|to|in|OF|TO|IN)\b)|\bHope ?(?:&|and|\/|\|)? ?Joy\b/, 'JOY', 'Junior Orthodox Youth, the parish’s group for children of about 8 to 12 years.', 'JOY', 'Junior Orthodox Youth, η ομάδα της ενορίας για παιδιά περίπου 8 έως 12 ετών.'],
  [/\bYAL\b|\bYoung Adult League\b/, 'YAL', 'Young Adult League, the group for adults up to about 35 or 40.', 'YAL', 'Young Adult League, η παρέα των νέων ενηλίκων, έως περίπου 35 ή 40 ετών.'],
  [/\bOCF\b/, 'OCF', 'Orthodox Christian Fellowship, the Orthodox groups at colleges.', 'OCF', 'Orthodox Christian Fellowship, οι ορθόδοξες ομάδες φοιτητών στα πανεπιστήμια.'],
  [/\bAHEPA\b/i, 'AHEPA', 'An association of Americans of Greek descent, founded in Atlanta in 1922. It gives scholarships and helps the community.', 'AHEPA', 'Σύλλογος Αμερικανών ελληνικής καταγωγής, από το 1922. Δίνει υποτροφίες και βοηθά την κοινότητα.'],
  [/\bDOP\b|\bD\.O\.P\.|\bDaughters of Penelope\b/, 'Daughters of Penelope', 'The women’s association of the AHEPA family.', 'Daughters of Penelope', 'Ο σύλλογος γυναικών της AHEPA.'],
  [/\bMaids of Athena\b/i, 'Maids of Athena', 'The association of young women in the AHEPA family.', 'Maids of Athena', 'Ο σύλλογος νέων γυναικών της AHEPA.'],
  [/\bSons of Pericles\b/i, 'Sons of Pericles', 'The association of young men in the AHEPA family.', 'Sons of Pericles', 'Ο σύλλογος νέων ανδρών της AHEPA.'],
  [/\bPhilopt\w+s\b|φιλόπτωχ/i, 'Philoptochos', 'The women’s charity of the Greek Orthodox Church in America. The name means “friend of the poor”.', 'Philoptochos', 'Η Φιλόπτωχος, ο φιλανθρωπικός σύλλογος γυναικών της Αρχιεπισκοπής Αμερικής.'],
  [/\bIOCC\b/, 'IOCC', 'International Orthodox Christian Charities, a relief organization.', 'IOCC', 'International Orthodox Christian Charities, ορθόδοξη ανθρωπιστική οργάνωση.'],
  [/\bOCMC\b/, 'OCMC', 'Orthodox Christian Mission Center, which sends missionaries abroad.', 'OCMC', 'Orthodox Christian Mission Center, το ορθόδοξο κέντρο ιεραποστολής.'],
  [/\bOCPM\b/, 'OCPM', 'Orthodox Christian Prison Ministry, for people in prison.', 'OCPM', 'Orthodox Christian Prison Ministry, για ανθρώπους που βρίσκονται στη φυλακή.'],
  [/\b(?:PTO|PTA)\b/, 'PTO', 'The parents and teachers of the Greek school.', 'PTO', 'Ο σύλλογος γονέων και δασκάλων του σχολείου.'],
  [/\bG\.O\.A\.L\.|\bGOAL\b(?! (?:setting|is|of|for)\b)/, 'GOAL', 'Greek Orthodox Athletic League, the sports league of the Metropolis of Chicago.', 'GOAL', 'Greek Orthodox Athletic League, το αθλητικό πρωτάθλημα της Μητρόπολης Σικάγου.'],
  [/\bMetropolis\b/i, 'Metropolis', 'A region of the Greek Orthodox Church, with its own bishop and many parishes.', null],
  // Gatherings
  [/\bHDF\b|\bHellenic Dance Festival\b/, 'Hellenic Dance Festival', 'The yearly dance festival of the Metropolis of Atlanta, on the weekend of Martin Luther King Day.', 'Hellenic Dance Festival', 'Το ετήσιο φεστιβάλ χορού της Μητρόπολης Ατλάντας, το τριήμερο του Martin Luther King.'],
  [/\bFDF\b|\bFolk Dance (?:& Choral )?Festival\b/, 'FDF', 'The yearly Folk Dance and Choral Festival of the Metropolis of San Francisco.', 'FDF', 'Το ετήσιο φεστιβάλ χορού και χορωδιών της Μητρόπολης Αγίου Φραγκίσκου.'],
  [/\bWYR\b|\bWinter Youth Rally\b/, 'Winter Youth Rally', 'A meeting of teenagers from many parishes, with games and a Bible contest.', 'Winter Youth Rally', 'Συνάντηση εφήβων από πολλές ενορίες, με αγώνες και διαγωνισμό για τη Βίβλο.'],
  [/\bOratorical\b/i, 'Oratorical Festival', 'Pupils write a speech about their faith and give it before an audience. The best go on to the next round.', 'Oratorical Festival', 'Μαθητές γράφουν έναν λόγο για την πίστη τους και τον εκφωνούν μπροστά σε κοινό. Οι καλύτεροι περνούν στον επόμενο γύρο.'],
  [/\bgod ?parents?\b.{0,24}\bsunday|\bgodparent.?s? sunday/i, 'Godparent Sunday', 'A Sunday when godparents and their godchildren go to church together.', 'Godparent Sunday', 'Μια Κυριακή που οι νονοί πηγαίνουν στην εκκλησία μαζί με τα βαφτιστήρια τους.'],
  [/\bstewardship\b/i, 'Stewardship', 'What the members of a parish give each year, in money and in time.', 'Stewardship', 'Η ετήσια προσφορά των μελών στην ενορία, σε χρήματα και σε χρόνο.'],
  [/\bpot ?luck\b/i, null, null, 'Potluck', 'Καθένας φέρνει ένα φαγητό για όλους.'],
  [/\block.?in\b/i, 'Lock-in', 'The young people spend the night together at the church hall.', 'Lock-in', 'Τα παιδιά περνούν όλη τη νύχτα μαζί στην αίθουσα της εκκλησίας.'],
  [/\bbake sale\b/i, null, null, 'Bake sale', 'Πώληση σπιτικών γλυκών για καλό σκοπό.'],
  [/\brummage\b/i, null, null, 'Rummage sale', 'Παζάρι με μεταχειρισμένα πράγματα για καλό σκοπό.'],
  [/\bsouper bowl\b/i, 'Souper Bowl', 'A collection of food or money for the hungry on the day of the Super Bowl.', 'Souper Bowl', 'Έρανος για όσους πεινούν, την ημέρα του Super Bowl.'],
  [/\b(?:reverse )?raffle\b/i, null, null, 'Raffle', 'Λαχειοφόρος αγορά.'],
  [/\bglendia?\b|γλέντι/i, 'Glendi', 'A party with Greek food, music and dancing.', null],
  [/\bparea\b|παρέα/i, 'Parea', 'A group of friends. “Kali Parea” is good company.', null],
  [/\bkafeni?o?n?\b|καφενεί/i, 'Kafenio', 'The Greek coffee house. Here it is a get-together over coffee.', null],
  [/\btavli\b|τάβλι/i, 'Tavli', 'Backgammon, as it is played in Greece.', null],
  [/\brebeti[ck]\w*|ρεμπέτ/i, 'Rebetiko', 'The songs of the poor quarters and harbors of Greece in the 1920s and 1930s, with bouzouki.', null],
  [/\bkarag[hk]?io[zs]\w*|καραγκιόζ/i, 'Karagiozis', 'The hero of the Greek shadow theater.', null],
  [/\bkoinonia\b/i, 'Koinonia', 'Community, fellowship.', null],
  // The year
  [/\bvasilo?pi?t\w*|βασιλόπιτ/i, 'Vasilopita', 'The New Year’s cake with a coin inside. Whoever finds the coin has luck all year.', null],
  [/\btheophany\b|\bepiphany\b|θεοφάνει/i, 'Epiphany', 'January 6, when the Church remembers the baptism of Christ and blesses the waters. It is also called Theophany.', null],
  [/\bcross div\w+|\bdiv(?:e|ing|ers?)\b.{0,12}\bcross\b|\bcross (?:toss|retrieval)\b/i, 'Dive for the Cross', 'The priest throws a cross into the water, and swimmers race to bring it back.', null],
  [/\bagiasmo\w*|\bblessing of (?:the )?(?:holy )?waters?\b|\bwater blessing\b|αγιασμ/i, 'Blessing of the waters', 'A short service in which water is blessed. People take some of it home.', null],
  [/\bthree hierarchs\b|\b3 hierarchs\b|\bgreek letters\b|τρι[ωώ]ν ιεραρχ/i, 'Three Hierarchs', 'January 30, the feast of three bishops and teachers, Basil, Gregory and John Chrysostom. It is also the day of Greek schools.', null],
  [/\bapo[kc]r\w+|αποκρι/i, 'Apokries', 'The Greek carnival, in the weeks before Lent. Many come in costume.', null],
  [/\btsi[ck]nop\w+|\bpsychnop\w+|τσικνοπ/i, 'Tsiknopempti', 'The Thursday of the carnival, eleven days before Lent, when Greeks grill meat.', null],
  [/\bclean monday\b|\bkathara deftera\b|\bkoulouma\b|καθαρ[άη]ς? δευτέρα/i, 'Clean Monday', 'The first day of Lent. Families go out, fly kites and eat food without meat and dairy.', null],
  [/\blaganas?\b|\blaganes\b/i, 'Lagana', 'The flat bread of Clean Monday.', null],
  [/\b(?:greek )?independence day\b|\bmarch 25(?:th)?\b|\b25th of march\b|25ης? μαρτίου/i, 'Independence Day', 'March 25, the start of the Greek Revolution of 1821 against the Ottoman Empire.', null],
  [/\bo[cx]?hi day\b/i, 'Ochi Day', 'October 28, when Greece said no to the demands of Italy in 1940.', null],
  [/\bprotoma[gy]\w+|πρωτομαγι/i, 'Protomagia', 'May 1. Greeks go out to the country and make wreaths of flowers.', null],
  [/\bsat\w*day of (?:the )?souls\b|\bps[iy]?y?chosav+ato\b/i, 'Saturday of Souls', 'A day of prayers for the dead. People bring the names of their own.', null],
  [/\bpalm (?:cross\w*|folding|making)\b|\bmaking of (?:the )?palms?\b/i, 'Palm crosses', 'Small crosses, folded from palm leaves, that everybody gets on Palm Sunday.', null],
  [/\bsaturday of la[sz]\w+|\blazarus saturday\b/i, 'Saturday of Lazarus', 'The day before Palm Sunday. Parishes fold the palm crosses then.', null],
  [/\bkouvou[ck]lion\b|\bepitaphi?os?\b|\bepitafios?\b|επιτάφι/i, 'Epitaphios', 'The bier of Christ, which is covered with flowers for Holy Friday and carried around the church that evening.', null],
  [/\bagape (?:service|vespers)\b/i, 'Agape service', 'The service of Easter Sunday. The Gospel is read in many languages.', null],
  [/\blambad[ae]s?\b|λαμπάδ/i, 'Lambada', 'The decorated candle that children hold at Easter, often a gift of the godparents.', null],
  // At the table
  [/\btsourek\w+|τσουρέκ/i, 'Tsoureki', 'The sweet braided bread of Easter.', null],
  [/\bkol[iy]va\b|κόλλυβα/i, 'Koliva', 'Boiled wheat with sugar and nuts, blessed in memory of the dead.', null],
  [/\bprosph?[oó]r\w+|\bprosforo\b|πρόσφορ/i, 'Prosphoro', 'The bread that parishioners bake for Communion.', null],
  [/\bloukoumad\w+|λουκουμάδ/i, 'Loukoumades', 'Small fried balls of dough with honey and cinnamon.', null],
  [/\bspanakopita\w*|\btiropita\w*/i, 'Spanakopita and tiropita', 'Pies of thin pastry, one with spinach and feta, the other with cheese.', null],
  [/\bgalaktoboureko\b/i, 'Galaktoboureko', 'Custard in thin pastry with syrup.', null],
  [/\bkour[ao]mb?ied?th?es\b/i, 'Kourabiedes', 'Butter cookies with almonds, covered in powdered sugar.', null],
  [/\bkoulourakia\b/i, 'Koulourakia', 'Small twisted butter cookies, above all for Easter.', null],
  [/\bfinikia\b|\bmelomakarona\b/i, 'Finikia', 'Christmas cookies dipped in honey, with walnuts. They are also called melomakarona.', null],
  [/\bdiples\b/i, 'Diples', 'Thin fried folds of dough with honey and walnuts.', null],
  [/\bma[yg]e?irits?s?a\b/i, 'Mayiritsa', 'The soup of lamb and greens that breaks the fast after midnight at Easter.', null],
  [/\bplaki\b/i, 'Plaki', 'Fish or beans baked with tomato, onions and olive oil.', null],
  [/\bbakali[aá]r\w+/i, 'Bakaliaros', 'Fried cod with garlic sauce, the dish of March 25.', null],
  [/\bni?stisim\w+|\bnistissimo\b/i, 'Nistisimo', 'Food for days of fasting, without meat, eggs and dairy.', null],
  // In church
  [/\borth?os\b|\bort?h?ros\b|\bmatins\b|όρθρο/i, 'Orthros', 'The morning service before the Divine Liturgy. It is also called Matins. Many people come only for the Liturgy.', null],
  [/\bdivine liturgy\b|λειτουργία/i, 'Divine Liturgy', 'The main service, with Holy Communion. It takes about an hour and a half.', null],
  [/\bvesperal\b/i, 'Vesperal Liturgy', 'A Liturgy that begins with vespers, mostly on the evening before a feast.', null],
  [/\bvespers\b|εσπεριν/i, 'Vespers', 'The evening service. With it the next day of the Church begins.', null],
  [/\bparakl[ei]+sis\b|παράκληση/i, 'Paraklesis', 'A short service of prayers for help and health, most often to the Virgin Mary.', null],
  [/\bakath[iy]st\w*|\bsalutations\b|χαιρετισμ|ακάθιστ/i, 'Akathist', 'A long hymn to the Virgin Mary. It is sung on the Fridays of Lent, and people stand.', null],
  [/\bpre-?sanctified\b/i, 'Presanctified Liturgy', 'A Liturgy on the weekdays of Lent. The Communion was blessed on the Sunday before.', null],
  [/\bcompline\b|\bapodeipno\w*|απόδειπν/i, 'Compline', 'The last prayers of the day.', null],
  [/\broyal hours\b/i, 'Royal Hours', 'Psalms and readings on the morning before Christmas, before Epiphany and on Holy Friday.', null],
  [/\bartoklasia\b|αρτοκλασ/i, 'Artoklasia', 'Five loaves of bread are blessed and shared with everybody.', null],
  [/\bsynaxis of\b/i, 'Synaxis', 'A gathering in church in honor of somebody, often on the day after a great feast.', null],
  [/\bforefeast\b/i, 'Forefeast', 'The days that prepare a great feast.', null],
  [/\bafter-?feast\b/i, 'Afterfeast', 'The days after a great feast, on which the Church still celebrates it.', null],
  [/\bapodosis\b|\bleave-?taking\b/i, 'Apodosis', 'The last day of a great feast.', null],
  [/\bdoxology\b|δοξολογ/i, 'Doxology', 'A short service of thanks, held on New Year’s Day and on national days.', null],
  [/\bunction\b|ευχέλαι/i, 'Holy Unction', 'People are anointed with blessed oil, above all on Holy Wednesday.', null],
  [/\bhierarch(?:ic)?al\b/i, 'Hierarchical', 'A bishop leads the service.', null],
  [/\bch?risma[st]?ion\b/i, 'Chrismation', 'The anointing by which somebody is received into the Orthodox Church.', null],
];

/** The words of a title that need an explanation, in the order in which they stand there: [[name, meaning]]. */
export function explained(title, lang = 'en', most = 3) {
  const at = lang === 'el' ? 3 : 1, found = [], text = String(title || ''); if (!text) return found;
  for (const row of TERMS) { const name = row[at], says = row[at + 1], i = name ? text.search(row[0]) : -1; if (i >= 0 && !found.some(x => x[0] === name)) found.push([name, says, i]); }
  return found.sort((a, b) => a[2] - b[2]).slice(0, most).map(([name, says]) => [name, says]);
}

const OPEN = /\bTB[ADC]\b|\bto be (?:confirmed|announced|determined|decided|advised)\b/i;
/** What the organizer has left open: 'time', 'place' or, with question marks, “tentative” or “TBD” behind the title, 'all'. A title that asks a real question is settled. */
export function unsure(title) {
  const t = String(title || '').trim(), m = OPEN.exec(t);
  if (/\btentative\b|\?\?|\bunconfirmed\b/i.test(t) || (/\?\W*$/.test(t) && t.split(/\s+/).length < 4 && !/^\W*(?:who|what|when|where|why|how|which|is|are|do|does|did|can|could|will|would|should|may|got|ready)\b/i.test(t))) return 'all'; if (!m) return '';
  const near = t.slice(Math.max(0, m.index - 14), m.index + m[0].length + 14); return /\b(?:times?|hours?)\b/i.test(near) ? 'time' : /\b(?:place|location|venue|where)\b/i.test(near) ? 'place' : 'all';
}
