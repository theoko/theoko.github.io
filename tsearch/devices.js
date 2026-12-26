// "Find my iphone", "forgot gmail password", "block a number", "cancel netflix", "πώς κάνω επαναφορά εργοστασιακών ρυθμίσεων": telephones, computers and accounts, step by step. No DOM and no network here.
// In our own words after the pages named with each answer, read on 25 December 2026. Nothing here asks for a password.
import { fold } from './figures.js'; import { CARE } from './device-care.js'; import { MORE } from './device-more.js';

const APPLE = (name, page) => [`Apple, ${name}`, `https://support.apple.com/en-us/${page}`], GOOGLE = (name, page) => [`Google, ${name}`, `https://support.google.com/${page}`], WINDOWS = (name, page) => [`Microsoft, ${name}`, `https://support.microsoft.com/en-us/windows/${page}`];
const MAKER = ['On a Samsung, a Xiaomi and others the menus can have other names.', 'Σε Samsung, Xiaomi και άλλα τα μενού μπορεί να έχουν άλλα ονόματα.'], ERASES = ['This erases everything on it, so make a backup first.', 'Σβήνει τα πάντα, οπότε κράτα πρώτα αντίγραφο.'];

const ANDROID_FROZEN = { t: ['A frozen Android phone', 'Κινητό Android που πάγωσε'], from: [GOOGLE('an Android device that freezes', 'android/answer/7664998?hl=en')], steps: [
  ['Hold the power button for about 60 seconds. The phone starts again.', 'Κράτα πατημένο το κουμπί λειτουργίας περίπου 60 δευτερόλεπτα. Το κινητό ξεκινάει ξανά.'],
  ['Look for an update: Settings, System, Software updates.', 'Κοίτα για ενημέρωση: Ρυθμίσεις, Σύστημα, Ενημερώσεις λογισμικού.'],
  ['Free some space. Below about 10% of free storage a phone gets into trouble.', 'Άδειασε χώρο. Με λιγότερο από περίπου 10% ελεύθερο αρχίζουν τα προβλήματα.'],
  ['Remove the apps that you added last, one at a time, and restart after each.', 'Βγάλε μία μία τις εφαρμογές που έβαλες τελευταία, με επανεκκίνηση κάθε φορά.'], MAKER] };

/** The device in the question. "phone" stands for every telephone. */
const DEVICES = {
  iphone: 'i ?phones?(?: ?(?:\\d{1,2}e?|se|x[rs]?|air))?(?: (?:pro|plus|mini|max))*|ios(?: \\d+)?',
  android: '(?:samsung|xiaomi|redmi|google|android)?(?: ?(?:galaxy|pixel)(?: [sa]?\\d+[ae]?)?(?: (?:pro|ultra|plus))?| android(?: \\d+)?)|samsung|xiaomi|redmi|android(?: \\d+)?',
  windows: 'windows(?: 1[01])?|pc|computers?|laptops?|υπολογιστ(?:ησ|η)|λαπτοπ|κομπιουτερ',
  mac: '(?:apple )?(?:mac ?books?|i ?mac|macos|mac)(?: (?:pro|air|mini|studio))?',
  chrome: '(?:google )?chrome',
  phone: '(?:cell|mobile|smart) ?phones?|phones?|mobile|κινητ(?:ο|ου|α)(?: τηλεφων(?:ο|ου))?|τηλεφων(?:ο|ου)|συσκευη(?:σ)?',
};
const FILL = 'how|to|do|does|can|could|should|i|you|we|my|the|an?|your|on|in|at|from|for|of|with|is|it|was|has|been|have|what|if|when|best|way|easy|easily|steps?|help|please|permanently|completely|and|get|make|me|when|using|via|own|device|πωσ|να|το|τα|τη|την|τησ|του|των|τον|ο|η|οι|μου|στο|στη|στην|στον|στα|σε|απο|για|με|ενα|εναν|μια|ενοσ|τι|κανω|κανουμε|κανει|μπορω|θελω|πρεπει|βηματα|βοηθεια|οριστικα|που|ειναι|εχω|αν|οταν|και|γινεται|μεσω';

/**
 * A question belongs to a row when each group of `has` is in it and nothing is left after the groups, `may`, the device and the small words are taken out.
 * on: the answers, by device. none: the device that is meant when the question names none, or [device, pattern] when that holds for some words only.
 * name: true, when the words of `has` alone are the name of a thing ("dark mode"): they get the answer only with a word more, such as "turn on" or a device.
 * An answer: t the title, steps in order or, with list, lines that do not follow each other, go addresses to open, from the pages.
 */
const ROWS = [
  { has: ['lost|lose|find|locate|track|missing|stolen|stole|where|χαθηκε|εχασα|χασω|χαμενο|εκλεψαν|κλεψανε|κλαπηκε|κλεμμενο|κλοπη|βρω|βρεισ|βρισκω|ευρεση|εντοπισμοσ|εντοπισω|που ειναι'], may: 'someone|somebody|καποιοσ|ειμαι', on: {
    iphone: { t: ['A lost iPhone', 'Χαμένο iPhone'], go: [['icloud.com/find', 'https://www.icloud.com/find']], from: [APPLE('find a lost iPhone', '101593')], steps: [
      ['Open icloud.com/find in any browser, or the Find My app on another device of yours or of your family group.', 'Άνοιξε το icloud.com/find σε οποιοδήποτε πρόγραμμα περιήγησης, ή την εφαρμογή Εύρεση σε άλλη δική σου συσκευή ή κάποιου από την οικογενειακή σου ομάδα.'],
      ['Choose the iPhone. If it is near you, let it play a sound.', 'Διάλεξε το iPhone. Αν είναι κοντά σου, βάλ’ το να παίξει ήχο.'],
      ['If not, mark it as lost. That locks it, stops Apple Pay on it and can show a number to call.', 'Αν όχι, δήλωσέ το χαμένο. Έτσι κλειδώνει, σταματά το Apple Pay και μπορεί να δείχνει έναν αριθμό για να σε πάρουν.'],
      ['Stolen: tell your mobile company so that the line is closed, and the police.', 'Αν το έκλεψαν: πες το στην εταιρεία κινητής για να κλείσει η γραμμή, και στην αστυνομία.'],
      ['Do not remove it from your account. That would take away the lock that stops others from using it.', 'Μην το αφαιρέσεις από τον λογαριασμό σου. Θα έφευγε και το κλείδωμα που δεν αφήνει άλλους να το χρησιμοποιήσουν.'],
      ['It shows on the map only when it is on and online.', 'Φαίνεται στον χάρτη μόνο αν είναι ανοιχτό και έχει σύνδεση.']] },
    android: { t: ['A lost Android phone', 'Χαμένο κινητό Android'], go: [['google.com/android/find', 'https://www.google.com/android/find']], from: [GOOGLE('find a lost Android device', 'accounts/answer/6160491?hl=en')], steps: [
      ['Open google.com/android/find in any browser, or the Find Hub app on another phone, and sign in with your Google Account.', 'Άνοιξε το google.com/android/find σε οποιοδήποτε πρόγραμμα περιήγησης, ή την εφαρμογή Κέντρο εύρεσης σε άλλο κινητό, και μπες με τον Λογαριασμό σου Google.'],
      ['Play a sound: it rings for five minutes at full volume, also when it is on silent.', 'Αναπαραγωγή ήχου: χτυπάει πέντε λεπτά στη μέγιστη ένταση, ακόμη κι αν είναι στο αθόρυβο.'],
      ['If it is not near, mark it as lost. That locks it and can show a message and a number.', 'Αν δεν είναι κοντά, δήλωσέ το χαμένο. Έτσι κλειδώνει και μπορεί να δείχνει μήνυμα και αριθμό.'],
      ['Stolen: your mobile company can block the phone by its IMEI number.', 'Αν το έκλεψαν: η εταιρεία κινητής μπορεί να το μπλοκάρει από τον αριθμό IMEI.'],
      ['Erase it only as the last step. After that it no longer shows on the map.', 'Σβήσ’ το μόνο ως τελευταία λύση. Μετά δεν φαίνεται πια στον χάρτη.'],
      ['It has to be on, online and signed in, with Find Hub switched on.', 'Πρέπει να είναι ανοιχτό, με σύνδεση, συνδεδεμένο στον λογαριασμό σου και με ανοιχτό το Κέντρο εύρεσης.']] },
    phone: { t: ['A lost phone', 'Χαμένο κινητό'], go: [['iPhone, icloud.com/find', 'https://www.icloud.com/find'], ['Android, google.com/android/find', 'https://www.google.com/android/find']], from: [APPLE('find a lost iPhone', '101593'), GOOGLE('find a lost Android device', 'accounts/answer/6160491?hl=en')], steps: [
      ['Open the page of its maker in any browser and sign in: icloud.com/find for an iPhone, google.com/android/find for an Android phone.', 'Άνοιξε τη σελίδα εύρεσης σε οποιοδήποτε πρόγραμμα περιήγησης και συνδέσου: icloud.com/find για iPhone, google.com/android/find για Android.'],
      ['If it is near, let it ring.', 'Αν είναι κοντά, βάλ’ το να χτυπήσει.'],
      ['If not, mark it as lost. That locks it and can show a number to call.', 'Αν όχι, δήλωσέ το χαμένο. Έτσι κλειδώνει και μπορεί να δείχνει έναν αριθμό για να σε πάρουν.'],
      ['Stolen: tell your mobile company so that the line is closed, and the police.', 'Αν το έκλεψαν: πες το στην εταιρεία κινητής για να κλείσει η γραμμή, και στην αστυνομία.'],
      ['Erase it only as the last step.', 'Σβήσ’ το μόνο ως τελευταία λύση.']] } } },

  { has: ['pass ?codes?|passwords?|pin|code|κωδικ(?:ο|οσ|ου)|unavailable|disabled|locked(?: out)?|κλειδωσε|κλειδωμενο', 'forgot(?:ten)?|forget|don ?t (?:remember|know)|without|unlock|reset|unavailable|disabled|locked(?: out)?|ξεχασα|δεν θυμαμαι|ξεκλειδωσω|ξεκλειδωμα|χωρισ|κλειδωσε|κλειδωμενο'], may: 'screen|οθονησ', on: {
    iphone: { t: ['Forgotten iPhone passcode', 'Ξέχασα τον κωδικό του iPhone'], from: [APPLE('forgotten passcode', '118430')], steps: [
      ['Without the passcode it can only be erased and set up again. A backup, if you have one, brings your things back.', 'Χωρίς τον κωδικό μπορεί μόνο να σβηστεί και να στηθεί από την αρχή. Αν έχεις αντίγραφο, τα πράγματά σου γυρίζουν από εκεί.'],
      ['Turn it off, and have a computer and the cable ready.', 'Σβήσε το κινητό και έχε έτοιμο υπολογιστή και καλώδιο.'],
      ['Hold the side button (iPhone 7: volume down, 6s and older: Home button) while you connect the cable, until a picture of a computer shows.', 'Κράτα πατημένο το πλαϊνό κουμπί (iPhone 7: μείωση έντασης, 6s και παλιότερα: κουμπί Home) καθώς βάζεις το καλώδιο, μέχρι να φανεί η εικόνα ενός υπολογιστή.'],
      ['On a Mac choose it in the Finder, on Windows in the Apple Devices app, and press Restore.', 'Σε Mac διάλεξέ το στο Finder, σε Windows στην εφαρμογή Apple Devices, και πάτα Επαναφορά (Restore).'],
      ['Set it up again. It asks for your Apple Account.', 'Στήσ’ το ξανά. Θα ζητήσει τον Λογαριασμό σου Apple.']] } } },

  { has: ['frozen|froze|freez(?:e|es|ing)|stuck|not responding|unresponsive|black screen|hard reset|force (?:re ?start|reboot)|παγωσε|παγωνει|παγωμενο|κολλησε|κολλημενο|κολλαει|δεν ανταποκρινεται|μαυρη οθονη|εξαναγκασμενη επανεκκινηση'], may: 'screen|apple logo|re ?start|reboot|οθονη|συνεχεια|ξαφνικα|μαυρη|επανεκκινηση', on: {
    iphone: { t: ['An iPhone that does not respond', 'iPhone που δεν ανταποκρίνεται'], from: [APPLE('restart an unresponsive iPhone', '116940')], steps: [
      ['iPhone 8 and later: press and let go volume up, press and let go volume down, then hold the side button until the Apple logo shows. It can take more than ten seconds.', 'iPhone 8 και νεότερα: πάτα και άφησε την αύξηση έντασης, πάτα και άφησε τη μείωση, και μετά κράτα το πλαϊνό κουμπί μέχρι να φανεί το σήμα της Apple. Μπορεί να πάρει πάνω από δέκα δευτερόλεπτα.'],
      ['iPhone 7: hold the side button and volume down together. 6s and older: the Home button and the side or top button.', 'iPhone 7: κράτα μαζί το πλαϊνό κουμπί και τη μείωση έντασης. 6s και παλιότερα: το κουμπί Home και το πλαϊνό ή το επάνω.'],
      ['If nothing happens, charge it for an hour and try again.', 'Αν δεν γίνει τίποτα, φόρτισέ το μία ώρα και δοκίμασε ξανά.']], list: true },
    android: ANDROID_FROZEN,
    phone: { list: true, t: ['A phone that does not respond', 'Κινητό που δεν ανταποκρίνεται'], from: [APPLE('restart an unresponsive iPhone', '116940'), GOOGLE('an Android device that freezes', 'android/answer/7664998?hl=en')], steps: [
      ['Android: hold the power button for about 60 seconds.', 'Android: κράτα πατημένο το κουμπί λειτουργίας περίπου 60 δευτερόλεπτα.'],
      ['iPhone 8 and later: press and let go volume up, then volume down, then hold the side button until the Apple logo shows.', 'iPhone 8 και νεότερα: πάτα και άφησε την αύξηση έντασης, μετά τη μείωση, και κράτα το πλαϊνό κουμπί μέχρι να φανεί το σήμα της Apple.']] } } },
  { has: ['(?:re ?start|reboot)(?:ing)?|soft reset|επανεκκινηση|επανεκκινησω|ρισταρτ'], on: {
    iphone: { t: ['Restarting an iPhone', 'Επανεκκίνηση iPhone'], from: [APPLE('restart your iPhone', '118259'), APPLE('if it does not respond', '116940')], steps: [
      ['Hold the side button and a volume button until the slider shows. On one with a Home button hold only the side button.', 'Κράτα πατημένα το πλαϊνό κουμπί και ένα κουμπί έντασης μέχρι να φανεί η μπάρα. Σε όσα έχουν κουμπί Home, μόνο το πλαϊνό.'],
      ['Drag the slider and wait 30 seconds.', 'Σύρε την μπάρα και περίμενε 30 δευτερόλεπτα.'],
      ['Hold the side button until the Apple logo shows.', 'Κράτα το πλαϊνό κουμπί μέχρι να φανεί το σήμα της Apple.'],
      ['If the slider does not come (iPhone 8 and later): press and let go volume up, then volume down, then hold the side button until the logo shows.', 'Αν δεν βγαίνει η μπάρα (iPhone 8 και νεότερα): πάτα και άφησε την αύξηση έντασης, μετά τη μείωση, και κράτα το πλαϊνό μέχρι να φανεί το σήμα.']] },
    android: ANDROID_FROZEN } },
  { has: ['turn(?:ing)? off|shut(?:ting)? (?:down|off)|switch(?:ing)? off|power(?:ing)? off|κλεισω|κλεινω|κλεινει|σβησω|σβηνω|σβηνει|απενεργοποιηση|απενεργοποιησω'], on: {
    iphone: { t: ['Turning an iPhone off', 'Κλείσιμο iPhone'], from: [APPLE('restart your iPhone', '118259')], steps: [
      ['Hold the side button and a volume button until the slider shows. On one with a Home button hold only the side button.', 'Κράτα πατημένα το πλαϊνό κουμπί και ένα κουμπί έντασης μέχρι να φανεί η μπάρα. Σε όσα έχουν κουμπί Home, μόνο το πλαϊνό.'],
      ['Drag the slider. It takes about 30 seconds.', 'Σύρε την μπάρα. Θέλει περίπου 30 δευτερόλεπτα.'],
      ['To turn it on again hold the side button until the Apple logo shows.', 'Για να ανοίξει ξανά κράτα το πλαϊνό κουμπί μέχρι να φανεί το σήμα της Apple.']] } } },

  { has: ['(?:un)?block(?:ing)?|stop(?:ping)?|(?:ξε)?μπλοκαρ(?:ω|εισ|ισμα|ουμε)|αποκλεισμοσ|αποκλεισω|αποκλειω|φραγη|σταματησω|μπλοκ', '(?:phone )?numbers?|someone|somebody|callers?|(?:spam |unwanted |robo ?)?calls?|contacts?|αριθμ(?:ο|οσ|ου|ουσ)(?: τηλεφων(?:ου|ων))?|καποιον|(?:ανεπιθυμητεσ )?κλησ(?:η|εισ|εων)|επαφ(?:η|ησ|εσ)'], may: 'spam|unwanted|unknown|αγνωστ(?:ο|οσ|ουσ|εσ)', none: 'phone', on: {
    iphone: { t: ['Blocking a number on an iPhone', 'Μπλοκάρισμα αριθμού στο iPhone'], from: [APPLE('block numbers and contacts', '111104')], steps: [
      ['In the Phone app open Recents and touch the number, or the info button next to it.', 'Στην εφαρμογή Τηλέφωνο άνοιξε τις πρόσφατες κλήσεις και πάτα τον αριθμό, ή το κουμπί πληροφοριών δίπλα του.'],
      ['Go to the bottom and choose Block Caller. In Messages it is behind the name at the top.', 'Πήγαινε στο τέλος και διάλεξε να μπλοκαριστεί. Στα Μηνύματα θα το βρεις πατώντας το όνομα επάνω.'],
      ['The other side is not told. A voicemail can still come, without a notice.', 'Ο άλλος δεν ειδοποιείται. Μπορεί ακόμη να αφήσει μήνυμα στον τηλεφωνητή, χωρίς να ειδοποιηθείς.'],
      ['To undo it (iOS 26): Settings, Privacy & Security, Blocked Contacts.', 'Για αναίρεση (iOS 26): Ρυθμίσεις, Απόρρητο και ασφάλεια, και η λίστα με τις αποκλεισμένες επαφές.']] },
    android: { t: ['Blocking a number on Android', 'Μπλοκάρισμα αριθμού σε Android'], from: [GOOGLE('block a phone number', 'phoneapp/answer/6325463?hl=en')], steps: [
      ['In the Phone app open the call history and touch a call from that number.', 'Στην εφαρμογή Τηλέφωνο άνοιξε το ιστορικό κλήσεων και πάτα μια κλήση από αυτόν τον αριθμό.'],
      ['Choose Block / report spam. Its calls are declined from now on.', 'Διάλεξε αποκλεισμό και αναφορά ως ανεπιθύμητο. Από εδώ και πέρα οι κλήσεις του απορρίπτονται.'],
      ['Settings of the same app, Blocked numbers: there you undo it, and block callers who hide their number.', 'Στις ρυθμίσεις της ίδιας εφαρμογής, στους αποκλεισμένους αριθμούς, το αναιρείς και μπλοκάρεις όσους κρύβουν τον αριθμό τους.'], MAKER] },
    phone: { list: true, t: ['Blocking a number', 'Μπλοκάρισμα αριθμού'], from: [APPLE('block numbers and contacts', '111104'), GOOGLE('block a phone number', 'phoneapp/answer/6325463?hl=en')], steps: [
      ['iPhone: Phone app, Recents, touch the number, and Block Caller at the bottom.', 'iPhone: εφαρμογή Τηλέφωνο, πρόσφατες κλήσεις, πάτα τον αριθμό και διάλεξε στο τέλος να μπλοκαριστεί.'],
      ['Android: Phone app, call history, touch the call, and Block / report spam.', 'Android: εφαρμογή Τηλέφωνο, ιστορικό κλήσεων, πάτα την κλήση και διάλεξε αποκλεισμό.'], MAKER] } } },

  { has: ['updat(?:e|es|ing)|ενημερωσ(?:η|ω|εισ)|ενημερωνω|αναβαθμισ(?:η|ω)|αναβαθμιζω'], may: 'software|system|version|latest|newest|new|app|λογισμικ(?:ο|ου)|συστημα(?:τοσ)?|τελευταια|εκδοση', on: {
    iphone: { t: ['Updating an iPhone', 'Ενημέρωση του iPhone'], from: [APPLE('update your iPhone', '118575')], steps: [
      ['Make a backup, plug it in and connect to Wi-Fi.', 'Κράτα αντίγραφο, βάλ’ το στο ρεύμα και σύνδεσέ το στο Wi-Fi.'],
      ['Settings, General, Software Update.', 'Ρυθμίσεις, Γενικά, Ενημέρωση λογισμικού.'],
      ['Download and Install, and follow the screen.', 'Διάλεξε λήψη και εγκατάσταση και ακολούθησε την οθόνη.'],
      ['With Automatic Updates, on the same page, it does this at night while it charges.', 'Με τις αυτόματες ενημερώσεις, στην ίδια σελίδα, το κάνει μόνο του τη νύχτα ενώ φορτίζει.']] },
    android: { t: ['Updating Android', 'Ενημέρωση του Android'], from: [GOOGLE('update your Android version', 'android/answer/7680439?hl=en')], steps: [
      ['Connect to Wi-Fi and charge it to at least 75%.', 'Σύνδεσέ το στο Wi-Fi και φόρτισέ το τουλάχιστον στο 75%.'],
      ['Settings, System, Software updates.', 'Ρυθμίσεις, Σύστημα, Ενημερώσεις λογισμικού.'],
      ['Which version you have: Settings, About phone, Android version.', 'Ποια έκδοση έχεις: Ρυθμίσεις, Σχετικά με το τηλέφωνο, Έκδοση Android.'], MAKER] },
    phone: { list: true, t: ['Updating a phone', 'Ενημέρωση κινητού'], from: [APPLE('update your iPhone', '118575'), GOOGLE('update your Android version', 'android/answer/7680439?hl=en')], steps: [
      ['iPhone: Settings, General, Software Update.', 'iPhone: Ρυθμίσεις, Γενικά, Ενημέρωση λογισμικού.'], ['Android: Settings, System, Software updates.', 'Android: Ρυθμίσεις, Σύστημα, Ενημερώσεις λογισμικού.'],
      ['On Wi-Fi, charged, and after a backup.', 'Με Wi-Fi, φορτισμένο και αφού κρατήσεις αντίγραφο.'], MAKER] } } },

  { has: ['back(?:ing)? ?up|backup|αντιγραφ(?:ο|α) ασφαλειασ|εφεδρικ(?:ο|ου) αντιγραφ(?:ο|ου)|μπακαπ'], may: 'icloud|data|now', on: {
    iphone: { t: ['Backing up an iPhone', 'Εφεδρικό αντίγραφο του iPhone'], from: [APPLE('back up with iCloud', '108366')], steps: [
      ['Connect to Wi-Fi.', 'Σύνδεσέ το στο Wi-Fi.'], ['Settings, your name, iCloud, iCloud Backup.', 'Ρυθμίσεις, το όνομά σου, iCloud, και εκεί το εφεδρικό αντίγραφο.'],
      ['Back Up Now, and stay on Wi-Fi until it is done.', 'Ξεκίνα το αντίγραφο τώρα και μείνε στο Wi-Fi μέχρι να τελειώσει.'],
      ['With the switch on the same page on, it does this by itself while it charges, locked and on Wi-Fi.', 'Με ανοιχτό τον διακόπτη στην ίδια σελίδα το κάνει μόνο του όταν φορτίζει, κλειδωμένο και με Wi-Fi.']] } } },

  { has: ['factory (?:data )?(?:reset|settings|restore)|erase|wipe|reset|format|επαναφορα(?: εργοστασιακων ρυθμισεων| στισ εργοστασιακεσ ρυθμισεισ)?|εργοστασιακ(?:εσ|ων) ρυθμισ(?:εισ|εων)|φορματ(?:αρω|αρισμα)?|ρισετ'], may: 'everything|all|data|before|sell(?:ing)?|settings|εργοστασιακεσ|ρυθμισεισ|πριν|πουλησω|πουλαω|πωληση', none: ['phone', /factory|εργοστασιακ/], on: {
    iphone: { t: ['Erasing an iPhone', 'Επαναφορά iPhone στις εργοστασιακές ρυθμίσεις'], from: [APPLE('erase an iPhone', '109511')], steps: [ERASES,
      ['Settings, General, Transfer or Reset iPhone.', 'Ρυθμίσεις, Γενικά, Μεταφορά ή επαναφορά iPhone.'],
      ['Erase All Content and Settings. It asks for the passcode and for the password of your Apple Account, so that the lock goes away too.', 'Διάλεξε τη διαγραφή όλου του περιεχομένου και των ρυθμίσεων. Ζητάει τον κωδικό του κινητού και του Λογαριασμού Apple, για να φύγει και το κλείδωμα.']] },
    android: { t: ['Factory reset on Android', 'Εργοστασιακές ρυθμίσεις σε Android'], from: [GOOGLE('reset to factory settings', 'android/answer/6088915?hl=en')], steps: [ERASES,
      ['Know the Google Account on it and its password. You need them to sign in afterwards.', 'Να ξέρεις τον Λογαριασμό Google που έχει και τον κωδικό του. Θα τα χρειαστείς για να μπεις ξανά.'],
      ['Charge it to 70% at least and connect it to Wi-Fi. It can take an hour.', 'Φόρτισέ το τουλάχιστον στο 70% και σύνδεσέ το στο Wi-Fi. Μπορεί να πάρει μία ώρα.'],
      ['Open the Settings and search for "factory reset", because every maker has it in another place.', 'Άνοιξε τις Ρυθμίσεις και ψάξε «επαναφορά εργοστασιακών», γιατί κάθε εταιρεία το έχει αλλού.']] },
    windows: { t: ['Resetting a Windows 11 PC', 'Επαναφορά υπολογιστή με Windows 11'], from: [WINDOWS('reset your PC', 'experience/backup-recovery/reset-your-pc')], steps: [
      ['Copy your files somewhere else and keep your BitLocker key at hand.', 'Αντέγραψε αλλού τα αρχεία σου και έχε πρόχειρο το κλειδί του BitLocker.'],
      ['Settings, System, Recovery, Reset PC.', 'Ρυθμίσεις, Σύστημα, Ανάκτηση (Recovery), Επαναφορά υπολογιστή (Reset PC).'],
      ['Keep my files removes the apps and the settings. Remove everything removes it all.', 'Αν κρατήσεις τα αρχεία, φεύγουν οι εφαρμογές και οι ρυθμίσεις. Αλλιώς φεύγουν όλα.'],
      ['If you sell it: remove everything, with Clean data switched on.', 'Αν τον πουλήσεις: διαγραφή όλων, με ανοιχτό τον καθαρισμό δεδομένων (Clean data).'],
      ['The screen can stay black for up to 15 minutes. Do not switch it off.', 'Η οθόνη μπορεί να μείνει μαύρη έως 15 λεπτά. Μην τον σβήσεις.']] },
    phone: { t: ['Back to factory settings', 'Επαναφορά εργοστασιακών ρυθμίσεων'], from: [APPLE('erase an iPhone', '109511'), GOOGLE('reset to factory settings', 'android/answer/6088915?hl=en')], steps: [ERASES,
      ['Know the Apple or Google account on it and its password.', 'Να ξέρεις τον λογαριασμό Apple ή Google που έχει και τον κωδικό του.'],
      ['iPhone: Settings, General, Transfer or Reset iPhone, Erase All Content and Settings.', 'iPhone: Ρυθμίσεις, Γενικά, Μεταφορά ή επαναφορά iPhone, και διαγραφή όλου του περιεχομένου και των ρυθμίσεων.'],
      ['Android: open the Settings and search for "factory reset". It can take an hour.', 'Android: άνοιξε τις Ρυθμίσεις και ψάξε «επαναφορά εργοστασιακών». Μπορεί να πάρει μία ώρα.']] } } },

  { has: ['transfer(?:ring)?|mov(?:e|ing)|copy(?:ing)?|switch(?:ing)?|migrat(?:e|ing)|set(?:ting)? ?up|μεταφορα|μεταφερω|μεταφερουμε|περασω|περναω|στησω', 'new|old|data|everything|contacts|photos|δεδομεν(?:α|ων)|νεο|καινουρ(?:ιο|γιο)|παλιο|επαφ(?:εσ|ων)|φωτογραφι(?:εσ|ων)|ολα'], may: 'another|αλλο|αλλαγη|all|stuff|new|data|νεο|δεδομενα', on: {
    iphone: { t: ['To a new iPhone', 'Μεταφορά σε νέο iPhone'], from: [APPLE('move to a new iPhone', '102659')], steps: [
      ['Turn the new one on and hold it near the old one, with Wi-Fi and Bluetooth on.', 'Άνοιξε το καινούριο και κράτα το κοντά στο παλιό, με ανοιχτά Wi-Fi και Bluetooth.'],
      ['The old one asks whether you want to set up a new iPhone. Follow both screens.', 'Το παλιό ρωτάει αν θέλεις να στήσεις νέο iPhone. Ακολούθησε τις δύο οθόνες.'],
      ['Choose to copy directly from the old one, or from iCloud.', 'Διάλεξε αντιγραφή κατευθείαν από το παλιό ή από το iCloud.'],
      ['Leave them next to each other, on power, until it is done.', 'Άφησέ τα δίπλα δίπλα, στο ρεύμα, μέχρι να τελειώσει.']] },
    android: { t: ['To a new Android phone', 'Μεταφορά σε νέο κινητό Android'], from: [GOOGLE('switch to a new Android phone', 'android/answer/13761358?hl=en')], steps: [
      ['Turn the new one on and follow the setup. It offers to copy from your old phone.', 'Άνοιξε το καινούριο και ακολούθησε τις οδηγίες. Προτείνει να αντιγράψει από το παλιό.'],
      ['Connect the two with a cable, which Google recommends, or go on without one.', 'Σύνδεσε τα δύο με καλώδιο, όπως προτείνει η Google, ή συνέχισε χωρίς.'],
      ['Choose what comes along: apps, contacts, photos, messages.', 'Διάλεξε τι θα έρθει: εφαρμογές, επαφές, φωτογραφίες, μηνύματα.'],
      ['Downloads such as PDFs, and apps that are not from the Play Store, stay behind. Copy those yourself.', 'Οι λήψεις, όπως τα PDF, και οι εφαρμογές εκτός Play Store μένουν πίσω. Αυτά αντίγραψέ τα εσύ.']] },
    phone: { list: true, t: ['To a new phone', 'Μεταφορά σε νέο κινητό'], from: [APPLE('move to a new iPhone', '102659'), GOOGLE('switch to a new Android phone', 'android/answer/13761358?hl=en')], steps: [
      ['iPhone to iPhone: hold the new one near the old one, with Wi-Fi and Bluetooth on, and follow both screens.', 'Από iPhone σε iPhone: κράτα το καινούριο κοντά στο παλιό, με ανοιχτά Wi-Fi και Bluetooth, και ακολούθησε τις δύο οθόνες.'],
      ['Android to Android: turn the new one on, follow the setup and connect the two with a cable when it offers to copy.', 'Από Android σε Android: άνοιξε το καινούριο, ακολούθησε τις οδηγίες και σύνδεσε τα δύο με καλώδιο όταν προτείνει αντιγραφή.'],
      ['Leave both on power until it is done.', 'Άφησε και τα δύο στο ρεύμα μέχρι να τελειώσει.']] } } },

  { has: ['(?:screen ?)?record(?:ing|er)?|εγγραφη|καταγραφη|βιντεοσκοπηση|καταγρα(?:ψ|φ)ω|γρα(?:ψ|φ)ω|ρεκορντ', '(?:screen ?)(?:record(?:ing|er)?)?|οθον(?:η|ησ)'], may: 'video|sound|audio|βιντεο|ηχο', none: 'phone', on: {
    iphone: { t: ['Recording the screen of an iPhone', 'Εγγραφή οθόνης στο iPhone'], from: [['Apple, screen recording', 'https://support.apple.com/en-ca/guide/iphone/iph52f6e1987/ios']], steps: [
      ['Swipe down from the top right corner to open the Control Centre.', 'Σύρε από την πάνω δεξιά γωνία προς τα κάτω για το Κέντρο ελέγχου.'],
      ['Touch the round button of the screen recording. It starts after three seconds. If it is not there, add it to the controls.', 'Πάτα το στρογγυλό κουμπί της εγγραφής οθόνης. Ξεκινάει μετά από τρία δευτερόλεπτα. Αν λείπει, πρόσθεσέ το στα κουμπιά.'],
      ['For your voice too, hold that button and switch the microphone on.', 'Για να ακούγεται και η φωνή σου, κράτα πατημένο το ίδιο κουμπί και άνοιξε το μικρόφωνο.'],
      ['Touch the red sign at the top to stop. The video is in Photos.', 'Για τέλος πάτα το κόκκινο σημάδι επάνω. Το βίντεο είναι στις Φωτογραφίες.']] },
    android: { t: ['Recording the screen on Android', 'Εγγραφή οθόνης σε Android'], from: [GOOGLE('record your screen', 'android/answer/9075928?hl=en')], steps: [
      ['Swipe down twice from the top.', 'Σύρε δύο φορές από επάνω προς τα κάτω.'],
      ['Touch Screen record. If it is not there, swipe right or add it with Edit.', 'Πάτα την εγγραφή οθόνης. Αν λείπει, σύρε προς τα δεξιά ή πρόσθεσέ την από την επεξεργασία.'],
      ['Choose what to record, with sound or without, and start.', 'Διάλεξε τι θα γραφτεί, με ήχο ή χωρίς, και ξεκίνα.'],
      ['To stop, swipe down and touch the notice of the recorder. The video is in Photos.', 'Για τέλος σύρε προς τα κάτω και πάτα την ειδοποίηση της εγγραφής. Το βίντεο είναι στις Φωτογραφίες.'], MAKER] },
    phone: { list: true, t: ['Recording the screen of a phone', 'Εγγραφή οθόνης στο κινητό'], from: [['Apple, screen recording', 'https://support.apple.com/en-ca/guide/iphone/iph52f6e1987/ios'], GOOGLE('record your screen', 'android/answer/9075928?hl=en')], steps: [
      ['iPhone: swipe down from the top right corner and touch the round button of the screen recording.', 'iPhone: σύρε από την πάνω δεξιά γωνία προς τα κάτω και πάτα το στρογγυλό κουμπί της εγγραφής οθόνης.'],
      ['Android: swipe down twice from the top and touch Screen record.', 'Android: σύρε δύο φορές από επάνω προς τα κάτω και πάτα την εγγραφή οθόνης.'],
      ['The video goes to Photos.', 'Το βίντεο πάει στις Φωτογραφίες.']] } } },

  { has: ['scan(?:ning|ner)?|σαρωση|σαρωσω|σκαναρ(?:ω|ισμα|ουμε)|σκαν', 'documents?|papers?|pages?|pdf|εγγραφ(?:ο|α|ου|ων)|χαρτι(?:α)?|σελιδ(?:α|εσ)'], may: 'notes|camera|pdf|καμερα', on: {
    iphone: { t: ['Scanning a paper with an iPhone', 'Σάρωση εγγράφου με το iPhone'], from: [['Apple, scan documents in Notes', 'https://support.apple.com/en-gb/guide/iphone/iph653f28965/ios']], steps: [
      ['Open a note in the Notes app.', 'Άνοιξε μια σημείωση στην εφαρμογή Σημειώσεις.'],
      ['Touch the paper clip and choose to scan documents.', 'Πάτα τον συνδετήρα και διάλεξε σάρωση εγγράφων.'],
      ['Hold the iPhone still over the page. It takes the picture by itself.', 'Κράτα το iPhone σταθερό πάνω από τη σελίδα. Βγάζει μόνο του τη φωτογραφία.'],
      ['Go on with the next pages and touch Done. The note keeps them as one PDF.', 'Συνέχισε με τις επόμενες σελίδες και τελείωσε. Η σημείωση τις κρατάει ως ένα PDF.']] } } },

  { has: ['scan(?:ning|ner)?|read(?:ing)?|σαρωση|σαρωσω|σκαναρ(?:ω|ισμα|ουμε)|διαβασω|διαβαζω', 'qr(?: ?(?:codes?|κωδικ(?:ο|οσ|ου|οι|ουσ)))?|κωδικ(?:ο|οσ|ου|οι|ουσ) qr'], may: 'camera|code|καμερα', none: 'phone', on: {
    iphone: { t: ['Scanning a QR code with an iPhone', 'Σάρωση κωδικού QR με το iPhone'], from: [['Apple, scan a QR code', 'https://support.apple.com/en-my/guide/iphone/iphe8bda8762/ios']], steps: [
      ['Open the Camera and point it at the code, so that all of it is in the picture. No photo is needed.', 'Άνοιξε την Κάμερα και στρέψε την στον κωδικό, ώστε να φαίνεται ολόκληρος. Δεν χρειάζεται φωτογραφία.'],
      ['Touch the link that shows at the bottom.', 'Πάτα τον σύνδεσμο που εμφανίζεται κάτω.'], ['Look at the address before you open it.', 'Κοίτα τη διεύθυνση πριν την ανοίξεις.']] },
    phone: { t: ['Scanning a QR code', 'Σάρωση κωδικού QR'], from: [['Apple, scan a QR code', 'https://support.apple.com/en-my/guide/iphone/iphe8bda8762/ios'], GOOGLE('scan QR codes with a Pixel', 'pixelphone/answer/16561572?hl=en')], steps: [
      ['Open the camera of the phone and point it at the code, so that all of it is in the picture. No photo is needed.', 'Άνοιξε την κάμερα του κινητού και στρέψε την στον κωδικό, ώστε να φαίνεται ολόκληρος. Δεν χρειάζεται φωτογραφία.'],
      ['Touch the link that shows.', 'Πάτα τον σύνδεσμο που εμφανίζεται.'],
      ['If nothing shows on an Android phone, swipe down from the top and touch Scan QR code.', 'Αν σε Android δεν φανεί τίποτα, σύρε από επάνω προς τα κάτω και πάτα τη σάρωση κωδικού QR.'],
      ['Look at the address before you open it.', 'Κοίτα τη διεύθυνση πριν την ανοίξεις.']] } } },

  { has: ['wi ?fi|ασυρματου', 'pass ?words?|passcodes?|key|κωδικ(?:ο|οσ|ου)'], may: 'find|see|show|view|share|sharing|forgot(?:ten)?|forget|lost|check|saved|know|network|home|ξεχασα|βρω|βλεπω|δω|μοιραστω|δωσω|δινω|ποιοσ|αποθηκευμεν(?:ο|οσ|ουσ)|δικτυου|σπιτιου|11', none: 'phone', on: {
    iphone: { t: ['The Wi-Fi password on an iPhone', 'Ο κωδικός του Wi-Fi στο iPhone'], from: [APPLE('find your Wi-Fi password', '104961')], steps: [
      ['Settings, Wi-Fi, and the round info button next to the network.', 'Ρυθμίσεις, Wi-Fi, και το στρογγυλό κουμπί πληροφοριών δίπλα στο δίκτυο.'],
      ['Touch the password. It shows after your face, your finger or your passcode, and you can copy it.', 'Πάτα τον κωδικό. Φαίνεται αφού βάλεις πρόσωπο, δάχτυλο ή κωδικό, και αντιγράφεται.'],
      ['For a network of the past: Settings, Wi-Fi, Edit. It needs iOS 16 or later.', 'Για παλιότερο δίκτυο: Ρυθμίσεις, Wi-Fi, επεξεργασία. Θέλει iOS 16 ή νεότερο.']] },
    windows: { t: ['The Wi-Fi password on Windows 11', 'Ο κωδικός του Wi-Fi στα Windows 11'], from: [WINDOWS('find your Wi-Fi password', 'find-your-wi-fi-network-password-in-windows-2ec74b2e-d9ec-ade1-cc9b-bef1429cb678')], steps: [
      ['Start, Settings, Network & internet, Wi-Fi.', 'Έναρξη, Ρυθμίσεις, Δίκτυο και internet, Wi-Fi.'],
      ['Open the properties of your network and touch Show next to the security key.', 'Άνοιξε τις ιδιότητες του δικτύου σου και πάτα εμφάνιση δίπλα στο κλειδί ασφαλείας.'],
      ['Networks of the past are under Manage known networks.', 'Τα παλιότερα δίκτυα είναι στη διαχείριση γνωστών δικτύων.']] },
    phone: { list: true, t: ['Your Wi-Fi password', 'Ο κωδικός του Wi-Fi σου'], from: [APPLE('find your Wi-Fi password', '104961'), WINDOWS('find your Wi-Fi password', 'find-your-wi-fi-network-password-in-windows-2ec74b2e-d9ec-ade1-cc9b-bef1429cb678')], steps: [
      ['iPhone: Settings, Wi-Fi, the round info button next to the network, and touch the password.', 'iPhone: Ρυθμίσεις, Wi-Fi, το στρογγυλό κουμπί πληροφοριών δίπλα στο δίκτυο, και πάτα τον κωδικό.'],
      ['Windows 11: Settings, Network & internet, Wi-Fi, the properties of your network, and Show next to the security key.', 'Windows 11: Ρυθμίσεις, Δίκτυο και internet, Wi-Fi, ιδιότητες του δικτύου, και εμφάνιση δίπλα στο κλειδί ασφαλείας.'],
      ['If you never changed it, it is also on the label of the router.', 'Αν δεν τον άλλαξες ποτέ, τον γράφει και η ετικέτα του ρούτερ.']] } } },

  { has: ['turn(?:ing)? off|disable|stop|remove|switch(?:ing)? off|get rid|απενεργοποιησ(?:η|ω)|κλεισω|κλεινω|βγαλω|σταματησω', 'auto ?correct(?:ion)?|predictive(?: text)?|αυτοματη(?:σ)? διορθωση(?:σ)?|αυτοδιορθωση(?:σ)?|προβλεψη(?:σ)? κειμενου'], may: 'keyboard|πληκτρολογιο', none: 'iphone', on: {
    iphone: { t: ['Autocorrect off on an iPhone', 'Αυτόματη διόρθωση στο iPhone'], from: [APPLE('Auto-Correction', '104995')], steps: [
      ['Settings, General, Keyboard.', 'Ρυθμίσεις, Γενικά, Πληκτρολόγιο.'], ['Switch Auto-Correction off. The switch for the suggested words, Predictive Text, is on the same page.', 'Κλείσε την αυτόματη διόρθωση. Στην ίδια σελίδα είναι και ο διακόπτης για τις προτεινόμενες λέξεις.']] } } },

  { has: ['clear(?:ing)?|delet(?:e|ing)|empty|remov(?:e|ing)|clean(?:ing)?|διαγραφη|διαγραψω|διαγραφω|σβησω|σβηνω|καθαρισ(?:μα|ω)|καθαριζω|αδειασω|αδειαζω', 'cache|cookies?|browsing data|κρυφη(?:σ)? μνημη(?:σ)?|δεδομεν(?:α|ων) περιηγησησ'], may: 'cookies?|cache|(?:web )?browser', none: 'chrome', on: {
    chrome: { t: ['Clearing the cache in Chrome', 'Καθάρισμα της κρυφής μνήμης στο Chrome'], from: [GOOGLE('clear cache and cookies', 'accounts/answer/32050?hl=en&co=GENIE.Platform%3DDesktop')], steps: [
      ['The three dots at the top right, Delete browsing data.', 'Οι τρεις τελείες πάνω δεξιά, Διαγραφή δεδομένων περιήγησης.'], ['Choose a time. All time takes everything.', 'Διάλεξε χρονικό διάστημα. Το «Από την αρχή» τα παίρνει όλα.'],
      ['Tick cookies, cached images and files, and press Delete data.', 'Τσέκαρε cookie και αποθηκευμένες εικόνες και αρχεία, και πάτα Διαγραφή δεδομένων.'],
      ['Without its cookies a site asks you to sign in again. Pages can be slower the first time.', 'Χωρίς τα cookie οι σελίδες σού ζητάνε να συνδεθείς ξανά. Την πρώτη φορά μπορεί να ανοίγουν πιο αργά.']] } } },
  { has: ['clear(?:ing)?|delet(?:e|ing)|eras(?:e|ing)|remov(?:e|ing)|διαγραφη|διαγραψω|διαγραφω|σβησω|σβηνω|καθαρισ(?:μα|ω)', '(?:browser |browsing |internet |web )?history|ιστορικ(?:ο|ου)(?: περιηγησησ)?'], may: 'browsing|browser|internet', none: 'chrome', on: {
    chrome: { t: ['Deleting the history in Chrome', 'Διαγραφή ιστορικού στο Chrome'], from: [GOOGLE('delete your Chrome history', 'chrome/answer/95589?hl=en&co=GENIE.Platform%3DDesktop')], steps: [
      ['The three dots at the top right, Delete browsing data.', 'Οι τρεις τελείες πάνω δεξιά, Διαγραφή δεδομένων περιήγησης.'], ['Choose a time, tick the browsing history and press Delete data.', 'Διάλεξε χρονικό διάστημα, τσέκαρε το ιστορικό περιήγησης και πάτα Διαγραφή δεδομένων.'],
      ['For a few pages only: three dots, History, tick them and delete.', 'Για λίγες μόνο σελίδες: τρεις τελείες, Ιστορικό, τσέκαρέ τες και σβήσ’ τες.'],
      ['If Chrome keeps your devices in step, it goes from the others too.', 'Αν το Chrome συγχρονίζει τις συσκευές σου, φεύγει και από τις άλλες.']] } } },
  { has: ['chang(?:e|ing)|set(?:ting)?|make|switch|αλλαγη|αλλαξω|αλλαζω|ορισω|κανω', 'default (?:web )?browser|προεπιλεγμεν(?:ο|ου) (?:browser|προγραμμα(?:τοσ)? περιηγησησ)'], may: 'chrome|google|firefox|edge|brave|opera', none: 'windows', on: {
    windows: { t: ['Default browser on Windows 11', 'Προεπιλεγμένο πρόγραμμα περιήγησης στα Windows 11'], from: [WINDOWS('change default apps', 'apps/change-default-apps-in-windows')], steps: [
      ['Settings, Apps, Default apps.', 'Ρυθμίσεις, Εφαρμογές, Προεπιλεγμένες εφαρμογές.'], ['Choose the browser you want.', 'Διάλεξε το πρόγραμμα που θέλεις.'], ['Press Set default at the top.', 'Πάτα επάνω το κουμπί που το ορίζει ως προεπιλογή.']] } } },
];

/** Accounts, services and earphones: the same rule, with a name in the place of the device. */
const NAMES = {
  google: 'gmail|google(?: mail)?', microsoft: 'microsoft|outlook|hotmail|windows live', apple: 'apple(?: id)?|icloud', facebook: 'facebook|fb', instagram: 'instagram|insta|ig', whatsapp: 'whats ?app',
  airpods: 'air ?pods?(?: ?(?:pro|max|\\d))*', netflix: 'netflix', spotify: 'spotify', prime: 'amazon prime(?: video)?|prime(?: video)?|amazon', disney: 'disney(?: ?plus)?', youtube: 'youtube(?: premium| music)*|yt premium', store: 'apple(?: (?:music|tv(?: plus)?|one|arcade|news))?|icloud(?: storage)?|app(?: ?store)?|apps|i ?phones?|ipad|ios',
};
const PASS = 'pass ?words?|passcode|account|login|κωδικ(?:ο|οσ|ου)(?: προσβασησ)?|λογαριασμ(?:ο|οσ|ου)', GONE = 'delet(?:e|ing)|clos(?:e|ing)|deactivat(?:e|ing)|remov(?:e|ing)|disable|διαγραφη|διαγραψω|διαγραφω|σβησω|σβηνω|κλεισω|απενεργοποιησ(?:η|ω)', UNTIL = ['It works until the end of the time you have paid for.', 'Δουλεύει μέχρι το τέλος του διαστήματος που έχεις πληρώσει.'];
const ACCOUNTS = [
  { has: ['reset(?:ting)?|re ?start|επαναφορα|ρισετ|not working|don ?t work|won ?t (?:connect|pair|work)|not connecting|not pairing|δεν (?:συνδεονται|λειτουργουν|δουλευουν)'], may: 'iphone|bluetooth|εργοστασιακων ρυθμισεων', on: {
    airpods: { t: ['Resetting AirPods', 'Επαναφορά των AirPods'], from: [APPLE('reset your AirPods', '118531')], steps: [
      ['Both in the case, lid closed, for 30 seconds.', 'Και τα δύο στη θήκη, με κλειστό καπάκι, για 30 δευτερόλεπτα.'],
      ['On the iPhone: Settings, Bluetooth, the info button next to them, and forget this device.', 'Στο iPhone: Ρυθμίσεις, Bluetooth, το κουμπί πληροφοριών δίπλα τους, και κατάργηση της συσκευής.'],
      ['Open the lid and hold the button at the back for about 15 seconds, until the light flashes amber and then white.', 'Άνοιξε το καπάκι και κράτα το κουμπί πίσω περίπου 15 δευτερόλεπτα, μέχρι το φως να αναβοσβήσει πορτοκαλί και μετά λευκό.'],
      ['AirPods 4, 5 and Pro 3 have no button: tap the front of the case twice, again when it flashes white, and a third time when it flashes faster.', 'Τα AirPods 4, 5 και Pro 3 δεν έχουν κουμπί: χτύπα δύο φορές μπροστά στη θήκη, ξανά όταν αναβοσβήνει λευκό, και τρίτη φορά όταν αναβοσβήνει πιο γρήγορα.'],
      ['Hold the open case next to the iPhone and connect them again.', 'Κράτα την ανοιχτή θήκη δίπλα στο iPhone και σύνδεσέ τα ξανά.']] } } },
  { has: ['connect(?:ing)?|pair(?:ing)?|συνδεσω|συνδεση|συνδεω|συνδεονται'], may: 'iphone|bluetooth|phone|κινητο', on: {
    airpods: { t: ['Connecting AirPods to an iPhone', 'Σύνδεση των AirPods με iPhone'], from: [APPLE('connect your AirPods', '104989'), APPLE('AirPods with a Mac or another device', '108786')], steps: [
      ['Open the case, with the AirPods in it, next to the unlocked iPhone.', 'Άνοιξε τη θήκη, με τα AirPods μέσα, δίπλα στο ξεκλείδωτο iPhone.'],
      ['Touch Connect on the picture that comes up, and follow the screen.', 'Πάτα τη σύνδεση στην εικόνα που βγαίνει και ακολούθησε την οθόνη.'],
      ['If no picture comes: hold the button at the back until the light flashes white, and choose them in Settings, Bluetooth.', 'Αν δεν βγει εικόνα: κράτα το κουμπί πίσω μέχρι το φως να αναβοσβήσει λευκό, και διάλεξέ τα στις Ρυθμίσεις, Bluetooth.'],
      ['AirPods 4, 5 and Pro 3 have no button: tap the front of the case twice.', 'Τα AirPods 4, 5 και Pro 3 δεν έχουν κουμπί: χτύπα δύο φορές μπροστά στη θήκη.']] } } },
  { has: ['forgot(?:ten)?|forget|reset|recover(?:y|ing)?|lost|don ?t remember|can ?t (?:log|sign) ?in(?: ?to)?|locked out|ξεχασα|ανακτηση|ανακτησω|επαναφορα|εχασα|δεν θυμαμαι|δεν μπορω να μπω'], may: `${PASS}|email|mail|username`, on: {
    google: { must: `gmail|${PASS}`, t: ['Forgotten Google or Gmail password', 'Ξέχασα τον κωδικό του Gmail ή της Google'], go: [['accounts.google.com/signin/recovery', 'https://accounts.google.com/signin/recovery']], from: [GOOGLE('recover your account', 'accounts/answer/7682439?hl=en')], steps: [
      ['Open Google’s recovery page and write your address.', 'Άνοιξε τη σελίδα ανάκτησης της Google και γράψε τη διεύθυνσή σου.'],
      ['Answer the questions as well as you can. A guess is better than an empty answer, and you can try again.', 'Απάντησε στις ερωτήσεις όσο καλύτερα μπορείς. Και μια εικασία βοηθάει, και μπορείς να ξαναδοκιμάσεις.'],
      ['Do it on a phone or computer and in a place where you usually sign in.', 'Κάν’ το από συσκευή και μέρος όπου μπαίνεις συνήθως.'],
      ['Google does not do this by telephone. Whoever offers it for money or asks for a code is not Google.', 'Η Google δεν το κάνει από το τηλέφωνο. Όποιος το προσφέρει με πληρωμή ή ζητάει κωδικό δεν είναι η Google.']] },
    apple: { must: PASS, t: ['Forgotten Apple Account password', 'Ξέχασα τον κωδικό του Λογαριασμού Apple'], go: [['iforgot.apple.com', 'https://iforgot.apple.com']], from: [APPLE('reset your Apple Account password', '102656')], steps: [
      ['The quickest way is an iPhone, iPad or Mac that is still signed in: Settings, your name, Sign-In & Security, Change Password.', 'Πιο γρήγορα γίνεται από iPhone, iPad ή Mac που είναι ακόμη συνδεδεμένο: Ρυθμίσεις, το όνομά σου, σύνδεση και ασφάλεια, αλλαγή κωδικού.'],
      ['It asks for the passcode of the device, not for the old password.', 'Ζητάει τον κωδικό της συσκευής, όχι τον παλιό κωδικό.'],
      ['Without one: somebody else’s iPhone with the Apple Support app, Reset Password, for someone else.', 'Χωρίς δική σου συσκευή: το iPhone κάποιου άλλου με την εφαρμογή Υποστήριξη Apple, επαναφορά κωδικού, για άλλο άτομο.'],
      ['Or iforgot.apple.com in a browser. This way takes longer.', 'Ή το iforgot.apple.com σε πρόγραμμα περιήγησης. Αυτός ο δρόμος παίρνει περισσότερο.']] },
    microsoft: { must: `outlook|hotmail|${PASS}`, t: ['Forgotten Microsoft, Outlook or Hotmail password', 'Ξέχασα τον κωδικό του Outlook, του Hotmail ή της Microsoft'], go: [['Microsoft, Reset password', 'https://go.microsoft.com/fwlink/?linkid=2273955']], from: [['Microsoft, a forgotten password', 'https://support.microsoft.com/en-us/accounts-billing/manage/reset-a-forgotten-microsoft-account-password']], steps: [
      ['On the page where you sign in press Forgot password.', 'Στη σελίδα σύνδεσης πάτα «Ξεχάσατε τον κωδικό πρόσβασης;».'],
      ['Choose where the code goes, to your other e-mail or your phone, and complete the address or the last four digits.', 'Διάλεξε πού θα έρθει ο κωδικός, στο άλλο σου email ή στο κινητό, και συμπλήρωσε τη διεύθυνση ή τα τέσσερα τελευταία ψηφία.'],
      ['Write the code and then a new password.', 'Γράψε τον κωδικό που ήρθε και μετά έναν νέο κωδικό πρόσβασης.'],
      ['You have neither any more: the sign-in helper on the same page asks some questions.', 'Δεν έχεις πια ούτε το ένα ούτε το άλλο: ο βοηθός σύνδεσης στην ίδια σελίδα κάνει μερικές ερωτήσεις.']] } } },
  { has: ['cancel(?:l?ing|lation)?|unsubscribe|ακυρωσ(?:η|ω)|ακυρωνω|διακοπη|διακοψω|κοψω|απεγγραφη'], may: 'subscriptions?|memberships?|premium|plan|account|free|trial|family|video|συνδρομ(?:η|ησ|εσ|ων)|δοκιμη(?:σ)?|λογαριασμ(?:ο|ου)', on: {
    netflix: { t: ['Cancelling Netflix', 'Ακύρωση Netflix'], go: [['netflix.com/cancelplan', 'https://www.netflix.com/cancelplan']], from: [['Netflix, how to cancel', 'https://help.netflix.com/en/node/407']], steps: [
      ['Open netflix.com/cancelplan and sign in.', 'Άνοιξε το netflix.com/cancelplan και συνδέσου.'], ['Choose to cancel and finish the cancellation. Removing the app does not cancel it.', 'Διάλεξε ακύρωση και ολοκλήρωσέ την. Το σβήσιμο της εφαρμογής δεν την ακυρώνει.'], UNTIL,
      ['If you pay it through another company, cancel it there.', 'Αν το πληρώνεις μέσω άλλης εταιρείας, ακύρωσέ το εκεί.'], ['What you watched is kept for 24 months, in case you come back.', 'Το ιστορικό σου μένει 24 μήνες, αν θελήσεις να γυρίσεις.']] },
    spotify: { t: ['Cancelling Spotify Premium', 'Ακύρωση Spotify Premium'], from: [['Spotify, how to cancel', 'https://support.spotify.com/us/article/cancel-premium/']], steps: [
      ['Sign in to your account page at spotify.com.', 'Συνδέσου στη σελίδα του λογαριασμού σου στο spotify.com.'], ['Manage your plan, Cancel subscription.', 'Διαχείριση προγράμματος, ακύρωση συνδρομής.'],
      ['Premium stays until the next date of payment. Then the account becomes free, with your lists and music in it.', 'Το Premium μένει μέχρι την επόμενη ημερομηνία πληρωμής. Μετά ο λογαριασμός γίνεται δωρεάν, με τις λίστες και τη μουσική σου.'], ['If you pay it through another company, cancel it there.', 'Αν το πληρώνεις μέσω άλλης εταιρείας, ακύρωσέ το εκεί.']] },
    prime: { t: ['Cancelling Amazon Prime', 'Ακύρωση Amazon Prime'], from: [['Amazon, how to cancel Prime', 'https://www.aboutamazon.com/news/retail/how-to-cancel-amazon-prime-membership']], steps: [
      ['On the site: Accounts & Lists, Prime Membership.', 'Στο site: λογαριασμός και λίστες, Prime Membership.'], ['Choose End Membership and confirm it.', 'Διάλεξε End Membership και επιβεβαίωσέ το.'], ['In the app: your profile, Manage Prime Membership.', 'Στην εφαρμογή: το προφίλ σου, Manage Prime Membership.']] },
    disney: { t: ['Cancelling Disney+', 'Ακύρωση Disney+'], from: [['Engadget, how to cancel Disney+', 'https://www.engadget.com/entertainment/streaming/how-to-cancel-your-disney-subscription-183643669.html']], steps: [
      ['Sign in and choose your profile, then Account.', 'Συνδέσου, διάλεξε το προφίλ σου και μετά τον λογαριασμό.'], ['Under Subscription open Disney+ and choose Cancel Subscription.', 'Στη συνδρομή άνοιξε το Disney+ και διάλεξε ακύρωση.'], UNTIL,
      ['If you pay it through Apple, Google, Amazon or your mobile company, cancel it there.', 'Αν το πληρώνεις μέσω Apple, Google, Amazon ή της εταιρείας κινητής, ακύρωσέ το εκεί.']] },
    youtube: { t: ['Cancelling YouTube Premium', 'Ακύρωση YouTube Premium'], from: [['YouTube, cancel Premium', 'https://support.google.com/youtube/answer/6308278?hl=en&co=GENIE.Platform%3DAndroid']], steps: [
      ['In the app touch your picture, then Paid memberships.', 'Στην εφαρμογή πάτα τη φωτογραφία σου και μετά τις συνδρομές επί πληρωμή.'], ['Open the membership, Continue to cancel, give a reason and confirm.', 'Άνοιξε τη συνδρομή, συνέχισε στην ακύρωση, δώσε έναν λόγο και επιβεβαίωσε.'], UNTIL,
      ['If you joined in the app on an iPhone, cancel it with Apple: Settings, your name, Subscriptions.', 'Αν γράφτηκες από την εφαρμογή σε iPhone, ακύρωσέ το στην Apple: Ρυθμίσεις, το όνομά σου, Συνδρομές.']] },
    store: { must: 'subscriptions?|apple (?:music|tv(?: plus)?|one|arcade|news)|icloud(?: storage)?|trial|συνδρομ(?:η|ησ|εσ|ων)', t: ['Cancelling a subscription with Apple', 'Ακύρωση συνδρομής στην Apple'], from: [APPLE('cancel a subscription', '118428')], steps: [
      ['On the iPhone: Settings, your name, Subscriptions.', 'Στο iPhone: Ρυθμίσεις, το όνομά σου, Συνδρομές.'], ['Choose the subscription and cancel it. Removing the app does not cancel it.', 'Διάλεξε τη συνδρομή και ακύρωσέ την. Το σβήσιμο της εφαρμογής δεν την ακυρώνει.'],
      ['A free trial: cancel at least 24 hours before it ends.', 'Δωρεάν δοκιμή: ακύρωσέ την τουλάχιστον 24 ώρες πριν λήξει.'], ['If it is not in the list, you pay it to somebody else. The receipt says to whom.', 'Αν δεν είναι στη λίστα, την πληρώνεις αλλού. Η απόδειξη λέει πού.']] } } },
  { has: [GONE], may: `${PASS}|profile|e ?mail|address|for good|forever|προφιλ`, on: {
    google: { must: `gmail|${PASS}`, t: ['Deleting a Google Account', 'Διαγραφή Λογαριασμού Google'], from: [GOOGLE('delete your Google Account', 'accounts/answer/32046?hl=en')], steps: [
      ['Download what you want to keep, and give your bank and other services another address.', 'Κατέβασε όσα θέλεις να κρατήσεις και δώσε άλλη διεύθυνση στην τράπεζα και στις άλλες υπηρεσίες.'],
      ['In your Google Account open Data & Privacy.', 'Στον Λογαριασμό σου Google άνοιξε την ενότητα Δεδομένα και απόρρητο.'], ['Go down to More options and choose Delete your Google Account.', 'Πιο κάτω, Περισσότερες επιλογές, Διαγραφή Λογαριασμού Google.'],
      ['Mail, photos, files and what you bought go with it. After a while it cannot be brought back.', 'Μαζί φεύγουν μηνύματα, φωτογραφίες, αρχεία και αγορές. Μετά από λίγο καιρό δεν γυρίζει πίσω.']] },
    facebook: { t: ['Deleting a Facebook account', 'Διαγραφή λογαριασμού Facebook'], from: [['TechCrunch, how to delete Facebook, Instagram and Threads', 'https://techcrunch.com/2025/01/22/how-to-delete-facebook-instagram-and-threads']], steps: [
      ['Download a copy of your photos and posts first.', 'Κατέβασε πρώτα αντίγραφο από φωτογραφίες και δημοσιεύσεις.'], ['Settings & privacy, Settings, Accounts Center, Personal details.', 'Ρυθμίσεις και απόρρητο, Ρυθμίσεις, Κέντρο λογαριασμών, προσωπικά στοιχεία.'],
      ['Account ownership and control, Deactivation or deletion.', 'Ιδιοκτησία και έλεγχος λογαριασμού, απενεργοποίηση ή διαγραφή.'], ['Choose the account and whether it should only rest or be deleted.', 'Διάλεξε τον λογαριασμό και αν θα απενεργοποιηθεί ή θα διαγραφεί.']] },
    instagram: { t: ['Deleting an Instagram account', 'Διαγραφή λογαριασμού Instagram'], from: [['Proton, how to delete an Instagram account', 'https://protonvpn.com/blog/how-to-delete-instagram-account'], ['TechCrunch', 'https://techcrunch.com/2025/01/22/how-to-delete-facebook-instagram-and-threads']], steps: [
      ['Download a copy of your photos first.', 'Κατέβασε πρώτα αντίγραφο από τις φωτογραφίες σου.'], ['Settings, Accounts Center, Personal details, Account ownership and control.', 'Ρυθμίσεις, Κέντρο λογαριασμών, προσωπικά στοιχεία, ιδιοκτησία και έλεγχος λογαριασμού.'],
      ['Deactivation or deletion, and choose the account.', 'Απενεργοποίηση ή διαγραφή, και διάλεξε τον λογαριασμό.'], ['You have 30 days to change your mind. If you sign in before that, it stays.', 'Έχεις 30 ημέρες να το μετανιώσεις. Αν συνδεθείς μέσα σε αυτές, μένει.']] },
    whatsapp: { t: ['Deleting a WhatsApp account', 'Διαγραφή λογαριασμού WhatsApp'], from: [['NordVPN, how to delete a WhatsApp account', 'https://nordvpn.com/en/blog/how-to-delete-whatsapp-account/']], steps: [
      ['Save the chats you want: open one, three dots, More, Export chat.', 'Κράτα όσες συνομιλίες θέλεις: άνοιξε μία, τρεις τελείες, περισσότερα, εξαγωγή συνομιλίας.'], ['Settings, Account, Delete my account.', 'Ρυθμίσεις, λογαριασμός, διαγραφή του λογαριασμού μου.'],
      ['Write your number with the country code and confirm.', 'Γράψε τον αριθμό σου με τον κωδικό της χώρας και επιβεβαίωσε.'], ['It cannot be brought back. Removing only the app does not delete the account.', 'Δεν γυρίζει πίσω. Το σβήσιμο μόνο της εφαρμογής δεν διαγράφει τον λογαριασμό.']] } } },
];

const word = re => new RegExp(`(?<![a-zα-ω0-9])(?:${re})(?![a-zα-ω0-9])`, 'gu'), SMALL = word(FILL), has = (re, s) => { re.lastIndex = 0; return re.test(s); };
const read = rows => rows.map(r => ({ ...r, has: r.has.map(word), may: r.may && word(r.may), on: Object.fromEntries(Object.entries(r.on).map(([k, a]) => [k, { ...a, must: a.must && word(a.must) }])) }));
const T = read([...CARE, ...MORE, ...ROWS]), A = read(ACCOUNTS), DEV = Object.entries(DEVICES).map(([k, re]) => [k, word(re)]), NAME = Object.entries(NAMES).map(([k, re]) => [k, word(re)]);
const PHONE = s => has(DEV.find(([k]) => k === 'phone')[1], s);
/** What is left of a question when all these words are taken out. */
const rest = (s, res) => res.filter(Boolean).reduce((t, re) => t.replace(re, ' '), s).replace(SMALL, ' ').trim();
export const DEVICE_ROWS = [...CARE, ...MORE, ...ROWS, ...ACCOUNTS];

/** { el, label, ask, answer, small, lines, go, source, also } or null. */
export function device(text) {
  const s = fold(String(text)).replace(/[’'`]/g, ' ').replace(/\+/g, ' plus ').replace(/[?;!:,.\-"“”«»()/\u037e]+/gu, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 5 || s.length > 90) return null;
  const el = /[α-ω]/.test(s), show = a => { const t = l => l[el ? 1 : 0], n = (l, i) => a.list ? t(l) : `${i + 1}. ${t(l)}`; return { el, label: t(['PHONES AND ACCOUNTS', 'ΚΙΝΗΤΑ ΚΑΙ ΛΟΓΑΡΙΑΣΜΟΙ']), ask: t(a.t), answer: n(a.steps[0], 0), small: true, lines: a.steps.slice(1).map((l, i) => l === MAKER ? t(l) : n(l, i + 1)), ...(a.go && { go: a.go }), source: a.from[0], also: a.from.slice(1) }; };
  for (const r of A) for (const [k, re] of NAME) { const a = r.on[k]; if (a && has(re, s) && r.has.every(h => has(h, s)) && (!a.must || has(a.must, s)) && !rest(s, [re, a.must, r.may, ...r.has])) return show(a); }
  const t = s.replace(/phone numbers?/g, m => m.slice(6)), named = DEV.filter(([k, re]) => has(re, t) && k !== 'phone').map(([k]) => k), all = named.length ? named : DEV.filter(([, re]) => has(re, t)).map(([k]) => k);
  if (named.includes('iphone') && named.includes('android')) return null;
  for (const r of T) {
    if (!r.has.every(h => has(h, t)) || (r.name && !rest(t, r.has))) continue; const none = Array.isArray(r.none) ? r.none[1].test(t) && r.none[0] : r.none, k = all.find(x => r.on[x]) || (!all.length && none) || (r.on.phone && PHONE(t) && 'phone') || (all.includes('phone') && r.none === 'iphone' && 'iphone') || (all.length === 1 && all[0] === 'windows' && r.on.chrome && 'chrome') || (all[0] === 'chrome' && r.none === 'windows' && 'windows'); if (!k) continue;
    if (!rest(t, [...r.has, r.may, ...DEV.map(d => d[1])])) return show(r.on[k]);
  }
  return null;
}
