// "How to turn on dark mode", "iphone hotspot", "recover deleted photos", "πώς βάζω δύο παράθυρα δίπλα δίπλα": more rows for devices.js, in the form that is told there.
// In our own words after the pages named with each answer, read on 25 December 2026.
const APPLE = (name, page) => [`Apple, ${name}`, `https://support.apple.com/${/^\d/.test(page) ? 'en-us/' : 'guide/'}${page}`], GOOGLE = (name, page) => [`Google, ${name}`, `https://support.google.com/${page}`], WINDOWS = (name, page) => [`Microsoft, ${name}`, `https://support.microsoft.com/en-us/windows/${page}`];
const ON = 'turn|switch|set|put|activate|enable|disable|off|use|ενεργοποιηση|ενεργοποιησω|ενεργοποιω|απενεργοποιηση|ανοιγω|ανοιξω|κλεινω|κλεισω|βαζω|βαλω|βγαζω|βγαλω|κανω|αλλαζω|αλλαξω';

export const MORE = [
  { name: true, has: ['dark (?:mode|theme|screen)|night mode|σκουρ(?:ο|α|ου) (?:θεμα(?:τοσ)?|εμφανιση|λειτουργια|οθονη)|σκοτειν(?:η|ο) (?:λειτουργια|θεμα)|νυχτερινη λειτουργια'], may: ON, none: 'phone', on: {
    iphone: { t: ['Dark Mode on an iPhone', 'Σκούρα εμφάνιση στο iPhone'], from: [APPLE('Dark Mode', '108350')], steps: [
      ['Settings, Appearance, Dark. Until iOS 26 the menu is called Display & Brightness.', 'Ρυθμίσεις, Εμφάνιση, Σκούρα. Μέχρι το iOS 26 το μενού λέγεται Οθόνη και φωτεινότητα.'],
      ['By itself at night: Automatic, then Options for the hours.', 'Μόνη της τη νύχτα: Αυτόματα, και μετά Επιλογές για τις ώρες.'],
      ['Faster: open Control Center, hold the bar of the brightness and tap Dark Mode.', 'Πιο γρήγορα: άνοιξε το Κέντρο ελέγχου, κράτα πατημένη τη μπάρα της φωτεινότητας και πάτα Σκούρα εμφάνιση.']] },
    android: { t: ['Dark theme on Android', 'Σκούρο θέμα σε Android'], from: [GOOGLE('dark theme', 'android/answer/9730472?hl=en')], steps: [
      ['Settings, Display, then switch on Dark theme.', 'Ρυθμίσεις, Οθόνη, και άνοιξε το Σκούρο θέμα.'],
      ['Battery Saver switches it on too.', 'Το ανοίγει και η Εξοικονόμηση μπαταρίας.']] },
    windows: { t: ['Dark mode in Windows 11', 'Σκούρα λειτουργία στα Windows 11'], from: [WINDOWS('colours', 'experience/personalization/personalize-your-colors-in-windows')], steps: [
      ['Settings, Personalization, Colors.', 'Ρυθμίσεις, Εξατομίκευση, Χρώματα.'],
      ['At “Choose your mode” take Dark.', 'Στην επιλογή λειτουργίας πάρε Σκούρα.'],
      ['Some programs have a setting of their own.', 'Μερικά προγράμματα έχουν δική τους ρύθμιση.']] },
    mac: { t: ['Dark appearance on a Mac', 'Σκούρα εμφάνιση στο Mac'], from: [APPLE('light or dark appearance', 'mac-help/use-a-light-or-dark-appearance-mchl52e1c2d2/mac')], steps: [
      ['System Settings, Appearance, Dark.', 'Ρυθμίσεις συστήματος, Εμφάνιση, Σκούρα.'],
      ['Faster: Control Center in the menu bar, the arrow beside Display, Dark Mode.', 'Πιο γρήγορα: Κέντρο ελέγχου στη γραμμή μενού, το βέλος δίπλα στην Οθόνη, Σκούρα εμφάνιση.']] },
    phone: { list: true, t: ['Turning on dark mode', 'Πώς ανοίγει η σκούρα εμφάνιση'], from: [APPLE('Dark Mode', '108350'), GOOGLE('dark theme', 'android/answer/9730472?hl=en'), WINDOWS('colours', 'experience/personalization/personalize-your-colors-in-windows')], steps: [
      ['iPhone: Settings, Appearance, Dark. Until iOS 26 the menu is called Display & Brightness.', 'iPhone: Ρυθμίσεις, Εμφάνιση, Σκούρα. Μέχρι το iOS 26 το μενού λέγεται Οθόνη και φωτεινότητα.'],
      ['Android: Settings, Display, Dark theme.', 'Android: Ρυθμίσεις, Οθόνη, Σκούρο θέμα.'],
      ['Windows 11: Settings, Personalization, Colors, Dark.', 'Windows 11: Ρυθμίσεις, Εξατομίκευση, Χρώματα, Σκούρα.'],
      ['Mac: System Settings, Appearance, Dark.', 'Mac: Ρυθμίσεις συστήματος, Εμφάνιση, Σκούρα.']] } } },

  { has: ['uninstall(?:ing)?|delet(?:e|ing)|remov(?:e|ing)|rid|απεγκατασταση|απεγκαταστησω|απεγκαθιστω|διαγραφη|διαγραψω|διαγραφω|σβησω|σβηνω|βγαλω|αφαιρεσω', 'apps?|programs?|programmes?|software|applications?|εφαρμογ(?:η|ησ|εσ|ων)|προγραμμα(?:τα|τοσ|των)?'], may: 'old|unused|completely|installed|εντελωσ|τελειωσ|παλια', none: 'phone', on: {
    iphone: { t: ['Deleting an app from an iPhone', 'Διαγραφή εφαρμογής από iPhone'], from: [APPLE('remove or delete apps', 'iphone/iph248b543ca/ios')], steps: [
      ['Hold the app, then Remove App, Delete App, Delete.', 'Κράτα πατημένη την εφαρμογή, και μετά Αφαίρεση εφαρμογής, Διαγραφή εφαρμογής, Διαγραφή.'],
      ['Its data on the phone goes too. What it keeps in iCloud stays.', 'Φεύγουν και τα δεδομένα της από το κινητό. Όσα έχει στο iCloud μένουν.'],
      ['Remove from Home Screen only hides it. It is still in the App Library.', 'Η αφαίρεση από την οθόνη Αφετηρίας απλώς την κρύβει. Μένει στη Βιβλιοθήκη εφαρμογών.']] },
    android: { t: ['Deleting an app on Android', 'Απεγκατάσταση εφαρμογής σε Android'], from: [GOOGLE('delete apps', 'android/answer/13627402?hl=en')], steps: [
      ['Google Play Store, your picture, Manage apps & devices, Manage.', 'Google Play Store, η εικόνα σου, Διαχείριση εφαρμογών και συσκευών, Διαχείριση.'],
      ['Choose the app and press Uninstall.', 'Διάλεξε την εφαρμογή και πάτα Απεγκατάσταση.'],
      ['What you have bought can be installed again without paying again.', 'Ό,τι έχεις αγοράσει μπαίνει ξανά χωρίς να το πληρώσεις πάλι.']] },
    windows: { t: ['Uninstalling a program in Windows 11', 'Απεγκατάσταση προγράμματος στα Windows 11'], from: [WINDOWS('uninstall or remove apps', 'apps/uninstall-or-remove-apps-and-programs-in-windows')], steps: [
      ['Settings, Apps, Installed apps.', 'Ρυθμίσεις, Εφαρμογές, Εγκατεστημένες εφαρμογές.'],
      ['Press the three dots beside it, then Uninstall.', 'Πάτα τις τρεις τελείες δίπλα της και μετά Κατάργηση εγκατάστασης.'],
      ['Not there? Search for Control Panel, then Programs, Programs and Features.', 'Δεν είναι εκεί; Ψάξε τον Πίνακα Ελέγχου, και μετά Προγράμματα, Προγράμματα και δυνατότητες.'],
      ['Some apps that come with Windows cannot be removed.', 'Μερικές εφαρμογές των Windows δεν αφαιρούνται.']] },
    mac: { t: ['Deleting an app from a Mac', 'Διαγραφή εφαρμογής από Mac'], from: [APPLE('delete or uninstall apps on Mac', '102610')], steps: [
      ['Quit the app and look in the Applications folder if it has an uninstaller of its own. That one removes the most.', 'Κλείσε την εφαρμογή και δες στον φάκελο Εφαρμογές μήπως έχει δικό της πρόγραμμα απεγκατάστασης. Αυτό καθαρίζει τα περισσότερα.'],
      ['If not, drag the app to the Trash, then Finder, Empty Trash.', 'Αν όχι, σύρε την εφαρμογή στον Κάδο, και μετά Finder, Άδειασμα Κάδου.'],
      ['The files that you made with it stay.', 'Τα αρχεία που έφτιαξες με αυτήν μένουν.'],
      ['Apps of macOS itself, such as Mail and Music, cannot be removed.', 'Οι εφαρμογές του ίδιου του macOS, όπως το Mail και το Music, δεν αφαιρούνται.']] },
    phone: { list: true, t: ['Deleting an app', 'Διαγραφή εφαρμογής'], from: [APPLE('remove or delete apps', 'iphone/iph248b543ca/ios'), GOOGLE('delete apps', 'android/answer/13627402?hl=en'), WINDOWS('uninstall or remove apps', 'apps/uninstall-or-remove-apps-and-programs-in-windows'), APPLE('delete or uninstall apps on Mac', '102610')], steps: [
      ['iPhone: hold the app, Remove App, Delete App.', 'iPhone: κράτα πατημένη την εφαρμογή, Αφαίρεση εφαρμογής, Διαγραφή εφαρμογής.'],
      ['Android: Google Play Store, your picture, Manage apps & devices, Manage, the app, Uninstall.', 'Android: Google Play Store, η εικόνα σου, Διαχείριση εφαρμογών και συσκευών, Διαχείριση, η εφαρμογή, Απεγκατάσταση.'],
      ['Windows 11: Settings, Apps, Installed apps, the three dots beside it, Uninstall.', 'Windows 11: Ρυθμίσεις, Εφαρμογές, Εγκατεστημένες εφαρμογές, οι τρεις τελείες δίπλα της, Κατάργηση εγκατάστασης.'],
      ['Mac: drag it from the Applications folder to the Trash, then empty the Trash.', 'Mac: σύρε την από τον φάκελο Εφαρμογές στον Κάδο και άδειασε τον Κάδο.']] } } },

  { name: true, has: ['hot ?spot|tethering|share (?:my )?(?:mobile |phone )?(?:internet|data|connection)|φορητο σημειο προσβασησ|(?:δωσω|δινω|μοιρασω|μοιραστω|μοιραζομαι|κοινη χρηση) (?:το |τησ? )?(?:ιντερνετ|internet|συνδεση(?:σ)?|δεδομενα)'], may: `${ON}|as|personal|mobile|wi ?fi|internet|up|password|name|connect|laptop|κωδικοσ?|αλλοσ|αλλον|αλλη`, none: 'phone', on: {
    iphone: { t: ['Personal Hotspot on an iPhone', 'Προσωπικό hotspot στο iPhone'], from: [APPLE('Personal Hotspot', '111785')], steps: [
      ['Settings, Personal Hotspot, Allow Others to Join. Stay on this screen until the other device is connected.', 'Ρυθμίσεις, Προσωπικό hotspot, Να επιτρέπεται η σύνδεση άλλων. Μείνε σε αυτή την οθόνη μέχρι να συνδεθεί η άλλη συσκευή.'],
      ['On the other device choose the name of the iPhone in the list of Wi-Fi networks and type the password that the iPhone shows.', 'Στην άλλη συσκευή διάλεξε το όνομα του iPhone στα δίκτυα Wi-Fi και γράψε τον κωδικό που δείχνει το iPhone.'],
      ['Another password: Wi-Fi Password on the same screen, at least eight Latin letters or digits.', 'Άλλος κωδικός: Κωδικός Wi-Fi στην ίδια οθόνη, τουλάχιστον οκτώ λατινικά γράμματα ή αριθμοί.'],
      ['Grey? Mobile data must be on, and your plan must allow it.', 'Είναι γκρι; Πρέπει να είναι ανοιχτά τα δεδομένα κινητής και να το επιτρέπει το πρόγραμμά σου.']] },
    android: { t: ['Hotspot on Android', 'Σημείο πρόσβασης σε Android'], from: [GOOGLE('hotspot and tethering', 'android/answer/9059108?hl=en')], steps: [
      ['Swipe down from the top and hold Hotspot.', 'Σύρε από πάνω προς τα κάτω και κράτα πατημένο το Σημείο πρόσβασης Wi-Fi.'],
      ['Switch on Wi-Fi hotspot. Name and password are on the same screen.', 'Άνοιξέ το με τον διακόπτη. Το όνομα και ο κωδικός είναι στην ίδια οθόνη.'],
      ['Choose that name on the other device.', 'Διάλεξε αυτό το όνομα στην άλλη συσκευή.']] },
    phone: { list: true, t: ['Sharing the internet of your phone', 'Ίντερνετ από το κινητό σε άλλη συσκευή'], from: [APPLE('Personal Hotspot', '111785'), GOOGLE('hotspot and tethering', 'android/answer/9059108?hl=en')], steps: [
      ['iPhone: Settings, Personal Hotspot, Allow Others to Join. The password is on the same screen.', 'iPhone: Ρυθμίσεις, Προσωπικό hotspot, Να επιτρέπεται η σύνδεση άλλων. Ο κωδικός είναι στην ίδια οθόνη.'],
      ['Android: swipe down from the top, hold Hotspot, and switch on Wi-Fi hotspot.', 'Android: σύρε από πάνω προς τα κάτω, κράτα πατημένο το Σημείο πρόσβασης Wi-Fi και άνοιξέ το με τον διακόπτη.'],
      ['Then choose the name of the phone in the Wi-Fi list of the other device. It uses the data of your plan.', 'Μετά διάλεξε το όνομα του κινητού στα δίκτυα Wi-Fi της άλλης συσκευής. Χρησιμοποιεί τα δεδομένα του προγράμματός σου.']] } } },

  { has: ['recover(?:ing)?|restor(?:e|ing)|back|undelete|retrieve|find|ανακτηση|ανακτησω|επαναφορα|επαναφερω|φερω|πισω|ξαναβρω|βρω', 'deleted|lost|erased|διαγραμμεν(?:εσ|ων|α|ησ)|σβησμεν(?:εσ|ων|α|ησ)|εσβησα|διεγραψα|χαμεν(?:εσ|ων)', 'photos?|pictures?|pics?|images?|videos?|φωτογραφι(?:εσ|ων|α|ασ)|φωτο|βιντεο'], may: 'accidentally|them|again|gallery|που|τισ|κατα λαθοσ|παρω', none: 'phone', on: {
    iphone: { t: ['Deleted photos on an iPhone', 'Σβησμένες φωτογραφίες στο iPhone'], from: [APPLE('recover deleted photos', '124460')], steps: [
      ['Photos, swipe up, Recently Deleted under Utilities, View Album.', 'Φωτογραφίες, σύρε προς τα πάνω, Πρόσφατα διαγραμμένα στις Λειτουργίες, Προβολή άλμπουμ.'],
      ['Tap the photo and Recover. For many: Select, then the button with the dots, Recover.', 'Πάτα τη φωτογραφία και Ανάκτηση. Για πολλές: Επιλογή, και μετά το κουμπί με τις τελείες, Ανάκτηση.'],
      ['They stay there for 30 days. After that they are gone for good, unless a backup has them.', 'Μένουν εκεί 30 ημέρες. Μετά χάνονται οριστικά, εκτός αν υπάρχουν σε αντίγραφο ασφαλείας.']] },
    android: { t: ['Deleted photos in Google Photos', 'Σβησμένες φωτογραφίες στις Φωτογραφίες Google'], from: [GOOGLE('restore photos', 'photos/answer/9343482')], steps: [
      ['Google Photos, Collections, Trash.', 'Φωτογραφίες Google, Συλλογές, Κάδος απορριμμάτων.'],
      ['Hold the photo and tap Restore.', 'Κράτα πατημένη τη φωτογραφία και πάτα Επαναφορά.'],
      ['They stay there for 30 days. After that they cannot come back.', 'Μένουν εκεί 30 ημέρες. Μετά δεν γυρίζουν.']] },
    phone: { list: true, t: ['Getting deleted photos back', 'Ανάκτηση σβησμένων φωτογραφιών'], from: [APPLE('recover deleted photos', '124460'), GOOGLE('restore photos', 'photos/answer/9343482')], steps: [
      ['iPhone: Photos, swipe up, Recently Deleted, the photo, Recover.', 'iPhone: Φωτογραφίες, σύρε προς τα πάνω, Πρόσφατα διαγραμμένα, η φωτογραφία, Ανάκτηση.'],
      ['Google Photos: Collections, Trash, hold the photo, Restore.', 'Φωτογραφίες Google: Συλλογές, Κάδος απορριμμάτων, κράτα πατημένη τη φωτογραφία, Επαναφορά.'],
      ['Both keep them for 30 days. After that they are gone for good, unless a backup has them.', 'Και στα δύο μένουν 30 ημέρες. Μετά χάνονται οριστικά, εκτός αν υπάρχουν σε αντίγραφο ασφαλείας.']] } } },

  { has: ['battery|μπαταρια(?:σ)?', 'drain(?:s|ing|ed)?|dies|dying|sav(?:e|ing)|last(?:s|ing)?|improve|extend|health|τελειωνει|αδειαζει|πεφτει|κραταει|κρατησει|εξοικονομηση|οικονομια|διαρκεια|υγεια'], may: 'why|so|too|fast|faster|quickly|longer|power|mode|low|life|γιατι|λιγο|πολυ|δεν|γρηγορα|περισσοτερο|τοσο', none: ['phone', /drain|dies|last|sav(?:e|ing)|τελειων|αδειαζ|πεφτει|κρατ|εξοικον|οικονομ/], on: {
    iphone: { t: ['The battery of an iPhone', 'Η μπαταρία του iPhone'], from: [APPLE('a battery that drains too quickly', '120745')], steps: [
      ['Settings, Battery shows which apps use the most, and advice if there is any.', 'Ρυθμίσεις, Μπαταρία: φαίνεται ποιες εφαρμογές ξοδεύουν περισσότερο, και συμβουλές αν υπάρχουν.'],
      ['Low Power Mode is on the same screen. It goes off by itself above 80%.', 'Η Λειτουργία χαμηλής ισχύος είναι στην ίδια οθόνη. Κλείνει μόνη της πάνω από 80%.'],
      ['A weak signal costs a lot. Use Wi-Fi where there is one.', 'Το αδύναμο σήμα ξοδεύει πολύ. Βάλε Wi-Fi όπου υπάρχει.'],
      ['After an update wait a few days, because it still works in the background.', 'Μετά από ενημέρωση περίμενε λίγες ημέρες, γιατί δουλεύει ακόμη στο παρασκήνιο.'],
      ['Battery Health on the same screen says Service: the battery is worn out and should be replaced.', 'Αν η Υγεία μπαταρίας γράφει Σέρβις, η μπαταρία έχει φθαρεί και θέλει αλλαγή.']] },
    phone: { list: true, t: ['A battery that empties quickly', 'Μπαταρία που τελειώνει γρήγορα'], from: [APPLE('a battery that drains too quickly', '120745'), GOOGLE('battery life', 'android/answer/7664692?hl=en')], steps: [
      ['Look which app uses the most: Settings, Battery.', 'Δες ποια εφαρμογή ξοδεύει περισσότερο: Ρυθμίσεις, Μπαταρία.'],
      ['Less brightness, a screen that goes off sooner, dark theme, Wi-Fi in the place of mobile data.', 'Λιγότερη φωτεινότητα, οθόνη που σβήνει νωρίτερα, σκούρο θέμα, Wi-Fi αντί για δεδομένα κινητής.'],
      ['Low Power Mode on an iPhone and Battery Saver on Android are on the same screen.', 'Η Λειτουργία χαμηλής ισχύος στο iPhone και η Εξοικονόμηση μπαταρίας σε Android είναι στην ίδια οθόνη.'],
      ['Restart the phone and update it. Right after an update it can take a few days to settle.', 'Κάνε επανεκκίνηση και ενημέρωση. Αμέσως μετά από ενημέρωση μπορεί να θέλει λίγες ημέρες.'],
      ['Keep it away from heat.', 'Μην το αφήνεις στη ζέστη.']] } } },

  { has: ['transfer(?:ring)?|move|import|copy|send|get|upload|download|put|μεταφορα|μεταφερω|περασω|περναω|στειλω|στελνω|κατεβασω|αντιγραφη|αντιγραψω', 'photos?|pictures?|pics?|images?|videos?|files|φωτογραφι(?:εσ|ων|α)|φωτο|βιντεο|αρχει(?:α|ων)', 'computers?|pc|laptop|mac(?:book)?(?: (?:pro|air))?|windows(?: 1[01])?|υπολογιστη|λαπτοπ'], may: 'all|ολεσ|usb|cable|καλωδιο', on: Object.fromEntries(['iphone', 'android', 'windows', 'mac'].map(k => [k, {
    iphone: { t: ['Photos from an iPhone to a computer', 'Φωτογραφίες από iPhone σε υπολογιστή'], from: [APPLE('transfer photos', '120267')], steps: [
      ['Connect the iPhone with its cable, unlock it and tap Trust.', 'Σύνδεσε το iPhone με το καλώδιο, ξεκλείδωσέ το και πάτα Εμπιστοσύνη.'],
      ['Mac: open Photos, choose the iPhone at the side, then Import All New Items.', 'Mac: άνοιξε τις Φωτογραφίες, διάλεξε το iPhone στο πλάι και πάτα εισαγωγή όλων των νέων.'],
      ['Windows: install Apple Devices from the Microsoft Store first, then import in the Photos app of Microsoft.', 'Windows: βάλε πρώτα την εφαρμογή Apple Devices από το Microsoft Store, και μετά κάνε εισαγωγή στην εφαρμογή Φωτογραφίες της Microsoft.'],
      ['Without a cable: AirDrop to a Mac, or icloud.com if you use iCloud Photos.', 'Χωρίς καλώδιο: AirDrop σε Mac, ή icloud.com αν χρησιμοποιείς τις Φωτογραφίες iCloud.']] },
    android: { t: ['Files from Android to a computer', 'Αρχεία από Android σε υπολογιστή'], from: [GOOGLE('transfer files to a computer', 'android/answer/9064445?hl=en-GB')], steps: [
      ['Unlock the phone and connect it to the Windows PC with a USB cable.', 'Ξεκλείδωσε το κινητό και σύνδεσέ το με καλώδιο USB στον υπολογιστή με Windows.'],
      ['Tap the message about USB charging on the phone and choose File transfer.', 'Πάτα στο κινητό την ειδοποίηση για τη φόρτιση μέσω USB και διάλεξε Μεταφορά αρχείων.'],
      ['Drag the files from the window that opens. Photos are in the folder DCIM.', 'Σύρε τα αρχεία από το παράθυρο που ανοίγει. Οι φωτογραφίες είναι στον φάκελο DCIM.'],
      ['Without a cable: Quick Share for Windows, or Google Photos and Google Drive in any browser.', 'Χωρίς καλώδιο: Quick Share για Windows, ή οι Φωτογραφίες Google και το Google Drive σε οποιοδήποτε πρόγραμμα περιήγησης.']] },
  }[k] || { list: true, t: ['Photos from a phone to a computer', 'Φωτογραφίες από το κινητό στον υπολογιστή'], from: [APPLE('transfer photos', '120267'), GOOGLE('transfer files to a computer', 'android/answer/9064445?hl=en-GB')], steps: [
    ['iPhone to a Mac: cable, Trust, then Photos, Import All New Items.', 'iPhone σε Mac: καλώδιο, Εμπιστοσύνη, και μετά Φωτογραφίες, εισαγωγή όλων των νέων.'],
    ['iPhone to Windows: install Apple Devices from the Microsoft Store, connect the cable, tap Trust, and import in the Photos app.', 'iPhone σε Windows: βάλε την εφαρμογή Apple Devices από το Microsoft Store, σύνδεσε το καλώδιο, πάτα Εμπιστοσύνη και κάνε εισαγωγή στην εφαρμογή Φωτογραφίες.'],
    ['Android to Windows: cable, tap the message about USB on the phone, File transfer, then the folder DCIM.', 'Android σε Windows: καλώδιο, πάτα στο κινητό την ειδοποίηση για το USB, Μεταφορά αρχείων, και μετά ο φάκελος DCIM.'],
    ['Without a cable: icloud.com or Google Photos in the browser of the computer.', 'Χωρίς καλώδιο: icloud.com ή Φωτογραφίες Google στο πρόγραμμα περιήγησης του υπολογιστή.']] }])) },

  { has: ['mirror(?:ing)?|cast(?:ing)?|airplay|connect(?:ing)?|show|συνδεση|συνδεσω|συνδεω|δειξω|δειχνω|βλεπω|καθρεφτισμοσ?|κατοπτρισμοσ|προβολη', 'tv|television|smart tv|screen mirror(?:ing)?|κατοπτρισμοσ οθονησ|τηλεορασησ?'], may: 'screen|οθονη(?:σ)?', none: ['phone', /mirror|cast|κατοπτρ|καθρεφτ/], on: {
    iphone: { t: ['The screen of an iPhone on a TV', 'Η οθόνη του iPhone στην τηλεόραση'], from: [APPLE('AirPlay', '102661')], steps: [
      ['The iPhone and an Apple TV or a TV with AirPlay must be on the same Wi-Fi.', 'Το iPhone και ένα Apple TV ή μια τηλεόραση με AirPlay πρέπει να είναι στο ίδιο Wi-Fi.'],
      ['Swipe down from the top right corner and tap Screen Mirroring, then the TV.', 'Σύρε από την πάνω δεξιά γωνία προς τα κάτω, πάτα Κατοπτρισμός οθόνης, και μετά την τηλεόραση.'],
      ['If the TV shows a code, type it on the iPhone.', 'Αν η τηλεόραση δείξει έναν κωδικό, γράψ’ τον στο iPhone.'],
      ['To stop: Screen Mirroring again, Stop Mirroring.', 'Για να σταματήσει: πάλι Κατοπτρισμός οθόνης, Διακοπή.'],
      ['Only a video: tap the sign of AirPlay in the app that plays it.', 'Μόνο ένα βίντεο: πάτα το σήμα του AirPlay στην εφαρμογή που το παίζει.']] },
    phone: { list: true, t: ['From the phone to the TV', 'Από το κινητό στην τηλεόραση'], from: [APPLE('AirPlay', '102661'), GOOGLE('cast to Google TV', 'googletv/answer/10049912?hl=en')], steps: [
      ['Phone and TV must be on the same Wi-Fi.', 'Το κινητό και η τηλεόραση πρέπει να είναι στο ίδιο Wi-Fi.'],
      ['iPhone, with an Apple TV or a TV with AirPlay: swipe down from the top right corner, Screen Mirroring, the TV.', 'iPhone, με Apple TV ή τηλεόραση με AirPlay: σύρε από την πάνω δεξιά γωνία προς τα κάτω, Κατοπτρισμός οθόνης, η τηλεόραση.'],
      ['Android, with Google TV or Chromecast: open the video in its app, tap the sign Cast and choose the TV.', 'Android, με Google TV ή Chromecast: άνοιξε το βίντεο στην εφαρμογή του, πάτα το σήμα μετάδοσης και διάλεξε την τηλεόραση.'],
      ['For the whole screen of an Android phone the name of the button depends on the maker.', 'Για όλη την οθόνη ενός Android το όνομα του κουμπιού εξαρτάται από τον κατασκευαστή.']] } } },

  { has: ['print(?:ing)?|εκτυπωσω|εκτυπωνω|εκτυπωση|τυπωσω|τυπωνω'], may: 'airprint|photos?|documents?|pdf|e ?mails?|εγγραφ(?:ο|α)|φωτογραφι(?:α|εσ)', on: { iphone: { t: ['Printing from an iPhone', 'Εκτύπωση από iPhone'], from: [APPLE('AirPrint', '109349')], steps: [
    ['The printer needs AirPrint and the same Wi-Fi as the iPhone.', 'Ο εκτυπωτής πρέπει να έχει AirPrint και να είναι στο ίδιο Wi-Fi με το iPhone.'],
    ['Open what you want to print and tap the Share button, then Print.', 'Άνοιξε αυτό που θέλεις και πάτα το κουμπί κοινής χρήσης, και μετά Εκτύπωση.'],
    ['Choose the printer, the pages and the copies, then Print at the top right.', 'Διάλεξε εκτυπωτή, σελίδες και αντίτυπα, και μετά Εκτύπωση πάνω δεξιά.']] } } },

  { has: ['shar(?:e|ing)|send(?:ing)?|κοινοποιηση|κοινοποιησω|στειλω|στελνω|μοιρασω|μοιραστω', 'location|where i am|τοποθεσια(?:σ)?'], may: 'live|current|someone|stop|find my|messages?|imessage|ζωντανη|σε καποιον', on: { iphone: { t: ['Sharing where you are from an iPhone', 'Κοινοποίηση τοποθεσίας από iPhone'], from: [APPLE('share your location', '105104')], steps: [
    ['Messages: open the conversation, the plus button, Location, and for how long.', 'Μηνύματα: άνοιξε τη συνομιλία, το κουμπί με το συν, Τοποθεσία, και για πόση ώρα.'],
    ['Find My: People, the plus button, Share My Location, and for how long.', 'Εύρεση: Άτομα, το κουμπί με το συν, Κοινή χρήση της τοποθεσίας μου, και για πόση ώρα.'],
    ['To stop: Find My, People, the person, Stop Sharing My Location. The other person gets no message about it.', 'Για να σταματήσει: Εύρεση, Άτομα, το άτομο, διακοπή κοινής χρήσης. Το άλλο άτομο δεν παίρνει ειδοποίηση.']] } } },

  { has: ['(?:second|two|2|dual|external|extra|another|multiple|δευτερη|δυο|εξωτερικη|πολλεσ) (?:monitors?|screens?|displays?|οθον(?:η|εσ))'], name: true, may: `${ON}|connect|add|extend|duplicate|detect(?:ed)?|not|up|working|συνδεω|συνδεσω|συνδεση|βλεπει|δεν`, none: 'windows', on: { windows: { t: ['A second screen in Windows 11', 'Δεύτερη οθόνη στα Windows 11'], from: [WINDOWS('multiple monitors', 'set-up-dual-monitors-on-windows-3d5c15dc-cc63-d850-aeb6-b41778147554')], steps: [
    ['Connect the cable, then press Windows key + P. Extend gives you more room, Duplicate shows the same on both.', 'Σύνδεσε το καλώδιο και πάτα πλήκτρο Windows + P. Με την επέκταση έχεις περισσότερο χώρο, με τον διπλασιασμό δείχνουν και οι δύο το ίδιο.'],
    ['It does not show: Settings, System, Display, Multiple displays, Detect. Check the cable too.', 'Δεν φαίνεται: Ρυθμίσεις, Σύστημα, Οθόνη, Πολλές οθόνες, Εντοπισμός. Κοίτα και το καλώδιο.'],
    ['The mouse leaves on the wrong side: in Settings, System, Display drag the two pictures to where the screens stand, then Apply.', 'Το ποντίκι βγαίνει από τη λάθος πλευρά: στο Ρυθμίσεις, Σύστημα, Οθόνη σύρε τις δύο εικόνες όπως είναι οι οθόνες και πάτα Εφαρμογή.']] } } },

  { has: ['split (?:the )?screen|side by side|snap|two windows|split view|διπλα διπλα|διαιρεση οθονησ|χωρισω την οθονη|μοιρασω την οθονη|δυο παραθυρα'], may: 'windows?(?: 1[01])?|put|show|view|apps?|screens?|open|have|παραθυρα|εφαρμογεσ|οθονη|βαλω|βαζω|ανοιξω', none: ['windows', /window|split screen|παραθυρ|οθον/], on: {
    windows: { t: ['Two windows side by side in Windows 11', 'Δύο παράθυρα δίπλα δίπλα στα Windows 11'], from: [WINDOWS('multitasking', 'how-to-multitask-in-windows-b4fa0333-98f8-ef43-e25c-06d4fb1d6960')], steps: [
      ['Click the first window and press Windows key + left arrow, or drag it to the left edge.', 'Κάνε κλικ στο πρώτο παράθυρο και πάτα πλήκτρο Windows + αριστερό βέλος, ή σύρε το στην αριστερή άκρη.'],
      ['The others show as small pictures on the other half. Click the one that you want there.', 'Στο άλλο μισό φαίνονται τα υπόλοιπα σαν μικρές εικόνες. Κάνε κλικ σε αυτό που θέλεις.'],
      ['More room: Windows key + Tab, New desktop. Windows key + Ctrl + arrow goes from one desktop to the other.', 'Περισσότερος χώρος: πλήκτρο Windows + Tab, νέα επιφάνεια εργασίας. Με πλήκτρο Windows + Ctrl + βέλος πας από τη μία στην άλλη.']] },
    mac: { t: ['Two windows side by side on a Mac', 'Δύο παράθυρα δίπλα δίπλα στο Mac'], from: [APPLE('Split View', 'mac-help/use-apps-in-split-view-mchl4fbe2921/mac')], steps: [
      ['Hold the pointer on the green button of the window, then Full Screen, Left of Screen or Right of Screen.', 'Κράτα τον δείκτη πάνω στο πράσινο κουμπί του παραθύρου, και μετά πλήρης οθόνη, αριστερά ή δεξιά.'],
      ['Click the window for the other half.', 'Κάνε κλικ στο παράθυρο για το άλλο μισό.'],
      ['Back: the green button again, Move Window to Desktop.', 'Πίσω: πάλι το πράσινο κουμπί, μετακίνηση στην επιφάνεια εργασίας.']] } } },

  { has: ['re ?start(?:ing)?|reboot(?:ing)?|επανεκκινηση|επανεκκινησω'], may: 'force|κανω', on: { mac: { t: ['Restarting a Mac', 'Επανεκκίνηση του Mac'], from: [APPLE('shut down or restart your Mac', 'mac-help/shut-down-or-restart-your-mac-mchlp2522/mac')], steps: [
    ['Apple menu, Restart. Untick “Reopen windows when logging back in” if you want to begin with nothing open.', 'Μενού Apple, Επανεκκίνηση. Βγάλε το σημάδι για το άνοιγμα των παραθύρων ξανά, αν θέλεις να ξεκινήσει χωρίς τίποτα ανοιχτό.'],
    ['It does not answer: hold the power button until it goes off, then press it again. What you had not saved can be lost.', 'Δεν ανταποκρίνεται: κράτα πατημένο το κουμπί λειτουργίας μέχρι να σβήσει, και πάτα το ξανά. Ό,τι δεν είχες σώσει μπορεί να χαθεί.']] }, windows: { t: ['Restarting a Windows PC', 'Επανεκκίνηση υπολογιστή με Windows'], from: [WINDOWS('restart your PC', 'experience/restart-reboot-your-pc')], steps: [
    ['Start, then Power, then Restart.', 'Έναρξη, μετά Ενέργεια, μετά Επανεκκίνηση.'],
    ['It hangs: save what you can, then hold the power button until it goes off, wait a little and press it again.', 'Έχει κολλήσει: σώσε ό,τι μπορείς, κράτα πατημένο το κουμπί λειτουργίας μέχρι να σβήσει, περίμενε λίγο και πάτα το ξανά.']] } } },
];
