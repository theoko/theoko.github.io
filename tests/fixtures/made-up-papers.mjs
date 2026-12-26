// Made-up papers of everyday life with the questions that people ask about them: [question, words of the right answer], or null when the paper does not say. Nothing here is a real house, school, shop or person.
/** The first ten were written while the answers were made. The other three sets were asked for the first time when the rules stood: 117 of 162, 96 of 138 and 76 of 99 were then right. */
export const PAPERS = [
  { set: 1, name: 'gym', text: `# Membership at Harbour Gym

## Fees
| Plan | Price per month | Classes included |
|---|---|---|
| Basic | €29 | none |
| Plus | €39 | 8 a month |
| Family (up to 4 people) | €85 | unlimited |

There is a one-time joining fee of €20. Students and people over 65 get 15% off.

## Opening hours
Monday to Friday 6:30 to 23:00, Saturday 8:00 to 20:00, Sunday 9:00 to 14:00. We are closed on public holidays.

## Freezing and leaving
You can freeze your membership once a year for up to two months. To cancel, write to us at least 30 days before the end of the month. No refund is given for the remaining days.

## In the gym
Bring a clean towel. Children under 14 may only train together with a parent. Lockers are emptied every night. Personal training costs €35 per session.
`, questions: [
    ["How much is the family plan?", "€85"],
    ["How much is Plus?", "€39"],
    ["How many classes do I get with Plus?", "8 a month"],
    ["Is there a joining fee?", "€20"],
    ["What discount do students get?", "15%"],
    ["Are you open on Sunday?", "9:00 to 14:00"],
    ["When do you close on Saturday?", "20:00"],
    ["Can I freeze my membership?", "freeze"],
    ["How long can I freeze it?", "two months"],
    ["How do I cancel?", "30 days"],
    ["Do I get my money back if I leave?", "No refund"],
    ["Can my 12 year old come?", "under 14"],
    ["How much is personal training?", "€35"],
    ["What do I need to bring?", "towel"],
    ["When are the lockers emptied?", "every night"],
  ] },
  { set: 1, name: 'loan', text: `LOAN AGREEMENT

The bank lends the borrower EUR 12,000. The interest rate is 6.4% a year, fixed for the whole term.

The loan is repaid in 48 monthly instalments of EUR 284.10, the first on 1 February 2027 and the last on 1 January 2031. The total amount to be repaid is EUR 13,636.80.

If an instalment is more than 10 days late, a charge of EUR 15 is added. After three missed payments the bank may ask for the whole amount at once.

The borrower may repay early at any time. The bank then charges 1% of the amount repaid early, or 0.5% if less than a year is left.

The borrower can withdraw from this agreement within 14 days without giving a reason.
`, questions: [
    ["How much do I pay each month?", "284.10"],
    ["What is the interest rate?", "6.4%"],
    ["How much do I pay back in total?", "13,636.80"],
    ["When is the first payment?", "1 February 2027"],
    ["When is the last payment?", "1 January 2031"],
    ["How many payments are there?", "48"],
    ["What happens if I pay late?", "15"],
    ["Can I pay it off early?", "may repay early"],
    ["What does it cost to repay early?", "1%"],
    ["Can I change my mind?", "14 days"],
    ["How much did I borrow?", "12,000"],
    ["How long is the loan?", "48"],
  ] },
  { set: 1, name: 'insurance', text: `# Home insurance: your policy at a glance

Policy number: HX-2093-55. The cover runs from 15 March 2027 to 14 March 2028 and renews by itself unless you tell us otherwise three weeks before.

You pay £212 a year, or £18.50 a month.

What we cover: fire, burst pipes, theft, storm damage and broken windows. Contents are covered up to £50,000 and a single item up to £1,500. Bicycles are covered up to £600.

What we do not cover: floods, wear and tear, and damage caused by pets. Theft is not covered if a door or window was left open.

The excess is £250 for every claim, and £500 for water damage.

How to claim: call 0800 555 0142 day and night, or write to claims@example.com within 30 days. Take photos and keep damaged things until we have seen them. For theft we need a police report.
`, questions: [
    ["Am I covered for floods?", "floods"],
    ["Is theft covered?", "theft"],
    ["How much is the excess?", "£250"],
    ["What is the excess for water damage?", "£500"],
    ["How much are bikes covered for?", "£600"],
    ["How much does it cost a month?", "£18.50"],
    ["How much is it a year?", "£212"],
    ["When does the policy end?", "14 March 2028"],
    ["What number do I call to claim?", "0800 555 0142"],
    ["How long do I have to claim?", "30 days"],
    ["What is my policy number?", "HX-2093-55"],
    ["Does my dog’s damage count?", "pets"],
    ["What if I do not want to renew?", "three weeks"],
    ["Do I need a police report?", "police report"],
  ] },
  { set: 1, name: 'school', text: `# Letter to the parents of class 5B

Dear parents,

The class trip to the mountains takes place from Monday 17 May to Friday 21 May 2027. The bus leaves at 7:45 from the school gate, so please be there by 7:30. We come back on Friday at about 16:00.

The trip costs €180 per child. Please pay €60 by 15 February and the rest by 20 April. Families who find this difficult can speak to Ms Example in confidence.

Your child needs walking shoes, a raincoat, a sleeping bag and a water bottle. Mobile phones stay at home. Pocket money: no more than €15.

If your child takes medicine or has an allergy, tell us in writing before 1 April.

The next parents' evening is on 9 March at 19:00 in room 12.
`, questions: [
    ["When is the trip?", "17 May"],
    ["When does the bus leave?", "7:45"],
    ["When do they come back?", "16:00"],
    ["How much does the trip cost?", "€180"],
    ["When do I have to pay?", "15 February"],
    ["Can my child take a phone?", "phones stay at home"],
    ["How much pocket money?", "€15"],
    ["What should my child bring?", "walking shoes"],
    ["When is the parents evening?", "9 March"],
    ["Where is the parents evening?", "room 12"],
    ["My child has an allergy", "before 1 April"],
    ["What time do we have to be there?", "7:30"],
  ] },
  { set: 1, name: 'handbook', text: `# Employee handbook

## Time off
Everyone has 25 days of paid holiday a year. Up to 5 days can be carried over to the next year, but they must be used by the end of March. Ask your manager at least two weeks before a holiday of more than three days.

You get 16 weeks of paid parental leave. For a wedding of your own you get 2 extra days, and for a death in the close family 3 days.

If you are ill, tell your manager before 9:30. From the third day we need a doctor's note.

## Working from home
You can work from home up to three days a week. Tuesday is the day when everybody is in the office.

## Money
Salaries are paid on the 25th of each month. We pay back travel by train in second class. For meals on a business trip you can spend up to €45 a day. Send receipts within a month.

## Equipment
You get a laptop and a phone. Do not install software without asking IT. If a laptop is lost or stolen, call IT within two hours.

Probation lasts six months. During that time either side can end the contract with two weeks' notice, after that with two months' notice.
`, questions: [
    ["How many holidays do I have?", "25 days"],
    ["How many days can I carry over?", "5 days"],
    ["When do I get paid?", "25th"],
    ["How long is parental leave?", "16 weeks"],
    ["Can I work from home?", "three days a week"],
    ["When do I need a doctor’s note?", "third day"],
    ["How much can I spend on food on a business trip?", "€45"],
    ["What do I do if my laptop is stolen?", "two hours"],
    ["How long is probation?", "six months"],
    ["What is the notice period?", "two weeks"],
    ["What is the notice period after probation?", "two months"],
    ["How many days off for my wedding?", "2 extra days"],
    ["Can I install software?", "Do not install"],
    ["Which day must I be in the office?", "Tuesday"],
    ["By when do I have to use the days I carried over?", "March"],
  ] },
  { set: 1, name: 'warranty', text: `# Coffee machine CM-40: warranty and care

The warranty lasts 24 months from the day you bought the machine. Keep the receipt. The warranty does not cover limescale, broken glass or use in a café.

Repairs under warranty are free. We send the machine back within 10 working days. After the warranty a repair costs at least €49 plus parts.

Clean the milk tube after every use. Descale the machine every three months, or every six weeks if your water is hard. Never put the water tank in the dishwasher.

The tank holds 1.8 litres. The machine weighs 7.2 kg and uses 1450 watts. It switches itself off after 15 minutes.

If the red light blinks, the tank is empty. If the red light stays on, unplug the machine and call us.
`, questions: [
    ["How long is the warranty?", "24 months"],
    ["How often do I descale it?", "every three months"],
    ["Can the tank go in the dishwasher?", "Never"],
    ["How much does a repair cost?", "€49"],
    ["How long does a repair take?", "10 working days"],
    ["How big is the tank?", "1.8 litres"],
    ["How heavy is it?", "7.2 kg"],
    ["What does the blinking red light mean?", "tank is empty"],
    ["How much power does it use?", "1450 watts"],
    ["When does it turn off?", "15 minutes"],
    ["Is limescale covered?", "does not cover"],
  ] },
  { set: 1, name: 'koino', text: `# Κανονισμός πολυκατοικίας

Ώρες κοινής ησυχίας: 15:00 με 17:30 και 23:00 με 7:00. Τις ώρες αυτές δεν επιτρέπονται μαστορέματα και δυνατή μουσική.

Τα κοινόχρηστα πληρώνονται ως τις 10 κάθε μήνα στον διαχειριστή. Για κάθε μήνα καθυστέρησης προστίθενται 5 ευρώ.

Η θέρμανση ανάβει από τις 15 Οκτωβρίου έως τις 15 Απριλίου, καθημερινά 6:00 με 9:00 και 17:00 με 23:00.

Κατοικίδια επιτρέπονται, αλλά στους κοινόχρηστους χώρους μόνο με λουρί. Ποδήλατα και καρότσια δεν αφήνονται στην είσοδο.

Τα σκουπίδια κατεβαίνουν μετά τις 20:00. Η ανακύκλωση μαζεύεται κάθε Τρίτη και Παρασκευή.

Η γενική συνέλευση γίνεται δύο φορές τον χρόνο. Οι αποφάσεις παίρνονται με πλειοψηφία 51%.

Σε περίπτωση βλάβης του ανελκυστήρα καλέστε στο 210 555 0199.
`, questions: [
    ["Ποιες είναι οι ώρες κοινής ησυχίας;", "15:00 με 17:30"],
    ["Πότε πληρώνω τα κοινόχρηστα;", "10 κάθε μήνα"],
    ["Τι γίνεται αν αργήσω να πληρώσω;", "5 ευρώ"],
    ["Πότε ανάβει η θέρμανση;", "15 Οκτωβρίου"],
    ["Μπορώ να έχω σκύλο;", "Κατοικίδια επιτρέπονται"],
    ["Μπορώ να αφήσω το ποδήλατο στην είσοδο;", "δεν αφήνονται"],
    ["Τι ώρα κατεβάζω τα σκουπίδια;", "20:00"],
    ["Πότε μαζεύεται η ανακύκλωση;", "Τρίτη και Παρασκευή"],
    ["Ποιον παίρνω αν χαλάσει το ασανσέρ;", "210 555 0199"],
    ["Πόσο συχνά γίνεται συνέλευση;", "δύο φορές τον χρόνο"],
    ["Μπορώ να βάλω δυνατά μουσική το μεσημέρι;", "δεν επιτρέπονται"],
    ["Τι πλειοψηφία χρειάζεται;", "51%"],
  ] },
  { set: 1, name: 'gymn', text: `# Όροι συμμετοχής στη σχολή χορού

Τα δίδακτρα είναι 45 ευρώ τον μήνα για δύο μαθήματα την εβδομάδα και 60 ευρώ για τρία. Τα αδέρφια έχουν έκπτωση 20%. Η εγγραφή κοστίζει 25 ευρώ και γίνεται μία φορά.

Τα μαθήματα αρχίζουν στις 14 Σεπτεμβρίου 2026 και τελειώνουν στις 18 Ιουνίου 2027. Τα Χριστούγεννα η σχολή κλείνει από 23 Δεκεμβρίου έως 7 Ιανουαρίου.

Κάθε μάθημα διαρκεί 50 λεπτά. Στο τμήμα είναι το πολύ 12 παιδιά. Δεχόμαστε παιδιά από 4 ετών.

Αν το παιδί λείψει, το μάθημα αναπληρώνεται μέσα σε έναν μήνα. Χρήματα δεν επιστρέφονται.

Για διακοπή ενημερώστε μας 15 μέρες πριν από το τέλος του μήνα. Η παράσταση της σχολής είναι στις 12 Ιουνίου 2027 στις 19:30 στο δημοτικό θέατρο.
`, questions: [
    ["Πόσο κοστίζουν τα τρία μαθήματα;", "60 ευρώ"],
    ["Πόσο είναι τα δίδακτρα;", "45 ευρώ"],
    ["Πόσο κάνει η εγγραφή;", "25 ευρώ"],
    ["Έχουν έκπτωση τα αδέρφια;", "20%"],
    ["Πότε αρχίζουν τα μαθήματα;", "14 Σεπτεμβρίου 2026"],
    ["Πότε τελειώνουν;", "18 Ιουνίου 2027"],
    ["Πόσο διαρκεί το μάθημα;", "50 λεπτά"],
    ["Πόσα παιδιά είναι στο τμήμα;", "12 παιδιά"],
    ["Από ποια ηλικία;", "4 ετών"],
    ["Πότε είναι η παράσταση;", "12 Ιουνίου 2027"],
    ["Πού είναι η παράσταση;", "δημοτικό θέατρο"],
    ["Τι ώρα είναι η παράσταση;", "19:30"],
    ["Παίρνω πίσω τα χρήματά μου;", "δεν επιστρέφονται"],
    ["Πόσο πριν πρέπει να ειδοποιήσω για να σταματήσω;", "15 μέρες"],
    ["Πότε είναι κλειστά τα Χριστούγεννα;", "23 Δεκεμβρίου"],
  ] },
  { set: 1, name: 'eidop', text: `# Ειδοποίηση παραλαβής δέματος

Το δέμα σας έφτασε στο κατάστημα της οδού Παραδείγματος 14. Θα το κρατήσουμε για 7 εργάσιμες μέρες, έως τις 8 Ιανουαρίου 2027. Μετά επιστρέφεται στον αποστολέα.

Για την παραλαβή χρειάζεστε ταυτότητα ή διαβατήριο και τον κωδικό 4471. Αν έρθει κάποιος άλλος για εσάς, χρειάζεται εξουσιοδότηση.

Η αντικαταβολή είναι 38,90 ευρώ και πληρώνεται με μετρητά ή κάρτα.

Το κατάστημα είναι ανοιχτό Δευτέρα έως Παρασκευή 9:00 με 20:00 και Σάββατο 9:00 με 14:00. Την Κυριακή είναι κλειστό.
`, questions: [
    ["Μέχρι πότε μπορώ να το πάρω;", "8 Ιανουαρίου 2027"],
    ["Τι χρειάζομαι για να το παραλάβω;", "ταυτότητα"],
    ["Πόσο είναι η αντικαταβολή;", "38,90 ευρώ"],
    ["Ποιος είναι ο κωδικός;", "4471"],
    ["Είναι ανοιχτά το Σάββατο;", "9:00 με 14:00"],
    ["Μπορεί να το πάρει άλλος;", "εξουσιοδότηση"],
    ["Πού είναι το δέμα;", "Παραδείγματος 14"],
    ["Μπορώ να πληρώσω με κάρτα;", "κάρτα"],
    ["Τι ώρα κλείνουν;", "20:00"],
    ["Τι γίνεται αν δεν το πάρω;", "επιστρέφεται"],
  ] },
  { set: 1, name: 'guest', text: `# Welcome to the flat

**Wifi:** network Blue Door, password seahorse-41.

Check-in is from 15:00, check-out until 11:00. If you arrive after 22:00, tell us the day before. The keys are in the box next to the door, the code is 2580.

No smoking inside, no parties, and no shoes on the carpet please. Pets are welcome for €10 a night.

The heating is turned on with the white switch in the hall. The hot water needs 20 minutes. Rubbish goes in the green bins at the corner.

The nearest supermarket is 200 metres away and closes at 21:00. A taxi to the airport costs about €40 and takes 35 minutes. The bus X95 runs every 15 minutes.

In an emergency call 112. You can reach us at +30 210 555 0123.
`, questions: [
    ["What is the wifi password?", "seahorse-41"],
    ["When is check-in?", "15:00"],
    ["What time do I have to leave?", "11:00"],
    ["Can I bring my dog?", "Pets are welcome"],
    ["What does a pet cost?", "€10"],
    ["How do I turn on the heating?", "white switch"],
    ["Where is the key?", "box next to the door"],
    ["What is the code for the box?", "2580"],
    ["How far is the supermarket?", "200 metres"],
    ["When does the supermarket close?", "21:00"],
    ["How do I get to the airport?", "taxi"],
    ["How much is a taxi to the airport?", "€40"],
    ["How often does the bus run?", "every 15 minutes"],
    ["Where do I put the rubbish?", "green bins"],
    ["Can I smoke?", "No smoking"],
    ["How do I reach you?", "+30 210 555 0123"],
  ] },
  { set: 2, name: 'booking', text: `# Booking confirmation

Thank you for booking with Harbour House. Your reservation number is HH-20418.

You arrive on Friday 14 May 2027 and leave on Monday 17 May 2027. The room is a double with a sea view on the second floor.

The total is €372.00 for three nights, including breakfast and city tax. We charged a first payment of €74.40 to your card today. You pay the rest at the desk when you arrive.

Your room is ready from 3 pm. If you come after 10 pm, call us on +30 210 555 0188 so that somebody lets you in. On the day you leave, please be out of the room by 11 am. You can leave your bags with us until 6 pm.

Breakfast is served from 7:30 to 10:30 in the garden room, at weekends until 11:00.

You can cancel free of charge until 7 May 2027. After that we keep the price of the first night.

The nearest car park is in Example Street, 200 metres from the house, and costs €12 a day. We have no parking of our own. The bus 40 from the airport stops outside the door every 20 minutes.

Small pets are welcome for €8 a night. Smoking is only allowed on the terrace.
`, questions: [
    ["What is my reservation number?", "HH-20418"],
    ["When do I arrive?", "14 May 2027"],
    ["When do we leave?", "17 May 2027"],
    ["How much is it in total?", "372"],
    ["How much have I already paid?", "74.40"],
    ["When can I get into the room?", "3 pm"],
    ["What time do I have to leave the room?", "11 am"],
    ["What if I arrive late?", "after 10 pm"],
    ["Can I leave my luggage?", "bags"],
    ["When is breakfast on Sunday?", "11:00"],
    ["Until when can I cancel?", "7 May 2027"],
    ["Is there parking?", "no parking"],
    ["How much is the car park?", "12"],
    ["How do I get there from the airport?", "bus 40"],
    ["Can I bring my dog?", "pets"],
    ["Where can I smoke?", "terrace"],
    ["Is there a pool?", null],
    ["Which floor is the room on?", "second floor"],
    ["Is breakfast included?", "including breakfast"],
  ] },
  { set: 2, name: 'syllabus', text: `# Introduction to Statistics, autumn 2027

Teacher: the course is taught by the statistics group. Office hours are Tuesdays from 14:00 to 16:00 in room B12.

## Lectures

Lectures take place on Mondays and Wednesdays from 10:15 to 11:45 in Hall 3. The first lecture is on 4 October 2027 and the last one on 26 January 2028. There are no lectures between 22 December and 7 January.

## Grading

| Part | Weight | Date |
| --- | --- | --- |
| Homework | 20% | every second Friday |
| Midterm exam | 30% | 24 November 2027 |
| Final exam | 50% | 9 February 2028 |

You need at least 50 points out of 100 to pass. Homework that is handed in late loses 10% for each day. After three days it counts as zero.

## Exams

Both exams take 90 minutes. You may bring one sheet of notes, written by hand on both sides, and a simple calculator. Phones and laptops have to stay in your bag. Bring your student card.

If you are ill on the day of an exam, send a doctor's note to the office within three working days. You can then sit the exam again in March.

## Working together

You may discuss the homework with others, but everyone writes their own answers. Copying means zero points for all who took part.

## Book

We follow the book "A First Course" and the slides on the course page. You do not have to buy the book, because the library has six copies.
`, questions: [
    ["When is the final exam?", "9 February 2028"],
    ["When is the midterm?", "24 November 2027"],
    ["How much does the homework count?", "20%"],
    ["How many points do I need to pass?", "50 points"],
    ["How long is the exam?", "90 minutes"],
    ["Can I use a calculator?", "simple calculator"],
    ["What can I bring to the exam?", "one sheet of notes"],
    ["What if I am ill on exam day?", "doctor's note"],
    ["Do I have to buy the book?", "not have to buy"],
    ["Can I work with a friend on the homework?", "discuss the homework"],
    ["What happens if I hand in homework late?", "10%"],
    ["Where are the lectures?", "Hall 3"],
    ["When are the lectures?", "10:15"],
    ["When are office hours?", "14:00"],
    ["When does the course start?", "4 October 2027"],
    ["What happens if I copy?", "zero points"],
    ["Is attendance mandatory?", null],
    ["Are laptops allowed in the exam?", "laptops have to stay"],
  ] },
  { set: 2, name: 'dryer', text: `# Tumble dryer TD 800

## Before you start

Remove the plastic film and the two red transport bolts from the back. Leave 5 cm of space on each side. Do not put the dryer next to a freezer.

The dryer weighs 48 kg, so carry it with two people. It takes 8 kg of cotton or 4 kg of synthetics.

## Programmes

- Cotton: 130 minutes
- Synthetics: 70 minutes
- Quick: 35 minutes, for up to 2 kg

Turn the dial to the programme and press Start for two seconds. You can open the door at any time; the drum stops by itself. The child lock is switched on by holding Temp and Dry together.

## Cleaning

Empty the lint filter after every load. Empty the water tank when the drop lights up. Rinse the heat exchanger under the tap every two months.

## If something is wrong

If the clothes are still damp, clean the filter and do not overfill the drum. If the dryer makes a loud noise, check that the transport bolts are out. If it shows E3, the water tank is full. If it does not start, close the door firmly and look at the fuse.

## Service

The guarantee is three years for the machine and ten years for the motor. Keep the receipt. Reach our service on weekdays between 8 and 18 on 0800 555 0177 or at service@example.com. The model number is on the inside of the door.
`, questions: [
    ["How much does it weigh?", "48 kg"],
    ["How much laundry fits in?", "8 kg"],
    ["How long does the cotton programme take?", "130 minutes"],
    ["How long is the quick programme?", "35 minutes"],
    ["How do I turn on the child lock?", "Temp and Dry"],
    ["How often do I clean the heat exchanger?", "every two months"],
    ["When do I empty the filter?", "after every load"],
    ["What does E3 mean?", "water tank is full"],
    ["Why is it so loud?", "transport bolts"],
    ["Why are my clothes still wet?", "clean the filter"],
    ["It does not start", "fuse"],
    ["How long is the guarantee?", "three years"],
    ["How long is the motor guaranteed?", "ten years"],
    ["Where is the model number?", "inside of the door"],
    ["How much space does it need?", "5 cm"],
    ["What is the service phone number?", "0800 555 0177"],
    ["Can I put it next to the freezer?", "Do not put"],
    ["How much power does it use?", null],
    ["How do I start a programme?", "press Start"],
  ] },
  { set: 2, name: 'carhire', text: `# Rental agreement

## 1. The car

You rent a small car with five doors and an automatic gearbox. It uses petrol 95. Please do not fill in diesel.

## 2. Time and place

You collect the car on 3 August 2027 at 9:00 at the airport office and bring it back on 10 August 2027 at 9:00 to the same place. If you are more than one hour late, we charge another day.

## 3. Price

The price is $294 for seven days. It includes 1,500 kilometres. Each further kilometre costs $0.20. A second driver costs $6 a day, a child seat $25 for the whole time.

## 4. Drivers

Drivers must be at least 23 years old and have held a licence for two years. Drivers under 25 pay $15 a day more.

## 5. Insurance

The car is insured against damage and theft. Of each damage you pay the first $900 yourself. Tyres, windows and the roof are not covered. For $11 a day you can lower this to zero.

## 6. Fuel

You get the car with a full tank and return it full. If it is not full, we charge the missing fuel and $20 for the work.

## 7. On the road

You may take the car to neighbouring countries only if we have agreed in writing. It may not be driven on unpaved roads. Parking tickets and tolls are yours to pay.

## 8. After an accident

Call the police and then us on 555-0142, at any hour. Do not sign anything that says it was your fault.
`, questions: [
    ["What fuel does the car take?", "petrol 95"],
    ["When do I pick up the car?", "3 August 2027"],
    ["When do I have to return it?", "10 August 2027"],
    ["What if I return it late?", "another day"],
    ["How much does it cost?", "$294"],
    ["How many kilometres are included?", "1,500"],
    ["How much is an extra kilometre?", "$0.20"],
    ["How much is a second driver?", "$6"],
    ["How old do I have to be?", "23 years"],
    ["How much is a child seat?", "$25"],
    ["Are the tyres covered?", "not covered"],
    ["How much do I pay if there is damage?", "$900"],
    ["Can I drive abroad?", "neighbouring"],
    ["What do I do after an accident?", "police"],
    ["Do I have to fill the tank?", "return it full"],
    ["Who pays parking tickets?", "yours to pay"],
    ["Can I drive on dirt roads?", "unpaved"],
    ["Is it a manual?", null],
    ["Where do I pick it up?", "airport office"],
    ["Can I smoke in the car?", null],
  ] },
  { set: 2, name: 'kiniti', text: `# Λογαριασμός κινητής

Αριθμός λογαριασμού: 7730-1182
Περίοδος: 1 Νοεμβρίου έως 30 Νοεμβρίου 2027

Το ποσό που πληρώνετε είναι 23,40 €. Θα το χρεώσουμε στην κάρτα σας στις 15 Δεκεμβρίου 2027.

Το πακέτο σας έχει 12 GB τον μήνα και απεριόριστες κλήσεις. Τον Νοέμβριο χρησιμοποιήσατε 9,3 GB. Όσα δεν χρησιμοποιείτε δεν μεταφέρονται στον επόμενο μήνα.

Στις χώρες της Ευρωπαϊκής Ένωσης το πακέτο ισχύει όπως στην Ελλάδα, έως 8 GB. Εκτός Ένωσης κάθε MB κοστίζει 0,10 €.

Αν δεν πληρώσετε ως τις 15 Ιανουαρίου, η γραμμή κλείνει για εξερχόμενες κλήσεις. Για να ανοίξει ξανά πληρώνετε το ποσό και 5 €.

Το συμβόλαιό σας λήγει στις 3 Μαρτίου 2028. Αν το διακόψετε νωρίτερα, πληρώνετε τα μισά από τα πάγια που απομένουν. Για να αλλάξετε πακέτο, στείλτε SMS με τη λέξη ΑΛΛΑΓΗ στο 1234. Η αλλαγή γίνεται την πρώτη του επόμενου μήνα.

Αν χάσετε το κινητό σας, καλέστε αμέσως στο 800 555 0199 για να κλείσουμε την κάρτα SIM. Η καινούργια κάρτα είναι δωρεάν και έρχεται με κούριερ σε 2 εργάσιμες ημέρες.
`, questions: [
    ["Πόσο είναι ο λογαριασμός;", "23,40"],
    ["Πότε θα χρεωθεί η κάρτα μου;", "15 Δεκεμβρίου 2027"],
    ["Πόσα GB έχω;", "12 GB"],
    ["Πόσα GB χρησιμοποίησα;", "9,3 GB"],
    ["Τι γίνεται αν δεν πληρώσω;", "κλείνει"],
    ["Πότε λήγει το συμβόλαιο;", "3 Μαρτίου 2028"],
    ["Πώς αλλάζω πακέτο;", "SMS"],
    ["Τι κάνω αν χάσω το κινητό;", "800 555 0199"],
    ["Πόσο κοστίζει η νέα κάρτα;", "δωρεάν"],
    ["Ποιος είναι ο αριθμός λογαριασμού;", "7730-1182"],
    ["Ισχύει το πακέτο στην Ευρώπη;", "Ευρωπαϊκής"],
    ["Μεταφέρονται τα GB στον επόμενο μήνα;", "δεν μεταφέρονται"],
    ["Τι πληρώνω αν διακόψω νωρίτερα;", "μισά"],
    ["Πόσο κοστίζει το MB εκτός Ευρώπης;", "0,10"],
    ["Έχω δωρεάν τηλεόραση;", null],
  ] },
  { set: 2, name: 'skylos', text: `# Μετά το χειρουργείο

Ο σκύλος σας θα είναι ζαλισμένος για 24 ώρες. Βάλτε τον να ξαπλώσει σε ζεστό και ήσυχο μέρος.

## Φαγητό και νερό

Μπορείτε να του δώσετε λίγο νερό δύο ώρες μετά την επιστροφή στο σπίτι. Φαγητό του δίνετε το επόμενο πρωί, τη μισή μερίδα.

## Η πληγή

Τα ράμματα βγαίνουν σε δέκα ημέρες. Μην τον κάνετε μπάνιο πριν βγουν τα ράμματα. Το κολάρο το φοράει συνέχεια, και τη νύχτα. Αν η πληγή βγάζει υγρό ή μυρίζει, καλέστε μας.

## Βόλτες

Μόνο μικρές βόλτες με λουρί για δύο εβδομάδες. Δεν πρέπει να τρέχει, να πηδάει ή να ανεβαίνει σκάλες.

## Επανεξέταση

Σας περιμένουμε την Πέμπτη 18 Νοεμβρίου 2027 στις 17:30. Η επανεξέταση περιλαμβάνεται στην τιμή. Για επείγοντα τη νύχτα τηλεφωνήστε στο 210 555 0133.
`, questions: [
    ["Πότε μπορεί να φάει;", "επόμενο πρωί"],
    ["Πότε μπορώ να του δώσω νερό;", "δύο ώρες"],
    ["Πότε βγαίνουν τα ράμματα;", "δέκα ημέρες"],
    ["Μπορώ να τον κάνω μπάνιο;", "Μην τον κάνετε μπάνιο"],
    ["Πόσο καιρό φοράει το κολάρο;", "συνέχεια"],
    ["Μπορεί να ανεβαίνει σκάλες;", "Δεν πρέπει"],
    ["Πότε είναι η επανεξέταση;", "18 Νοεμβρίου 2027"],
    ["Πόσο κοστίζει η επανεξέταση;", "περιλαμβάνεται"],
    ["Τι κάνω αν μυρίζει η πληγή;", "καλέστε"],
    ["Μπορώ να τον βγάλω βόλτα;", "μικρές βόλτες"],
    ["Πόσο θα είναι ζαλισμένος;", "24 ώρες"],
    ["Ποιο τηλέφωνο παίρνω τη νύχτα;", "210 555 0133"],
    ["Τι χάπια παίρνει;", null],
  ] },
  { set: 2, name: 'invite', text: `# You are invited

Please join us for our summer party on Saturday 19 June 2027.

We start at 17:00 in the garden of the Old Mill, 8 Sample Road. Dinner is at 19:30 and the band plays from 21:00. The last bus back to town leaves at 00:15 from the gate.

Please tell us by 1 June whether you are coming, by mail to party@example.org, and write if there is something you do not eat. You may bring one guest. Children are welcome and there is a room where they can sleep.

There is no dress code, but the ground is soft, so leave the high heels at home. If it rains we move into the barn.

No presents, please. If you like, put something in the box for the animal shelter.
`, questions: [
    ["When is the party?", "19 June 2027"],
    ["What time does it start?", "17:00"],
    ["Where is it?", "Old Mill"],
    ["When is dinner?", "19:30"],
    ["When does the last bus leave?", "00:15"],
    ["By when do I have to reply?", "1 June"],
    ["Can I bring someone?", "one guest"],
    ["Can we bring the kids?", "Children are welcome"],
    ["What should I wear?", "dress code"],
    ["What if it rains?", "barn"],
    ["Should I bring a present?", "No presents"],
    ["I am vegetarian, who do I tell?", "party@example.org"],
    ["Is there parking?", null],
    ["When does the band play?", "21:00"],
  ] },
  { set: 2, name: 'spiti', text: `# Κανόνες του σπιτιού

Καλώς ήρθατε. Το κλειδί είναι στο κουτί δίπλα στην πόρτα, με κωδικό 0815.

Το ίντερνετ λέγεται Spiti-Guest και ο κωδικός είναι thalassa-22.

Ο θερμοσίφωνας ανάβει από τον πίνακα, ο τρίτος διακόπτης. Κλείστε τον μετά από μισή ώρα.

Το νερό της βρύσης πίνεται. Τα σκουπίδια πάνε στους κάδους στη γωνία, τα ανακυκλώσιμα στον μπλε.

Η παραλία είναι πέντε λεπτά με τα πόδια. Το πιο κοντινό σούπερ μάρκετ είναι απέναντι από την εκκλησία και κλείνει στις 21:00.

Μην ανάβετε φωτιά στον κήπο το καλοκαίρι. Μετά τις 23:00 θέλουμε ησυχία. Δεν γίνονται πάρτι.

Αφήνετε το σπίτι ως τις 11:00. Βάλτε τα σεντόνια στο πλυντήριο και αφήστε το κλειδί πάλι στο κουτί.

Αν χαλάσει κάτι, πάρτε την Ελένη στο 6900 000 000.
`, questions: [
    ["Ποιος είναι ο κωδικός του wifi;", "thalassa-22"],
    ["Πού είναι το κλειδί;", "κουτί"],
    ["Πώς ανάβει ο θερμοσίφωνας;", "πίνακα"],
    ["Πίνεται το νερό;", "πίνεται"],
    ["Πού πετάω τα σκουπίδια;", "κάδους"],
    ["Πόσο μακριά είναι η θάλασσα;", "πέντε λεπτά"],
    ["Πού έχει σούπερ μάρκετ;", "απέναντι"],
    ["Τι ώρα κλείνει το σούπερ μάρκετ;", "21:00"],
    ["Μπορώ να κάνω πάρτι;", "Δεν γίνονται πάρτι"],
    ["Τι ώρα πρέπει να φύγουμε;", "11:00"],
    ["Τι κάνω τα σεντόνια;", "πλυντήριο"],
    ["Ποιον παίρνω αν χαλάσει κάτι;", "6900 000 000"],
    ["Μπορώ να ανάψω φωτιά;", "Μην ανάβετε"],
    ["Ποιος είναι ο κωδικός για το κουτί;", "0815"],
    ["Έχει κλιματισμό;", null],
  ] },
  { set: 2, name: 'shop', text: `# Questions and answers

## How long does delivery take?

Orders leave our store on the next working day. In Germany they arrive after two to three days, in the rest of Europe after four to seven.

## What does shipping cost?

Shipping is €4.90. From €60 on it is free.

## Can I return something?

Yes. You have 30 days to send it back, unused and in its box. Sale items and earrings cannot be returned. The label for the parcel is in your account.

## When do I get my money?

We pay it back within five days after the parcel is with us, the same way you paid.

## How can I pay?

By card, PayPal or bank transfer. We do not take cash on delivery.

## My ring does not fit

Send it to us and we make it larger or smaller. The first time is free, after that it costs €15.

## Is the silver real?

All our silver is 925 sterling silver and carries a stamp. Clean it with a soft cloth, not with toothpaste.

## Can I pick up my order?

Yes, in our workshop at 5 Model Lane, Monday to Thursday from 12 to 17.
`, questions: [
    ["How long does delivery take to Germany?", "two to three days"],
    ["How much is shipping?", "€4.90"],
    ["When is shipping free?", "€60"],
    ["How long can I return something?", "30 days"],
    ["Can I return earrings?", "cannot be returned"],
    ["When do I get my money back?", "five days"],
    ["Can I pay cash?", "do not take cash"],
    ["Can I pay with PayPal?", "PayPal"],
    ["My ring is too small", "larger or smaller"],
    ["How do I clean silver?", "soft cloth"],
    ["Where can I collect my order?", "5 Model Lane"],
    ["When can I pick it up?", "12 to 17"],
    ["Where do I find the return label?", "in your account"],
    ["Do you sell gold?", null],
    ["Do you ship to Japan?", null],
  ] },
  { set: 2, name: 'net2', text: `# Σύμβαση παροχής υπηρεσιών καθαρισμού

1. Η εταιρεία καθαρίζει το γραφείο κάθε Δευτέρα και Πέμπτη από τις 18:00 έως τις 20:00.
2. Η αμοιβή είναι 260 ευρώ τον μήνα, χωρίς ΦΠΑ. Το τιμολόγιο εκδίδεται στο τέλος του μήνα και εξοφλείται σε 15 ημέρες.
3. Τα υλικά καθαρισμού τα φέρνει η εταιρεία. Χαρτί και σαπούνι τα αγοράζει ο πελάτης.
4. Η σύμβαση αρχίζει την 1η Φεβρουαρίου 2028 και ισχύει για ένα έτος. Ανανεώνεται για ένα ακόμα έτος, αν κανείς δεν τη σταματήσει έναν μήνα πριν από τη λήξη.
5. Για ζημιές η εταιρεία έχει ασφάλιση έως 50.000 ευρώ. Οι ζημιές δηλώνονται μέσα σε 48 ώρες.
6. Τον Αύγουστο δεν γίνεται καθαρισμός και δεν χρεώνεται αμοιβή.
7. Τα κλειδιά φυλάσσονται σε κλειδωμένο ντουλάπι και επιστρέφονται την τελευταία ημέρα.
`, questions: [
    ["Ποιες μέρες έρχονται;", "Δευτέρα και Πέμπτη"],
    ["Τι ώρα έρχονται;", "18:00"],
    ["Πόσο κοστίζει τον μήνα;", "260 ευρώ"],
    ["Πότε αρχίζει η σύμβαση;", "1η Φεβρουαρίου 2028"],
    ["Πόσο διαρκεί η σύμβαση;", "ένα έτος"],
    ["Ποιος φέρνει τα υλικά;", "η εταιρεία"],
    ["Ποιος αγοράζει το χαρτί;", "ο πελάτης"],
    ["Σε πόσες μέρες πληρώνω το τιμολόγιο;", "15 ημέρες"],
    ["Καθαρίζουν τον Αύγουστο;", "δεν γίνεται"],
    ["Μέχρι πότε δηλώνω μια ζημιά;", "48 ώρες"],
    ["Μέχρι πόσο καλύπτει η ασφάλιση;", "50.000 ευρώ"],
    ["Πόσο νωρίτερα πρέπει να τη σταματήσω;", "έναν μήνα"],
    ["Πού μένουν τα κλειδιά;", "ντουλάπι"],
    ["Καθαρίζουν και τζάμια;", null],
  ] },
  { set: 3, name: 'library', text: `# Town library: how it works

A library card is free for everyone under 18. Adults pay 10 euros a year. To get a card, bring an identity card and proof of address to the front desk.

You can borrow up to 12 items at the same time. Books go home for four weeks, films and games for one week. You can extend a loan twice, online or by telephone, unless another reader has reserved the item.

If you bring something back late, you pay 20 cents per item and day. When a book is lost or damaged, you pay the price of a new one.

The library is open Tuesday to Friday from 10 am to 7 pm and Saturday from 10 am to 2 pm. On Mondays and Sundays it is closed. Outside these hours you can use the return box beside the entrance.

There are eight computers on the first floor. You may use them for one hour a day. Printing costs 10 cents a page. The reading room upstairs is a quiet room, so please take phone calls outside.

Food is not allowed in the library. Water in a closed bottle is fine.

Story time for children between three and six takes place every Wednesday at 16:00. No registration is needed.

Telephone: 0800 555 0110. Mail: desk@library.example
`, questions: [
    ["How much is a library card?", "free"],
    ["What do I need to get a card?", "identity card"],
    ["How many books can I borrow?", "12 items"],
    ["How long can I keep a book?", "four weeks"],
    ["How long can I keep a film?", "one week"],
    ["Can I renew a loan?", "extend a loan"],
    ["What does it cost if I am late?", "20 cents"],
    ["What if I lose a book?", "price of a new one"],
    ["Is it open on Sunday?", "closed"],
    ["When does it open on Saturday?", "10 am"],
    ["Where can I return books at night?", "return box"],
    ["How much is printing?", "10 cents"],
    ["How long can I use a computer?", "one hour"],
    ["Can I eat there?", "Food is not allowed"],
    ["When is story time?", "16:00"],
    ["Do I need to register for story time?", "No registration"],
    ["Can I make phone calls?", "outside"],
    ["What is the email address?", "desk@library.example"],
    ["Do you lend e-books?", null],
  ] },
  { set: 3, name: 'trainpass', text: `# Conditions of the summer rail pass

The pass is valid from 1 June to 31 August 2027 on all regional trains. It is not valid on night trains and express trains.

It costs €89 for adults and €45 for travellers under 27. Children under six travel free with an adult.

The pass is personal. Write your name on it before the first journey and carry a photo identity card. A pass without a name is not valid.

You may take a bicycle with you from Monday to Friday after 9:00, and all day at weekends. A bicycle ticket costs €5 a day. Folding bikes count as luggage and travel free.

If your train is more than 60 minutes late, you can ask for €10 back. Send the form with the pass number to claims@rail.example within a month.

A lost pass is not replaced. You can return an unused pass until 31 May for the full price, minus a fee of €7.50.

You do not need to reserve a seat. Groups of ten or more should tell us a week before.
`, questions: [
    ["How much is the pass?", "€89"],
    ["How much does it cost for students under 27?", "€45"],
    ["How long is it valid?", "1 June"],
    ["Can I use it on express trains?", "not valid"],
    ["Do children pay?", "free"],
    ["Can I take my bike?", "bicycle"],
    ["How much is a bike ticket?", "€5"],
    ["What if my train is late?", "€10 back"],
    ["I lost my pass", "not replaced"],
    ["Can I return the pass?", "unused pass"],
    ["Do I need a seat reservation?", "do not need"],
    ["What do I have to write on it?", "name"],
    ["Do I have to show ID?", "photo identity"],
    ["Can I give the pass to a friend?", "personal"],
    ["Is there wifi on the train?", null],
    ["Until when can I return it?", "31 May"],
  ] },
  { set: 3, name: 'jobmail', text: `Dear applicant,

we are happy to offer you the position of night receptionist, starting on 1 March 2027. You will work 32 hours a week on four nights, from 22:00 to 06:00. Your pay is £14.20 an hour, with 25% more on Sundays and public holidays.

You have 25 days of paid holiday a year. The trial period lasts three months. During this time either of us can end the contract with one week's notice, later with one month's.

A uniform is provided. You wash it yourself. There is a free meal in every shift, and a locker for your things. A parking space behind the hotel costs nothing for staff.

On your first day, come to the back entrance at 21:30 and ask for the duty manager. Please bring your passport, your bank details and two photos.

To accept, sign the attached copy and send it back by 5 February 2027. If you have questions, call the personnel office on 0800 555 0166 between 9:00 and 16:00.

Wages are paid on the last working day of the month. If you are ill, let us know at least four hours before your shift. From the third day we need a certificate from your doctor.
`, questions: [
    ["When do I start?", "1 March 2027"],
    ["How much do I earn?", "£14.20"],
    ["How many hours a week do I work?", "32 hours"],
    ["What are the working hours?", "22:00"],
    ["How many days of holiday do I get?", "25 days"],
    ["How long is the trial period?", "three months"],
    ["What is the notice during the trial?", "one week"],
    ["Do I get more on Sundays?", "25%"],
    ["Do I need to buy a uniform?", "provided"],
    ["Is there food?", "free meal"],
    ["Where can I park?", "behind the hotel"],
    ["What do I bring on the first day?", "passport"],
    ["What time do I have to be there on the first day?", "21:30"],
    ["By when do I have to answer?", "5 February 2027"],
    ["When do I get paid?", "last working day"],
    ["What do I do when I am sick?", "four hours"],
    ["When do I need a doctor’s certificate?", "third day"],
    ["Who do I call with questions?", "0800 555 0166"],
    ["Is there a pension?", null],
  ] },
  { set: 3, name: 'app', text: `# Help for Tidy Notes

## Which devices does it run on?

Tidy Notes runs on iPhone, Android and in every browser. There is no program for Windows, but you can use the browser there.

## What does it cost?

The free version keeps up to 200 notes. Tidy Plus has no limit and costs $3 a month or $30 a year.

## How do I cancel Plus?

Open Settings, choose Subscription and press Cancel. You keep Plus until the end of the time you have paid for. We do not refund single months.

## I forgot my password

Press "Forgot password" on the first screen. We send you a link that works for 30 minutes. If no mail arrives, look in your spam folder.

## Can I share a note?

Yes. Open the note, press Share and type the other person's address. They can read it, and also change it if you allow that.

## Is my data safe?

Notes are encrypted on the way and on our servers, which are in Ireland. Nobody here can read them. We make a backup every night and keep it for 14 days.

## I deleted a note by mistake

Deleted notes stay in the bin for 30 days. Open the bin and press Restore.

## How do I delete my account?

Settings, Account, Delete account. Everything is gone for good after seven days. Download your notes before you do this.

## Does it work offline?

Yes, on phones. Changes are sent as soon as you are online again.
`, questions: [
    ["Is there a Windows version?", "no program for Windows"],
    ["How much is Plus?", "$3"],
    ["How many notes can I have for free?", "200 notes"],
    ["How do I cancel my subscription?", "Subscription"],
    ["Do I get a refund?", "do not refund"],
    ["I forgot my password", "Forgot password"],
    ["How long is the reset link valid?", "30 minutes"],
    ["The email does not arrive", "spam"],
    ["How can I share a note?", "press Share"],
    ["Where are the servers?", "Ireland"],
    ["Is it encrypted?", "encrypted"],
    ["How often do you make backups?", "every night"],
    ["How do I get a deleted note back?", "Restore"],
    ["How long are deleted notes kept?", "30 days"],
    ["Can I use it without internet?", "on phones"],
    ["How do I delete my account?", "Delete account"],
    ["Can I use it on Android?", "Android"],
    ["Does it have a dark mode?", null],
  ] },
  { set: 3, name: 'move', text: `# Quote for your move

Quote number 5521, valid until 15 March 2027.

From: 3 Old Road, third floor, no lift. To: 90 New Avenue, ground floor.

We come on Friday 26 March 2027 between 7:30 and 8:00 with a lorry and three people. The move takes about six hours.

The price is £640 including VAT. It covers the drive, the work and insurance up to £20,000. Each hour above eight costs £70 more. Packing your things is not part of the price; we can do it for £180.

You get 40 boxes from us two weeks before. Return them within a month, folded. Tape and paper are extra: £25.

Please empty and defrost the fridge the day before. We do not carry plants, paint or gas bottles. A piano has to be agreed beforehand and costs £150.

You pay a third when you order and the rest in cash or by card on the day of the move. If you call off the move less than seven days before, we charge half the price.

Please keep a space of 12 metres free in front of both houses. If you need a parking permit, the town hall gives one for £15.

Damage must be reported in writing within 7 days.
`, questions: [
    ["When do you come?", "26 March 2027"],
    ["What time do you arrive?", "7:30"],
    ["How long does the move take?", "six hours"],
    ["How much is the move?", "£640"],
    ["What if it takes longer?", "£70"],
    ["Do you pack my things?", "£180"],
    ["How many boxes do I get?", "40 boxes"],
    ["When do I get the boxes?", "two weeks before"],
    ["Do I have to give the boxes back?", "Return them"],
    ["What do you not transport?", "plants"],
    ["How much is it for a piano?", "£150"],
    ["How can I pay?", "in cash or by card"],
    ["What happens if I cancel?", "half the price"],
    ["How much is the insurance?", "£20,000"],
    ["How long do I have to report damage?", "7 days"],
    ["What should I do with the fridge?", "defrost"],
    ["How many people come?", "three people"],
    ["Until when is the offer valid?", "15 March 2027"],
    ["Do you store furniture?", null],
  ] },
  { set: 3, name: 'iatreio', text: `# Οδοντιατρείο: πληροφορίες για τους ασθενείς

Δεχόμαστε με ραντεβού, Δευτέρα έως Πέμπτη 09:00-14:00 και 17:00-20:30, Παρασκευή μόνο το πρωί. Κλείνετε ραντεβού στο 210 555 0144 ή από την ιστοσελίδα μας.

Αν δεν μπορείτε να έρθετε, ειδοποιήστε μας μία ημέρα πριν. Διαφορετικά χρεώνουμε 20 ευρώ.

Ο καθαρισμός κοστίζει 50 ευρώ και διαρκεί 40 λεπτά. Ένα απλό σφράγισμα κοστίζει 60 ευρώ. Για παιδιά έως 12 ετών ο πρώτος έλεγχος είναι δωρεάν.

Πληρώνετε με κάρτα ή μετρητά. Για θεραπείες πάνω από 300 ευρώ γίνονται έως έξι άτοκες δόσεις.

Μετά από εξαγωγή μην καπνίσετε και μην πιείτε με καλαμάκι για 48 ώρες. Δαγκώστε τη γάζα για 30 λεπτά. Βάλτε πάγο εξωτερικά. Αν η αιμορραγία δεν σταματάει, καλέστε στο κινητό 6900 000 111.

Το ιατρείο είναι στον δεύτερο όροφο, με ασανσέρ. Το μετρό είναι στα 300 μέτρα. Πάρκινγκ υπάρχει στο υπόγειο και είναι δωρεάν για μία ώρα.

Φέρτε μαζί σας τον ΑΜΚΑ και τις τελευταίες ακτινογραφίες, αν έχετε.
`, questions: [
    ["Πόσο κοστίζει ο καθαρισμός;", "50 ευρώ"],
    ["Πόσο κρατάει ο καθαρισμός;", "40 λεπτά"],
    ["Πόσο κάνει ένα σφράγισμα;", "60 ευρώ"],
    ["Είστε ανοιχτά την Παρασκευή το απόγευμα;", "μόνο το πρωί"],
    ["Τι ώρες δέχεστε;", "09:00-14:00"],
    ["Πώς κλείνω ραντεβού;", "210 555 0144"],
    ["Τι γίνεται αν δεν έρθω;", "20 ευρώ"],
    ["Μπορώ να πληρώσω με δόσεις;", "δόσεις"],
    ["Πότε μπορώ να καπνίσω μετά την εξαγωγή;", "48 ώρες"],
    ["Τι κάνω αν δεν σταματάει το αίμα;", "6900 000 111"],
    ["Σε ποιον όροφο είστε;", "δεύτερο όροφο"],
    ["Έχει πάρκινγκ;", "υπόγειο"],
    ["Πόσο μακριά είναι το μετρό;", "300 μέτρα"],
    ["Τι πρέπει να φέρω;", "ΑΜΚΑ"],
    ["Δέχεστε κάρτα;", "κάρτα"],
    ["Πόσο πληρώνουν τα παιδιά;", "δωρεάν"],
    ["Κάνετε εμφυτεύματα;", null],
  ] },
  { set: 3, name: 'aggelia', text: `# Διαμέρισμα προς πώληση

Πωλείται διαμέρισμα 78 τ.μ. στον τρίτο όροφο πολυκατοικίας του 1998. Έχει δύο υπνοδωμάτια, ένα μπάνιο και κουζίνα με παράθυρο. Ανακαινίστηκε το 2021.

Η τιμή είναι 165.000 ευρώ και συζητιέται λίγο. Τα κοινόχρηστα είναι περίπου 45 ευρώ τον μήνα.

Η θέρμανση είναι ατομική με φυσικό αέριο. Υπάρχει κλιματισμός στο σαλόνι. Τα κουφώματα είναι διπλά. Ενεργειακή κλάση Β.

Έχει αποθήκη 5 τ.μ. στο υπόγειο και μία θέση πάρκινγκ στην πυλωτή. Το μπαλκόνι βλέπει σε πάρκο.

Το σχολείο είναι στα 200 μέτρα και η στάση του λεωφορείου ακριβώς απέξω. Για το μετρό θέλει δέκα λεπτά με τα πόδια.

Είναι ελεύθερο από την 1η Μαΐου 2027. Το δείχνουμε Σάββατο 11:00 με 14:00, κατόπιν συνεννόησης. Τηλέφωνο: 6900 000 222. Μεσίτες να μην ενοχλούν.
`, questions: [
    ["Πόσο κοστίζει;", "165.000"],
    ["Πόσα τετραγωνικά είναι;", "78 τ.μ."],
    ["Σε ποιον όροφο είναι;", "τρίτο όροφο"],
    ["Πόσα υπνοδωμάτια έχει;", "δύο υπνοδωμάτια"],
    ["Πότε χτίστηκε;", "1998"],
    ["Πόσο είναι τα κοινόχρηστα;", "45 ευρώ"],
    ["Τι θέρμανση έχει;", "φυσικό αέριο"],
    ["Έχει πάρκινγκ;", "πυλωτή"],
    ["Έχει κλιματισμό;", "σαλόνι"],
    ["Από πότε είναι ελεύθερο;", "1η Μαΐου 2027"],
    ["Πότε μπορώ να το δω;", "11:00"],
    ["Ποιο είναι το τηλέφωνο;", "6900 000 222"],
    ["Πόσο μακριά είναι το σχολείο;", "200 μέτρα"],
    ["Έχει αποθήκη;", "αποθήκη"],
    ["Επιτρέπονται κατοικίδια;", null],
  ] },
  { set: 3, name: 'paidikos', text: `# Παιδικός σταθμός: πρώτες μέρες

Ο σταθμός ανοίγει στις 7:00 και κλείνει στις 16:00. Τα παιδιά έρχονται το αργότερο ως τις 9:00. Αν κάποιος άλλος πάρει το παιδί, μας δίνετε γραπτή άδεια.

Την πρώτη εβδομάδα το παιδί μένει δύο ώρες και ο γονιός είναι μαζί του. Από τη δεύτερη εβδομάδα μένει μόνο του.

Στην τσάντα βάζετε μια αλλαξιά ρούχα, παντόφλες, σεντονάκι και ένα αγαπημένο παιχνίδι. Γράψτε το όνομα του παιδιού σε όλα.

Το φαγητό το ετοιμάζουμε εμείς. Μη στέλνετε γλυκά και ξηρούς καρπούς. Αν το παιδί έχει αλλεργία, φέρτε βεβαίωση γιατρού.

Με πυρετό το παιδί μένει σπίτι και επιστρέφει 24 ώρες αφού πέσει ο πυρετός. Φάρμακα δεν δίνουμε.

Τα τροφεία είναι 60 ευρώ τον μήνα και πληρώνονται ως τις 5. Για αδέλφια η έκπτωση είναι 50%.

Ο σταθμός κλείνει τον Αύγουστο, δύο εβδομάδες τα Χριστούγεννα και δύο το Πάσχα.
`, questions: [
    ["Τι ώρα ανοίγει;", "7:00"],
    ["Τι ώρα κλείνει;", "16:00"],
    ["Μέχρι τι ώρα μπορώ να φέρω το παιδί;", "9:00"],
    ["Μπορεί να το πάρει η γιαγιά;", "γραπτή άδεια"],
    ["Πόσο μένει την πρώτη εβδομάδα;", "δύο ώρες"],
    ["Τι βάζω στην τσάντα;", "παντόφλες"],
    ["Μπορώ να στείλω γλυκά;", "Μη στέλνετε γλυκά"],
    ["Τι κάνω αν έχει αλλεργία;", "βεβαίωση"],
    ["Πότε μπορεί να γυρίσει μετά από πυρετό;", "24 ώρες"],
    ["Δίνετε φάρμακα;", "δεν δίνουμε"],
    ["Πόσο κοστίζει τον μήνα;", "60 ευρώ"],
    ["Πόση έκπτωση έχουν τα αδέλφια;", "50%"],
    ["Πότε κλείνει για διακοπές;", "Αύγουστο"],
    ["Μέχρι πότε πληρώνω;", "τις 5"],
    ["Έχει κάμερες;", null],
  ] },
  { set: 4, name: 'pool', text: `# Swimming pool Westfield: house rules

Opening times: Monday to Friday 6:30 to 21:00, Saturday and Sunday 8:00 to 19:00. Last entry is one hour before closing.

A day ticket costs €5.50, for children and pensioners €3. A card for ten visits costs €48 and is valid for two years.

Children under eight may only come in with an adult. Please shower before you enter the water. Swimming caps are recommended but not required. Do not run beside the pool, and do not jump in from the side.

Lockers take a €1 coin, which you get back. We are not liable for things that are lost or stolen.

The sauna is for guests over 16 and costs €4 extra. Towels can be rented for €2.

On Tuesday evenings from 19:00 the large pool is kept for the swimming club.

Food may be eaten in the café and on the lawn only. Glass bottles are forbidden.
`, questions: [
    ["When is it open on Saturday?", "8:00 to 19:00"],
    ["When is the last entry?", "one hour"],
    ["How much is a day ticket?", "€5.50"],
    ["How much do children pay?", "€3"],
    ["How long is the ten-visit card valid?", "two years"],
    ["Can my son swim alone?", "under eight"],
    ["Do I have to wear a swimming cap?", "not required"],
    ["Do I get the locker coin back?", "get back"],
    ["How much is the sauna?", "€4"],
    ["How old do I have to be for the sauna?", "16"],
    ["Can I rent a towel?", "rented"],
    ["When does the club train?", "Tuesday"],
    ["Where can I eat?", "café"],
    ["Can I bring glass bottles?", "forbidden"],
    ["Is there a gym?", null],
    ["Do you have swimming lessons?", null],
    ["What happens if something is stolen?", "not liable"],
  ] },
  { set: 4, name: 'visa', text: `# Notes for exchange students

You must arrive before 15 September 2027. The welcome week is from 20 to 24 September and is compulsory.

Your room in the hall of residence costs €310 a month, bills included. The deposit is one month's rent. You collect the key at the porter's lodge, which is open day and night.

Within 14 days of arriving you have to register at the town hall. Take your passport, your rental contract and a photo.

You need health insurance for the whole stay. Students from the EU can use their European card.

You may work up to 20 hours a week during term and full time in the holidays.

A student card gives you free travel on buses and trams and a discount of 40% in the canteen. If you lose it, a new one costs €15.

Language courses are free and begin in the first week of October. The placement test is online and takes 45 minutes.

If you have a problem, talk to the exchange office in building C, room 104, or write to exchange@uni.example.
`, questions: [
    ["By when do I have to arrive?", "15 September 2027"],
    ["Is the welcome week mandatory?", "compulsory"],
    ["How much is the room?", "€310"],
    ["How much is the deposit?", "one month's rent"],
    ["Where do I get the key?", "lodge"],
    ["What do I need for the registration?", "passport"],
    ["How long do I have to register?", "14 days"],
    ["Do I need insurance?", "health insurance"],
    ["How many hours can I work?", "20 hours"],
    ["What does a new student card cost?", "€15"],
    ["What discount do I get in the canteen?", "40%"],
    ["How much is a language course?", "free"],
    ["How long is the placement test?", "45 minutes"],
    ["Where is the exchange office?", "building C"],
    ["Can I bring my cat?", null],
    ["Is the bus free?", "free travel"],
  ] },
  { set: 4, name: 'printer', text: `# Printer PX 20: short manual

Setting up: plug in the printer, load at least ten sheets of A4 paper and press the power button for three seconds. The green light blinks while the printer looks for your network.

To connect it to the wifi, open the app, choose Add printer and follow the steps. The printer only works with 2.4 GHz networks.

One black cartridge prints about 1,200 pages, a colour cartridge about 700. The app tells you when the ink is low. New cartridges have the number PX20-K and PX20-C.

If paper is stuck, switch the printer off, open the back door and pull the paper out slowly with both hands. If the prints have stripes, start the cleaning programme in the app. If nothing helps, reset the printer: hold the power button for ten seconds.

The printer prints 15 pages a minute. It prints on both sides automatically. It cannot scan or fax.

Do not use it outdoors. The room should have between 10 and 32 degrees.

You have two years of guarantee. Damage from ink that is not ours is not covered.
`, questions: [
    ["How do I connect it to wifi?", "Add printer"],
    ["How many pages does a black cartridge print?", "1,200 pages"],
    ["The paper is stuck", "open the back door"],
    ["Why are there stripes on my prints?", "cleaning"],
    ["How do I reset it?", "ten seconds"],
    ["How fast does it print?", "15 pages"],
    ["Can it scan?", "cannot scan"],
    ["Does it print on both sides?", "both sides"],
    ["Can I use it outside?", "outdoors"],
    ["How long is the guarantee?", "two years"],
    ["What does the green light mean?", "network"],
    ["Which cartridge do I need?", "PX20"],
    ["Does it work with 5 GHz?", "2.4 GHz"],
    ["How do I turn it on?", "power button"],
    ["How much does it weigh?", null],
    ["Can I print photos?", null],
  ] },
  { set: 4, name: 'gamos', text: `# Αίθουσα εκδηλώσεων: όροι κράτησης

Η αίθουσα χωράει 180 καθιστούς ή 250 όρθιους. Διαθέτει κήπο, σκηνή και ηχοσύστημα.

Το ενοίκιο είναι 900 ευρώ για μία βραδιά, από τις 18:00 έως τις 03:00. Κάθε επιπλέον ώρα κοστίζει 100 ευρώ. Η καθαριότητα περιλαμβάνεται.

Για την κράτηση δίνετε 300 ευρώ προκαταβολή. Αν ακυρώσετε έως 60 ημέρες πριν, την παίρνετε πίσω. Αργότερα δεν επιστρέφεται.

Το φαγητό μπορείτε να το φέρετε εσείς ή να το αναλάβει συνεργάτης μας, από 25 ευρώ το άτομο. Τα ποτά τα αγοράζετε μόνο από εμάς.

Μετά τα μεσάνυχτα η μουσική στον κήπο σταματάει. Δεν επιτρέπονται πυροτεχνήματα. Τη διακόσμηση μπορείτε να τη βάλετε από το πρωί της ίδιας ημέρας.

Υπάρχουν 70 θέσεις στάθμευσης. Για το κλειδί μιλάτε με τον υπεύθυνο στο 6900 000 333.
`, questions: [
    ["Πόσα άτομα χωράει;", "180"],
    ["Πόσο κοστίζει η αίθουσα;", "900 ευρώ"],
    ["Μέχρι τι ώρα μπορούμε να μείνουμε;", "03:00"],
    ["Πόσο κάνει η επιπλέον ώρα;", "100 ευρώ"],
    ["Πόση είναι η προκαταβολή;", "300 ευρώ"],
    ["Παίρνω πίσω την προκαταβολή αν ακυρώσω;", "πίσω"],
    ["Μπορούμε να φέρουμε δικό μας φαγητό;", "φέρετε εσείς"],
    ["Μπορώ να φέρω δικά μου ποτά;", "μόνο από εμάς"],
    ["Πόσο κοστίζει το φαγητό;", "25 ευρώ"],
    ["Επιτρέπονται πυροτεχνήματα;", "Δεν επιτρέπονται"],
    ["Μέχρι πότε παίζει μουσική στον κήπο;", "μεσάνυχτα"],
    ["Πότε μπορώ να στολίσω;", "πρωί"],
    ["Έχει πάρκινγκ;", "70 θέσεις"],
    ["Ποιος έχει το κλειδί;", "υπεύθυνο"],
    ["Έχει κλιματισμό;", null],
    ["Ποιος καθαρίζει;", "καθαριότητα"],
  ] },
  { set: 4, name: 'farmaki', text: `# Συσκευή μέτρησης πίεσης: οδηγίες

Μετράτε την πίεση δύο φορές την ημέρα, πρωί και βράδυ, πάντα την ίδια ώρα. Πριν από τη μέτρηση καθίστε ήσυχα για πέντε λεπτά. Μην πίνετε καφέ και μην καπνίζετε μισή ώρα πριν.

Φορέστε το περιβραχιόνιο στο αριστερό χέρι, δύο εκατοστά πάνω από τον αγκώνα. Πατήστε το μπλε κουμπί και μη μιλάτε όσο μετράει.

Η συσκευή κρατάει στη μνήμη 90 μετρήσεις. Για να τις σβήσετε, κρατήστε πατημένο το κουμπί M για πέντε δευτερόλεπτα.

Θέλει τέσσερις μπαταρίες ΑΑ, που φτάνουν για περίπου 300 μετρήσεις. Όταν ανάβει το σύμβολο της μπαταρίας, αλλάξτε τις όλες μαζί.

Αν δείξει Err 2, το περιβραχιόνιο είναι χαλαρό. Αν δείξει Err 5, οι μπαταρίες είναι αδύναμες.

Καθαρίζετε τη συσκευή με στεγνό πανί. Μην τη βρέχετε. Η εγγύηση ισχύει πέντε χρόνια με την απόδειξη.
`, questions: [
    ["Πόσες φορές μετράω την πίεση;", "δύο φορές"],
    ["Σε ποιο χέρι το φοράω;", "αριστερό"],
    ["Μπορώ να πιω καφέ πριν;", "Μην πίνετε"],
    ["Πόση ώρα πρέπει να κάθομαι πριν;", "πέντε λεπτά"],
    ["Πώς σβήνω τις μετρήσεις;", "κουμπί M"],
    ["Πόσες μετρήσεις κρατάει;", "90 μετρήσεις"],
    ["Τι μπαταρίες θέλει;", "ΑΑ"],
    ["Πόσο κρατάνε οι μπαταρίες;", "300 μετρήσεις"],
    ["Τι σημαίνει Err 2;", "χαλαρό"],
    ["Τι σημαίνει το Err 5;", "αδύναμες"],
    ["Πώς την καθαρίζω;", "στεγνό πανί"],
    ["Πόσα χρόνια εγγύηση έχει;", "πέντε χρόνια"],
    ["Μπορώ να μιλάω όσο μετράει;", "μη μιλάτε"],
    ["Ποια είναι η φυσιολογική πίεση;", null],
    ["Πού το αγοράζω;", null],
  ] },
  { set: 4, name: 'cook', text: `# Cooking class: what to expect

The class takes place in our kitchen at 14 Garden Street on 8 May 2027. We begin at 11:00 and finish at about 15:00. Please be there ten minutes early.

There are at most twelve people in a group. The chef speaks English and Greek.

You cook four dishes and eat them together at the end. Wine and water are included. Aprons and knives are here; bring comfortable shoes and a box for leftovers.

The class costs €75 per person. Children from ten years can take part for half the price.

Tell us about allergies at least three days before. We can cook without meat for you, but not without gluten.

If you cannot come, somebody else may take your place. We return the money up to a week before the class. If we have to cancel, you get everything back.

The kitchen is on the ground floor and has no steps. The nearest metro station is Example Square, five minutes on foot.
`, questions: [
    ["Where is the class?", "14 Garden Street"],
    ["What time does it start?", "11:00"],
    ["When is it over?", "15:00"],
    ["How many people are in a group?", "twelve people"],
    ["What language is it in?", "English"],
    ["Is wine included?", "included"],
    ["What should I bring?", "shoes"],
    ["How much is it?", "€75"],
    ["How much do children pay?", "half the price"],
    ["Can I bring my eight-year-old?", "ten years"],
    ["I have an allergy", "three days"],
    ["Is there a vegetarian option?", "without meat"],
    ["Can I get my money back?", "return the money"],
    ["What if I cannot come?", "take your place"],
    ["Is it wheelchair accessible?", "no steps"],
    ["How do I get there by metro?", "Example Square"],
    ["How early should I be there?", "ten minutes"],
    ["Can I take photos?", null],
    ["How many dishes do we cook?", "four dishes"],
  ] },
];
