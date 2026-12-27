// "Freeze a row in excel", "add page numbers in word", "merge pdf", "unsend an email", "is this email a scam", "διπλότυπα excel": spreadsheets, documents, mail and staying safe online, step by step. No DOM and no network here.
// In our own words after the pages named with each answer, read on 25 December 2026. Nothing here asks for a password.
import { asked } from './sheets.js';

const MS = (name, page) => [`Microsoft, ${name}`, `https://support.microsoft.com/en-us/${page}`], GOOGLE = (name, page) => [`Google, ${name}`, `https://support.google.com/${page}`], APPLE = (name, page) => [`Apple, ${name}`, `https://support.apple.com/${page}`], FTC = (name, page) => [`FTC, ${name}`, `https://consumer.ftc.gov/articles/${page}`];
const BASIC = MS('basic tasks in Excel', 'excel/basic-tasks-in-excel'), CLEAN = GOOGLE('clean up data', 'a/users/answer/9604139?hl=en'), RISK = ['STAY SAFE ONLINE', 'ΑΣΦΑΛΕΙΑ'];
/** The program or the machine in the question. */
const PROGRAMS = {
  sheets: 'google (?:sheets?|spreadsheets?)|sheets|(?:υπολογιστικα )?φυλλα (?:τησ )?google', excel: '(?:microsoft |ms )?(?:excel|εξελ)(?: (?:sheets?|files?|spreadsheets?))?|spreadsheets?|υπολογιστικ(?:ο|α|ου) φυλλ(?:ο|α|ου)',
  docs: 'google docs?|google documents?|εγγραφα google', word: '(?:microsoft |ms )?word(?: (?:documents?|files?|docs?))?', gmail: 'gmail|google mail', outlook: 'outlook(?: com)?|hotmail',
  iphone: 'i ?phones?(?: \\d{1,2})?(?: (?:pro|plus|mini|max))*|ios|apple mail', maps: '(?:google )?maps|android', mac: 'mac(?: ?os| ?book(?: (?:air|pro))?)?|apple|preview', windows: 'windows(?: 1[01])?|pc|computers?|laptops?|υπολογιστ(?:ησ|η)|λαπτοπ',
};
const FILL = 'how|to|do|does|can|could|should|i|you|we|my|the|an?|your|this|that|in|at|from|for|of|with|on|is|it|if|when|what|which|best|way|easy|easily|quickly|steps?|help|please|make|get|use|using|via|and|or|πωσ|να|το|τα|τη|την|τησ|του|των|τον|ο|η|οι|μου|στο|στη|στην|στον|στα|στισ|σε|απο|για|με|ενα|εναν|μια|ενοσ|ενασ|τι|ποιοσ|ποια|αυτο|αυτη|κανω|κανουμε|κανει|γινεται|μπορω|θελω|βηματα|βοηθεια|που|ειναι|εχω|αν|οταν|και|μεσα|βαζω|βαλω|φτιαχνω|φτιαξω|χρησιμοποιω';

/**
 * has: groups of words, and a question has one of each. may: what else can stand in it. on: the program and its answer.
 * none: the answer when the question names no program, and "any" stands for one that does not depend on it. list: advice that has no order.
 */
export const TASKS = [
  { has: ['freeze|freezing|lock|pin|keep|sticky|fix|unfreeze|σταθεροποι(?:ηση|ω|ησω)|κλειδωμα|κλειδωνω|παγωμα|παγωνω|παγωσω', 'rows?|columns?|panes?|headers?|headings?|γραμμ(?:η|ησ|εσ|ων)|στηλ(?:η|ησ|εσ|ων)|τμηματ(?:ων|α)|επικεφαλιδ(?:α|εσ|ασ)'], may: 'top|first|visible|scroll(?:ing)?|while|always|πρωτη(?:σ)?|παραθυρου', on: {
    excel: { t: ['Keep the first row or column in view', 'Η πρώτη γραμμή ή στήλη να μένει στη θέση της'], from: [MS('freeze panes', 'excel/get-started/freeze-panes-to-lock-rows-and-columns')], steps: [
      ['Click the cell below the rows and to the right of the columns that should stay. For the first row alone that is A2, for the first column alone B1, for both B2.', 'Κάνε κλικ στο κελί κάτω από τις γραμμές και δεξιά από τις στήλες που θα μένουν. Μόνο για την πρώτη γραμμή είναι το A2, μόνο για την πρώτη στήλη το B1, και για τις δύο το B2.'],
      ['View, Freeze Panes, Freeze Panes.', 'Προβολή, Σταθεροποίηση τμημάτων παραθύρου, και πάλι Σταθεροποίηση τμημάτων παραθύρου.'],
      ['To let go: View, Freeze Panes, Unfreeze Panes.', 'Για να λυθεί: Προβολή, Σταθεροποίηση τμημάτων παραθύρου, Αποσταθεροποίηση τμημάτων παραθύρου.']] } } },
  { has: ['duplicates?|διπλοτυπ(?:α|ων|εσ|ο)|διπλ(?:εσ|α|ων)'], may: 'remove|delete|find|highlight|eliminate|check|show|clear|entries|rows?|values?|cells?|lines|αφαιρεση|διαγραφη|καταργηση|ευρεση|βρισκω|βρω|σβηνω|σβησω|τιμ(?:εσ|ων)|εγγραφ(?:εσ|ων)|γραμμ(?:εσ|ων)|επισημανση', on: {
    excel: { t: ['Find and remove duplicates', 'Εύρεση και κατάργηση διπλοτύπων'], from: [MS('find and remove duplicates', 'excel/find-and-remove-duplicates')], steps: [
      ['Only to see them: select the cells, then Home, Conditional Formatting, Highlight Cells Rules, Duplicate Values.', 'Μόνο για να τα δεις: επίλεξε τα κελιά και μετά Κεντρική, Μορφοποίηση υπό όρους, Κανόνες επισήμανσης κελιών, Διπλότυπες τιμές.'],
      ['To remove them, first copy the sheet, because what is removed is gone.', 'Για να φύγουν, κράτα πρώτα αντίγραφο του φύλλου, γιατί ό,τι αφαιρεθεί χάνεται.'],
      ['Select the range, then Data, Remove Duplicates.', 'Επίλεξε την περιοχή και μετά Δεδομένα, Κατάργηση διπλοτύπων.'],
      ['Tick the columns that must be the same, then OK.', 'Τσέκαρε τις στήλες που πρέπει να είναι ίδιες και πάτα OK.']] },
    sheets: { t: ['Remove duplicates in Google Sheets', 'Διπλότυπα στα Φύλλα Google'], from: [CLEAN], steps: [
      ['Select the range.', 'Επίλεξε την περιοχή.'],
      ['Open the menu Data and choose Remove duplicates. It can stand under Data cleanup.', 'Άνοιξε το μενού Δεδομένα και διάλεξε την κατάργηση διπλοτύπων. Μπορεί να είναι μέσα στην εκκαθάριση δεδομένων.'],
      ['Say if there is a row of headings and which columns to compare, then Remove duplicates.', 'Πες αν υπάρχει γραμμή επικεφαλίδων και ποιες στήλες συγκρίνονται, και επιβεβαίωσε.']] } } },
  { has: ['drop ?downs?(?: (?:lists?|menus?|box(?:es)?))?|data validation|pick ?lists?|αναπτυσσομεν(?:η|εσ|ο) (?:λιστ(?:α|εσ)|μενου)|επικυρωση δεδομενων|λιστα επιλογ(?:ησ|ων)'], may: 'create|add|insert|cells?|δημιουργια|προσθηκη|κελι', on: { excel: { t: ['A list to choose from in a cell', 'Αναπτυσσόμενη λίστα σε κελί'], from: [MS('a drop-down list', 'excel/get-started/create-a-drop-down-list')], steps: [
    ['Write the choices in a column, best on another sheet.', 'Γράψε τις επιλογές σε μια στήλη, καλύτερα σε άλλο φύλλο.'],
    ['Select the cell that will have the list, then Data, Data Validation.', 'Επίλεξε το κελί που θα έχει τη λίστα και μετά Δεδομένα, Επικύρωση δεδομένων.'],
    ['Under Allow choose List.', 'Στο Αποδοχή διάλεξε Λίστα.'],
    ['Click in Source, mark the cells with the choices, then OK.', 'Κάνε κλικ στην Πηγή, μάρκαρε τα κελιά με τις επιλογές και πάτα OK.']] } } },
  { has: ['merg(?:e|ing)|unmerg(?:e|ing)|combin(?:e|ing)|συγχωνευ(?:ση|ω|σω)|ενωνω|ενωσω|ενωση', 'cells?|columns?|rows?|κελι(?:α|ων)|στηλ(?:εσ|ων)|γραμμ(?:εσ|ων)'], may: 'two|multiple|center|centre|δυο|αναιρεση|καταργηση', on: { excel: { t: ['Merge cells', 'Συγχώνευση κελιών'], from: [MS('merge and unmerge cells', 'office/merge-and-unmerge-cells-in-excel-5cbd15d5-9375-4540-907f-c673a93fcedf')], steps: [
    ['Only the content of the upper left cell stays, so move the rest first.', 'Μένει μόνο ό,τι έχει το επάνω αριστερό κελί, οπότε μετέφερε πρώτα τα υπόλοιπα.'],
    ['Select the cells.', 'Επίλεξε τα κελιά.'],
    ['Home, the arrow beside Merge & Center, Merge Cells.', 'Κεντρική, το βέλος δίπλα στο Συγχώνευση & κέντρο, Συγχώνευση κελιών.'],
    ['To take it back: the same arrow, Unmerge Cells.', 'Για να χωρίσουν ξανά: το ίδιο βέλος, Κατάργηση συγχώνευσης κελιών.']] } } },
  { has: ['wrap(?:ping)?(?: text)?|new line|line break|next line|enter|αναδιπλωση(?: κειμενου)?|αλλαγη γραμμησ|νεα γραμμη'], may: 'text|same|inside|within|cells?|press|insert|add|start|ιδιο|κελι(?:ου)?|κειμενου?', on: { excel: { t: ['More than one line in a cell', 'Πολλές γραμμές σε ένα κελί'], from: [MS('wrap text', 'excel/wrap-text-in-a-cell-in-excel')], steps: [
    ['For a new line where you want it: double-click the cell, put the cursor there and press Alt + Enter.', 'Για νέα γραμμή εκεί που θέλεις: διπλό κλικ στο κελί, βάλε εκεί τον δρομέα και πάτα Alt + Enter.'],
    ['To let Excel break long text by itself: select the cells, then Home, Wrap Text.', 'Για να σπάει μόνο του το μεγάλο κείμενο: επίλεξε τα κελιά και μετά Κεντρική, Αναδίπλωση κειμένου.'],
    ['Text cut off at the bottom: Home, Format, AutoFit Row Height.', 'Αν κόβεται κάτω: Κεντρική, Μορφή, Αυτόματη προσαρμογή ύψους γραμμής.']] } } },
  { has: ['split(?:ting)?|separat(?:e|ing)|text to columns|διαχωρισμοσ|χωριζω|χωρισω|κειμενο σε στηλεσ', 'cells?|columns?|text|κελι(?:ου|α)?|στηλ(?:η|ησ|εσ|ων)|κειμεν(?:ο|ου)'], may: 'into|two|multiple|by|comma|κομμα|δυο', on: {
    excel: { t: ['Split a column into several', 'Διαχωρισμός στήλης σε περισσότερες'], from: [MS('text to columns', 'excel/get-started/split-text-into-different-columns-with-the-convert-text-to-columns-wizard')], steps: [
      ['Leave empty columns to the right, then select the cells with the text.', 'Άφησε κενές στήλες δεξιά και επίλεξε τα κελιά με το κείμενο.'],
      ['Data, Text to Columns, Delimited, Next.', 'Δεδομένα, Κείμενο σε στήλες, Οριοθετημένα, Επόμενο.'],
      ['Tick what separates the parts, such as a comma or a space. The preview shows the result.', 'Τσέκαρε τι χωρίζει τα μέρη, όπως κόμμα ή κενό. Η προεπισκόπηση δείχνει το αποτέλεσμα.'],
      ['Next, choose where the parts go, Finish.', 'Επόμενο, διάλεξε πού θα πάνε, Τέλος.']] },
    sheets: { t: ['Split a column in Google Sheets', 'Διαχωρισμός στήλης στα Φύλλα Google'], from: [CLEAN], steps: [
      ['Select the cells.', 'Επίλεξε τα κελιά.'],
      ['Data, Split text to columns.', 'Μενού Δεδομένα, διαχωρισμός κειμένου σε στήλες.'],
      ['Beside Separator choose what stands between the parts, or let it find that by itself.', 'Στο διαχωριστικό διάλεξε τι υπάρχει ανάμεσα, ή άφησέ το να το βρει μόνο του.']] } } },
  { has: ['pivot(?: ?tables?)?|συγκεντρωτικ(?:οσ|ο|ου|οι) πινακ(?:ασ|α|εσ)'], may: 'create|insert|δημιουργια', on: { excel: { t: ['A PivotTable', 'Συγκεντρωτικός Πίνακας'], from: [MS('a PivotTable', 'excel/get-started/create-a-pivottable-to-analyze-worksheet-data')], steps: [
    ['The data needs one row of headings, a different one over each column, and no merged cells.', 'Τα δεδομένα θέλουν μία γραμμή επικεφαλίδων, με διαφορετική σε κάθε στήλη, και χωρίς συγχωνευμένα κελιά.'],
    ['Select the cells, then Insert, PivotTable.', 'Επίλεξε τα κελιά και μετά Εισαγωγή, Συγκεντρωτικός Πίνακας.'],
    ['Choose a new sheet, then OK.', 'Διάλεξε νέο φύλλο εργασίας και πάτα OK.'],
    ['Drag the heading you group by into Rows and the one with the numbers into Values.', 'Σύρε στις Γραμμές την επικεφαλίδα που ομαδοποιεί και στις Τιμές αυτή με τους αριθμούς.']] } } },
  { has: ['print(?:ing)?|fit|scale|εκτυπω(?:ση|νω|σω)|τυπωνω|τυπωσω|χωρ(?:αει|εσει)', '(?:one|1|single|a) page|to page|μια σελιδα'], may: 'all|everything|whole|sheet|worksheet|print|page|ολο|φυλλο', on: { excel: { t: ['Print a sheet on one page', 'Εκτύπωση φύλλου σε μία σελίδα'], from: [MS('fit to one page', 'excel/fit-to-one-page-in-excel')], steps: [
    ['On the tab Page Layout click the small arrow at the corner of Page Setup.', 'Στην καρτέλα Διάταξη σελίδας πάτα το μικρό βέλος στη γωνία της ομάδας Διαμόρφωση σελίδας.'],
    ['Under Scaling choose Fit to and write 1 page wide by 1 tall.', 'Στην Κλίμακα διάλεξε Προσαρμογή σε και γράψε 1 σελίδα πλάτος και 1 ύψος.'],
    ['Many rows become very small that way. Write a larger number of pages in the second box.', 'Οι πολλές γραμμές μικραίνουν πολύ έτσι. Γράψε περισσότερες σελίδες στο δεύτερο κουτί.']] } } },
  { has: ['protect|lock(?:ing)?|unprotect|password|προστασια|προστατευω|κλειδωμα|κλειδωνω|κλειδωσω|κωδικ(?:οσ|ο)', 'sheets?|worksheets?|cells?|editing|formulas?|φυλλ(?:ο|ου)|κελι(?:α|ων|ου)?|τυπ(?:ουσ|οι|ων)'], may: 'certain|some|specific|only|prevent|against|so|others|cannot|edit|εργασιασ|συγκεκριμενα|μονο|επεξεργασια', on: { excel: { t: ['Lock cells so that they are not changed', 'Κλείδωμα κελιών ώστε να μην αλλάζουν'], from: [MS('protect a worksheet', 'excel/protect-a-worksheet')], steps: [
    ['All cells start as locked, and this counts only once the sheet is protected.', 'Όλα τα κελιά ξεκινούν κλειδωμένα, αλλά αυτό ισχύει μόνο όταν προστατεύσεις το φύλλο.'],
    ['Select the cells that others may change, press Ctrl + 1 and on the tab Protection clear Locked.', 'Επίλεξε τα κελιά που επιτρέπεται να αλλάζουν, πάτα Ctrl + 1 και στην καρτέλα Προστασία βγάλε το Κλειδωμένο.'],
    ['Review, Protect Sheet. Choose what is still allowed and, if you want, a password.', 'Αναθεώρηση, Προστασία φύλλου. Διάλεξε τι επιτρέπεται ακόμα και, αν θέλεις, κωδικό.'],
    ['Nobody can find a forgotten password for you. This keeps out mistakes and not a person who wants to read the file.', 'Κωδικό που ξέχασες δεν μπορεί να τον βρει κανείς. Αυτό προλαβαίνει λάθη, δεν κρύβει το αρχείο από κάποιον που θέλει να το διαβάσει.']] } } },
  { has: ['charts?|graphs?|plot|γραφημα(?:τα)?|διαγραμμα(?:τα)?|γραφικη παρασταση'], may: 'create|insert|draw|add|bar|line|pie|column|data|δημιουργια|εισαγωγη|πιτα|ραβδογραμμα', on: { excel: { t: ['Make a chart', 'Δημιουργία γραφήματος'], from: [BASIC], steps: [
    ['Select the cells with the numbers and their headings.', 'Επίλεξε τα κελιά με τους αριθμούς και τις επικεφαλίδες τους.'],
    ['Click the button Quick Analysis at the lower right corner of the selection, then Charts.', 'Πάτα το κουμπί Γρήγορη ανάλυση στην κάτω δεξιά γωνία της επιλογής και μετά Γραφήματα.'],
    ['Click the one you want.', 'Κάνε κλικ σε αυτό που θέλεις.']] } } },
  { has: ['filters?|filtering|sort(?:ing)?|alphabetical(?:ly)?(?: order)?|tables?|φιλτρ(?:ο|α)|ταξινομηση|αλφαβητικη σειρα|αλφαβητικα|πινακ(?:α|ασ)'], may: 'by|date|column|data|create|add|insert|format|as|z|order|rows?|κατα|ημερομηνια|στηλη|δεδομενων|δημιουργια', on: { excel: { t: ['Sort and filter a table', 'Ταξινόμηση και φίλτρα σε πίνακα'], from: [MS('filter data', 'office/filter-data-in-a-range-or-table-01832226-31b5-4568-8806-38c37dcc180e'), BASIC], steps: [
    ['Click a cell of the data and press Ctrl + T. It becomes a table, with an arrow on every heading.', 'Κάνε κλικ σε ένα κελί των δεδομένων και πάτα Ctrl + T. Γίνεται πίνακας, με ένα βέλος σε κάθε επικεφαλίδα.'],
    ['Without a table the arrows come with Data, Filter.', 'Χωρίς πίνακα τα βέλη βγαίνουν με Δεδομένα, Φίλτρο.'],
    ['Click the arrow of a column to sort it from A to Z or Z to A.', 'Πάτα το βέλος μιας στήλης για ταξινόμηση από Α έως Ω ή από Ω έως Α.'],
    ['To see only some rows, clear Select All there and tick the values you want.', 'Για να δεις μόνο κάποιες γραμμές, βγάλε εκεί το Επιλογή όλων και τσέκαρε τις τιμές που θέλεις.']] } } },
  { has: ['page numbers?|page numbering|number(?:ing)? (?:the )?pages|(?:αριθμ(?:οι|οσ|ο|ουσ|ων|ηση)|αριθμω) (?:των )?σελιδ(?:ασ|ων|εσ)|αριθμηση'], may: 'add|insert|put|start|second|third|page|3|2|first|without|remove|προσθηκη|εισαγωγη|δευτερη|τριτη|σελιδα|χωρισ|πρωτη', on: {
    word: { t: ['Page numbers in Word', 'Αρίθμηση σελίδων στο Word'], from: [MS('insert page numbers', 'word/training/insert-page-numbers')], steps: [
      ['Insert, Page Number, then the place and the look.', 'Εισαγωγή, Αριθμός σελίδας, και μετά η θέση και η μορφή.'],
      ['No number on the first page: on the tab Header & Footer tick Different First Page.', 'Χωρίς αριθμό στην πρώτη σελίδα: στην καρτέλα Κεφαλίδα και υποσέλιδο τσέκαρε Διαφορετική πρώτη σελίδα.'],
      ['The second page should then say 1: Page Number, Format Page Numbers, Start at 0.', 'Για να γράφει 1 η δεύτερη: Αριθμός σελίδας, Μορφή αριθμών σελίδας, Έναρξη από 0.'],
      ['Close Header and Footer, or Esc.', 'Κλείσιμο κεφαλίδας και υποσέλιδου, ή Esc.']] },
    docs: { t: ['Page numbers in Google Docs', 'Αρίθμηση σελίδων στα Έγγραφα Google'], from: [GOOGLE('page numbers', 'docs/answer/86629?hl=en')], steps: [
      ['Insert, Page elements, Page number, then where they go.', 'Μενού Εισαγωγή, στοιχεία σελίδας, αριθμός σελίδας, και μετά η θέση.'],
      ['To start later: the same menu, More options.', 'Για να ξεκινούν αργότερα: το ίδιο μενού, περισσότερες επιλογές.'],
      ['No such line? The document has no pages: File, Page setup, Pages.', 'Δεν υπάρχει η γραμμή; Το έγγραφο δεν έχει σελίδες: μενού Αρχείο, διαμόρφωση σελίδας, σελίδες.']] } } },
  { has: ['table of contents|contents table|toc|πινακα(?:σ)? περιεχομενων|περιεχομενα'], may: 'create|add|insert|update|automatic|δημιουργια|ενημερωση|αυτοματ(?:οσ|α|ο)|εισαγωγη', on: { word: { t: ['A table of contents in Word', 'Πίνακας περιεχομένων στο Word'], from: [MS('a table of contents', 'word/training/insert-a-table-of-contents')], steps: [
    ['It is made from headings, so give each title a heading style: Home, Styles, Heading 1 or 2.', 'Γίνεται από τις επικεφαλίδες, οπότε δώσε σε κάθε τίτλο στυλ: Κεντρική, Στυλ, Επικεφαλίδα 1 ή 2.'],
    ['Click where the table should stand, then References, Table of Contents, and choose one.', 'Κάνε κλικ εκεί που θα μπει και μετά Αναφορές, Πίνακας περιεχομένων, και διάλεξε έναν.'],
    ['After changes right-click it and choose Update Field.', 'Μετά από αλλαγές κάνε δεξί κλικ πάνω του και διάλεξε Ενημέρωση πεδίου.']] } } },
  { has: ['landscape|portrait|(?:page )?orientation|sideways|οριζοντι(?:α|οσ|ο)|κατακορυφ(?:η|οσ|ο)|προσανατολισμ(?:οσ|ο|ου)'], may: 'one|only|single|just|page|change|turn|rotate|σελιδ(?:α|ασ)|μονο|αλλαγη', on: {
    word: { t: ['Turn a page sideways in Word', 'Οριζόντια σελίδα στο Word'], from: [MS('page orientation', 'word/training/change-page-orientation-to-landscape-or-portrait')], steps: [
      ['The whole document: Layout, Orientation, Landscape.', 'Όλο το έγγραφο: Διάταξη, Προσανατολισμός, Οριζόντιος.'],
      ['Only one page: select what stands on it.', 'Μόνο μία σελίδα: επίλεξε ό,τι έχει μέσα.'],
      ['Layout, the small arrow at the corner of Page Setup, Landscape.', 'Διάταξη, το μικρό βέλος στη γωνία της ομάδας Διαμόρφωση σελίδας, Οριζόντιος.'],
      ['Beside Apply to choose Selected text, then OK.', 'Στο Εφαρμογή σε διάλεξε Επιλεγμένο κείμενο και πάτα OK.']] },
    docs: { t: ['Turn a page sideways in Google Docs', 'Οριζόντια σελίδα στα Έγγραφα Google'], from: [GOOGLE('page settings', 'docs/answer/10296604?hl=en')], steps: [
      ['The whole document: File, Page setup, Landscape, OK.', 'Όλο το έγγραφο: μενού Αρχείο, διαμόρφωση σελίδας, οριζόντιος, OK.'],
      ['Only a part: select it, right-click it and choose Change page to landscape.', 'Μόνο ένα μέρος: επίλεξέ το, κάνε δεξί κλικ και διάλεξε την αλλαγή σε οριζόντια σελίδα.']] } } },
  { has: ['delet(?:e|ing)|remov(?:e|ing)|get rid|διαγραφη|σβηνω|σβησω|αφαιρεση|διαγραφω', '(?:blank |empty |extra |last )?pages?|(?:κενη(?:σ)? |λευκη(?:σ)? )?σελιδ(?:α|ασ|εσ|ων)'], may: 'blank|empty|end|last|extra|τελοσ|τελευταια', on: { word: { t: ['Delete a page in Word', 'Διαγραφή σελίδας στο Word'], from: [MS('delete a page', 'word/delete-a-page-in-word'), MS('a blank page', 'word/remove-blank-page-section-break')], steps: [
    ['Click in the page, press Ctrl + G, type \\page and press Enter, then Close.', 'Κάνε κλικ μέσα στη σελίδα, πάτα Ctrl + G, γράψε \\page, πάτα Enter και μετά Κλείσιμο.'],
    ['All of the page is now marked. Press Delete.', 'Τώρα είναι μαρκαρισμένη όλη η σελίδα. Πάτα Delete.'],
    ['A blank page that will not go: press Ctrl + Shift + 8 to see the hidden marks, and delete the page break or the empty lines.', 'Κενή σελίδα που δεν φεύγει: πάτα Ctrl + Shift + 8 για να φανούν τα κρυφά σημάδια και σβήσε την αλλαγή σελίδας ή τις κενές γραμμές.'],
    ['The last mark of a document cannot be deleted. Give it font size 1 and it fits on the page before.', 'Το τελευταίο σημάδι ενός εγγράφου δεν σβήνεται. Δώσ’ του μέγεθος γραμματοσειράς 1 και χωράει στην προηγούμενη σελίδα.']] } } },
  { has: ['words? count|count (?:the |my )?words|(?:αριθμοσ|μετρηση|μετραω|μετρω|καταμετρηση) (?:των |τισ )?λεξε(?:ων|ισ)|ποσεσ λεξεισ'], may: 'check|see|find|show|βλεπω|δω', on: { word: { t: ['Word count in Word', 'Αριθμός λέξεων στο Word'], from: [MS('word count', 'word/training/show-word-count')], steps: [
    ['The number stands in the bar at the bottom of the window.', 'Ο αριθμός φαίνεται στη γραμμή στο κάτω μέρος του παραθύρου.'],
    ['Select a part, and it shows how many words that part has too.', 'Επίλεξε ένα κομμάτι και θα δείξει και πόσες λέξεις έχει αυτό.']] } } },
  { has: ['(?:line|paragraph|double|single) spac(?:ing|e|ed)|(?:διαστιχο|αποσταση|διαστημα)(?: (?:μεταξυ |των )?γραμμων)?'], may: 'change|set|remove|between|lines|1 5|αλλαγη', on: { word: { t: ['Line spacing in Word', 'Διάστιχο στο Word'], from: [MS('line spacing', 'word/change-the-line-spacing-in-word')], steps: [
    ['Select the paragraphs. Ctrl + A takes all of them.', 'Επίλεξε τις παραγράφους. Το Ctrl + A τις παίρνει όλες.'],
    ['Home, Line and Paragraph Spacing, Line Spacing Options.', 'Κεντρική, Διάστιχο και απόσταση παραγράφων, Επιλογές διάστιχου.'],
    ['Choose the line spacing. Before and After are the gaps between paragraphs.', 'Διάλεξε το διάστιχο. Τα Πριν και Μετά είναι τα κενά ανάμεσα στις παραγράφους.']] } } },
  { has: ['track(?:ed|ing)? changes|(?:accept|reject) (?:all )?(?:tracked )?changes|παρακολουθηση αλλαγων|(?:αποδοχη|απορριψη) (?:ολων των )?αλλαγων'], may: 'turn|off|remove|all|accept', on: { word: { t: ['Track changes in Word', 'Παρακολούθηση αλλαγών στο Word'], from: [MS('track changes', 'word/training/track-changes-in-word')], steps: [
    ['On or off: Review, Track Changes.', 'Ανοίγει και κλείνει: Αναθεώρηση, Παρακολούθηση αλλαγών.'],
    ['One by one: Review, Next, then Accept or Reject.', 'Μία μία: Αναθεώρηση, Επόμενη, και μετά Αποδοχή ή Απόρριψη.'],
    ['All at once: the arrow at Accept, Accept All Changes.', 'Όλες μαζί: το βέλος στην Αποδοχή, Αποδοχή όλων των αλλαγών.']] } } },
  { has: ['watermarks?|υδατογραφημα(?:τα)?'], may: 'add|insert|προσθηκη|εισαγωγη', on: { word: { t: ['A watermark in Word', 'Υδατογράφημα στο Word'], from: [MS('a watermark', 'word/training/insert-a-watermark')], steps: [
    ['Design, Watermark, and choose one such as DRAFT.', 'Σχεδίαση, Υδατογράφημα, και διάλεξε ένα, όπως το πρόχειρο.'],
    ['Your own words or a picture: Watermark, Custom Watermark.', 'Δικά σου λόγια ή εικόνα: Υδατογράφημα, Προσαρμοσμένο υδατογράφημα.']] } } },
  { has: ['foot ?notes?|υποσημειωσ(?:η|εισ|ησ)'], may: 'add|insert|προσθηκη|εισαγωγη', on: { word: { t: ['A footnote in Word', 'Υποσημείωση στο Word'], from: [MS('footnotes', 'word/add-footnotes-and-endnotes')], steps: [
    ['Click where the small number should stand.', 'Κάνε κλικ εκεί που θα μπει ο μικρός αριθμός.'],
    ['References, Insert Footnote, and type the text at the bottom of the page.', 'Αναφορές, Εισαγωγή υποσημείωσης, και γράψε το κείμενο στο κάτω μέρος της σελίδας.']] } } },
  { has: ['(?:word|docx?|excel|xlsx?|powerpoint|pptx?|documents?)(?: (?:document|file))?(?: (?:to|as|into|in|σε|ωσ))? (?:a )?pdf|(?:save|export|αποθηκευση)(?: (?:as|to|a|an|the|file|document|word|excel|ωσ|σε))* pdf'], may: 'convert|save|change|turn|file|document|free|μετατροπη|μετατρεπω|αποθηκευση|αρχειο|αρχειου', none: 'any', on: { any: { t: ['Save a document as a PDF', 'Αποθήκευση εγγράφου ως PDF'], from: [MS('save as PDF', 'office/collab-files/save-or-convert-to-pdf-or-xps-in-office-desktop-apps')], steps: [
    ['Word and Excel: File, Save a Copy or Save As.', 'Word και Excel: Αρχείο, Αποθήκευση αντιγράφου ή Αποθήκευση ως.'],
    ['In the list of file types choose PDF, then Save.', 'Στη λίστα με τους τύπους αρχείων διάλεξε PDF και μετά Αποθήκευση.'],
    ['PowerPoint: File, Export, PDF.', 'PowerPoint: Αρχείο, Εξαγωγή, PDF.']] } } },
  { has: ['pdf(?: file)?(?: (?:to|into|in|σε))? (?:an? )?(?:editable )?(?:word|docx?)|edit (?:an? |the )?pdf|επεξεργασια (?:αρχειου |ενοσ )?pdf'], may: 'convert|open|change|turn|file|document|free|text|μετατροπη|μετατρεπω|αρχειο|αρχειου|ανοιγμα', none: 'any', on: { any: { t: ['A PDF that you can edit in Word', 'PDF που ανοίγει για αλλαγές στο Word'], from: [MS('opening PDFs in Word', 'word/opening-pdfs-in-word')], steps: [
    ['In Word choose File, Open, and the PDF.', 'Στο Word διάλεξε Αρχείο, Άνοιγμα, και το PDF.'],
    ['Word makes a copy that you can change. The PDF itself stays as it is.', 'Το Word φτιάχνει αντίγραφο που αλλάζει. Το ίδιο το PDF μένει όπως είναι.'],
    ['Plain text comes through well. Pages full of pictures, charts or tables can lose their shape or come as one picture.', 'Το απλό κείμενο βγαίνει καλά. Σελίδες με πολλές εικόνες, γραφήματα ή πίνακες μπορεί να χάσουν τη μορφή τους ή να βγουν σαν μία εικόνα.']] } } },
  { has: ['merg(?:e|ing)|combin(?:e|ing)|join(?:ing)?|put together|ενωνω|ενωσω|ενωση|συγχωνευση', 'pdfs?'], may: 'two|multiple|several|files?|into|one|free|δυο|πολλα|αρχεια|αρχειων', none: 'mac', on: { mac: { t: ['Put PDFs together on a Mac', 'Ένωση PDF σε Mac'], from: [APPLE('combine PDFs', 'guide/preview/combine-pdfs-prvw43696/mac')], steps: [
    ['Open one of them in Preview and choose File, Duplicate, because changes are saved by themselves.', 'Άνοιξε το ένα στην Προεπισκόπηση και διάλεξε Αρχείο, Δημιουργία αντιγράφου, γιατί οι αλλαγές αποθηκεύονται μόνες τους.'],
    ['Choose View, Thumbnails, so that the pages show at the side.', 'Διάλεξε Προβολή, Μικρογραφίες, για να φαίνονται οι σελίδες στο πλάι.'],
    ['Drag the other PDF from the Finder to the place between the small pages where it should go.', 'Σύρε το άλλο PDF από το Finder στο σημείο που θέλεις ανάμεσα στις μικρές σελίδες.']] } } },
  { has: ['compress(?:ing)?|reduce|shrink|smaller|size|συμπιεση|μικραινω|μικρυνω|μικροτερο|μειωση|μεγεθοσ', 'pdfs?'], may: 'files?|size|smaller|reduce|free|αρχειου?|μεγεθουσ', none: 'mac', on: { mac: { t: ['A smaller PDF on a Mac', 'Μικρότερο PDF σε Mac'], from: [APPLE('reduce the size of a PDF', 'guide/preview/compress-a-pdf-prvw1509/mac')], steps: [
    ['Open it in Preview and choose File, Export.', 'Άνοιξέ το στην Προεπισκόπηση και διάλεξε Αρχείο, Εξαγωγή.'],
    ['Beside Quartz Filter choose Reduce File Size.', 'Στο Φίλτρο Quartz διάλεξε Μείωση μεγέθους αρχείου.'],
    ['Give it a new name, so that the first one stays, and save. It can lose some quality.', 'Δώσ’ του νέο όνομα για να μείνει και το πρώτο, και αποθήκευσε. Μπορεί να χάσει λίγη ποιότητα.']] } } },
  { has: ['sign(?:ing)?|signature|υπογρα(?:φω|ψω|φη)', 'pdfs?'], may: 'add|electronically|put|document|ηλεκτρονικα|προσθηκη', none: 'mac', on: { mac: { t: ['Sign a PDF on a Mac', 'Υπογραφή σε PDF σε Mac'], from: [APPLE('sign PDF forms', 'guide/preview/fill-out-and-sign-pdf-forms-prvw35725/mac')], steps: [
    ['Open it in Preview, press Show Markup Toolbar and then Sign.', 'Άνοιξέ το στην Προεπισκόπηση, δείξε τη γραμμή εργαλείων σήμανσης και πάτα Υπογραφή.'],
    ['Make a signature once: with a finger on the trackpad, on white paper in front of the camera, or on your iPhone.', 'Φτιάξε μία φορά την υπογραφή: με το δάχτυλο στο trackpad, σε λευκό χαρτί μπροστά στην κάμερα ή στο iPhone σου.'],
    ['Click it, drag it to its place and set the size.', 'Κάνε κλικ πάνω της, σύρε την στη θέση της και άλλαξε το μέγεθος.']] } } },
  { has: ['zip(?:ping)?|unzip(?:ping)?|compress|extract|uncompress|decompress|συμπιεση|αποσυμπιεση|συμπιεζω', 'files?|folders?|zip|unzip|αρχει(?:α|ο|ου|ων)|φακελ(?:ο|ου|ουσ)'], may: 'open|create', none: 'windows', list: true, on: {
    windows: { t: ['Zip and unzip in Windows', 'Συμπίεση και αποσυμπίεση στα Windows'], from: [MS('zip and unzip files', 'windows/experience/storage-filemanagement/zip-and-unzip-files'), APPLE('zip and unzip on Mac', 'guide/mac-help/zip-and-unzip-files-and-folders-on-mac-mchlp2528/mac')], steps: [
      ['Zip: right-click the file or folder, Show more options, Send to, Compressed (zipped) folder.', 'Συμπίεση: δεξί κλικ στο αρχείο ή στον φάκελο, Εμφάνιση περισσότερων επιλογών, Αποστολή σε, συμπιεσμένο φάκελο (μορφή zip).'],
      ['Unzip: right-click the zip and choose Extract All.', 'Αποσυμπίεση: δεξί κλικ στο zip και Εξαγωγή όλων.'],
      ['On a Mac: Control-click and Compress to zip, a double click to unzip.', 'Σε Mac: Control-κλικ και Συμπίεση για zip, διπλό κλικ για αποσυμπίεση.']] },
    mac: { t: ['Zip and unzip on a Mac', 'Συμπίεση και αποσυμπίεση σε Mac'], from: [APPLE('zip and unzip on Mac', 'guide/mac-help/zip-and-unzip-files-and-folders-on-mac-mchlp2528/mac')], steps: [
      ['Zip: Control-click the file or folder and choose Compress. Several together become Archive.zip.', 'Συμπίεση: Control-κλικ στο αρχείο ή στον φάκελο και Συμπίεση. Πολλά μαζί γίνονται ένα Archive.zip.'],
      ['Unzip: double-click the zip. What was in it appears in the same folder.', 'Αποσυμπίεση: διπλό κλικ στο zip. Ό,τι είχε μέσα εμφανίζεται στον ίδιο φάκελο.']] } } },
  { has: ['unsend|undo send(?:ing)?|recall|take back|un send|undo|αναιρεση(?: αποστολησ)?|ανακαλεσω|ανακληση|(?:παρω|παιρνω|παρουμε) πισω|ακυρωση αποστολησ', 'e ?mails?|messages?|gmail|outlook|mail|μηνυμα(?:τοσ)?'], may: 'sent|email|message|after|sending|already|send|εστειλα|αποστολησ', none: 'gmail', on: {
    gmail: { t: ['Take back an email in Gmail', 'Αναίρεση αποστολής στο Gmail'], from: [GOOGLE('unsend Gmail messages', 'mail/answer/2819488?hl=en')], steps: [
      ['Right after you send, press Undo at the bottom of the screen.', 'Αμέσως μετά την αποστολή πάτα Αναίρεση στο κάτω μέρος της οθόνης.'],
      ['You have only a few seconds. Afterwards it cannot be taken back.', 'Έχεις μόνο λίγα δευτερόλεπτα. Μετά δεν παίρνεται πίσω.'],
      ['Up to 30 seconds: on a computer, Settings, See all settings, Undo Send, then Save changes.', 'Έως 30 δευτερόλεπτα: στον υπολογιστή, Ρυθμίσεις, όλες οι ρυθμίσεις, Αναίρεση αποστολής, και μετά αποθήκευση των αλλαγών.']] },
    outlook: { t: ['Recall an email in Outlook', 'Ανάκληση μηνύματος στο Outlook'], from: [MS('recall an email', 'outlook/mail/how-to-recall-an-email-in-outlook-requirements-limitations-steps')], steps: [
      ['It works only between accounts of one company or school on Microsoft 365, and only while the message has not been opened.', 'Γίνεται μόνο ανάμεσα σε λογαριασμούς της ίδιας εταιρείας ή σχολής στο Microsoft 365, και μόνο όσο το μήνυμα δεν έχει ανοιχτεί.'],
      ['Open Sent Items and double-click the message.', 'Άνοιξε τα Απεσταλμένα και κάνε διπλό κλικ στο μήνυμα.'],
      ['Choose Recall Message, then OK. A report tells you if it worked.', 'Διάλεξε Ανάκληση μηνύματος και μετά OK. Μια αναφορά σου λέει αν πέτυχε.']] },
    iphone: { t: ['Take back an email on an iPhone', 'Αναίρεση αποστολής email στο iPhone'], from: [APPLE('Undo Send', 'guide/iphone/unsend-email-with-undo-send-iph0e7288015/ios')], steps: [
      ['In Mail, within 10 seconds, tap Undo Send.', 'Στο Mail, μέσα σε 10 δευτερόλεπτα, πάτα την αναίρεση αποστολής.'],
      ['For more time: Settings, Apps, Mail, Undo Send Delay.', 'Για περισσότερο χρόνο: Ρυθμίσεις, Εφαρμογές, Mail, και η καθυστέρηση για την αναίρεση αποστολής.']] } } },
  { has: ['schedul(?:e|ing)|send later|delay|προγραμματι(?:σμοσ|ζω|σω)|αργοτερα', 'e ?mails?|gmail|outlook|mail|email'], may: 'send|sending|later|message|be|sent|αποστολησ?|στελνω|στειλω|μηνυμα(?:τοσ)?', none: 'gmail', on: {
    gmail: { t: ['Send an email later with Gmail', 'Προγραμματισμός αποστολής στο Gmail'], from: [GOOGLE('schedule emails', 'mail/answer/9214606?hl=en')], steps: [
      ['Write it, then press the small arrow beside Send and choose Schedule send.', 'Γράψε το, πάτα το μικρό βέλος δίπλα στην Αποστολή και διάλεξε Προγραμματισμός αποστολής.'],
      ['Choose the day and the time. It can go a few minutes later.', 'Διάλεξε μέρα και ώρα. Μπορεί να φύγει λίγα λεπτά αργότερα.'],
      ['To stop or change it: open Scheduled on the left, the message, Cancel send.', 'Για να το σταματήσεις ή να το αλλάξεις: άνοιξε αριστερά τα προγραμματισμένα, το μήνυμα, Ακύρωση αποστολής.']] },
    outlook: { t: ['Send an email later with Outlook', 'Προγραμματισμός αποστολής στο Outlook'], from: [MS('schedule email', 'outlook/mail/delay-or-schedule-sending-email-messages-in-outlook')], steps: [
      ['Write it, then press the arrow beside Send and choose Schedule send.', 'Γράψε το, πάτα το βέλος δίπλα στην Αποστολή και διάλεξε τον προγραμματισμό αποστολής.'],
      ['Choose the time, then Send. Until then it waits in Drafts.', 'Διάλεξε την ώρα και μετά Αποστολή. Ως τότε περιμένει στα Πρόχειρα.'],
      ['To stop it: open it from Drafts and choose Cancel send.', 'Για να το σταματήσεις: άνοιξέ το από τα Πρόχειρα και ακύρωσε την αποστολή.']] } } },
  { has: ['connect|add|install|set ?up|συνδεω|συνδεσω|συνδεση|προσθηκη|εγκατασταση', 'printers?|εκτυπωτη(?:σ)?'], may: 'wireless|wifi|wi fi|new|computer|ασυρματ(?:ο|ου)|υπολογιστη|νεο', none: 'windows', on: {
    windows: { t: ['Add a printer in Windows', 'Προσθήκη εκτυπωτή στα Windows'], from: [MS('add a printer', 'windows/hardware/printer/add-or-install-a-printer-in-windows'), APPLE('add a printer on Mac', 'guide/mac-help/add-and-manage-printers-mh14004/mac')], steps: [
      ['Turn it on and plug it in, or put it on the same Wi-Fi as the computer.', 'Άναψέ τον και σύνδεσέ τον με το καλώδιο, ή βάλ’ τον στο ίδιο Wi-Fi με τον υπολογιστή.'],
      ['Start, Settings, Bluetooth & devices, Printers & scanners.', 'Έναρξη, Ρυθμίσεις, Bluetooth και συσκευές, Εκτυπωτές και σαρωτές.'],
      ['Not in the list? Press Add device, wait a little and choose it.', 'Δεν είναι στη λίστα; Πάτα Προσθήκη συσκευής, περίμενε λίγο και διάλεξέ τον.'],
      ['On a Mac: System Settings, Printers & Scanners, Add Printer.', 'Σε Mac: Ρυθμίσεις συστήματος, Εκτυπωτές και σαρωτές, Προσθήκη εκτυπωτή.']] },
    mac: { t: ['Add a printer on a Mac', 'Προσθήκη εκτυπωτή σε Mac'], from: [APPLE('add a printer', 'guide/mac-help/add-and-manage-printers-mh14004/mac')], steps: [
      ['Turn it on and plug it in, or put it on the same Wi-Fi as the Mac.', 'Άναψέ τον και σύνδεσέ τον με το καλώδιο, ή βάλ’ τον στο ίδιο Wi-Fi με το Mac.'],
      ['System Settings, Printers & Scanners, Add Printer, Scanner or Fax.', 'Ρυθμίσεις συστήματος, Εκτυπωτές και σαρωτές, Προσθήκη εκτυπωτή, σαρωτή ή φαξ.'],
      ['Choose it from the list, which can take a minute or two, and press Add.', 'Διάλεξέ τον από τη λίστα, που μπορεί να θέλει ένα με δύο λεπτά, και πάτα Προσθήκη.']] } } },
  { has: ['connect|pair|add|turn on|συνδεω|συνδεσω|συνδεση|ζευξη', 'bluetooth'], may: 'headphones?|speakers?|mouse|keyboard|devices?|ακουστικα|ηχει(?:ο|α)|ποντικι|πληκτρολογιο|συσκευη(?:σ)?', on: { windows: { t: ['Connect a Bluetooth device in Windows', 'Σύνδεση συσκευής Bluetooth στα Windows'], from: [MS('pair a Bluetooth device', 'windows/hardware/bluetooth/pair-a-bluetooth-device-in-windows')], steps: [
    ['Switch the device on and put it in pairing mode. Its manual says how.', 'Άναψε τη συσκευή και βάλ’ τη σε λειτουργία ζεύξης. Οι οδηγίες της λένε πώς.'],
    ['Start, Settings, Bluetooth & devices, Add device, Bluetooth.', 'Έναρξη, Ρυθμίσεις, Bluetooth και συσκευές, Προσθήκη συσκευής, Bluetooth.'],
    ['Choose it from the list, then Done.', 'Διάλεξέ τη από τη λίστα και μετά Τέλος.']] } } },
  { has: ['storage|space|χωρ(?:οσ|ο|ου)|αποθηκευτικοσ χωροσ|μνημη', 'full|free|clear|clean|check|more|manage|running out|γεμισε|γεματ(?:οσ|η|ο)|ελευθερω(?:νω|σω)|καθαριζω|καθαρισμα|αδειαζω'], may: 'up|out|almost|not enough|say|says|αποθηκευτικοσ|αποθηκευσησ', on: { iphone: { t: ['A full iPhone', 'Γεμάτο iPhone'], from: [APPLE('iPhone storage', 'en-us/108429'), APPLE('manage storage', 'guide/iphone/manage-storage-on-iphone-iph47c931112/ios')], steps: [
    ['Settings, General, iPhone Storage. It shows what takes the space and suggests what to clear.', 'Ρυθμίσεις, Γενικά, Χώρος αποθήκευσης iPhone. Δείχνει τι πιάνει τον χώρο και προτείνει τι να καθαρίσεις.'],
    ['Tap an app you seldom use and choose Offload App: the app goes, its documents and data stay for when you install it again.', 'Πάτα μια εφαρμογή που χρησιμοποιείς σπάνια και διάλεξε την αποδέσμευσή της: φεύγει η εφαρμογή, αλλά τα έγγραφα και τα δεδομένα της μένουν για όταν την ξαναβάλεις.'],
    ['Delete App takes its data away too.', 'Με τη διαγραφή της εφαρμογής φεύγουν και τα δεδομένα της.'],
    ['Then old conversations with many videos, and videos in Photos, once they are saved somewhere else.', 'Μετά παλιές συνομιλίες με πολλά βίντεο, και βίντεο στις Φωτογραφίες, αφού τα έχεις κρατήσει και κάπου αλλού.']] } } },
  { has: ['shar(?:e|ing)|send(?:ing)?|στελνω|στειλω|κοινοποι(?:ηση|ω)|μοιραζομαι|μοιραστω', '(?:live |real time |current )?location|τοποθεσια(?:σ)?'], may: 'live|real|time|someone|friends?|family|current|ζωντανα|καποιον', none: 'maps', on: { maps: { t: ['Share where you are with Google Maps', 'Κοινοποίηση τοποθεσίας με τους Χάρτες Google'], from: [GOOGLE('share your location', 'maps/answer/15437054?hl=en')], steps: [
    ['Open Google Maps, tap your picture, Location sharing, New share.', 'Άνοιξε τους Χάρτες Google, πάτα τη φωτογραφία σου, κοινοποίηση τοποθεσίας, νέα κοινοποίηση.'],
    ['Choose for how long and the person, then Share.', 'Διάλεξε για πόση ώρα και το άτομο, και μετά κοινοποίηση.'],
    ['To stop: Location sharing again, the person, Stop.', 'Για να σταματήσει: πάλι κοινοποίηση τοποθεσίας, το άτομο, διακοπή.']] } } },
  // Reporting stands before the row about what somebody did, and both before the signs of a scam.
  { label: RISK, list: true, has: ['report|reporting|καταγγελ(?:ια|ιεσ|λω|νω)|καταγγειλω|αναφερω|δηλωσω|δηλωνω', 'scams?|scammers?|phishing|frauds?|απατ(?:η|ησ|εσ)|απατεων(?:α|εσ)|ηλεκτρονικο ψαρεμα'], may: 'where|online|internet|text|email|sms|message|messages|greece|police|website|number|phone|who|ελλαδα|διαδικτυακη|διαδικτυακησ|ηλεκτρονικησ|τηλεφωνικησ|διαδικτυακεσ|διαδικτυο|ιντερνετ|ηλεκτρονικη|τηλεφωνικη|αστυνομια|μηνυμα|sms|sites?|τηλεφωνο|σελιδα', none: 'any', on: { any: { t: ['Where to report a scam', 'Πού καταγγέλλεις μια απάτη'], from: [['Mitos, reporting cyber crime in Greece', 'https://mitos.gov.gr/index.php/%CE%94%CE%94:%CE%9A%CE%B1%CF%84%CE%B1%CE%B3%CE%B3%CE%B5%CE%BB%CE%AF%CE%B1_%CE%B3%CE%B9%CE%B1_%CE%B5%CE%B3%CE%BA%CE%BB%CE%AE%CE%BC%CE%B1%CF%84%CE%B1_%CE%BA%CF%85%CE%B2%CE%B5%CF%81%CE%BD%CE%BF%CF%87%CF%8E%CF%81%CE%BF%CF%85'], FTC('phishing scams', 'how-recognize-avoid-phishing-scams')], steps: [
    ['In Greece: the Cyber Crime Division of the police, 11188 or ccu@cybercrimeunit.gov.gr. It costs nothing.', 'Στην Ελλάδα: Διεύθυνση Δίωξης Ηλεκτρονικού Εγκλήματος, 11188 ή ccu@cybercrimeunit.gov.gr. Είναι δωρεάν.'],
    ['Also on gov.gr, with the codes of Taxisnet or of your web banking.', 'Και στο gov.gr, με κωδικούς Taxisnet ή web banking.'],
    ['In the United States: ReportFraud.ftc.gov. A text message can be forwarded to 7726.', 'Στις ΗΠΑ: ReportFraud.ftc.gov. Ένα SMS μπορείς να το προωθήσεις στο 7726.'],
    ['Keep the message, the address, the number and the receipts.', 'Κράτα το μήνυμα, τη διεύθυνση, τον αριθμό και τις αποδείξεις.'],
    ['If money has left your account, the bank comes first.', 'Αν έφυγαν χρήματα από τον λογαριασμό σου, πρώτα η τράπεζα.']] } } },
  { label: RISK, list: true, has: ['phishing|scam(?:s|med|mers?)?|fake|frauds?|suspicious|απατ(?:η|ησ)|απατεων(?:α|εσ|ασ)|υποπτ(?:ο|α)|ψευτικ(?:ο|η)|εξαπατησαν', 'gave|paid|clicked|entered|opened|sent|transferred|scammed|fell|πατησα|εδωσα|πληρωσα|εστειλα|εβαλα|ανοιξα|επεσα|εξαπατησαν|θυμα'], may: 'link|links|email|text|sms|message|site|website|page|money|card|credit|debit|bank|account|details|number|password|code|got|been|have|was|just|now|by|to|online|someone|somebody|me|attachment|file|back|happens|συνδεσμο|μηνυμα|σελιδα|χρηματα|λεφτα|καρτα|καρτασ|στοιχεια|κωδικο|κωδικουσ|τραπεζα|τραπεζασ|λογαριασμο|κατα|λαθοσ|τωρα|αρχειο|σε|μασ|με|θυμα|απατησ', none: 'any', on: { any: { t: ['You fell for a scam: what to do now', 'Έπεσες σε απάτη: τι κάνεις τώρα'], from: [FTC('what to do if you were scammed', 'what-do-if-you-were-scammed'), FTC('phishing scams', 'how-recognize-avoid-phishing-scams')], steps: [
    ['You paid or gave the details of a card: call the bank now, on the number on the back of the card. Say that it was fraud and ask for the money back.', 'Πλήρωσες ή έδωσες στοιχεία κάρτας: πάρε τώρα την τράπεζα, στον αριθμό πίσω από την κάρτα. Πες ότι ήταν απάτη και ζήτα πίσω τα χρήματα.'],
    ['You gave a password: change it, also wherever else you use it, and turn on two-factor authentication.', 'Έδωσες κωδικό: άλλαξέ τον, και όπου αλλού τον χρησιμοποιείς, και βάλε επαλήθευση σε δύο βήματα.'],
    ['You pressed a link, opened a file or let somebody into the device: update the security software and run a scan. Change your passwords after that.', 'Πάτησες link, άνοιξες αρχείο ή έβαλες κάποιον στη συσκευή: ενημέρωσε το πρόγραμμα προστασίας και κάνε έλεγχο. Μετά άλλαξε τους κωδικούς.'],
    ['You paid with a gift card: call the company of the card, and keep the card and the receipt.', 'Πλήρωσες με δωροκάρτα: πάρε την εταιρεία της κάρτας, και κράτα την κάρτα και την απόδειξη.'],
    ['Report it. In Greece to the police, 11188. In the United States at ReportFraud.ftc.gov.', 'Κάνε καταγγελία. Στην Ελλάδα στην αστυνομία, 11188. Στις ΗΠΑ στο ReportFraud.ftc.gov.']] } } },
  { label: RISK, name: true, list: true, go: ['Check a message', '../greece-news-sites/message.html', 'Έλεγξε ένα μήνυμα'], has: ['phishing|scams?|fake|fraud|suspicious|legit(?:imate)?|απατη|ψευτικ(?:ο|α)|υποπτ(?:ο|α)|ηλεκτρονικο ψαρεμα', 'e ?mails?|messages?|texts?|sms|phishing|(?:is|if) (?:this|it|something)|μηνυμα(?:τα)?|ηλεκτρονικο ψαρεμα|(?:αν|αυτο) (?:κατι )?ειναι|ειναι (?:αυτο )?απατη'], may: 'spot|recogni[sz]e|know|tell|identify|signs?|scam|real|fake|avoid|clicked|link|attempts?|are|or|got|received|weird|strange|check|mean|ελεγχω|ελεγξω|ελεγχοσ|ελαβα|πηρα|ηρθε|εστειλαν|λαμβανω|link|αναγνωρι(?:ζω|σω)|καταλαβαινω|καταλαβω|σημαδια|απατησ|τραπεζα', none: 'any', on: { any: { t: ['Is this message a scam?', 'Είναι απάτη αυτό το μήνυμα;'], from: [FTC('phishing scams', 'how-recognize-avoid-phishing-scams'), FTC('two-factor authentication', 'use-two-factor-authentication-protect-your-accounts')], steps: [
    ['Signs: you did not expect it, it greets you without your name, it speaks of a problem with your account or a payment, and it wants you to press a link.', 'Σημάδια: δεν το περίμενες, δεν γράφει το όνομά σου, μιλάει για πρόβλημα στον λογαριασμό σου ή σε πληρωμή, και θέλει να πατήσεις έναν σύνδεσμο.'],
    ['Do not answer and do not press anything. Ask the company by a phone number or a page that you know is really its own.', 'Μην απαντήσεις και μην πατήσεις τίποτα. Ρώτα την εταιρεία από τηλέφωνο ή σελίδα που ξέρεις ότι είναι στ’ αλήθεια δικά της.'],
    ['Never give a code that came to your phone to somebody who contacted you first.', 'Μη δώσεις ποτέ κωδικό που ήρθε στο κινητό σου σε κάποιον που επικοινώνησε πρώτος μαζί σου.'],
    ['You already gave card details: call the bank now. You gave a password: change it everywhere you use it. You opened a file: run a virus scan.', 'Έδωσες ήδη στοιχεία κάρτας: πάρε τώρα την τράπεζα. Έδωσες κωδικό: άλλαξέ τον όπου τον χρησιμοποιείς. Άνοιξες αρχείο: κάνε έλεγχο για ιούς.']] } } },
  { label: RISK, has: ['hacked|compromised|stolen|χακαρ(?:αν|ισμενοσ?)|παραβιασ(?:τηκε|αν)|μπηκαν', 'accounts?|e ?mail|gmail|facebook|instagram|tiktok|profile|social media|λογαριασμ(?:οσ|ο|ου)|προφιλ'], may: 'recover|recovery|got|has|been|was|someone|back|page|κανεισ', none: 'any', on: { any: { t: ['An account that somebody else got into', 'Λογαριασμός που παραβιάστηκε'], from: [FTC('a hacked account', 'how-recover-your-hacked-email-or-social-media-account')], steps: [
    ['Scan your computer for viruses first, or the new password can be stolen too.', 'Κάνε πρώτα έλεγχο για ιούς στον υπολογιστή σου, αλλιώς μπορεί να κλαπεί και ο νέος κωδικός.'],
    ['Use the page of the service for recovering an account, and change the password.', 'Πήγαινε στη σελίδα της υπηρεσίας για ανάκτηση λογαριασμού και άλλαξε τον κωδικό.'],
    ['Sign out on all devices and turn on two-factor authentication.', 'Αποσυνδέσου από όλες τις συσκευές και άνοιξε την επαλήθευση σε δύο βήματα.'],
    ['Look if the phone and the email for recovery are still yours, and if your mail is being forwarded to somebody.', 'Δες αν το τηλέφωνο και το email ανάκτησης είναι ακόμα δικά σου, και αν τα μηνύματά σου προωθούνται σε κάποιον.'],
    ['Tell your friends not to press links that came from you.', 'Πες στους φίλους σου να μην πατήσουν συνδέσμους που ήρθαν από σένα.']] } } },
  { label: RISK, name: true, has: ['hacked|virus(?:es)?|malware|spyware|infected|ιοσ|ιο|ιουσ|κακοβουλο(?: λογισμικο)?|χακαρισμεν(?:ο|οσ)|χακαραν', '(?:cell |mobile |smart )?phones?|computers?|laptops?|pc|iphone|android|mac|windows|κινητο|υπολογιστη?(?:σ)?|λαπτοπ|τηλεφωνο'], may: 'remove|has|have|know|tell|signs?|rid|check|scan|was|been|got|αφαιρεση|βγαζω|εχει|ελεγχοσ|καθαρισμα|σημαδια|καταλαβω|βρω|καταλαβαινω', none: 'any', on: { any: { t: ['A phone or computer with a virus', 'Κινητό ή υπολογιστής με ιό'], from: [FTC('malware', 'malware-how-protect-against-detect-and-remove-it')], steps: [
    ['Signs: it gets slow or stops, many pop-ups, a start page or add-ons you did not choose, messages from you that you did not write.', 'Σημάδια: αργεί ή κολλάει, πολλά αναδυόμενα παράθυρα, αρχική σελίδα ή πρόσθετα που δεν διάλεξες, μηνύματα από σένα που δεν έγραψες.'],
    ['Do not log in to your bank or shops on it until it is clean.', 'Μη μπεις από εκεί σε τράπεζα ή καταστήματα μέχρι να καθαρίσει.'],
    ['Update the security program, run a full scan and remove what it finds.', 'Ενημέρωσε το πρόγραμμα προστασίας, κάνε πλήρη έλεγχο και αφαίρεσε ό,τι βρει.'],
    ['Then change your passwords and turn on two-factor authentication.', 'Μετά άλλαξε τους κωδικούς σου και άνοιξε την επαλήθευση σε δύο βήματα.']] } } },
  { label: RISK, name: true, list: true, has: ['2fa|mfa|(?:two|2|multi) ?(?:factor|step)(?: (?:authentication|verification))?|επαληθευση (?:σε |δυο |2 )+(?:βηματα|βηματων|παραγοντων)|ταυτοποιηση δυο παραγοντων'], may: 'set|up|turn|enable|safe|why|ενεργοποιηση|ενεργοποιω|γιατι', none: 'any', on: { any: { t: ['Two-factor authentication', 'Επαλήθευση σε δύο βήματα'], from: [FTC('two-factor authentication', 'use-two-factor-authentication-protect-your-accounts')], steps: [
    ['Two proofs to get in: your password, and something you have, such as a code on your phone. A stolen password is then not enough.', 'Δύο αποδείξεις για να μπεις: ο κωδικός σου και κάτι που έχεις, όπως ένας κωδικός στο κινητό. Έτσι ένας κλεμμένος κωδικός δεν φτάνει.'],
    ['You turn it on in the security settings of each account. Begin with your email, because other passwords are reset through it.', 'Ανοίγει στις ρυθμίσεις ασφαλείας κάθε λογαριασμού. Ξεκίνα από το email σου, γιατί από εκεί αλλάζουν οι άλλοι κωδικοί.'],
    ['Strongest is a security key, then an app that makes codes. Codes by text message or email are the weakest.', 'Το πιο δυνατό είναι ένα κλειδί ασφαλείας και μετά μια εφαρμογή που βγάζει κωδικούς. Οι κωδικοί με SMS ή email είναι οι πιο αδύναμοι.'],
    ['Never give such a code to somebody who contacts you first.', 'Μη δίνεις ποτέ τέτοιον κωδικό σε κάποιον που επικοινωνεί πρώτος μαζί σου.']] } } },
  { label: RISK, list: true, has: ['(?:public|free|open|hotel|airport|cafe|δημοσιο|ανοιχτο|δωρεαν) (?:wi ?fi|hotspots?|wireless)', 'safe|secure|dangerous|risks?|risky|ασφαλεσ|επικινδυνο|κινδυν(?:οι|οσ)'], may: 'are|banking|bank|networks?|τραπεζα|δικτυο', none: 'any', on: { any: { t: ['Is public Wi-Fi safe?', 'Είναι ασφαλές το δημόσιο Wi-Fi;'], from: [FTC('public Wi-Fi', 'are-public-wi-fi-networks-safe-what-you-need-know')], steps: [
    ['Usually yes. Most pages and apps now encrypt what you send, so others on the network cannot read it.', 'Συνήθως ναι. Οι περισσότερες σελίδες και εφαρμογές κρυπτογραφούν πια ό,τι στέλνεις, οπότε οι άλλοι στο ίδιο δίκτυο δεν το διαβάζουν.'],
    ['Look for https or a lock in the address.', 'Κοίτα να υπάρχει https ή λουκέτο στη διεύθυνση.'],
    ['The lock says nothing about who owns the page. A fake shop can have one too.', 'Το λουκέτο δεν λέει ποιος έχει τη σελίδα. Μπορεί να το έχει και ένα ψεύτικο κατάστημα.']] } } },
  { label: RISK, name: true, list: true, has: ['vpns?'], may: 'need|needed|necessary|really|safe|safer|worth|use|useful|used|work|works|mean|means|for|free|why|home|phone|iphone|android|anonymous|should|bother|χρειαζομαι|χρειαζεται|αξιζει|ασφαλεσ|δωρεαν|γιατι|κινητο|σπιτι|χρησιμευει|κανει|δουλευει|σημαινει', none: 'any', on: { any: { t: ['What a VPN does, and what not', 'Τι κάνει ένα VPN και τι όχι'], from: [['EFF, choosing a VPN', 'https://ssd.eff.org/module/choosing-vpn-thats-right-you'], ['Microsoft, what is a VPN', 'https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-vpn']], steps: [
    ['It sends everything through an encrypted tunnel to its own server. The network you are on and your internet provider no longer see where you go, and sites see the address of that server in place of yours.', 'Στέλνει τα πάντα μέσα από κρυπτογραφημένη σήραγγα στον δικό του διακομιστή. Το δίκτυο και ο πάροχός σου δεν βλέπουν πια πού μπαίνεις, και οι σελίδες βλέπουν τη διεύθυνση του διακομιστή αντί για τη δική σου.'],
    ['Good for: reaching the network of your work or your home from outside, an untrusted network, a country that blocks pages.', 'Χρήσιμο για: το δίκτυο της δουλειάς ή του σπιτιού όταν λείπεις, ένα δίκτυο που δεν εμπιστεύεσαι, μια χώρα που μπλοκάρει σελίδες.'],
    ['It does not make you anonymous. Cookies and your accounts still tell who you are.', 'Δεν σε κάνει ανώνυμο. Τα cookies και οι λογαριασμοί σου δείχνουν ακόμη ποιος είσαι.'],
    ['It does not stop viruses, false pages or stolen passwords. Updates and two-factor authentication do more.', 'Δεν σταματά ιούς, ψεύτικες σελίδες ή κλεμμένους κωδικούς. Οι ενημερώσεις και η επαλήθευση σε δύο βήματα κάνουν περισσότερα.'],
    ['For ordinary public Wi-Fi you seldom need one, because most pages encrypt what you send anyway.', 'Στο συνηθισμένο δημόσιο Wi-Fi σπάνια χρειάζεται, γιατί οι περισσότερες σελίδες κρυπτογραφούν ήδη ό,τι στέλνεις.'],
    ['Now its owner sees what your provider saw before. Read how it earns money. Free ones may live from your data.', 'Τώρα ο ιδιοκτήτης του βλέπει ό,τι έβλεπε πριν ο πάροχός σου. Δες από πού βγάζει χρήματα. Τα δωρεάν μπορεί να ζουν από τα δεδομένα σου.']] } } },
  { label: RISK, name: true, list: true, has: ['anti ?virus(?:es)?(?: (?:software|program|protection|app))?|αντιβιοτικο υπολογιστη|αντι ?ιικο|προγραμμα (?:για|κατα) (?:των )?ιουσ|windows defender'], may: 'need|needed|necessary|really|worth|should|install|buy|still|enough|good|any|two|have|free|χρειαζομαι|χρειαζεται|αξιζει|βαλω|αγορασω|αρκει|φτανει|δυο|δωρεαν|ακομα|ακομη|υπολογιστη', none: 'windows', on: { windows: { t: ['Do you need an antivirus on Windows?', 'Χρειάζεται antivirus στα Windows;'], from: [['Microsoft, questions about antivirus software', 'https://support.microsoft.com/en-US/defender/antivirus-and-antimalware-software-faq']], steps: [
    ['Windows has one built in, Microsoft Defender. Its maker says that you need no other.', 'Τα Windows έχουν ήδη ένα, το Microsoft Defender. Η εταιρεία που το φτιάχνει λέει ότι δεν χρειάζεσαι άλλο.'],
    ['Look if it is on: Settings, Privacy & security, Windows Security, Virus & threat protection.', 'Δες αν είναι ανοιχτό: Ρυθμίσεις, Προστασία προσωπικών δεδομένων και ασφάλεια, Ασφάλεια των Windows, Προστασία από ιούς και απειλές.'],
    ['Never two that watch all the time. They slow the PC down and get in each other’s way.', 'Ποτέ δύο που παρακολουθούν συνέχεια. Καθυστερούν τον υπολογιστή και εμποδίζουν το ένα το άλλο.'],
    ['A scanner that you start yourself, such as Microsoft Safety Scanner, can stand beside it.', 'Ένα πρόγραμμα ελέγχου που το ξεκινάς εσύ, όπως το Microsoft Safety Scanner, μπορεί να υπάρχει δίπλα του.'],
    ['Install the updates of Windows, because its lists of new viruses come with them.', 'Βάζε τις ενημερώσεις των Windows, γιατί μαζί έρχονται και οι λίστες με τους νέους ιούς.']] } } },
];

const word = re => new RegExp(`(?<![a-zα-ω0-9])(?:${re})(?![a-zα-ω0-9])`, 'gu'), hit = (re, s) => { re.lastIndex = 0; return re.test(s); }, without = (s, res) => res.filter(Boolean).reduce((t, re) => t.replace(re, ' '), s);
const SMALL = word(FILL), NAMED = Object.entries(PROGRAMS).map(([k, re]) => [k, word(re)]), ROWS = TASKS.map(r => ({ ...r, has: r.has.map(word), may: r.may && word(r.may) }));

/** { el, label, ask, answer, small, lines, source, also } or null. */
export function desk(text) {
  const s = asked(text); if (s.length < 5 || s.length > 90) return null; const el = /[α-ω]/.test(s), t = l => l[el ? 1 : 0];
  for (const r of ROWS) {
    if (!r.has.every(h => hit(h, s))) continue;
    if (r.name && !without(s, r.has).trim()) continue; // only the name of a thing, such as "computer virus": its page tells what it is
    // "Word count in word": the program is looked for in what the task leaves over, and in the task itself only when nothing is left.
    const names = x => NAMED.filter(([, re]) => hit(re, x)).map(([k]) => k), left = names(without(s, r.has)), all = left.length ? left : names(s), k = r.none === 'any' ? 'any' : all.find(x => r.on[x]) || (!all.length && r.none); if (!k || !r.on[k]) continue;
    if (without(s, [...r.has, r.may, ...NAMED.map(n => n[1]), SMALL]).trim()) continue;
    const a = r.on[k], n = (l, i) => (r.list ? t(l) : `${i + 1}. ${t(l)}`); return { el, label: t(r.label || ['STEP BY STEP', 'ΒΗΜΑ ΒΗΜΑ']), ask: t(a.t), answer: n(a.steps[0], 0), small: true, lines: a.steps.slice(1).map((l, i) => n(l, i + 1)), source: a.from[0], also: a.from.slice(1), ...(r.go && { go: [[r.go[el ? 2 : 0], r.go[1]]] }) };
  }
  return null;
}
