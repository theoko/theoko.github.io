// Made-up contracts, leases and other papers in plain prose, most of them without headings, each with questions and what the answer has to name. An empty answer means that the document does not say it.
export const CONTRACTS = [
  { name: "shortlease", text: `# Lease of a flat

The tenant pays 640 euros each month, before the fifth of the month.
The deposit is two rents and is given back within 30 days of the end of the lease on 31 August 2027.
The owner pays for repairs of the boiler.
`, questions: [
    ["How much is the rent?", "640 euros"],
    ["What is the rent?", "640 euros"],
    ["When does the lease end?", "31 August 2027"],
    ["How much is the deposit?", "two rents"],
    ["When do I get the deposit back?", "30 days"],
    ["When is the rent due?", "fifth"],
    ["What do I pay each month?", "640 euros"],
    ["Until when is the lease?", "31 August 2027"],
    ["How long is the lease?", "31 August 2027"],
    ["Who pays for the boiler?", ""],
  ] },
  { name: "misthotirio", text: `# Μισθωτήριο

Ο ενοικιαστής πληρώνει 640 ευρώ κάθε μήνα, πριν από την πέμπτη μέρα.
Η εγγύηση είναι δύο ενοίκια και επιστρέφεται μέσα σε 30 μέρες από τη λήξη της μίσθωσης στις 31 Αυγούστου 2027.
Ο ιδιοκτήτης πληρώνει τις επισκευές του λέβητα.
`, questions: [
    ["Πόσο είναι το ενοίκιο;", "640 ευρώ"],
    ["Πότε λήγει η μίσθωση;", "31 Αυγούστου 2027"],
    ["Πόση είναι η εγγύηση;", "δύο ενοίκια"],
    ["Πότε παίρνω πίσω την εγγύηση;", "30 μέρες"],
    ["Πότε πληρώνω το ενοίκιο;", "πέμπτη μέρα"],
    ["Μέχρι πότε ισχύει το μισθωτήριο;", "31 Αυγούστου 2027"],
    ["ενοίκιο", "640 ευρώ"],
  ] },
  { name: "letter", text: `# Private residential tenancy

1. The flat at 12 Mill Lane is let from 1 October 2026 for a period of two years.

2. The tenant shall pay the landlord £1,150 per calendar month in advance, on or before the 1st day of each month, by bank transfer.

3. A sum equal to one and a half months' rent is held as security and shall be returned, without interest, within fourteen days of the tenant leaving, less any money owed.

4. Either side may bring this agreement to an end by giving two months' notice in writing. After the first year one month is enough for the tenant.

5. The tenant pays for gas, electricity and water. The landlord pays the council tax and the building insurance.

6. The landlord may raise the rent once in twelve months, by no more than 4%, and must say so six weeks before.

7. Sub-letting is not permitted. A cat or a small dog may be kept if the landlord has agreed in writing.
`, questions: [
    ["How much is the rent?", "£1,150"],
    ["When does the tenancy start?", "1 October 2026"],
    ["How long is the tenancy?", "two years"],
    ["How much is the deposit?", "one and a half months' rent"],
    ["When is the deposit returned?", "fourteen days"],
    ["When do I have to pay the rent?", "1st day of each month"],
    ["How much notice do I have to give?", "two months"],
    ["How much can the rent go up?", "4%"],
    ["How often can the rent be raised?", "once in twelve months"],
    ["Can I sublet the flat?", "not permitted"],
    ["Can I keep a cat?", "may be kept"],
    ["What is the notice after a year?", "one month"],
  ] },
  { name: "work", text: `# Contract of employment

You start on 4 January 2027 as a shop assistant. The first three months are a trial period, in which either of us can end the contract with one week's notice. After that the notice is one month.

We pay you €1,280 gross each month, on the last working day, into your bank account. In December you receive one more monthly salary.

You work 40 hours a week, from Tuesday to Saturday, with a break of 30 minutes each day. Overtime is paid at 125%.

You have 22 days of paid holiday a year. Please ask for them three weeks ahead.

If you are ill, call the shop before 9:00 and send a doctor's note from the third day.
`, questions: [
    ["How much do I earn?", "€1,280"],
    ["What is my salary?", "€1,280"],
    ["When do I start?", "4 January 2027"],
    ["How many hours do I work?", "40 hours"],
    ["How many days of holiday do I have?", "22 days"],
    ["How long is the trial period?", "three months"],
    ["How much notice do I have to give?", "one week"],
    ["When do I get paid?", "last working day"],
    ["How long is the break?", "30 minutes"],
    ["How much is overtime?", "125%"],
    ["When do I have to call if I am ill?", "9:00"],
    ["How early must I ask for holiday?", "three weeks"],
    ["When do I need a doctor's note?", "third day"],
  ] },
  { name: "ergo", text: `# Σύμβαση έργου

Ο ανάδοχος παραδίδει την ιστοσελίδα έως τις 15 Μαρτίου 2027. Για κάθε εβδομάδα καθυστέρησης αφαιρούνται 100 ευρώ από την αμοιβή.

Η αμοιβή συμφωνείται σε 3.200 ευρώ συν ΦΠΑ 24%. Το 30% πληρώνεται με την υπογραφή και το υπόλοιπο μέσα σε δέκα μέρες από την παράδοση.

Ο πελάτης έχει δικαίωμα για δύο γύρους αλλαγών. Κάθε επιπλέον γύρος κοστίζει 150 ευρώ.

Η σύμβαση λήγει στις 30 Ιουνίου 2027. Όποιος θέλει να τη διακόψει νωρίτερα ειδοποιεί έναν μήνα πριν.

Ο ανάδοχος διορθώνει δωρεάν λάθη για έξι μήνες μετά την παράδοση.
`, questions: [
    ["Πότε παραδίδεται η ιστοσελίδα;", "15 Μαρτίου 2027"],
    ["Πόση είναι η αμοιβή;", "3.200 ευρώ"],
    ["Πόσο κοστίζει η ιστοσελίδα;", "3.200 ευρώ"],
    ["Τι γίνεται αν καθυστερήσει;", ""],
    ["Πόσο είναι το πρόστιμο για την καθυστέρηση;", "100 ευρώ"],
    ["Πόσα λεφτά δίνω με την υπογραφή;", "30%"],
    ["Πόσο κοστίζει ένας γύρος αλλαγών ακόμα;", "150 ευρώ"],
    ["Πότε λήγει η σύμβαση;", "30 Ιουνίου 2027"],
    ["Πόσο πριν πρέπει να ειδοποιήσω για διακοπή;", "έναν μήνα"],
    ["Για πόσο καιρό διορθώνει λάθη;", "έξι μήνες"],
    ["Πόσο είναι ο ΦΠΑ;", "24%"],
    ["Πόσους γύρους αλλαγών έχω;", "δύο γύρους"],
  ] },
  { name: "kinito", text: `# Συμβόλαιο κινητής τηλεφωνίας

Η σύμβαση είναι ορισμένου χρόνου, για 24 μήνες, και ξεκινά την 1η Φεβρουαρίου 2027.

Πάγιο: 19,90 € τον μήνα. Περιλαμβάνονται 500 λεπτά ομιλίας και 20 GB. Αν τα ξεπεράσετε, κάθε λεπτό χρεώνεται 0,15 €.

Αν διακόψετε πριν από τη λήξη, πληρώνετε τέλος αποδέσμευσης 90 €.

Μπορείτε να υπαναχωρήσετε χωρίς κόστος μέσα σε 14 μέρες από την υπογραφή.

Ο λογαριασμός εκδίδεται στις 5 κάθε μήνα και πληρώνεται μέσα σε 20 μέρες. Για βλάβες καλέστε στο 13888.
`, questions: [
    ["Πόσο κρατάει η σύμβαση;", "24 μήνες"],
    ["Πόσο πληρώνω τον μήνα;", "19,90 €"],
    ["Πόσο είναι το πάγιο;", "19,90 €"],
    ["Πόσα λεπτά έχω;", "500 λεπτά"],
    ["Πόσα gb έχω;", "20 GB"],
    ["Πόσο κοστίζει να διακόψω;", "90 €"],
    ["Πόσες μέρες έχω για υπαναχώρηση;", "14 μέρες"],
    ["Πότε βγαίνει ο λογαριασμός;", "5 κάθε μήνα"],
    ["Πόσες μέρες έχω για να πληρώσω τον λογαριασμό;", "20 μέρες"],
    ["Πού τηλεφωνώ για βλάβη;", "13888"],
    ["Πότε ξεκινά η σύμβαση;", "1η Φεβρουαρίου 2027"],
    ["Πότε λήγει το συμβόλαιο;", "24 μήνες"],
  ] },
  { name: "loan", text: `# Loan between two friends

I lend you $6,000 today, 10 February 2027. You pay it back in 24 monthly payments of $260, the first one on 1 April 2027. That is an interest of 4% a year.

You may pay everything back earlier, at no cost.

If a payment is more than 15 days late, you owe $20 on top of it.
`, questions: [
    ["How much do I owe?", "$6,000"],
    ["How much is each payment?", "$260"],
    ["When is the first payment?", "1 April 2027"],
    ["What is the interest?", "4%"],
    ["Can I pay it back earlier?", "may pay"],
    ["How much is the fee for a late payment?", "$20"],
    ["How many payments are there?", "24 monthly payments"],
    ["How much did you lend me?", "$6,000"],
  ] },
  { name: "room", text: `# Room to let, house rules

Rent for the room is 420 a month in euros, bills included. The room is free from 15 January 2027 and can be had until 30 June 2027.

A deposit of one month's rent is paid when you get the keys. You have it back two weeks after you move out.

Quiet hours are from 23:00 to 7:00. Guests may stay for three nights at most.

The bins go out on Monday and Thursday. The rent goes to the account of the owner by the 3rd of each month.
`, questions: [
    ["How much is the rent?", "420"],
    ["When is the room free?", "15 January 2027"],
    ["How much is the deposit?", "one month's rent"],
    ["When do I get my deposit back?", "two weeks"],
    ["How long can guests stay?", "three nights"],
    ["When do I pay the rent?", "3rd of each month"],
    ["Until when can I have the room?", "30 June 2027"],
    ["When are the quiet hours?", "23:00 to 7:00"],
  ] },
  { name: "flat", text: `# Ιδιωτικό συμφωνητικό μίσθωσης κατοικίας

Ο εκμισθωτής εκμισθώνει στον μισθωτή διαμέρισμα 75 τ.μ. στον τρίτο όροφο.

Η διάρκεια της μίσθωσης ορίζεται σε τρία έτη και αρχίζει την 1η Μαρτίου 2027 και λήγει την 28η Φεβρουαρίου 2030.

Το μηνιαίο μίσθωμα ορίζεται σε 580 ευρώ και καταβάλλεται το πρώτο πενθήμερο κάθε μήνα στον λογαριασμό του εκμισθωτή.

Ο μισθωτής κατέβαλε ως εγγύηση ποσό 1.160 ευρώ, το οποίο επιστρέφεται άτοκα έναν μήνα μετά την αποχώρησή του.

Το μίσθωμα αναπροσαρμόζεται κάθε χρόνο κατά 3%.

Ο μισθωτής μπορεί να καταγγείλει τη μίσθωση με προειδοποίηση τριών μηνών. Απαγορεύεται η υπεκμίσθωση. Τα κοινόχρηστα βαρύνουν τον μισθωτή.
`, questions: [
    ["Πόσο είναι το ενοίκιο;", "580 ευρώ"],
    ["Πόσο είναι το μίσθωμα;", "580 ευρώ"],
    ["Πόση είναι η εγγύηση;", "1.160 ευρώ"],
    ["Πότε λήγει η μίσθωση;", "28η Φεβρουαρίου 2030"],
    ["Πότε αρχίζει;", "1η Μαρτίου 2027"],
    ["Πόσα χρόνια είναι η μίσθωση;", "τρία έτη"],
    ["Πότε μου επιστρέφεται η εγγύηση;", "έναν μήνα"],
    ["Πόσο ανεβαίνει το ενοίκιο κάθε χρόνο;", "3%"],
    ["Πόσα τετραγωνικά είναι;", "75 τ.μ."],
    ["Πόσο νωρίτερα πρέπει να ειδοποιήσω για να φύγω;", "τριών μηνών"],
    ["Μπορώ να υπενοικιάσω;", ""],
    ["Πότε πληρώνω το ενοίκιο;", "κάθε μήνα"],
  ] },
  { name: "care", text: `# Agreement for home care

Our nurse visits Mrs Example on Mondays, Wednesdays and Fridays from 10:00 to 12:00. Each visit costs $45.

The agreement runs from 1 March 2027 until 31 December 2027 and is renewed for six months unless one of us says no.

A visit that is called off less than 24 hours before is charged in full.

The bill comes at the end of the month and is due within ten days. In an emergency dial 112, for everything else call 210 000 0000.
`, questions: [
    ["How much is a visit?", "$45"],
    ["When does the agreement end?", "31 December 2027"],
    ["When does it start?", "1 March 2027"],
    ["What time does the nurse come?", "10:00 to 12:00"],
    ["When do I have to pay the bill?", "ten days"],
    ["Until when can I cancel a visit?", "24 hours"],
    ["How long is it renewed for?", "six months"],
    ["Which number do I call in an emergency?", "112"],
  ] },
  { name: "train", text: `# Πρακτική άσκηση

Η πρακτική άσκηση ξεκινά στις 8 Φεβρουαρίου 2027 και διαρκεί τέσσερις μήνες. Ο εργοδότης καταβάλλει 490 ευρώ μεικτά τον μήνα.

Το ωράριο είναι 9:00 με 15:00, Δευτέρα έως Παρασκευή. Δικαιούστε πέντε μέρες άδεια.

Η βεβαίωση δίνεται μέσα σε 15 μέρες από το τέλος της άσκησης.
`, questions: [
    ["Πότε ξεκινά η πρακτική;", "8 Φεβρουαρίου 2027"],
    ["Πόσο διαρκεί η πρακτική;", "τέσσερις μήνες"],
    ["Πόσα λεφτά παίρνω τον μήνα;", "490 ευρώ"],
    ["Πόσος είναι ο μισθός;", "490 ευρώ"],
    ["Πόσες μέρες άδεια έχω;", "πέντε μέρες"],
    ["Πότε παίρνω τη βεβαίωση;", "15 μέρες"],
    ["Πότε τελειώνει η πρακτική;", "τέσσερις μήνες"],
    ["Τι ώρες δουλεύω;", "9:00 με 15:00"],
  ] },
  { name: "storage", text: `# Self storage agreement

You rent unit 14 from 1 May 2027. The unit measures 6 square metres. The monthly charge is £85, taken by direct debit on the 1st of every month.

You must give us 14 days' notice to leave. If you leave earlier in the month we do not refund the rest.

We hold a deposit of £50, which we return within 7 days once the unit is empty and clean.

The gates open at 6 am and close at 10 pm. Do not store food, fuel or animals.

If the charge is not paid for 30 days we may lock the unit and add a late fee of £15.
`, questions: [
    ["How much is it per month?", "£85"],
    ["How big is the unit?", "6 square metres"],
    ["When do you take the money?", "1st of every month"],
    ["How much notice do I need to leave?", "14 days"],
    ["How much is the deposit?", "£50"],
    ["When do I get the deposit back?", "7 days"],
    ["When do the gates close?", "10 pm"],
    ["What is the late fee?", "£15"],
    ["Can I store food?", "Do not store"],
    ["When does the rent start?", "1 May 2027"],
    ["What happens after 30 days without payment?", ""],
  ] },
  { name: "free", text: `# Freelance agreement

The designer delivers the first draft by 20 January 2027 and the final files by 26 February 2027.

The client pays a fixed price of $4,500: a third on signing, a third with the first draft and the rest within 14 days after the final files.

Three rounds of changes are included. Further work is charged at $75 an hour.

The client may stop the project at any time and then pays for the hours worked so far.

The designer keeps the right to show the work after publication. Everything the client shares stays secret for two years.
`, questions: [
    ["When is the first draft due?", "20 January 2027"],
    ["When do I get the final files?", "26 February 2027"],
    ["How much does it cost?", "$4,500"],
    ["How many rounds of changes are included?", "Three rounds"],
    ["How much is an extra hour?", "$75"],
    ["How long must it stay secret?", "two years"],
    ["When is the last payment due?", "14 days"],
    ["Can I stop the project?", "may stop"],
  ] },
  { name: "schoolgr", text: `# Κανονισμός φροντιστηρίου

Τα μαθήματα αρχίζουν στις 13 Σεπτεμβρίου 2027 και τελειώνουν στις 31 Μαΐου 2028.

Τα δίδακτρα είναι 95 ευρώ τον μήνα και πληρώνονται ως τις 10 κάθε μήνα. Για δεύτερο παιδί της ίδιας οικογένειας γίνεται έκπτωση 20%.

Κάθε τμήμα έχει έως 8 μαθητές. Το μάθημα διαρκεί 50 λεπτά.

Αν ένας μαθητής λείψει, οι γονείς ειδοποιούν πριν από τις 14:00. Απουσίες πάνω από δύο εβδομάδες δεν χρεώνονται.

Η γραμματεία είναι ανοιχτή από τις 16:00 έως τις 21:00. Τηλέφωνο: 210 000 0000.
`, questions: [
    ["Πόσο κοστίζει τον μήνα;", "95 ευρώ"],
    ["Πόσα είναι τα δίδακτρα;", "95 ευρώ"],
    ["Μέχρι πότε πληρώνω;", "10 κάθε μήνα"],
    ["Πότε αρχίζουν τα μαθήματα;", "13 Σεπτεμβρίου 2027"],
    ["Πότε τελειώνουν τα μαθήματα;", "31 Μαΐου 2028"],
    ["Πόση έκπτωση έχει το δεύτερο παιδί;", "20%"],
    ["Πόσα παιδιά έχει κάθε τμήμα;", "8 μαθητές"],
    ["Πόση ώρα είναι το μάθημα;", "50 λεπτά"],
    ["Μέχρι τι ώρα ειδοποιώ αν λείψει;", "14:00"],
    ["Τι ώρες είναι ανοιχτή η γραμματεία;", "16:00 έως"],
    ["Ποιο είναι το τηλέφωνο;", "210 000 0000"],
  ] },
  { name: "loangr", text: `# Συμφωνητικό δανείου

Ο δανειστής δίνει στον δανειολήπτη 5.000 ευρώ στις 12 Ιανουαρίου 2027.

Το ποσό επιστρέφεται σε 20 δόσεις των 260 ευρώ, η πρώτη την 1η Μαρτίου 2027 και η τελευταία την 1η Οκτωβρίου 2028. Το επιτόκιο είναι 4% τον χρόνο.

Για κάθε μέρα καθυστέρησης οφείλονται 2 ευρώ. Ο δανειολήπτης μπορεί να εξοφλήσει νωρίτερα χωρίς επιβάρυνση.
`, questions: [
    ["Πόσα χρήματα δίνει ο δανειστής;", "5.000 ευρώ"],
    ["Πόσο είναι η δόση;", "260 ευρώ"],
    ["Πόσες δόσεις είναι;", "20 δόσεις"],
    ["Πότε πληρώνω την πρώτη δόση;", "1η Μαρτίου 2027"],
    ["Πότε είναι η τελευταία δόση;", "1η Οκτωβρίου 2028"],
    ["Πόσο είναι το επιτόκιο;", "4%"],
    ["Πόσο πληρώνω για κάθε μέρα καθυστέρησης;", "2 ευρώ"],
    ["Μπορώ να εξοφλήσω νωρίτερα;", "μπορεί να εξοφλήσει"],
  ] },
  { name: "clinic", text: `# Before your operation

Come to the hospital at 7:30 on the day of the operation. Do not eat for eight hours before and drink only water until 5:30.

You stay for two nights. Visitors may come between 15:00 and 18:00.

After the operation keep the leg up for ten days. The stitches come out after two weeks. You can drive again after six weeks.

If the pain gets worse, call the ward on +30 210 000 0000.
`, questions: [
    ["What time do I have to come?", "7:30"],
    ["How long before must I not eat?", "eight hours"],
    ["Until when can I drink water?", "5:30"],
    ["How long do I stay in hospital?", "two nights"],
    ["When are visiting hours?", "15:00 and 18:00"],
    ["When can I drive again?", "six weeks"],
    ["When do the stitches come out?", "two weeks"],
    ["Which number do I call?", "+30 210 000 0000"],
    ["How long do I keep my leg up?", "ten days"],
  ] },
  { name: "club", text: `# Tennis club membership

Membership costs €240 a year and starts on 1 April 2027. Students pay €120.

The courts open at 8:00 and close at 22:00. A booking is for 90 minutes and can be made up to seven days ahead.

Guests pay €10 each time. The membership ends on 31 March 2028 and is not renewed by itself.
`, questions: [
    ["How much is the membership?", "€240"],
    ["What do students pay?", "€120"],
    ["When do the courts close?", "22:00"],
    ["When do the courts open?", "8:00"],
    ["How long is a booking?", "90 minutes"],
    ["How early can I book?", "seven days"],
    ["When does the membership end?", "31 March 2028"],
    ["When does the membership start?", "1 April 2027"],
    ["How much do guests pay?", "€10"],
  ] },
  { name: "park", text: `# Θέση στάθμευσης, συμφωνητικό

Ο ιδιοκτήτης παραχωρεί τη θέση 12 στον χρήστη από την 1η Ιουνίου 2027 μέχρι τις 31 Μαΐου 2028.

Ο χρήστης πληρώνει 70 ευρώ τον μήνα, μέχρι τις 5 κάθε μήνα. Ως εγγύηση δίνει ένα μηνιαίο μίσθωμα.

Επιτρέπεται μόνο ένα αυτοκίνητο. Απαγορεύεται το πλύσιμο του αυτοκινήτου.

Κάθε πλευρά μπορεί να διακόψει με ειδοποίηση 30 ημερών.
`, questions: [
    ["Πόσο κοστίζει η θέση;", "70 ευρώ"],
    ["Πόσο είναι το ενοίκιο;", "70 ευρώ"],
    ["Πότε λήγει το συμφωνητικό;", "31 Μαΐου 2028"],
    ["Από πότε έχω τη θέση;", "1η Ιουνίου 2027"],
    ["Μέχρι πότε πρέπει να πληρώσω;", "5 κάθε μήνα"],
    ["Πόση είναι η εγγύηση;", "ένα μηνιαίο μίσθωμα"],
    ["Πόσα αυτοκίνητα επιτρέπονται;", "ένα αυτοκίνητο"],
    ["Μπορώ να πλύνω το αυτοκίνητο;", "Απαγορεύεται"],
    ["Πόσες μέρες πριν ειδοποιώ για διακοπή;", "30 ημερών"],
  ] },
  { name: "event", text: `# Hall hire

The hall is booked for Saturday 12 June 2027 from 17:00 to 01:00. The hire costs $1,900 and includes tables for 80 guests.

A deposit of 25% secures the date. The balance is due 21 days before the event.

If you cancel more than 60 days ahead we return the deposit. Music must stop at midnight.

Damage is charged at cost.
`, questions: [
    ["How much does the hall cost?", "$1,900"],
    ["When is the event?", "12 June 2027"],
    ["How much is the deposit?", "25%"],
    ["When do I pay the balance?", "21 days"],
    ["Until when can I cancel?", "60 days"],
    ["How many guests can come?", "80 guests"],
    ["When must the music stop?", "midnight"],
    ["What time does it start?", "17:00"],
  ] },
  { name: "tour", text: `# Boat trip, what you should know

We leave at 9:30 from the old harbour and are back around 17:00. Please be there 20 minutes earlier.

The trip costs 55 euros for adults and 30 euros for children under 12. Lunch is included, drinks are not.

If the wind is stronger than 6 Beaufort we do not sail and you get your money back within five working days. You can cancel free of charge until the day before.

Bring a towel, a hat and sun cream. Smoking is not allowed on board.
`, questions: [
    ["What time do we leave?", "9:30"],
    ["When are we back?", "17:00"],
    ["How much is it for a child?", "30 euros"],
    ["How much is it for adults?", "55 euros"],
    ["When do I get my money back?", "five working days"],
    ["How early should I be there?", "20 minutes"],
    ["Can I smoke on board?", "not allowed"],
    ["Until when can I cancel?", "the day before"],
  ] },
  { name: "nursery", text: `# Συμφωνία φύλαξης παιδιού

Η φύλαξη ξεκινά στις 11 Ιανουαρίου 2027, από Δευτέρα έως Πέμπτη, 8:30 με 14:30.

Η αμοιβή είναι 7 ευρώ την ώρα και πληρώνεται κάθε Παρασκευή. Για κάθε επιπλέον ώρα ισχύει το ίδιο ποσό.

Αν το παιδί έχει πυρετό πάνω από 38 βαθμούς, η φύλαξη δεν γίνεται.

Οι γονείς ενημερώνουν για αλλαγές τουλάχιστον δύο μέρες πριν. Η συμφωνία ισχύει μέχρι τις 30 Ιουνίου 2027.
`, questions: [
    ["Πότε ξεκινά η φύλαξη;", "11 Ιανουαρίου 2027"],
    ["Πόσο κοστίζει η ώρα;", "7 ευρώ"],
    ["Πόση είναι η αμοιβή;", "7 ευρώ"],
    ["Μέχρι πότε ισχύει;", "30 Ιουνίου 2027"],
    ["Τι ώρες γίνεται η φύλαξη;", "8:30 με 14:30"],
    ["Πόσο πριν πρέπει να ενημερώσω για αλλαγή;", "δύο μέρες"],
    ["Με πόσο πυρετό δεν γίνεται;", "38 βαθμούς"],
    ["Πότε πληρώνω;", "κάθε Παρασκευή"],
  ] },
  { name: "phoneplan", text: `# Your mobile contract

The minimum term is 12 months from 3 March 2027. You pay £18 a month for 30 GB of data and unlimited calls.

In April of each year the price goes up by 3.9%.

To leave after the minimum term, give 30 days' notice. If you leave earlier you pay the remaining months.

You can change your mind within 14 days of the delivery of the SIM card. Calls to help are free on 150.
`, questions: [
    ["How much do I pay a month?", "£18"],
    ["How long is the contract?", "12 months"],
    ["How much data do I have?", "30 GB"],
    ["How much does the price go up?", "3.9%"],
    ["How much notice do I have to give?", "30 days"],
    ["How long can I change my mind?", "14 days"],
    ["What number do I call for help?", "150"],
    ["When does the contract start?", "3 March 2027"],
  ] },
];
