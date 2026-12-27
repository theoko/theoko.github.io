// What git, npm, pip, docker and the other tools of programmers do. Written as command-files.js explains.
export default String.raw`
= git R | Keeps every version of a project | Κρατά κάθε έκδοση ενός project
-C = | In the folder {} | Στον φάκελο {}
-c = | With the setting {}, this time only | Με τη ρύθμιση {}, μόνο αυτή τη φορά
--no-pager | All at once, not page by page | Όλα μαζί, όχι σελίδα σελίδα
= git clone N W | Fetches a project with its whole history | Φέρνει ένα project με όλο το ιστορικό του
--depth = | Only the last {} commits | Μόνο τα τελευταία {} commit
-b --branch = | The branch {} | Το branch {}
--recurse-submodules --recursive | With the projects inside it | Μαζί με τα project που έχει μέσα
--bare | Only the history, without the files | Μόνο το ιστορικό, χωρίς τα αρχεία
-q --quiet | Without messages | Χωρίς μηνύματα
1 | The address of the project | Η διεύθυνση του project
2 | The folder that it goes into | Ο φάκελος όπου μπαίνει
= git init W | Starts to keep versions of this folder | Αρχίζει να κρατά εκδόσεις αυτού του φακέλου
-b --initial-branch = | The first branch is called {} | Το πρώτο branch λέγεται {}
1 | The folder | Ο φάκελος
= git status R | Says what has changed and is not saved in a commit | Λέει τι άλλαξε και δεν έχει μπει σε commit
-s --short | Short | Σύντομα
-b --branch | With the branch | Με το branch
= git add W | Puts changes into the next commit | Βάζει αλλαγές στο επόμενο commit
-A --all | All changes, also deleted files | Όλες τις αλλαγές, και τα αρχεία που σβήστηκαν
-p --patch | Asks about each change | Ρωτά για κάθε αλλαγή
-u --update | Only files that git knows already | Μόνο αρχεία που ξέρει ήδη το git
-f --force | Also what .gitignore leaves out | Και όσα αφήνει έξω το .gitignore
-n --dry-run R | Only says what it would do | Μόνο λέει τι θα έκανε
* | The files | Τα αρχεία
= git commit W | Saves the changes as a version | Αποθηκεύει τις αλλαγές ως έκδοση
-m --message = | With the message {} | Με το μήνυμα {}
-a --all | All changed files, without git add | Όλα τα αλλαγμένα αρχεία, χωρίς git add
--amend | Replaces the last commit | Αντικαθιστά το τελευταίο commit
--no-edit | Keeps its message | Κρατά το μήνυμά του
--no-verify -n | Skips the checks that the project runs before a commit | Προσπερνά τους ελέγχους που τρέχει το project πριν από ένα commit
--allow-empty | Even without changes | Ακόμη και χωρίς αλλαγές
-s --signoff | Signs with your name in the message | Υπογράφει με το όνομά σου στο μήνυμα
-S --gpg-sign =? | Signs with your key | Υπογράφει με το κλειδί σου
-v --verbose | Shows the changes while you write | Δείχνει τις αλλαγές όσο γράφεις
* | Only these files | Μόνο αυτά τα αρχεία
= git push N W | Sends your commits to the server | Στέλνει τα commit σου στον server
-u --set-upstream | Remembers where, so that git push is enough from now on | Θυμάται πού, ώστε μετά να αρκεί το git push
-f --force D | Replaces what is there with yours, also when others have added to it | Αντικαθιστά ό,τι υπάρχει εκεί με το δικό σου, ακόμη κι αν πρόσθεσαν άλλοι
--force-with-lease =? | Replaces what is there, but only when nobody has added to it since you last looked | Αντικαθιστά ό,τι υπάρχει εκεί, μόνο όμως αν δεν πρόσθεσε κανείς από την τελευταία φορά που κοίταξες
--tags | All tags too | Και όλα τα tag
--all --branches | All branches | Όλα τα branch
-d --delete D | Deletes the branch there | Σβήνει το branch εκεί
-n --dry-run R | Only says what it would do | Μόνο λέει τι θα έκανε
--no-verify | Skips the checks that the project runs before a push | Προσπερνά τους ελέγχους που τρέχει το project πριν από το push
1 | The server, usually origin | Ο server, συνήθως origin
* | The branch | Το branch
= git pull N W | Fetches the newest commits and puts them into yours | Φέρνει τα νεότερα commit και τα βάζει στα δικά σου
-r --rebase =? | Puts your commits on top of them in place of a merge | Βάζει τα δικά σου commit πάνω από αυτά αντί για merge
--ff-only | Only when you have none of your own | Μόνο όταν δεν έχεις δικά σου
--autostash | Puts unsaved changes aside meanwhile | Βάζει στην άκρη όσα δεν είναι σε commit
1 | The server | Ο server
2 | The branch | Το branch
= git fetch N | Fetches the newest commits and leaves your files as they are | Φέρνει τα νεότερα commit και αφήνει τα αρχεία σου όπως είναι
-p --prune | Forgets branches that no longer exist there | Ξεχνά branch που δεν υπάρχουν πια εκεί
-a --all | From every server | Από κάθε server
-t --tags | All tags too | Και όλα τα tag
1 | The server | Ο server
2 | The branch | Το branch
= git checkout W | Goes to another branch, or brings files back to an older version | Πηγαίνει σε άλλο branch, ή επαναφέρει αρχεία σε παλιότερη έκδοση
-b = | Makes the new branch {} and goes there | Φτιάχνει το νέο branch {} και πηγαίνει εκεί
-B = | Makes the branch {} from here, also when it exists | Φτιάχνει το branch {} από εδώ, ακόμη κι αν υπάρχει
-f --force D | Throws away changes that are not in a commit | Πετά αλλαγές που δεν είναι σε commit
-- | What follows are files: changes in them that are not in a commit are lost | Ακολουθούν αρχεία: χάνονται όσες αλλαγές τους δεν είναι σε commit
* | The branch, commit or file. For a file, changes that are not in a commit are lost | Το branch, το commit ή το αρχείο. Σε αρχείο χάνονται όσες αλλαγές δεν είναι σε commit
= git switch W | Goes to another branch | Πηγαίνει σε άλλο branch
-c --create = | Makes the new branch {} and goes there | Φτιάχνει το νέο branch {} και πηγαίνει εκεί
-f --force --discard-changes D | Throws away changes that are not in a commit | Πετά αλλαγές που δεν είναι σε commit
1 | The branch | Το branch
- | The branch of before | Το προηγούμενο branch
= git restore D | Throws away changes in files that are not in a commit | Πετά αλλαγές αρχείων που δεν είναι σε commit
--staged -S W | Only takes them out of the next commit. The files stay as they are | Μόνο τα βγάζει από το επόμενο commit. Τα αρχεία μένουν όπως είναι
-W --worktree | In the files themselves | Μέσα στα ίδια τα αρχεία
-s --source = | To what they were in {} | Σε ό,τι ήταν στο {}
* | The files | Τα αρχεία
= git reset W | Moves your branch back to an older commit | Γυρίζει το branch σου σε παλιότερο commit
--hard D | And makes the files like that commit. Changes that are not in a commit are lost for good | Και κάνει τα αρχεία όπως ήταν εκεί. Όσες αλλαγές δεν είναι σε commit χάνονται οριστικά
--soft | The changes stay, ready for the next commit | Οι αλλαγές μένουν, έτοιμες για το επόμενο commit
--mixed | The changes stay in the files | Οι αλλαγές μένουν στα αρχεία
1 | {commit} | {commit}
* | Only takes this file out of the next commit | Μόνο βγάζει αυτό το αρχείο από το επόμενο commit
= git revert W | Makes a new commit that undoes an older one. Nothing is lost | Φτιάχνει νέο commit που αναιρεί ένα παλιότερο. Δεν χάνεται τίποτα
--no-edit | With the usual message | Με το συνηθισμένο μήνυμα
-n --no-commit | Without the commit, only the changes | Χωρίς το commit, μόνο τις αλλαγές
-m --mainline = | Of a merge, back to side {} | Σε merge, πίσω στην πλευρά {}
* | {commit} | {commit}
= git clean D | Deletes files that git does not know | Σβήνει αρχεία που δεν ξέρει το git
-f --force | Really does it. Without it git refuses | Το κάνει στ' αλήθεια. Χωρίς αυτό το git αρνείται
-d | Whole folders too | Και ολόκληρους φακέλους
-x | Also what .gitignore names, such as .env and node_modules | Και όσα γράφει το .gitignore, όπως .env και node_modules
-X | Only what .gitignore names | Μόνο όσα γράφει το .gitignore
-n --dry-run R | Only says what it would delete | Μόνο λέει τι θα έσβηνε
-i --interactive | Asks | Ρωτά
* | Only here | Μόνο εδώ
= git log R | Shows the commits, the newest first | Δείχνει τα commit, πρώτα τα πιο πρόσφατα
--oneline | One a line | Ένα σε κάθε γραμμή
--graph | With lines that show the branches | Με γραμμές που δείχνουν τα branch
--all | Of every branch | Κάθε branch
--decorate =? | With the names of branches and tags | Με τα ονόματα των branch και των tag
-n --max-count = | The last {} | Τα τελευταία {}
-# | The last {} | Τα τελευταία {}
-p --patch | With the changes | Με τις αλλαγές
--stat =? | With the files that changed | Με τα αρχεία που άλλαξαν
--author = | Only by {} | Μόνο του {}
--since --after = | Since {} | Από {}
--until --before = | Until {} | Μέχρι {}
--grep = | With {} in the message | Με {} στο μήνυμα
--follow | Also before the file was renamed | Και πριν μετονομαστεί το αρχείο
-S = | Those that added or removed {} | Όσα πρόσθεσαν ή αφαίρεσαν το {}
--format --pretty = | Written as {} | Γραμμένα ως {}
* | Of this branch or file | Αυτού του branch ή του αρχείου
= git diff R | Shows what has changed | Δείχνει τι άλλαξε
--staged --cached | What is ready for the next commit | Ό,τι είναι έτοιμο για το επόμενο commit
--stat =? | Only the files and how much | Μόνο τα αρχεία και πόσο
--name-only | Only the names | Μόνο τα ονόματα
-w --ignore-all-space | Spaces do not count | Τα κενά δεν μετράνε
* | Between these versions, or only in this file | Ανάμεσα σε αυτές τις εκδόσεις, ή μόνο σε αυτό το αρχείο
= git show R | Shows a commit and what it changed | Δείχνει ένα commit και τι άλλαξε
--stat =? | Only the files and how much | Μόνο τα αρχεία και πόσο
* | {commit} | {commit}
= git blame R | Says for each line who wrote it and when | Λέει για κάθε γραμμή ποιος την έγραψε και πότε
-L = | Only the lines {} | Μόνο τις γραμμές {}
* | The file | Το αρχείο
= git branch R | Lists the branches, or makes one when a name stands there | Δείχνει τα branch, ή φτιάχνει ένα όταν γράφει όνομα
-a --all | Those of the server too | Και του server
-r --remotes | Only those of the server | Μόνο του server
-v --verbose | With the last commit of each | Με το τελευταίο commit του καθενός
-vv | With the last commit and the branch of the server | Με το τελευταίο commit και το branch του server
-d --delete W | Deletes a branch, when its commits are somewhere else too | Σβήνει ένα branch, όταν τα commit του υπάρχουν και αλλού
-D D | Deletes a branch, also when its commits are nowhere else | Σβήνει ένα branch, ακόμη κι αν τα commit του δεν υπάρχουν αλλού
-m --move W | Renames a branch | Μετονομάζει ένα branch
-M W | Renames a branch, also when the name is taken | Μετονομάζει ένα branch, ακόμη κι αν το όνομα υπάρχει
--merged | Those whose commits are in this one | Όσα έχουν τα commit τους σε αυτό εδώ
--show-current | Only the one you are on | Μόνο αυτό όπου είσαι
* | The branch | Το branch
= git merge W | Puts the commits of another branch into this one | Βάζει τα commit ενός άλλου branch σε αυτό
--no-ff | Always with a commit that says so | Πάντα με ένα commit που το λέει
--ff-only | Only when nothing has to be mixed | Μόνο όταν δεν χρειάζεται ανάμειξη
--squash | As one change, without the commit | Σαν μία αλλαγή, χωρίς το commit
--abort | Goes back to before the merge | Επιστρέφει πριν από το merge
--continue | Goes on after conflicts | Συνεχίζει μετά από συγκρούσεις
* | The branch | Το branch
= git rebase W | Puts your commits on top of another branch, as new commits | Βάζει τα commit σου πάνω από άλλο branch, σαν νέα commit
-i --interactive | Lets you choose, join and reorder them | Σε αφήνει να τα διαλέξεις, να τα ενώσεις και να τα αναδιατάξεις
--abort | Goes back to before | Επιστρέφει όπως ήταν
--continue | Goes on after conflicts | Συνεχίζει μετά από συγκρούσεις
--skip | Leaves this commit out | Αφήνει έξω αυτό το commit
--onto = | On top of {} | Πάνω από το {}
* | The branch or commit | Το branch ή το commit
= git stash W | Puts changes that are not in a commit aside | Βάζει στην άκρη αλλαγές που δεν είναι σε commit
-u --include-untracked | New files too | Και τα νέα αρχεία
-m --message = | With the note {} | Με τη σημείωση {}
1 | {push=Puts them aside;pop=Brings them back and takes them off the pile;apply=Brings them back and keeps them on the pile;list=Lists the pile;drop=Throws one away;clear=Throws the whole pile away;show=Shows what is in it} | {push=Τις βάζει στην άκρη;pop=Τις φέρνει πίσω και τις βγάζει από τη στοίβα;apply=Τις φέρνει πίσω και τις κρατά και στη στοίβα;list=Δείχνει τη στοίβα;drop=Πετά μία;clear=Πετά ολόκληρη τη στοίβα;show=Δείχνει τι έχει μέσα}
* | Which one | Ποια
= git cherry-pick W | Copies a commit of another branch to this one | Αντιγράφει ένα commit άλλου branch σε αυτό
-x | Says in the message where it came from | Λέει στο μήνυμα από πού ήρθε
-n --no-commit | Without the commit, only the changes | Χωρίς το commit, μόνο τις αλλαγές
--abort | Goes back to before | Επιστρέφει όπως ήταν
--continue | Goes on after conflicts | Συνεχίζει μετά από συγκρούσεις
* | {commit} | {commit}
= git remote R | Lists the servers of the project | Δείχνει τους server του project
-v --verbose | With their addresses | Με τις διευθύνσεις τους
1 | {add=Adds one;remove=Forgets one;rm=Forgets one;set-url=Gives one a new address;rename=Renames one;show=Shows one;get-url=Shows the address of one} | {add=Προσθέτει έναν;remove=Ξεχνά έναν;rm=Ξεχνά έναν;set-url=Δίνει νέα διεύθυνση σε έναν;rename=Μετονομάζει έναν;show=Δείχνει έναν;get-url=Δείχνει τη διεύθυνση ενός}
2 | The name of the server | Το όνομα του server
* | The address | Η διεύθυνση
= git tag W | Gives a commit a name, or lists the names | Δίνει όνομα σε ένα commit, ή δείχνει τα ονόματα
-a --annotate | With a message and a date | Με μήνυμα και ημερομηνία
-m --message = | With the message {} | Με το μήνυμα {}
-d --delete | Deletes the name | Σβήνει το όνομα
-l --list R | Lists them | Τα δείχνει
* | The name | Το όνομα
= git config W | Reads or changes a setting of git | Διαβάζει ή αλλάζει μια ρύθμιση του git
--global | For all projects of this user | Για όλα τα project αυτού του χρήστη
--local | For this project only | Μόνο για αυτό το project
--system | For everybody on this computer | Για όλους σε αυτόν τον υπολογιστή
-l --list R | Lists them | Τις δείχνει
--get R | Only shows it | Μόνο τη δείχνει
--unset | Takes it out | Τη βγάζει
1 | The setting | Η ρύθμιση
2 | Its new value | Η νέα τιμή της
= git rm D | Deletes files, and from the next commit too | Σβήνει αρχεία, και από το επόμενο commit
-r | Folders with everything in them | Φακέλους με όλα όσα έχουν μέσα
--cached W | Only git forgets them. The files stay here | Μόνο το git τα ξεχνά. Τα αρχεία μένουν εδώ
-f --force | Also when they have changes | Ακόμη κι αν έχουν αλλαγές
* | The files | Τα αρχεία
= git mv W | Moves or renames a file and tells git | Μετακινεί ή μετονομάζει ένα αρχείο και το λέει στο git
last | The new place | Η νέα θέση
* | The file | Το αρχείο
= git reflog R | Lists where your branch has been, also commits that seem lost | Δείχνει από πού πέρασε το branch σου, και commit που μοιάζουν χαμένα
= git bisect W | Finds the commit that broke something, by trying the one in the middle again and again | Βρίσκει το commit που χάλασε κάτι, δοκιμάζοντας ξανά και ξανά το μεσαίο
1 | {start=Begins;good=This commit still works;bad=This commit is broken;reset=Ends it and goes back;run=Runs a command that decides for each commit;skip=This commit cannot be tried} | {start=Ξεκινά;good=Αυτό το commit δουλεύει ακόμη;bad=Αυτό το commit είναι χαλασμένο;reset=Τελειώνει και επιστρέφει;run=Τρέχει μια εντολή που αποφασίζει για κάθε commit;skip=Αυτό το commit δεν δοκιμάζεται}
* | The commit or the command | Το commit ή η εντολή
= git submodule W | Looks after projects inside this project | Διαχειρίζεται project μέσα σε αυτό το project
--init | Those that were not fetched yet too | Και όσα δεν έχουν έρθει ακόμη
--recursive | Those inside them too | Και όσα έχουν εκείνα μέσα
1 | {update=Brings them to the version that this project wants;add=Adds one;init=Writes them into the settings;status=Lists them} | {update=Τα φέρνει στην έκδοση που θέλει αυτό το project;add=Προσθέτει ένα;init=Τα γράφει στις ρυθμίσεις;status=Τα δείχνει}
* | Which one | Ποιο
= git worktree W | Opens a second folder with another branch of the same project | Ανοίγει δεύτερο φάκελο με άλλο branch του ίδιου project
-b = | The new branch {} | Το νέο branch {}
1 | {add=Makes one;list=Lists them;remove=Removes one;prune=Forgets those that are gone} | {add=Φτιάχνει έναν;list=Τους δείχνει;remove=Αφαιρεί έναν;prune=Ξεχνά όσους δεν υπάρχουν πια}
* | The folder and the branch | Ο φάκελος και το branch
= gh R | Works with GitHub | Δουλεύει με το GitHub
-R --repo = | In the project {} | Στο project {}
= gh auth login N W | Signs in to GitHub, in the browser | Συνδέεται στο GitHub, στον browser
= gh repo clone N W | Fetches a project with its whole history | Φέρνει ένα project με όλο το ιστορικό του
1 | The project | Το project
= gh repo create N S | Makes a project on GitHub | Φτιάχνει ένα project στο GitHub
--public | That everybody can see | Που το βλέπουν όλοι
--private | That only you and those you invite can see | Που το βλέπεις μόνο εσύ και όσους καλέσεις
-s --source = | From the folder {} | Από τον φάκελο {}
--push | And sends the commits there | Και στέλνει εκεί τα commit
1 | Its name | Το όνομά του
= gh pr create N S | Opens a pull request | Ανοίγει ένα pull request
-f --fill | With title and text from the commits | Με τίτλο και κείμενο από τα commit
-t --title = | With the title {} | Με τίτλο {}
-b --body = | With the text {} | Με κείμενο {}
-B --base = | Into the branch {} | Προς το branch {}
-d --draft | As a draft | Ως πρόχειρο
-w --web | In the browser | Στον browser
= npm R | Installs the packages of JavaScript and runs what a project names | Εγκαθιστά τα πακέτα της JavaScript και τρέχει όσα ονομάζει ένα project
--prefix = | In the folder {} | Στον φάκελο {}
-v --version | Says which version it is | Λέει ποια έκδοση είναι
= npm install,npm i,npm add W N X | Installs the packages that the project names, or adds those that stand here | Εγκαθιστά τα πακέτα που γράφει το project, ή προσθέτει όσα γράφονται εδώ
-g --global S | For the whole computer and not for the project | Για όλον τον υπολογιστή και όχι για το project
-D --save-dev | Only needed while writing the program | Χρειάζεται μόνο όσο γράφεις το πρόγραμμα
-E --save-exact | Exactly this version from now on | Ακριβώς αυτή την έκδοση από εδώ και πέρα
-S --save | Writes it into package.json, as it does anyway | Το γράφει στο package.json, όπως κάνει έτσι κι αλλιώς
--no-save | Without writing it into package.json | Χωρίς να το γράψει στο package.json
-f --force | Goes on where npm would stop, and downloads again | Συνεχίζει εκεί όπου το npm θα σταματούσε, και ξανακατεβάζει
--legacy-peer-deps | Does not check whether packages fit together | Δεν ελέγχει αν ταιριάζουν τα πακέτα μεταξύ τους
--ignore-scripts | Without running the scripts of the packages | Χωρίς να τρέξει τα script των πακέτων
--omit = | Without {dev=what only programmers need} | Χωρίς {dev=όσα χρειάζονται μόνο οι προγραμματιστές}
--production | Without what only programmers need | Χωρίς όσα χρειάζονται μόνο οι προγραμματιστές
* | The package, with its version after the @ | Το πακέτο, με την έκδοσή του μετά το @
= npm ci W N X | Deletes node_modules and installs exactly what package-lock.json names | Σβήνει το node_modules και εγκαθιστά ακριβώς ό,τι γράφει το package-lock.json
--omit = | Without {dev=what only programmers need} | Χωρίς {dev=όσα χρειάζονται μόνο οι προγραμματιστές}
--ignore-scripts | Without running the scripts of the packages | Χωρίς να τρέξει τα script των πακέτων
= npm run,npm run-script X | Runs a command that package.json names under "scripts" | Τρέχει μια εντολή που γράφει το package.json στο "scripts"
1 | Its name | Το όνομά της
* | Is handed to it | Της δίνεται
-- | What follows is handed to that command | Ό,τι ακολουθεί δίνεται σε εκείνη την εντολή
= npm start,npm test,npm t X | Runs the command that package.json names for it | Τρέχει την εντολή που γράφει γι' αυτό το package.json
= npm uninstall,npm remove,npm rm,npm un W | Removes a package from the project | Αφαιρεί ένα πακέτο από το project
-g --global S | From the whole computer | Από όλον τον υπολογιστή
* | The package | Το πακέτο
= npm update,npm up W N | Brings packages to the newest version that package.json allows | Φέρνει πακέτα στη νεότερη έκδοση που επιτρέπει το package.json
-g --global S | Those of the whole computer | Του υπολογιστή ολόκληρου
* | The package | Το πακέτο
= npm outdated N R | Lists packages that have a newer version | Δείχνει πακέτα που έχουν νεότερη έκδοση
-g --global | Those of the whole computer | Του υπολογιστή ολόκληρου
= npm audit N R | Looks for known security holes in the packages | Ψάχνει για γνωστά κενά ασφαλείας στα πακέτα
1 W | {fix=Puts in newer versions that close them;signatures=Checks the signatures of the packages} | {fix=Βάζει νεότερες εκδόσεις που τα κλείνουν;signatures=Ελέγχει τις υπογραφές των πακέτων}
-f --force | Also versions that may break the project | Και εκδόσεις που ίσως χαλάσουν το project
= npm init W | Makes a package.json, or a new project from a template when a name stands there | Φτιάχνει ένα package.json, ή νέο project από πρότυπο όταν γράφει όνομα
-y --yes | Without questions | Χωρίς ερωτήσεις
* X | The template: npm fetches and runs create-… | Το πρότυπο: το npm φέρνει και τρέχει το create-…
= npm create N X W | Makes a new project from a template: npm fetches and runs create-… | Φτιάχνει νέο project από πρότυπο: το npm φέρνει και τρέχει το create-…
1 | The template | Το πρότυπο
* | Is handed to it | Του δίνεται
-- | What follows is handed to the template | Ό,τι ακολουθεί δίνεται στο πρότυπο
= npm list,npm ls R | Lists the installed packages | Δείχνει τα εγκατεστημένα πακέτα
-g --global | Those of the whole computer | Του υπολογιστή ολόκληρου
--depth = | {} levels deep | Ως {} επίπεδα βάθος
* | Only this one | Μόνο αυτό
= npm view,npm info,npm show N R | Shows what is known about a package | Δείχνει τι είναι γνωστό για ένα πακέτο
1 | The package | Το πακέτο
* | Only this about it | Μόνο αυτό γι' αυτό
= npm publish N S | Makes this package public for everybody | Δημοσιεύει αυτό το πακέτο για όλους
--access = | {public=For everybody;restricted=Only for members} | {public=Για όλους;restricted=Μόνο για μέλη}
--dry-run R | Only says what it would do | Μόνο λέει τι θα έκανε
= npm cache clean W | Deletes the packages that npm keeps for the next time | Σβήνει τα πακέτα που κρατά το npm για την επόμενη φορά
-f --force | Really does it | Το κάνει στ' αλήθεια
= npx N X | Runs a program of a package, and fetches it first when it is not here | Τρέχει ένα πρόγραμμα από πακέτο, και το φέρνει πρώτα αν δεν υπάρχει εδώ
-y --yes | Without asking before it fetches | Χωρίς ερώτηση πριν το φέρει
-p --package = | From the package {} | Από το πακέτο {}
1 | The package, with its version after the @ | Το πακέτο, με την έκδοσή του μετά το @
* | Is handed to it | Του δίνεται
>*1
= yarn | Installs the packages that the project names, or runs the command that stands here | Εγκαθιστά τα πακέτα που γράφει το project, ή τρέχει την εντολή που γράφεται εδώ
-v --version R | Says which version it is | Λέει ποια έκδοση είναι
1 X | Runs the command of that name | Τρέχει την εντολή με αυτό το όνομα
= yarn install,pnpm install,pnpm i,bun install,bun i W N | Installs the packages that the project names | Εγκαθιστά τα πακέτα που γράφει το project
--frozen-lockfile | Exactly the versions that were written down, or it stops | Ακριβώς τις εκδόσεις που έχουν γραφτεί, αλλιώς σταματά
-g --global S | For the whole computer | Για όλον τον υπολογιστή
* | The package | Το πακέτο
= yarn add W N | Adds packages to the project | Προσθέτει πακέτα στο project
-D --dev | Only needed while writing the program | Χρειάζεται μόνο όσο γράφεις το πρόγραμμα
* | The package | Το πακέτο
= bun add W N | Adds packages to the project | Προσθέτει πακέτα στο project
-d --dev -D | Only needed while writing the program | Χρειάζεται μόνο όσο γράφεις το πρόγραμμα
-g --global S | For the whole computer | Για όλον τον υπολογιστή
* | The package | Το πακέτο
= pnpm add W N | Adds packages to the project | Προσθέτει πακέτα στο project
-D --save-dev | Only needed while writing the program | Χρειάζεται μόνο όσο γράφεις το πρόγραμμα
-g --global S | For the whole computer | Για όλον τον υπολογιστή
* | The package | Το πακέτο
= yarn remove,pnpm remove,bun remove W | Removes packages from the project | Αφαιρεί πακέτα από το project
* | The package | Το πακέτο
= yarn run,pnpm run,bun run X | Runs a command that package.json names under "scripts" | Τρέχει μια εντολή που γράφει το package.json στο "scripts"
1 | Its name | Το όνομά της
* | Is handed to it | Της δίνεται
= pnpm,bun R | Installs packages of JavaScript and runs what a project names | Εγκαθιστά πακέτα της JavaScript και τρέχει όσα ονομάζει ένα project
-v --version | Says which version it is | Λέει ποια έκδοση είναι
1 X | Runs the command of that name | Τρέχει την εντολή με αυτό το όνομα
= pnpm dlx,bunx,yarn dlx N X | Fetches a package and runs its program | Φέρνει ένα πακέτο και τρέχει το πρόγραμμά του
1 | The package | Το πακέτο
* | Is handed to it | Του δίνεται
>*1
= node X | Runs a program in JavaScript | Τρέχει ένα πρόγραμμα σε JavaScript
-e --eval = | Runs the line {} | Τρέχει τη γραμμή {}
-p --print = | Runs {} and shows the result | Τρέχει {} και δείχνει το αποτέλεσμα
-v --version R | Says which version it is | Λέει ποια έκδοση είναι
--watch | Starts it again when a file changes | Το ξαναξεκινά όταν αλλάξει ένα αρχείο
--test | Runs the tests | Τρέχει τα τεστ
--env-file = | With the settings in {} | Με τις ρυθμίσεις στο {}
1 | The program | Το πρόγραμμα
* | Is handed to it | Του δίνεται
>*1
= pip,pip3 R | Installs the packages of Python | Εγκαθιστά τα πακέτα της Python
-V --version | Says which version it is | Λέει ποια έκδοση είναι
= pip install,pip3 install W N X | Installs packages of Python | Εγκαθιστά πακέτα της Python
-r --requirement = | All that {} names | Όλα όσα γράφει το {}
-U --upgrade | Brings them to the newest version | Τα φέρνει στη νεότερη έκδοση
-e --editable = | The project in {}, so that your changes count at once | Το project στο {}, ώστε οι αλλαγές σου να ισχύουν αμέσως
--user | For your user only | Μόνο για τον χρήστη σου
-q --quiet | With fewer words | Με λιγότερα λόγια
--no-cache-dir | Keeps no copy of the downloads | Δεν κρατά αντίγραφο των λήψεων
--force-reinstall | Again, also when they are there | Ξανά, ακόμη κι αν υπάρχουν
--pre | Test versions too | Και δοκιμαστικές εκδόσεις
-t --target = | Into the folder {} | Στον φάκελο {}
-i --index-url = | From the shop {} in place of the usual one | Από το {} αντί για το συνηθισμένο
--extra-index-url = | Also from {} | Και από το {}
--break-system-packages S | Into the Python that the system itself uses, which the system asks you not to do | Μέσα στην Python που χρησιμοποιεί το ίδιο το σύστημα, κάτι που το σύστημα σου ζητά να αποφύγεις
* | The package | Το πακέτο
= pip uninstall,pip3 uninstall W | Removes packages | Αφαιρεί πακέτα
-y --yes | Without asking | Χωρίς ερώτηση
-r --requirement = | All that {} names | Όλα όσα γράφει το {}
* | The package | Το πακέτο
= pip freeze,pip3 freeze R | Lists the installed packages with their versions, as requirements.txt wants them | Δείχνει τα εγκατεστημένα πακέτα με τις εκδόσεις τους, όπως τα θέλει το requirements.txt
= pip list,pip3 list R | Lists the installed packages | Δείχνει τα εγκατεστημένα πακέτα
-o --outdated N | Those that have a newer version | Όσα έχουν νεότερη έκδοση
= pip show,pip3 show R | Shows what is known about an installed package | Δείχνει τι είναι γνωστό για ένα εγκατεστημένο πακέτο
* | The package | Το πακέτο
= pipx install,uv tool install S N | Installs a program written in Python, in a corner of its own | Εγκαθιστά ένα πρόγραμμα γραμμένο σε Python, στη δική του γωνιά
* | The program | Το πρόγραμμα
= pipx run,uvx,uv tool run N X | Fetches a program written in Python and runs it | Φέρνει ένα πρόγραμμα γραμμένο σε Python και το τρέχει
1 | The program | Το πρόγραμμα
* | Is handed to it | Του δίνεται
>*1
= uv R | Installs Python and its packages | Εγκαθιστά την Python και τα πακέτα της
= uv sync W N | Installs exactly what the project names | Εγκαθιστά ακριβώς όσα γράφει το project
= uv add W N | Adds packages to the project | Προσθέτει πακέτα στο project
--dev | Only needed while writing the program | Χρειάζεται μόνο όσο γράφεις το πρόγραμμα
* | The package | Το πακέτο
= uv run X | Runs a command with the packages of the project | Τρέχει μια εντολή με τα πακέτα του project
--with = | With {} too | Και με το {}
>0
= uv venv W | Makes a folder with a Python of its own for this project | Φτιάχνει φάκελο με δική του Python για αυτό το project
1 | The folder | Ο φάκελος
= uv pip install W N | Installs packages of Python into this project | Εγκαθιστά πακέτα της Python σε αυτό το project
-r --requirements = | All that {} names | Όλα όσα γράφει το {}
-e --editable = | The project in {}, so that your changes count at once | Το project στο {}, ώστε οι αλλαγές σου να ισχύουν αμέσως
-U --upgrade | Brings them to the newest version | Τα φέρνει στη νεότερη έκδοση
* | The package | Το πακέτο
= python,python3,py X | Runs a program in Python | Τρέχει ένα πρόγραμμα σε Python
-m >m | Runs the part {} of Python | Τρέχει το κομμάτι {} της Python
-c = | Runs the line {} | Τρέχει τη γραμμή {}
-V --version R | Says which version it is | Λέει ποια έκδοση είναι
-u | Shows its output at once | Δείχνει αμέσως ό,τι γράφει
-i | Stays open afterwards | Μένει ανοιχτή μετά
1 | The program | Το πρόγραμμα
* | Is handed to it | Του δίνεται
>*1
= py.m.venv W | Makes a folder with a Python of its own, so that packages of projects do not mix | Φτιάχνει φάκελο με δική του Python, ώστε να μη μπλέκονται τα πακέτα των project
--system-site-packages | It sees the packages of the computer too | Βλέπει και τα πακέτα του υπολογιστή
--clear | Empties the folder first | Αδειάζει πρώτα τον φάκελο
* | The folder | Ο φάκελος
= py.m.http.server N | Shows this folder as a website, to everybody in your network. Ctrl+C ends it | Δείχνει αυτόν τον φάκελο σαν site, σε όλους στο δίκτυό σου. Σταματά με Ctrl+C
-b --bind = | Only at {} | Μόνο στο {}
-d --directory = | The folder {} | Τον φάκελο {}
1 | {port} | {port}
= py.m.json.tool R | Writes JSON so that it can be read | Γράφει ένα JSON ώστε να διαβάζεται
1 | The file | Το αρχείο
= pytest R X | Runs the tests of a Python project | Τρέχει τα τεστ ενός project σε Python
-v --verbose | With the name of each | Με το όνομα του καθενός
-q --quiet | With fewer words | Με λιγότερα λόγια
-x --exitfirst | Stops at the first that fails | Σταματά στο πρώτο που αποτυγχάνει
-k = | Only those with {} in the name | Μόνο όσα έχουν {} στο όνομα
-s | Shows what the tests print | Δείχνει ό,τι τυπώνουν τα τεστ
--lf --last-failed | Only those that failed last time | Μόνο όσα απέτυχαν την τελευταία φορά
* | Only these | Μόνο αυτά
= conda R | Installs Python, its packages and other programs | Εγκαθιστά την Python, τα πακέτα της και άλλα προγράμματα
= conda create W N | Makes an environment with its own packages | Φτιάχνει ένα περιβάλλον με δικά του πακέτα
-n --name = | With the name {} | Με το όνομα {}
-y --yes | Without asking | Χωρίς ερώτηση
-c --channel = | From {} | Από {}
* | What goes in | Τι μπαίνει μέσα
= conda install W N | Installs packages into the environment | Εγκαθιστά πακέτα στο περιβάλλον
-n --name = | Into the environment {} | Στο περιβάλλον {}
-c --channel = | From {} | Από {}
-y --yes | Without asking | Χωρίς ερώτηση
* | The package | Το πακέτο
= conda activate P | Goes into an environment | Μπαίνει σε ένα περιβάλλον
1 | Its name | Το όνομά του
= conda deactivate,deactivate P | Leaves the environment | Βγαίνει από το περιβάλλον
= docker,podman R | Runs programs in containers, small closed worlds of their own | Τρέχει προγράμματα σε container, μικρούς κλειστούς κόσμους
= docker run,podman run,docker container run N X | Starts a container from an image, and fetches the image when it is not here | Ξεκινά ένα container από ένα image, και φέρνει το image αν δεν υπάρχει εδώ
-d --detach | In the background | Στο παρασκήνιο
-i --interactive | You can type into it | Μπορείς να γράφεις μέσα του
-t --tty | With a terminal | Με τερματικό
-p --publish = | {ports} | {ports}
-P --publish-all | Opens all its ports, at random numbers here | Ανοίγει όλες τις θύρες του, σε τυχαίους αριθμούς εδώ
-v --volume = | {volume} | {volume}
--mount = | Shares {} | Μοιράζεται {}
-e --env = | With the setting {} | Με τη ρύθμιση {}
--env-file = | With the settings in {} | Με τις ρυθμίσεις στο {}
--name = | Called {} | Με το όνομα {}
--rm | Deletes the container when it ends | Σβήνει το container όταν τελειώσει
--restart = | {always=Starts it again whenever it stops, also with the computer;unless-stopped=Starts it again whenever it stops, until you stop it;on-failure=Starts it again when it fails;no=Does not start it again} | {always=Το ξαναξεκινά όποτε σταματά, και μαζί με τον υπολογιστή;unless-stopped=Το ξαναξεκινά όποτε σταματά, μέχρι να το σταματήσεις εσύ;on-failure=Το ξαναξεκινά όταν αποτύχει;no=Δεν το ξαναξεκινά}
--network --net = | {host=In the network of this computer itself, without a wall;none=Without a network;=In the network {}} | {host=Στο ίδιο το δίκτυο αυτού του υπολογιστή, χωρίς τοίχο;none=Χωρίς δίκτυο;=Στο δίκτυο {}}
-w --workdir = | In its folder {} | Στον φάκελό του {}
-u --user = | As the user {} | Ως ο χρήστης {}
--privileged S | With nearly all rights over this computer | Με σχεδόν όλα τα δικαιώματα σε αυτόν τον υπολογιστή
--gpus = | With the graphics card: {} | Με την κάρτα γραφικών: {}
-m --memory = | With at most {} of memory | Με το πολύ {} μνήμη
--cpus = | With at most {} processors | Με το πολύ {} επεξεργαστές
--platform = | For {} | Για {}
--entrypoint = | Starts {} in place of the usual program | Ξεκινά το {} αντί για το συνηθισμένο πρόγραμμα
--pull = | {always=Fetches the newest image first;missing=Fetches the image when it is not here;never=Never fetches the image} | {always=Φέρνει πρώτα το νεότερο image;missing=Φέρνει το image όταν δεν υπάρχει;never=Δεν φέρνει ποτέ το image}
-h --hostname = | Calls itself {} | Λέγεται {}
1 | The image. A version may stand after a colon | Το image. Μετά από άνω και κάτω τελεία μπορεί να μπει έκδοση
>1
= docker exec,podman exec,docker container exec X | Runs a command inside a container that is running | Τρέχει μια εντολή μέσα σε container που τρέχει
-i --interactive | You can type into it | Μπορείς να γράφεις μέσα του
-t --tty | With a terminal | Με τερματικό
-d --detach | In the background | Στο παρασκήνιο
-u --user = | As the user {} | Ως ο χρήστης {}
-w --workdir = | In its folder {} | Στον φάκελό του {}
-e --env = | With the setting {} | Με τη ρύθμιση {}
1 | The container | Το container
>1
= docker build,podman build,docker buildx build W N X | Builds an image from a Dockerfile | Φτιάχνει ένα image από ένα Dockerfile
-t --tag = | Called {} | Με το όνομα {}
-f --file = | From the file {} | Από το αρχείο {}
--no-cache | From the beginning, without what is left of last time | Από την αρχή, χωρίς ό,τι έμεινε από την προηγούμενη φορά
--build-arg = | With {} | Με {}
--target = | Only up to the step {} | Μόνο μέχρι το βήμα {}
--platform = | For {} | Για {}
--pull | Fetches the newest version of what it builds on | Φέρνει τη νεότερη έκδοση εκείνου πάνω στο οποίο χτίζει
--push | Sends it to the shop | Το στέλνει στο αποθετήριο
1 | The folder with the files for it | Ο φάκελος με τα αρχεία του
= docker ps,podman ps,docker container ls R | Lists the containers that are running | Δείχνει τα container που τρέχουν
-a --all | Also those that have stopped | Και όσα σταμάτησαν
-q --quiet | Only their numbers | Μόνο τους αριθμούς τους
-f --filter = | Only those with {} | Μόνο όσα έχουν {}
--format = | Written as {} | Γραμμένα ως {}
= docker images,docker image ls,podman images R | Lists the images on this computer | Δείχνει τα image σε αυτόν τον υπολογιστή
-a --all | Also those in between | Και τα ενδιάμεσα
-q --quiet | Only their numbers | Μόνο τους αριθμούς τους
--format = | Written as {} | Γραμμένα ως {}
* | Only this one | Μόνο αυτό
= docker stop,podman stop P | Asks containers to stop | Ζητά από container να σταματήσουν
* | The container | Το container
= docker start,podman start P | Starts stopped containers again | Ξεκινά ξανά container που σταμάτησαν
* | The container | Το container
= docker restart,podman restart P | Stops containers and starts them again | Σταματά container και τα ξαναξεκινά
* | The container | Το container
= docker kill,podman kill P | Ends containers at once | Τερματίζει container αμέσως
* | The container | Το container
= docker rm,podman rm D | Deletes stopped containers. What was only inside them is lost | Σβήνει container που σταμάτησαν. Ό,τι υπήρχε μόνο μέσα τους χάνεται
-f --force | Also running ones | Και όσα τρέχουν
-v --volumes | With their nameless volumes | Μαζί με τους ανώνυμους τόμους τους
* | The container | Το container
= docker rmi,docker image rm,podman rmi W | Deletes images. They can be fetched or built again | Σβήνει image. Μπορείς να τα ξαναφέρεις ή να τα ξαναφτιάξεις
-f --force | Also when a container uses them | Ακόμη κι αν τα χρησιμοποιεί ένα container
* | The image | Το image
= docker logs,podman logs R | Shows what a container has printed | Δείχνει ό,τι τύπωσε ένα container
-f --follow | Stays open and shows new lines. Ctrl+C ends it | Μένει ανοιχτό και δείχνει νέες γραμμές. Σταματά με Ctrl+C
-n --tail = | The last {} lines | Τις τελευταίες {} γραμμές
-t --timestamps | With the time of each | Με την ώρα της καθεμιάς
--since = | Since {} | Από {}
1 | The container | Το container
= docker pull,podman pull N W | Fetches an image | Φέρνει ένα image
1 | The image. A version may stand after a colon | Το image. Μετά από άνω και κάτω τελεία μπορεί να μπει έκδοση
= docker push,podman push N S | Sends an image to the shop, where others can fetch it | Στέλνει ένα image στο αποθετήριο, από όπου το παίρνουν άλλοι
1 | The image | Το image
= docker system prune,podman system prune D | Deletes all stopped containers, unused networks and nameless images | Σβήνει όλα τα container που σταμάτησαν, τα δίκτυα που δεν χρησιμοποιούνται και τα ανώνυμα image
-a --all | Every image that no container uses too | Και κάθε image που δεν το χρησιμοποιεί κανένα container
--volumes | Volumes that nobody uses too, with the data in them | Και τους ανώνυμους τόμους που δεν χρησιμοποιεί κανείς, με τα δεδομένα τους
-f --force | Without asking | Χωρίς ερώτηση
= docker volume prune D | Deletes the volumes that no container uses, with the data in them | Σβήνει τους τόμους που δεν χρησιμοποιεί κανένα container, με τα δεδομένα τους
-a --all | Those with a name too | Και όσους έχουν όνομα
-f --force | Without asking | Χωρίς ερώτηση
= docker volume rm D | Deletes volumes with the data in them | Σβήνει τόμους με τα δεδομένα τους
* | The volume | Ο τόμος
= docker volume ls R | Lists the volumes, where containers keep their data | Δείχνει τους τόμους, όπου κρατούν τα δεδομένα τους τα container
= docker compose,docker-compose R | Runs the containers that compose.yaml names, as one | Τρέχει μαζί τα container που γράφει το compose.yaml
-f --file = | From the file {} | Από το αρχείο {}
-p --project-name = | Under the name {} | Με το όνομα {}
--profile = | With the group {} | Με την ομάδα {}
--env-file = | With the settings in {} | Με τις ρυθμίσεις στο {}
= docker compose up,docker-compose up N X | Starts all of them, and builds or fetches what is missing | Τα ξεκινά όλα, και φτιάχνει ή φέρνει ό,τι λείπει
-d --detach | In the background | Στο παρασκήνιο
--build | Builds the images again first | Ξαναφτιάχνει πρώτα τα image
--force-recreate | Makes the containers anew | Φτιάχνει τα container από την αρχή
--remove-orphans | Removes containers that the file no longer names | Αφαιρεί container που δεν γράφει πια το αρχείο
* | Only this one | Μόνο αυτό
= docker compose down,docker-compose down W | Stops all of them and removes the containers. Without -v the volumes stay | Τα σταματά όλα και αφαιρεί τα container. Χωρίς το -v οι τόμοι μένουν
-v --volumes D | The volumes too, with the data in them | Και τους τόμους, με τα δεδομένα τους
--rmi = | The images too: {} | Και τα image: {}
--remove-orphans | Also containers that the file no longer names | Και container που δεν γράφει πια το αρχείο
= docker compose logs,docker-compose logs R | Shows what they have printed | Δείχνει ό,τι τύπωσαν
-f --follow | Stays open and shows new lines. Ctrl+C ends it | Μένει ανοιχτό και δείχνει νέες γραμμές. Σταματά με Ctrl+C
-n --tail = | The last {} lines | Τις τελευταίες {} γραμμές
* | Only this one | Μόνο αυτό
= docker compose ps,docker-compose ps R | Lists them | Τα δείχνει
-a --all | Also those that have stopped | Και όσα σταμάτησαν
= docker compose exec,docker-compose exec X | Runs a command inside one that is running | Τρέχει μια εντολή μέσα σε ένα που τρέχει
-T --no-tty | Without a terminal | Χωρίς τερματικό
-u --user = | As the user {} | Ως ο χρήστης {}
1 | The service | Η υπηρεσία
>1
= docker compose build,docker-compose build W N X | Builds their images | Φτιάχνει τα image τους
--no-cache | From the beginning | Από την αρχή
* | Only this one | Μόνο αυτό
= docker compose pull,docker-compose pull N W | Fetches their images | Φέρνει τα image τους
* | Only this one | Μόνο αυτό
= docker compose stop,docker-compose stop,docker compose restart,docker-compose restart P | Stops them, and with restart starts them again | Τα σταματά, και με το restart τα ξαναξεκινά
* | Only this one | Μόνο αυτό
= kubectl N R | Asks or orders a Kubernetes cluster | Ρωτά ή δίνει εντολές σε έναν cluster του Kubernetes
-n --namespace = | In the namespace {} | Στο namespace {}
--context = | In the cluster {} | Στον cluster {}
= kubectl get N R | Lists what is there | Δείχνει τι υπάρχει
-n --namespace = | In the namespace {} | Στο namespace {}
-A --all-namespaces | In every namespace | Σε κάθε namespace
-o --output = | Written as {} | Γραμμένα ως {}
-w --watch | Stays open and shows changes | Μένει ανοιχτό και δείχνει αλλαγές
-l --selector = | Only those with the label {} | Μόνο όσα έχουν την ετικέτα {}
1 | Of this kind | Αυτού του είδους
* | Only this one | Μόνο αυτό
= kubectl apply N S | Makes the cluster what a file says | Κάνει τον cluster όπως λέει ένα αρχείο
-f --filename = | The file {} | Το αρχείο {}
-k --kustomize = | The folder {} | Ο φάκελος {}
-n --namespace = | In the namespace {} | Στο namespace {}
--dry-run = R | Only says what it would do | Μόνο λέει τι θα έκανε
= kubectl delete N D | Deletes something in the cluster | Σβήνει κάτι στον cluster
-f --filename = | What the file {} names | Ό,τι γράφει το αρχείο {}
-n --namespace = | In the namespace {} | Στο namespace {}
--all | All of them | Όλα
--force | At once | Αμέσως
1 | Of this kind | Αυτού του είδους
* | This one | Αυτό
= kubectl logs N R | Shows what a pod has printed | Δείχνει ό,τι τύπωσε ένα pod
-f --follow | Stays open and shows new lines. Ctrl+C ends it | Μένει ανοιχτό και δείχνει νέες γραμμές. Σταματά με Ctrl+C
--tail = | The last {} lines | Τις τελευταίες {} γραμμές
-c --container = | Of the container {} | Του container {}
-p --previous | Of the one that ran before it | Εκείνου που έτρεχε πριν
-n --namespace = | In the namespace {} | Στο namespace {}
1 | The pod | Το pod
= kubectl describe N R | Tells everything about something, with its last events | Λέει τα πάντα για κάτι, με τα τελευταία συμβάντα
-n --namespace = | In the namespace {} | Στο namespace {}
1 | Of this kind | Αυτού του είδους
* | This one | Αυτό
= kubectl exec N X | Runs a command inside a pod | Τρέχει μια εντολή μέσα σε ένα pod
-i --stdin | You can type into it | Μπορείς να γράφεις μέσα του
-t --tty | With a terminal | Με τερματικό
-c --container = | In the container {} | Στο container {}
-n --namespace = | In the namespace {} | Στο namespace {}
1 | The pod | Το pod
>1
= make X W | Does what the Makefile of the project says | Κάνει ό,τι λέει το Makefile του project
-j --jobs =? | Several steps at the same time | Πολλά βήματα ταυτόχρονα
-C --directory = | In the folder {} | Στον φάκελο {}
-f --file = | From the file {} | Από το αρχείο {}
-B --always-make | Everything again | Τα πάντα ξανά
-n --just-print --dry-run R | Only says what it would do | Μόνο λέει τι θα έκανε
* | The part of the Makefile to do | Το κομμάτι του Makefile που κάνει
= cargo R | Builds and runs programs in Rust | Φτιάχνει και τρέχει προγράμματα σε Rust
= cargo build,cargo check W N X | Builds the program, or with check only looks for mistakes | Φτιάχνει το πρόγραμμα, ή με το check μόνο ψάχνει λάθη
-r --release | As it is given to others: faster, but slower to build | Όπως δίνεται σε άλλους: πιο γρήγορο, αλλά αργεί να φτιαχτεί
= cargo run W X | Builds the program and starts it | Φτιάχνει το πρόγραμμα και το ξεκινά
-r --release | As it is given to others: faster, but slower to build | Όπως δίνεται σε άλλους: πιο γρήγορο, αλλά αργεί να φτιαχτεί
-- | What follows is handed to the program | Ό,τι ακολουθεί δίνεται στο πρόγραμμα
* | Is handed to it | Του δίνεται
= cargo test W X | Runs the tests | Τρέχει τα τεστ
* | Only those with this name | Μόνο όσα έχουν αυτό το όνομα
= cargo install S N X | Fetches a program in Rust, builds it and installs it for you | Φέρνει ένα πρόγραμμα σε Rust, το φτιάχνει και το εγκαθιστά για σένα
--locked | With exactly the packages that its makers used | Με ακριβώς τα πακέτα που χρησιμοποίησαν οι δημιουργοί του
--path = | From the folder {} | Από τον φάκελο {}
--git = | From {} | Από {}
* | The program | Το πρόγραμμα
= cargo add W N | Adds packages to the project | Προσθέτει πακέτα στο project
-F --features = | With {} | Με {}
* | The package | Το πακέτο
= cargo new,cargo init W | Makes a new project | Φτιάχνει νέο project
--lib | As a library | Ως βιβλιοθήκη
1 | Its name | Το όνομά του
= go R | Builds and runs programs in Go | Φτιάχνει και τρέχει προγράμματα σε Go
= go run X | Builds a program and starts it | Φτιάχνει ένα πρόγραμμα και το ξεκινά
* | The program | Το πρόγραμμα
= go build W long | Builds the program | Φτιάχνει το πρόγραμμα
-o = | Into the file {} | Στο αρχείο {}
* | The program | Το πρόγραμμα
= go test X long | Runs the tests | Τρέχει τα τεστ
-v | With the name of each | Με το όνομα του καθενός
-run = | Only those with {} in the name | Μόνο όσα έχουν {} στο όνομα
-race | Looks for places where two parts change the same thing | Ψάχνει σημεία όπου δύο κομμάτια αλλάζουν το ίδιο πράγμα
* | Where. ./... is this folder and all below | Πού. Το ./... είναι αυτός ο φάκελος και όλοι από κάτω
= go install S N | Fetches a program in Go, builds it and installs it for you | Φέρνει ένα πρόγραμμα σε Go, το φτιάχνει και το εγκαθιστά για σένα
* | The program, with its version after the @ | Το πρόγραμμα, με την έκδοσή του μετά το @
= go get W N | Adds a package to the project | Προσθέτει ένα πακέτο στο project
-u | Brings it to the newest version | Το φέρνει στη νεότερη έκδοση
* | The package | Το πακέτο
= go mod W N | Looks after the packages of the project | Διαχειρίζεται τα πακέτα του project
1 | {init=Starts a project;tidy=Adds what is missing and takes out what nobody uses;download=Fetches them;vendor=Copies them into the project} | {init=Ξεκινά ένα project;tidy=Προσθέτει ό,τι λείπει και βγάζει ό,τι δεν χρησιμοποιείται;download=Τα φέρνει;vendor=Τα αντιγράφει μέσα στο project}
2 | The name of the project | Το όνομα του project
= composer R | Installs the packages of PHP | Εγκαθιστά τα πακέτα της PHP
= composer install W N X | Installs exactly what composer.lock names | Εγκαθιστά ακριβώς όσα γράφει το composer.lock
--no-dev | Without what only programmers need | Χωρίς όσα χρειάζονται μόνο οι προγραμματιστές
-o --optimize-autoloader | Makes the finished program faster | Κάνει πιο γρήγορο το έτοιμο πρόγραμμα
= composer require W N X | Adds a package to the project | Προσθέτει ένα πακέτο στο project
--dev | Only needed while writing the program | Χρειάζεται μόνο όσο γράφεις το πρόγραμμα
* | The package | Το πακέτο
= composer update W N X | Brings the packages to the newest versions that composer.json allows | Φέρνει τα πακέτα στις νεότερες εκδόσεις που επιτρέπει το composer.json
* | Only this one | Μόνο αυτό
= gem install S N X | Installs a package of Ruby | Εγκαθιστά ένα πακέτο της Ruby
-v --version = | Version {} | Έκδοση {}
* | The package | Το πακέτο
= bundle install W N X | Installs the packages that the Gemfile names | Εγκαθιστά τα πακέτα που γράφει το Gemfile
= bundle exec X | Runs a command with the packages of the project | Τρέχει μια εντολή με τα πακέτα του project
>0
= psql X | Opens a PostgreSQL database, to ask it in SQL | Ανοίγει μια βάση PostgreSQL, για να τη ρωτάς σε SQL
-U --username = | As the user {} | Ως ο χρήστης {}
-d --dbname = | The database {} | Τη βάση {}
-h --host = N | On the computer {} | Στον υπολογιστή {}
-p --port = | At port {} | Στη θύρα {}
-c --command = X | Runs only {} | Τρέχει μόνο {}
-f --file = X | Runs what is in {} | Τρέχει ό,τι γράφει το {}
-W --password | Asks for the password | Ζητά τον κωδικό
-l --list R | Lists the databases | Δείχνει τις βάσεις
1 | The database | Η βάση
2 | The user | Ο χρήστης
= pg_dump R | Writes a PostgreSQL database out as a backup | Γράφει μια βάση PostgreSQL ως αντίγραφο ασφαλείας
-U --username = | As the user {} | Ως ο χρήστης {}
-h --host = N | From the computer {} | Από τον υπολογιστή {}
-F --format = | {c=In the form for pg_restore, made smaller;p=As plain SQL;d=As a folder;t=As a .tar} | {c=Στη μορφή για το pg_restore, συμπιεσμένο;p=Ως απλό SQL;d=Ως φάκελο;t=Ως .tar}
-f --file = W | Into the file {} | Στο αρχείο {}
-d --dbname = | The database {} | Τη βάση {}
1 | The database | Η βάση
= mysql X | Opens a MySQL database, to ask it in SQL | Ανοίγει μια βάση MySQL, για να τη ρωτάς σε SQL
-u --user = | As the user {} | Ως ο χρήστης {}
-p --password =? | With a password. It asks for it when none stands here | Με κωδικό. Τον ζητά όταν δεν γράφεται εδώ
-h --host = N | On the computer {} | Στον υπολογιστή {}
-P --port = | At port {} | Στη θύρα {}
-e --execute = X | Runs only {} | Τρέχει μόνο {}
1 | The database | Η βάση
= mysqldump R | Writes a MySQL database out as a backup | Γράφει μια βάση MySQL ως αντίγραφο ασφαλείας
-u --user = | As the user {} | Ως ο χρήστης {}
-p --password =? | With a password. It asks for it when none stands here | Με κωδικό. Τον ζητά όταν δεν γράφεται εδώ
-h --host = N | From the computer {} | Από τον υπολογιστή {}
--all-databases -A | Every database | Κάθε βάση
--single-transaction | While others go on working with it | Ενώ οι άλλοι συνεχίζουν να δουλεύουν με αυτή
* | The database and its tables | Η βάση και οι πίνακές της
= sqlite3 X | Opens a SQLite database, which is a single file | Ανοίγει μια βάση SQLite, που είναι ένα μόνο αρχείο
1 | The file | Το αρχείο
2 | What to ask it, in SQL | Τι τη ρωτάς, σε SQL
= java X long | Runs a program in Java | Τρέχει ένα πρόγραμμα σε Java
-jar = | Out of the file {} | Από το αρχείο {}
-cp -classpath --class-path = | Looks for its parts in {} | Ψάχνει τα κομμάτια του στο {}
-version --version R | Only says which version it is | Μόνο λέει ποια έκδοση είναι
1 | The program | Το πρόγραμμα
* | Is handed to it | Του δίνεται
>*1
= javac W | Turns Java into a form that java can run | Μετατρέπει τη Java σε μορφή που τρέχει το java
-d = | Into the folder {} | Στον φάκελο {}
* | The file | Το αρχείο
= gcc,g++,clang,clang++,cc W long | Turns C or C++ into a program | Μετατρέπει C ή C++ σε πρόγραμμα
-o = | Called {} | Με το όνομα {}
-c | Only the first half, without joining the parts | Μόνο το πρώτο μισό, χωρίς να ενώσει τα κομμάτια
-g | So that a debugger can follow it | Ώστε να το παρακολουθεί ένας debugger
-Wall | Says what looks wrong | Λέει ό,τι μοιάζει λάθος
-Wextra | Says even more of what looks wrong | Λέει ακόμη περισσότερα που μοιάζουν λάθος
-O0 | Without making it faster | Χωρίς να το κάνει πιο γρήγορο
-O1 | Makes it a little faster | Το κάνει λίγο πιο γρήγορο
-O2 | Makes it faster | Το κάνει πιο γρήγορο
-O3 | Makes it as fast as it can | Το κάνει όσο πιο γρήγορο μπορεί
-lm | With the functions of mathematics | Με τις συναρτήσεις των μαθηματικών
-pthread | With threads | Με νήματα
* | The file | Το αρχείο
= terraform N R | Builds servers and networks from files | Φτιάχνει server και δίκτυα από αρχεία
= terraform init N W | Fetches what the files need | Φέρνει όσα χρειάζονται τα αρχεία
= terraform plan N R | Only says what it would change | Μόνο λέει τι θα άλλαζε
= terraform apply N S | Makes the changes, after a question | Κάνει τις αλλαγές, μετά από ερώτηση
-auto-approve | Without the question | Χωρίς την ερώτηση
= terraform destroy N D | Deletes everything that the files name, after a question | Σβήνει όλα όσα γράφουν τα αρχεία, μετά από ερώτηση
-auto-approve | Without the question | Χωρίς την ερώτηση
= php X | Runs a program in PHP | Τρέχει ένα πρόγραμμα σε PHP
-S = N | Shows this folder as a website at {} | Δείχνει αυτόν τον φάκελο σαν site στο {}
-r = | Runs the line {} | Τρέχει τη γραμμή {}
-v --version R | Only says which version it is | Μόνο λέει ποια έκδοση είναι
1 | The program | Το πρόγραμμα
* | Is handed to it | Του δίνεται
>*1
= ruby,perl X | Runs a program in Ruby or Perl | Τρέχει ένα πρόγραμμα σε Ruby ή Perl
-e = | Runs the line {} | Τρέχει τη γραμμή {}
-v --version R | Only says which version it is | Μόνο λέει ποια έκδοση είναι
1 | The program | Το πρόγραμμα
* | Is handed to it | Του δίνεται
>*1
= dotnet R | Builds and runs programs in C# | Φτιάχνει και τρέχει προγράμματα σε C#
--version | Only says which version it is | Μόνο λέει ποια έκδοση είναι
= dotnet run W X | Builds the program and starts it | Φτιάχνει το πρόγραμμα και το ξεκινά
= dotnet build W | Builds the program | Φτιάχνει το πρόγραμμα
= dotnet new W | Makes a new project | Φτιάχνει νέο project
-n --name = | Called {} | Με το όνομα {}
-o --output = | In the folder {} | Στον φάκελο {}
1 | The template | Το πρότυπο
= dotnet add W N | Adds a package to the project | Προσθέτει ένα πακέτο στο project
* | The package | Το πακέτο
= flutter R | Builds apps for phones, the web and computers | Φτιάχνει εφαρμογές για κινητά, web και υπολογιστές
= flutter create W | Makes a new project | Φτιάχνει νέο project
1 | Its name | Το όνομά του
= flutter run W X | Builds the app and starts it | Φτιάχνει την εφαρμογή και την ξεκινά
-d --device-id = | On {} | Σε {}
= flutter doctor R | Says what is still missing | Λέει τι λείπει ακόμη
= claude X | Starts Claude Code in this folder | Ξεκινά το Claude Code σε αυτόν τον φάκελο
-p --print | Answers once and ends | Απαντά μία φορά και τελειώνει
-c --continue | Goes on with the last conversation | Συνεχίζει την τελευταία συζήτηση
1 | What you want | Τι θέλεις
= code R | Opens a file or a folder in VS Code | Ανοίγει αρχείο ή φάκελο στο VS Code
--install-extension = S N | Installs the extension {} | Εγκαθιστά την επέκταση {}
-n --new-window | In a new window | Σε νέο παράθυρο
-r --reuse-window | In the window that is open | Στο παράθυρο που είναι ανοιχτό
-d --diff | Compares two files | Συγκρίνει δύο αρχεία
* | The file or folder | Το αρχείο ή ο φάκελος
= ollama R | Runs language models on this computer | Τρέχει γλωσσικά μοντέλα σε αυτόν τον υπολογιστή
= ollama run N X | Talks with a model, and fetches it when it is not here | Συνομιλεί με ένα μοντέλο, και το φέρνει αν δεν υπάρχει εδώ
1 | The model | Το μοντέλο
* | The question | Η ερώτηση
= ollama pull N W | Fetches a model | Φέρνει ένα μοντέλο
1 | The model | Το μοντέλο
`;
