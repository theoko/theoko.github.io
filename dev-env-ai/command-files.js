// What the programs for files and text do, and what their options mean, in our own words.
// "= names LEVEL | what it does | in Greek" begins a program. The level: R only shows, W writes files, D loses something for good, S changes the system, N asks the network, P acts on running programs, X runs something else.
// "-x --long =" is an option, "=" with a value that {} stands for, "=?" with a value that is only read when it is stuck to it. "1", "2", "*" and "last" are the words without a dash. ">1" says that a command follows after one word.
export default String.raw`
= ls R | Lists the files of a folder | Δείχνει τα αρχεία ενός φακέλου
-a --all | Hidden files too, those that begin with a dot | Και τα κρυφά αρχεία, όσα αρχίζουν με τελεία
-A --almost-all | Hidden files too, but not . and .. themselves | Και τα κρυφά αρχεία, αλλά όχι τα . και .. τα ίδια
-l | One a line, with rights, owner, size and date | Ένα σε κάθε γραμμή, με δικαιώματα, ιδιοκτήτη, μέγεθος και ημερομηνία
-h --human-readable | Sizes as 4K or 12M | Μεγέθη όπως 4K ή 12M
-t | The newest first | Πρώτα τα πιο πρόσφατα
-S | The largest first | Πρώτα τα μεγαλύτερα
-r --reverse | The other way round | Με αντίστροφη σειρά
-R --recursive | Everything inside the folders too | Και όσα έχουν μέσα οι φάκελοι
-1 | One name a line and nothing else | Ένα όνομα σε κάθε γραμμή και τίποτε άλλο
-d --directory | The folder itself and not what is in it | Ο ίδιος ο φάκελος και όχι όσα έχει μέσα
-i --inode | The number of each file on the disk | Ο αριθμός κάθε αρχείου στον δίσκο
-G | In colour on a Mac, without the group on Linux | Με χρώματα στο Mac, χωρίς την ομάδα στο Linux
-F --classify | A sign after each name says what it is: / a folder, * a program | Ένα σημάδι μετά το όνομα λέει τι είναι: / φάκελος, * πρόγραμμα
--color =? | In colour | Με χρώματα
* | The place to look at | Πού κοιτάζει
= cd | Goes to a folder | Πηγαίνει σε έναν φάκελο
1 | The folder to go to | Ο φάκελος όπου πηγαίνει
- | Back to the folder of before | Πίσω στον προηγούμενο φάκελο
= pwd R | Shows the folder that the terminal is in | Δείχνει σε ποιον φάκελο βρίσκεται το τερματικό
= cp W | Copies files | Αντιγράφει αρχεία
-r -R --recursive | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
-a --archive | Folders too, with rights, dates and links as they are | Και φακέλους, με δικαιώματα, ημερομηνίες και συνδέσμους όπως είναι
-p | Keeps rights, owner and dates | Κρατά δικαιώματα, ιδιοκτήτη και ημερομηνίες
-f --force | Without asking, also over a file that cannot be written | Χωρίς ερώτηση, ακόμη και πάνω σε αρχείο που δεν γράφεται
-i --interactive | Asks before it writes over a file | Ρωτά πριν γράψει πάνω σε αρχείο
-n --no-clobber | Never writes over a file that is there | Δεν γράφει ποτέ πάνω σε αρχείο που υπάρχει
-u --update | Only files that are newer than those that are there | Μόνο αρχεία πιο νέα από αυτά που υπάρχουν
-v --verbose | Says what it copies | Λέει τι αντιγράφει
last | Where the copy goes | Πού μπαίνει το αντίγραφο
* | What is copied | Τι αντιγράφεται
= mv W | Moves or renames files | Μετακινεί ή μετονομάζει αρχεία
-f --force | Without asking | Χωρίς ερώτηση
-i --interactive | Asks before it writes over a file | Ρωτά πριν γράψει πάνω σε αρχείο
-n --no-clobber | Never writes over a file that is there | Δεν γράφει ποτέ πάνω σε αρχείο που υπάρχει
-v --verbose | Says what it moves | Λέει τι μετακινεί
last | The new place or the new name | Η νέα θέση ή το νέο όνομα
* | What is moved | Τι μετακινείται
= rm D | Deletes files. They do not go to the bin | Σβήνει αρχεία. Δεν πάνε στον κάδο
-r -R --recursive | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
-f --force | Without asking, and without a word when something is not there | Χωρίς ερώτηση, και χωρίς μήνυμα όταν κάτι δεν υπάρχει
-i | Asks for each file | Ρωτά για κάθε αρχείο
-I | Asks once before many files | Ρωτά μία φορά πριν από πολλά αρχεία
-d --dir | Empty folders too | Και άδειους φακέλους
-v --verbose | Says what it deletes | Λέει τι σβήνει
--no-preserve-root ! | Lets it delete / itself, which is the whole computer | Επιτρέπει να σβηστεί το ίδιο το /, δηλαδή όλος ο υπολογιστής
* | What is deleted | Τι σβήνεται
= mkdir W | Makes a folder | Φτιάχνει έναν φάκελο
-p --parents | The folders above it too, and no error when it is there | Και τους φακέλους πάνω από αυτόν, χωρίς σφάλμα αν υπάρχει ήδη
-m --mode = | With the rights {}: {mode} | Με δικαιώματα {}: {mode}
-v --verbose | Says what it makes | Λέει τι φτιάχνει
* | The new folder | Ο νέος φάκελος
= rmdir D | Deletes a folder that is empty | Σβήνει έναν φάκελο που είναι άδειος
-p --parents | The empty folders above it too | Και τους άδειους φακέλους πάνω από αυτόν
* | The empty folder | Ο άδειος φάκελος
= touch W | Makes an empty file, or sets the date of one to now | Φτιάχνει ένα άδειο αρχείο, ή αλλάζει την ημερομηνία του σε τώρα
* | The file | Το αρχείο
= cat R | Shows what is in files, one after the other | Δείχνει τι έχουν μέσα αρχεία, το ένα μετά το άλλο
-n --number | With a number before each line | Με αριθμό πριν από κάθε γραμμή
-A --show-all | Shows tabs and line ends as signs | Δείχνει τα tab και τα τέλη γραμμών σαν σημάδια
* | The file to show | Το αρχείο που δείχνει
= more R | Shows a text page by page. Q closes it | Δείχνει ένα κείμενο σελίδα σελίδα. Κλείνει με το Q
* | The file to read | Το αρχείο που διαβάζεις
= less R | Shows a text page by page. Q closes it | Δείχνει ένα κείμενο σελίδα σελίδα. Κλείνει με το Q
-N | With a number before each line | Με αριθμό πριν από κάθε γραμμή
-S | Long lines are cut and not wrapped | Οι μεγάλες γραμμές κόβονται αντί να αναδιπλώνονται
-R | Shows colours | Δείχνει τα χρώματα
* | The file to read | Το αρχείο που διαβάζεις
= head R | Shows the beginning of a text | Δείχνει την αρχή ενός κειμένου
-n --lines = | {} lines | {} γραμμές
-c --bytes = | {} bytes | {} byte
-# | {} lines | {} γραμμές
* | The file | Το αρχείο
= tail R | Shows the end of a text | Δείχνει το τέλος ενός κειμένου
-n --lines = | {lines} | {lines}
-f --follow | Stays open and shows what is added. Ctrl+C ends it | Μένει ανοιχτό και δείχνει ό,τι προστίθεται. Σταματά με Ctrl+C
-F | Stays open, also when the file is replaced by a new one | Μένει ανοιχτό, ακόμη κι όταν το αρχείο αντικατασταθεί από νέο
-c --bytes = | {} bytes | {} byte
-# | {} lines | {} γραμμές
* | The file | Το αρχείο
= wc R | Counts lines, words and letters | Μετρά γραμμές, λέξεις και χαρακτήρες
-l --lines | Only the lines | Μόνο τις γραμμές
-w --words | Only the words | Μόνο τις λέξεις
-c --bytes | Only the bytes | Μόνο τα byte
-m --chars | Only the letters | Μόνο τους χαρακτήρες
* | The file | Το αρχείο
= sort R | Puts lines in order | Βάζει γραμμές σε σειρά
-n --numeric-sort | As numbers, so that 9 comes before 10 | Σαν αριθμούς, ώστε το 9 να μπαίνει πριν από το 10
-r --reverse | The largest or last first | Πρώτα τα μεγαλύτερα ή τα τελευταία
-h --human-numeric-sort | Sizes such as 2K and 1G in their order | Μεγέθη όπως 2K και 1G με τη σωστή σειρά
-u --unique | Each line once | Κάθε γραμμή μία φορά
-k --key = | By column {} | Με βάση τη στήλη {}
-t --field-separator = | The columns are parted by {} | Οι στήλες χωρίζονται με {}
-f --ignore-case | Capitals and small letters are the same | Κεφαλαία και μικρά είναι ίδια
-V --version-sort | Version numbers in their order | Αριθμούς έκδοσης με τη σωστή σειρά
-o --output = W | Writes the result into {} | Γράφει το αποτέλεσμα στο {}
* | The file | Το αρχείο
= uniq R | Leaves out lines that are the same as the one before | Παραλείπει γραμμές ίδιες με την προηγούμενη
-c --count | Says how many times each was there | Λέει πόσες φορές υπήρχε η καθεμία
-d --repeated | Only those that were there more than once | Μόνο όσες υπήρχαν πάνω από μία φορά
-u --unique | Only those that were there once | Μόνο όσες υπήρχαν μία φορά
-i --ignore-case | Capitals and small letters are the same | Κεφαλαία και μικρά είναι ίδια
1 | The file | Το αρχείο
= cut R | Keeps some columns of each line | Κρατά μερικές στήλες από κάθε γραμμή
-d --delimiter = | The columns are parted by {} | Οι στήλες χωρίζονται με {}
-f --fields = | Column {} | Η στήλη {}
-c --characters = | The letters at place {} | Τους χαρακτήρες στη θέση {}
* | The file | Το αρχείο
= tr R | Changes or removes letters in what passes through it | Αλλάζει ή αφαιρεί χαρακτήρες σε ό,τι περνά από μέσα του
-d --delete | Removes the letters | Αφαιρεί τους χαρακτήρες
-s --squeeze-repeats | Several of the same in a row become one | Πολλοί ίδιοι στη σειρά γίνονται ένας
-c --complement | All letters except these | Όλους τους χαρακτήρες εκτός από αυτούς
1 | The letters to look for | Οι χαρακτήρες που ψάχνει
2 | What they become | Τι γίνονται
= tee W | Writes what passes through it into a file and shows it too | Γράφει ό,τι περνά σε ένα αρχείο και το δείχνει κιόλας
-a --append | Adds to the end of the file | Προσθέτει στο τέλος του αρχείου
* | The file to write | Το αρχείο που γράφει
= diff R | Shows where two files differ | Δείχνει πού διαφέρουν δύο αρχεία
-u --unified | With the lines around each change | Με τις γραμμές γύρω από κάθε αλλαγή
-r --recursive | Whole folders | Ολόκληρους φακέλους
-q --brief | Says only whether they differ | Λέει μόνο αν διαφέρουν
-y --side-by-side | Side by side | Το ένα δίπλα στο άλλο
-w --ignore-all-space | Spaces do not count | Τα κενά δεν μετράνε
-i --ignore-case | Capitals and small letters are the same | Κεφαλαία και μικρά είναι ίδια
-N --new-file | A file that is missing counts as empty | Ένα αρχείο που λείπει μετρά σαν άδειο
1 | The old one | Το παλιό
2 | The new one | Το νέο
= grep,egrep,fgrep R | Finds the lines that have a text | Βρίσκει τις γραμμές που έχουν ένα κείμενο
-r --recursive | In every file of the folder and of those inside it | Σε κάθε αρχείο του φακέλου και όσων έχει μέσα
-R --dereference-recursive | In every file of the folder, also behind links | Σε κάθε αρχείο του φακέλου, και πίσω από συνδέσμους
-i --ignore-case | Capitals and small letters are the same | Κεφαλαία και μικρά είναι ίδια
-n --line-number | With the number of the line | Με τον αριθμό της γραμμής
-v --invert-match | The lines that do not have it | Τις γραμμές που δεν το έχουν
-l --files-with-matches | Only the names of the files | Μόνο τα ονόματα των αρχείων
-L --files-without-match | The names of the files that do not have it | Τα ονόματα των αρχείων που δεν το έχουν
-c --count | How many lines | Πόσες γραμμές
-w --word-regexp | Only as a whole word | Μόνο σαν ολόκληρη λέξη
-x --line-regexp | Only as a whole line | Μόνο σαν ολόκληρη γραμμή
-o --only-matching | Only the part that fits | Μόνο το κομμάτι που ταιριάζει
-E --extended-regexp | The text is a pattern where + ? and ∣ have a meaning | Το κείμενο είναι μοτίβο όπου τα + ? και ∣ έχουν σημασία
-F --fixed-strings | The text is taken letter by letter, not as a pattern | Το κείμενο διαβάζεται γράμμα γράμμα, όχι σαν μοτίβο
-P --perl-regexp | The text is a pattern in the way of Perl | Το κείμενο είναι μοτίβο όπως στην Perl
-q --quiet --silent | Shows nothing, only succeeds or fails | Δεν δείχνει τίποτα, μόνο πετυχαίνει ή αποτυγχάνει
-s --no-messages | No word about files that cannot be read | Καμία λέξη για αρχεία που δεν διαβάζονται
-h --no-filename | Without the names of the files | Χωρίς τα ονόματα των αρχείων
-H --with-filename | With the name of the file | Με το όνομα του αρχείου
-a --text | Reads any file as if it were text | Διαβάζει κάθε αρχείο σαν να ήταν κείμενο
-I | Leaves out files that are no text | Παραλείπει αρχεία που δεν είναι κείμενο
-m --max-count = | Stops after {} lines of a file | Σταματά μετά από {} γραμμές ενός αρχείου
-A --after-context = | {} lines after it too | Και {} γραμμές μετά
-B --before-context = | {} lines before it too | Και {} γραμμές πριν
-C --context = | {} lines before and after it too | Και {} γραμμές πριν και μετά
-e --regexp = | The text to look for: {} | Το κείμενο που ψάχνει: {}
-f --file = | Takes the texts to look for from {} | Παίρνει τα κείμενα που ψάχνει από το {}
--include = | Only in files with a name like {} | Μόνο σε αρχεία με όνομα σαν {}
--exclude = | Not in files with a name like {} | Όχι σε αρχεία με όνομα σαν {}
--exclude-dir = | Not in folders with the name {} | Όχι σε φακέλους με το όνομα {}
--color --colour =? | What fits in colour | Με χρώμα ό,τι ταιριάζει
1 | The text to look for | Το κείμενο που ψάχνει
* | Where it looks | Πού ψάχνει
= rg R | Finds a text in all files of a folder, without those that .gitignore names | Βρίσκει ένα κείμενο σε όλα τα αρχεία ενός φακέλου, χωρίς όσα ονομάζει το .gitignore
-i --ignore-case | Capitals and small letters are the same | Κεφαλαία και μικρά είναι ίδια
-n --line-number | With the number of the line | Με τον αριθμό της γραμμής
-l --files-with-matches | Only the names of the files | Μόνο τα ονόματα των αρχείων
-w --word-regexp | Only as a whole word | Μόνο σαν ολόκληρη λέξη
-t --type = | Only in files of the kind {} | Μόνο σε αρχεία τύπου {}
-g --glob = | Only in files with a name like {} | Μόνο σε αρχεία με όνομα σαν {}
-F --fixed-strings | The text is taken letter by letter | Το κείμενο διαβάζεται γράμμα γράμμα
-C --context = | {} lines before and after it too | Και {} γραμμές πριν και μετά
--hidden | Hidden files too | Και στα κρυφά αρχεία
1 | The text to look for | Το κείμενο που ψάχνει
* | Where it looks | Πού ψάχνει
= find R long | Finds files in a folder and in all folders inside it | Βρίσκει αρχεία σε έναν φάκελο και σε όσους έχει μέσα
-name = | With a name like {} | Με όνομα σαν {}
-iname = | With a name like {}, capital or small | Με όνομα σαν {}, κεφαλαία ή μικρά
-path = | With a path like {} | Με διαδρομή σαν {}
-type = | Only {f=files;d=folders;l=links} | Μόνο {f=αρχεία;d=φακέλους;l=συνδέσμους}
-size = | With a size of {size} | Με μέγεθος {size}
-mtime = | Changed {days} ago | Που άλλαξαν {days}
-mmin = | Changed {minutes} ago | Που άλλαξαν {minutes}
-atime = | Read {days} ago | Που διαβάστηκαν {days}
-newer = | Changed after {} | Που άλλαξαν μετά το {}
-maxdepth = | Not deeper than {} folders | Όχι βαθύτερα από {} φακέλους
-mindepth = | Only from {} folders down | Μόνο από {} φακέλους και κάτω
-empty | Only what is empty | Μόνο όσα είναι άδεια
-user = | That belong to {} | Που ανήκουν στον χρήστη {}
-perm = | With the rights {} | Με δικαιώματα {}
-not | Not what comes next | Όχι αυτό που ακολουθεί
! | Not what comes next | Όχι αυτό που ακολουθεί
-o -or | Or | Ή
-a -and | And | Και
-prune | Does not go into it | Δεν μπαίνει μέσα του
-print | Shows the names | Δείχνει τα ονόματα
-print0 | Shows the names in a way that xargs -0 reads safely | Δείχνει τα ονόματα όπως τα διαβάζει με ασφάλεια το xargs -0
-ls | Shows them as ls -l would | Τα δείχνει όπως το ls -l
-delete D | Deletes everything that was found | Σβήνει όλα όσα βρέθηκαν
-exec > | Runs a command for what was found. {{}} stands for the file | Τρέχει μια εντολή για όσα βρέθηκαν. Το {{}} σημαίνει το αρχείο
-execdir > | Runs a command in the folder of each file. {{}} stands for the file | Τρέχει μια εντολή στον φάκελο κάθε αρχείου. Το {{}} σημαίνει το αρχείο
-ok > | Asks for each file and then runs a command | Ρωτά για κάθε αρχείο και μετά τρέχει μια εντολή
-L | Follows links | Ακολουθεί τους συνδέσμους
* | Where it looks | Πού ψάχνει
= xargs X | Takes what comes in and puts it behind a command | Παίρνει ό,τι έρχεται και το βάζει πίσω από μια εντολή
-0 --null | The names are parted in the way of find -print0, so spaces in them do no harm | Τα ονόματα χωρίζονται όπως στο find -print0, άρα τα κενά τους δεν πειράζουν
-n --max-args = | {} at a time | {} κάθε φορά
-I = | Puts it where {} stands | Το βάζει εκεί όπου γράφει {}
-P --max-procs = | {} at the same time | {} ταυτόχρονα
-r --no-run-if-empty | Does nothing when nothing comes in | Δεν κάνει τίποτα όταν δεν έρχεται τίποτα
-t --verbose | Shows each command before it runs | Δείχνει κάθε εντολή πριν τρέξει
-p --interactive | Asks before each command | Ρωτά πριν από κάθε εντολή
-d --delimiter = | The parts are parted by {} | Τα κομμάτια χωρίζονται με {}
>0
= sed R | Changes text line by line and shows the result | Αλλάζει κείμενο γραμμή γραμμή και δείχνει το αποτέλεσμα
-i --in-place =? W | Writes the change into the file itself | Γράφει την αλλαγή μέσα στο ίδιο το αρχείο
-e --expression = | What to do: {sed} | Τι κάνει: {sed}
-n --quiet --silent | Shows only what it is told to show | Δείχνει μόνο ό,τι του πουν
-E -r --regexp-extended | The pattern is one where + ? and ( ) have a meaning | Το μοτίβο είναι από αυτά όπου τα + ? και ( ) έχουν σημασία
-f --file = | Takes what to do from {} | Παίρνει το τι θα κάνει από το {}
1 | What to do: {sed} | Τι κάνει: {sed}
* | The file | Το αρχείο
= awk,gawk R | Goes through a text line by line, column by column | Περνά ένα κείμενο γραμμή γραμμή, στήλη στήλη
-F = | The columns are parted by {} | Οι στήλες χωρίζονται με {}
-v = | Sets {} | Ορίζει {}
-f = | Takes the program from {} | Παίρνει το πρόγραμμα από το {}
1 | What to do with each line: {awk} | Τι κάνει με κάθε γραμμή: {awk}
* | The file | Το αρχείο
= ln W | Makes a second name for a file | Φτιάχνει δεύτερο όνομα για ένα αρχείο
-s --symbolic | As a link that points to it | Σαν σύνδεσμο που δείχνει σε αυτό
-f --force | Takes the place of what has that name | Παίρνει τη θέση αυτού που έχει το όνομα
-n --no-dereference | When the name is a link to a folder, the link itself is replaced | Όταν το όνομα είναι σύνδεσμος σε φάκελο, αλλάζει ο ίδιος ο σύνδεσμος
-v --verbose | Says what it does | Λέει τι κάνει
1 | The file that is there | Το αρχείο που υπάρχει
2 | The new name | Το νέο όνομα
= stat R | Shows size, dates and rights of a file | Δείχνει μέγεθος, ημερομηνίες και δικαιώματα ενός αρχείου
-c --format = | Written as {} | Γραμμένα ως {}
* | The file | Το αρχείο
= file R | Says what kind of file it is | Λέει τι είδους αρχείο είναι
* | The file | Το αρχείο
= tree R | Shows a folder and all in it as a tree | Δείχνει έναν φάκελο και όλα όσα έχει σαν δέντρο
-L = | {} levels deep | Ως {} επίπεδα βάθος
-a | Hidden files too | Και τα κρυφά αρχεία
-d | Only folders | Μόνο φακέλους
-I = | Without what has a name like {} | Χωρίς όσα έχουν όνομα σαν {}
* | The folder | Ο φάκελος
= du R | Says how much room files take | Λέει πόσο χώρο πιάνουν τα αρχεία
-s --summarize | One sum for each, without what is inside | Ένα σύνολο για το καθένα, χωρίς όσα έχει μέσα
-h --human-readable | Sizes as 4K or 12M | Μεγέθη όπως 4K ή 12M
-d --max-depth = | {} folders deep | Ως {} φακέλους βάθος
-a --all | Files too, not only folders | Και αρχεία, όχι μόνο φακέλους
-c --total | With a sum at the end | Με σύνολο στο τέλος
-m | In megabytes | Σε megabyte
-k | In kilobytes | Σε kilobyte
-x --one-file-system | Stays on this disk | Μένει σε αυτόν τον δίσκο
* | What is measured | Τι μετρά
= df R | Says how much room is left on each disk | Λέει πόσος χώρος μένει σε κάθε δίσκο
-h --human-readable | Sizes as 4K or 12M | Μεγέθη όπως 4K ή 12M
-T --print-type | With the kind of each disk | Με το είδος κάθε δίσκου
-i --inodes | How many more files fit, in place of the room | Πόσα ακόμη αρχεία χωράνε, αντί για τον χώρο
* | The disk of this file or folder | Ο δίσκος αυτού του αρχείου ή φακέλου
= chmod W | Sets who may read, change or run a file | Ορίζει ποιος διαβάζει, αλλάζει ή τρέχει ένα αρχείο
-R --recursive | For everything in the folder too | Και για όλα όσα έχει ο φάκελος
-v --verbose | Says what it does | Λέει τι κάνει
1 | {mode} | {mode}
* | The file or folder | Το αρχείο ή ο φάκελος
= chown W | Sets whom a file belongs to | Ορίζει σε ποιον ανήκει ένα αρχείο
-R --recursive | For everything in the folder too | Και για όλα όσα έχει ο φάκελος
-v --verbose | Says what it does | Λέει τι κάνει
-h --no-dereference | A link itself and not what it points to | Τον ίδιο τον σύνδεσμο και όχι εκεί όπου δείχνει
1 | The new owner. After a colon comes the group | Ο νέος ιδιοκτήτης. Μετά από άνω και κάτω τελεία έρχεται η ομάδα
* | The file or folder | Το αρχείο ή ο φάκελος
= chgrp W | Sets the group a file belongs to | Ορίζει σε ποια ομάδα ανήκει ένα αρχείο
-R --recursive | For everything in the folder too | Και για όλα όσα έχει ο φάκελος
1 | The new group | Η νέα ομάδα
* | The file | Το αρχείο
= tar W old | Puts many files into one archive, or takes them out | Βάζει πολλά αρχεία σε ένα πακέτο, ή τα βγάζει
-c --create | Makes a new archive | Φτιάχνει νέο πακέτο
-x --extract --get | Takes the files out | Βγάζει τα αρχεία
-t --list R | Shows what is in it | Δείχνει τι έχει μέσα
-r --append | Adds to the end of an archive | Προσθέτει στο τέλος ενός πακέτου
-u --update | Adds only what is newer | Προσθέτει μόνο όσα είναι πιο νέα
-f --file = | {-=The archive passes through and is not a file;=The archive is {}} | {-=Το πακέτο περνά από μέσα και δεν είναι αρχείο;=Το πακέτο είναι το {}}
-z --gzip --gunzip | Made smaller with gzip, as in .tar.gz | Συμπιεσμένο με gzip, όπως το .tar.gz
-j --bzip2 | Made smaller with bzip2, as in .tar.bz2 | Συμπιεσμένο με bzip2, όπως το .tar.bz2
-J --xz | Made smaller with xz, as in .tar.xz | Συμπιεσμένο με xz, όπως το .tar.xz
--zstd | Made smaller with zstd | Συμπιεσμένο με zstd
-v --verbose | Names each file | Λέει το όνομα κάθε αρχείου
-C --directory = | In the folder {} | Στον φάκελο {}
-p --preserve-permissions | Keeps the rights of the files | Κρατά τα δικαιώματα των αρχείων
-a --auto-compress | The ending of the name says how it is made smaller | Η κατάληξη του ονόματος λέει πώς συμπιέζεται
-k --keep-old-files | Never writes over a file that is there | Δεν γράφει ποτέ πάνω σε αρχείο που υπάρχει
--exclude = | Without {} | Χωρίς {}
--strip-components = | Without the first {} folders of each path | Χωρίς τους πρώτους {} φακέλους κάθε διαδρομής
* | The files | Τα αρχεία
= zip W | Puts files into a .zip | Βάζει αρχεία σε ένα .zip
-r --recurse-paths | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
-q --quiet | Without a word | Χωρίς μηνύματα
-e --encrypt | With a password | Με κωδικό
-9 | As small as it gets | Όσο μικρότερο γίνεται
-j --junk-paths | Without the folders | Χωρίς τους φακέλους
-x --exclude * | Leaves out what is named after it | Αφήνει έξω όσα ονομάζονται μετά
1 | The .zip | Το .zip
* | What goes in | Τι μπαίνει μέσα
= unzip W | Takes the files out of a .zip | Βγάζει τα αρχεία από ένα .zip
-d = | Into the folder {} | Στον φάκελο {}
-o | Writes over files without asking | Γράφει πάνω σε αρχεία χωρίς ερώτηση
-n | Never writes over a file that is there | Δεν γράφει ποτέ πάνω σε αρχείο που υπάρχει
-l R | Only shows what is in it | Μόνο δείχνει τι έχει μέσα
-q | Without a word | Χωρίς μηνύματα
-j | Without the folders | Χωρίς τους φακέλους
1 | The .zip | Το .zip
* | Only these files | Μόνο αυτά τα αρχεία
= gzip W | Makes a file smaller, in the place of the file | Συμπιέζει ένα αρχείο, στη θέση του αρχικού
-k --keep | Keeps the file too | Κρατά και το αρχικό
-d --decompress --uncompress | Makes it what it was | Το κάνει πάλι όπως ήταν
-c --stdout --to-stdout | Shows the result and leaves the file as it is | Δίνει το αποτέλεσμα και αφήνει το αρχείο όπως είναι
-9 --best | As small as it gets | Όσο μικρότερο γίνεται
-r --recursive | Every file of a folder | Κάθε αρχείο ενός φακέλου
-f --force | Without asking | Χωρίς ερώτηση
* | The file | Το αρχείο
= gunzip W | Makes a .gz what it was | Κάνει ένα .gz όπως ήταν
-k --keep | Keeps the .gz too | Κρατά και το .gz
-c --stdout --to-stdout | Shows the result and leaves the file as it is | Δίνει το αποτέλεσμα και αφήνει το αρχείο όπως είναι
-f --force | Without asking | Χωρίς ερώτηση
* | The file | Το αρχείο
= dd D long | Copies raw data from one place to another, also onto a whole disk | Αντιγράφει ακατέργαστα δεδομένα, ακόμη και πάνω σε ολόκληρο δίσκο
if= | Reads from {} | Διαβάζει από το {}
of= | Writes over {} | Γράφει πάνω στο {}
bs= | In pieces of {} | Σε κομμάτια των {}
count= | {} pieces | {} κομμάτια
status= | {progress=Shows how far it is;none=Without a word} | {progress=Δείχνει πόσο έχει προχωρήσει;none=Χωρίς μηνύματα}
conv= | Changes on the way: {} | Αλλαγές στη διαδρομή: {}
= mkfs,mkfs.ext4,mkfs.vfat,mkfs.xfs D | Formats a disk: everything on it is lost | Διαμορφώνει έναν δίσκο: χάνονται όλα όσα έχει
-t --type = | As {} | Ως {}
-L = | With the name {} | Με το όνομα {}
* | The disk | Ο δίσκος
= mount S | Makes a disk appear as a folder | Κάνει έναν δίσκο να φαίνεται σαν φάκελος
-t --types = | Of the kind {} | Τύπου {}
-o --options = | With {} | Με {}
-a --all | All that /etc/fstab names | Όλους όσους γράφει το /etc/fstab
1 | The disk | Ο δίσκος
2 | The folder where it appears | Ο φάκελος όπου εμφανίζεται
= umount S | Takes a disk out, so that it can be unplugged | Βγάζει έναν δίσκο, ώστε να αποσυνδεθεί
-l --lazy | As soon as nobody uses it | Μόλις δεν τον χρησιμοποιεί κανείς
-f --force | Even when it does not answer | Ακόμη κι αν δεν απαντά
* | The disk or its folder | Ο δίσκος ή ο φάκελός του
= lsblk R | Shows the disks and their parts | Δείχνει τους δίσκους και τα τμήματά τους
-f --fs | With the kind of each and its name | Με το είδος και το όνομα του καθενός
= fdisk D | Changes the parts of a disk. A wrong step can lose everything on it | Αλλάζει τα τμήματα ενός δίσκου. Ένα λάθος βήμα μπορεί να χάσει όσα έχει
-l --list R | Only shows them | Μόνο τα δείχνει
* | The disk | Ο δίσκος
= rsync W | Copies files here or to another computer, only what has changed | Αντιγράφει αρχεία εδώ ή σε άλλον υπολογιστή, μόνο όσα άλλαξαν
-a --archive | Folders too, with rights, dates and links as they are | Και φακέλους, με δικαιώματα, ημερομηνίες και συνδέσμους όπως είναι
-v --verbose | Names each file | Λέει το όνομα κάθε αρχείου
-z --compress | Made smaller on the way | Συμπιεσμένα στη διαδρομή
-h --human-readable | Sizes as 4K or 12M | Μεγέθη όπως 4K ή 12M
-P | Shows how far it is and keeps half a file for the next time | Δείχνει πόσο προχώρησε και κρατά το μισό αρχείο για την επόμενη φορά
--progress | Shows how far it is | Δείχνει πόσο προχώρησε
-n --dry-run R | Only says what it would do | Μόνο λέει τι θα έκανε
-r --recursive | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
-u --update | Leaves files alone that are newer there | Αφήνει όσα είναι πιο νέα εκεί
-e --rsh = | Connects with {} | Συνδέεται με {}
--delete D | Deletes there what is no longer here | Σβήνει εκεί όσα δεν υπάρχουν πια εδώ
--exclude = | Without {} | Χωρίς {}
--exclude-from = | Without what {} names | Χωρίς όσα γράφει το {}
--checksum -c | Compares what is in the files, not size and date | Συγκρίνει το περιεχόμενο, όχι μέγεθος και ημερομηνία
last | Where the copy goes | Πού μπαίνει το αντίγραφο
* | What is copied. With a / at the end only what is inside the folder | Τι αντιγράφεται. Με / στο τέλος μόνο όσα έχει μέσα ο φάκελος
= shred D | Writes over a file so that nobody can bring it back | Γράφει πάνω σε ένα αρχείο ώστε να μη γυρίζει πίσω
-u | Deletes it afterwards | Το σβήνει μετά
-n --iterations = | {} times | {} φορές
* | The file | Το αρχείο
= truncate D | Cuts a file to a size | Κόβει ένα αρχείο σε ένα μέγεθος
-s --size = | To {} bytes | Σε {} byte
* | The file | Το αρχείο
= basename R | Gives the name at the end of a path | Δίνει το όνομα στο τέλος μιας διαδρομής
1 | The path | Η διαδρομή
2 | An ending that is taken off | Μια κατάληξη που αφαιρείται
= dirname R | Gives the folder of a path | Δίνει τον φάκελο μιας διαδρομής
* | The path | Η διαδρομή
= realpath R | Gives the full path of a file | Δίνει την πλήρη διαδρομή ενός αρχείου
* | The file | Το αρχείο
= readlink R | Says where a link points to | Λέει πού δείχνει ένας σύνδεσμος
-f --canonicalize | The full path at the very end | Την πλήρη διαδρομή στο τέλος
* | The link | Ο σύνδεσμος
= md5sum,sha1sum,sha256sum,sha512sum R | Gives the fingerprint of a file, to see whether it is the right one | Δίνει το αποτύπωμα ενός αρχείου, για να δεις αν είναι το σωστό
-c --check | Compares with a list of fingerprints | Συγκρίνει με μια λίστα αποτυπωμάτων
* | The file | Το αρχείο
= shasum R | Gives the fingerprint of a file, to see whether it is the right one | Δίνει το αποτύπωμα ενός αρχείου, για να δεις αν είναι το σωστό
-c --check | Compares with a list of fingerprints | Συγκρίνει με μια λίστα αποτυπωμάτων
-a = | With SHA-{} | Με SHA-{}
* | The file | Το αρχείο
= split W | Cuts a file into pieces | Κόβει ένα αρχείο σε κομμάτια
-l --lines = | Of {} lines each | Με {} γραμμές το καθένα
-b --bytes = | Of {} each | Των {} το καθένα
1 | The file | Το αρχείο
2 | How the names of the pieces begin | Πώς αρχίζουν τα ονόματα των κομματιών
= column R | Puts text into columns | Βάζει κείμενο σε στήλες
-t --table | As a table | Σαν πίνακα
-s --separator = | The columns are parted by {} | Οι στήλες χωρίζονται με {}
* | The file | Το αρχείο
= jq R | Picks something out of JSON | Διαλέγει κάτι από ένα JSON
-r --raw-output | Texts without their quotes | Κείμενα χωρίς τα εισαγωγικά τους
-c --compact-output | Each result on one line | Κάθε αποτέλεσμα σε μία γραμμή
-s --slurp | Reads all of it as one list | Τα διαβάζει όλα σαν μία λίστα
-n --null-input | Without reading anything | Χωρίς να διαβάσει τίποτα
-e --exit-status | Fails when the result is empty or false | Αποτυγχάνει όταν το αποτέλεσμα είναι κενό ή false
1 | What to pick: {jq} | Τι διαλέγει: {jq}
* | The file | Το αρχείο
= printf R | Shows a text. \n in it begins a new line | Δείχνει ένα κείμενο. Το \n μέσα του αλλάζει γραμμή
1 | The text, or its form: %s stands for what follows | Το κείμενο, ή η μορφή του: το %s σημαίνει ό,τι ακολουθεί
* | Is put into it | Μπαίνει μέσα του
= echo R | Shows a text | Δείχνει ένα κείμενο
-n | Without a new line at the end | Χωρίς αλλαγή γραμμής στο τέλος
-e | \n becomes a new line and \t a tab | Το \n γίνεται αλλαγή γραμμής και το \t tab
* | The text | Το κείμενο
= iconv R | Turns a text from one alphabet of computers into another | Αλλάζει την κωδικοποίηση ενός κειμένου
-f --from-code = | From {} | Από {}
-t --to-code = | To {} | Σε {}
-o --output = W | Writes the result into {} | Γράφει το αποτέλεσμα στο {}
* | The file | Το αρχείο
= nano,vim,vi,nvim,emacs W | Opens a file in an editor inside the terminal | Ανοίγει ένα αρχείο σε επεξεργαστή μέσα στο τερματικό
* | The file | Το αρχείο
= ffmpeg W long | Changes video and sound from one form to another | Μετατρέπει βίντεο και ήχο από μια μορφή σε άλλη
-i = | Reads {} | Διαβάζει το {}
-y | Writes over a file of that name without asking | Γράφει πάνω σε αρχείο με το ίδιο όνομα χωρίς να ρωτήσει
-n | Stops when a file of that name is there | Σταματά όταν υπάρχει αρχείο με το ίδιο όνομα
-c -codec = | How picture and sound are packed: {copy=as they were, so nothing is lost and it is quick} | Πώς πακετάρονται εικόνα και ήχος: {copy=όπως ήταν, άρα δεν χάνεται τίποτα και τελειώνει γρήγορα}
-c:v -vcodec -codec:v = | How the picture is packed: {copy=as it was;libx264=H.264, which plays almost everywhere;libx265=H.265, smaller files;libvpx-vp9=VP9, for the web} | Πώς πακετάρεται η εικόνα: {copy=όπως ήταν;libx264=H.264, που παίζει σχεδόν παντού;libx265=H.265, μικρότερα αρχεία;libvpx-vp9=VP9, για το web}
-c:a -acodec -codec:a = | How the sound is packed: {copy=as it was;aac=AAC;libmp3lame=MP3;libopus=Opus} | Πώς πακετάρεται ο ήχος: {copy=όπως ήταν;aac=AAC;libmp3lame=MP3;libopus=Opus}
-crf = | Quality {}. A smaller number looks better and makes a larger file | Ποιότητα {}. Μικρότερος αριθμός δίνει καλύτερη εικόνα και μεγαλύτερο αρχείο
-preset = | At the pace {}. Slower makes a smaller file | Με ρυθμό {}. Ο πιο αργός βγάζει μικρότερο αρχείο
-ss = | Begins at {} | Ξεκινά από το {}
-t = | Takes {} of it, in seconds or as hours:minutes:seconds | Κρατά {}, σε δευτερόλεπτα ή ως ώρες:λεπτά:δευτερόλεπτα
-to = | Stops at {} | Σταματά στο {}
-vn | Without the picture | Χωρίς την εικόνα
-an | Without the sound | Χωρίς τον ήχο
-sn | Without subtitles | Χωρίς υπότιτλους
-r = | {} pictures a second | {} εικόνες το δευτερόλεπτο
-s = | The picture measures {} | Η εικόνα έχει μέγεθος {}
-vf -filter:v = | Changes the picture with {} | Αλλάζει την εικόνα με {}
-af -filter:a = | Changes the sound with {} | Αλλάζει τον ήχο με {}
-b:v = | {} bits a second for the picture | {} bit το δευτερόλεπτο για την εικόνα
-b:a -ab = | {} bits a second for the sound | {} bit το δευτερόλεπτο για τον ήχο
-frames:v -vframes = | Only {} pictures | Μόνο {} εικόνες
-f = | In the form {} | Με μορφή {}
-map = | Takes the track {} | Παίρνει το κομμάτι {}
-q:a = | Sound quality {}. A smaller number is better | Ποιότητα ήχου {}. Ο μικρότερος αριθμός είναι καλύτερος
-q:v = | Picture quality {}. A smaller number is better | Ποιότητα εικόνας {}. Ο μικρότερος αριθμός είναι καλύτερος
-movflags = | {+faststart=Plays on a page before all of it has arrived} | {+faststart=Παίζει σε μια σελίδα πριν κατέβει ολόκληρο}
-pix_fmt = | Colours as {} | Χρώματα με τη μορφή {}
-hide_banner | Without the lines about ffmpeg itself | Χωρίς τις γραμμές για το ίδιο το ffmpeg
* | The new file | Το νέο αρχείο
= ffprobe R long | Says what is in a video or a sound file | Λέει τι έχει μέσα ένα αρχείο βίντεο ή ήχου
-i = | Reads {} | Διαβάζει το {}
-v -loglevel = | Tells only {} | Λέει μόνο {}
-hide_banner | Without the lines about ffprobe itself | Χωρίς τις γραμμές για το ίδιο το ffprobe
-show_format | About the file as a whole | Για το αρχείο συνολικά
-show_streams | About each track in it | Για κάθε κομμάτι μέσα του
-show_entries = | Only {} | Μόνο {}
-of -print_format = | Written as {} | Γραμμένο ως {}
* | The file | Το αρχείο
= convert,magick W long | Changes a picture and writes it as another file, with ImageMagick | Αλλάζει μια εικόνα και τη γράφει σε άλλο αρχείο, με το ImageMagick
-resize = | New size {} | Νέο μέγεθος {}
-thumbnail = | Small, at size {} | Μικρή, με μέγεθος {}
-quality = | Quality {} of 100 | Ποιότητα {} στα 100
-rotate = | Turned by {} degrees | Γυρισμένη κατά {} μοίρες
-crop = | Only the piece {} | Μόνο το κομμάτι {}
-strip | Without place, camera and other notes in the file | Χωρίς τοποθεσία, κάμερα και άλλες σημειώσεις του αρχείου
-auto-orient | Turned the way the camera was held | Γυρισμένη όπως κρατούσες την κάμερα
-trim | Without empty edges | Χωρίς κενά στις άκρες
-density = | {} dots an inch | {} κουκκίδες ανά ίντσα
-background = | Behind it the colour {} | Πίσω της το χρώμα {}
-flatten | All layers as one | Όλα τα επίπεδα σε ένα
-monochrome | Only black and white | Μόνο άσπρο και μαύρο
-colorspace = | Colours as {} | Χρώματα με τη μορφή {}
+append | Side by side | Τη μία δίπλα στην άλλη
-append | One under the other | Τη μία κάτω από την άλλη
last | The new file | Το νέο αρχείο
* | The picture | Η εικόνα
= mogrify W long | Changes many pictures at once, with ImageMagick | Αλλάζει πολλές εικόνες μαζί, με το ImageMagick
-path = | Writes the new ones into {} | Γράφει τις νέες στον φάκελο {}
-format = | Writes new files that end in {} | Γράφει νέα αρχεία που τελειώνουν σε {}
-resize = | New size {} | Νέο μέγεθος {}
-quality = | Quality {} of 100 | Ποιότητα {} στα 100
-rotate = | Turned by {} degrees | Γυρισμένες κατά {} μοίρες
-crop = | Only the piece {} | Μόνο το κομμάτι {}
-strip | Without place, camera and other notes in the file | Χωρίς τοποθεσία, κάμερα και άλλες σημειώσεις του αρχείου
-auto-orient | Turned the way the camera was held | Γυρισμένες όπως κρατούσες την κάμερα
* | The pictures | Οι εικόνες
= identify R long | Says the size and the form of a picture, with ImageMagick | Λέει το μέγεθος και τη μορφή μιας εικόνας, με το ImageMagick
-verbose | Everything about it | Όλα τα στοιχεία της
-format = | Only {} | Μόνο {}
* | The picture | Η εικόνα
`;
