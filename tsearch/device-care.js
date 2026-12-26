// "Why is my computer so slow", "no wifi", "phone won't charge", "restart mac", "δεν φορτίζει το κινητό": telephones and computers that are slow, full, offline, empty or stuck, in the form that is told in devices.js.
// In our own words after the pages named with each answer, read on 26 December 2026. The names of the menus of Windows, Android and Google in Greek are those of the Greek pages of the makers.
const APPLE = (name, page) => [`Apple, ${name}`, `https://support.apple.com/${/^\d/.test(page) ? 'en-us/' : 'guide/'}${page}`], GOOGLE = (name, page) => [`Google, ${name}`, `https://support.google.com/${page}`], WINDOWS = (name, page) => [`Microsoft, ${name}`, `https://support.microsoft.com/en-us/${page}`];
const WHY = 'why|so|very|really|always|suddenly|again|keeps?|fix|repair|solve|problems?|issues?|γιατι|πολυ|τοσο|συνεχεια|ξαφνικα|φτιαξω|φτιαχνω|διορθωσω|προβλημα(?:τα)?', NOT = 'won ?t|not|doesn ?t|isn ?t|can ?t|cannot|stopped|no longer|δεν';

const ONLINE = { list: true, t: ['Trouble with Wi-Fi or the internet', 'Προβλήματα με Wi-Fi ή ίντερνετ'], from: [GOOGLE('internet connection problems', 'android/answer/2651367?hl=en'), APPLE('no connection to Wi-Fi', '111786'), WINDOWS('Wi-Fi connection issues', 'windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows')], steps: [
  ['Try another device on the same Wi-Fi. If it has the same trouble, the router or the provider is at fault, not your device.', 'Δοκίμασε άλλη συσκευή στο ίδιο Wi-Fi. Αν έχει κι αυτή το ίδιο πρόβλημα, φταίει το ρούτερ ή ο πάροχος, όχι η συσκευή σου.'],
  ['Unplug the router, wait 30 seconds, plug it in again and give it a few minutes.', 'Βγάλε το ρούτερ από την πρίζα, περίμενε 30 δευτερόλεπτα, βάλ’ το ξανά και δώσ’ του λίγα λεπτά.'],
  ['Only your device: airplane mode off, Wi-Fi on, then restart it.', 'Μόνο η συσκευή σου: κλείσε τη λειτουργία πτήσης, άνοιξε το Wi-Fi, και μετά κάνε επανεκκίνηση.'],
  ['Go nearer to the router. If your network has two names, one of them with 5 GHz, try the other.', 'Πήγαινε πιο κοντά στο ρούτερ. Αν το δίκτυο έχει δύο ονόματα, το ένα με 5 GHz, δοκίμασε το άλλο.'],
  ['Let the device forget the network and join it again with the password.', 'Βάλε τη συσκευή να ξεχάσει το δίκτυο και σύνδεσέ τη ξανά με τον κωδικό.'],
  ['Still nothing: call your internet provider.', 'Ακόμη τίποτα: πάρε τηλέφωνο τον πάροχο.']] };

const FASTER = { list: true, t: ['Charging a phone faster', 'Πιο γρήγορη φόρτιση στο κινητό'], from: [GOOGLE('maximize charging', 'pixelphone/answer/17412942?hl=en'), APPLE('fast charge your iPhone', '102574')], steps: [
  ['Take a wall socket. The USB port of a laptop is slower.', 'Βάλε το σε πρίζα τοίχου. Η θύρα USB ενός λάπτοπ είναι πιο αργή.'],
  ['Use a charger with enough watts, 20 W or more, and a good USB-C cable, such as the one from the box.', 'Θέλει φορτιστή με αρκετά watt, 20 W και πάνω, και καλό καλώδιο USB-C, όπως αυτό του κουτιού.'],
  ['Leave the phone alone while it charges.', 'Μην το χρησιμοποιείς όσο φορτίζει.'],
  ['Keep it out of heat and cold.', 'Κράτα το μακριά από ζέστη και κρύο.']] };

const LOW = '(?:slow(?:ly|er)?|sluggish|lag(?:s|gy|ging)?|speed(?:ing)? ?up|faster|αργ(?:οσ|ο|η|α|ει)|αργοσ|σερνεται|επιταχυν(?:ω|ση)|πιο γρηγορ(?:ο|α|οσ)|γρηγοροτερ(?:ο|α|οσ))';

export const CARE = [
  { has: [LOW], may: `${WHY}|run(?:s|ning)?|work(?:s|ing)?|make|performance|start ?up|booting|old|τρεχει|δουλευει|κανω`, on: {
    windows: { t: ['A slow Windows PC', 'Αργός υπολογιστής με Windows'], from: [WINDOWS('tips to improve PC performance', 'windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows')], steps: [
      ['Close what you do not use and restart: Start, Power, Restart.', 'Κλείσε όσα δεν χρησιμοποιείς και κάνε επανεκκίνηση.'],
      ['Ctrl + Shift + Esc opens Task Manager. Processes shows what is using the computer now.', 'Με Ctrl + Shift + Esc ανοίγει η Διαχείριση Εργασιών. Οι Διεργασίες δείχνουν τι τον απασχολεί τώρα.'],
      ['In the same window, Startup apps: right-click what need not start with Windows, Disable.', 'Στο ίδιο παράθυρο, Εφαρμογές εκκίνησης: δεξί κλικ σε όσα δεν χρειάζεται να ξεκινούν μαζί με τα Windows, Απενεργοποίηση.'],
      ['Free some room: Settings, System, Storage.', 'Άδειασε χώρο: Ρυθμίσεις, Σύστημα, Χώρος αποθήκευσης.'],
      ['Updates: Settings, Windows Update. Then a quick scan in Windows Security, because malware slows a PC down too.', 'Ενημερώσεις: Ρυθμίσεις, Windows Update. Μετά μια Γρήγορη σάρωση στην Ασφάλεια των Windows, γιατί και το κακόβουλο λογισμικό καθυστερεί τον υπολογιστή.'],
      ['Remove programs that you never use: Settings, Apps, Installed apps.', 'Βγάλε προγράμματα που δεν χρησιμοποιείς ποτέ: Ρυθμίσεις, Εφαρμογές, Εγκατεστημένες εφαρμογές.']] },
    mac: { t: ['A slow Mac', 'Αργό Mac'], from: [APPLE('a Mac that runs slowly', 'mac-help/if-your-mac-runs-slowly-mchlp1731/mac')], steps: [
      ['Quit the apps that you are not using.', 'Κλείσε τις εφαρμογές που δεν χρησιμοποιείς.'],
      ['Look how full the disk is: Apple menu, System Settings, General, Storage. It also says what can go.', 'Δες πόσο γεμάτος είναι ο δίσκος: μενού Apple, Ρυθμίσεις συστήματος, Γενικά, Χώρος αποθήκευσης. Προτείνει και τι μπορεί να φύγει.'],
      ['Activity Monitor shows which app takes the most memory.', 'Η Παρακολούθηση δραστηριότητας (Activity Monitor) δείχνει ποια εφαρμογή παίρνει την περισσότερη μνήμη.'],
      ['One app only is slow: look if it is made for your Mac and your macOS.', 'Αργεί μόνο μία εφαρμογή: δες αν είναι φτιαγμένη για το Mac και το macOS σου.'],
      ['Disk Utility can check the disk for faults and repair some.', 'Η Βοηθητική εφαρμογή δίσκων (Disk Utility) ελέγχει τον δίσκο για λάθη και διορθώνει μερικά.']] },
    phone: { list: true, t: ['A slow phone', 'Αργό κινητό'], from: [GOOGLE('a slow Android device', 'android/answer/7667018?hl=en-GB')], steps: [
      ['Restart it. On Android hold the power button for about 30 seconds if nothing else works.', 'Κάνε επανεκκίνηση. Σε Android, αν δεν γίνεται αλλιώς, κράτα πατημένο το κουμπί λειτουργίας περίπου 30 δευτερόλεπτα.'],
      ['Free some room. With less than about 10% free the trouble begins.', 'Άδειασε χώρο. Με λιγότερο από περίπου 10% ελεύθερο αρχίζουν τα προβλήματα.'],
      ['Update the system and the apps.', 'Κάνε ενημέρωση το σύστημα και τις εφαρμογές.'],
      ['It began after a new app: remove the apps that you added last, one at a time, and restart after each.', 'Άρχισε μετά από καινούρια εφαρμογή: βγάλε μία μία όσες έβαλες τελευταία, με επανεκκίνηση κάθε φορά.'],
      ['The last step is the factory reset, after a backup. It erases everything.', 'Τελευταία λύση η επαναφορά εργοστασιακών ρυθμίσεων, αφού κάνεις αντίγραφο ασφαλείας. Σβήνει τα πάντα.']] },
    iphone: { list: true, t: ['A slow iPhone', 'Αργό iPhone'], from: [APPLE('an iPhone that is running slow', '102598')], steps: [
      ['Pages and films load slowly: that is mostly the network. Try another Wi-Fi or mobile data.', 'Αργούν σελίδες και βίντεο: συνήθως φταίει το δίκτυο. Δοκίμασε άλλο Wi-Fi ή δεδομένα κινητής.'],
      ['One app does not answer: close it with a swipe up and open it again.', 'Δεν ανταποκρίνεται μία εφαρμογή: κλείσ’ την σύροντας προς τα πάνω και άνοιξέ την ξανά.'],
      ['Settings, General, iPhone Storage: keep at least 1 GB free.', 'Ρυθμίσεις, Γενικά, Χώρος αποθήκευσης iPhone: κράτα τουλάχιστον 1 GB ελεύθερο.'],
      ['Turn off Low Power Mode when you do not need it: Settings, Battery. It slows some things down to save power.', 'Κλείσε την εξοικονόμηση ενέργειας (Low Power Mode) όταν δεν τη χρειάζεσαι: Ρυθμίσεις, Μπαταρία. Κόβει ταχύτητα για να κρατήσει η μπαταρία.'],
      ['Very hot or very cold it slows down on purpose.', 'Όταν ζεσταθεί ή κρυώσει πολύ, κόβει ταχύτητα από μόνο του.'],
      ['Settings, Battery, Battery Health: an old battery slows it down too, and can be changed.', 'Ρυθμίσεις, Μπαταρία, Υγεία μπαταρίας: και μια παλιά μπαταρία το καθυστερεί, και αλλάζεται.'],
      ['Restart it.', 'Κάνε επανεκκίνηση.']] } } },

  { has: ['free|freeing|clear(?:ing)?|clean(?:ing)?(?: ?up)?|make|more|full|out|low|check|αδειασω|αδειαζω|ελευθερωσω|ελευθερωνω|αποδεσμευση|απελευθερωση|καθαρισω|καθαριζω|καθαρισμα|καθαρισμοσ|εκκαθαριση|γεματ(?:οσ|η|ο)|γεμισε', '(?:disk|drive|hard drive|hard disk|storage)? ?space|storage|disk|(?:hard|c) drive|χωρ(?:οσ|ο|ου)|αποθηκευτικ(?:οσ|ο) χωρ(?:οσ|ο)|δισκ(?:οσ|ο|ου)'], may: `${WHY}|up|almost|hard|drive|disk|storage|running|σκληρ(?:οσ|ο|ου)`, none: ['windows', /(?:hard|c) drive|disk|δισκ/], on: {
    windows: { t: ['Room on a Windows PC', 'Χώρος στον υπολογιστή με Windows'], from: [WINDOWS('free up drive space', 'windows/experience/storage-filemanagement/free-up-drive-space-in-windows')], steps: [
      ['Settings, System, Storage, Cleanup recommendations: temporary files, large files, apps that you do not use. Tick what may go, then Clean up.', 'Ρυθμίσεις, Σύστημα, Χώρος αποθήκευσης, Προτάσεις εκκαθάρισης: προσωρινά αρχεία, μεγάλα αρχεία, εφαρμογές που δεν χρησιμοποιείς. Διάλεξε τι φεύγει και πάτα Εκκαθάριση.'],
      ['Storage Sense on the same page empties temporary files and the Recycle Bin by itself.', 'Ο Έλεγχος αποθήκευσης στην ίδια σελίδα αδειάζει μόνος του τα προσωρινά αρχεία και τον Κάδο Ανακύκλωσης.'],
      ['Look into Downloads and Videos: sort by size, and move or delete the biggest.', 'Κοίτα τα Στοιχεία λήψης και τα Βίντεο: ταξινόμησε κατά μέγεθος, και μετακίνησε ή σβήσε τα μεγαλύτερα.'],
      ['Empty the Recycle Bin. Until then nothing is freed.', 'Άδειασε τον Κάδο Ανακύκλωσης. Μέχρι τότε δεν ελευθερώνεται τίποτα.']] },
    mac: { t: ['Room on a Mac', 'Χώρος στο Mac'], from: [APPLE('free up storage space', '102624')], steps: [
      ['Apple menu, System Settings, General, Storage shows what takes the room and offers to tidy up.', 'Μενού Apple, Ρυθμίσεις συστήματος, Γενικά, Χώρος αποθήκευσης: δείχνει τι πιάνει τον χώρο και προτείνει τακτοποίηση.'],
      ['Delete what you no longer need in Downloads, and films and music that you can load again.', 'Σβήσε όσα δεν χρειάζεσαι από τις Λήψεις, και ταινίες ή μουσική που μπορείς να ξανακατεβάσεις.'],
      ['Old backups of an iPhone and apps that you do not use take much room.', 'Παλιά αντίγραφα ασφαλείας του iPhone και εφαρμογές που δεν χρησιμοποιείς πιάνουν πολύ χώρο.'],
      ['Large photo and film libraries can move to an external drive.', 'Μεγάλες βιβλιοθήκες με φωτογραφίες και βίντεο μπορούν να πάνε σε εξωτερικό δίσκο.'],
      ['Empty the Trash. Until then nothing is freed.', 'Άδειασε τον Κάδο. Μέχρι τότε δεν ελευθερώνεται τίποτα.']] },
    android: { t: ['Room on an Android phone', 'Χώρος σε κινητό Android'], from: [GOOGLE('free up storage', 'android/answer/7431795?hl=en')], steps: [
      ['Settings, Storage, Free up space.', 'Ρυθμίσεις, Αποθηκευτικός χώρος, Ελευθερώστε χώρο.'],
      ['Choose what goes: large files, downloads, apps that you do not use. It moves to the trash.', 'Διάλεξε τι φεύγει: μεγάλα αρχεία, λήψεις, εφαρμογές που δεν χρησιμοποιείς. Πηγαίνει στον κάδο.'],
      ['Photos that Google Photos has already backed up can leave the phone.', 'Όσες φωτογραφίες έχουν ήδη αντίγραφο στις Φωτογραφίες Google μπορούν να φύγουν από το κινητό.'],
      ['Downloads for offline use in YouTube Music, Google TV and others take room too.', 'Πιάνουν χώρο και οι λήψεις για χρήση χωρίς σύνδεση, στο YouTube Music, στο Google TV και αλλού.'],
      ['Clear cache loses nothing. Clear storage erases everything that the app keeps.', 'Με τη διαγραφή κρυφής μνήμης δεν χάνεις τίποτα. Η διαγραφή αποθηκευτικού χώρου σβήνει όλα όσα κρατάει η εφαρμογή.']] },
    phone: { list: true, t: ['Room on a phone', 'Χώρος στο κινητό'], from: [APPLE('iPhone storage', '108429'), GOOGLE('free up storage', 'android/answer/7431795?hl=en')], steps: [
      ['iPhone: Settings, General, iPhone Storage. It shows what takes the room and suggests what can go.', 'iPhone: Ρυθμίσεις, Γενικά, Χώρος αποθήκευσης iPhone. Δείχνει τι πιάνει τον χώρο και προτείνει τι μπορεί να φύγει.'],
      ['Android: Settings, Storage, Free up space.', 'Android: Ρυθμίσεις, Αποθηκευτικός χώρος, Ελευθερώστε χώρο.'],
      ['Videos take the most. Move them to a computer or a cloud first, then delete them on the phone.', 'Τα βίντεο πιάνουν τον περισσότερο. Πήγαινέ τα πρώτα σε υπολογιστή ή στο cloud, και μετά σβήσ’ τα από το κινητό.'],
      ['Then downloads, and apps that you have not opened for months.', 'Μετά οι λήψεις, και οι εφαρμογές που έχεις μήνες να ανοίξεις.']] } } },

  { has: ['wi ?fi|internet|ιντερνετ|διαδικτυο|ασυρματο(?: δικτυο)?', `${NOT}|no|down|out|slow|${LOW}|problems?|issues?|disconnect(?:s|ed|ing)?|drop(?:s|ping)?|επεσε|πεφτει|κοβεται|χαθηκε|προβλημα(?:τα)?|χωρισ`], may: `${WHY}|connection|connect(?:s|ed|ing)?|work(?:s|ing)?|out|home|σπιτι|συνδεση|συνδεεται|δουλευει|λειτουργει|πιανει|υπαρχει|εχει|${LOW}`, none: 'phone', on: {
    windows: { t: ['Wi-Fi trouble in Windows 11', 'Προβλήματα Wi-Fi στα Windows 11'], from: [WINDOWS('Wi-Fi connection issues', 'windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows')], steps: [
      ['Click the network icon in the taskbar: Wi-Fi on, airplane mode off, your network connected.', 'Κάνε κλικ στο εικονίδιο του δικτύου στη γραμμή εργασιών: Wi-Fi ανοιχτό, λειτουργία πτήσης κλειστή, το δίκτυό σου συνδεδεμένο.'],
      ['Try a phone on the same Wi-Fi. If that has no internet either, unplug the router for about 30 seconds.', 'Δοκίμασε ένα κινητό στο ίδιο Wi-Fi. Αν ούτε αυτό έχει ίντερνετ, βγάλε το ρούτερ από την πρίζα για περίπου 30 δευτερόλεπτα.'],
      ['Settings, Network & internet, Wi-Fi, Manage known networks: Forget, then join again with the password.', 'Ρυθμίσεις, Δίκτυο και Internet, Wi-Fi, διαχείριση γνωστών δικτύων: ξέχασε το δίκτυο και σύνδεσέ το ξανά με τον κωδικό.'],
      ['Open the app Get Help and run the troubleshooter for network and internet.', 'Άνοιξε την εφαρμογή Λήψη βοήθειας (Get Help) και τρέξε την αντιμετώπιση προβλημάτων για δίκτυο και internet.'],
      ['Restart the PC and install the updates of Windows.', 'Κάνε επανεκκίνηση και βάλε τις ενημερώσεις των Windows.'],
      ['The last step: Settings, Network & internet, Advanced network settings, Network reset. A VPN has to be set up again after it.', 'Τελευταία λύση: Ρυθμίσεις, Δίκτυο και Internet, ρυθμίσεις δικτύου για προχωρημένους, επαναφορά δικτύου. Μετά ένα VPN θέλει ξανά ρύθμιση.']] },
    iphone: { t: ['Wi-Fi trouble on an iPhone', 'Προβλήματα Wi-Fi στο iPhone'], from: [APPLE('no connection to Wi-Fi', '111786')], steps: [
      ['Settings, Wi-Fi: it must be on, and a tick stands beside your network. Tap the name to join.', 'Ρυθμίσεις, Wi-Fi: πρέπει να είναι ανοιχτό και να έχει σημάδι δίπλα στο δίκτυό σου. Πάτα το όνομα για να συνδεθείς.'],
      ['Airplane Mode off. Then restart the iPhone.', 'Κλείσε τη Λειτουργία πτήσης. Μετά κάνε επανεκκίνηση το iPhone.'],
      ['See if other devices are online. If not, unplug the router and plug it in again.', 'Δες αν έχουν ίντερνετ άλλες συσκευές. Αν όχι, βγάλε το ρούτερ από την πρίζα και βάλ’ το ξανά.'],
      ['A VPN or a security app can block it. Remove it, restart and try again.', 'Μπορεί να φταίει ένα VPN ή μια εφαρμογή ασφαλείας. Αφαίρεσέ την, κάνε επανεκκίνηση και δοκίμασε ξανά.'],
      ['The last step: Settings, General, Transfer or Reset iPhone, Reset, Reset Network Settings. It forgets all Wi-Fi passwords.', 'Τελευταία λύση: Ρυθμίσεις, Γενικά, Μεταφορά ή επαναφορά iPhone, Επαναφορά, Επαναφορά ρυθμίσεων δικτύου. Ξεχνάει όλους τους κωδικούς Wi-Fi.']] },
    android: { t: ['No internet on an Android phone', 'Κινητό Android χωρίς ίντερνετ'], from: [GOOGLE('internet connection problems', 'android/answer/2651367?hl=en')], steps: [
      ['Restart the phone.', 'Κάνε επανεκκίνηση το κινητό.'],
      ['Settings, Network & internet or Connections: switch Wi-Fi off and mobile data on, then the other way round. So you see which of the two is at fault.', 'Ρυθμίσεις, Δίκτυο και διαδίκτυο ή Συνδέσεις: κλείσε το Wi-Fi και άνοιξε τα δεδομένα κινητής, και μετά το αντίστροφο. Έτσι βλέπεις ποιο από τα δύο φταίει.'],
      ['Mobile data: airplane mode on for 10 seconds, then off. Try another place if there is no signal.', 'Δεδομένα κινητής: άνοιξε τη λειτουργία πτήσης για 10 δευτερόλεπτα και κλείσ’ τη. Χωρίς σήμα, δοκίμασε σε άλλο σημείο.'],
      ['Wi-Fi: go nearer to the router. Unplug it, wait 30 seconds and plug it in again.', 'Wi-Fi: πήγαινε πιο κοντά στο ρούτερ. Βγάλ’ το από την πρίζα, περίμενε 30 δευτερόλεπτα και βάλ’ το ξανά.'],
      ['Still nothing: call your mobile company or your internet provider.', 'Ακόμη τίποτα: πάρε την εταιρεία κινητής ή τον πάροχο.']] },
    mac: ONLINE, phone: ONLINE } },

  { has: ['charg(?:e|es|ing)|φορτιζει|φορτισει|φορτιση|φορτιζω', `(?:${NOT})(?: anymore)?`], may: `${WHY}|anymore|plugged|πια|πλεον`, on: {
    iphone: { t: ['An iPhone that does not charge', 'iPhone που δεν φορτίζει'], from: [APPLE('an iPhone that won’t charge', '108805')], steps: [
      ['Use a wall socket, and push the cable firmly into both ends.', 'Βάλε το σε πρίζα τοίχου και πάτα καλά το καλώδιο και στις δύο άκρες.'],
      ['Look for a broken cable or bent pins, and try another cable and another charger.', 'Κοίτα μήπως έχει κοπεί το καλώδιο ή έχουν στραβώσει οι ακίδες, και δοκίμασε άλλο καλώδιο και άλλον φορτιστή.'],
      ['Take lint and dust out of the port.', 'Βγάλε χνούδια και σκόνη από την υποδοχή.'],
      ['Leave it for half an hour. If it stays dark, force a restart and charge it for another half hour.', 'Άφησέ το μισή ώρα. Αν μένει σβηστό, κάνε αναγκαστική επανεκκίνηση και φόρτισέ το άλλη μισή ώρα.'],
      ['It stops at 80%: that can be the limit in Settings, Battery, or a phone that is too warm.', 'Σταματά στο 80%: μπορεί να είναι το όριο στις Ρυθμίσεις, Μπαταρία, ή ένα κινητό που ζεστάθηκε πολύ.'],
      ['Nothing helps: it needs service.', 'Δεν βοηθά τίποτα: θέλει σέρβις.']] },
    android: { t: ['An Android phone that does not charge', 'Κινητό Android που δεν φορτίζει'], from: [GOOGLE('a device that won’t charge or turn on', 'android/answer/7662405?hl=en')], steps: [
      ['Try another cable, another charger and another socket.', 'Δοκίμασε άλλο καλώδιο, άλλον φορτιστή και άλλη πρίζα.'],
      ['Take lint and dust out of the port, and push the cable in firmly.', 'Βγάλε χνούδια και σκόνη από την υποδοχή, και βάλε καλά το καλώδιο.'],
      ['Restart the phone with the power button.', 'Κάνε επανεκκίνηση με το κουμπί λειτουργίας.'],
      ['Quite empty, it needs at least 30 minutes on the charger before it starts.', 'Αν έχει αδειάσει τελείως, θέλει τουλάχιστον 30 λεπτά στον φορτιστή πριν ανοίξει.'],
      ['The signs on the screen differ from maker to maker.', 'Τα σήματα στην οθόνη αλλάζουν από εταιρεία σε εταιρεία.']] },
    phone: { list: true, t: ['A phone that does not charge', 'Κινητό που δεν φορτίζει'], from: [APPLE('an iPhone that won’t charge', '108805'), GOOGLE('a device that won’t charge or turn on', 'android/answer/7662405?hl=en')], steps: [
      ['Try another cable, another charger and a wall socket.', 'Δοκίμασε άλλο καλώδιο, άλλον φορτιστή και πρίζα τοίχου.'],
      ['Take lint and dust out of the port, and push the cable in firmly.', 'Βγάλε χνούδια και σκόνη από την υποδοχή, και βάλε καλά το καλώδιο.'],
      ['Restart the phone.', 'Κάνε επανεκκίνηση το κινητό.'],
      ['Quite empty, it needs about half an hour on the charger before it shows anything.', 'Αν έχει αδειάσει τελείως, θέλει περίπου μισή ώρα στον φορτιστή πριν δείξει κάτι.'],
      ['Nothing helps: it needs service.', 'Δεν βοηθά τίποτα: θέλει σέρβις.']] } } },

  { has: ['charg(?:e|es|ing)|φορτιζει|φορτισει|φορτιση|φορτιζω|φορτισω', 'fast(?:er)?|quick(?:ly|er)?|slow(?:ly)?|speed up|γρηγορα|γρηγοροτερα|γρηγορη|ταχεια|ταχυτερη|αργα|αργη|αργει'], may: `${WHY}|πιο`, on: {
    iphone: { t: ['Charging an iPhone faster', 'Πιο γρήγορη φόρτιση στο iPhone'], from: [APPLE('fast charge your iPhone', '102574')], steps: [
      ['With the right charger it gets to 50% in about 30 minutes: 20 W for an iPhone Air or 17e.', 'Με τον σωστό φορτιστή φτάνει στο 50% σε περίπου 30 λεπτά: 20 W για iPhone Air ή 17e.'],
      ['About 20 minutes for an iPhone 17 or 17 Pro with 40 W, about 15 for an 18 Pro with 60 W.', 'Περίπου 20 λεπτά για iPhone 17 ή 17 Pro με 40 W, περίπου 15 για 18 Pro με 60 W.'],
      ['The cable must be USB-C at the charger. The charger must know USB Power Delivery (USB-PD).', 'Το καλώδιο πρέπει να είναι USB-C στην πλευρά του φορτιστή. Ο φορτιστής πρέπει να υποστηρίζει USB Power Delivery (USB-PD).'],
      ['Keep it out of heat and cold, both slow it down.', 'Μακριά από ζέστη και κρύο, γιατί και τα δύο την καθυστερούν.']] },
    phone: FASTER, android: FASTER } },

  { has: [`${NOT}|dead`, 'turn(?:s|ing)? on|start(?:s|ing)?|switch(?:es|ing)? on|power(?:s|ing)? on|boot(?:s|ing)?(?: up)?|dead|αναβει|ανοιγει|ξεκιναει|ξεκινα|εκκινει'], may: `${WHY}|up|anymore|πια|πλεον`, on: {
    iphone: { t: ['An iPhone that does not turn on', 'iPhone που δεν ανοίγει'], from: [APPLE('restart an unresponsive iPhone', '116940')], steps: [
      ['Press volume up and let go, press volume down and let go, then hold the side button until the apple shows. It can take more than 10 seconds.', 'Πάτα και άφησε την αύξηση έντασης, πάτα και άφησε τη μείωση έντασης, και μετά κράτα το πλαϊνό κουμπί μέχρι να φανεί το μήλο. Μπορεί να θέλει πάνω από 10 δευτερόλεπτα.'],
      ['Nothing: charge it for an hour and try again.', 'Τίποτα: φόρτισέ το μία ώρα και δοκίμασε ξανά.'],
      ['iPhone 7: hold the side button with volume down. 6s and older: with the Home button.', 'iPhone 7: κράτα το πλαϊνό κουμπί μαζί με τη μείωση έντασης. 6s και παλιότερα: μαζί με το κουμπί Αφετηρίας.'],
      ['Still dark: it needs service.', 'Ακόμη σβηστό: θέλει σέρβις.']] },
    android: { t: ['An Android phone that does not turn on', 'Κινητό Android που δεν ανοίγει'], from: [GOOGLE('a device that won’t charge or turn on', 'android/answer/7662405?hl=en')], steps: [
      ['Charge it for at least 30 minutes with a cable and a charger that work.', 'Φόρτισέ το τουλάχιστον 30 λεπτά με καλώδιο και φορτιστή που δουλεύουν.'],
      ['Hold the power button for about 35 seconds, then wait two minutes.', 'Κράτα πατημένο το κουμπί λειτουργίας περίπου 35 δευτερόλεπτα, και μετά περίμενε δύο λεπτά.'],
      ['Call it from another phone. If it rings and the screen stays dark, the screen is broken.', 'Κάλεσέ το από άλλο τηλέφωνο. Αν χτυπάει και η οθόνη μένει μαύρη, έχει χαλάσει η οθόνη.'],
      ['On the charger, hold volume down and power together for at least 20 seconds.', 'Πάνω στον φορτιστή, κράτα μαζί τη μείωση έντασης και το κουμπί λειτουργίας τουλάχιστον 20 δευτερόλεπτα.']] },
    phone: { list: true, t: ['A phone that does not turn on', 'Κινητό που δεν ανοίγει'], from: [APPLE('restart an unresponsive iPhone', '116940'), GOOGLE('a device that won’t charge or turn on', 'android/answer/7662405?hl=en')], steps: [
      ['Charge it first, half an hour to an hour, with a cable and a charger that work.', 'Φόρτισέ το πρώτα, από μισή ώρα ως μία, με καλώδιο και φορτιστή που δουλεύουν.'],
      ['iPhone: volume up, volume down, then hold the side button until the apple shows.', 'iPhone: αύξηση έντασης, μείωση έντασης, και μετά κράτα το πλαϊνό κουμπί μέχρι να φανεί το μήλο.'],
      ['Android: hold the power button for about 35 seconds.', 'Android: κράτα πατημένο το κουμπί λειτουργίας περίπου 35 δευτερόλεπτα.'],
      ['Call it from another phone. If it rings, only the screen is broken.', 'Κάλεσέ το από άλλο τηλέφωνο. Αν χτυπάει, έχει χαλάσει μόνο η οθόνη.']] } } },

  { has: ['frozen|froze|freez(?:e|es|ing)|stuck|not respond(?:ing)?|unresponsive|hangs?|hanging|hung|παγωσε|παγωνει|παγωμενοσ?|κολλησε|κολλαει|κολλημενοσ?|δεν ανταποκρινεται'], may: WHY, on: {
    windows: { t: ['A Windows PC that hangs', 'Υπολογιστής με Windows που κόλλησε'], from: [WINDOWS('keyboard shortcuts', 'accessibility/windows/keyboard-shortcuts-in-windows'), WINDOWS('restart your PC', 'windows/experience/restart-reboot-your-pc')], steps: [
      ['Ctrl + Shift + Esc opens Task Manager. Choose the program that hangs and press End task.', 'Με Ctrl + Shift + Esc ανοίγει η Διαχείριση Εργασιών. Διάλεξε το πρόγραμμα που κόλλησε και πάτα Τέλος εργασίας.'],
      ['Nothing opens: Ctrl + Alt + Delete, then Task Manager, or the power sign at the bottom right to restart.', 'Δεν ανοίγει τίποτα: Ctrl + Alt + Delete, και μετά Διαχείριση Εργασιών, ή το σήμα λειτουργίας κάτω δεξιά για επανεκκίνηση.'],
      ['The screen is only black: Windows key + Ctrl + Shift + B wakes it.', 'Η οθόνη είναι απλώς μαύρη: πλήκτρο Windows + Ctrl + Shift + B την ξυπνάει.'],
      ['The last step: hold the power button until it goes off, wait a little and press it again. What you had not saved is lost.', 'Τελευταία λύση: κράτα πατημένο το κουμπί λειτουργίας μέχρι να σβήσει, περίμενε λίγο και πάτα το ξανά. Ό,τι δεν είχες σώσει χάνεται.']] },
    mac: { t: ['A Mac that hangs', 'Mac που κόλλησε'], from: [APPLE('force an app to quit', '102586'), APPLE('shut down or restart your Mac', 'mac-help/shut-down-or-restart-your-mac-mchlp2522/mac')], steps: [
      ['Press Option, Command and Esc together, choose the app that hangs and press Force Quit.', 'Πάτα μαζί Option, Command και Esc, διάλεξε την εφαρμογή που κόλλησε και πάτα Αναγκαστική έξοδος.'],
      ['Then restart: Apple menu, Restart.', 'Μετά κάνε επανεκκίνηση: μενού Apple, Επανεκκίνηση.'],
      ['Nothing answers: hold the power button, or Touch ID, for up to 10 seconds until it goes off, then press it again. What you had not saved can be lost.', 'Δεν ανταποκρίνεται τίποτα: κράτα το κουμπί λειτουργίας, ή το Touch ID, ως 10 δευτερόλεπτα μέχρι να σβήσει, και πάτα το ξανά. Ό,τι δεν είχες σώσει μπορεί να χαθεί.']] } } },

  { has: ['do not disturb|dnd|focus mode|silence (?:all )?(?:calls|notifications)|μην ενοχλειτε|(?:λειτουργια )?μην ενοχλησησ'], name: true, may: 'turn|switch|set|put|activate|enable|disable|off|up|use|schedule|mode|night|at|allow|calls|ενεργοποιηση|ενεργοποιησω|απενεργοποιηση|ανοιγω|ανοιξω|κλεινω|κλεισω|βαζω|βαλω|βγαζω|βγαλω|κανω|νυχτα|λειτουργια', none: 'phone', on: {
    iphone: { t: ['Do Not Disturb on an iPhone', 'Μην ενοχλείτε στο iPhone'], from: [APPLE('Do Not Disturb', '105112')], steps: [
      ['Swipe down from the top right corner, hold Focus and tap Do Not Disturb. Tap it again to switch it off.', 'Σύρε από την πάνω δεξιά γωνία προς τα κάτω, κράτα πατημένη τη Συγκέντρωση (Focus) και πάτα Μην ενοχλείτε. Πάτα ξανά για να κλείσει.'],
      ['Every night by itself: Settings, Focus, Do Not Disturb, Set a Schedule.', 'Κάθε νύχτα μόνο του: Ρυθμίσεις, Συγκέντρωση (Focus), Μην ενοχλείτε, ορισμός προγράμματος.'],
      ['Who may still reach you: on the same page, the people and apps whose notifications are allowed.', 'Ποιοι μπορούν να σε βρουν: στην ίδια σελίδα, τα άτομα και οι εφαρμογές που επιτρέπονται.'],
      ['No calls come through and it is off? Look if another Focus is on, such as Sleep or Work.', 'Δεν έρχονται κλήσεις ενώ είναι κλειστό; Δες μήπως είναι ανοιχτή άλλη Συγκέντρωση, όπως Ύπνος ή Εργασία.']] },
    android: { t: ['Do Not Disturb on Android', 'Μην ενοχλείτε σε Android'], from: [GOOGLE('Modes and Do Not Disturb', 'android/answer/9069335?hl=en')], steps: [
      ['Swipe down from the top and tap Do Not Disturb, or Settings, Modes, Do Not Disturb, Turn on now.', 'Σύρε από πάνω προς τα κάτω και πάτα Μην ενοχλείτε, ή Ρυθμίσεις, Λειτουργίες, Μην ενοχλείτε, Ενεργοποίηση τώρα.'],
      ['Who may still ring: in the same mode, Notification filters, People. Repeat callers lets through a second call from the same number within 15 minutes.', 'Ποιοι μπορούν να καλέσουν: στην ίδια λειτουργία, Φίλτρα ειδοποιήσεων, Άτομα. Υπάρχει και επιλογή να χτυπάει όταν σε καλεί το ίδιο άτομο δεύτερη φορά μέσα σε 15 λεπτά.'],
      ['Some phones have it under Sound.', 'Σε μερικά κινητά είναι στον Ήχο.']] },
    phone: { list: true, t: ['Do Not Disturb', 'Μην ενοχλείτε'], from: [APPLE('Do Not Disturb', '105112'), GOOGLE('Modes and Do Not Disturb', 'android/answer/9069335?hl=en')], steps: [
      ['iPhone: swipe down from the top right corner, hold Focus, Do Not Disturb. For every night: Settings, Focus, Do Not Disturb, Set a Schedule.', 'iPhone: σύρε από την πάνω δεξιά γωνία προς τα κάτω, κράτα πατημένη τη Συγκέντρωση (Focus), Μην ενοχλείτε. Για κάθε νύχτα: Ρυθμίσεις, Συγκέντρωση (Focus), Μην ενοχλείτε, ορισμός προγράμματος.'],
      ['Android: swipe down from the top, Do Not Disturb. The people who may still ring are in Settings, Modes.', 'Android: σύρε από πάνω προς τα κάτω, Μην ενοχλείτε. Τα άτομα που μπορούν να καλέσουν είναι στις Ρυθμίσεις, Λειτουργίες.']] } } },

  { has: ['notifications?|ειδοποιησ(?:εισ|η|εων)', 'turn(?:ing)? off|off|stop(?:ping)?|disable|mute|block|silence|απενεργοποιηση|απενεργοποιησω|κλεισω|κλεινω|σταματησω|βγαλω'], may: 'apps?|all|annoying|εφαρμογ(?:η|ησ|εσ|ων)|ολεσ', on: { android: { t: ['Notifications of an app on Android', 'Ειδοποιήσεις εφαρμογής σε Android'], from: [GOOGLE('control notifications', 'android/answer/9079661?hl=en')], steps: [
    ['When one comes: hold it, tap the settings sign and switch All notifications off.', 'Όταν έρθει μία: κράτα την πατημένη, πάτα το σήμα των ρυθμίσεων και κλείσε το Όλες οι ειδοποιήσεις.'],
    ['Or Settings, Notifications, App notifications, the app. You can also switch off only one kind.', 'Ή Ρυθμίσεις, Ειδοποιήσεις, Ειδοποιήσεις εφαρμογών, η εφαρμογή. Μπορείς να κλείσεις και μόνο ένα είδος.']] } } },

  { has: ['bluetooth', 'connect(?:ing)?|pair(?:ing)?|add|turn on|forget|unpair|συνδεσω|συνδεω|συνδεση|συζευξη|ανοιξω|ανοιγω|ενεργοποιηση'], may: 'headphones?|earbuds?|speakers?|watch|devices?|ακουστικα|ηχει(?:ο|α)|ρολοι|συσκευη(?:σ)?|συσκευεσ', on: { android: { t: ['Bluetooth on Android', 'Bluetooth σε Android'], from: [GOOGLE('connect through Bluetooth', 'nexus/answer/2819579?hl=en-GB')], steps: [
    ['Switch on the headphones or the speaker and set them to pairing.', 'Άνοιξε τα ακουστικά ή το ηχείο και βάλ’ τα σε λειτουργία σύζευξης.'],
    ['Swipe down from the top, hold Bluetooth, Pair new device, and tap the name.', 'Σύρε από πάνω προς τα κάτω, κράτα πατημένο το Bluetooth, Σύζευξη νέας συσκευής, και πάτα το όνομα.'],
    ['It asks for a code that you do not know: try 0000 or 1234.', 'Ζητάει κωδικό που δεν ξέρεις: δοκίμασε 0000 ή 1234.'],
    ['To take one off: the settings sign beside its name, Forget.', 'Για να φύγει μία: το σήμα των ρυθμίσεων δίπλα στο όνομά της, και διαγραφή.']] } } },
];
