// "Laptop won't turn on", "δεν φορτίζει το λάπτοπ", "no sound on my computer", "tv no signal", "ο εκτυπωτής δεν τυπώνει": a computer, or what hangs on it, that does not do its work. Phones are in device-care.js.
// Read on 26 December 2026 at the pages that each answer names. In our own words. No DOM and no network.
import { card, fits, reading } from './rows.js';

const LABEL = ['COMPUTERS', 'ΥΠΟΛΟΓΙΣΤΕΣ'], MS = (name, path) => [`Microsoft Support: ${name}`, 'https://support.microsoft.com/en-us/windows/hardware/' + path];
const HP = ['HP: a laptop that won’t turn on', 'https://www.hp.com/us-en/shop/tech-takes/how-do-i-fix-laptop-that-wont-turn-on'], APPLE = ['Apple Support: a Mac that doesn’t turn on', 'https://support.apple.com/en-us/102623'], USD = ['University of South Dakota: a laptop that does not charge', 'https://td.usd.edu/TDClient/33/Portal/KB/Article/461/Laptop-is-Not-Charging-or-Powering-On'], GOOGLE = ['Android Help: a phone that you can’t unlock', 'https://support.google.com/android/answer/7663172?hl=en'];
const MSPASS = ['Microsoft Support: a forgotten password', 'https://support.microsoft.com/en-us/accounts-billing/manage/reset-a-forgotten-microsoft-account-password'];
const X = {
  power: { ask: ['A laptop that does not turn on', 'Laptop που δεν ανοίγει'], steps: [
    ['Unplug the charger, and take the battery out if it comes out.', 'Βγάλε τον φορτιστή, και την μπαταρία αν βγαίνει.'],
    ['Hold the power button for 15 seconds, then plug the charger in and try again.', 'Κράτα πατημένο το κουμπί λειτουργίας 15 δευτερόλεπτα, βάλε τον φορτιστή και δοκίμασε ξανά.'],
    ['Look for the light of the charger. Try another socket on the wall, not a power strip.', 'Κοίτα αν ανάβει το λαμπάκι του φορτιστή. Δοκίμασε άλλη πρίζα στον τοίχο, όχι πολύπριζο.'],
    ['Leave it to charge for half an hour, then try once more.', 'Άφησέ το να φορτίσει μισή ώρα και δοκίμασε άλλη μία φορά.'],
    ['Lights and fan, but a dark screen: turn the brightness up and connect another screen.', 'Έχει φώτα και ανεμιστήρα αλλά μαύρη οθόνη: ανέβασε τη φωτεινότητα και σύνδεσε άλλη οθόνη.'],
  ], lines: [['Beeps are a code: count the long and the short ones and look them up for your model.', 'Τα μπιπ είναι κωδικός: μέτρα τα μακριά και τα σύντομα και ψάξε τι σημαίνουν στο μοντέλο σου.']], from: [HP] },
  tower: { ask: ['A computer that does not turn on', 'Υπολογιστής που δεν ανοίγει'], steps: [
    ['Look at the switch on the back of the case, beside the power cable: it should stand on “I”.', 'Δες τον διακόπτη πίσω στο κουτί, δίπλα στο καλώδιο ρεύματος: πρέπει να είναι στο «I».'],
    ['Plug the cable straight into the wall, not into a power strip, and try the socket with a lamp.', 'Βάλε το καλώδιο απευθείας στον τοίχο, όχι σε πολύπριζο, και δοκίμασε την πρίζα με ένα φωτιστικό.'],
    ['Pull the power cable and everything on USB. Hold the power button for half a minute, plug the cable in again and try.', 'Βγάλε το καλώδιο ρεύματος και ό,τι είναι σε USB. Κράτα πατημένο το κουμπί λειτουργίας μισό λεπτό, βάλε ξανά το καλώδιο και δοκίμασε.'],
    ['Try another power cable of the same kind, if you have one.', 'Δοκίμασε άλλο ίδιο καλώδιο ρεύματος, αν έχεις.'],
    ['No light and no fan after that: most likely the power supply, and that is work for a repair shop.', 'Αν δεν ανάβει τίποτα και δεν γυρίζει ανεμιστήρας, μάλλον φταίει το τροφοδοτικό, και αυτό θέλει τεχνικό.'],
  ], lines: [['Beeps are a code: count the long and the short ones and look them up for your model.', 'Τα μπιπ είναι κωδικός: μέτρα τα μακριά και τα σύντομα και ψάξε τι σημαίνουν στο μοντέλο σου.']], from: [['Dell', 'https://www.dell.com/support/kbdoc/en-us/000125186/how-to-troubleshoot-power-issue-on-a-dell-desktop-or-all-in-one'], ['Intel', 'https://www.intel.com/content/www/us/en/gaming/resources/why-wont-my-computer-turn-on.html']] },
  mac: { ask: ['A Mac that does not turn on', 'Mac που δεν ανοίγει'], steps: [
    ['Check the cable and the socket, and try another cable or charger that fits.', 'Έλεγξε το καλώδιο και την πρίζα, και δοκίμασε άλλο καλώδιο ή φορτιστή που ταιριάζει.'],
    ['Hold the power button, or Touch ID, for about 10 seconds. Let go and press it once.', 'Κράτα πατημένο το κουμπί λειτουργίας, ή το Touch ID, περίπου 10 δευτερόλεπτα. Άφησέ το και πάτα το μία φορά.'],
    ['Unplug everything else, such as drives and hubs, and do the same again.', 'Βγάλε ό,τι άλλο είναι συνδεμένο, όπως δίσκους και hub, και κάνε ξανά το ίδιο.'],
    ['Still dark: it needs service.', 'Ακόμη σβηστό: θέλει σέρβις.'],
  ], from: [APPLE] },
  charge: { ask: ['A laptop that does not charge', 'Laptop που δεν φορτίζει'], steps: [
    ['Try another socket on the wall, then another charger that fits the laptop.', 'Δοκίμασε άλλη πρίζα στον τοίχο, και μετά άλλον φορτιστή που ταιριάζει στο laptop.'],
    ['Look at the port and the cable: dust, a bent pin, a plug that sits loose.', 'Κοίτα την υποδοχή και το καλώδιο: σκόνη, στραβή ακίδα, βύσμα που παίζει.'],
    ['Turn it off, unplug it and hold the power button for 30 seconds. Then plug it in and start it.', 'Κλείσ’ το, βγάλ’ το από την πρίζα και κράτα πατημένο το κουμπί λειτουργίας 30 δευτερόλεπτα. Μετά βάλε τον φορτιστή και άνοιξέ το.'],
    ['Install the updates of the system.', 'Κάνε τις ενημερώσεις του συστήματος.'],
  ], lines: [['It stops short of 100%? Many laptops do that on purpose, to spare the battery.', 'Σταματά πριν από το 100%; Πολλά laptop το κάνουν επίτηδες, για να κρατήσει η μπαταρία.']], from: [USD, HP] },
  hot: { ask: ['A laptop that gets hot or loud', 'Laptop που ζεσταίνεται ή κάνει θόρυβο'], steps: [
    ['Put it on a hard, flat surface, not on a bed or a cushion.', 'Βάλ’ το σε σκληρή, επίπεδη επιφάνεια, όχι σε κρεβάτι ή μαξιλάρι.'],
    ['Turn it off, unplug it and blow the dust out of the vents with compressed air.', 'Κλείσ’ το, βγάλ’ το από την πρίζα και διώξε τη σκόνη από τις γρίλιες με πεπιεσμένο αέρα.'],
    ['Close what runs in the background, and in the power settings choose Balanced or Best power efficiency.', 'Κλείσε ό,τι τρέχει στο παρασκήνιο, και στις ρυθμίσεις ενέργειας διάλεξε ισορροπημένη λειτουργία ή εξοικονόμηση.'],
    ['Install the updates of Windows and of the maker.', 'Κάνε τις ενημερώσεις των Windows και του κατασκευαστή.'],
  ], lines: [['Very hot right now? Shut it down and let it cool first.', 'Καίει αυτή τη στιγμή; Κλείσ’ το πρώτα και άφησέ το να κρυώσει.']], from: [['Dell: how to prevent overheating', 'https://www.dell.com/support/contents/article/product-support/self-support-knowledgebase/battery-and-power/fan']] },
  sound: { ask: ['No sound on a Windows PC', 'Υπολογιστής με Windows χωρίς ήχο'], steps: [
    ['Settings, System, Sound. Under Output choose the right speakers or headphones, and look at the volume.', 'Ρυθμίσεις, Σύστημα, Ήχος. Στην Έξοδο διάλεξε τα σωστά ηχεία ή ακουστικά, και δες την ένταση.'],
    ['On the same page: More sound settings, Playback. Right-click the device, Set as default.', 'Στην ίδια σελίδα: Περισσότερες ρυθμίσεις ήχου, Αναπαραγωγή. Δεξί κλικ στη συσκευή, Ορισμός ως προεπιλογής.'],
    ['Choose the device under Output and turn Audio enhancements off.', 'Διάλεξε τη συσκευή στην Έξοδο και κλείσε τις Βελτιώσεις ήχου (Audio enhancements).'],
    ['Open the app Get Help and run its audio troubleshooter.', 'Άνοιξε την εφαρμογή Λήψη βοήθειας (Get Help) και τρέξε τον έλεγχο για τον ήχο.'],
  ], from: [MS('no sound from speakers or headphones', 'audio/fix-audio-issues-when-no-sound-plays-from-speakers-or-headphones-in-windows')] },
  mic: { ask: ['A microphone that does not work in Windows', 'Μικρόφωνο που δεν δουλεύει στα Windows'], steps: [
    ['Look for a mute button on the headset, and that the plug or the Bluetooth is connected.', 'Δες μήπως το ακουστικό έχει κουμπί σίγασης, και αν το βύσμα ή το Bluetooth είναι συνδεμένο.'],
    ['Settings, Privacy & security, Microphone: switch on the access, also for desktop apps.', 'Ρυθμίσεις, Απόρρητο και ασφάλεια, Μικρόφωνο: άνοιξε την πρόσβαση, και για τις εφαρμογές υπολογιστή.'],
    ['Settings, System, Sound. Under Input choose the microphone, then Start test.', 'Ρυθμίσεις, Σύστημα, Ήχος. Στην Είσοδο διάλεξε το μικρόφωνο, και μετά Έναρξη δοκιμής.'],
    ['Too quiet: the slider Input volume is on the same page.', 'Ακούγεται χαμηλά: στην ίδια σελίδα είναι η Ένταση εισόδου.'],
  ], lines: [['In a call, look also at which microphone Zoom, Teams or Meet has chosen.', 'Σε κλήση, δες και ποιο μικρόφωνο έχει διαλέξει το Zoom, το Teams ή το Meet.']], from: [MS('microphone problems', 'drivers/fix-microphone-problems')] },
  blue: { ask: ['A blue screen in Windows', 'Μπλε οθόνη στα Windows'], steps: [
    ['Write down the stop code that it shows, and let it restart.', 'Σημείωσε τον κωδικό διακοπής που δείχνει, και άφησέ το να κάνει επανεκκίνηση.'],
    ['Did you add something new, such as memory or a USB device? Shut down and take it off.', 'Έβαλες κάτι καινούργιο, όπως μνήμη ή συσκευή USB; Κλείσε τον υπολογιστή και βγάλ’ το.'],
    ['Settings, Windows Update, Check for updates.', 'Ρυθμίσεις, Windows Update, Έλεγχος για ενημερώσεις.'],
    ['Right-click Start, Device Manager. Something with an exclamation mark: right-click it, Update driver.', 'Δεξί κλικ στην Έναρξη, Διαχείριση Συσκευών. Αν κάτι έχει θαυμαστικό: δεξί κλικ, Ενημέρωση προγράμματος οδήγησης.'],
    ['Keep 10% to 15% of the disk free.', 'Κράτα ελεύθερο το 10% έως 15% του δίσκου.'],
  ], lines: [['It does not start any more: start it in Safe Mode and do the same there.', 'Δεν ξεκινά πια: άνοιξέ το σε ασφαλή λειτουργία και κάνε εκεί τα ίδια.']], from: [['Microsoft Support: blue screen errors', 'https://support.microsoft.com/en-us/topic/60b01860-58f2-be66-7516-5c45a66ae3c6']] },
  keys: { ask: ['A laptop keyboard that does not work', 'Πληκτρολόγιο που δεν δουλεύει'], steps: [
    ['Unplug everything, restart, and try again.', 'Βγάλε ό,τι είναι συνδεμένο, κάνε επανεκκίνηση και δοκίμασε ξανά.'],
    ['Blow out dust with compressed air and look for a key that is stuck.', 'Διώξε τη σκόνη με πεπιεσμένο αέρα και δες μήπως έχει κολλήσει κάποιο πλήκτρο.'],
    ['Try another keyboard, by USB or Bluetooth. If that one works, the built-in one is at fault.', 'Δοκίμασε άλλο πληκτρολόγιο, με USB ή Bluetooth. Αν αυτό δουλεύει, φταίει το ενσωματωμένο.'],
    ['Right-click Start, Device Manager, Keyboards. Uninstall the device and restart. Windows puts it back.', 'Δεξί κλικ στην Έναρξη, Διαχείριση Συσκευών, Πληκτρολόγια. Κάνε κατάργηση της συσκευής και επανεκκίνηση. Τα Windows τη βάζουν ξανά.'],
  ], lines: [['Until then: Windows + Ctrl + O opens a keyboard on the screen.', 'Μέχρι τότε: με Windows + Ctrl + O ανοίγει πληκτρολόγιο στην οθόνη.']], from: [['Dell: a laptop keyboard that isn’t working', 'https://www.dell.com/support/contents/en-mt/article/product-support/self-support-knowledgebase/mouse-keyboard-touchpad/laptop-keyboard-not-working']] },
  tooth: { ask: ['Bluetooth that does not connect in Windows', 'Bluetooth που δεν συνδέεται στα Windows'], steps: [
    ['Charge the device, bring it close and set it to pairing.', 'Φόρτισε τη συσκευή, φέρ’ την κοντά και βάλ’ τη σε λειτουργία σύζευξης.'],
    ['Settings, Bluetooth & devices: turn Bluetooth off, wait 10 seconds, turn it on.', 'Ρυθμίσεις, Bluetooth και συσκευές: κλείσε το Bluetooth, περίμενε 10 δευτερόλεπτα, άνοιξέ το.'],
    ['On the same page: the three dots at the device, Remove device. Then Add device.', 'Στην ίδια σελίδα: οι τρεις τελείες στη συσκευή, Κατάργηση συσκευής. Μετά Προσθήκη συσκευής.'],
    ['Look for updates in Windows Update and restart.', 'Κάνε έλεγχο για ενημερώσεις στο Windows Update και επανεκκίνηση.'],
  ], from: [MS('Bluetooth not connecting', 'bluetooth/troubleshoot-bluetooth-not-connecting-in-windows')] },
  print: { ask: ['A printer that does not print', 'Εκτυπωτής που δεν τυπώνει'], steps: [
    ['Turn it off, unplug it for 30 seconds and turn it on again.', 'Κλείσ’ τον, βγάλ’ τον από την πρίζα 30 δευτερόλεπτα και άνοιξέ τον ξανά.'],
    ['Look at the paper, the ink, the covers, and for a jam.', 'Δες χαρτί, μελάνι, καπάκια, και μήπως έχει μπλοκάρει χαρτί.'],
    ['By cable: push it in at both ends. By Wi-Fi: printer and computer must be on the same network.', 'Με καλώδιο: σπρώξ’ το καλά και στις δύο άκρες. Με Wi-Fi: εκτυπωτής και υπολογιστής πρέπει να είναι στο ίδιο δίκτυο.'],
    ['Settings, Bluetooth & devices, Printers & scanners. Choose it, Remove, then Add device.', 'Ρυθμίσεις, Bluetooth και συσκευές, Εκτυπωτές και σαρωτές. Διάλεξέ τον, Κατάργηση, και μετά Προσθήκη συσκευής.'],
    ['Jobs that stay in the queue: open Services, double-click Print Spooler, Stop, then Start.', 'Εργασίες που κολλάνε στην ουρά: άνοιξε τις Υπηρεσίες (Services), διπλό κλικ στο Print Spooler, Διακοπή, και μετά Έναρξη.'],
  ], from: [MS('printer connection and printing problems', 'printer/fix-printer-connection-and-printing-problems-in-windows')] },
  tv: { ask: ['A laptop on the TV', 'Το laptop στην τηλεόραση'], steps: [
    ['Connect the two with an HDMI cable. A laptop with only USB-C needs an adapter.', 'Σύνδεσέ τα με καλώδιο HDMI. Αν το laptop έχει μόνο USB-C, θέλει αντάπτορα.'],
    ['On the TV choose the source with the number of that port, such as HDMI 1.', 'Στην τηλεόραση διάλεξε την πηγή με τον αριθμό της υποδοχής, για παράδειγμα HDMI 1.'],
    ['Windows: press Windows + P, then Duplicate or Extend. Mac: it asks by itself whether to mirror or extend.', 'Windows: πάτα Windows + P, και μετά Δημιουργία αντιγράφου ή Επέκταση. Mac: ρωτά μόνο του αν θέλεις ίδια εικόνα ή επέκταση.'],
    ['No sound from the TV: choose it as the output in the sound settings.', 'Δεν βγαίνει ήχος από την τηλεόραση: διάλεξέ την ως έξοδο στις ρυθμίσεις ήχου.'],
  ], lines: [['Without a cable: Windows + K lists the wireless screens nearby. A Mac uses AirPlay.', 'Χωρίς καλώδιο: με Windows + K βλέπεις τις ασύρματες οθόνες κοντά σου. Το Mac έχει το AirPlay.']], from: [MS('several screens', 'display-graphics/how-to-use-multiple-monitors-in-windows'), ['Apple Support: a TV as a display', 'https://support.apple.com/guide/mac-help/use-your-tv-as-a-display-mchlp1206/mac']] },
  signal: { ask: ['A TV or screen that says “no signal”', 'Τηλεόραση ή οθόνη που γράφει «Δεν υπάρχει σήμα»'], steps: [
    ['See that the box, console or laptop is on and not asleep.', 'Δες αν ο αποκωδικοποιητής, η κονσόλα ή το laptop είναι ανοιχτά και όχι σε αναστολή.'],
    ['Choose the source with the number of the port where the cable sits, such as HDMI 1.', 'Διάλεξε την πηγή με τον αριθμό της υποδοχής όπου είναι το καλώδιο, για παράδειγμα HDMI 1.'],
    ['Unplug the HDMI cable and the power of both for 10 seconds, and plug them in again.', 'Βγάλε το HDMI και το ρεύμα και από τα δύο για 10 δευτερόλεπτα, και βάλ’ τα ξανά.'],
    ['Try another port, then another cable, then another device.', 'Δοκίμασε άλλη υποδοχή, μετά άλλο καλώδιο, μετά άλλη συσκευή.'],
  ], lines: [['With an aerial: look at its cable, and search for the channels again.', 'Με κεραία: δες το καλώδιό της, και κάνε ξανά αναζήτηση καναλιών.']], from: [['Samsung: a device on HDMI is not detected', 'https://www.samsung.com/uk/support/tv-audio-video/my-tv-does-not-detect-a-device-connected-via-hdmi/']] },
  locked: { ask: ['A forgotten PIN or pattern on an Android phone', 'Ξεχασμένο PIN ή μοτίβο σε κινητό Android'], steps: [
    ['Without it the phone can only be erased and set up again.', 'Χωρίς αυτό το κινητό μόνο σβήνεται και στήνεται από την αρχή.'],
    ['From another device: open Find Hub with your Google account, choose the phone, erase it. It has to be on and online.', 'Από άλλη συσκευή: άνοιξε το Find Hub με τον λογαριασμό σου Google, διάλεξε το κινητό και σβήσ’ το. Πρέπει να είναι ανοιχτό και με ίντερνετ.'],
    ['Or with its own buttons, power and volume. The maker of the phone says how.', 'Ή με τα κουμπιά του, λειτουργία και ένταση. Ο κατασκευαστής γράφει πώς.'],
    ['Then sign in with your Google account to get the backup back.', 'Μετά μπες με τον λογαριασμό σου Google για να γυρίσουν όσα είχαν αποθηκευτεί.'],
  ], lines: [['An iPhone is the same: only erasing it opens it.', 'Στο iPhone ισχύει το ίδιο: ανοίγει μόνο αν σβηστεί.']], go: [['Find Hub', 'https://www.google.com/android/find/', 'Find Hub']], from: [GOOGLE] },
  loop: { ask: ['A computer that restarts or shuts down by itself', 'Υπολογιστής που κλείνει ή κάνει επανεκκίνηση μόνος του'], steps: [
    ['Hold the power button until it turns off. Take the cable and everything on USB out for 5 to 10 minutes, then start it again.', 'Κράτα πατημένο το κουμπί λειτουργίας μέχρι να κλείσει. Βγάλε το καλώδιο και ό,τι είναι σε USB για 5 έως 10 λεπτά, και άνοιξέ τον ξανά.'],
    ['Feel whether it is hot, and clean the dust from the vents.', 'Δες μήπως καίει, και καθάρισε τις γρίλιες από τη σκόνη.'],
    ['Make the error show: Windows + R, type sysdm.cpl, Advanced, Startup and Recovery, Settings, and untick Automatically restart.', 'Για να δεις το σφάλμα: Windows + R, γράψε sysdm.cpl, Για προχωρημένους, Εκκίνηση και αποκατάσταση, Ρυθμίσεις, και ξετσέκαρε την αυτόματη επανεκκίνηση.'],
    ['Settings, Windows Update. Then a scan in Windows Security.', 'Ρυθμίσεις, Windows Update. Μετά μια σάρωση στην Ασφάλεια των Windows.'],
    ['Still the same: take out what you added last, a program or a part.', 'Ακόμη το ίδιο: βγάλε ό,τι έβαλες τελευταίο, πρόγραμμα ή εξάρτημα.'],
  ], lines: [['Save a copy of your files while it still opens.', 'Κράτα αντίγραφο των αρχείων σου όσο ακόμη ανοίγει.']], from: [['Dell: automatic restarts and reboots', 'https://www.dell.com/support/contents/en-cx/article/product-support/self-support-knowledgebase/fix-common-issues/computer-automatic-restart-or-reboot']] },
  battery: { ask: ['A laptop battery that lasts longer', 'Μπαταρία laptop που κρατά περισσότερο'], steps: [
    ['Settings, System, Power & battery: turn Energy saver on.', 'Ρυθμίσεις, Σύστημα, Τροφοδοσία και μπαταρία: άνοιξε την Εξοικονόμηση ενέργειας.'],
    ['On the same page, Battery usage shows which app takes the most. In its three dots stop it from running in the background.', 'Στην ίδια σελίδα η Χρήση μπαταρίας δείχνει ποια εφαρμογή παίρνει τα περισσότερα. Στις τρεις τελείες της σταμάτα να τρέχει στο παρασκήνιο.'],
    ['Lower the brightness, and let the screen go dark sooner: Screen and sleep.', 'Χαμήλωσε τη φωτεινότητα, και βάλε την οθόνη να σβήνει νωρίτερα: Οθόνη και αναστολή λειτουργίας.'],
    ['Settings, System, Display, Advanced display: choose a lower refresh rate.', 'Ρυθμίσεις, Σύστημα, Οθόνη, Προηγμένη οθόνη: διάλεξε χαμηλότερο ρυθμό ανανέωσης.'],
  ], from: [['Microsoft Support: battery saving tips', 'https://support.microsoft.com/en-us/windows/experience/power-battery/battery-saving-tips-for-windows']] },
  usb: { ask: ['A USB stick or device that the computer does not see', 'USB που δεν το βλέπει ο υπολογιστής'], steps: [
    ['Try another port, straight on the computer and not on a hub. Then restart.', 'Δοκίμασε άλλη θύρα, απευθείας στον υπολογιστή και όχι σε hub. Μετά κάνε επανεκκίνηση.'],
    ['Try it on another computer. If that does not see it either, the device or its cable is at fault.', 'Δοκίμασέ το σε άλλον υπολογιστή. Αν δεν το βλέπει ούτε εκείνος, φταίει η συσκευή ή το καλώδιό της.'],
    ['Right-click Start, Device Manager, Universal Serial Bus controllers. Uninstall each one and restart. Windows puts them back.', 'Δεξί κλικ στην Έναρξη, Διαχείριση Συσκευών, Ελεγκτές ενιαίου σειριακού διαύλου (USB). Κάνε κατάργηση σε καθέναν και επανεκκίνηση. Τα Windows τους βάζουν ξανά.'],
    ['Settings, Windows Update, Check for updates.', 'Ρυθμίσεις, Windows Update, Έλεγχος για ενημερώσεις.'],
  ], lines: [['A USB mouse and keyboard stop too, until the restart. The power button restarts it.', 'Σταματούν και το ποντίκι και το πληκτρολόγιο USB, μέχρι την επανεκκίνηση. Γίνεται και με το κουμπί λειτουργίας.']], from: [['Dell: USB issues', 'https://www.dell.com/support/kbdoc/en-us/000132048/how-to-troubleshoot-usb-issues']] },
  flicker: { ask: ['A screen that flickers in Windows', 'Οθόνη που τρεμοπαίζει στα Windows'], steps: [
    ['Press Ctrl + Shift + Esc and watch the window that opens, the Task Manager.', 'Πάτα Ctrl + Shift + Esc και κοίτα το παράθυρο που ανοίγει, τη Διαχείριση Εργασιών.'],
    ['Everything else flickers and it stands still: an app is at fault. Update the one that you use then, or remove it.', 'Όλα τα άλλα τρεμοπαίζουν και αυτό μένει ακίνητο: φταίει κάποια εφαρμογή. Ενημέρωσε αυτή που έχεις ανοιχτή ή βγάλ’ την.'],
    ['It flickers too: the display driver is at fault. Windows + Ctrl + Shift + B starts it again.', 'Τρεμοπαίζει και αυτό: φταίει το πρόγραμμα οδήγησης της οθόνης. Με Windows + Ctrl + Shift + B ξεκινά από την αρχή.'],
    ['It comes back: right-click Start, Device Manager, Display adapters, Properties, Driver. Roll Back Driver if it began after an update, otherwise Update Driver.', 'Αν ξαναρχίσει: δεξί κλικ στην Έναρξη, Διαχείριση Συσκευών, Προσαρμογείς οθόνης, Ιδιότητες, Πρόγραμμα οδήγησης. Επαναφορά αν άρχισε μετά από ενημέρωση, αλλιώς Ενημέρωση.'],
  ], from: [MS('screen flickering', 'display-graphics/troubleshoot-screen-flickering-in-windows')] },
  camera: { ask: ['A camera that does not work in Windows', 'Κάμερα που δεν δουλεύει στα Windows'], steps: [
    ['Look for a small cover or a switch beside the lens, or a key with a camera on it.', 'Δες μήπως υπάρχει καπάκι ή διακόπτης δίπλα στον φακό, ή πλήκτρο με μια κάμερα.'],
    ['Settings, Privacy & security, Camera: turn on Camera access, and the switches for apps and desktop apps.', 'Ρυθμίσεις, Απόρρητο και ασφάλεια, Κάμερα: άνοιξε την Πρόσβαση κάμερας, και τους διακόπτες για τις εφαρμογές και τις εφαρμογές υπολογιστή.'],
    ['Open the app Camera. If you see yourself there, look at the settings of the app with the trouble.', 'Άνοιξε την εφαρμογή Κάμερα. Αν βλέπεις τον εαυτό σου εκεί, ψάξε στις ρυθμίσεις της εφαρμογής που έχει το πρόβλημα.'],
    ['Right-click Start, Device Manager, Cameras. Uninstall the device and restart. Windows puts it back.', 'Δεξί κλικ στην Έναρξη, Διαχείριση Συσκευών, Κάμερες. Κάνε κατάργηση της συσκευής και επανεκκίνηση. Τα Windows τη βάζουν ξανά.'],
  ], from: [MS('camera doesn’t work', 'camera/camera-doesn-t-work-in-windows')] },
  crash: { ask: ['An app that closes by itself or does not open', 'Εφαρμογή που κλείνει μόνη της ή δεν ανοίγει'], steps: [
    ['Close it completely and open it again.', 'Κλείσ’ την τελείως και άνοιξέ την ξανά.'],
    ['Restart the phone.', 'Κάνε επανεκκίνηση στο κινητό.'],
    ['Update the app in the App Store or Google Play, and the system in the settings.', 'Ενημέρωσε την εφαρμογή στο App Store ή στο Google Play, και το σύστημα από τις ρυθμίσεις.'],
    ['Android: Settings, Apps, the app: Force stop. Then Storage & cache, Clear cache.', 'Android: Ρυθμίσεις, Εφαρμογές, η εφαρμογή: Αναγκαστική διακοπή. Μετά Αποθηκευτικός χώρος και κρυφή μνήμη, Εκκαθάριση κρυφής μνήμης.'],
    ['Delete it and install it again. What it kept only on the phone is lost.', 'Σβήσ’ την και βάλ’ την από την αρχή. Όσα κρατούσε μόνο στο κινητό χάνονται.'],
  ], from: [['Apple Support: an app that stops responding', 'https://support.apple.com/en-us/119876'], ['Pixel Help: an app that isn’t working', 'https://support.google.com/pixelphone/answer/9454904?hl=en-GB']] },
  password: { ask: ['A forgotten password', 'Ξεχασμένος κωδικός'], steps: [
    ['Look first where it may be saved: the browser, the phone or a password manager.', 'Κοίτα πρώτα μήπως είναι αποθηκευμένος: στο πρόγραμμα περιήγησης, στο κινητό ή σε διαχειριστή κωδικών.'],
    ['On the page where you sign in press Forgot password.', 'Στη σελίδα σύνδεσης πάτα «Ξέχασα τον κωδικό».'],
    ['A code or a link comes to your e-mail or phone. Then choose a new password. Look in the spam folder too.', 'Έρχεται κωδικός ή σύνδεσμος στο email ή στο κινητό σου. Μετά διάλεξε νέο κωδικό. Κοίτα και στα ανεπιθύμητα.'],
    ['You cannot get into the e-mail either? Start with that one, because all the others go through it.', 'Δεν μπαίνεις ούτε στο email; Ξεκίνα από αυτό, γιατί όλα τα άλλα περνάνε από εκεί.'],
  ], lines: [['Nobody from the company asks for the code that comes to you. Whoever does wants your account.', 'Κανείς από την εταιρεία δεν ζητά τον κωδικό που σου έρχεται. Όποιος τον ζητά θέλει τον λογαριασμό σου.']], go: [['Google', 'https://accounts.google.com/signin/recovery', 'Google'], ['Apple', 'https://iforgot.apple.com', 'Apple'], ['Microsoft', 'https://go.microsoft.com/fwlink/?linkid=2273955', 'Microsoft']], from: [['Google: recover your account', 'https://support.google.com/accounts/answer/7682439?hl=en'], ['Apple Support: Apple Account password', 'https://support.apple.com/en-us/102656'], MSPASS] },
};
const PC = 'laptops?|notebook|pc|computers?|desktop|lap top|λαπτοπ|λαπ τοπ|υπολογιστησ?|υπολογιστη|κομπιουτερ|πισι|φορητοσ|φορητο|windows(?: 1[01])?', MAC = 'macbook(?: (?:air|pro))?|imac|mac(?: mini)?', NOT = '(?:not|wont|will not|doesnt|does not|dont|do not|isnt|is not|cant|cannot|stopped|never|refuses to)', DEN = 'δεν (?:μου |το |τον |την |με )?';
const DEAD = `${NOT} (?:turn(?:ing)?|switch(?:ing)?|power(?:ing)?|go(?:ing)?|come|coming)(?: back)? on|${NOT} (?:start|starting|boot|booting|open|opening)(?: up)?|dead|black screen|${DEN}(?:ανοιγει|αναβει|ξεκιναει|ξεκινα|εκκινει|ανοιξε)|μαυρη οθονη`, ON = '(?:turn|switch|power|come) on|start(?: up)?|boot(?: up)?|charge', NOCHARGE = `(?:plugged in )?(?:but )?${NOT} charg(?:e|ing)|${DEN}(?:φορτιζει|φορτιζεται|φορτισε)`;
const WORK = `${NOT} (?:work|working|connect|connecting|pair|pairing|respond|responding|print|printing|detected|recogni[sz]ed|found|typing|type|showing up)|broken|offline|problems?|${DEN}(?:δουλευει|λειτουργει|συνδεεται|τυπωνει|εκτυπωνει|ανταποκρινεται|γραφει|αναγνωριζεται|αναγνωριζει|βρισκει|πιανει|εμφανιζεται)|προβλημα(?:τα)?|χαλασε`;
const MUTE = `no (?:sound|audio)|(?:sound|audio|speakers?|volume) ${NOT} (?:work|working|playing)|cant hear (?:anything|sound)|${DEN}(?:εχει|βγαζει|βγαινει|ακουγεται|ακουω)(?: ο)? ?(?:ηχοσ?|ηχο|τιποτα)|(?:ηχοσ|ηχεια) ${DEN}(?:δουλευει|ακουγεται|δουλευουν|ακουγονται)|χωρισ ηχο`;
const MAY = /^(?:my|the|a|an|is|are|it|its|to|of|on|in|at|from|with|for|and|or|but|how|what|why|do|does|i|you|can|should|when|if|fix|fixing|repair|solve|troubleshoot|troubleshooting|help|even|though|when|while|plugged|anymore|suddenly|keeps|getting|gets|gives|get|got|has|have|says|showing|shows|saying|all|at|new|old|usb|wireless|wifi|hp|dell|lenovo|acer|asus|toshiba|samsung|lg|sony|canon|epson|brother|windows|10|11|headphones?|earbuds|headset|speakers?|external|zoom|teams|meet|discord|skype|error|message|screen|key|keys|using|via|cable|hdmi|computer|laptop|pc|το|τον|τη|την|τα|τισ|ο|η|οι|του|τησ|μου|μασ|στο|στον|στη|στην|στα|σε|απο|με|και|για|να|που|ειναι|εχει|γιατι|τι|πωσ|κανω|φταιει|φτιαχνω|φτιαξω|πια|ξαφνικα|καθολου|αλλα|ενω|οταν|αν|λυση|βοηθεια|καλωδιο|ακουστικα|οθονη|υπολογιστη|λαπτοπ|γραφει|λεει|δειχνει|βγαζει|μηνυμα|καινουργιο|μεσω|κλησεισ|so|fast|quickly|really|very|make|life|android|iphone|phone|open|opening|using|γρηγορα|πολυ|συνεχεια|κινητο|κινητου|ωρα|αναγνωρισμενη|συσκευη)$/u;
const ASKS = [
  ['mac', [MAC, DEAD]], ['mac', [MAC, NOCHARGE]], ['power', [PC, DEAD]], ['charge', [PC, NOCHARGE]], ['mac', [NOT, MAC, ON]], ['power', [NOT, PC, ON]], ['charge', [NOT, PC, 'charg(?:e|ing)']],
  ['hot', [`${PC}|${MAC}`, '(?:is |gets |getting |running )?(?:very |too |so )?(?:overheat(?:s|ing|ed)?|hot|loud|noisy)|(?:fan |fans )(?:(?:is |are )?(?:so |very |too |always )?(?:loud|noisy|running))|κανει (?:πολυ )?θορυβο|(?:υπερ)?θερμαινεται(?: πολυ)?|ζεσταινεται(?: πολυ)?|καιει|υπερθερμανση']],
  ['mic', ['mic|microphone|μικροφωνο', WORK]], ['blue', ['blue screen(?: of death)?|bsod|bluescreen|μπλε οθονη(?: θανατου)?']], ['sound', [MUTE, PC]], ['tooth', ['bluetooth', WORK]], ['print', ['printers?|εκτυπωτησ?|εκτυπωτη', WORK]], ['keys', ['keyboard|πληκτρολογιο', WORK]],
  ['tv', [`${PC}|${MAC}`, 'tv|television|smart tv|τηλεοραση|tileorasi', 'connect(?:ing)?|hook up|link|mirror(?:ing)?|cast(?:ing)?|project|display|συνδεω|συνδεσω|συνδεση|συνδεεται|προβαλω|δειξω|βλεπω']],
  ['signal', ['tv|television|smart tv|monitor|screen|hdmi|τηλεοραση|οθονη|αποκωδικοποιητησ', `no signal|${NOT} (?:detected|recogni[sz]ed)|χωρισ σημα|${DEN}(?:εχει|πιανει|υπαρχει|βρισκει) σημα|κανενα σημα|no signal`]],
  ['locked', ['(?:my )?(?:android|samsung|xiaomi|huawei|pixel|phone|mobile|κινητου?|κινητο|android κινητου?|τηλεφωνου?)(?: phone)?', '(?:i )?(?:forgot|forgotten|forget)|ξεχασα|ξεχασμενοσ?', 'pin|password|passcode|pattern|lock pattern|screen lock|code|κωδικοσ?|κωδικο|μοτιβο|pin']],
  ['loop', [`${PC}|${MAC}`, '(?:keeps |constantly |randomly |always |suddenly )?(?:re ?start(?:s|ing)|re ?boot(?:s|ing)|shut(?:s|ting) (?:down|off)|turn(?:s|ing) (?:itself )?off)(?: (?:by|on) its(?:elf| own)| itself| randomly| constantly)?|(?:re ?start|re ?boot|shut (?:down|off)|turn off) (?:by itself|on its own|randomly|constantly)|randomly (?:re ?start|re ?boot|shut (?:down|off)|turn off)|restart loop|boot loop|κανει (?:συνεχεια |μονοσ? του |συνεχωσ )?(?:επανεκκινηση|επανεκκινησεισ|ρισταρτ|restart)(?: (?:μονοσ? του|συνεχεια|συνεχωσ))?|(?:κλεινει|σβηνει) (?:μονοσ? του|ξαφνικα)|(?:μονοσ? του|ξαφνικα) (?:κλεινει|σβηνει)']],
  ['battery', [`${PC}`, `(?:battery|μπαταρια(?:σ)?)(?: life)?`, `drain(?:s|ing|ed)?|dies|dying|save|saving|last(?:s|ing)? longer|longer|improve|extend|increase|better|(?:runs|running) (?:down|out)|${NOT} last(?:ing)?|(?:δεν |δε )(?:κραταει|κρατα|αντεχει)|τελειωνει|αδειαζει|πεφτει|εξοικονομηση|κρατησει|κραταει (?:λιγο|περισσοτερο)|μεγαλυτερη διαρκεια`]],
  ['usb', ['(?:usb|flash)(?: (?:stick|drive|device|port|ports|flash drive))?|στικακι|φλασακι|(?:external|εξωτερικοσ) (?:hard )?(?:drive|disk|δισκοσ|σκληροσ δισκοσ)', `${WORK}|(?:device )?${NOT} (?:read|reading|show|showing)(?: up)?|${DEN}(?:βλεπει|διαβαζει|ανοιγει|φαινεται)`]],
  ['flicker', ['(?:screen|monitor|display|οθονη)', 'flicker(?:s|ing)?|flashing|blinking|τρεμοπαιζει|τρεμοσβηνει|αναβοσβηνει|τρεμει', `${PC}`]], ['flicker', ['(?:computer |laptop |pc |my )?(?:screen|monitor) (?:is |keeps )?flicker(?:s|ing)?|η οθονη (?:μου )?(?:τρεμοπαιζει|αναβοσβηνει|τρεμει)']],
  ['camera', ['webcam|web cam', WORK]], ['camera', ['camera|cam|καμερα', PC, WORK]], ['camera', ['camera|καμερα', 'zoom|teams|google meet|skype', WORK]],
  ['crash', ['(?:my |the )?(?:phone |android |iphone )?apps?|εφαρμογη|εφαρμογεσ', `(?:keeps? |always )?(?:crash(?:es|ing)?|freez(?:es|ing)|closing|stopping|shutting down)(?: by (?:itself|themselves))?|${NOT} (?:open|opening|load|loading|respond|responding|work|working)|(?:κλεινει|κλεινουν|κρασαρει|κρασαρουν|κολλαει|κολλανε|πεφτει)(?: (?:μονη τησ|μονεσ τουσ|συνεχεια))?|${DEN}(?:ανοιγει|ανοιγουν|ανταποκρινεται|δουλευει|φορτωνει)`]],
  ['password', ['(?:i |ive |i have )?(?:forgot(?:ten)?|forget|lost)|(?:cant|dont) remember|ξεχασα|εχασα|δεν θυμαμαι', '(?:my |the |a )?pass ?words?|κωδικοσ?|κωδικο(?:υσ)?(?: προσβασησ)?|(?:το )?password']], ['password', ['reset|recover|restore|επαναφορα|ανακτηση', '(?:my |a |the )?(?:forgotten |lost )?pass ?word|κωδικου(?: προσβασησ)?|κωδικων']],
];
/** A password that belongs to nothing in particular: the one of a phone, of the Wi-Fi or of a named service has its own answer in devices.js. */
const PLAINLY = /^(?:my|the|a|i|to|do|does|what|how|can|if|when|and|for|of|account|email|now|help|its|it|μου|μασ|το|τον|τουσ|του|τι|να|πωσ|κανω|και|αν|για|λογαριασμου|λογαριασμο|προσβασησ)$/u;
/** The answer in the shape of basics.js, or null. */
export function pcs(text) {
  const r = reading(text, 90); if (!r) return null; const s = r.s.replace(/([a-z])n t(?= |$)/g, '$1nt').replace(/\bwi fi\b/g, 'wifi'), hit = ASKS.find(([k, needs]) => fits(s, needs, k === 'password' ? PLAINLY : MAY)); if (!hit) return null;
  const x = X[hit[0]], big = hit[0] === 'power' && !/laptop|notebook|lap top|λαπτοπ|λαπ τοπ|φορητ/.test(s); return card(big ? X.tower : x, r.el, hit[0] === 'crash' || hit[0] === 'password' ? ['PHONES AND ACCOUNTS', 'ΚΙΝΗΤΑ ΚΑΙ ΛΟΓΑΡΙΑΣΜΟΙ'] : LABEL);
}
export { X as TROUBLES };
