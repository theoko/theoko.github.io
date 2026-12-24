// Everyday English words, written for this site. The search knows only the words of its own pages, so without this list it took "plumber" for a slip of "lumber" and "toffee" for "coffee".
// A word that stands here is never corrected. Where no page has it, the search says so.
import { stem } from './text.js';
export const EVERYDAY = new Set(`
aardvark abacus absent absurd accept accountant accuse ache acne actor actress admire admit adore advise afford afraid agree airbag aisle alarm albatross album alert allergy alligator allow
allowance almond alpaca ambulance amuse anchor anemia angry ankle anniversary annoy annoyed annoying anorak answer antacid anteater antelope antenna antibiotic anxiety anxious apologize
apparel appear appendix applaud apricot apron aquarium arcade architect argue armadillo armband armchair armpit arrange arrive arrogant arrow arthritis ashamed ashtray aspirin asthma
astronaut attach attack attempt attic attorney auctioneer author autograph avalanche avoid awake awful awkward awning baboon babysitter babysitting backache backpack backyard bacon badge
badger bagel baggy baguette bait bake baker bakery baklava balcony bald balloon ballpoint bandage bandana banister banker bankrupt barber bargain barista barley barn barracuda bartender
basement bashful basil basin basket bathe bathrobe bathtub batter battery bazaar beach beanie beans bear beard beautician beautiful beaver bedroom bedside bedspread bedtime beef beetle
beetroot beggar behave belch believe bell bellybutton belt bench bend beret bikini bingo birdcage birdhouse birthday biscuit bison bite bitter blackboard blackhead blacksmith bladder blame
bland blazer bleach bleed bleeding blender bless blindness blinds blink blister blizzard bloating blog blouse blueberry blueprint blunt blush boar boast bobcat bodice boil bonfire bonnet
bookcase bookkeeper bookmark bookshelf bookstore boomerang boot bored boredom boring borrow bossy bounce bouncer bouquet bowel bowtie boxers boyfriend bracelet braces brag brake bran brave
breadcrumbs breathe bribe bricklayer bride bridesmaid briefcase bright bring brioche brisket brittle broccoli brochure broker bronchitis brooch broom broth brow brownie browser bruise brush
bubble bucket buckle buffalo builder bulb bull bullfrog bully bump bumpy bungalow bunion bunk bunny burger burglar burglary burp burrito bury busboy busy butcher butler butter butterfly
buttermilk buttock buzz buzzard cabbage cabinet cake calculate calf calluses calm camel campfire campsite canary candle candlelight candlestick candy canker canoe canopy canteen cape caramel
caravan cardigan careful careless caretaker caribou carousel carp carpenter carpet carrot carry cartilage carwash cash cashew cashier casserole cast castle catalog catch caterpillar catfish
cauliflower ceiling celery cemetery centipede cereal chalk chameleon chandelier charcoal charger charming chase chat chatter chauffeur cheap cheat checkbook checkers checklist checkout
cheddar cheek cheekbone cheer cheerful cheese cheesecake cheetah chef chemist chess chest chew chewy chick chicken chickenpox chickpea chihuahua childhood childproof chili chills chilly
chimney chimp chin chipmunk chips chiropractor chives chocolate choke cholesterol choose chop chopsticks chore chores chowder chubby cicada cider cigar cigarette cinnamon clam clams clap
clavicle clean cleaner clerk clever climb cling clingy clipboard cloak cloakroom clog close closet clothesline cloudy clove clown clownfish clue clumsy coach coarse coaster coat cobbler cobra
cobweb cockatoo cockroach cocoa coconut coffeepot coffin colander cold coleslaw colic collar collect collie comb combine comedian comfort comforter commute commuter compass complain
compliment composer compost concussion conditioner condor confess confetti confuse congestion congratulate constipation contagious contain convince cook cookie cookware copy cord corduroy
coriander cork corkscrew corn cornbread cornflakes coroner corset costume cottage cotton couch cougar cough counselor count counter coupon courier coward cowboy coyote cozy crab cracker
cradle craftsman cramp cranberry crane cranky crash crawl crayon crazy cream creamy crease creek creepy crepe crib cricket crisp crispy crockery crocodile croissant crooked cross crossbow
crosswalk crossword crouton crowded crude cruel crumb crumble crunchy crush crust crutch crutches cuckoo cucumber cuff cufflink cumin cupboard cupcake curator curb curfew curious curl curler
curly curry curtain cushion custard custodian custody cute cuticle cutlery cutlet cycle cyst dachshund dalmatian damp dance dancer dandruff dangerous dare dark daughter daydream daylight
deadline deaf deafness decide decorate decorator deer dehydration delicious delightful deliver denim dense dentist dentures deny deodorant depart dermatologist describe deserve designer
dessert destroy detective diaper diarrhea diary dice dictionary dietitian dimple dinghy dingo dirty disagree disappear disappoint discover disguise dishcloth dishonest dishwasher dislike
diver divorce dizziness dizzy dollhouse dolphin domino donation donkey doodle doorbell doorknob doorman doormat dormouse dough doughnut dove download downstairs dowry doze drab drag dragon
dragonfly drain drainpipe drake drapes draw drawstring dream dress dresser dressing drift driftwood drill drink drip drive driver driveway drizzle drop drought drown drowsy drum drummer duck
dull dumbbell dummy dump dumpling dungarees dusk dustbin duster dustpan dusty duvet eager eagle earache eardrum earlobe earmuffs earn earphones earplugs earring earthworm earwax earwig easy
eczema editor eggplant elbow electrician elegant elevator embalmer embarrass embarrassed embarrassing emoji empty encourage engineer enjoy enormous enter envelope envious epilepsy eraser
errand errands escalator escape espresso estate estimate eviction examine excite excuse exercise exhausted exist expect expensive explain explode explore extinguisher eyebrow eyelash eyelid
faded fail faint fainting fairy fairytale falafel falcon fall fancy farewell farmer fasten fatigue faucet faulty fawn fearful feather feed feel feisty fence fennel ferret ferry fertilizer
feta fetch fever fiance fidget fierce fight fill fillet filthy finch find fingernail fingertip finish firefighter firefly fireplace firewood fireworks fisherman fist flabby flagpole flaky
flame flamingo flannel flap flashcard flashlight flask flat flatbread flawless flea flee fleece flick flimsy flipflops flirt flirting float floorboard floppy florist floss flounder flour
flowerpot fluffy flush flute foal fold folder follow fond fondue foolish footprint footstep footstool forbid forearm forehead foreman forget forgive fork fortune fountain foxhound fracture
fragile frail frame freaky freckle freckles freeze freezer fresh fridge friendly friendship fries frighten frightened frisbee frock frog frost frosting frosty frown frugal fudge funeral
funnel funny furious furnace fuse fussy fuzzy gadget gallstones gamble gander garage garbage gardener gargle garlic garment garter gash gasoline gather gaze gazebo gazelle gecko gelato
generous gentle geologist gerbil ghee gherkin ghost giddy gift gigantic giggle giggles ginger gingerbread giraffe girlfriend give glad glance glazier glide glitter gloomy glossy glow glue
gnat gnome goat goggles goldfish goldsmith golf goodbye goofy goose goosebumps gopher gorgeous gorilla gossip gout governess gown grab graceful graffiti grandchild granddaughter grandma
grandpa grandparent grandson granola grapefruit grapes grasshopper grateful grave gravel graveyard gravy graze greasy greedy greenhouse greet greeting greyhound grill grim grin grind grits
grizzly groan grocer grocery groin groom grouchy grouse grow growl grudge grumble grumpy guacamole guard guess guestbook guide guilty guitar gullible gums guppy gutter gynecologist haddock
hail hairbrush haircut hairdresser hairdryer hairpin hairspray hairstyle halibut hallway hamburger hammer hammock hamper hamster hamstring handbag handcuffs handkerchief handshake handsome
handwriting handy handyman hang hanger hangover happen happy hare haricot harmonica harsh hashtag hate haul hawk haystack hazelnut hazy headache headband headboard headlight headphones
headscarf heal healthy hear heartbeat heartburn heater heatwave heavy hedge hedgehog heel heels helicopter helmet help helpful helpless herbs hernia heron herring hiccup hiccups hide
highchair highlighter hike hinge hippo hire hitchhiker hoarse hobby hold hollow homely homepage homesick honest honeymoon hoodie hook hoop hope hopscotch horn hornet horoscope horrible
horsefly horseshoe hose hosiery hostess hostile hotdog housekeeper housewarming housework howl hubcap hula humble humid hummingbird hummus hunger hungry hunt hurry hurt husband hyena
hygienist hypothermia ibis icicle icing idle igloo ignorant ignore iguana illustrator imagine immature impatient impolite impotence impress improve inbox incense indigestion infection
inflammation ingrown injure insomnia inspector insult intercom intern interpreter interrupt intersection introduce investor invitation invite invoice iron irritate itching itchy jackal jacket
jackpot jackrabbit jaguar jail jalapeno janitor jawbone jealous jealousy jeans jelly jellyfish jerky jersey jetlag jeweler jigsaw jockey jogging join joiner joke jolly journalist joyful
joystick judge juggle juggler juice juicy jukebox jump jumper jumpsuit jumpy jungle junk junkyard kale kangaroo karaoke kayak kebab keep kennel kernel ketchup kettle keyboard keychain keyhole
kick kidnap kidnapper kidney kill kilt kimono kind kindergarten kingfisher kiss kitchen kite kitten knapsack knee kneecap kneel knickers knit knob knock knot know knuckle koala krill labrador
lace ladder ladle ladybug lamb lame lamp lampshade landlord landscaper lanky lantern lapel laptop lard lark laryngitis lasagna lash latch latte laugh laughter launch laundry lawn lawnmower
lawyer layover lazy leaflet lean leap learn lease leash leather leave lecturer leech leftovers leggings lemonade lemur lend lentils leopard leotard letter lettuce librarian lice license lick
licorice lifeguard lift lighter lighthouse like limb lime limousine limp linen lingerie lionfish lips lipstick lisp listen live lively lizard llama loafers lobster lock locksmith locust lodge
logger login lollipop lonely loner look loophole loose lose lotion lottery loud loudspeaker lounge lousy love lovely loyal luck lucky luggage lullaby lumberjack lump lumpy lunchbox lunchtime
lynx macaroni macaw maggot magician magnet magnifying magpie maid mailbox mailman make makeup mallard mammoth manager manatee manicurist mansion mantel maple marble mare margarine marinade
marker marlin marmalade marmot marriage marry marshmallow mascara mask mason masseuse matchbox matches mattress mayonnaise maze meadow mean measles meatball mechanic mediator meerkat
megaphone melon melt memo memorize mend menopause merchant meringue mermaid mess messy mice microwave midwife migraine mild milkshake mincemeat miner miniskirt minivan minnow mint mirror
miscarriage mischief miserable mishap miss mist mistletoe mitten moan moccasin mocha mock model modem moist molasses moldy mole mongoose monocle moody moose moped mortgage mosquito motel
mourn mousetrap moussaka mousse mouthwash move mover mower mozzarella mucus muddy mudguard muesli muffin mulch mule mumble mumps munch murky murmur mushroom mushy musician mussels mustard
nachos nail naive nanny napkin nasty naughty nausea navel neat necklace necktie nectarine needle needy neighbor neighborhood nephew nervous neurologist newborn newspaper newt nibble nice
nickname niece nightclub nightgown nightingale nightlight nightmare nightstand nimble nipple noisy noodle noodles nosebleed nostril nosy notary notebook notepad notice nougat nuggets numb
numbness nurse nursery nutcracker nutmeg nutritionist nylon oatmeal oats obedient obese obey occasion ocelot octopus offend offer officer ointment okra olive omelette onlooker open opinion
opossum optician orange orangutan orca orchard order oregano oriole orphan osprey ostrich otter ottoman outfit outgoing outlet overalls overcoat overcook overdraft overflow oversight
oversleep oyster pack paddle padlock pail painkiller paintbrush painter pajamas pale palm palpitations pamphlet pancake pancetta panda panic pant panther panties pantry pantyhose papaya
paperback paperclip paperweight paprika parachute parade parakeet paralegal paramedic parasol parcel park parka parking parmesan parrot parsley parsnip partridge pass passport password pasta
paste pastry pathologist patient patio patty pause pawnshop paycheck payday peach peacock peanut pear peas pebble pecan peck pedal pedestrian pediatrician peel peep peephole pegs pelican
pelvis pencil pendant penguin penknife penny pensioner pepper pepperoni perform perfume perky persuade pester pesto petal petticoat pharmacist pheasant phone photocopier photocopy
photographer physician physiotherapist pick pickle pickup picky picnic pier pigeon piggyback piglet pillar pillow pillowcase pilot pimple pinata pinch pineapple pinecone pinky pinwheel
piranha pirate pistachio pistol pita pitcher pizza placemat plaid plain plant plaque plasterer plate platypus playground playpen playroom plead pleasant please pleat pliers plug plumber plump
plunge plunger plywood pneumonia pocket pocketknife podcast point poke polecat policeman polish polite polka polyester pomegranate poncho pond pony ponytail poodle poop poor popcorn popsicle
porch porcupine pork porpoise porridge porter porthole posh possum postage postcard poster postman potato potholder pothole potpourri potter pour powder praise prank prawn pray prefer
pregnant prepare press pretend pretty pretzel prick prickly priest principal print professor programmer prom promise pronounce proofread protect proud prune psychiatrist psychologist puberty
publisher pudding puddle puffin pull pulley pullover pulse puma pumpkin pumpkins punch punish puny puppet puppeteer puppy purr purse push pushups puzzle pyjamas quail quaint quarrel queasy
quiche quick quicksand quiet quilt quince quirky quit quiz rabbit rabies raccoon race rack radiator radiologist radish raffle raft ragged railing rainbow raincoat rainy raisin rake ramen ramp
ranger rash raspberry rattle rattlesnake raven ravioli razor reach read realtor receipt receive receptionist reckless recliner recognize recommend redhead referee refrigerator refund refuse
regret reindeer relax reliable relish remember remind remote remove rent repair repeat reply reporter rescue rest restless retire return reunion revenge reward rhino rhubarb ribbon ribs rich
riddle ride ring ringtone ringworm rinse ripe risotto roadblock roadside roast robber robbery robe robin rocker roll roof roofer roommate rooster rope rosebud rosemary rotten rough router
rowboat rowdy rubble rucksack rude ruin ruler rumor runny runway rush rust rusty saffron sage sail sailor salad salamander salami salary salesman salesperson salmon salsa salty sandal sandbox
sandcastle sandpaper sandwich sardine sassy satin sauce saucer sauerkraut sausage save sawdust scab scaffold scale scallop scalp scar scare scarecrow scared scary sciatica scissors scold
scone scoop scooter scorpion scramble scrapbook scrape scratch scrawny scream screwdriver scribble scrub scrubber sculptor scurvy seagull seahorse seal seam seamstress seatbelt seaweed
secretary seek seesaw seizure selfie selfish sell send sensible sensitive separate sequin servant sesame settle sewing shabby shady shaggy shake shallot shallow shampoo share shark sharp
shave shawl shed sheep sheepdog sheets shelf shepherd sherbet sheriff shin shingles shiny shirt shiver shivering shocked shoebox shoelace shoelaces shoemaker shoot shop shortbread shortcut
shorts shotgun shoulder shout shove shovel show shower showoff shred shrew shrimp shrink shrug shut shutters sibling sidekick sidewalk sigh signpost silk silkworm silky silly sincere sing
singer sink sinkhole sinus sinusitis siren sirloin sister skate skateboard skeleton sketch skillet skinny skip skirt skunk skylight slacks slam slap sleep sleepover sleepy sleet sleeve
sleeveless sleigh slide slim slimy sling slingshot slip slipper slippery slogan sloppy sloth slow slug slurp slushy smack smart smartphone smash smell smelly smile smoke smooth smoothie smug
smuggle snack snail snake snap snatch sneak sneaker sneakers sneaky sneeze sneezing sniff snobby snooze snore snoring snorkel snorkeling snot snowball snowflake snowman snowplow snowstorm
snowy snug snuggle soak soap soapy soccer sock socket socks sofa soft soggy soldier solve somersault sorbet sore soulmate soup sour souvenir souvlaki spade spaghetti spam spanakopita spaniel
spank spark sparkle sparrow spasm spatula speak speedboat spell spend spice spicy spider spigot spiky spill spin spinach spine spit splash spleen splendid splinter splinters spoil spoiled
spoiler sponge spooky spoon spotless sprain spray sprinkle sprinkler squash squat squeak squeaky squeal squeeze squid squint squirrel stab stack stain staircase stairs stairway stale stallion
stamp staple stapler staples stare starfish starling start starve stay steak steal steep step stepfather stepmother stew stewardess stick stickers sticky stiff stiletto sting stingray stingy
stink stinky stir stitches stockbroker stocking stockings stomachache stomp stonemason stool stop stopwatch storeroom stork stormy storybook stout stove strange stranger strangle strap straw
strawberry streetlight stretch strict string strip stroke stroll stroller struggle stubble stubborn stubbornness stuffing stuffy stumble stump stuntman stupid sturdy stutter stye stylish
suburb suck suede suffer sugar suggest suit suitor sulky sunbathing sunburn sunburnt sundae sundial sunflower sunglasses sunny sunrise sunscreen sunset sunshine sunstroke superb supervisor
supply suppose surfboard surgeon surname surprise surrender surveyor suspenders swallow swallowtail swamp swap swat swear sweat sweatpants sweatshirt sweaty sweep sweet swelling swift swim
swimmer swimsuit swimwear swing switch swollen swordfish syrup tablecloth tablespoon tablet tacky taco tadpole tadpoles tahini tailor talk talkative tall tambourine tame tangerine tangy
tantrum tapioca tapir tarantula tart taste tasteless tasty tattoo taxi teach teacher teacup teammate teapot tear teardrop tease teaspoon teaspoons technician teddy tedious teenager telephone
telescope teller temple tenant tender tense tent teriyaki termite terrible terrier terrified tetanus thank thankful thaw therapist thermos thermostat thick thief thigh thimble thin think
thirsty thoughtful thoughtless thread throat throw thumb thumbtack thunder thyme tiara tick ticket tickle tidy tiger tight tightrope tights tile timid tinnitus tinsel tiny tiptoe tired
tiredness tiresome tissue toad toast toaster toddler toenail toffee tofu toilet tomato tombstone tongs tongue tonsillitis tonsils toolbox toothache toothbrush toothpaste toothpick topsoil
torch tortilla tortoise toucan touch tough towel towelling toybox tractor trade trailer train trampoline translator trap trapdoor trash trashcan travel tray tread treadmill treasure treasurer
treat treehouse tremble tremor trendy trick tricky tricycle trifle trim trip triplets trolley trombone trophy trot trousers trout trowel trucker truffle trumpet trunk trust tshirt tuck
tugboat tumble tuna tunic turkey turmeric turnip turnstile turtle turtleneck tutor tuxedo tweed tweezers twig twin twine twinkle twins twist type typewriter typist tzatziki ugly ukulele ulcer
umbrella umpire uncle underpants undershirt undertaker underwear undress unfasten unhappy unicorn unicycle uniform unite unlock unlucky unpack untidy untie upholsterer upload upset upstairs
urge urine useful useless username usher vacuum vague vain valet vampire vandalism vane vanilla vanish varnish vase veal veil vein velcro velvet vendor ventriloquist veranda vertigo vest
veterinarian vinegar violin viper visit visitor vivid vole volleyball vomit vomiting voucher vulture waffles wagon wail waist waistcoat wait waiter waitress wake walk walkway wallaby wallet
wallpaper walnuts walrus wand wander want warbler warden wardrobe warehouse warm warn warranty warthog wary wasabi wash washbasin washcloth washer wasp waste wastebasket wasteful watch
watchdog watchmaker watercress waterfall watermelon watery wave wavy weak weakness wealthy wear weary weasel weave webcam wedding wedge weeds weekday weekend weep weevil weigh weird welcome
welder whale wheelbarrow wheelchair wheeze wheezing whine whip whiplash whipped whippet whirl whirr whisk whisker whisper whistle whittle wicked wide widow widower wiggly wild wildcat
windmill windowsill windpipe windscreen windshield windy wink wipe wise wish wishbone witch witty wizard wobbly wolf wolverine wombat wonder wonderful woodchuck woodpecker woodpile woodworker
wool work workbench workbook workout workshop worm worried worry worthless wrap wreath wreck wren wrench wrestle wriggle wring wrinkle wrinkled wrist wristband wristwatch write writer
xylophone yacht yank yardstick yarn yawn yawning yearbook yeast yell yelp yodel yoga yogurt yolk yummy zany zebra zest zipline zipper zookeeper zoom zucchini

advil airbnb airtag asana barre bibimbap bluetooth boba bourbon brie brunch bumble burrata chai chatbot chatgpt churros creatine crossfit discord doner duolingo emoji espresso falafel fitbit framer gluten gnocchi
grindr gyros halloumi harissa hashtag hummus instagram keto kettlebell kimchi kindle klarna kombucha latte llama macaron martini matcha monzo mozzarella naan netflix ozempic padel paella patreon peloton pickleball
pilates podcast ramen revolut risotto robinhood samosa selfie shawarma shein siri skyscanner smartphone smartwatch spotify strava sushi tamale temu tequila tiktok tiramisu tofu treadmill twitch vegan venmo vimeo wifi
`.trim().split(/\s+/).map(stem));
