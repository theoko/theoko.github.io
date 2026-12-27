// What the programs that look after a computer do: rights, packages, services, running programs, users, the shell itself. Written as command-files.js explains.
export default String.raw`
= sudo S | Runs the command after it with full rights over the computer | Τρέχει την εντολή που ακολουθεί με πλήρη δικαιώματα στον υπολογιστή
-u --user = | As the user {} | Ως ο χρήστης {}
-E --preserve-env | With the settings of your own terminal | Με τις ρυθμίσεις του δικού σου τερματικού
-i --login | As if that user had just signed in | Σαν να συνδέθηκε μόλις εκείνος ο χρήστης
-s --shell | Opens a shell | Ανοίγει κέλυφος
-H --set-home | With the home folder of that user | Με τον προσωπικό φάκελο εκείνου του χρήστη
-k --reset-timestamp | Asks for the password again | Ζητά ξανά τον κωδικό
-v --validate | Only asks for the password, for the next minutes | Μόνο ζητά τον κωδικό, για τα επόμενα λεπτά
-n --non-interactive | Never asks for the password | Δεν ζητά ποτέ κωδικό
-S --stdin | Takes the password from what comes in | Παίρνει τον κωδικό από ό,τι έρχεται
>0
= su S | Goes on as another user, or as root when no name stands there | Συνεχίζει ως άλλος χρήστης, ή ως root αν δεν γράφει όνομα
-c --command = | Runs only {} | Τρέχει μόνο {}
- | As if that user had just signed in | Σαν να συνδέθηκε μόλις εκείνος ο χρήστης
1 | The user | Ο χρήστης
= apt,apt-get R | Installs and removes programs on Ubuntu and Debian | Εγκαθιστά και αφαιρεί προγράμματα σε Ubuntu και Debian
-y --yes --assume-yes | Answers yes to every question | Απαντά ναι σε κάθε ερώτηση
-q --quiet | With fewer words | Με λιγότερα λόγια
-s --simulate --dry-run | Only says what it would do | Μόνο λέει τι θα έκανε
-f --fix-broken | Repairs what is half installed | Διορθώνει ό,τι έμεινε μισό
--no-install-recommends | Without the extras that a package recommends | Χωρίς τα επιπλέον που προτείνει ένα πακέτο
--purge | Its settings too | Και τις ρυθμίσεις του
--reinstall | Again, also when it is there | Ξανά, ακόμη κι αν υπάρχει
-t --target-release = | From {} | Από το {}
= apt update,apt-get update S N | Fetches the newest list of programs. It installs nothing | Φέρνει τη νεότερη λίστα προγραμμάτων. Δεν εγκαθιστά τίποτα
= apt upgrade,apt-get upgrade S N | Brings installed programs to their newest version | Φέρνει τα εγκατεστημένα προγράμματα στη νεότερη έκδοση
= apt full-upgrade,apt-get dist-upgrade S N | Brings everything to its newest version, and may remove programs for it | Φέρνει τα πάντα στη νεότερη έκδοση, και ίσως αφαιρέσει προγράμματα γι' αυτό
= apt install,apt-get install S N | Installs programs | Εγκαθιστά προγράμματα
* | The program | Το πρόγραμμα
= apt remove,apt-get remove S | Removes programs and leaves their settings | Αφαιρεί προγράμματα και αφήνει τις ρυθμίσεις τους
* | The program | Το πρόγραμμα
= apt purge,apt-get purge S D | Removes programs and their settings | Αφαιρεί προγράμματα και τις ρυθμίσεις τους
* | The program | Το πρόγραμμα
= apt autoremove,apt-get autoremove S | Removes what came along with other programs and nobody needs any more | Αφαιρεί όσα ήρθαν μαζί με άλλα προγράμματα και δεν χρειάζονται πια
* | The program | Το πρόγραμμα
= apt clean,apt-get clean,apt-get autoclean,apt autoclean W | Deletes the downloaded files of packages. The programs stay | Σβήνει τα κατεβασμένα αρχεία των πακέτων. Τα προγράμματα μένουν
= apt search,apt-cache search R | Looks for a program in the list | Ψάχνει ένα πρόγραμμα στη λίστα
* | The word to look for | Η λέξη που ψάχνει
= apt show,apt-cache show,apt-cache policy R | Says what a package is and which version there is | Λέει τι είναι ένα πακέτο και ποια έκδοση υπάρχει
* | The program | Το πρόγραμμα
= apt list R | Lists packages | Δείχνει πακέτα
--installed | Those that are installed | Όσα είναι εγκατεστημένα
--upgradable --upgradeable | Those that have a newer version | Όσα έχουν νεότερη έκδοση
* | With a name like this | Με όνομα σαν αυτό
= dpkg S | Installs a .deb file, or says what is installed | Εγκαθιστά ένα αρχείο .deb, ή λέει τι είναι εγκατεστημένο
-i --install | Installs the file | Εγκαθιστά το αρχείο
-r --remove | Removes the program and leaves its settings | Αφαιρεί το πρόγραμμα και αφήνει τις ρυθμίσεις του
-P --purge | Removes the program and its settings | Αφαιρεί το πρόγραμμα και τις ρυθμίσεις του
-l --list R | Lists what is installed | Δείχνει τι είναι εγκατεστημένο
-L --listfiles R | Lists the files of a program | Δείχνει τα αρχεία ενός προγράμματος
-S --search R | Says which program a file belongs to | Λέει σε ποιο πρόγραμμα ανήκει ένα αρχείο
--configure | Finishes what is half installed | Ολοκληρώνει ό,τι έμεινε μισό
-a --pending | All of them | Όλα
* | The file or the program | Το αρχείο ή το πρόγραμμα
= add-apt-repository S N | Adds a source from which apt takes programs | Προσθέτει μια πηγή από όπου το apt παίρνει προγράμματα
-y --yes | Without asking | Χωρίς ερώτηση
-r --remove | Takes the source out again | Βγάζει πάλι την πηγή
1 | The source | Η πηγή
= dnf,yum R | Installs and removes programs on Fedora and Red Hat | Εγκαθιστά και αφαιρεί προγράμματα σε Fedora και Red Hat
-y --assumeyes | Answers yes to every question | Απαντά ναι σε κάθε ερώτηση
= dnf install,yum install S N | Installs programs | Εγκαθιστά προγράμματα
* | The program | Το πρόγραμμα
= dnf upgrade,dnf update,yum update S N | Brings installed programs to their newest version | Φέρνει τα εγκατεστημένα προγράμματα στη νεότερη έκδοση
* | Only this one | Μόνο αυτό
= dnf remove,yum remove S | Removes programs | Αφαιρεί προγράμματα
* | The program | Το πρόγραμμα
= dnf search,yum search R | Looks for a program in the list | Ψάχνει ένα πρόγραμμα στη λίστα
* | The word to look for | Η λέξη που ψάχνει
= pacman S | Installs and removes programs on Arch | Εγκαθιστά και αφαιρεί προγράμματα σε Arch
-S --sync N | Installs from the internet | Εγκαθιστά από το διαδίκτυο
-y --refresh N | Fetches the newest list first | Φέρνει πρώτα τη νεότερη λίστα
-u --sysupgrade | Brings everything installed to its newest version | Φέρνει ό,τι είναι εγκατεστημένο στη νεότερη έκδοση
-R --remove | Removes programs | Αφαιρεί προγράμματα
-s --recursive --search | With -R also what came along with it, with -S or -Q looks for a word | Με το -R και όσα ήρθαν μαζί του, με το -S ή -Q ψάχνει μια λέξη
-n --nosave | Its settings too | Και τις ρυθμίσεις του
-Q --query R | Asks about what is installed | Ρωτά για όσα είναι εγκατεστημένα
--noconfirm | Answers yes to every question | Απαντά ναι σε κάθε ερώτηση
--needed | Leaves out what is up to date | Παραλείπει όσα είναι ήδη ενημερωμένα
* | The program | Το πρόγραμμα
= apk R | Installs and removes programs on Alpine | Εγκαθιστά και αφαιρεί προγράμματα σε Alpine
--no-cache | Keeps no copy of the list | Δεν κρατά αντίγραφο της λίστας
= apk add S N | Installs programs | Εγκαθιστά προγράμματα
--no-cache | Keeps no copy of the list | Δεν κρατά αντίγραφο της λίστας
* | The program | Το πρόγραμμα
= apk del S | Removes programs | Αφαιρεί προγράμματα
* | The program | Το πρόγραμμα
= brew R | Installs and removes programs with Homebrew, on Mac and Linux | Εγκαθιστά και αφαιρεί προγράμματα με το Homebrew, σε Mac και Linux
= brew install S N | Installs programs | Εγκαθιστά προγράμματα
--cask | As an app with a window | Ως εφαρμογή με παράθυρο
* | The program | Το πρόγραμμα
= brew uninstall,brew remove,brew rm S | Removes programs | Αφαιρεί προγράμματα
--zap | The settings of an app and what it stored too | Και τις ρυθμίσεις μιας εφαρμογής και όσα αποθήκευσε
* | The program | Το πρόγραμμα
= brew update S N | Fetches the newest list of programs. It installs nothing | Φέρνει τη νεότερη λίστα προγραμμάτων. Δεν εγκαθιστά τίποτα
= brew upgrade S N | Brings installed programs to their newest version | Φέρνει τα εγκατεστημένα προγράμματα στη νεότερη έκδοση
* | Only this one | Μόνο αυτό
= brew list,brew ls R | Lists what is installed | Δείχνει τι είναι εγκατεστημένο
= brew search R | Looks for a program | Ψάχνει ένα πρόγραμμα
* | The word to look for | Η λέξη που ψάχνει
= brew cleanup W | Deletes old versions and downloads that are not needed | Σβήνει παλιές εκδόσεις και λήψεις που δεν χρειάζονται
= brew doctor R | Looks for problems and says what to do | Ψάχνει για προβλήματα και λέει τι να κάνεις
= brew shellenv R | Gives the lines that let a terminal find Homebrew | Δίνει τις γραμμές με τις οποίες ένα τερματικό βρίσκει το Homebrew
= brew tap S N | Adds a source of programs | Προσθέτει μια πηγή προγραμμάτων
1 | The source | Η πηγή
= brew services S | Starts and stops programs that run in the background | Ξεκινά και σταματά προγράμματα που τρέχουν στο παρασκήνιο
1 | {start=Starts it, now and at every sign-in;stop=Stops it, also at sign-in;restart=Stops it and starts it again;list=Lists them} | {start=Το ξεκινά, τώρα και σε κάθε σύνδεση;stop=Το σταματά, και στη σύνδεση;restart=Το σταματά και το ξαναξεκινά;list=Τα δείχνει}
2 | The program | Το πρόγραμμα
= snap,flatpak R | Installs and removes apps on Linux | Εγκαθιστά και αφαιρεί εφαρμογές στο Linux
= snap install,flatpak install S N | Installs an app | Εγκαθιστά μια εφαρμογή
--classic | The app may reach the whole computer and not only its own corner | Η εφαρμογή φτάνει σε όλον τον υπολογιστή και όχι μόνο στη δική της γωνιά
-y --assumeyes | Without asking | Χωρίς ερώτηση
* | The app | Η εφαρμογή
= snap remove,flatpak uninstall S | Removes an app | Αφαιρεί μια εφαρμογή
* | The app | Η εφαρμογή
= systemctl S | Looks after the services, programs that Linux keeps running in the background | Διαχειρίζεται τις υπηρεσίες, προγράμματα που το Linux κρατά στο παρασκήνιο
--user | Those of your own user | Αυτές του δικού σου χρήστη
--now | Starts or stops it at once too | Την ξεκινά ή τη σταματά και αμέσως
--no-pager | All at once, not page by page | Όλα μαζί, όχι σελίδα σελίδα
-t --type = | Only of the kind {} | Μόνο τύπου {}
-a --all | All, also those that do not run | Όλες, και όσες δεν τρέχουν
1 | {start=Starts it now;stop=Stops it now;restart=Stops it and starts it again;reload=Makes it read its settings again;enable=Starts it with the computer from now on;disable=No longer starts it with the computer;status=Shows whether it runs and its last messages;is-active=Says whether it runs;is-enabled=Says whether it starts with the computer;mask=Makes it impossible to start;unmask=Makes it possible to start again;daemon-reload=Reads the files of the services again;list-units=Lists them;list-timers=Lists what runs at a set time;cat=Shows its file;edit=Opens its file;reboot=Restarts the computer;poweroff=Switches the computer off} | {start=Την ξεκινά τώρα;stop=Τη σταματά τώρα;restart=Τη σταματά και την ξαναξεκινά;reload=Την κάνει να ξαναδιαβάσει τις ρυθμίσεις της;enable=Από εδώ και πέρα ξεκινά μαζί με τον υπολογιστή;disable=Δεν ξεκινά πια μαζί με τον υπολογιστή;status=Δείχνει αν τρέχει και τα τελευταία μηνύματα;is-active=Λέει αν τρέχει;is-enabled=Λέει αν ξεκινά μαζί με τον υπολογιστή;mask=Την κλειδώνει ώστε να μην ξεκινά καθόλου;unmask=Την ξεκλειδώνει;daemon-reload=Διαβάζει ξανά τα αρχεία των υπηρεσιών;list-units=Τις δείχνει;list-timers=Δείχνει τι τρέχει σε ορισμένη ώρα;cat=Δείχνει το αρχείο της;edit=Ανοίγει το αρχείο της;reboot=Επανεκκινεί τον υπολογιστή;poweroff=Κλείνει τον υπολογιστή}
* | The service | Η υπηρεσία
= service S | Starts, stops or asks about a service | Ξεκινά, σταματά ή ρωτά μια υπηρεσία
1 | The service | Η υπηρεσία
2 | {start=Starts it;stop=Stops it;restart=Stops it and starts it again;status=Says whether it runs;reload=Makes it read its settings again} | {start=Την ξεκινά;stop=Τη σταματά;restart=Τη σταματά και την ξαναξεκινά;status=Λέει αν τρέχει;reload=Την κάνει να ξαναδιαβάσει τις ρυθμίσεις της}
= journalctl R | Shows the messages that the computer and its services wrote down | Δείχνει τα μηνύματα που έγραψαν ο υπολογιστής και οι υπηρεσίες του
-u --unit = | Only of the service {} | Μόνο της υπηρεσίας {}
-f --follow | Stays open and shows new ones. Ctrl+C ends it | Μένει ανοιχτό και δείχνει τα νέα. Σταματά με Ctrl+C
-n --lines = | The last {} | Τα τελευταία {}
-e --pager-end | Jumps to the end | Πηγαίνει στο τέλος
-x --catalog | With explanations where there are some | Με εξηγήσεις όπου υπάρχουν
-b --boot =? | Since the computer was started | Από τότε που ξεκίνησε ο υπολογιστής
-r --reverse | The newest first | Πρώτα τα πιο πρόσφατα
-k --dmesg | Only those of the kernel | Μόνο του πυρήνα
-p --priority = | Only as serious as {} or more | Μόνο όσο σοβαρά είναι τα {} ή περισσότερο
-S --since = | Since {} | Από {}
-U --until = | Until {} | Μέχρι {}
--no-pager | All at once, not page by page | Όλα μαζί, όχι σελίδα σελίδα
--vacuum-time = D | Deletes those older than {} | Σβήνει όσα είναι παλιότερα από {}
--vacuum-size = D | Deletes the oldest until {} are left | Σβήνει τα παλιότερα μέχρι να μείνουν {}
--disk-usage | Says how much room they take | Λέει πόσο χώρο πιάνουν
= ps R old | Lists the programs that are running | Δείχνει τα προγράμματα που τρέχουν
a | Those of every user | Όλων των χρηστών
u | With the user, processor and memory of each | Με χρήστη, επεξεργαστή και μνήμη για το καθένα
x | Also those without a terminal | Και όσα δεν έχουν τερματικό
f | As a tree | Σαν δέντρο
-e -A | All of them | Όλα
-f | With more columns | Με περισσότερες στήλες
-u --user = | Only those of the user {} | Μόνο του χρήστη {}
-p --pid = | Only number {} | Μόνο τον αριθμό {}
-o --format = | With the columns {} | Με τις στήλες {}
--sort = | In the order of {} | Με σειρά κατά {}
= top,htop R | Shows live what runs and what it takes. Q closes it | Δείχνει ζωντανά τι τρέχει και πόσα πιάνει. Κλείνει με το Q
= kill P | Sends a signal to a running program, by its number | Στέλνει ένα σήμα σε πρόγραμμα που τρέχει, με τον αριθμό του
-l --list R | Lists the signals | Δείχνει τα σήματα
-s --signal = | {signal} | {signal}
-SIGNAL | {signal} | {signal}
* | The number of the program | Ο αριθμός του προγράμματος
= killall P | Ends all programs of a name | Τερματίζει όλα τα προγράμματα με ένα όνομα
-SIGNAL | {signal} | {signal}
* | The name | Το όνομα
= pkill P | Ends every program whose name fits | Τερματίζει κάθε πρόγραμμα που ταιριάζει το όνομά του
-f --full | Looks at the whole command, not only at the name | Κοιτάζει ολόκληρη την εντολή, όχι μόνο το όνομα
-u --euid = | Only those of the user {} | Μόνο του χρήστη {}
-x --exact | Only when the name is exactly this | Μόνο όταν το όνομα είναι ακριβώς αυτό
-SIGNAL | {signal} | {signal}
* | The name | Το όνομα
= pgrep R | Finds the numbers of running programs by name | Βρίσκει τους αριθμούς προγραμμάτων που τρέχουν, με το όνομα
-f --full | Looks at the whole command, not only at the name | Κοιτάζει ολόκληρη την εντολή, όχι μόνο το όνομα
-l --list-name | With the names | Με τα ονόματα
-a --list-full | With the whole command | Με ολόκληρη την εντολή
* | The name | Το όνομα
= lsof R | Lists the files and connections that programs hold open | Δείχνει τα αρχεία και τις συνδέσεις που κρατούν ανοιχτά τα προγράμματα
-i =? | The connections {at} | Τις συνδέσεις {at}
-P | Ports as numbers | Οι θύρες ως αριθμοί
-n | Addresses as numbers | Οι διευθύνσεις ως αριθμοί
-t | Only the numbers of the programs, for kill | Μόνο τους αριθμούς των προγραμμάτων, για το kill
-s = | Only in the state {} | Μόνο σε κατάσταση {}
-p = | Only of the program with number {} | Μόνο του προγράμματος με αριθμό {}
-u = | Only of the user {} | Μόνο του χρήστη {}
* | The file | Το αρχείο
= ss,netstat R | Lists network connections and open ports | Δείχνει συνδέσεις δικτύου και ανοιχτές θύρες
-t --tcp | TCP | TCP
-u --udp | UDP | UDP
-l --listening | Only what waits for connections | Μόνο όσα περιμένουν συνδέσεις
-n --numeric | Ports and addresses as numbers | Θύρες και διευθύνσεις ως αριθμοί
-p --processes --program | With the program of each | Με το πρόγραμμα του καθενός
-a --all | All, connected or waiting | Όλα, συνδεδεμένα ή σε αναμονή
-r | As names (ss), or the way that traffic takes (netstat) | Ως ονόματα (ss), ή τη διαδρομή της κίνησης (netstat)
-o | On Windows the number of the program, on Linux the timers | Στα Windows ο αριθμός του προγράμματος, στο Linux οι χρονομετρητές
= nohup X | Keeps a command running after the terminal is closed | Κρατά μια εντολή να τρέχει αφού κλείσει το τερματικό
>0
= env X | Runs a command with other settings, or lists the settings | Τρέχει μια εντολή με άλλες ρυθμίσεις, ή δείχνει τις ρυθμίσεις
-i --ignore-environment | Without the settings of the terminal | Χωρίς τις ρυθμίσεις του τερματικού
-u --unset = | Without {} | Χωρίς {}
>0
= printenv R | Shows the settings of the terminal | Δείχνει τις ρυθμίσεις του τερματικού
* | Only this one | Μόνο αυτή
= export P | Sets something for all programs that this terminal starts. It is gone when the terminal closes | Ορίζει κάτι για όλα τα προγράμματα που ξεκινά αυτό το τερματικό. Χάνεται όταν κλείσει
* | The name and its value | Το όνομα και η τιμή του
= unset P | Forgets a setting of this terminal | Ξεχνά μια ρύθμιση αυτού του τερματικού
* | Its name | Το όνομά της
= source,. X | Runs the lines of a file in this terminal, so that what they set stays | Τρέχει τις γραμμές ενός αρχείου σε αυτό το τερματικό, ώστε όσα ορίζουν να μείνουν
1 | The file | Το αρχείο
* | Is handed to it | Του δίνεται
>*1
= alias P | Gives a command a short name, until the terminal closes | Δίνει σύντομο όνομα σε μια εντολή, μέχρι να κλείσει το τερματικό
* | The short name and what it stands for | Το σύντομο όνομα και τι σημαίνει
= which,whereis,type,where R | Says where a program is | Λέει πού βρίσκεται ένα πρόγραμμα
-a | All places, not only the first | Όλες τις θέσεις, όχι μόνο την πρώτη
* | The program | Το πρόγραμμα
= command R | Runs a program itself, not a short name for it | Τρέχει το ίδιο το πρόγραμμα, όχι ένα σύντομο όνομά του
-v | Only says where it is | Μόνο λέει πού βρίσκεται
* | The program | Το πρόγραμμα
= history R | Lists the commands that you ran before | Δείχνει τις εντολές που έτρεξες πριν
-c D | Forgets all of them | Τις ξεχνά όλες
1 | Only the last so many | Μόνο τις τελευταίες τόσες
= clear,cls R | Empties the window of the terminal | Αδειάζει το παράθυρο του τερματικού
= exit P | Closes the shell | Κλείνει το κέλυφος
1 | {exit} | {exit}
= date R | Shows the date and the time | Δείχνει ημερομηνία και ώρα
-u --utc | In UTC | Σε UTC
-d --date = | For {} | Για {}
-s --set = S | Sets the clock to {} | Βάζει το ρολόι στις {}
* | How it is written: %Y year, %m month, %d day, %H hour, %M minute, %F 2026-12-27 | Πώς γράφεται: %Y έτος, %m μήνας, %d μέρα, %H ώρα, %M λεπτό, %F 2026-12-27
= uname R | Says which system this is | Λέει ποιο σύστημα είναι αυτό
-a --all | Everything about it | Τα πάντα γι' αυτό
-r --kernel-release | The version of the kernel | Την έκδοση του πυρήνα
-s --kernel-name | Its name | Το όνομά του
-m --machine | The kind of processor | Το είδος του επεξεργαστή
= whoami R | Says which user you are | Λέει ποιος χρήστης είσαι
= id R | Shows the number and the groups of a user | Δείχνει τον αριθμό και τις ομάδες ενός χρήστη
-u --user | Only the number of the user | Μόνο τον αριθμό του χρήστη
-g --group | Only the number of the group | Μόνο τον αριθμό της ομάδας
-n --name | The name in place of the number | Το όνομα αντί για τον αριθμό
1 | The user | Ο χρήστης
= uptime R | Says how long the computer has been on and how busy it is | Λέει πόση ώρα είναι ανοιχτός ο υπολογιστής και πόση δουλειά έχει
= free R | Shows how much memory is used and free | Δείχνει πόση μνήμη χρησιμοποιείται και πόση είναι ελεύθερη
-h --human | Sizes as 4M or 2G | Μεγέθη όπως 4M ή 2G
-m --mebi | In megabytes | Σε megabyte
-g --gibi | In gigabytes | Σε gigabyte
-s --seconds = | Again every {} seconds | Ξανά κάθε {} δευτερόλεπτα
= adduser S | Makes a new user. It asks for a password, unless an option says otherwise | Φτιάχνει νέο χρήστη. Ζητά κωδικό, εκτός αν μια επιλογή λέει κάτι άλλο
-S --system | A user for a program, not for a person | Χρήστης για ένα πρόγραμμα, όχι για άνθρωπο
-D --disabled-password | Without a password, so nobody signs in with one | Χωρίς κωδικό, οπότε κανείς δεν συνδέεται με κωδικό
--disabled-login | Nobody can sign in as this user | Κανείς δεν συνδέεται ως αυτός ο χρήστης
--group | With a group of the same name | Με μια ομάδα που έχει το ίδιο όνομα
-G --ingroup = | In the group {} | Στην ομάδα {}
-g --gecos = | The full name and the like, so that it does not ask | Το ονοματεπώνυμο και τα σχετικά, για να μη ρωτήσει
-u --uid = | With the number {} | Με τον αριθμό {}
-h --home = | With the home folder {} | Με προσωπικό φάκελο τον {}
-H --no-create-home | Without a home folder | Χωρίς προσωπικό φάκελο
-s --shell = | With the shell {} | Με κέλυφος {}
1 | The new user | Ο νέος χρήστης
2 | The group to put the user in | Η ομάδα όπου μπαίνει
= useradd S | Makes a new user | Φτιάχνει νέο χρήστη
-m --create-home | With a home folder | Με προσωπικό φάκελο
-M --no-create-home | Without a home folder | Χωρίς προσωπικό φάκελο
-r --system | A user for a program, not for a person | Χρήστης για ένα πρόγραμμα, όχι για άνθρωπο
-u --uid = | With the number {} | Με τον αριθμό {}
-g --gid = | In the group {} | Στην ομάδα {}
-d --home-dir = | With the home folder {} | Με προσωπικό φάκελο τον {}
-s --shell = | With the shell {} | Με κέλυφος {}
-G --groups = | In the groups {} | Στις ομάδες {}
1 | The new user | Ο νέος χρήστης
= usermod S | Changes a user | Αλλάζει έναν χρήστη
-a --append | Adds the group and keeps the others. Without it -G takes the user out of all others | Προσθέτει την ομάδα και κρατά τις άλλες. Χωρίς αυτό το -G βγάζει τον χρήστη από όλες τις άλλες
-G --groups = | Into the group {} | Στην ομάδα {}
-s --shell = | With the shell {} | Με κέλυφος {}
-L --lock | Locks the password | Κλειδώνει τον κωδικό
1 | The user | Ο χρήστης
= userdel S D | Deletes a user | Σβήνει έναν χρήστη
-r --remove | With the home folder and the mail | Μαζί με τον προσωπικό φάκελο και την αλληλογραφία
1 | The user | Ο χρήστης
= passwd S | Changes a password. It asks for the new one | Αλλάζει κωδικό. Ζητά τον νέο
1 | Of this user | Αυτού του χρήστη
= crontab W | Shows or changes what runs at set times | Δείχνει ή αλλάζει ό,τι τρέχει σε ορισμένες ώρες
-l R | Shows the list | Δείχνει τη λίστα
-e | Opens the list to change it | Ανοίγει τη λίστα για αλλαγές
-r D | Deletes the whole list, without asking | Σβήνει ολόκληρη τη λίστα, χωρίς ερώτηση
-u = | Of the user {} | Του χρήστη {}
* | {-=What comes in becomes the new list;=The file that becomes the new list} | {-=Ό,τι έρχεται γίνεται η νέα λίστα;=Το αρχείο που γίνεται η νέα λίστα}
= watch X | Runs a command again and again and shows its answer. Ctrl+C ends it | Τρέχει μια εντολή ξανά και ξανά και δείχνει την απάντηση. Σταματά με Ctrl+C
-n --interval = | Every {} seconds | Κάθε {} δευτερόλεπτα
-d --differences =? | Shows what has changed | Δείχνει τι άλλαξε
>0
= time X | Says how long a command took | Λέει πόση ώρα πήρε μια εντολή
>0
= timeout X | Ends a command when it takes too long | Σταματά μια εντολή όταν αργεί πολύ
-s --signal = | {signal} | {signal}
-k --kill-after = | By force {} later | Με το ζόρι {} αργότερα
1 | The longest it may take | Το περισσότερο που μπορεί να πάρει
>1
= nice X | Runs a command so that it leaves room for others | Τρέχει μια εντολή ώστε να αφήνει χώρο στις άλλες
-n --adjustment = | By {}: 19 is the most modest | Κατά {}: το 19 είναι το πιο διακριτικό
>0
= sleep R | Waits | Περιμένει
1 | So many seconds, or 5m for minutes and 2h for hours | Τόσα δευτερόλεπτα, ή 5m για λεπτά και 2h για ώρες
= shutdown S | Switches the computer off or restarts it | Κλείνει ή επανεκκινεί τον υπολογιστή
-h -P --poweroff | Switches it off | Τον κλείνει
-r --reboot | Restarts it | Τον επανεκκινεί
-c | Calls it off | Το ακυρώνει
1 | When: now, +10 in ten minutes, 23:00 | Πότε: now τώρα, +10 σε δέκα λεπτά, 23:00
= reboot S | Restarts the computer at once | Επανεκκινεί τον υπολογιστή αμέσως
= poweroff,halt S | Switches the computer off at once | Κλείνει τον υπολογιστή αμέσως
= tmux X | Keeps terminals open in the background, also when the connection breaks | Κρατά τερματικά ανοιχτά στο παρασκήνιο, ακόμη κι αν κοπεί η σύνδεση
= tmux new,tmux new-session X | Opens a new one | Ανοίγει ένα νέο
-s = | With the name {} | Με το όνομα {}
-d | Leaves it in the background | Το αφήνει στο παρασκήνιο
>0
= tmux attach,tmux a X | Goes back into an open one | Επιστρέφει σε ένα ανοιχτό
-t = | The one named {} | Σε αυτό με όνομα {}
= tmux ls,tmux list-sessions R | Lists those that are open | Δείχνει όσα είναι ανοιχτά
= tmux kill-session P | Closes one and ends what runs in it | Κλείνει ένα και σταματά ό,τι τρέχει μέσα
-t = | The one named {} | Αυτό με όνομα {}
= dmesg R | Shows the messages of the kernel, about devices and disks | Δείχνει τα μηνύματα του πυρήνα, για συσκευές και δίσκους
-T --ctime | With readable times | Με ώρες που διαβάζονται
-w --follow | Stays open and shows new ones | Μένει ανοιχτό και δείχνει τα νέα
-H --human | Easier to read | Πιο ευανάγνωστα
= hostname R | Shows the name of this computer | Δείχνει το όνομα αυτού του υπολογιστή
-I --all-ip-addresses | Its addresses in the network | Τις διευθύνσεις του στο δίκτυο
1 | The new name | Το νέο όνομα
= man R | Opens the manual of a command. Q closes it | Ανοίγει το εγχειρίδιο μιας εντολής. Κλείνει με το Q
* | The command | Η εντολή
= sysctl S | Shows or changes a setting of the kernel | Δείχνει ή αλλάζει μια ρύθμιση του πυρήνα
-w --write | Changes it, until the computer restarts | Την αλλάζει, μέχρι να επανεκκινήσει ο υπολογιστής
-p --load =? | Reads the settings from the file | Διαβάζει τις ρυθμίσεις από το αρχείο
-a --all | Shows all | Τις δείχνει όλες
* | The setting | Η ρύθμιση
= ufw S | Sets the firewall of Ubuntu | Ρυθμίζει το τείχος προστασίας του Ubuntu
1 | {allow=Lets this through;deny=Blocks this;enable=Turns it on;disable=Turns it off;status=Shows the rules;delete=Takes a rule out;reset=Takes all rules out;limit=Lets it through, but not too often;reload=Reads the rules again} | {allow=Αφήνει να περάσει;deny=Το μπλοκάρει;enable=Το ενεργοποιεί;disable=Το απενεργοποιεί;status=Δείχνει τους κανόνες;delete=Βγάζει έναν κανόνα;reset=Βγάζει όλους τους κανόνες;limit=Το αφήνει, αλλά όχι πολύ συχνά;reload=Διαβάζει ξανά τους κανόνες}
* | {port} | {port}
= bash,sh,zsh X | Runs a script, or what comes in, as commands | Τρέχει ένα script, ή ό,τι έρχεται, σαν εντολές
-c >s | Runs the text after it as a command | Τρέχει το κείμενο που ακολουθεί σαν εντολή
-e | Stops at the first error | Σταματά στο πρώτο σφάλμα
-x | Shows each command before it runs | Δείχνει κάθε εντολή πριν τρέξει
-u | Stops at a variable that is not set | Σταματά σε μεταβλητή που δεν έχει τιμή
-l --login | With the settings of a sign-in | Με τις ρυθμίσεις μιας σύνδεσης
-i | As a shell that you type into | Σαν κέλυφος όπου γράφεις
-n R | Only checks how it is written, runs nothing | Μόνο ελέγχει πώς είναι γραμμένο, δεν τρέχει τίποτα
-s | Takes the commands from what comes in, and hands on what stands after it | Παίρνει τις εντολές από ό,τι έρχεται, και του δίνει όσα γράφονται μετά
-o = | With the setting {} | Με τη ρύθμιση {}
- | Takes the commands from what comes in | Παίρνει τις εντολές από ό,τι έρχεται
1 | The script | Το script
* | Is handed to the script | Δίνεται στο script
>*1
= eval X | Runs a text as a command | Τρέχει ένα κείμενο σαν εντολή
* | The text | Το κείμενο
= exec X | Puts a program in the place of this shell | Βάζει ένα πρόγραμμα στη θέση αυτού του κελύφους
>0
= set P | Changes how the shell works | Αλλάζει το πώς δουλεύει το κέλυφος
-e | Stops at the first error | Σταματά στο πρώτο σφάλμα
-x | Shows each command before it runs | Δείχνει κάθε εντολή πριν τρέξει
-u | Stops at a variable that is not set | Σταματά σε μεταβλητή που δεν έχει τιμή
-o = | With {pipefail=an error anywhere in a pipe counting as an error} | Με {pipefail=το σφάλμα σε οποιοδήποτε σημείο μιας σωλήνωσης να μετρά ως σφάλμα}
= true R | Does nothing and always succeeds | Δεν κάνει τίποτα και πετυχαίνει πάντα
= false R | Does nothing and always fails | Δεν κάνει τίποτα και αποτυγχάνει πάντα
= wait R | Waits until what runs in the background is done | Περιμένει να τελειώσει ό,τι τρέχει στο παρασκήνιο
= jobs R | Lists what this terminal runs in the background | Δείχνει τι τρέχει στο παρασκήνιο αυτό το τερματικό
= fg,bg P | Goes on with a stopped command, in front or in the background | Συνεχίζει μια σταματημένη εντολή, μπροστά ή στο παρασκήνιο
1 | Its number | Ο αριθμός της
= disown P | Lets a command run on when the terminal closes | Αφήνει μια εντολή να συνεχίσει όταν κλείσει το τερματικό
* | Its number | Ο αριθμός της
= seq R | Counts and shows each number | Μετρά και δείχνει κάθε αριθμό
* | From, step and to | Από, βήμα και μέχρι
= yes R | Answers the same again and again, y when nothing else is given | Απαντά το ίδιο ξανά και ξανά, y αν δεν του δώσεις κάτι άλλο
1 | The answer | Η απάντηση
= open R | Opens a file, a folder or an address as a double click would, on a Mac | Ανοίγει αρχείο, φάκελο ή διεύθυνση σαν διπλό κλικ, στο Mac
-a = | With the app {} | Με την εφαρμογή {}
-e | In TextEdit | Στο TextEdit
-R | Shows it in the Finder | Το δείχνει στο Finder
* | What is opened | Τι ανοίγει
= xdg-open R | Opens a file, a folder or an address as a double click would, on Linux | Ανοίγει αρχείο, φάκελο ή διεύθυνση σαν διπλό κλικ, στο Linux
1 | What is opened | Τι ανοίγει
= pbcopy,clip R | Copies what comes in, so that you can paste it | Αντιγράφει ό,τι έρχεται, ώστε να το επικολλήσεις
= pbpaste R | Shows what you copied last | Δείχνει ό,τι αντέγραψες τελευταία
= xcode-select S | Looks after the tools of Apple for programmers | Διαχειρίζεται τα εργαλεία της Apple για προγραμματιστές
--install N | Installs the command line tools, after a question in a window | Εγκαθιστά τα εργαλεία γραμμής εντολών, αφού ρωτήσει σε παράθυρο
-p --print-path R | Says where they are | Λέει πού είναι
-s --switch = | Uses those in {} | Χρησιμοποιεί αυτά στο {}
-r --reset | Goes back to the usual ones | Επιστρέφει στα συνηθισμένα
= xattr W | Shows or removes marks that a Mac puts on files | Δείχνει ή αφαιρεί σημάδια που βάζει το Mac στα αρχεία
-d = | Removes {com.apple.quarantine=the mark that a file came from the internet, so the Mac no longer checks it before it opens} | Αφαιρεί {com.apple.quarantine=το σημάδι ότι ένα αρχείο ήρθε από το διαδίκτυο, άρα το Mac δεν το ελέγχει πια πριν ανοίξει}
-c | Removes all of them, also the one that says it came from the internet | Τα αφαιρεί όλα, και αυτό που λέει ότι ήρθε από το διαδίκτυο
-r | For everything in the folder too | Και για όλα όσα έχει ο φάκελος
-l R | Shows them with their values | Τα δείχνει με τις τιμές τους
* | The file | Το αρχείο
= defaults S | Reads or changes hidden settings of a Mac | Διαβάζει ή αλλάζει κρυφές ρυθμίσεις ενός Mac
1 | {read=Shows it;write=Changes it;delete=Takes it back to what it was at first} | {read=Τη δείχνει;write=Την αλλάζει;delete=Την επαναφέρει στην αρχική}
* | The app, the setting and its value | Η εφαρμογή, η ρύθμιση και η τιμή της
= diskutil S | Looks after the disks of a Mac | Διαχειρίζεται τους δίσκους ενός Mac
1 | {list=Lists the disks;info=Shows a disk;eraseDisk=Erases the whole disk;eraseVolume=Erases a part of a disk;unmountDisk=Takes a disk out;verifyDisk=Checks a disk;repairDisk=Repairs a disk} | {list=Δείχνει τους δίσκους;info=Δείχνει έναν δίσκο;eraseDisk=Σβήνει ολόκληρο τον δίσκο;eraseVolume=Σβήνει ένα τμήμα δίσκου;unmountDisk=Βγάζει έναν δίσκο;verifyDisk=Ελέγχει έναν δίσκο;repairDisk=Επισκευάζει έναν δίσκο}
* | The disk | Ο δίσκος
`;
