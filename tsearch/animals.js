// "What is a baby kangaroo called", "group of lions", "female horse name", "πώς λέγεται το μικρό του ελαφιού", "τι φωνή κάνει ο γάιδαρος": the words for the young, the female, the male, the group and the voice of an animal. No network here, and the DOM only through the functions that cards.js hands over.
import { fold } from './figures.js';

/** One animal in a line: the English names as a pattern | the name on the card | young | female | male | group | voice || the Greek names as a pattern, in all their forms and folded | the name on the card | young | female | male | group | voice. A - stands for what has no word of its own. */
const LIST = `
dogs?|Dog|Puppy, pup or whelp|Bitch|Dog|Pack|It barks || σκυλ(?:οσ|ου|ο|οι|ων|ια|ι|ιου)|Σκύλος|Κουτάβι|Σκύλα|Σκύλος|Αγέλη|Γαβγίζει
cats?|Cat|Kitten|Queen or molly|Tom|Clowder|It meows || γατ(?:α|ασ|εσ|οσ|ου|ων)|Γάτα|Γατάκι|Γάτα|Γάτος|-|Νιαουρίζει
cows?|cattle|Cow|Calf|Cow or heifer|Bull|Herd|It moos || αγελαδ(?:α|ασ|εσ|ων)|Αγελάδα|Μοσχάρι|Αγελάδα|Ταύρος|Αγέλη ή κοπάδι|Μουγκανίζει
horses?|Horse|Foal|Mare|Stallion|Herd|It neighs || αλογ(?:ο|ου|α|ων)|Άλογο|Πουλάρι|Φοράδα|Επιβήτορας|Αγέλη|Χλιμιντρίζει
donkeys?|Donkey|Foal|Jenny|Jack|Herd or drove|It brays || γαιδαρ(?:οσ|ου|ο|οι)|γαιδουρ(?:ι|ιου|ια)|Γάιδαρος|Γαϊδουράκι ή πουλάρι|Γαϊδούρα|Γάιδαρος|-|Γκαρίζει
sheeps?|Sheep|Lamb|Ewe|Ram|Flock|It bleats || προβατ(?:ο|ου|α|ων)|Πρόβατο|Αρνί|Προβατίνα|Κριάρι|Κοπάδι|Βελάζει
goats?|Goat|Kid|Doe or nanny|Buck or billy|Herd|It bleats || κατσικ(?:α|ασ|εσ|ων|ι|ιου|ια)|γιδ(?:α|ασ|εσ|ια)|Κατσίκα|Κατσικάκι ή ερίφιο|Κατσίκα ή γίδα|Τράγος|Κοπάδι|Βελάζει
pigs?|Pig|Piglet|Sow or gilt|Boar|Drift or drove|It oinks and grunts || γουρουν(?:ι|ιου|ια|ιων)|Γουρούνι|Γουρουνάκι|Γουρούνα|Κάπρος|-|Γρυλίζει
chickens?|hens?|roosters?|Chicken|Chick|Hen|Rooster or cock|Flock|The hen clucks, the rooster crows || κοτ(?:α|ασ|εσ)|κοκορ(?:ασ|α|εσ)|Κότα|Κοτοπουλάκι|Κότα|Κόκορας|-|Η κότα κακαρίζει, ο κόκορας λαλεί
rabbits?|Rabbit|Bunny or kit|Doe|Buck|Warren or nest|- || κουνελ(?:ι|ιου|ια|ιων)|Κουνέλι|Κουνελάκι|Κουνέλα|Κούνελος|-|-
hares?|Hare|Leveret|Doe or jill|Buck or jack|Band or drove|- || λαγ(?:οσ|ου|ο|οι)|Λαγός|Λαγουδάκι|Λαγίνα|Λαγός|-|-
(?:wolf|wolves)|Wolf|Cub or pup|She-wolf|Dog wolf|Pack|It howls || λυκ(?:οσ|ου|ο|οι|ων)|Λύκος|Λυκόπουλο|Λύκαινα|Λύκος|Αγέλη|Ουρλιάζει
fox(?:es)?|Fox|Cub, kit or pup|Vixen|Dog fox or reynard|Skulk or leash|It barks and screams || αλεπου(?:σ|δεσ|δων)?|Αλεπού|Αλεπουδάκι|Αλεπού|-|-|-
bears?|Bear|Cub|Sow|Boar|Sleuth or sloth|It growls || αρκουδ(?:α|ασ|εσ|ων)|Αρκούδα|Αρκουδάκι|Αρκούδα|-|-|Μουγκρίζει
lions?|Lion|Cub|Lioness|Lion|Pride|It roars || λιονταρ(?:ι|ιου|ια|ιων)|Λιοντάρι|Λιονταράκι ή σκύμνος|Λέαινα|Λιοντάρι|Αγέλη|Βρυχάται
tigers?|Tiger|Cub|Tigress|Tiger|Ambush or streak|It roars || τιγρ(?:ησ|η|εισ|εων|εωσ)|Τίγρης|Τιγράκι|-|-|-|Βρυχάται
elephants?|Elephant|Calf|Cow|Bull|Herd|It trumpets || ελεφαντ(?:ασ|α|εσ|ων)|Ελέφαντας|Ελεφαντάκι|Ελεφαντίνα|Ελέφαντας|Κοπάδι ή αγέλη|Σαλπίζει
(?:deer|deers)|Deer|Fawn|Doe or hind|Buck or stag|Herd|- || ελαφ(?:ι|ιου|ια|ιων)|Ελάφι|Ελαφάκι ή νεβρός|Ελαφίνα|Ελάφι|Αγέλη|-
kangaroos?|Kangaroo|Joey|Doe or jill|Buck or boomer|Mob or troop|- || καγκουρο|Καγκουρό|Καγκουράκι|-|-|-|-
koalas?|Koala|Joey|Doe|Buck|-|- || κοαλα|Κοάλα|-|-|-|-|-
(?:frog|toad)s?|Frog|Tadpole, then froglet|-|-|Army|It croaks || βατραχ(?:οσ|ου|ο|οι|ων|ια)|Βάτραχος|Γυρίνος|-|-|-|Κοάζει
ducks?|Duck|Duckling|Duck or hen|Drake|Flock or raft|It quacks || παπι(?:α|ασ|εσ|ων)|Πάπια|Παπάκι|Πάπια|-|-|Κράζει
(?:goose|geese)|Goose|Gosling|Goose|Gander|Gaggle, in flight a skein|It honks || χην(?:α|ασ|εσ|ων)|Χήνα|Χηνάκι|Χήνα|-|-|Κράζει
swans?|Swan|Cygnet|Pen|Cob|Bevy, in flight a wedge|- || κυκν(?:οσ|ου|ο|οι|ων)|Κύκνος|-|-|-|-|-
turkeys|turkey (?:bird|animal)|Turkey|Poult|Hen|Gobbler or tom|Rafter or gang|It gobbles || γαλοπουλ(?:α|ασ|εσ|ων)|Γαλοπούλα|Γαλοπουλάκι|Γαλοπούλα|Γάλος|-|-
eagles?|Eagle|Eaglet|-|-|Convocation|- || αετ(?:οσ|ου|ο|οι|ων)|Αετός|Αετόπουλο|-|-|-|-
owls?|Owl|Owlet|-|-|Parliament|It hoots || κουκουβαγι(?:α|ασ|εσ)|Κουκουβάγια|Κουκουβαγάκι|-|-|-|-
crows?|Crow|Chick|-|-|Murder|It caws || κορακ(?:ασ|α|εσ|ων|ι|ια)|Κόρακας|-|-|-|-|Κρώζει
ravens?|Raven|Chick|Hen|Cock|Unkindness|It croaks || -
parrots?|Parrot|Chick|-|-|Pandemonium|- || παπαγαλ(?:οσ|ου|ο|οι|ων)|Παπαγάλος|Παπαγαλάκι|-|-|-|-
penguins?|Penguin|Chick|-|-|Colony or huddle|- || πιγκουιν(?:οσ|ου|ο|οι|ων)|Πιγκουίνος|Πιγκουινάκι|-|-|-|-
(?:pigeon|dove)s?|Pigeon|Squab|Hen|Cock|Flock|It coos || περιστερ(?:ι|ιου|ια|ιων)|Περιστέρι|Περιστεράκι ή πιτσούνι|Περιστέρα|-|Σμήνος|Γουργουρίζει
birds?|Bird|Chick|Hen|Cock|Flock|It sings || πουλ(?:ι|ιου|ια|ιων)|Πουλί|Νεοσσός|-|-|Σμήνος|Κελαηδάει
peacocks?|peafowls?|Peafowl|Peachick|Peahen|Peacock|Muster|- || παγωνι(?:ου|α)?|Παγώνι|-|-|-|-|-
fish(?:es)?|Fish|Fry, then fingerling|-|-|School or shoal|- || ψαρ(?:ι|ιου|ια|ιων)|Ψάρι|Γόνος|-|-|Κοπάδι|-
sharks?|Shark|Pup|-|Bull|Shiver|- || καρχαρι(?:ασ|α|εσ|ων)|Καρχαρίας|Καρχαριάκι|-|-|-|-
dolphins?|Dolphin|Calf|Cow|Bull|Pod or school|It clicks and whistles || δελφιν(?:ι|ιου|ια|ιων)|Δελφίνι|Δελφινάκι|-|-|Κοπάδι|-
whales?|Whale|Calf|Cow|Bull|Pod or gam|It sings || φαλαιν(?:α|ασ|εσ|ων)|Φάλαινα|Φαλαινάκι|-|-|Κοπάδι|-
seals?|Seal|Pup|Cow|Bull|Herd or pod|- || φωκι(?:α|ασ|εσ)|Φώκια|Φωκάκι|-|-|-|-
otters?|Otter|Pup|Sow|Boar|Raft or romp|- || -
(?:turtle|tortoise)s?|Turtle|Hatchling|-|-|Bale|- || χελων(?:α|ασ|εσ|ων)|Χελώνα|Χελωνάκι|-|-|-|-
snakes?|Snake|Hatchling|-|-|Nest or knot|It hisses || φιδ(?:ι|ιου|ια|ιων)|Φίδι|Φιδάκι|-|-|-|Σφυρίζει
(?:alligator|crocodile)s?|Alligator|Hatchling|Cow|Bull|Congregation|- || -
(?:mouse|mice)|Mouse|Pup|Doe|Buck|Colony or nest|It squeaks || ποντικ(?:ι|ιου|ια|ιων|οσ)|Ποντίκι|Ποντικάκι|Ποντικίνα|-|-|Τσιρίζει
rats?|Rat|Pup|Doe|Buck|Colony|It squeaks || αρουραι(?:οσ|ου|ο|οι|ων)|Αρουραίος|-|-|-|-|-
hamsters?|Hamster|Pup|Doe|Buck|Horde|- || χαμστερ|Χάμστερ|Χαμστεράκι|-|-|-|-
squirrels?|Squirrel|Kit or pup|Doe|Buck|Scurry|- || σκιουρ(?:οσ|ου|ο|οι|ων)|Σκίουρος|Σκιουράκι|-|-|-|-
hedgehogs?|Hedgehog|Hoglet|Sow|Boar|Array|- || σκαντζοχοιρ(?:οσ|ου|ο|οι|ων)|Σκαντζόχοιρος|Σκαντζοχοιράκι|-|-|-|-
raccoons?|Raccoon|Kit or cub|Sow|Boar|Gaze or nursery|- || -
badgers?|Badger|Cub or kit|Sow|Boar|Cete|- || -
bats?|Bat|Pup|-|-|Colony|- || νυχτεριδ(?:α|ασ|εσ|ων)|Νυχτερίδα|-|-|-|-|-
monkeys?|Monkey|Infant|-|-|Troop|It chatters || μαιμου(?:σ|δεσ|δων)?|Μαϊμού|Μαϊμουδάκι|-|-|-|-
gorillas?|Gorilla|Infant|-|Silverback, when he leads|Band or troop|- || γοριλ(?:ασ|α|εσ|ων)|Γορίλας|Γοριλάκι|-|-|-|-
giraffes?|Giraffe|Calf|Cow|Bull|Tower or herd|- || καμηλοπαρδαλ(?:η|ησ|εισ|εων)|Καμηλοπάρδαλη|-|-|-|-|-
zebras?|Zebra|Foal|Mare|Stallion|Dazzle or zeal|- || ζεβρ(?:α|ασ|εσ|ων)|Ζέβρα|-|-|-|-|-
(?:hippo|hippos|hippopotamus|hippopotamuses|hippopotami)|Hippopotamus|Calf|Cow|Bull|Bloat|- || ιπποποταμ(?:οσ|ου|ο|οι|ων)|Ιπποπόταμος|Ιπποποταμάκι|-|-|-|-
camels?|Camel|Calf|Cow|Bull|Caravan or herd|- || καμηλ(?:α|ασ|εσ|ων)|Καμήλα|Καμηλάκι|-|-|Καραβάνι|-
llamas?|alpacas?|Llama|Cria|Dam|Macho|Herd|- || λαμα|Λάμα|-|-|-|-|-
(?:giant )?pandas?|Panda|Cub|Sow|Boar|Sleuth|- || παντα|Πάντα|-|-|-|-|-
bees?|Bee|Larva, then pupa|Queen or worker|Drone|Swarm or hive|It buzzes || μελισσ(?:α|ασ|εσ|ων)|Μέλισσα|Προνύμφη|Βασίλισσα ή εργάτρια|Κηφήνας|Σμήνος|Βουίζει
ants?|Ant|Larva, then pupa|Queen|Drone|Colony or army|- || μυρμηγκ(?:ι|ιου|ια|ιων)|Μυρμήγκι|Προνύμφη|Βασίλισσα|-|-|-
butterfl(?:y|ies)|Butterfly|Caterpillar, then pupa|-|-|Kaleidoscope or flutter|- || πεταλουδ(?:α|ασ|εσ|ων)|Πεταλούδα|Κάμπια, μετά χρυσαλλίδα|-|-|-|-
jellyfish(?:es)?|Jellyfish|Planula, then polyp|-|-|Bloom or smack|- || μεδουσ(?:α|ασ|εσ|ων)|Μέδουσα|-|-|-|-|-
spiders?|Spider|Spiderling|-|-|Cluster or clutter|- || αραχν(?:η|ησ|εσ|ων)|Αράχνη|Αραχνάκι|-|-|-|-`;
const side = s => { if (!s || s.trim() === '-') return null; const p = s.trim().split('|'), words = p.splice(-6); return { re: new RegExp(`^(?:${p.join('|')})$`), words }; };
const ALL = LIST.trim().split('\n').map(l => l.split('||').map(side));
/** The animal behind a folded name, for the other cards: { en, name }, the English name in small letters and the one in the language of the name; null when it is not in the list. */
export const animalOf = name => { const el = /[α-ω]/.test(name) ? 1 : 0, hit = ALL.find(a => a[el]?.re.test(name)); return hit ? { en: hit[0].words[0].toLowerCase(), name: hit[el].words[0] } : null; };
const PART = { young: 1, female: 2, male: 3, group: 4, voice: 5 };

const A = '(?:an? |the )?', X = '(?<x>[a-z ]{2,24}?)', OF = '(?:του |τησ |των |απο |ο |η |το |οι |τα )?', G = '(?<x>[α-ω]{3,20})';
const NAMED = "(?:what(?:'?s| is| are| do (?:you|we) call| does one call) |how do you call |name (?:of|for) )";
/** [what is asked, the form, whether it is a guess: only two words, which a page may mean too]. */
const FORMS = [
  ['young', `${NAMED}${A}(?:baby|young) ${X}(?: called| name)?`], ['young', `(?:baby|young) ${X} (?:called|name|names)`], ['young', `${NAMED}${A}${X} (?:baby|babies|young)(?: called)?`], ['young', `baby ${X}`, 1],
  ['female', `${NAMED}${A}female ${X}(?: called| name)?`], ['female', `female ${X} (?:called|name)`], ['female', `female ${X}`, 1], ['male', `${NAMED}${A}male ${X}(?: called| name)?`], ['male', `male ${X} (?:called|name)`], ['male', `male ${X}`, 1],
  ['group', `(?:${NAMED})?${A}(?:group|herd|pack|bunch|flock) of ${X}(?: called| name)?`], ['group', `(?:what is the )?(?:collective noun|group name|collective name) (?:for|of) ${A}(?:group of )?${X}`], ['group', `${X} (?:collective noun|group name)`],
  ['voice', `what (?:sound|noise|sounds|noises) (?:do|does) ${A}${X} make`], ['voice', `(?:what is )?(?:the )?(?:sound|noise) of ${A}${X}`, 1], ['voice', `${X} (?:sound|noise) (?:called|name)`],
  ['young', `(?:πωσ (?:λεγεται|λεγονται|λεμε|ονομαζεται) |ονομα )?(?:το |τα )?(?:μικρ(?:ο|α)|μωρο|νεογνο|παιδι) ${OF}${G}(?: πωσ λεγεται)?`], ['female', `(?:πωσ (?:λεγεται|λεμε|ονομαζεται) |ονομα )?(?:το |η |ο )?(?:θηλυκ(?:ο|η|οσ)) ${OF}${G}`], ['male', `(?:πωσ (?:λεγεται|λεμε|ονομαζεται) |ονομα )?(?:το |η |ο )?(?:αρσενικ(?:ο|η|οσ)) ${OF}${G}`],
  ['group', `(?:πωσ (?:λεγεται|λεμε|ονομαζεται) )?(?:μια |η )?(?:ομαδα|αγελη|κοπαδι) ${OF}${G}`], ['voice', `(?:πωσ (?:λεγεται|λεμε|ονομαζεται) )?(?:η |ο )?(?:φωνη|ηχοσ|κραυγη) ${OF}${G}`], ['voice', `(?:τι|ποια|ποιον) (?:φωνη|ηχο|ηχουσ|θορυβο) (?:κανει|κανουν|βγαζει|βγαζουν) ${OF}${G}`], ['voice', `πωσ (?:κανει|κανουν|φωναζει) ${OF}${G}`],
].map(([part, re, guess]) => [part, new RegExp(`^${re}$`), !!guess]);
const LABEL = { young: ['The young', 'Το μικρό'], female: ['The female', 'Το θηλυκό'], male: ['The male', 'Το αρσενικό'], group: ['The group', 'Η ομάδα'], voice: ['The voice', 'Η φωνή'] };

/** What a search wants to know about an animal: { el, ask, answer, lines }, or null. guess: the words could as well be about a page. */
export function animals(query) {
  const f = fold(String(query).normalize('NFC')).replace(/’/g, "'").replace(/[?;.!,\u037e]+$/u, '').replace(/\s+/g, ' ').trim(), el = /[α-ω]/.test(f) ? 1 : 0; if (f.length > 80) return null;
  for (const [part, re, guess] of FORMS) {
    const x = re.exec(f)?.groups.x; if (!x) continue; const hit = ALL.find(a => a[el]?.re.test(x)); if (!hit) continue; const w = hit[el].words, answer = w[PART[part]]; if (answer === '-') return null;
    return { el: !!el, ask: `${w[0]}: ${LABEL[part][el].toLowerCase()}`, answer, lines: Object.keys(PART).filter(k => k !== part && w[PART[k]] !== '-').map(k => `${LABEL[k][el]}: ${w[PART[k]]}`), ...(guess && { guess }) };
  } return null;
}

export const animalCard = ({ say, big, note, link }) => ({ animal: (q, box) => { if (!q.guess) box.classList.add('sure'); return [q.el ? 'ΖΩΑ' : 'ANIMALS', say(q.ask), big(q.answer), q.lines.map(l => say(l)), q.el ? note('Λέξεις της κοινής ελληνικής, γραμμένες για αυτή τη σελίδα.') : note('From ', link('https://en.wikipedia.org/wiki/List_of_animal_names', 'Wikipedia'), ', with the usual words for the voices.')]; } });
