// Made-up documents, each with questions and what the answer has to name. An empty answer means that the document does not say it.
export const DOCUMENTS = [
  { name: "lease", text: `# Lease agreement
This agreement is made on 1 March 2026 between the Landlord and the Tenant.
## Term
The lease begins on 1 April 2026 and ends on 31 March 2028. The Tenant may extend it once for twelve (12) months by writing to the Landlord no later than 60 days before the end.
## Rent
The rent is €850 per month and is due on the 5th of each month. If the rent is more than ten (10) days late, a fee of 2% of the rent is added. The rent rises once a year by the consumer price index, but by no more than 3%.
## Deposit
The Tenant pays a deposit of €1,700 before moving in. The Landlord returns it within 30 days after the keys are handed back, less the cost of repairs.
## Use of the flat
The Tenant must not smoke in the flat. Pets are not allowed without the written consent of the Landlord. No more than 4 people may live in the flat. The Tenant must keep the flat clean and report any damage at once.
## Notice
Either party may end the agreement early with three months' written notice. The Landlord may enter the flat only after 24 hours' notice, except in an emergency.
## Contact
Questions go to the property manager: phone +30 210 000 0000, email office@example.com. The office is open from 09:00 to 17:00, Monday to Friday.
`, questions: [
    ["How much is the rent?", "€850"],
    ["When is the rent due?", "5th"],
    ["How long is the notice period?", "three months"],
    ["When does the lease end?", "31 March 2028"],
    ["When does the lease start?", "1 April 2026"],
    ["How much is the deposit?", "€1,700"],
    ["When do I get my deposit back?", "30 days"],
    ["How many people can live in the flat?", "4 people"],
    ["What is the phone number?", "+30 210 000 0000"],
    ["How do I contact the property manager?", "+30 210 000 0000"],
    ["What time does the office open?", "09:00 to 17:00"],
    ["What happens if the rent is late?", ""],
    ["How much can the rent go up?", "3%"],
    ["How much notice must the landlord give before entering?", "24 hours"],
    ["Can I have a dog?", "Pets are not allowed"],
    ["Can I smoke in the flat?", "must not smoke"],
    ["Can I paint the walls?", ""],
    ["May the landlord enter the flat?", "may enter"],
    ["Can I extend the lease?", "may extend"],
    ["how long can i extend the lease", "twelve (12) months"],
    ["What is the late fee?", "2%"],
    ["How much is the parking?", ""],
  ] },
  { name: "terms", text: `# Όροι αγοράς
Οι όροι ισχύουν από την 1η Ιανουαρίου 2026.
## Παραγγελίες και πληρωμή
Πληρώνετε με κάρτα ή με αντικαταβολή. Η αντικαταβολή έχει επιπλέον χρέωση 2,50 €. Για παραγγελίες άνω των 500 ευρώ δεχόμαστε έως 6 άτοκες δόσεις.
## Αποστολή
Η παράδοση γίνεται σε 2 έως 4 εργάσιμες ημέρες. Τα μεταφορικά κοστίζουν 3,90 € και είναι δωρεάν για παραγγελίες πάνω από 50 €. Στα νησιά η παράδοση μπορεί να πάρει ως και 7 εργάσιμες ημέρες.
## Επιστροφές
Μπορείτε να επιστρέψετε ένα προϊόν μέσα σε 14 ημέρες από την παραλαβή. Τα χρήματα επιστρέφονται σε 10 εργάσιμες ημέρες. Δεν γίνονται δεκτά προϊόντα που έχουν χρησιμοποιηθεί. Ο πελάτης πρέπει να κρατήσει την απόδειξη.
## Εγγύηση
Όλες οι συσκευές έχουν εγγύηση δύο ετών. Οι μπαταρίες έχουν εγγύηση 6 μηνών.
## Επικοινωνία
Τηλέφωνο 2310 000000, email help@example.gr. Το κατάστημα είναι ανοιχτό Δευτέρα με Παρασκευή 09:00-21:00 και Σάββατο 10:00-15:00.
`, questions: [
    ["Πόσες μέρες έχω για επιστροφή;", "14 ημέρες"],
    ["Πόσο κοστίζουν τα μεταφορικά;", "3,90 €"],
    ["Σε πόσες μέρες θα έρθει η παραγγελία;", "2 έως 4 εργάσιμες ημέρες"],
    ["Πότε θα πάρω τα χρήματά μου πίσω;", "10 εργάσιμες ημέρες"],
    ["Πόσο διαρκεί η εγγύηση;", "δύο ετών"],
    ["Πόση εγγύηση έχουν οι μπαταρίες;", "6 μηνών"],
    ["Ποιο είναι το τηλέφωνο;", "2310 000000"],
    ["τι ώρα ανοίγει το κατάστημα;", "09:00-21:00"],
    ["Μπορώ να επιστρέψω κάτι που έχω χρησιμοποιήσει;", "Δεν γίνονται δεκτά"],
    ["Πρέπει να κρατήσω την απόδειξη;", "πρέπει να κρατήσει"],
    ["Πόσες δόσεις μπορώ να κάνω;", "6 άτοκες δόσεις"],
    ["Πόσο κοστίζει η αντικαταβολή;", "2,50 €"],
    ["πόσο κάνει η παράδοση στα νησιά", "7 εργάσιμες ημέρες"],
    ["email;", "help@example.gr"],
    ["πόσο κάνει το πλυντήριο;", ""],
    ["Από πότε ισχύουν οι όροι;", "1η Ιανουαρίου 2026"],
    ["ποιο είναι το μέλι του καταστήματος", ""],
  ] },
  { name: "manual", text: `# Oven manual
## Before first use
Heat the empty oven to 250 °C for 30 minutes before you use it for the first time. Open a window, because it may smell.
## Baking
Bake bread at 220 °C for 35 to 40 minutes. Bake a cake at 180 °C for about 50 minutes. Do not open the door in the first 20 minutes.
## Cleaning
Clean the seal once a month with warm water. Never use steel wool. The cleaning programme takes 2 hours and reaches 470 °C.
## Technical data
The oven weighs 34 kg. It is 59.5 cm wide and 60 cm high. It holds 71 litres. Power: 3,500 W at 230 V.
## Guarantee
The guarantee lasts 2 years from the day of purchase, and 10 years for the motor. Keep the receipt.
## Service
Call 800 000 0000 between 8 am and 6 pm.
`, questions: [
    ["What temperature for bread?", "220 °C"],
    ["How long do I bake a cake?", "50 minutes"],
    ["How heavy is the oven?", "34 kg"],
    ["How long is the guarantee?", "2 years"],
    ["How long is the guarantee for the motor?", "10 years"],
    ["How often should I clean the seal?", "once a month"],
    ["How wide is it?", "59.5 cm"],
    ["How many litres does it hold?", "71 litres"],
    ["How hot does the cleaning programme get?", "470 °C"],
    ["how long does cleaning take", "2 hours"],
    ["Can I open the door while baking?", "Do not open"],
    ["Can I use steel wool?", "Never use"],
    ["How many watts?", "3,500 W"],
    ["Which number do I call for service?", "800 000 0000"],
    ["How long do I heat it the first time?", "30 minutes"],
  ] },
  { name: "hotel", text: `# Guest information
## Arrival and departure
Check-in starts at 15:00 and check-out is by 11:00. A late check-out until 14:00 costs \$30. Reception is open 24 hours a day.
## Breakfast
Breakfast is served from 7:00 to 10:30 in the garden room. It costs \$18 for adults and is free for children under 6.
## Pool and gym
The pool closes at 21:00. Children under 12 must be with an adult. Glass is forbidden at the pool. The water is kept at 28 °C.
## Parking
Parking costs \$25 per night. The garage is 2.10 m high.
## Wifi
Connect to the network Guest. The password is on your key card. The speed is 100 Mbps.
## Cancellation
You can cancel free of charge until 48 hours before arrival. After that we charge the first night.
## Taxi
The airport is 32 km away. A taxi costs about \$45 and takes 40 minutes. Call reception on extension 9 or +1 212 555 0100.
`, questions: [
    ["When is check-in?", "15:00"],
    ["What time do I have to check out?", "11:00"],
    ["How much is breakfast?", "$18"],
    ["When is breakfast?", "7:00 to 10:30"],
    ["What time does the pool close?", "21:00"],
    ["How much does parking cost?", "$25"],
    ["How long before can I cancel for free?", "48 hours"],
    ["How far is the airport?", "32 km"],
    ["How much is a taxi to the airport?", "$45"],
    ["How high is the garage?", "2.10 m"],
    ["How warm is the pool?", "28 °C"],
    ["How fast is the wifi?", "100 Mbps"],
    ["What is the phone number of reception?", "+1 212 555 0100"],
    ["How much does late checkout cost?", "$30"],
    ["How much is a massage?", ""],
    ["Is there a sauna?", ""],
    ["Can I take a glass to the pool?", "forbidden"],
    ["Can I bring my dog?", ""],
    ["Can my child use the pool alone?", "must be with an adult"],
  ] },
  { name: "job", text: `# Σύμβαση εργασίας
Η σύμβαση αρχίζει στις 15 Σεπτεμβρίου 2026 και είναι αορίστου χρόνου.
## Αμοιβή
Οι μηνιαίες μικτές αποδοχές είναι 1.450 ευρώ και καταβάλλονται την τελευταία ημέρα κάθε μήνα.
## Ωράριο
Το ωράριο είναι 09:00-17:00, πέντε ημέρες την εβδομάδα. Οι υπερωρίες αμείβονται με προσαύξηση 40%. Το διάλειμμα είναι 30 λεπτά.
## Άδεια
Η ετήσια άδεια είναι 20 εργάσιμες ημέρες. Μετά από δύο χρόνια γίνεται 22 ημέρες. Η άδεια ζητείται τουλάχιστον 15 ημέρες πριν.
## Δοκιμαστική περίοδος
Η δοκιμαστική περίοδος διαρκεί έξι μήνες.
## Τηλεργασία
Επιτρέπεται τηλεργασία έως 2 ημέρες την εβδομάδα. Απαγορεύεται η χρήση δημόσιου Wi-Fi για εταιρικά αρχεία.
## Λύση
Κάθε πλευρά μπορεί να λύσει τη σύμβαση με προειδοποίηση ενός μηνός.
`, questions: [
    ["Πόσος είναι ο μισθός;", "1.450 ευρώ"],
    ["Πότε αρχίζει η σύμβαση;", "15 Σεπτεμβρίου 2026"],
    ["Πόσες μέρες άδεια έχω;", "20 εργάσιμες ημέρες"],
    ["Πόσο διαρκεί η δοκιμαστική περίοδος;", "έξι μήνες"],
    ["Τι ώρα πιάνω δουλειά;", "09:00-17:00"],
    ["Πόσο είναι το διάλειμμα;", "30 λεπτά"],
    ["Πόσο πληρώνονται οι υπερωρίες;", "40%"],
    ["Πότε πληρώνομαι;", "τελευταία"],
    ["Πόσες μέρες τηλεργασία δικαιούμαι;", "2 ημέρες"],
    ["Πόσο πριν πρέπει να ζητήσω άδεια;", "15 ημέρες"],
    ["Τι προειδοποίηση χρειάζεται για να φύγω;", "ενός μηνός"],
    ["Πόσο είναι το μπόνους;", ""],
    ["Μπορώ να δουλέψω από το σπίτι;", "Επιτρέπεται"],
    ["Επιτρέπεται το δημόσιο wifi;", "Απαγορεύεται"],
  ] },
  { name: "school", text: `# Trip to the science museum
Dear parents, on Thursday 14 May 2026 our class visits the science museum.
The bus leaves at 8:15 am from the school gate and is back at about 4:30 pm.
The trip costs £12 per child. Please pay by 30 April. Families who need help with the cost can speak to the office.
Children need a packed lunch, a water bottle and a coat. They may bring up to £5 for the shop. Phones must stay at home.
We need five parents to come with us. Write to trips@example.org or call 020 7946 0000.
`, questions: [
    ["When is the trip?", "14 May 2026"],
    ["What time does the bus leave?", "8:15 am"],
    ["When are they back?", "4:30 pm"],
    ["How much does it cost?", "£12"],
    ["When do I have to pay?", "30 April"],
    ["How much pocket money can they bring?", "£5"],
    ["How many parents do you need?", "five parents"],
    ["Who do I email?", "trips@example.org"],
    ["How long is the bus ride?", ""],
    ["Can they bring a phone?", "must stay"],
    ["Do I have to pay for the shop?", ""],
  ] },
  { name: "insure", text: `# Travel insurance, short guide
## What is covered
Medical costs abroad are covered up to €5 million. Lost luggage is covered up to €1,500, and a single item up to €300. If your flight is more than 6 hours late, you get €100.
## What is not covered
Injuries from climbing are not covered. Trips longer than 90 days are not covered.
## Excess
You pay the first €75 of each claim yourself.
## Claims
Report a theft to the police within 24 hours. Send your claim within 30 days after you are home. We answer within two weeks.
## Price
A policy for a week in Europe costs €24. A discount of 10% applies to families.
`, questions: [
    ["How much is covered for lost luggage?", "€1,500"],
    ["How much do I get if my flight is late?", "€100"],
    ["How long do I have to send a claim?", "30 days"],
    ["When must I tell the police about a theft?", "24 hours"],
    ["What is the excess?", "€75"],
    ["How much does a policy cost?", "€24"],
    ["Is there a family discount?", "10%"],
    ["How long can my trip be?", "90 days"],
    ["How fast do you answer?", "two weeks"],
    ["What about a stolen phone?", ""],
    ["How much is covered for medical costs?", "€5 million"],
  ] },
  { name: "gym", text: `# Κανονισμός γυμναστηρίου
## Συνδρομές
Η μηνιαία συνδρομή κοστίζει 39 € και η ετήσια 360 €. Φοιτητές και άνεργοι έχουν έκπτωση 20%. Η εγγραφή είναι δωρεάν τον Σεπτέμβριο.
## Πάγωμα
Μπορείτε να παγώσετε την ετήσια συνδρομή έως 30 ημέρες τον χρόνο. Η αίτηση γίνεται 5 ημέρες πριν.
## Ωράριο
Δευτέρα έως Παρασκευή 07:00 με 23:00, Σάββατο 09:00 με 20:00. Την Κυριακή είμαστε κλειστά.
## Κανόνες
Η πετσέτα είναι υποχρεωτική. Απαγορεύεται η φωτογράφιση στα αποδυτήρια. Παιδιά κάτω των 16 ετών πρέπει να συνοδεύονται από γονέα. Το ντουλάπι αδειάζει κάθε βράδυ.
## Ακύρωση
Η ακύρωση γίνεται γραπτώς, τουλάχιστον έναν μήνα πριν από τη λήξη. Αν ακυρώσετε μέσα σε 14 ημέρες από την εγγραφή, παίρνετε πίσω όλα τα χρήματα.
## Στοιχεία
Γραμματεία: 2310 111111, grammateia@example.gr.
`, questions: [
    ["Πόσο κοστίζει η ετήσια συνδρομή;", "360 €"],
    ["Πόσο κάνει ο μήνας;", "39 €"],
    ["Τι έκπτωση έχουν οι φοιτητές;", "20%"],
    ["Πόσες μέρες μπορώ να παγώσω τη συνδρομή;", "30 ημέρες"],
    ["Τι ώρα ανοίγετε το Σάββατο;", "09:00 με 20:00"],
    ["Τι ώρα κλείνετε τις καθημερινές;", "07:00 με 23:00"],
    ["Μπορώ να βγάλω φωτογραφίες;", "Απαγορεύεται"],
    ["Πρέπει να έχω πετσέτα;", "υποχρεωτική"],
    ["Μέχρι πότε μπορώ να ακυρώσω;", "έναν μήνα"],
    ["Σε πόσες μέρες παίρνω πίσω τα χρήματα;", "14 ημέρες"],
    ["Ποιο είναι το τηλέφωνο της γραμματείας;", "2310 111111"],
    ["Ποιο είναι το email;", "grammateia@example.gr"],
    ["Πόσο κοστίζει η σάουνα;", ""],
    ["Από πόσων χρονών μπορώ να έρθω;", "16 ετών"],
  ] },
  { name: "plan", text: `# Mobile plan, terms
1. The plan costs \$25 a month and includes 20 GB of data, unlimited calls and 500 text messages.
2. When the data is used up, the speed falls to 1 Mbps until the next month begins.
3. The contract runs for 24 months. It renews for 12 months unless you cancel at least 90 days before it ends.
4. If you leave early, you pay a fee of \$150.
5. Bills are sent on the 3rd of each month and are due within 14 days. A late payment costs \$7.
6. Data in other countries costs \$5 a day. It has to be switched on in the app.
7. You may keep your old number. You must not resell the service.
8. A lost phone can be blocked at any time on 555 010 0199. A new SIM card costs \$10 and arrives in 2 to 3 days.
`, questions: [
    ["How much is the plan?", "$25"],
    ["How much data do I get?", "20 GB"],
    ["How many text messages are included?", "500 text messages"],
    ["How fast is it after the data is used up?", "1 Mbps"],
    ["How long is the contract?", "24 months"],
    ["How long before the end do I have to cancel?", "90 days"],
    ["How much does it cost to leave early?", "$150"],
    ["When are the bills due?", "14 days"],
    ["When are bills sent?", "3rd"],
    ["What is the late fee?", "$7"],
    ["How much does data abroad cost?", "$5"],
    ["Can I keep my number?", "may keep"],
    ["Can I resell it?", "must not resell"],
    ["Who do I call when I lose my phone?", "555 010 0199"],
    ["How long does a new SIM take?", "2 to 3 days"],
    ["How much is a new SIM card?", "$10"],
    ["How much is insurance?", ""],
  ] },
  { name: "bread", text: `# Country bread
Makes 2 loaves. Preparation takes 30 minutes, the dough rests for 12 hours in the fridge.
You need 1 kg of flour, 700 ml of water, 20 g of salt and 5 g of dry yeast.
Mix everything for 10 minutes. The water should have 24 °C.
Shape the loaves and let them rise for one hour at room temperature.
Bake at 230 °C for 20 minutes with the lid on, then for 25 minutes at 210 °C without it. Never cut the bread while it is hot.
It keeps for 4 days in a cloth, or three months in the freezer.
`, questions: [
    ["How long does the dough rest?", "12 hours"],
    ["How much flour do I need?", "1 kg"],
    ["How much salt?", "20 g"],
    ["How much water?", "700 ml"],
    ["What temperature should the water have?", "24 °C"],
    ["How long do I mix it?", "10 minutes"],
    ["How hot is the oven?", "230 °C"],
    ["How long does the bread keep?", "4 days"],
    ["How long can I freeze it?", "three months"],
    ["How many loaves does it make?", "2 loaves"],
    ["Can I cut it while it is hot?", "Never cut"],
    ["How much sugar?", ""],
  ] },
  { name: "rental", text: `# Car rental conditions
## Driver
The driver must be at least 23 years old and have held a licence for two years. Drivers under 25 pay a surcharge of €12 per day.
## Deposit and payment
A deposit of €400 is blocked on the credit card. It is released within 7 working days after the car is returned. We do not accept cash.
## Fuel and distance
The car is handed over with a full tank and must be returned full. If it is not, we charge the missing fuel plus €25. The price includes 200 km a day, each further kilometre costs €0.18.
## Return
Return the car by 10:00 on the last day. After a delay of more than 59 minutes one more day is charged. The office at the airport is open from 6 am to midnight.
## Use
Smoking in the car is not allowed. You may cross the border only with our written permission. The car must not be taken on a ferry.
## Accident
Call the police and then us at +30 2810 222222. Send the report within 48 hours.
`, questions: [
    ["How old do I have to be?", "23 years"],
    ["How much is the deposit?", "€400"],
    ["When do I get the deposit back?", "7 working days"],
    ["How many kilometres are included?", "200 k"],
    ["How much does an extra kilometre cost?", "€0.18"],
    ["What time do I have to return the car?", "10:00"],
    ["When is the office open?", "6 am to midnight"],
    ["Can I smoke in the car?", "not allowed"],
    ["Can I take the car on a ferry?", "must not"],
    ["Can I pay with cash?", "do not accept cash"],
    ["How much do young drivers pay extra?", "€12"],
    ["What number do I call after an accident?", "+30 2810 222222"],
    ["How long do I have to send the accident report?", "48 hours"],
    ["How much is a child seat?", ""],
  ] },
  { name: "warranty", text: `# Πλυντήριο ρούχων, οδηγίες
## Τεχνικά στοιχεία
Το πλυντήριο έχει χωρητικότητα 8 κιλά. Ζυγίζει 65 κιλά. Έχει ύψος 85 εκ., πλάτος 60 εκ. και βάθος 55 εκ. Η μέγιστη ταχύτητα είναι 1.400 στροφές.
## Προγράμματα
Το πρόγραμμα για βαμβακερά διαρκεί 2 ώρες και 40 λεπτά στους 60 βαθμούς. Το γρήγορο πρόγραμμα διαρκεί 30 λεπτά στους 30 βαθμούς. Τα μάλλινα πλένονται στους 30 βαθμούς.
## Φροντίδα
Καθαρίζετε το φίλτρο κάθε δύο μήνες. Μην χρησιμοποιείτε χλωρίνη. Αφήνετε την πόρτα ανοιχτή μετά την πλύση.
## Εγγύηση
Η εγγύηση ισχύει για 5 χρόνια από την αγορά. Για το μοτέρ ισχύει για 10 χρόνια. Κρατήστε την απόδειξη.
## Σέρβις
Καλέστε στο 210 9000000 από τις 8:00 έως τις 16:00. Η επίσκεψη τεχνικού κοστίζει 35 ευρώ εκτός εγγύησης.
`, questions: [
    ["Πόσα κιλά χωράει;", "8 κιλά"],
    ["Πόσο ζυγίζει το πλυντήριο;", "65 κιλά"],
    ["Τι ύψος έχει;", "85 εκ"],
    ["Πόσο πλάτος έχει το πλυντήριο;", "60 εκ"],
    ["Πόση ώρα κρατάει το γρήγορο πρόγραμμα;", "30 λεπτά"],
    ["Σε πόσους βαθμούς πλένω τα μάλλινα;", "30 βαθμούς"],
    ["Κάθε πότε καθαρίζω το φίλτρο;", "κάθε δύο μήνες"],
    ["Μπορώ να βάλω χλωρίνη;", "Μην χρησιμοποιείτε"],
    ["Πόσα χρόνια εγγύηση έχει;", "5 χρόνια"],
    ["Πόσα χρόνια εγγύηση έχει το μοτέρ;", "10 χρόνια"],
    ["Ποιο τηλέφωνο παίρνω για σέρβις;", "210 9000000"],
    ["Πόσο κοστίζει ο τεχνικός;", "35 ευρώ"],
    ["Πόσο ρεύμα καίει;", ""],
  ] },
  { name: "office", text: `# Employee handbook
## Working hours
We work 40 hours a week. Core time is from 10:00 to 15:00. Lunch takes at least 30 minutes.
## Holidays
Everyone has 25 days of paid holiday a year. Up to 5 days can be carried over until 31 March of the next year. Ask for holidays at least two weeks ahead.
## Sick leave
Call your manager before 9:30. A doctor's note is needed from the third day. The company pays full salary for six weeks.
## Expenses
Train tickets are paid in second class. Meals on trips are refunded up to €35 a day. Hand in receipts within 60 days. You need approval for anything above €200.
## Equipment
Everyone gets a laptop, which is replaced every four years. You may use it for private things in your free time. Do not install software without asking IT. Passwords have at least 12 characters.
## Pay
Salaries are paid on the 25th. The bonus is up to 10% of the yearly salary.
## Help
IT help desk: extension 4400 or it@example.com, from 8 am to 6 pm.
`, questions: [
    ["How many days of holiday do I get?", "25 days"],
    ["How long is the lunch break?", "30 minutes"],
    ["How many hours do we work a week?", "40 hours"],
    ["Until when can I use my old holidays?", "31 March"],
    ["How early must I ask for holidays?", "two weeks"],
    ["When do I have to call if I am sick?", "9:30"],
    ["How long is my salary paid when I am ill?", "six weeks"],
    ["How much can I spend on food when travelling?", "€35"],
    ["How long do I have to hand in receipts?", "60 days"],
    ["When is payday?", "25th"],
    ["How big is the bonus?", "10%"],
    ["When do I get a new laptop?", "four years"],
    ["Can I use the laptop privately?", "You may use it"],
    ["Can I install my own programs?", "Do not install"],
    ["How long must a password be?", "12 characters"],
    ["What is the email of the help desk?", "it@example.com"],
    ["How much is the gym allowance?", ""],
  ] },
  { name: "flats", text: `# Κανονισμός πολυκατοικίας
## Ώρες κοινής ησυχίας
Το καλοκαίρι οι ώρες κοινής ησυχίας είναι 15:00 με 17:30 και 23:00 με 07:00. Τον χειμώνα είναι 15:30 με 17:30 και 22:00 με 07:30.
## Κοινόχρηστα
Τα κοινόχρηστα πληρώνονται έως την 10η κάθε μήνα στον διαχειριστή. Μετά από δύο μήνες καθυστέρηση κόβεται η θέρμανση.
## Θέρμανση
Η θέρμανση ανάβει από 15 Οκτωβρίου έως 15 Απριλίου, 6 ώρες την ημέρα. Η θερμοκρασία στα διαμερίσματα είναι 20 βαθμοί.
## Ανελκυστήρας
Ο ανελκυστήρας χωράει 4 άτομα ή 320 κιλά. Απαγορεύεται να τον χρησιμοποιούν μόνα τους παιδιά κάτω των 12 ετών.
## Κοινόχρηστοι χώροι
Δεν επιτρέπεται να αφήνετε ποδήλατα στην είσοδο. Οι σκύλοι πρέπει να είναι δεμένοι. Τα σκουπίδια κατεβαίνουν μετά τις 20:00.
## Διαχειριστής
Ο διαχειριστής εκλέγεται για ένα έτος. Το ταμείο της πολυκατοικίας έχει 1.200 ευρώ για έκτακτες ανάγκες.
`, questions: [
    ["Τι ώρα είναι η κοινή ησυχία τον χειμώνα;", "15:30 με 17:30"],
    ["Μέχρι πότε πληρώνω τα κοινόχρηστα;", "10η"],
    ["Πότε ανάβει η θέρμανση;", "15 Οκτωβρίου"],
    ["Πόσες ώρες καίει η θέρμανση;", "6 ώρες"],
    ["Πόσους βαθμούς έχει το σπίτι;", "20 βαθμοί"],
    ["Πόσα άτομα χωράει το ασανσέρ;", "4 άτομα"],
    ["Μπορώ να αφήσω το ποδήλατο στην είσοδο;", "Δεν επιτρέπεται"],
    ["Τι ώρα κατεβάζω τα σκουπίδια;", "20:00"],
    ["Για πόσο καιρό εκλέγεται ο διαχειριστής;", "ένα έτος"],
    ["Πόσα χρήματα έχει το ταμείο;", "1.200 ευρώ"],
    ["Πόσο κοστίζει το πάρκινγκ;", ""],
  ] },
  { name: "course", text: `# Evening course in ceramics
## Dates
The course starts on 7 October 2026 and has ten evenings, always on Wednesday from 18:30 to 21:00. There is no class on 28 October.
## Price
The course costs £180. Clay and firing are included. Members pay 15% less. A deposit of £50 is due when you book.
## Places
There are 12 places. We need at least 6 people, otherwise the course is cancelled and you get all your money back.
## Cancelling
You can cancel free of charge until 14 days before the first evening. After that we keep the deposit.
## On the evening
Bring an apron and a towel. You must not use the wheel without a teacher. Finished pieces can be collected after three weeks.
## Where
Studio 4, second floor. The nearest station is 500 m away. Questions: clay@example.org or 0131 496 0000.
`, questions: [
    ["When does the course start?", "7 October 2026"],
    ["How many evenings are there?", "ten evenings"],
    ["What time is the class?", "18:30 to 21:00"],
    ["How much is the course?", "£180"],
    ["How much do members save?", "15%"],
    ["How much is the deposit?", "£50"],
    ["How many places are there?", "12 places"],
    ["Until when can I cancel for free?", "14 days"],
    ["Can I use the wheel alone?", "must not use"],
    ["When can I pick up my pieces?", "three weeks"],
    ["How far is the station?", "500 m"],
    ["What is the email address?", "clay@example.org"],
    ["How much is parking?", ""],
  ] },
  { name: "net", text: `# Όροι σύνδεσης ίντερνετ
## Πρόγραμμα
Η ταχύτητα είναι έως 200 Mbps για λήψη και 20 Mbps για αποστολή. Το πάγιο είναι 29,90 € τον μήνα για τους πρώτους 12 μήνες και μετά 36,90 €.
## Διάρκεια
Το συμβόλαιο διαρκεί 24 μήνες. Για πρόωρη διακοπή πληρώνετε 95 ευρώ.
## Εγκατάσταση
Ο τεχνικός έρχεται μέσα σε 10 εργάσιμες ημέρες. Η εγκατάσταση είναι δωρεάν. Ο εξοπλισμός επιστρέφεται εντός 15 ημερών από τη λήξη.
## Λογαριασμός
Ο λογαριασμός εκδίδεται την 1η κάθε μήνα και πληρώνεται σε 20 ημέρες. Για έντυπο λογαριασμό υπάρχει χρέωση 1,50 €.
## Βλάβες
Τηλέφωνο βλαβών 13800 000000, όλο το 24ωρο. Αν η βλάβη κρατήσει πάνω από 48 ώρες, επιστρέφουμε 1 € για κάθε ημέρα.
## Χρήση
Δεν επιτρέπεται η μεταπώληση της σύνδεσης. Μπορείτε να βάλετε δικό σας ρούτερ.
`, questions: [
    ["Πόση ταχύτητα έχει;", "200 Mbps"],
    ["Πόσο είναι το πάγιο;", "29,90 €"],
    ["Πόσους μήνες είναι το συμβόλαιο;", "24 μήνες"],
    ["Τι πληρώνω αν διακόψω νωρίτερα;", "95 ευρώ"],
    ["Πότε θα έρθει ο τεχνικός;", "10 εργάσιμες ημέρες"],
    ["Σε πόσες μέρες επιστρέφω τον εξοπλισμό;", "15 ημερών"],
    ["Πότε βγαίνει ο λογαριασμός;", "1η κάθε μήνα"],
    ["Πόσο κοστίζει ο έντυπος λογαριασμός;", "1,50 €"],
    ["Ποιο είναι το τηλέφωνο για βλάβες;", "13800 000000"],
    ["Μπορώ να βάλω δικό μου ρούτερ;", "Μπορείτε να βάλετε"],
    ["Μπορώ να πουλήσω τη σύνδεση στον γείτονα;", "Δεν επιτρέπεται"],
    ["Πόσο κοστίζει η τηλεόραση;", ""],
  ] },
];
