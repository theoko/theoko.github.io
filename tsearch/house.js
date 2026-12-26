// "How to fix a dripping tap", "how much paint do I need for 40 m²", "πώς κρεμάω έναν πίνακα", "open wine without a corkscrew", "αναλογία ρύζι νερό": small jobs in a home. What clogs or stains is in repairs.js and chores.js.
// Read on 26 December 2026 at the pages that each answer names. In our own words. No DOM and no network.
import { card, fits, reading } from './rows.js';

const HOME = ['AT HOME', 'ΣΤΟ ΣΠΙΤΙ'], KITCHEN = ['IN THE KITCHEN', 'ΣΤΗΝ ΚΟΥΖΙΝΑ'], HB = ['Homebuilding & Renovating', 'https://www.homebuilding.co.uk/advice/how-much-paint-do-I-need'];
const X = {
  tap: { ask: ['A dripping tap', 'Βρύση που στάζει'], steps: [
    ['Turn the water off: the small valves under the sink, or the main one. Open the tap until nothing comes out, and plug the drain so that no screw falls in.', 'Κλείσε το νερό: τα διακοπτάκια κάτω από τον νεροχύτη, ή τον γενικό. Άνοιξε τη βρύση μέχρι να μη βγαίνει τίποτα, και βάλε την τάπα για να μην πέσει βίδα.'],
    ['Lift off the cap with the H or C, undo the screw under it and pull the handle off.', 'Βγάλε το καπάκι με το ζεστό και κρύο, ξεβίδωσε τη βίδα από κάτω και τράβα τη λαβή.'],
    ['Hold the spout still and unscrew the big nut with an adjustable spanner. The inner part comes out.', 'Κράτα σταθερό το ρουξούνι και ξεβίδωσε το μεγάλο παξιμάδι με γαλλικό κλειδί. Βγαίνει ο μηχανισμός.'],
    ['A tap that takes several turns has a rubber washer at the end: change it. A mixer with one lever has a cartridge: take it to the shop and buy the same.', 'Αν η βρύση θέλει πολλές στροφές, έχει λαστιχάκι στην άκρη: άλλαξέ το. Αν είναι μπαταρία με έναν μοχλό, έχει μηχανισμό (φυσίγγιο): πάρ’ τον μαζί στο μαγαζί για να βρεις ίδιο.'],
    ['Clean the scale off, put everything back in the same order and open the water slowly.', 'Καθάρισε τα άλατα, βάλ’ τα όλα πίσω με την ίδια σειρά και άνοιξε το νερό σιγά σιγά.'],
  ], lines: [['Still dripping: the seat inside is worn, and that is work for a plumber.', 'Στάζει ακόμη: έχει φθαρεί η έδρα μέσα στη βρύση, και αυτό θέλει υδραυλικό.']], from: [['Screwfix', 'https://www.screwfix.com/guides/bathrooms-kitchens/taps/how-to-fix-a-dripping-tap']] },
  wall: { ask: ['How to paint a wall', 'Πώς βάφω έναν τοίχο'], steps: [
    ['Fill the holes, let the filler dry, sand it smooth and wipe the wall clean.', 'Κλείσε τις τρύπες με στόκο, άφησέ τον να στεγνώσει, τρίψ’ τον και καθάρισε τον τοίχο.'],
    ['Cover the floor and the furniture, and tape off frames and skirting boards.', 'Σκέπασε πάτωμα και έπιπλα, και βάλε χαρτοταινία σε κουφώματα και σοβατεπί.'],
    ['A strong colour to cover, or new plaster: primer first, and 2 to 4 hours to dry.', 'Έντονο χρώμα από κάτω ή καινούργιος σοβάς: πρώτα αστάρι, και 2 έως 4 ώρες να στεγνώσει.'],
    ['With a brush, paint a band along the edges and in the corners.', 'Με πινέλο, βάψε μια λωρίδα στις άκρες και στις γωνίες.'],
    ['Then the roller, in the shape of a W, one part after the other while the last one is still wet. Do not press.', 'Μετά το ρολό, σε σχήμα W, κομμάτι κομμάτι όσο το προηγούμενο είναι ακόμη υγρό. Χωρίς να πιέζεις.'],
    ['Let it dry as long as the tin says, and paint a second coat. Pull the tape off while the paint is a little sticky.', 'Άφησέ το να στεγνώσει όσο γράφει το κουτί, και πέρνα δεύτερο χέρι. Βγάλε την ταινία όσο η μπογιά κολλάει ακόμη λίγο.'],
  ], lines: [['How much to buy: search “paint for 40 m²”.', 'Πόση να πάρεις: ψάξε «μπογιά για 40 τετραγωνικά».']], from: [['Valspar', 'https://valsparpaint.co.uk/how-to-guides/how-to-paint-a-wall/']] },
  picture: { ask: ['How to hang a picture', 'Πώς κρεμάω έναν πίνακα'], steps: [
    ['Hold it at eye level: the lower edge at about 150 to 165 cm from the floor, less for a tall picture or a low room.', 'Κράτα τον στο ύψος των ματιών: η κάτω άκρη περίπου στα 150 με 165 εκ. από το πάτωμα, και πιο χαμηλά αν είναι ψηλός ο πίνακας ή χαμηλό το δωμάτιο.'],
    ['Mark the middle of the top edge on the wall. Pull the wire up as if it hung, measure from the top edge down to it, and mark that spot under the first.', 'Σημείωσε στον τοίχο τη μέση της πάνω άκρης. Τράβα το σύρμα σαν να κρέμεται, μέτρα από την πάνω άκρη ως εκεί, και σημείωσε το σημείο κάτω από το πρώτο.'],
    ['Go over the place with a detector for cables and pipes. Never drill straight above or below a socket or a switch.', 'Πέρασε το σημείο με ανιχνευτή για καλώδια και σωλήνες. Μην τρυπάς ποτέ στην ευθεία πάνω ή κάτω από πρίζα και διακόπτη.'],
    ['Brick or concrete: a hole, a wall plug and a screw. Something light holds on a nail.', 'Τούβλο ή μπετόν: τρύπα, ούπα και βίδα. Κάτι ελαφρύ κρατιέται και με καρφί.'],
    ['Plasterboard: the plugs that open behind the board. More than 10 kg has to go into the studs.', 'Γυψοσανίδα: ειδικά ούπα που ανοίγουν από πίσω. Πάνω από 10 κιλά, μόνο βιδωμένο στον σκελετό.'],
  ], from: [['Homebuilding & Renovating', 'https://www.homebuilding.co.uk/advice/how-to-hang-a-picture']] },
  wine: { label: KITCHEN, ask: ['How to open a bottle of wine', 'Πώς ανοίγω ένα μπουκάλι κρασί'], steps: [
    ['Cut the foil under the lip of the bottle and take the top off.', 'Κόψε το κάλυμμα κάτω από το χείλος του μπουκαλιού και βγάλε το πάνω μέρος.'],
    ['Put the point of the corkscrew a little beside the middle and turn it straight down, until one curl is left.', 'Βάλε τη μύτη του ανοιχτηριού λίγο δίπλα από το κέντρο και βίδωσε ίσια κάτω, μέχρι να μείνει μία σπείρα.'],
    ['Set the first step of the lever on the rim and lift, then the second step.', 'Πάτησε το πρώτο σκαλί του μοχλού στο χείλος και σήκωσε, μετά το δεύτερο σκαλί.'],
    ['Ease the last bit out by hand and wipe the rim.', 'Βγάλε το τελευταίο κομμάτι με το χέρι και σκούπισε το χείλος.'],
  ], lines: [['No corkscrew: search “open wine without a corkscrew”.', 'Χωρίς ανοιχτήρι: ψάξε «κρασί χωρίς ανοιχτήρι».']], from: [['Wine Folly', 'https://winefolly.com/deep-dive/how-to-open-a-bottle-of-wine/']] },
  cork: { label: KITCHEN, ask: ['Wine without a corkscrew', 'Κρασί χωρίς ανοιχτήρι'], answer: ['Push the cork in', 'Σπρώξε τον φελλό μέσα'], lines: [
    ['Take the foil off, stand the bottle in the sink and push with something blunt, such as the handle of a wooden spoon. The cork floats in the wine, which does no harm.', 'Βγάλε το κάλυμμα, στήσε το μπουκάλι στον νεροχύτη και σπρώξε με κάτι αμβλύ, όπως η λαβή μιας ξύλινης κουτάλας. Ο φελλός επιπλέει στο κρασί και δεν πειράζει.'],
    ['Which? tried seven tricks. This one worked, and so did the needle of a bicycle pump pushed in beside the cork.', 'Το Which? δοκίμασε επτά κόλπα. Αυτό πέτυχε, όπως και η βελόνα από τρόμπα ποδηλάτου δίπλα στον φελλό.'],
    ['Leave the key, the wire hanger and the lighter: the key broke, and the flame burnt fingers.', 'Άσε το κλειδί, το συρμάτινο κρεμαστάρι και τον αναπτήρα: το κλειδί έσπασε και η φλόγα έκαψε δάχτυλα.'],
  ], from: [['Which?', 'https://www.which.co.uk/news/2021/11/how-to-open-a-wine-bottle-without-a-corkscrew']] },
  bulb: { ask: ['Changing a light bulb', 'Πώς αλλάζω μια λάμπα'], steps: [
    ['Turn the light off, and its fuse too. Let the bulb cool.', 'Κλείσε το φως, και την ασφάλειά του στον πίνακα. Άφησε τη λάμπα να κρυώσει.'],
    ['Stand on a steady ladder, not on a chair with wheels.', 'Ανέβα σε σταθερή σκάλα, όχι σε καρέκλα με ρόδες.'],
    ['With a thread: turn it to the left until it comes out. With two pins at the sides: push it in a little, turn it to the left and pull.', 'Αν βιδώνει: γύρνα την αριστερά μέχρι να βγει. Αν έχει δύο πειράκια στο πλάι: σπρώξ’ την λίγο προς τα μέσα, γύρνα αριστερά και τράβα.'],
    ['Put the new one in the same way, turning to the right, without force.', 'Βάλε την καινούργια με τον ίδιο τρόπο, γυρνώντας δεξιά, χωρίς να τη ζορίσεις.'],
    ['Turn the fuse on, then the light.', 'Άναψε την ασφάλεια και μετά το φως.'],
  ], lines: [['The base must be the same as on the old bulb, such as E27 or E14, and the watts no more than the lamp allows.', 'Ο κάλυκας πρέπει να είναι ίδιος με της παλιάς, για παράδειγμα E27 ή E14, και τα βατ όχι πάνω από όσα γράφει το φωτιστικό.']], from: [['HomeServe', 'https://www.homeserve.co.uk/living/how-to/how-to-change-a-light-bulb/']] },
  squeak: { ask: ['A door that squeaks', 'Πόρτα που τρίζει'], steps: [
    ['Wipe the dust off the hinges.', 'Σκούπισε τη σκόνη από τους μεντεσέδες.'],
    ['Put a few drops of multipurpose oil on the pin of the hinge and where its two plates meet.', 'Βάλε λίγες σταγόνες λάδι πολλαπλών χρήσεων στον πείρο του μεντεσέ και εκεί που ενώνονται τα δύο φύλλα του.'],
    ['Open and close the door several times, and wipe off what runs down.', 'Ανοιγόκλεισε την πόρτα μερικές φορές, και σκούπισε ό,τι τρέξει.'],
    ['Still squeaking: tap the pin up a little, oil it, and tap it down again. Dry graphite powder works too.', 'Τρίζει ακόμη: χτύπα τον πείρο λίγο προς τα πάνω, λάδωσέ τον και ξανακατέβασέ τον. Κάνει και σκόνη γραφίτη.'],
    ['Tighten the screws of the hinges.', 'Σφίξε τις βίδες στους μεντεσέδες.'],
  ], from: [['This Old House', 'https://www.thisoldhouse.com/doors/21016522/how-to-quiet-a-squeaky-door']] },
  shelf: { ask: ['Putting up a shelf', 'Πώς βάζω ένα ράφι στον τοίχο'], steps: [
    ['Go over the wall with a detector: no pipe and no cable may be where you drill.', 'Πέρνα τον τοίχο με ανιχνευτή: εκεί που θα τρυπήσεις δεν πρέπει να περνά σωλήνας ή καλώδιο.'],
    ['Hold the first bracket straight with a spirit level and mark its holes. Then the second one, level with the first.', 'Κράτα το πρώτο στήριγμα ίσια με αλφάδι και σημάδεψε τις τρύπες του. Μετά το δεύτερο, στο ίδιο ύψος με το πρώτο.'],
    ['Put tape on the drill bit at the length of the plug, wear goggles and drill. Brick and concrete need the hammer setting.', 'Βάλε ταινία στο τρυπάνι στο μήκος που έχει το ούπατ, φόρα γυαλιά και τρύπησε. Το τούβλο και το μπετόν θέλουν κρουστικό.'],
    ['Tap the plugs in until they are level with the wall, and screw the brackets on.', 'Χτύπα τα ούπατ μέχρι να έρθουν ίσια με τον τοίχο, και βίδωσε τα στηρίγματα.'],
    ['Lay the board on, mark its holes from below, drill them halfway and screw it on.', 'Ακούμπα το ράφι, σημάδεψε τις τρύπες από κάτω, άνοιξέ τες ως τη μέση και βίδωσέ το.'],
  ], lines: [['Plasterboard: ordinary plugs come loose. Use fixings made for it, or screw into the timber behind.', 'Γυψοσανίδα: τα απλά ούπατ χαλαρώνουν. Θέλει ειδικά, ή βίδωσε στον σκελετό από πίσω.']], from: [['Checkatrade', 'https://www.checkatrade.com/blog/how-to/put-up-shelves/']] },
};
const USA = ['USA Rice', 'https://www.usarice.com/thinkrice/how-to/how-to-cook-rice'];
/** Rice: [pattern, name, cups of water for a cup of rice, minutes]. */
const RICE = [['brown|wholegrain|whole grain|καστανο|ολικησ(?: αλεσησ)?|αναποφλοιωτο', ['Brown rice', 'Καστανό ρύζι'], '2¼', [40, 45]], ['parboiled|converted|μπονετ|παρμποιλντ|κιτρινο', ['Parboiled rice', 'Ρύζι parboiled'], '2¼', [20, 20]], ['wild|αγριο', ['Wild rice', 'Άγριο ρύζι'], '3', [40, 50]], ['arborio|risotto|αρμποριο|ριζοτο', ['Arborio rice', 'Ρύζι αρμπόριο'], '4', [20, 30]], ['basmati|μπασματι', ['Basmati rice', 'Ρύζι μπασμάτι'], '2', [15, 18]], ['jasmine|γιασεμι', ['Jasmine rice', 'Ρύζι γιασεμί'], '2', [15, 18]], ['short grain|sushi|γλασε|στρογγυλο|σουσι', ['Short-grain rice', 'Στρογγυλό ρύζι (γλασέ)'], '1¼', [15, 18]], ['medium grain|καρολινα', ['Medium-grain rice', 'Μεσόσπερμο ρύζι (καρολίνα)'], '1½', [15, 18]], ['white|long grain|ασπρο|λευκο|μακρυκοκκο|νυχακι', ['White rice', 'Άσπρο ρύζι'], '2', [15, 18]]];
const ASKRICE = ['rice|ρυζι(?:ου)?', '(?:water|liquid)(?: ratio)?|ratio|how long|how many minutes|cooking time|cook time|νερο|νερου|αναλογια|ποση ωρα|ποσα λεπτα|ποσο (?:βραζει|θελει|νερο)|χρονοσ(?: βρασμου)?|how (?:to|do (?:i|you)) (?:cook|make|boil|steam|prepare)|πωσ (?:να )?(?:βραζω|βρασω|βραζεται|φτιαχνω|μαγειρευω|γινεται|κανω)'], RICEMAY = /^(?:how|much|many|cups?|of|to|for|the|a|an|per|do|does|i|you|need|should|is|it|take|takes|cook|cooked|cooking|boil|boiling|simmer|make|perfect|in|on|stove|stovetop|pot|and|what|whats|1|one|ratio|time|minutes|το|τα|του|για|στο|στην|σε|με|και|ποσο|ποση|ποσα|φλιτζανια?|κουπα|κουπεσ|βραζει|βραζω|βρασιμο|βρασει|θελει|βαζω|βαλω|χρειαζεται|ενα|1|μαγειρεμα|κατσαρολα|ειναι|η|ανα|προσ|λεπτα|αναλογια|νερο|νερου|water)$/u;
function rice(r) {
  if (!fits(r.s.replace(/-/g, ' '), ASKRICE, { test: w => RICEMAY.test(w) || RICE.some(([p]) => p.split(' ').join('|').replace(/[()?:]/g, '').split('|').includes(w)) })) return null; const s = ` ${r.s} `, row = RICE.find(([p]) => new RegExp(` (?:${p}) `, 'u').test(s)) || RICE.at(-1), [, name, cups, [a, b]] = row, plain = !RICE.some(([p]) => new RegExp(` (?:${p}) `, 'u').test(s));
  const time = a === b ? [`${a} minutes`, `${a} λεπτά`] : [`${a} to ${b} minutes`, `${a} έως ${b} λεπτά`];
  return card({ ask: name, answer: [`${cups} cups of water for 1 of rice, ${time[0]}`, `${cups} φλιτζάνια νερό για 1 ρύζι, ${time[1]}`], lines: [['Bring water, rice and a little salt to the boil, turn the heat right down, put the lid on and leave it on. Then fluff it with a fork.', 'Βάλε νερό, ρύζι και λίγο αλάτι να πάρουν βράση, χαμήλωσε τελείως, σκέπασε και μην ανοίγεις το καπάκι. Μετά ανακάτεψε με πιρούνι.'], plain && ['Short-grain takes 1¼ cups, medium-grain 1½, brown 2¼ and 40 to 45 minutes.', 'Το στρογγυλό (γλασέ) θέλει 1¼ φλιτζάνια, η καρολίνα 1½, το καστανό 2¼ και 40 έως 45 λεπτά.'], ['One cup of dry rice gives about three when it is cooked.', 'Ένα φλιτζάνι ωμό ρύζι γίνεται περίπου τρία μαγειρεμένο.']].filter(Boolean), from: [USA] }, r.el, KITCHEN);
}
/** How much to buy, when no size is told: with a size room.js works it out. [words, card]. */
const BUY = [
  ['paint|μπογια|μπογιασ|χρωμα|χρωματα|πλαστικο χρωμα', { ask: ['How much paint to buy', 'Πόση μπογιά χρειάζεται'], answer: ['1 litre covers 12 to 14 m², once', '1 λίτρο φτάνει για 12 έως 14 τ.μ., ένα χέρι'], lines: [
    ['Width times height of every wall, minus doors and windows. Divide by 12 and count two coats. The tin says it more exactly.', 'Πλάτος επί ύψος για κάθε τοίχο, μείον πόρτες και παράθυρα. Διαίρεσε με το 12 και υπολόγισε δύο χέρια. Το κουτί το γράφει πιο ακριβώς.'],
    ['10 litres are enough for the four walls and the ceiling of a room, with two coats.', '10 λίτρα φτάνουν για τους τέσσερις τοίχους και το ταβάνι ενός δωματίου, με δύο χέρια.'],
    ['Write the size and it is worked out: “paint for 40 m²”, “paint for a room 4 x 5”.', 'Γράψε το μέγεθος και το υπολογίζει: «μπογιά για 40 τετραγωνικά», «μπογιά για δωμάτιο 4 x 5».']], from: [HB] }],
  ['tiles?|πλακακια|πλακακι|πλακιδια', { ask: ['How many tiles to buy', 'Πόσα πλακάκια χρειάζονται'], answer: ['The surface divided by one tile, and 10% more', 'Η επιφάνεια διά το ένα πλακάκι, και 10% παραπάνω'], lines: [
    ['In one m²: 25 tiles of 20 x 20 cm, 5.6 of 30 x 60, 2.8 of 60 x 60.', 'Σε ένα τ.μ.: 25 πλακάκια 20 x 20 εκ., 5,6 των 30 x 60, 2,8 των 60 x 60.'],
    ['The 10% is for cuts and breaks. Laid diagonally or in a pattern it takes more.', 'Το 10% είναι για κοψίματα και σπασίματα. Σε διαγώνιο ή άλλο σχέδιο θέλει περισσότερα.'],
    ['Write the sizes and it is worked out: “tiles 30x60 for 12 m²”.', 'Γράψε τα μεγέθη και το υπολογίζει: «πλακάκια 30x60 για 12 τ.μ.».']], from: [['Topps Tiles', 'https://www.toppstiles.co.uk/knowledge-base/how-many-tiles-will-i-need-per-square-metre-m2']] }],
  ['wall ?papers?|ταπετσαρια(?:σ)?', { ask: ['How much wallpaper to buy', 'Πόση ταπετσαρία χρειάζεται'], answer: ['One roll for about 5 m²', 'Ένα ρολό για περίπου 5 τ.μ.'], lines: [
    ['A usual roll is 53 cm wide and 10 m long. On a wall 2.5 m high it gives three strips.', 'Ένα συνηθισμένο ρολό έχει πλάτος 53 εκ. και μήκος 10 μ. Σε τοίχο 2,5 μ. βγάζει τρεις λωρίδες.'],
    ['A pattern that has to meet from strip to strip takes more. Buy the rolls together, with the same batch number.', 'Σχέδιο που πρέπει να ταιριάζει από λωρίδα σε λωρίδα θέλει περισσότερα. Πάρε τα ρολά μαζί, με τον ίδιο αριθμό παρτίδας.'],
    ['Write the size and it is worked out: “wallpaper for a room 4 x 5”.', 'Γράψε το μέγεθος και το υπολογίζει: «ταπετσαρία για δωμάτιο 4 x 5».']], from: [['Screwfix', 'https://www.screwfix.com/guides/painting-decorating/wallpaper/how-much-wallpaper-do-i-need'], ['Ideal Home', 'https://idealhome.co.uk/diy/how-much-wallpaper-do-i-need']] }],
];
const MUCH = 'how much|how many(?: (?:litres|liters|gallons|tins|rolls))?(?: of)?|calculator|calculate|coverage|ποση|ποσο|ποσα(?: (?:λιτρα|κιλα|ρολα))?|υπολογισμοσ|υπολογιζω', BUYMAY = /^(?:of|do|i|need|needed|to|for|a|an|the|my|would|should|buy|get|per|will|walls?|room|bedroom|bathroom|kitchen|floor|house|ceiling|area|coats?|two|one|square|metres?|meters?|foot|m|is|it|θελω|χρειαζομαι|χρειαζεται|χρειαζονται|θελει|θελουν|να|αγορασω|παρω|για|τοιχο|τοιχουσ|τοιχοσ|τοιχων|δωματιο|δωματια|δωματιου|ταβανι|μπανιο|κουζινα|πατωμα|σπιτι|το|τα|ενα|εναν|μια|τη|την|τον|τουσ|με|βαψω|βαψιμο|στο|σε|πωσ)$/u;
function buy(r) { const row = BUY.find(([w]) => fits(r.s, [w, MUCH], BUYMAY)); return row ? card(row[1], r.el, HOME) : null; }
const MAY = /^(?:how|to|do|i|you|can|should|a|an|the|my|is|it|its|what|why|does|that|with|and|on|in|at|from|for|without|properly|yourself|myself|easily|like|pro|step|by|best|way|high|height|heavy|nails?|drill|drilling|wall|plasterboard|drywall|kitchen|bathroom|sink|mixer|hot|cold|water|washer|bottle|room|interior|roller|brush|bedroom|πωσ|να|το|τον|τη|την|τα|ο|η|ενα|εναν|μια|του|τησ|μου|σε|στο|στον|στην|στη|με|και|για|που|τι|κανω|κανουμε|φταιει|γιατι|σωστα|μονοσ|μονη|νερο|κουζινα|κουζινασ|μπανιο|μπανιου|νιπτηρα|νεροχυτη|τοιχο|τοιχουσ|ρολο|πινελο|δωματιο|γυψοσανιδα|καρφι|τρυπανι|υψοσ|ποιο|μπουκαλι|ευκολα|συνεχεια|light|fixture|lamp|brackets?|door|hinge|τοιχου|φωτιστικο|πορτα|κρεμαστα|κρεμαστο)$/u;
const FIX = 'fix(?:ing)?|repair(?:ing)?|stop(?:ping)?|change|replace|φτιαχνω|φτιαξω|διορθωνω|επισκευαζω|επισκευη|αλλαζω|αλλαξω|επιδιορθωση';
const OPEN = new RegExp(`^(?:open|opening|ανοιξω|ανοιγω|${FIX})$`, 'u');
const ASKS = [
  ['tap', ['taps?|faucets?|βρυση(?:σ)?|μπαταρια(?:σ)? (?:κουζινασ|μπανιου|νιπτηρα)|βρυσεσ', '(?:drip(?:s|ping)?|leak(?:s|ing|y)?|σταζει|τρεχει|χανει(?: νερο)?|διαρροη)']], ['tap', ['tap washer|λαστιχακι (?:βρυσησ|τησ βρυσησ)|μηχανισμοσ? (?:βρυσησ|μπαταριασ)', FIX]],
  ['wall', ['(?:how to |how do (?:i|you) )(?:paint|roll)|πωσ (?:να )?(?:βαφω|βαψω|βαφεται|βαφουμε)|βαψιμο|painting', 'walls?|room|bedroom|interior walls?|τοιχο(?:σ|υ|υσ)?|τοιχων|δωματιο(?:υ)?']],
  ['picture', ['hang(?:ing)?|put up|κρεμαω|κρεμασω|κρεμαμε|κρεμασμα|στερεωσω', '(?:heavy |light |large )?(?:pictures?|paintings?|picture frames?|photo frames?|frames?|mirrors?|wall art|πινακα(?:σ)?|πινακεσ|καδρο|καδρα|καθρεφτη|κορνιζα|κορνιζεσ|φωτογραφιεσ)']],
  ['cork', ['wine|bottle of wine|wine bottle|κρασι|κρασιου|φελλο(?:σ|υ)?', '(?:without|no) (?:a |an )?(?:corkscrew|opener|bottle opener|wine opener)|χωρισ (?:ανοιχτηρι|τιρμπουσον)', ]], ['wine', ['open(?:ing)?|uncork|ανοιγω|ανοιξω|ανοιγεται|ανοιγουμε|ανοιγμα', '(?:a |the )?(?:bottle of )?(?:red |white )?wine(?: bottle)?|corkscrew|wine with a corkscrew|(?:μπουκαλι )?κρασι(?:ου)?|κρασια']],
  ['bulb', ['chang(?:e|ing)|replac(?:e|ing)|αλλαζω|αλλαξω|αλλαγη|αλλαζεται|αλλαζουμε', '(?:light ?bulbs?|bulbs?)|λαμπα(?:σ)?|λαμπτηρα(?:σ)?|λαμπεσ']],
  ['squeak', ['(?:squeaky|squeaking|creaky|creaking) (?:doors?|hinges?|door hinges?)|(?:doors?|hinges?) (?:is |that )?(?:squeak(?:s|ing)?|creak(?:s|ing)?)|(?:πορτα|πορτεσ|μεντεσεσ|μεντεσεδεσ) (?:που )?(?:μου )?(?:τριζει|τριζουν)|τριζει (?:η πορτα|ο μεντεσεσ)|τριζουν οι (?:πορτεσ|μεντεσεδεσ)']],
  ['shelf', ['put(?:ting)? up|hang(?:ing)?|install(?:ing)?|mount(?:ing)?|fix(?:ing)?|βαζω|βαλω|κρεμαω|κρεμασω|στερεωνω|στερεωσω|τοποθετηση|τοποθετω', '(?:floating |wall |wooden )?shel(?:f|ves)|ραφι|ραφια|ραφιου|ραφιων']],
];
/** The answer in the shape of basics.js, or null. */
export function house(text) {
  const r = reading(text, 90); if (!r) return null; const hit = ASKS.find(([, needs]) => fits(r.s, needs, { test: w => MAY.test(w) || OPEN.test(w) })); if (hit) { const { label = HOME, ...x } = X[hit[0]]; return card(x, r.el, label); }
  return rice(r) || buy(r);
}
export { X as JOBS_AT_HOME, BUY };
