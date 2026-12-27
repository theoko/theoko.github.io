// Three made-up quotes for one job, each written in another way, for whoever has none at hand.
const EN = [['made-up-quote-1.md', `# Quote 2027-014

Paintworks One, 14 January 2027

We will paint the walls and ceilings of three rooms and the hall, two coats, in the colours that you choose.

Labour: €1,450
Paint and materials: €310
Total: €1,760 plus 24% VAT

We can start on 8 February 2027. The work takes 5 working days.

40% when you accept the quote, the rest when the work is finished.

We put right anything that peels or cracks within 2 years.

Not included: moving heavy furniture and repairing damp walls.

This quote is valid for 30 days.
`], ['made-up-quote-2.md', `# Offer

Painter Two and Sons
Date: 16/01/2027

Dear customer,

thank you for your interest. For painting your flat of 85 m² we ask for 2,050 euros in total, VAT included. The price includes the paint, covering the floors and moving the furniture.

We could begin on 1 March 2027 and would need about one week.

You pay 500 euros in advance and the balance within 10 days of the invoice.

Our work is guaranteed for one year.

The offer holds until 15 February 2027.
`], ['made-up-quote-3.md', `# Estimate no. 88

Three Colours Ltd, 11 January 2027

| Item | Price |
|---|---|
| Walls, 2 coats | €980 |
| Ceilings | €420 |
| Woodwork, doors and frames | €390 |
| Materials | €260 |
| Total without VAT | €2,050 |
| VAT 24% | €492 |
| Total | €2,542 |

Start: 22 February 2027
Duration: 7 working days
Payment: 30 days after the invoice, no deposit

If you cancel less than 5 days before the start, we charge 10% of the price.

Scaffolding and waste removal cost extra.
`]];
const EL = [['φανταστική-προσφορά-1.md', `# Προσφορά 2027-014

Ελαιοχρωματισμοί Ένα, 14 Ιανουαρίου 2027

Αναλαμβάνουμε το βάψιμο τοίχων και ταβανιών σε τρία δωμάτια και το χολ, δύο χέρια, στα χρώματα που θα διαλέξετε.

Εργασία: 1.450 €
Μπογιές και υλικά: 310 €
Σύνολο: 1.760 € συν ΦΠΑ 24%

Μπορούμε να ξεκινήσουμε στις 8 Φεβρουαρίου 2027. Η εργασία διαρκεί 5 εργάσιμες ημέρες.

Προκαταβολή 40% με την αποδοχή, το υπόλοιπο όταν τελειώσει η δουλειά.

Δίνουμε εγγύηση 2 χρόνια για ό,τι ξεφλουδίσει ή σκάσει.

Δεν περιλαμβάνεται η μετακίνηση βαριών επίπλων και η επισκευή τοίχων με υγρασία.

Η προσφορά ισχύει για 30 ημέρες.
`], ['φανταστική-προσφορά-2.md', `# Προσφορά

Βαφές Δύο
Ημερομηνία: 16/01/2027

Για το βάψιμο του διαμερίσματός σας των 85 τ.μ. ζητάμε 2.050 ευρώ συνολικά, μαζί με τον ΦΠΑ. Στην τιμή περιλαμβάνονται οι μπογιές, το σκέπασμα των πατωμάτων και η μετακίνηση των επίπλων.

Μπορούμε να αρχίσουμε την 1 Μαρτίου 2027 και θα χρειαστούμε περίπου μία εβδομάδα.

Δίνετε προκαταβολή 500 ευρώ και τα υπόλοιπα μέσα σε 10 ημέρες από το τιμολόγιο.

Η δουλειά μας έχει εγγύηση έναν χρόνο.

Η προσφορά ισχύει έως τις 15 Φεβρουαρίου 2027.
`], ['φανταστική-προσφορά-3.md', `# Προσφορά αρ. 88

Τρία Χρώματα ΕΠΕ, 11 Ιανουαρίου 2027

| Εργασία | Τιμή |
|---|---|
| Τοίχοι, 2 χέρια | 980 € |
| Ταβάνια | 420 € |
| Πόρτες και κουφώματα | 390 € |
| Υλικά | 260 € |
| Σύνολο χωρίς ΦΠΑ | 2.050 € |
| ΦΠΑ 24% | 492 € |
| Σύνολο | 2.542 € |

Έναρξη: 22 Φεβρουαρίου 2027
Διάρκεια: 7 εργάσιμες ημέρες
Πληρωμή: 30 ημέρες μετά το τιμολόγιο, χωρίς προκαταβολή

Αν ακυρώσετε λιγότερο από 5 ημέρες πριν την έναρξη, χρεώνουμε το 10% της τιμής.

Οι σκαλωσιές και η απομάκρυνση των μπαζών χρεώνονται επιπλέον.
`]];
/** The quotes as [name, text], in Greek for a page in Greek. */
export const example = el => (el ? EL : EN);
