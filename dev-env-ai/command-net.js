// What the programs that talk to other computers do, and those of Windows. Written as command-files.js explains.
export default String.raw`
= curl N | Fetches an address and shows what comes back | Φέρνει μια διεύθυνση και δείχνει τι επιστρέφει
-f --fail | An error page counts as an error and is not shown | Μια σελίδα σφάλματος μετρά ως σφάλμα και δεν φαίνεται
-s --silent | Without progress and messages | Χωρίς πρόοδο και μηνύματα
-S --show-error | Still says when it fails | Λέει όμως όταν αποτύχει
-L --location | Follows when the page has moved | Ακολουθεί όταν η σελίδα έχει μετακομίσει
-o --output = W | {/dev/null=Throws it away;-=Shows it;=Saves it as {}} | {/dev/null=Το πετά;-=Το δείχνει;=Το αποθηκεύει ως {}}
-O --remote-name W | Saves it with the name it has there | Το αποθηκεύει με το όνομα που έχει εκεί
-J --remote-header-name | With the name that the server gives | Με το όνομα που δίνει ο server
-C --continue-at = | Goes on where a download stopped | Συνεχίζει από εκεί που σταμάτησε μια λήψη
-I --head | Only the headers, not the page | Μόνο τις κεφαλίδες, όχι τη σελίδα
-i --include --show-headers | The headers too | Και τις κεφαλίδες
-v --verbose | Shows everything that is said on both sides | Δείχνει όλα όσα λέγονται και από τις δύο πλευρές
-X --request = | As a {} request | Ως αίτημα {}
-H --header = | With the header {} | Με την κεφαλίδα {}
-d --data --data-raw = | Sends {} | Στέλνει {}
--data-binary = | Sends {} exactly as it is | Στέλνει {} ακριβώς όπως είναι
--json = | Sends {} as JSON | Στέλνει {} ως JSON
-F --form = | Sends the form field {} | Στέλνει το πεδίο φόρμας {}
-G --get | Puts what is sent into the address | Βάζει ό,τι στέλνει μέσα στη διεύθυνση
-u --user = | Signs in as {} | Συνδέεται ως {}
-A --user-agent = | Calls itself {} | Συστήνεται ως {}
-b --cookie = | With the cookies {} | Με τα cookies {}
-c --cookie-jar = W | Saves cookies in {} | Αποθηκεύει τα cookies στο {}
-T --upload-file = | Uploads {} | Ανεβάζει το {}
-k --insecure | Does not check that the server is who it says it is | Δεν ελέγχει αν ο server είναι αυτός που λέει
-x --proxy = | Through {} | Μέσω {}
-w --write-out = | Then shows {} | Μετά δείχνει {}
-m --max-time = | Gives up after {} seconds | Σταματά μετά από {} δευτερόλεπτα
--connect-timeout = | Gives up when there is no connection after {} seconds | Σταματά αν δεν συνδεθεί σε {} δευτερόλεπτα
--retry = | Tries {} more times | Δοκιμάζει {} φορές ακόμη
--create-dirs | Makes the folders for it | Φτιάχνει τους φακέλους του
--compressed | Lets it come made smaller | Το δέχεται συμπιεσμένο
--proto = | Only over {} | Μόνο μέσω {}
--tlsv1.2 | With TLS 1.2 or newer | Με TLS 1.2 ή νεότερο
-# --progress-bar | With a bar for the progress | Με μια μπάρα για την πρόοδο
-N --no-buffer | Shows each piece as it comes | Δείχνει κάθε κομμάτι μόλις έρθει
* | The address | Η διεύθυνση
= wget N | Downloads a file | Κατεβάζει ένα αρχείο
-O --output-document = | {-=Shows it in place of saving it;/dev/null=Throws it away;=Saves it as {}} | {-=Το δείχνει αντί να το αποθηκεύσει;/dev/null=Το πετά;=Το αποθηκεύει ως {}}
-q --quiet | Without a word | Χωρίς μηνύματα
-c --continue | Goes on where a download stopped | Συνεχίζει από εκεί που σταμάτησε μια λήψη
-P --directory-prefix = | Into the folder {} | Στον φάκελο {}
-r --recursive | The pages that it links to as well | Και τις σελίδες όπου δείχνει
-l --level = | Up to {} links away | Ως {} συνδέσμους μακριά
-np --no-parent | Never goes up to the folder above | Δεν ανεβαίνει ποτέ στον από πάνω φάκελο
-m --mirror | A copy of the whole site | Αντίγραφο όλου του site
-k --convert-links | Changes the links so that the copy works offline | Αλλάζει τους συνδέσμους ώστε το αντίγραφο να δουλεύει χωρίς δίκτυο
-p --page-requisites | Pictures and styles too | Και εικόνες και στυλ
-N --timestamping | Only when it is newer than what is here | Μόνο όταν είναι πιο νέο από αυτό που υπάρχει εδώ
-i --input-file = | All addresses in {} | Όλες τις διευθύνσεις στο {}
-U --user-agent = | Calls itself {} | Συστήνεται ως {}
--no-check-certificate | Does not check that the server is who it says it is | Δεν ελέγχει αν ο server είναι αυτός που λέει
--show-progress | Shows how far it is | Δείχνει πόσο προχώρησε
* | The address | Η διεύθυνση
= ssh N X | Opens a terminal on another computer | Ανοίγει τερματικό σε άλλον υπολογιστή
-i = | Signs in with the key {} | Συνδέεται με το κλειδί {}
-p = | At port {} | Στη θύρα {}
-l = | As {} | Ως {}
-L = | {forward} | {forward}
-R = | A door on the other computer that leads back here: {} | Μια πόρτα στον άλλον υπολογιστή που οδηγεί πίσω εδώ: {}
-D = | Port {} here leads through the other computer | Η θύρα {} εδώ περνά μέσα από τον άλλον υπολογιστή
-N | Opens no terminal, only the tunnel | Δεν ανοίγει τερματικό, μόνο τη σήραγγα
-f | Goes to the background | Πηγαίνει στο παρασκήνιο
-t | With a full terminal for the command | Με πλήρες τερματικό για την εντολή
-T | Without a terminal | Χωρίς τερματικό
-v | Says what it does, to find a mistake | Λέει τι κάνει, για να βρεις ένα λάθος
-A | Lets the other computer use your keys while you are there | Αφήνει τον άλλον υπολογιστή να χρησιμοποιεί τα κλειδιά σου όσο είσαι εκεί
-C | Made smaller on the way | Συμπιεσμένα στη διαδρομή
-X | Windows of programs there open here | Τα παράθυρα προγραμμάτων εκεί ανοίγουν εδώ
-J = | By way of {} | Μέσω {}
-o = | With the setting {} | Με τη ρύθμιση {}
-q | Without messages | Χωρίς μηνύματα
1 | The computer, and before the @ the user there | Ο υπολογιστής, και πριν από το @ ο χρήστης εκεί
>1
= ssh-keygen W long | Makes a pair of keys to sign in with: one stays here, the .pub one may be given away | Φτιάχνει ένα ζευγάρι κλειδιά για σύνδεση: το ένα μένει εδώ, το .pub μπορείς να το δώσεις
-t = | Of the kind {} | Τύπου {}
-b = | With {} bits | Με {} bit
-C = | With the note {} | Με τη σημείωση {}
-f = | In the file {} | Στο αρχείο {}
-N = | With the password {}, or with none when it is "" | Με κωδικό {}, ή χωρίς όταν γράφει ""
-R = | Forgets what this computer knew about {} | Ξεχνά ό,τι ήξερε αυτός ο υπολογιστής για το {}
-l R | Shows the fingerprint of a key | Δείχνει το αποτύπωμα ενός κλειδιού
-y R | Shows the public key that belongs to a private one | Δείχνει το δημόσιο κλειδί που ανήκει σε ένα ιδιωτικό
-p | Changes its password | Αλλάζει τον κωδικό του
= ssh-copy-id N W | Puts your public key on another computer, so that it lets you in without a password | Βάζει το δημόσιο κλειδί σου σε άλλον υπολογιστή, ώστε να μπαίνεις χωρίς κωδικό
-i = | The key {} | Το κλειδί {}
-p = | At port {} | Στη θύρα {}
1 | The computer, and before the @ the user there | Ο υπολογιστής, και πριν από το @ ο χρήστης εκεί
= ssh-agent P | Starts the program that remembers your keys until you sign out | Ξεκινά το πρόγραμμα που θυμάται τα κλειδιά σου μέχρι να αποσυνδεθείς
-s | And gives the lines that tell the terminal where it is | Και δίνει τις γραμμές που λένε στο τερματικό πού είναι
= ssh-add P | Remembers a key until you sign out, so that its password is asked once | Θυμάται ένα κλειδί μέχρι να αποσυνδεθείς, ώστε να ζητηθεί μία φορά ο κωδικός του
-l R | Lists the keys it remembers | Δείχνει τα κλειδιά που θυμάται
-D | Forgets all of them | Τα ξεχνά όλα
* | The key | Το κλειδί
= scp N W | Copies files to or from another computer | Αντιγράφει αρχεία προς ή από άλλον υπολογιστή
-r | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
-P = | At port {} | Στη θύρα {}
-i = | Signs in with the key {} | Συνδέεται με το κλειδί {}
-p | Keeps rights and dates | Κρατά δικαιώματα και ημερομηνίες
-C | Made smaller on the way | Συμπιεσμένα στη διαδρομή
-q | Without messages | Χωρίς μηνύματα
-o = | With the setting {} | Με τη ρύθμιση {}
last | Where the copy goes. What stands before the : is the other computer | Πού μπαίνει το αντίγραφο. Πριν από την : γράφεται ο άλλος υπολογιστής
* | What is copied | Τι αντιγράφεται
= ping N R | Asks whether another computer answers, and how fast | Ρωτά αν απαντά ένας άλλος υπολογιστής, και πόσο γρήγορα
-c = | {} times | {} φορές
-i = | Every {} seconds | Κάθε {} δευτερόλεπτα
-n | {win=So many times;=Addresses as numbers} | {win=Τόσες φορές;=Οι διευθύνσεις ως αριθμοί}
* | The computer | Ο υπολογιστής
= dig,nslookup,host N R | Asks which address belongs to a name | Ρωτά ποια διεύθυνση ανήκει σε ένα όνομα
+short | Only the answer | Μόνο την απάντηση
-x = | Which name belongs to the address {} | Ποιο όνομα ανήκει στη διεύθυνση {}
* | The name, what is asked for (A, MX, TXT) and after an @ whom to ask | Το όνομα, τι ζητάς (A, MX, TXT) και μετά το @ ποιον ρωτά
= traceroute,tracert N R | Shows the way to another computer, station by station | Δείχνει τη διαδρομή ως έναν άλλον υπολογιστή, σταθμό σταθμό
* | The computer | Ο υπολογιστής
= nc,ncat,netcat N | Opens a plain connection, or waits for one | Ανοίγει μια απλή σύνδεση, ή περιμένει μία
-z | Only looks whether the port is open | Μόνο κοιτάζει αν είναι ανοιχτή η θύρα
-v | Says what it does | Λέει τι κάνει
-l | Waits for a connection | Περιμένει μια σύνδεση
-u | Over UDP | Μέσω UDP
-w = | Gives up after {} seconds | Σταματά μετά από {} δευτερόλεπτα
-e = X | Hands the connection to {}, so that the other side can give it orders | Δίνει τη σύνδεση στο {}, ώστε η άλλη πλευρά να του δίνει εντολές
1 | The computer | Ο υπολογιστής
2 | The port | Η θύρα
= ip R | Shows or changes the network of this computer | Δείχνει ή αλλάζει το δίκτυο αυτού του υπολογιστή
-4 | Only IPv4 | Μόνο IPv4
-6 | Only IPv6 | Μόνο IPv6
-br | Short | Σύντομα
-c | In colour | Με χρώματα
1 | {a=The addresses;addr=The addresses;address=The addresses;r=The way that traffic takes;route=The way that traffic takes;link=The network cards;neigh=The computers around} | {a=Τις διευθύνσεις;addr=Τις διευθύνσεις;address=Τις διευθύνσεις;r=Τη διαδρομή της κίνησης;route=Τη διαδρομή της κίνησης;link=Τις κάρτες δικτύου;neigh=Τους γύρω υπολογιστές}
* | What to do and with what | Τι κάνει και με τι
= ifconfig R | Shows the network cards of this computer and their addresses | Δείχνει τις κάρτες δικτύου αυτού του υπολογιστή και τις διευθύνσεις τους
* | The card | Η κάρτα
= openssl R | Makes and reads keys and certificates | Φτιάχνει και διαβάζει κλειδιά και πιστοποιητικά
= openssl rand R | Makes random letters, good for a password or a key | Φτιάχνει τυχαίους χαρακτήρες, καλούς για κωδικό ή κλειδί
-hex | With 0 to 9 and a to f | Με 0 ως 9 και a ως f
-base64 | With letters, numbers, + and / | Με γράμματα, αριθμούς, + και /
* | So many bytes | Τόσα byte
= base64 R | Writes data as plain letters, or turns them back. It hides nothing: everybody can turn it back | Γράφει δεδομένα με απλά γράμματα, ή τα γυρίζει πίσω. Δεν κρύβει τίποτα: ο καθένας το διαβάζει
-d -D --decode | Turns the letters back into what they were | Γυρίζει τα γράμματα σε ό,τι ήταν
-w --wrap = | {0=All on one line;=Lines of {} letters} | {0=Όλα σε μία γραμμή;=Γραμμές με {} χαρακτήρες}
-i | {mac=Reads the file;=Passes over letters that do not belong} | {mac=Διαβάζει το αρχείο;=Προσπερνά όσα γράμματα δεν ανήκουν}
* | The file | Το αρχείο
= gpg R | Checks signatures, and locks files with keys | Ελέγχει υπογραφές, και κλειδώνει αρχεία με κλειδιά
--import W | Adds a key | Προσθέτει ένα κλειδί
--verify | Checks a signature | Ελέγχει μια υπογραφή
--dearmor | Turns a key from letters into the form that apt reads | Αλλάζει ένα κλειδί από γράμματα στη μορφή που διαβάζει το apt
-o --output = W | Writes the result into {} | Γράφει το αποτέλεσμα στο {}
-c --symmetric W | Locks a file with a password | Κλειδώνει ένα αρχείο με κωδικό
-d --decrypt | Unlocks a file | Ξεκλειδώνει ένα αρχείο
--batch | Never asks | Δεν ρωτά ποτέ
--yes | Answers yes | Απαντά ναι
* | The file | Το αρχείο
= iptables S | Changes which traffic this computer lets through | Αλλάζει ποια κίνηση αφήνει να περάσει ο υπολογιστής
-A --append = | Adds a rule for {INPUT=what comes in;OUTPUT=what goes out;FORWARD=what passes through} | Προσθέτει κανόνα για {INPUT=ό,τι μπαίνει;OUTPUT=ό,τι βγαίνει;FORWARD=ό,τι περνά}
-D --delete = | Takes a rule out of {} | Βγάζει έναν κανόνα από το {}
-L --list R | Shows the rules | Δείχνει τους κανόνες
-F --flush | Takes all rules out | Βγάζει όλους τους κανόνες
-n --numeric | Addresses as numbers | Οι διευθύνσεις ως αριθμοί
-v --verbose | With more about each | Με περισσότερα για τον καθένα
-p --protocol = | For {} | Για {}
--dport = | To port {} | Προς τη θύρα {}
--sport = | From port {} | Από τη θύρα {}
-s --source = | From {} | Από {}
-j --jump = | {ACCEPT=Lets it through;DROP=Drops it without an answer;REJECT=Refuses it} | {ACCEPT=Το αφήνει να περάσει;DROP=Το πετά χωρίς απάντηση;REJECT=Το αρνείται}
-t --table = | In the table {} | Στον πίνακα {}
* | The rule | Ο κανόνας
= remove-item,ri,del,erase D win | Deletes files. They do not go to the bin | Σβήνει αρχεία. Δεν πάνε στον κάδο
-recurse | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
-force | Hidden and locked files too | Και κρυφά ή κλειδωμένα αρχεία
-path -literalpath = | {} | {}
-whatif R | Only says what it would delete | Μόνο λέει τι θα έσβηνε
-confirm | Asks for each file | Ρωτά για κάθε αρχείο
-erroraction = | On an error: {silentlycontinue=goes on without a word;stop=stops} | Σε σφάλμα: {silentlycontinue=συνεχίζει χωρίς μήνυμα;stop=σταματά}
/s | In all folders below too | Και σε όλους τους από κάτω φακέλους
/q | Without asking | Χωρίς ερώτηση
/f | Read-only files too | Και αρχεία μόνο για ανάγνωση
* | What is deleted | Τι σβήνεται
= rd D win | Deletes a folder | Σβήνει έναν φάκελο
/s | With everything in it | Με όλα όσα έχει μέσα
/q | Without asking | Χωρίς ερώτηση
* | The folder | Ο φάκελος
= get-childitem,gci,dir R win | Lists the files of a folder | Δείχνει τα αρχεία ενός φακέλου
-recurse | Everything inside the folders too | Και όσα έχουν μέσα οι φάκελοι
-force | Hidden files too | Και τα κρυφά αρχεία
-filter -include = | Only names like {} | Μόνο ονόματα σαν {}
-path = | In {} | Στο {}
-file | Only files | Μόνο αρχεία
-directory | Only folders | Μόνο φακέλους
/s | Everything inside the folders too | Και όσα έχουν μέσα οι φάκελοι
/b | Only the names | Μόνο τα ονόματα
/a | Hidden files too | Και τα κρυφά αρχεία
* | The place to look at | Πού κοιτάζει
= set-location,sl,chdir P win | Goes to a folder | Πηγαίνει σε έναν φάκελο
* | The folder | Ο φάκελος
= get-content,gc R win | Shows what is in a file | Δείχνει το περιεχόμενο ενός αρχείου
-tail = | The last {} lines | Τις τελευταίες {} γραμμές
-wait | Stays open and shows what is added | Μένει ανοιχτό και δείχνει ό,τι προστίθεται
* | The file | Το αρχείο
= copy-item,copy W win | Copies files | Αντιγράφει αρχεία
-recurse | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
-force | Over files that are there too | Και πάνω σε αρχεία που υπάρχουν
-destination = | To {} | Στο {}
last | Where the copy goes | Πού μπαίνει το αντίγραφο
* | What is copied | Τι αντιγράφεται
= move-item,rename-item,move,ren W win | Moves or renames files | Μετακινεί ή μετονομάζει αρχεία
last | The new place or the new name | Η νέα θέση ή το νέο όνομα
* | What is moved | Τι μετακινείται
= new-item,ni,md W win | Makes a file or a folder | Φτιάχνει ένα αρχείο ή έναν φάκελο
-itemtype = | {directory=A folder;file=A file;symboliclink=A link} | {directory=Φάκελο;file=Αρχείο;symboliclink=Σύνδεσμο}
-path -name = | {} | {}
-force | Also when it is there | Ακόμη κι αν υπάρχει
* | Its name | Το όνομά του
= invoke-webrequest,iwr N win | Fetches an address | Φέρνει μια διεύθυνση
-uri = | {} | {}
-outfile = W | Saves it as {} | Το αποθηκεύει ως {}
-usebasicparsing | Without the parts of Internet Explorer | Χωρίς τα κομμάτια του Internet Explorer
* | The address | Η διεύθυνση
= invoke-restmethod,irm N win | Fetches an address and hands on what it says | Φέρνει μια διεύθυνση και δίνει παρακάτω ό,τι λέει
-uri = | {} | {}
-method = | As a {} request | Ως αίτημα {}
-outfile = W | Saves it as {} | Το αποθηκεύει ως {}
* | The address | Η διεύθυνση
= invoke-expression,iex X win | Runs a text as a command | Τρέχει ένα κείμενο σαν εντολή
* | The text | Το κείμενο
= set-executionpolicy S win | Sets which scripts PowerShell may run | Ορίζει ποια script τρέχει το PowerShell
-scope = | For {process=this window only;currentuser=your user only;localmachine=everybody on this computer} | Για {process=αυτό το παράθυρο μόνο;currentuser=τον δικό σου χρήστη μόνο;localmachine=όλους σε αυτόν τον υπολογιστή}
-force | Without asking | Χωρίς ερώτηση
-executionpolicy = | {policy} | {policy}
1 | {policy} | {policy}
= powershell,pwsh X win | Starts PowerShell | Ξεκινά το PowerShell
-executionpolicy -ep = | {policy}, this time only | {policy}, μόνο αυτή τη φορά
-command -c >s | Runs the text after it as a command | Τρέχει το κείμενο που ακολουθεί σαν εντολή
-file = X | Runs the script {} | Τρέχει το script {}
-noprofile -nop | Without your own settings | Χωρίς τις δικές σου ρυθμίσεις
-windowstyle -w = | {hidden=Hides its window;normal=With its window} | {hidden=Κρύβει το παράθυρό του;normal=Με το παράθυρό του}
-encodedcommand -enc -e = X | Runs a command that is written so that nobody can read it at a glance | Τρέχει μια εντολή γραμμένη ώστε να μη διαβάζεται με μια ματιά
= start-process,saps X win | Starts a program | Ξεκινά ένα πρόγραμμα
-verb = | {runas=With full rights over the computer} | {runas=Με πλήρη δικαιώματα στον υπολογιστή}
-wait | Waits until it is done | Περιμένει να τελειώσει
* | The program | Το πρόγραμμα
= stop-process,spps P win | Ends a running program | Τερματίζει ένα πρόγραμμα που τρέχει
-name = | The one named {} | Αυτό με όνομα {}
-id = | The one with number {} | Αυτό με αριθμό {}
-force | Without asking | Χωρίς ερώτηση
* | Its number | Ο αριθμός του
= get-process,gps,tasklist R win | Lists the programs that are running | Δείχνει τα προγράμματα που τρέχουν
* | Only this one | Μόνο αυτό
= taskkill P win | Ends a running program | Τερματίζει ένα πρόγραμμα που τρέχει
/f | By force, unsaved work is lost | Με το ζόρι, ό,τι δεν αποθηκεύτηκε χάνεται
/im = | The one named {} | Αυτό με όνομα {}
/pid = | The one with number {} | Αυτό με αριθμό {}
/t | With those that it started | Μαζί με όσα ξεκίνησε
= where-object R win | Keeps only what fits | Κρατά μόνο ό,τι ταιριάζει
* | What has to fit | Τι πρέπει να ταιριάζει
>*0
= foreach-object X win | Does something for each thing that comes in | Κάνει κάτι για καθετί που έρχεται
* | What it does with each | Τι κάνει με το καθένα
>*0
= sort-object,measure-object,select-object R win | Orders, counts or picks what comes in | Βάζει σε σειρά, μετρά ή διαλέγει ό,τι έρχεται
* | By what | Με βάση τι
>*0
= out-file,set-content,add-content W win | Writes what comes in into a file | Γράφει ό,τι έρχεται σε ένα αρχείο
* | The file | Το αρχείο
>*0
= select-string,sls,findstr R win | Finds the lines that have a text | Βρίσκει τις γραμμές που έχουν ένα κείμενο
-pattern = | {} | {}
-path = | In {} | Στο {}
/s | In all folders below too | Και σε όλους τους από κάτω φακέλους
/i | Capitals and small letters are the same | Κεφαλαία και μικρά είναι ίδια
* | The text and the files | Το κείμενο και τα αρχεία
= get-command,gcm R win | Says where a program is | Λέει πού βρίσκεται ένα πρόγραμμα
* | The program | Το πρόγραμμα
= ipconfig R win | Shows the network of this computer | Δείχνει το δίκτυο αυτού του υπολογιστή
/all | With everything about it | Με όλα τα στοιχεία
/flushdns | Forgets which address belongs to which name, and asks again | Ξεχνά ποια διεύθυνση ανήκει σε ποιο όνομα, και ξαναρωτά
/release | Gives the address back | Επιστρέφει τη διεύθυνση
/renew | Asks for a new address | Ζητά νέα διεύθυνση
= sfc S win | Checks the files of Windows | Ελέγχει τα αρχεία των Windows
/scannow | And repairs those that are damaged | Και επισκευάζει όσα έχουν χαλάσει
= chkdsk R win | Checks a disk | Ελέγχει έναν δίσκο
/f | And repairs what is wrong | Και επισκευάζει ό,τι έχει πρόβλημα
/r | Looks for damaged places too, which takes hours | Ψάχνει και για χαλασμένα σημεία, που παίρνει ώρες
* | The disk | Ο δίσκος
= format D win | Formats a disk: everything on it is lost | Διαμορφώνει έναν δίσκο: χάνονται όλα όσα έχει
/q | Quickly | Γρήγορα
* | The disk | Ο δίσκος
= wsl X win | Runs Linux inside Windows | Τρέχει Linux μέσα στα Windows
--install S N | Installs it | Το εγκαθιστά
-d --distribution = | With {} | Με {}
-l --list R | Lists what is installed | Δείχνει τι είναι εγκατεστημένο
-v --verbose | With more about each | Με περισσότερα για το καθένα
--update S N | Brings it to the newest version | Το φέρνει στη νεότερη έκδοση
--shutdown P | Stops all of them | Τα σταματά όλα
--unregister = D | Deletes {} with all files in it | Σβήνει το {} με όλα τα αρχεία του
>0
= winget,choco,scoop R win | Installs and removes programs on Windows | Εγκαθιστά και αφαιρεί προγράμματα στα Windows
= winget install,choco install,scoop install S N win | Installs a program | Εγκαθιστά ένα πρόγραμμα
--id = | The one with the name {} | Αυτό με το όνομα {}
-e --exact | Only when the name is exactly this | Μόνο όταν το όνομα είναι ακριβώς αυτό
-s --source = | From {} | Από {}
-y | Answers yes to every question | Απαντά ναι σε κάθε ερώτηση
-v --version = | Version {} | Έκδοση {}
* | The program | Το πρόγραμμα
= winget upgrade,choco upgrade,scoop update S N win | Brings programs to their newest version | Φέρνει προγράμματα στη νεότερη έκδοση
--all -r | All of them | Όλα
* | The program | Το πρόγραμμα
= winget uninstall,choco uninstall,scoop uninstall S win | Removes a program | Αφαιρεί ένα πρόγραμμα
* | The program | Το πρόγραμμα
= winget search,choco search,scoop search R win | Looks for a program | Ψάχνει ένα πρόγραμμα
* | The word to look for | Η λέξη που ψάχνει
`;
