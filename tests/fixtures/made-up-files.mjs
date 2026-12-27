// More made-up files: instructions, minutes, house rules, letters, programmes of trips. After each one the questions that people ask about it: [question, words of the right answer], with '' when the file does not say. Nothing here is a real house, school, firm or person.
export const FILES = [
  { name: 'washer', text: `# Washing machine Lavella 8: instructions

## Before the first wash

Remove the four transport bolts at the back with the spanner and keep them for a later move. Run the Cotton 60 programme once without laundry.

## Programmes

Programme · Temperature · Load · Time
Cotton · 60 °C · 8 kg · 2 h 40 min
Easy care · 40 °C · 4 kg · 1 h 50 min
Wool · 30 °C · 2 kg · 45 min
Quick · 30 °C · 3 kg · 15 min

## Cleaning

Clean the filter every two months. Open the flap at the bottom right, put a flat dish under it, and turn the cap to the left until the water has run out. Take the filter out, rinse it under the tap and screw it back in.

Wipe the door seal dry after every wash and leave the door open, or it will start to smell.

## When something goes wrong

If the display shows E18, the machine does not drain: clean the filter and check that the hose is not bent. If it shows E17, no water comes in: open the tap. If the door does not open, wait two minutes after the end of the programme.

The machine wanders about during the spin when it does not stand level. Turn the feet until it no longer rocks.

## Service

Our service line is 210 555 0148, on working days from 9:00 to 17:00. Have the model number ready, which is inside the door. The guarantee is 24 months from the day you bought it. It does not cover damage by limescale.
`,
  questions: [
    ['how do i clean the filter', 'Open the flap'], ['how often should i clean the filter', 'every two months'], ['what does E18 mean', 'does not drain'], ['error e17', 'no water comes in'], ['how long is the quick programme', '15 min'], ['how much laundry can i put in for wool', '2 kg'],
    ['what temperature is easy care', '40 °C'], ['the machine moves around', 'Turn the feet'], ['the door is stuck', 'wait two minutes'], ['it smells', 'Wipe the door seal'], ['how long is the guarantee', '24 months'], ['where is the model number', 'inside the door'],
    ['what is not covered by the guarantee', 'limescale'], ['what do i do before the first wash', 'transport bolts'], ['when can i call the service', '9:00 to 17:00'], ['can i wash shoes', ''], ['how much does it weigh', ''],
  ] },
  { name: 'minutes', text: `# Minutes of the residents' meeting, 14 May 2027

Present: Anna Weller, Tom Brandt, Miriam Osei, Paul Lindqvist (chair). Excused: Greta Holm.

1. Roof. The offers of two firms were compared. The meeting chose Dachbau Nord for €18,400 with four votes to none. Work starts on 2 August and takes about three weeks.

2. Bicycle room. Miriam Osei will ask the locksmith for a new lock by 30 May. Old bicycles without a name tag will be removed on 1 July.

3. Heating. The boiler is from 1998. Tom Brandt gathers offers for a heat pump until the next meeting.

4. Finances. The reserve stands at €41,250. The monthly charge goes up from €180 to €195 from January.

5. Other business. The summer party is on 19 June in the courtyard. Everybody brings something to eat.

The next meeting is on 10 September at 19:00 in the community room. Minutes taken by Anna Weller.
`,
  questions: [
    ['who was at the meeting', 'Anna Weller, Tom Brandt'], ['who was absent', 'Greta Holm'], ['who is the chair', 'Paul Lindqvist'], ['which firm repairs the roof', 'Dachbau Nord'], ['how much does the roof cost', '18,400'], ['when does the work on the roof start', '2 August'],
    ['how long will the roof work take', 'three weeks'], ['who asks the locksmith', 'Miriam Osei'], ['what happens to old bicycles', 'removed on 1 July'], ['what does tom have to do', 'offers for a heat pump'], ['how old is the boiler', '1998'], ['how much money is in the reserve', '41,250'],
    ['what is the new monthly charge', '195'], ['when is the party', '19 June'], ['when is the next meeting', '10 September'], ['where is the next meeting', 'community room'], ['who wrote the minutes', 'Anna Weller'], ['what was decided about the lift', ''],
  ] },
  { name: 'handbook', text: `# Handbook for employees of Fernlea Garden Centres

## Working hours

The working week has 38.5 hours. Core time is from 10:00 to 15:00. Overtime must be agreed with your manager beforehand and is made up with time off.

## Holidays and sick leave

You have 28 days of holiday a year. Up to five days can be carried over, but only until 31 March. Ask for holidays at least four weeks before.

If you are ill, call your manager before 9:00 on the first day. From the third day we need a doctor's note.

## Working from home

Office staff may work from home up to two days a week after the trial period of six months. Staff in the shops cannot.

## Conduct

Phones stay in the locker while you serve customers. Smoking is allowed only behind the greenhouse. Presents from suppliers worth more than €25 have to be reported.

## Discounts

Employees get 20% off everything except plants on offer. Family members get 10%.

## Leaving

After the trial period the notice is six weeks to the end of a month. Hand in your keys, the uniform and the staff card on the last day.
`,
  questions: [
    ['how many days of holiday do i get', '28 days'], ['can i carry over holidays', 'five days'], ['until when can i use old holidays', '31 March'], ['what do i do when i am sick', 'call your manager before 9:00'], ['when do i need a doctor\'s note', 'third day'], ['can i work from home', 'two days a week'],
    ['can shop staff work from home', 'cannot'], ['is overtime paid', 'time off'], ['how many hours do i work a week', '38.5'], ['am i allowed to use my phone', 'locker'], ['where can i smoke', 'behind the greenhouse'], ['may i accept gifts', '€25'],
    ['what discount do i get', '20%'], ['does my family get a discount', '10%'], ['how long is the trial period', 'six months'], ['what do i return when i leave', 'keys, the uniform'], ['how long is my notice', 'six weeks'], ['is there a canteen', ''],
  ] },
  { name: 'trip', text: `# Your trip to Lisbon

Travellers: 2 adults, 1 child. Booking reference: QX7LMP.

## Thursday 11 March

Flight TP 1187 leaves Athens at 06:55 from terminal B and lands at 10:20. Be at the airport two hours before. A driver with a sign waits at the exit.

You stay at Casa do Jardim, Rua das Flores 44. Check-in is from 15:00; you can leave your bags before that.

## Friday 12 March

A walk through Alfama with a guide, three hours. The meeting point is the fountain in front of the cathedral at 9:30. Wear shoes for steep streets. Lunch is not included.

## Saturday 13 March

Day trip to Sintra by train. The tickets for the palace are for 11:00 and cannot be changed.

## Sunday 14 March

Check-out until 11:00. Flight TP 1190 leaves at 17:40.

## Good to know

Each traveller may take one bag of 23 kg and one of 8 kg. The trip can be cancelled free of charge until 10 February; after that half of the price is kept. In an emergency call +351 555 010 022 at any time. The city tax of €4 per person and night is paid at the hotel.
`,
  questions: [
    ['when does our flight leave', '06:55'], ['when do we land', '10:20'], ['what is the booking reference', 'QX7LMP'], ['where do we stay', 'Casa do Jardim'], ['when can we check in', '15:00'], ['when is check-out', '11:00'],
    ['when do we fly back', '17:40'], ['how much luggage can i take', '23 kg'], ['is lunch included', 'not included'], ['where do we meet the guide', 'fountain'], ['can the palace tickets be changed', 'cannot be changed'], ['how do we get to sintra', 'train'],
    ['until when can i cancel', '10 February'], ['how much is the city tax', '€4'], ['which terminal', 'terminal B'], ['how many travellers', '2 adults'], ['how do we get from the airport to the hotel', 'driver'], ['is breakfast included', ''],
  ] },
  { name: 'insurance', text: `# Home insurance "Hearth": the main points

We insure your furniture and belongings up to €60,000 against fire, water from pipes, storm, hail and burglary.

Not insured are floods from rivers, damage by pets, and money over €1,000. Bicycles are insured only when they are locked in the building.

You pay the first €150 of every claim yourself. The yearly price is €138; if you pay by the month it costs €12.

Tell us about any damage within seven days. After a burglary also call the police at once and send us a list of what was taken.

The contract runs for one year and goes on for another when nobody cancels it three months before the end. We may also cancel after a claim, with one month's notice.

If you move, the insurance covers both homes for two months. Tell us your new address before you move.
`,
  questions: [
    ['what is insured', 'fire, water'], ['what is not insured', 'floods'], ['is my bike covered', 'locked in the building'], ['is damage by my dog covered', 'damage by pets'], ['what is the excess', '€150'], ['how much is it per month', '€12'],
    ['how much does it cost a year', '€138'], ['how soon must i report damage', 'seven days'], ['what do i do after a burglary', 'call the police'], ['how do i cancel', 'three months before'], ['am i covered when i move', 'both homes'], ['can you cancel my contract', 'after a claim'],
    ['how much am i insured for', '60,000'], ['does it cover earthquakes', ''],
  ] },
  { name: 'kanon', text: `# Κανονισμός πολυκατοικίας, οδός Ανέμων 12

Ώρες κοινής ησυχίας: το χειμώνα 15:30 έως 17:30 και 22:00 έως 7:30, το καλοκαίρι 15:00 έως 17:30 και 23:00 έως 7:00.

Τα κοινόχρηστα πληρώνονται ως τις 10 κάθε μήνα στον διαχειριστή, τον κύριο Παπαστάθη στον τρίτο όροφο. Όποιος καθυστερεί πάνω από δύο μήνες πληρώνει προσαύξηση 3%.

Ο ανελκυστήρας σηκώνει έως 320 κιλά. Παιδιά κάτω των 12 ετών δεν τον χρησιμοποιούν μόνα τους.

Τα σκουπίδια κατεβαίνουν μετά τις 20:00. Τα χαρτόκουτα πρέπει να διπλώνονται πριν μπουν στον μπλε κάδο.

Επιτρέπονται σκύλοι και γάτες, έως δύο ανά διαμέρισμα. Στους κοινόχρηστους χώρους τα σκυλιά είναι πάντα με λουρί.

Στην ταράτσα απλώνουν ρούχα όλοι με σειρά: ο πρώτος όροφος Δευτέρα, ο δεύτερος Τρίτη, ο τρίτος Τετάρτη. Το κλειδί είναι στον πίνακα της εισόδου. Απαγορεύεται το ψήσιμο στην ταράτσα.

Για εργασίες με θόρυβο χρειάζεται ειδοποίηση δύο ημέρες πριν.
`,
  questions: [
    ['ποιες είναι οι ώρες κοινής ησυχίας', '15:30'], ['πότε πληρώνω τα κοινόχρηστα', '10 κάθε μήνα'], ['ποιος είναι ο διαχειριστής', 'Παπαστάθη'], ['σε ποιον όροφο μένει ο διαχειριστής', 'τρίτο όροφο'], ['τι γίνεται αν καθυστερήσω τα κοινόχρηστα', '3%'], ['πόσα κιλά σηκώνει το ασανσέρ', '320'],
    ['πότε κατεβάζω τα σκουπίδια', '20:00'], ['επιτρέπονται σκύλοι', 'έως δύο'], ['μπορώ να έχω γάτα', 'γάτες'], ['ποια μέρα απλώνει ο δεύτερος όροφος', 'Τρίτη'], ['πού είναι το κλειδί της ταράτσας', 'πίνακα'], ['μπορώ να ψήσω στην ταράτσα', 'Απαγορεύεται'],
    ['μπορεί το παιδί μου να μπει μόνο του στο ασανσέρ', '12 ετών'], ['θέλω να κάνω ανακαίνιση', 'δύο ημέρες πριν'], ['υπάρχει πάρκινγκ', ''],
  ] },
  { name: 'seminar', text: `# Σεμινάριο κεραμικής για αρχάριους

Το σεμινάριο έχει οκτώ μαθήματα, κάθε Τετάρτη από 18:00 έως 20:30, και ξεκινά στις 3 Φεβρουαρίου 2027.

Το κόστος είναι 160 ευρώ και περιλαμβάνει πηλό, εργαλεία και ένα ψήσιμο. Τα επιπλέον ψησίματα κοστίζουν 6 ευρώ το κομμάτι. Για φοιτητές και ανέργους η τιμή είναι 120 ευρώ.

Δεν χρειάζεται να ξέρετε τίποτα από πριν. Φέρτε μια ποδιά και μια πετσέτα.

Το εργαστήριο βρίσκεται στην οδό Κεραμέων 5, στο υπόγειο, δύο λεπτά από το μετρό Κεραμεικός.

Διδάσκει η Μυρτώ Αλεξίου. Κάθε τμήμα έχει έως δέκα άτομα.

Για την εγγραφή στέλνετε το όνομά σας στο info@pilos.example και δίνετε προκαταβολή 50 ευρώ. Αν ακυρώσετε έως μία εβδομάδα πριν, την παίρνετε πίσω. Αν χάσετε ένα μάθημα, το αναπληρώνετε στο τμήμα της Παρασκευής.
`,
  questions: [
    ['πότε ξεκινά το σεμινάριο', '3 Φεβρουαρίου'], ['πόσα μαθήματα έχει', 'οκτώ'], ['τι ώρα είναι τα μαθήματα', '18:00'], ['πόσο κοστίζει', '160'], ['τι περιλαμβάνει η τιμή', 'πηλό'], ['υπάρχει έκπτωση για φοιτητές', '120'],
    ['τι να φέρω μαζί', 'ποδιά'], ['χρειάζεται εμπειρία', 'Δεν χρειάζεται'], ['πού γίνεται', 'Κεραμέων 5'], ['ποιος διδάσκει', 'Μυρτώ Αλεξίου'], ['πόσα άτομα είναι στο τμήμα', 'δέκα'], ['πώς γράφομαι', 'στέλνετε το όνομά'],
    ['πόση είναι η προκαταβολή', '50'], ['παίρνω πίσω την προκαταβολή αν ακυρώσω', 'μία εβδομάδα'], ['τι γίνεται αν χάσω μάθημα', 'Παρασκευής'], ['έχει πάρκινγκ', ''],
  ] },
  { name: 'camp', text: `# Summer camp Pinewood: information for parents

The camp runs from 5 to 16 July for children from 7 to 13. We meet on the first day at 8:30 at the bus stop in front of the town hall and are back on the last day at about 17:00.

## What to pack

A sleeping bag, two towels, a torch, a rain jacket and closed shoes. Write the name of your child on everything. Leave tablets and game consoles at home.

## Phones

Children hand their phones in on arrival and get them for half an hour every evening after dinner.

## Food

There are four meals a day. Tell us about allergies by 20 June. Sweets are kept by the counsellors.

## Health

A nurse is on the site day and night. Medicines go to the nurse in a bag with the name and the dose. If your child has a fever for more than a day, we ask you to fetch them.

## Money

The camp costs €420, for brothers and sisters €380 each. A deposit of €100 is due with the registration and the rest by 15 June. Pocket money of up to €30 is enough.

## Reaching us

The camp office answers on 0555 014 220 between 10:00 and 12:00. In an emergency call the head of the camp, Ingrid Solano, on 0555 014 221.
`,
  questions: [
    ['when does the camp start', '5 to 16 July'], ['where do we meet', 'bus stop'], ['what time do they come back', '17:00'], ['what should my son bring', 'sleeping bag'], ['can she bring her tablet', 'at home'], ['when can kids use their phone', 'every evening after dinner'],
    ['how many meals', 'four meals'], ['my daughter is allergic to nuts', '20 June'], ['are sweets allowed', 'counsellors'], ['is there a doctor', 'nurse'], ['what happens if my child gets sick', 'fetch them'], ['who gives him his medicine', 'nurse'],
    ['how much does it cost for siblings', '€380'], ['when do i have to pay the rest', '15 June'], ['how much spending money', '€30'], ['who runs the camp', 'Ingrid Solano'], ['what is the emergency number', '014 221'], ['when can i call the office', '10:00 and 12:00'],
    ['how old must children be', '7 to 13'], ['is there a swimming pool', ''],
  ] },
  { name: 'assembly', text: `# Πρακτικά γενικής συνέλευσης, 21 Μαρτίου 2027

Παρόντες: Δ. Μαυρίδης, Ε. Χατζή, Κ. Λιόλιος, Σ. Βέργου. Απόντες: Ν. Τσάκας.

Θέμα 1: Θέρμανση. Η συνέλευση αποφάσισε να αλλάξει ο λέβητας. Επιλέχθηκε η εταιρεία Θερμοτεχνική με προσφορά 6.200 ευρώ. Οι εργασίες ξεκινούν στις 10 Μαΐου.

Θέμα 2: Καθαριότητα. Η κυρία Χατζή θα ζητήσει νέες προσφορές από τρία συνεργεία μέχρι τις 15 Απριλίου.

Θέμα 3: Αποθεματικό. Στο ταμείο υπάρχουν 3.480 ευρώ. Τα κοινόχρηστα αυξάνονται κατά 5 ευρώ τον μήνα από τον Ιούνιο.

Θέμα 4: Ποδήλατα. Όσα ποδήλατα δεν έχουν όνομα θα απομακρυνθούν στις 30 Απριλίου.

Η επόμενη συνέλευση θα γίνει στις 12 Οκτωβρίου στις 20:00 στο υπόγειο. Τα πρακτικά κράτησε η Σ. Βέργου.
`,
  questions: [
    ['ποιοι ήταν στη συνέλευση', 'Μαυρίδης'], ['ποιος έλειπε', 'Τσάκας'], ['ποια εταιρεία θα αλλάξει τον λέβητα', 'Θερμοτεχνική'], ['πόσο θα κοστίσει ο λέβητας', '6.200'], ['πότε αρχίζουν οι εργασίες', '10 Μαΐου'], ['τι πρέπει να κάνει η κυρία Χατζή', 'νέες προσφορές'],
    ['πόσα λεφτά έχει το ταμείο', '3.480'], ['πόσο ανεβαίνουν τα κοινόχρηστα', '5 ευρώ'], ['τι θα γίνει με τα ποδήλατα', 'απομακρυνθούν'], ['πότε είναι η επόμενη συνέλευση', '12 Οκτωβρίου'], ['πού θα γίνει η επόμενη συνέλευση', 'υπόγειο'], ['ποιος έγραψε τα πρακτικά', 'Βέργου'],
    ['τι αποφασίστηκε για τη θέρμανση', 'λέβητας'], ['τι αποφασίστηκε για το ασανσέρ', ''],
  ] },
  { name: 'dehumidifier', text: `# Οδηγίες χρήσης αφυγραντήρα Θέτις 12

Τοποθετήστε τη συσκευή τουλάχιστον 20 εκατοστά από τον τοίχο. Μετά τη μεταφορά αφήστε την όρθια για δύο ώρες πριν τη βάλετε στην πρίζα.

## Λειτουργία

Πατήστε το κουμπί έναρξης για δύο δευτερόλεπτα. Με τα βελάκια διαλέγετε την υγρασία που θέλετε, από 40% έως 70%. Για ύπνο πατήστε το φεγγάρι: η συσκευή δουλεύει πιο ήσυχα.

## Δοχείο νερού

Το δοχείο χωράει 3 λίτρα. Όταν γεμίσει, ανάβει κόκκινο φως και η συσκευή σταματά. Τραβήξτε το δοχείο προς τα έξω, αδειάστε το και βάλτε το πάλι στη θέση του. Για συνεχή αποστράγγιση συνδέστε λάστιχο στην πίσω πλευρά.

## Καθαρισμός

Το φίλτρο καθαρίζεται κάθε δύο εβδομάδες. Βγάλτε το από πίσω, πλύντε το με χλιαρό νερό και αφήστε το να στεγνώσει στη σκιά. Μη χρησιμοποιείτε οινόπνευμα.

## Προβλήματα

Αν η συσκευή δεν ανάβει, ελέγξτε αν το δοχείο είναι καλά στη θέση του. Αν μαζεύει λίγο νερό, η θερμοκρασία του δωματίου είναι κάτω από 15 βαθμούς. Αν κάνει δυνατό θόρυβο, βάλτε τη σε επίπεδο δάπεδο.

Η εγγύηση ισχύει δύο χρόνια από την αγορά. Κέντρο εξυπηρέτησης: 210 555 0177.
`,
  questions: [
    ['πού να το βάλω', '20 εκατοστά'], ['πώς ανάβει', 'κουμπί έναρξης'], ['πώς το κάνω πιο ήσυχο τη νύχτα', 'φεγγάρι'], ['πόσο νερό χωράει', '3 λίτρα'], ['τι σημαίνει το κόκκινο φως', 'Όταν γεμίσει'], ['πώς αδειάζω το δοχείο', 'Τραβήξτε'],
    ['πώς καθαρίζω το φίλτρο', 'χλιαρό νερό'], ['κάθε πότε καθαρίζω το φίλτρο', 'δύο εβδομάδες'], ['μπορώ να το καθαρίσω με οινόπνευμα', 'Μη χρησιμοποιείτε'], ['δεν ανάβει', 'δοχείο είναι καλά'], ['κάνει θόρυβο', 'επίπεδο δάπεδο'], ['γιατί μαζεύει λίγο νερό', '15 βαθμούς'],
    ['πόσο είναι η εγγύηση', 'δύο χρόνια'], ['τηλέφωνο για επισκευή', '210 555 0177'], ['πόσο ρεύμα καίει', ''],
  ] },
  { name: 'gym', text: `# House rules of the Harbour Street gym

We are open from Monday to Friday from 6:30 to 22:00, on Saturday and Sunday from 9:00 to 18:00. The last entry is half an hour before closing.

Bring a towel and put it on the machines. Shoes that were worn outside are not allowed on the training floor. Lockers are free; put your own lock on one and empty it before you go home, or we open it overnight.

Put weights back when you are done. Do not drop them. Filming other members is forbidden.

Guests may train with a member for €8 a day. People under 16 train only together with a parent.

Classes are booked in the app from seven days before. Whoever does not turn up twice in a month cannot book for a week. You can cancel a class until two hours before it starts.

You can pause your membership for up to three months a year, for example when you are injured. Members can terminate at the end of each month with 14 days' notice by email to desk@harbourgym.example.

If you lose your card, a new one costs €10.
`,
  questions: [
    ['when are you open on sunday', '9:00 to 18:00'], ['what time do you close on weekdays', '22:00'], ['what do i need to bring', 'towel'], ['can i wear my street shoes', 'not allowed'], ['do i need my own lock', 'your own lock'], ['can i leave my things in the locker overnight', 'empty it before'],
    ['can i take videos', 'forbidden'], ['can i bring a friend', '€8'], ['can my 14 year old come', 'parent'], ['how early can i book a class', 'seven days'], ['what if i miss a class', 'cannot book'], ['until when can i cancel a class', 'two hours before'],
    ['i broke my leg, can i stop paying', 'pause'], ['how do i quit', '14 days'], ['i lost my card', '€10'], ['do you have a sauna', ''],
  ] },
  { name: 'wedding', text: `# Our wedding: everything you need to know

Lena and Marius are getting married on Saturday 4 September 2027.

14:00 Ceremony at the registry office, Lindenplatz 3
15:30 Coffee and cake in the garden of the Alte Mühle
18:30 Dinner
21:00 Dancing until the last guest leaves

The Alte Mühle is six kilometres outside the town. A bus leaves the registry office at 15:00 and goes back at midnight and at 2:00. There are 20 parking spaces.

We have kept rooms at the Hotel Krone until 1 July under the word "Mühle". A double room is €95 with breakfast.

Please tell us by 15 June whether you are coming, and whether you eat meat, fish or neither. Write to party@lenamarius.example.

We have everything we need at home. If you want to give us something, we are saving for a trip to Norway.

Children are very welcome. There is a room with toys and somebody who looks after them until 22:00. Wear whatever you like, only not heels, because we are on grass.

Speeches: please talk to Jonas first, 0555 019 334.
`,
  questions: [
    ['who is getting married', 'Lena and Marius'], ['when is the wedding', '4 September'], ['where is the ceremony', 'Lindenplatz 3'], ['what time is dinner', '18:30'], ['how do i get to the party', 'bus'], ['when does the last bus leave', '2:00'],
    ['is there parking', '20 parking'], ['where can i sleep', 'Hotel Krone'], ['how much is a room', '€95'], ['until when do i have to answer', '15 June'], ['i am vegetarian', 'neither'], ['what gift should i bring', 'Norway'],
    ['can i bring my kids', 'very welcome'], ['is there a babysitter', 'looks after them'], ['what should i wear', 'not heels'], ['i want to give a speech', 'Jonas'], ['is there live music', ''],
  ] },
  { name: 'travel insurance', text: `# Ταξιδιωτική ασφάλιση «Πυξίδα»: τι να ξέρετε

Η ασφάλιση ισχύει για ταξίδια έως 60 ημέρες σε όλο τον κόσμο, εκτός από χώρες για τις οποίες υπάρχει ταξιδιωτική οδηγία.

Καλύπτουμε έξοδα γιατρού και νοσοκομείου έως 300.000 ευρώ και βαλίτσες που χάθηκαν έως 1.500 ευρώ. Δεν καλύπτονται ατυχήματα σε αγώνες, ασθένειες που υπήρχαν πριν από το ταξίδι και μετρητά.

Σε κάθε ζημιά πληρώνετε εσείς τα πρώτα 80 ευρώ.

Αν αρρωστήσετε στο ταξίδι, καλέστε πρώτα το +30 210 555 0190, όλο το εικοσιτετράωρο. Κρατήστε όλες τις αποδείξεις και στείλτε τις μέσα σε 30 ημέρες από την επιστροφή.

Αν ακυρώσετε το ταξίδι για σοβαρό λόγο, επιστρέφουμε έως 2.000 ευρώ. Χρειαζόμαστε χαρτί από τον γιατρό.

Το ασφάλιστρο είναι 24 ευρώ για μία εβδομάδα και 39 ευρώ για δύο. Τα παιδιά έως 6 ετών ασφαλίζονται δωρεάν με έναν γονέα.
`,
  questions: [
    ['για πόσες μέρες ισχύει', '60 ημέρες'], ['σε ποιες χώρες ισχύει', 'όλο τον κόσμο'], ['τι δεν καλύπτεται', 'αγώνες'], ['έχασα τη βαλίτσα μου', '1.500'], ['πόσα πληρώνω εγώ σε ζημιά', '80 ευρώ'], ['τι κάνω αν αρρωστήσω', 'καλέστε'],
    ['μέχρι πότε στέλνω τις αποδείξεις', '30 ημέρες'], ['αν ακυρώσω το ταξίδι παίρνω λεφτά πίσω', '2.000'], ['τι χαρτιά χρειάζονται για ακύρωση', 'γιατρό'], ['πόσο κάνει για δύο εβδομάδες', '39'], ['πληρώνουν τα παιδιά', 'δωρεάν'], ['καλύπτει μετρητά', 'μετρητά'],
    ['καλύπτει τροχαίο με νοικιασμένο αυτοκίνητο', ''],
  ] },
  { name: 'school', text: `# Class 5b: the trip to the Wendel caves

Dear parents, on Tuesday 18 May class 5b visits the Wendel caves.

We leave at 8:15 from the school gate and will be back around 15:45. Please be on time, because the coach cannot wait.

It is only 9 degrees in the caves, even in summer. The children need a warm jumper and shoes with a good grip. Pack a lunch and something to drink, but no glass bottles.

The trip costs €17, which covers the coach and the entrance. Please give the money in an envelope to Mr Aldous by 11 May. If the price is a problem for you, speak to us in confidence.

Two parents can come along. Whoever would like to should write to office@wendelschool.example.

A child who gets travel sick should sit at the front; tell us beforehand. Pupils without a signed form stay at school and join class 5a.

Kind regards, R. Aldous and T. Fenwick
`,
  questions: [
    ['when is the trip', '18 May'], ['what time do we have to be there', '8:15'], ['when are they back', '15:45'], ['what do the kids have to wear', 'jumper'], ['do they get lunch', 'Pack a lunch'], ['how much is it', '€17'],
    ['who gets the money', 'Mr Aldous'], ['until when do i pay', '11 May'], ['i cannot afford it', 'in confidence'], ['can i come with them', 'Two parents'], ['my son gets sick on the bus', 'at the front'], ['what if i forget to sign the form', 'stay at school'],
    ['how cold is it in the caves', '9 degrees'], ['is it wheelchair accessible', ''],
  ] },
  { name: 'flat', text: `# Welcome to the flat on Quay Street 9

The key is in the grey box beside the door. The code is 7315. Put it back when you go.

## Internet

Network: Quay9guest. Password: sailboat-41.

## Kitchen

The hob switches itself off after ten minutes without a pot. The dishwasher tablets are under the sink. Please do not put the wooden boards in the dishwasher.

## Heating and water

Turn the wheel on the radiator to 3. Hot water takes about a minute to arrive.

## Rubbish

Paper goes into the blue bin, glass into the container at the corner, everything else into the black one. The bins are in the yard.

## Quiet

After 22:00 no music on the balcony, please. The neighbours have a baby.

## Going home

Please leave by 10:30. Take the sheets off the beds, start the dishwasher and shut all windows. You can leave luggage at the kiosk downstairs for €3.

## If something happens

Call Henrike on 0555 013 662. If the power goes off, the fuse box is behind the mirror in the hall. The nearest hospital is ten minutes away by taxi.
`,
  questions: [
    ['where is the key', 'grey box'], ['what is the code', '7315'], ['wifi password', 'sailboat-41'], ['the hob turned off by itself', 'ten minutes'], ['where are the dishwasher tablets', 'under the sink'], ['how do i turn on the heating', 'radiator'],
    ['there is no hot water', 'about a minute'], ['where do i throw glass', 'at the corner'], ['can we have a party on the balcony', 'no music'], ['when do i have to check out', '10:30'], ['what do i do before i leave', 'Take the sheets off'], ['can i leave my bags somewhere', 'kiosk'],
    ['who do i call if there is a problem', '0555 013 662'], ['the lights went out', 'fuse box'], ['where is the nearest hospital', 'ten minutes away'], ['is there a washing machine', ''],
  ] },
  { name: 'meeting', text: `# Notes from the project meeting "New website", 3 March

There: Priya, Malte, Joanna. Not there: Teo (on holiday until 9 March).

Decisions
- We go live on 2 June instead of 5 May.
- The shop comes later, in autumn at the earliest.
- Photos are bought from an agency, up to €900.

To do
- Priya writes the texts for the start page by 20 March.
- Malte sets up the test server this week.
- Joanna asks three customers for a quote.
- Teo checks the privacy notice as soon as he is back.

Open questions
- Who answers messages from the contact form?
- Do we need the page in French?

Next call: Monday 16 March, 10:00.
`,
  questions: [
    ['who was there', 'Priya, Malte, Joanna'], ['who was missing', 'Teo'], ['when do we go live', '2 June'], ['when does the shop come', 'autumn'], ['how much can we spend on photos', '€900'], ['what does priya have to do', 'texts'],
    ['what is malte doing', 'test server'], ['who asks the customers', 'Joanna'], ['when is teo back', '9 March'], ['when is the next call', '16 March'], ['what is still open', 'contact form'], ['who pays for the hosting', ''],
  ] },
  { name: 'syrup', text: `# Σιρόπι Θυμόλ για τον βήχα: τι να προσέχετε

Το σιρόπι δίνεται σε παιδιά από 2 ετών και σε ενήλικες.

Παιδιά 2 έως 6 ετών παίρνουν 5 ml τρεις φορές την ημέρα, παιδιά 6 έως 12 ετών 10 ml και ενήλικες 15 ml. Κουνήστε το μπουκάλι πριν από κάθε δόση. Μπορείτε να το πάρετε με ή χωρίς φαγητό.

Μην το παίρνετε αν είστε αλλεργικοί στο θυμάρι. Στην εγκυμοσύνη ρωτήστε πρώτα τον γιατρό σας. Περιέχει ζάχαρη, πράγμα που πρέπει να ξέρουν όσοι έχουν διαβήτη.

Σπάνια προκαλεί ελαφρύ πονόκοιλο. Αν ο βήχας δεν περάσει σε μία εβδομάδα, πηγαίνετε σε γιατρό.

Αν ξεχάσετε μια δόση, μην πάρετε διπλή την επόμενη φορά.

Φυλάσσεται κάτω από τους 25 βαθμούς, μακριά από παιδιά. Μόλις ανοιχτεί, κρατάει τρεις μήνες. Δεν μπαίνει στο ψυγείο.
`,
  questions: [
    ['από ποια ηλικία δίνεται', '2 ετών'], ['πόσο δίνω σε παιδί 8 χρονών', '10 ml'], ['πόσες φορές την ημέρα', 'τρεις φορές την ημέρα'], ['πόσο παίρνει ένας μεγάλος', '15 ml'], ['πριν ή μετά το φαγητό', 'με ή χωρίς φαγητό'], ['είμαι έγκυος', 'ρωτήστε πρώτα'],
    ['έχω διαβήτη', 'ζάχαρη'], ['τι παρενέργειες έχει', 'πονόκοιλο'], ['ξέχασα μια δόση', 'μην πάρετε διπλή'], ['ο βήχας δεν περνάει', 'πηγαίνετε σε γιατρό'], ['πόσο κρατάει ανοιχτό', 'τρεις μήνες'], ['μπαίνει στο ψυγείο', 'Δεν μπαίνει'],
    ['πού το φυλάω', '25 βαθμούς'], ['μπορώ να οδηγήσω', ''],
  ] },
  { name: 'excursion', text: `# Πρόγραμμα εκδρομής στα Ζαγόρια, 9 έως 11 Απριλίου

Παρασκευή: αναχώρηση στις 7:00 από την πλατεία Ηρώων. Στάση για καφέ στα μισά του δρόμου. Άφιξη στο Κάτω Πεδινό γύρω στις 14:00.

Σάββατο: πεζοπορία στη χαράδρα, περίπου έξι ώρες. Χρειάζονται μποτάκια και δύο λίτρα νερό ο καθένας. Όποιος δεν θέλει να περπατήσει μένει στο χωριό με τη Δανάη.

Κυριακή: επίσκεψη στα γεφύρια και μεσημεριανό σε ταβέρνα. Επιστροφή στην πόλη κατά τις 21:00.

Η τιμή είναι 145 ευρώ το άτομο σε δίκλινο και 175 σε μονόκλινο. Περιλαμβάνονται το πούλμαν, δύο διανυκτερεύσεις και το πρωινό. Τα γεύματα τα πληρώνει ο καθένας μόνος του.

Για να κλείσετε θέση δίνετε 50 ευρώ στον Λευτέρη ως τις 20 Μαρτίου. Οι θέσεις είναι 38. Αν βρέχει πολύ, αλλάζουμε τη διαδρομή αλλά η εκδρομή γίνεται.

Σκύλους δεν μπορούμε να πάρουμε στο πούλμαν.
`,
  questions: [
    ['πότε φεύγουμε', '7:00'], ['από πού φεύγουμε', 'πλατεία Ηρώων'], ['τι ώρα φτάνουμε', '14:00'], ['πόση ώρα είναι η πεζοπορία', 'έξι ώρες'], ['τι χρειάζομαι για την πεζοπορία', 'μποτάκια'], ['δεν θέλω να περπατήσω', 'μένει στο χωριό'],
    ['πόσο κοστίζει το μονόκλινο', '175'], ['τι περιλαμβάνεται', 'πούλμαν'], ['είναι μέσα το φαγητό', 'ο καθένας μόνος'], ['πώς κλείνω θέση', '50 ευρώ'], ['μέχρι πότε δηλώνω', '20 Μαρτίου'], ['πόσες θέσεις υπάρχουν', '38'],
    ['τι γίνεται αν βρέχει', 'αλλάζουμε τη διαδρομή'], ['μπορώ να φέρω τον σκύλο μου', 'Σκύλους δεν'], ['πότε γυρνάμε', '21:00'], ['έχει πισίνα το ξενοδοχείο', ''],
  ] },
  { name: 'car sharing', text: `# Car sharing with Rondo: how it works

You need a driving licence that you have held for at least one year, and you must be 21 or older.

Book a car in the app up to 30 days ahead. It costs €4 an hour and €0.28 per kilometre; fuel is included. The cheapest daily rate is €39.

Fill up when the tank is less than a quarter full. The fuel card is in the glove box, and its PIN is in the app.

Bring the car back to the same parking space. If you run late, extend the booking before it ends; otherwise you pay €12 for every half hour that you started.

You can cancel for nothing until 24 hours before. Later you pay half.

In an accident call the police first and then us on 0800 555 0144. You pay at most €500 yourself. Smoking in the cars costs €60, and animals travel only in a box.

Your partner may drive too, but has to be registered with us.
`,
  questions: [
    ['how old do i have to be', '21'], ['how much is an hour', '€4'], ['do i pay for petrol', 'included'], ['how much is it per day', '€39'], ['where is the fuel card', 'glove box'], ['when do i have to fill up', 'quarter'],
    ['where do i return the car', 'same parking space'], ['i will be late', 'extend the booking'], ['can i cancel for free', '24 hours before'], ['what do i do after an accident', 'call the police'], ['how much do i pay if i crash', '€500'], ['can i take my dog', 'only in a box'],
    ['can my wife drive', 'registered'], ['how far ahead can i book', '30 days'], ['is there a child seat', ''],
  ] },
  { name: 'garden', text: `# Allotment association Elder Lane: rules for tenants

A plot costs €96 a year, payable by 31 January. New tenants also leave a deposit of €50, which they get back when they hand over a tidy plot.

Water runs from 1 April to 31 October. Fill your cans at the pump; hoses are only for the vegetable beds and not between 11:00 and 17:00.

Sheds may be up to 6 square metres. Ask the committee before you build. Trees must stay under three metres.

Everybody works six hours a year for the community. Whoever cannot help pays €12 per hour.

Fires are allowed only on the first Saturday of the month. Keep dogs on a lead. Drones are banned.

The gate is locked at 21:00. Every tenant has one key; a spare one costs €15.

If you want to give up your plot, write to the committee by 30 September. The plot then ends on 31 December.

Chairperson is Odile Brankov. She is at the hut every Thursday from 17:00 to 18:00.
`,
  questions: [
    ['how much is a plot', '€96'], ['when do i have to pay', '31 January'], ['do i get the deposit back', 'get back'], ['when is the water turned off', '31 October'], ['can i use a hose', 'only for the vegetable beds'], ['how big can my shed be', '6 square metres'],
    ['how tall can a tree be', 'three metres'], ['do i have to help', 'six hours'], ['what if i have no time to help', '€12'], ['when can i make a fire', 'first Saturday'], ['can i bring my dog', 'on a lead'], ['can i fly a drone', 'banned'],
    ['i lost my key', '€15'], ['when is the gate closed', '21:00'], ['how do i give up my plot', 'write to the committee'], ['who is the boss', 'Odile Brankov'], ['when can i talk to the chairperson', 'every Thursday'], ['may i keep chickens', ''],
  ] },
  { name: 'mirna', text: `# Mirna P40 printer: quick guide

## Setting up

Take off all the orange tape. Plug it in and press the power button for two seconds. Install the app Mirna Go and follow its steps to join your wifi.

## Paper

The tray holds 150 sheets. Put the paper in with the print side down. Photo paper goes into the slot at the back, one sheet at a time.

## Ink

One set of cartridges lasts for about 300 pages. When the drop symbol blinks, a cartridge is nearly empty. Open the front, press the old cartridge down until it clicks, and pull it out.

## Troubles

Paper jam: switch the printer off, open the back cover and pull the sheet out slowly. Streaks on the page: run "Clean heads" in the app. If it prints nothing at all, check that the app shows it as online.

## Copying and scanning

Put the page face down on the glass and press Copy. Scans land in the folder Mirna on your phone.

The printer goes to sleep after five minutes. It needs 14 watts when it prints. Guarantee: three years. Help: 0555 018 440 or help@mirna.example.
`,
  questions: [
    ['how do i connect it to the wifi', 'Mirna Go'], ['how many sheets fit in the tray', '150'], ['which way do i put the paper in', 'print side down'], ['where does photo paper go', 'slot at the back'], ['how long does the ink last', '300 pages'], ['why is the drop blinking', 'nearly empty'],
    ['how do i change the cartridge', 'press the old cartridge'], ['the paper is stuck', 'open the back cover'], ['there are stripes on the page', 'Clean heads'], ['it does not print', 'online'], ['how do i make a copy', 'face down'], ['where do i find my scans', 'folder Mirna'],
    ['how much power does it use', '14 watts'], ['how long is the guarantee', 'three years'], ['who can help me', '018 440'], ['can it print on both sides', ''],
  ] },
  { name: 'cat', text: `# Μετά τη στείρωση της γάτας σας

Η γάτα μπορεί να είναι ζαλισμένη έως το βράδυ. Κρατήστε τη σε ένα ήσυχο, ζεστό δωμάτιο και μην την αφήσετε να πηδάει ψηλά.

Νερό δίνετε μετά από τρεις ώρες, λίγη τροφή το βράδυ. Από την επόμενη μέρα τρώει κανονικά.

Το κολάρο το φοράει δέκα ημέρες, ακόμη κι αν δεν της αρέσει. Τα ράμματα βγαίνουν στις δέκα ημέρες, χωρίς ραντεβού, κάθε πρωί εκτός Τετάρτης.

Το παυσίπονο δίνεται μία φορά την ημέρα για τρεις ημέρες, μαζί με το φαγητό. Ποτέ μη δίνετε παρακεταμόλη: είναι δηλητήριο για τις γάτες.

Λίγο κοκκίνισμα είναι φυσιολογικό. Τηλεφωνήστε μας αν η πληγή τρέχει, αν η γάτα δεν φάει για 24 ώρες ή αν κάνει εμετό. Ιατρείο: 2310 555 018. Νύχτα και αργίες: 2310 555 019.

Έξω βγαίνει ξανά όταν βγουν τα ράμματα. Μπάνιο όχι πριν περάσουν δύο εβδομάδες.
`,
  questions: [
    ['πότε μπορεί να φάει', 'το βράδυ'], ['πότε της δίνω νερό', 'τρεις ώρες'], ['πόσες μέρες φοράει το κολάρο', 'δέκα ημέρες'], ['πότε βγαίνουν τα ράμματα', 'δέκα ημέρες'], ['χρειάζεται ραντεβού για τα ράμματα', 'χωρίς ραντεβού'], ['κάθε πότε δίνω το παυσίπονο', 'μία φορά την ημέρα'],
    ['μπορώ να της δώσω ντεπόν', 'παρακεταμόλη'], ['είναι κόκκινη η πληγή', 'φυσιολογικό'], ['έκανε εμετό', 'Τηλεφωνήστε'], ['ποιο τηλέφωνο παίρνω τη νύχτα', '2310 555 019'], ['πότε μπορεί να βγει έξω', 'όταν βγουν τα ράμματα'], ['πότε κάνει μπάνιο', 'δύο εβδομάδες'],
    ['πόσο κόστισε η επέμβαση', ''],
  ] },
  { name: 'letter', text: `Municipal waterworks of Harrowmere

Dear customer,

we are replacing the water meters in your street. Our fitter comes to you on Wednesday 14 April between 8:00 and 12:00. The work takes about 20 minutes and costs you nothing.

Somebody has to be at home. Please clear the space around the meter in the cellar. While the fitter works, the water is off.

If the day does not suit you, call 0555 011 300 by 9 April or choose another day on www.harrowmere-water.example.

The fitter carries a card with a photo. Never let anybody in without it. We never ask for money at the door.

The new meter sends its reading by radio once a month, so nobody has to come to read it any more. The old meter stays with us; its last reading goes on your next bill in May.

Yours faithfully,
Petra Nyholm, customer service
`,
  questions: [
    ['who is writing', 'Petra Nyholm'], ['when does the fitter come', '14 April'], ['how long does it take', '20 minutes'], ['what does it cost', 'nothing'], ['do i have to be there', 'at home'], ['i have no time that day', '0555 011 300'],
    ['until when can i change the date', '9 April'], ['how do i know the fitter is real', 'card with a photo'], ['is the water off', 'the water is off'], ['what do i have to prepare', 'clear the space'], ['where do i see the last reading', 'next bill'], ['why are they coming', 'replacing the water meters'],
    ['will my rent go up', ''],
  ] },
  { name: 'hostel', text: `# Ξενώνας «Η Λεύκα»: πληροφορίες για επισκέπτες

Η υποδοχή λειτουργεί από τις 8:00 έως τις 23:00. Αν φτάσετε αργότερα, ο κωδικός της πόρτας είναι 2604 και το κλειδί σας περιμένει στο ράφι.

Τα δωμάτια είναι έτοιμα από τις 15:00. Την ημέρα που φεύγετε, αφήνετε το δωμάτιο ως τις 11:00.

Πρωινό σερβίρουμε από τις 7:30 έως τις 10:00 στην αυλή. Αν δεν τρώτε γλουτένη, πείτε το μας από την προηγούμενη.

Το πάρκινγκ πίσω από το κτίριο είναι δωρεάν. Ποδήλατα νοικιάζουμε με 12 ευρώ τη μέρα.

Για την παραλία παίρνετε το λεωφορείο 5 από την πλατεία. Περνάει κάθε μισή ώρα. Με τα πόδια είναι σαράντα λεπτά.

Το δωμάτιο το πληρώνετε στην άφιξη, με κάρτα ή μετρητά. Ακυρώνετε χωρίς χρέωση ως δύο ημέρες πριν. Για μικρά κατοικίδια ζητάμε 8 ευρώ τη βραδιά.

Πετσέτες αλλάζουμε κάθε τρεις μέρες. Για πλυντήριο ρωτήστε στην υποδοχή. Το ίντερνετ λέγεται Lefka και κωδικός είναι το kalimera5.
`,
  questions: [
    ['τι ώρα ανοίγει η υποδοχή', '8:00'], ['θα φτάσω τα μεσάνυχτα', '2604'], ['από τι ώρα μπορώ να μπω στο δωμάτιο', '15:00'], ['τι ώρα πρέπει να φύγω', '11:00'], ['τι ώρα έχει πρωινό', '7:30'], ['έχω δυσανεξία στη γλουτένη', 'προηγούμενη'],
    ['πόσο κοστίζει το πάρκινγκ', 'δωρεάν'], ['πόσο κάνει να νοικιάσω ποδήλατο', '12 ευρώ'], ['πώς πάω στην παραλία', 'λεωφορείο 5'], ['κάθε πότε περνάει το λεωφορείο', 'κάθε μισή ώρα'], ['πώς μπορώ να πληρώσω', 'κάρτα ή μετρητά'], ['μπορώ να φέρω τη γάτα μου', '8 ευρώ'],
    ['ποιος είναι ο κωδικός του wifi', 'kalimera5'], ['πού μπορώ να πλύνω ρούχα', 'ρωτήστε στην υποδοχή'], ['έχετε πισίνα', ''],
  ] },
];
