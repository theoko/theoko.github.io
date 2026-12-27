// The programs that Dockerfiles, compose files and workflows start, in the form of command-dev.js. They count only for a file, not for what somebody types into the first field.
export default String.raw`
= addgroup S | Makes a group of users | Φτιάχνει μια ομάδα χρηστών
-S --system | For programs, not for people | Για προγράμματα, όχι για ανθρώπους
-g --gid = | With the number {} | Με αριθμό {}
1 | The group | Η ομάδα
= groupadd S | Makes a group of users | Φτιάχνει μια ομάδα χρηστών
-r --system | For programs, not for people | Για προγράμματα, όχι για ανθρώπους
-g --gid = | With the number {} | Με αριθμό {}
1 | The group | Η ομάδα
= corepack | Brings the pnpm or yarn that the project asks for | Φέρνει το pnpm ή το yarn που ζητά το project
= corepack enable W | Makes pnpm and yarn ready, in the version that the project asks for | Ετοιμάζει το pnpm και το yarn, στην έκδοση που ζητά το project
= corepack prepare N W | Fetches this version of pnpm or yarn | Φέρνει αυτή την έκδοση του pnpm ή του yarn
--activate | And uses it from now on | Και τη χρησιμοποιεί από εδώ και πέρα
1 | The version | Η έκδοση
= gunicorn X | Serves a Python site to visitors | Σερβίρει ένα site σε Python στους επισκέπτες
-b --bind = | Listens on {} | Ακούει στο {}
-w --workers = | With {} workers side by side | Με {} εργάτες δίπλα δίπλα
-k --worker-class = | With workers of the kind {} | Με εργάτες τύπου {}
--threads = | With {} threads each | Με {} νήματα ο καθένας
1 | The site | Το site
= uvicorn X | Serves a Python site to visitors | Σερβίρει ένα site σε Python στους επισκέπτες
--host = | Listens on {} | Ακούει στο {}
--port = | On port {} | Στη θύρα {}
--reload | Starts again at every change of the code | Ξαναρχίζει σε κάθε αλλαγή του κώδικα
--workers = | With {} workers side by side | Με {} εργάτες δίπλα δίπλα
1 | The site | Το site
= hypercorn,daphne,waitress-serve X | Serves a Python site to visitors | Σερβίρει ένα site σε Python στους επισκέπτες
= fastapi run X | Serves a FastAPI site to visitors | Σερβίρει ένα site FastAPI στους επισκέπτες
= fastapi dev X | Serves a FastAPI site while you write it | Σερβίρει ένα site FastAPI όσο το γράφεις
= flask X | Works with a site in Flask | Δουλεύει με ένα site σε Flask
--app = | The site is in {} | Το site είναι στο {}
--debug | Shows what went wrong on the page | Δείχνει στη σελίδα τι πήγε στραβά
= flask run X | Serves a Flask site while you write it | Σερβίρει ένα site Flask όσο το γράφεις
= streamlit run X | Serves a Streamlit page | Σερβίρει μια σελίδα Streamlit
= celery X | Does tasks in the background, taken from a queue | Κάνει δουλειές στο παρασκήνιο, από μια ουρά
= alembic upgrade W | Brings the tables of the database up to date | Φέρνει τους πίνακες της βάσης στην τελευταία μορφή
= nginx X | Starts the web server nginx | Ξεκινά τον web server nginx
-g = | With the setting {} | Με τη ρύθμιση {}
-t R | Only checks its settings | Μόνο ελέγχει τις ρυθμίσεις του
-s = | Tells the one that runs: {} | Λέει σε αυτόν που τρέχει: {}
= httpd-foreground,apache2-foreground,httpd X | Starts the web server Apache | Ξεκινά τον web server Apache
= caddy run X | Starts the web server Caddy | Ξεκινά τον web server Caddy
= php-fpm X | Runs PHP for a web server that stands in front | Τρέχει PHP για τον web server που είναι μπροστά
= docker-php-ext-install,docker-php-ext-configure,install-php-extensions,pecl N W | Adds extensions to PHP | Προσθέτει επεκτάσεις στην PHP
= docker-php-ext-enable,a2enmod,a2ensite,phpenmod W | Switches on what is installed | Ενεργοποιεί ό,τι είναι εγκατεστημένο
= redis-server,valkey-server X | Starts Redis | Ξεκινά το Redis
--appendonly = | Writes every change to the disk, when it is ‹yes› | Γράφει κάθε αλλαγή στον δίσκο, όταν είναι ‹yes›
--requirepass = | Asks for a password | Ζητά κωδικό
--save = | Saves everything after so many seconds and changes | Αποθηκεύει τα πάντα μετά από τόσα δευτερόλεπτα και αλλαγές
--maxmemory = | Uses at most {} of memory | Χρησιμοποιεί το πολύ {} μνήμης
= redis-cli,valkey-cli R | Asks Redis something | Ρωτά κάτι το Redis
= pg_isready R | Asks whether PostgreSQL takes visitors yet | Ρωτά αν η PostgreSQL δέχεται ήδη συνδέσεις
-U --username = | As the user {} | Ως ο χρήστης {}
-d --dbname = | For the database {} | Για τη βάση {}
-h --host = | On {} | Στο {}
-p --port = | On port {} | Στη θύρα {}
= mysqladmin,mariadb-admin R | Asks MySQL whether it is up, or gives it an order | Ρωτά τη MySQL αν λειτουργεί, ή της δίνει μια εντολή
= healthcheck.sh R | Asks MariaDB whether it is up | Ρωτά τη MariaDB αν λειτουργεί
= mongosh R | Talks with MongoDB | Μιλά με τη MongoDB
= rabbitmq-diagnostics R | Asks RabbitMQ whether it is up | Ρωτά το RabbitMQ αν λειτουργεί
= postgres,mysqld,mariadbd,mongod X | Starts the database | Ξεκινά τη βάση δεδομένων
= tini,dumb-init X | Starts a program and passes on the signal to stop | Ξεκινά ένα πρόγραμμα και του περνά το σήμα να σταματήσει
= gosu,su-exec X | Runs a command as another user | Τρέχει μια εντολή ως άλλος χρήστης
= setcap S | Gives one program one right of root | Δίνει σε ένα πρόγραμμα ένα δικαίωμα του root
= install W | Copies files and sets their rights | Αντιγράφει αρχεία και ορίζει τα δικαιώματά τους
= update-ca-certificates W | Takes in new certificates that the system trusts | Προσθέτει πιστοποιητικά που εμπιστεύεται το σύστημα
= locale-gen,dpkg-reconfigure,ldconfig S | Prepares the system for what was added | Ετοιμάζει το σύστημα για ό,τι προστέθηκε
= rails server,rails s X | Starts the site of Rails | Ξεκινά το site του Rails
= rails db:migrate,rails db:prepare W | Brings the tables of the database up to date | Φέρνει τους πίνακες της βάσης στην τελευταία μορφή
= puma X | Serves a Ruby site to visitors | Σερβίρει ένα site σε Ruby στους επισκέπτες
= bundle install N W | Installs the packages that the Gemfile names | Εγκαθιστά τα πακέτα που γράφει το Gemfile
= bundle config W | Remembers a setting of Bundler | Θυμάται μια ρύθμιση του Bundler
= bundle exec X | Runs a program with the packages of the project | Τρέχει ένα πρόγραμμα με τα πακέτα του project
= rake X | Runs a task of the project | Τρέχει μια δουλειά του project
= poetry install N W | Installs the packages of the project | Εγκαθιστά τα πακέτα του project
= poetry run X | Runs a program with the packages of the project | Τρέχει ένα πρόγραμμα με τα πακέτα του project
= poetry config W | Remembers a setting of Poetry | Θυμάται μια ρύθμιση του Poetry
= mvn,./mvnw,mvnw X | Builds the Java project, or does the step that is named | Χτίζει το project σε Java, ή κάνει το βήμα που γράφει
-B --batch-mode | Without asking anything | Χωρίς να ρωτά τίποτα
-DskipTests | Without the tests | Χωρίς τα tests
= gradle,./gradlew,gradlew X | Builds the project, or does the task that is named | Χτίζει το project, ή κάνει τη δουλειά που γράφει
--no-daemon | Without staying in memory afterwards | Χωρίς να μένει στη μνήμη μετά
= vite,next,nuxt,nest,ng,astro,remix,webpack X | Builds the website, or serves it | Χτίζει την ιστοσελίδα, ή τη σερβίρει
= serve,http-server X | Serves the files of a folder as a website | Σερβίρει τα αρχεία ενός φακέλου ως ιστοσελίδα
= nodemon,tsx,ts-node X | Runs a program in JavaScript or TypeScript | Τρέχει ένα πρόγραμμα σε JavaScript ή TypeScript
= pm2-runtime,pm2 X | Runs a Node.js program and starts it again when it falls | Τρέχει ένα πρόγραμμα Node.js και το ξαναρχίζει αν πέσει
= prisma generate W | Writes the code that talks with the database | Γράφει τον κώδικα που μιλά με τη βάση
= prisma migrate W | Brings the tables of the database up to date | Φέρνει τους πίνακες της βάσης στην τελευταία μορφή
= tsc W | Checks the TypeScript and turns it into JavaScript | Ελέγχει την TypeScript και τη μετατρέπει σε JavaScript
--noEmit R | Only checks | Μόνο ελέγχει
= eslint,ruff,flake8,pylint,golangci-lint,rubocop,stylelint,biome,hadolint,shellcheck,actionlint R | Looks for mistakes in the code | Ψάχνει για λάθη στον κώδικα
= prettier,black,isort W | Puts the code in order, or checks that it is | Τακτοποιεί τη γραφή του κώδικα, ή ελέγχει ότι είναι τακτοποιημένη
--check -c R | Only checks | Μόνο ελέγχει
= mypy,pyright R | Checks the types in Python code | Ελέγχει τους τύπους σε κώδικα Python
= jest,vitest,mocha,phpunit,rspec,tox,nox,ctest X | Runs the tests | Τρέχει τα tests
= playwright install N W | Fetches the browsers for the tests | Φέρνει τους browsers για τα tests
--with-deps S | And what they need from the system | Και ό,τι χρειάζονται από το σύστημα
= playwright test,cypress run X | Runs the tests in a real browser | Τρέχει τα tests σε αληθινό browser
= coverage X | Measures how much of the code the tests touch | Μετρά πόσο από τον κώδικα αγγίζουν τα tests
= twine upload N | Publishes a package on PyPI | Δημοσιεύει ένα πακέτο στο PyPI
= rustup N W | Fetches versions of Rust | Φέρνει εκδόσεις της Rust
= cmake W | Prepares and builds a C or C++ project | Ετοιμάζει και χτίζει ένα project σε C ή C++
= envsubst R | Fills the variables into a text | Βάζει τις τιμές των μεταβλητών σε ένα κείμενο
= wait-for-it,wait-for-it.sh,./wait-for-it.sh,wait-for X | Waits until another program answers | Περιμένει μέχρι να απαντήσει ένα άλλο πρόγραμμα
= supervisord X | Starts several programs and looks after them | Ξεκινά πολλά προγράμματα και τα φροντίζει
= traefik X | Starts Traefik, which passes visitors on | Ξεκινά το Traefik, που στέλνει τους επισκέπτες
= minio server X | Starts MinIO, which keeps files | Ξεκινά το MinIO, που κρατά αρχεία
= aws,az N X | Gives an order to a cloud service | Δίνει μια εντολή σε υπηρεσία cloud
`;
