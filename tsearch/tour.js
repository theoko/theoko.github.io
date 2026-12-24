// "what can I ask", "βοήθεια": the kinds of questions that have an answer of their own, with examples. tests/tour.test.mjs asks every one of them, so none can stand here that the search does not know.
import { fold } from './text.js';

/** [heading, examples in English], and the same in Greek. */
export const TOUR = {
  en: [
    ['Numbers', ['15% of 80', '5 miles in km', '100 dollars in euros', 'bitcoin price', 'prime factors of 360']],
    ['Days and times', ['days until Easter', 'when does winter end', 'days in February 2028', 'next public holiday in Greece', 'long weekends 2027 UK', 'time in Tokyo', 'full moon January 2027', 'next solar eclipse', 'sunset in Athens', 'name day Maria', 'timer 5 minutes']],
    ['The year', ['how many days are left in the year', 'working days in March 2027 in Greece', 'what percentage of the year has passed', 'how many Fridays are in 2027', 'what time is New Year in Tokyo', 'which country celebrates New Year first', 'New Year around the world']],
    ['One fact', ['capital of Australia', 'how old is Barack Obama', 'population of Greece', 'country code Greece', 'who painted Guernica']],
    ['Who won', ['euro 2004', 'how many World Cups has Brazil won', 'who has won the most Champions Leagues', 'next Olympics', 'NBA champions', 'who won Eurovision 2005', 'who won Wimbledon in 2023', 'how many Grand Slams has Djokovic won', 'when is the next World Cup']],
    ['Before a journey', ['best time to visit Crete', 'weather in Rome in May', 'rainiest month in London', 'does it snow in Athens']],
    ['In Greece', ['are shops open in Greece on Sunday', 'when do sales start in Greece', 'quiet hours in Greece', 'Athens metro ticket price', 'trains in Greece']],
    ['Animals', ['what is a baby kangaroo called', 'group of lions', 'what sound does a donkey make', 'dog years 5']],
    ['Countries', ['unemployment in Greece', 'flag of Japan', 'inflation in Spain 2022', 'country with the highest birth rate', 'plug type in Japan', 'do they drive on the left in Cyprus', 'VAT in Greece', 'minimum wage in Germany', 'average salary in Spain']],
    ['Prizes', ['Nobel Prize in Physics 1921', 'best picture 2020', 'how many Oscars does Meryl Streep have', 'Greek Nobel Prize winners', 'who has won the most Ballon d’Ors']],
    ['Planets', ['how far is Mars', 'how many moons does Saturn have', '80 kg on the moon', 'biggest planet', 'how long is a day on Venus']],
    ['Europe and its unions', ['how many countries are in Europe', 'NATO members', 'is Norway in the EU', 'when did Greece join the EU', 'what continent is Egypt in']],
    ['Good to know', ['how many bones does a human have', 'speed of light', 'seven wonders of the world', 'how many states does Germany have', 'emergency number in France', 'zodiac sign May 5', 'chinese zodiac 1990', 'what generation is 1995']],
    ['Health', ['normal blood pressure', 'how much water should I drink', 'how many hours of sleep do I need', 'who can donate to A+', 'due date calculator']],
    ['Computer and phone', ['how to screenshot on Mac', 'copy paste shortcut', 'how to take a screenshot on Android']],
    ['Work in Greece', ['net salary greece 1500', 'christmas bonus greece', 'vacation days in greece', 'tax rates greece', 'overtime pay greece']],
    ['Records', ['smallest country in the world', 'deepest lake', 'fastest animal', 'largest island in Greece', 'marathon world record', 'tallest man in the world', 'richest country in the world', 'highest grossing movie']],
    ['Chemistry', ['symbol of gold', 'melting point of iron', 'molar mass of glucose', 'how many moles in 36 g of water', 'noble gases']],
    ['Telephone and web', ['+44', 'area code for Heraklion', 'how to call Greece from the US', 'what country is .io']],
    ['Yes, no, or how much', ['calories in a banana', 'how fast is a cheetah', 'is Greece in the European Union']],
    ['Lists', ['islands of Greece', 'countries that use the euro', 'what country is +30']],
    ['Side by side', ['Greece vs Portugal', 'how are Plato and Aristotle connected']],
    ['Words', ['synonyms of happy', 'opposite of hot', 'how do you say hello in Greek', 'define entropy', 'past tense of write', 'plural of mouse']],
    ['Right now', ['weather Athens', 'will it rain tomorrow in Athens', 'wind in Naxos', 'air quality in London', 'earthquake today', 'what time is it']],
    ['Greeks abroad', ['Greek events in Boston this weekend', 'Greek food in Astoria']],
    ['News sites of Greece', ['most visited news sites in Greece', 'local news Crete', 'how popular is kathimerini.gr', 'which is more popular, protothema.gr or skai.gr']],
    ['Markets', ['who owns Nvidia', 'Apple insiders', 'fear and greed', 'when is the next Fed meeting', 'when was the last Fed meeting', 'ECB meetings 2027', 'next CPI report', 'ECB interest rate', 'Fed rate', 'gold price per gram']],
    ['Tools', ['password generator', 'QR code for https://theoko.github.io', 'SOS in Morse code', 'word counter', '#ff8800', 'flip a coin']],
  ],
  el: [
    ['Αριθμοί', ['5 μίλια σε χιλιόμετρα', '80 ευρώ με έκπτωση 20%', '100 δολάρια σε ευρώ', 'τιμή bitcoin', '50000 δραχμές σε ευρώ']],
    ['Χρήμα', ['επιτόκιο ΕΚΤ', 'επιτόκια', 'τιμή χρυσού', 'πόσο κάνει η χρυσή λίρα', 'κατώτατος μισθός', 'κατώτατος μισθός ανά χώρα', 'μέσος μισθός στην Ελλάδα', 'πόσο είναι ο ΦΠΑ']],
    ['Ποιος κέρδισε', ['ποιος πήρε το Euro 2004', 'πόσα πρωταθλήματα έχει ο Ολυμπιακός', 'πόσα ευρωπαϊκά έχει ο Παναθηναϊκός', 'πόσα κύπελλα έχει ο ΠΑΟΚ', 'πόσα πρωταθλήματα έχει η Ρεάλ Μαδρίτης', 'πόσα Grand Slam έχει ο Φέντερερ', 'ποιος έχει τα περισσότερα Μουντιάλ', 'επόμενοι Ολυμπιακοί Αγώνες', 'πότε κέρδισε η Ελλάδα τη Eurovision']],
    ['Πριν από ένα ταξίδι', ['πότε να πάω στην Κρήτη', 'καιρός στη Ρώμη τον Μάιο', 'πιο βροχερός μήνας στο Λονδίνο', 'χιονίζει στην Αθήνα']],
    ['Μαγαζιά και ωράρια', ['είναι ανοιχτά τα μαγαζιά την Κυριακή', 'ποιες Κυριακές είναι ανοιχτά τα καταστήματα', 'πότε αρχίζουν οι εκπτώσεις', 'τράπεζες 2 Ιανουαρίου', 'ώρες κοινής ησυχίας']],
    ['Δουλειά', ['1500 μικτά σε καθαρά', '1000 καθαρά πόσα μικτά', 'φορολογική κλίμακα 2026', 'πότε μπαίνει το δώρο Πάσχα', 'πόσες μέρες άδεια δικαιούμαι', 'αποζημίωση απόλυσης με 8 χρόνια', 'υπερωρίες με μισθό 1200', 'επίδομα ανεργίας']],
    ['Ζώα', ['πώς λέγεται το μικρό του ελαφιού', 'τι φωνή κάνει ο γάιδαρος', 'ηλικία γάτας 7']],
    ['Υπηρεσίες', ['εφημερεύοντα φαρμακεία', 'εφημερεύοντα νοσοκομεία', 'τιμές καυσίμων', 'ραντεβού γιατρό', 'φορολογική δήλωση', 'έκδοση διαβατηρίου', 'τέλη κυκλοφορίας', 'πότε μπαίνουν οι συντάξεις', 'επίδομα παιδιού', 'εισιτήριο μετρό', 'διακοπή ρεύματος', 'επίδομα θέρμανσης', 'υπεύθυνη δήλωση', 'δρομολόγια πλοίων', 'πρόγραμμα τηλεόρασης']],
    ['Ημέρες και ώρες', ['πότε είναι το Πάσχα', 'ώρα Τόκιο', 'πανσέληνος Αυγούστου', 'επόμενη αργία', 'τριήμερα 2027', 'πότε γιορτάζει η Μαρία', 'ποιος γιορτάζει σήμερα']],
    ['Η χρονιά', ['πόσες μέρες έμειναν μέχρι το τέλος του χρόνου', 'πόσες εργάσιμες έχει ο Μάρτιος', 'τι ώρα αλλάζει ο χρόνος στη Νέα Υόρκη', 'ποια χώρα μπαίνει πρώτη στο 2027']],
    ['Ένα στοιχείο', ['πρωτεύουσα της Αυστραλίας', 'πληθυσμός της Ελλάδας', 'ποιος ζωγράφισε την Γκερνίκα']],
    ['Χώρες', ['ανεργία στην Ελλάδα', 'σημαία της Ιαπωνίας', 'πληθωρισμός Ισπανίας 2022', 'χώρα με τον υψηλότερο πληθωρισμό', 'τι πρίζες έχει η Αγγλία', 'σε ποια πλευρά οδηγούν στην Κύπρο', 'ΦΠΑ στην Ελλάδα']],
    ['Βραβεία', ['Νόμπελ Λογοτεχνίας 1963', 'Έλληνες νομπελίστες', 'πόσες χρυσές μπάλες έχει ο Μέσι', 'Όσκαρ καλύτερης ταινίας 2020']],
    ['Πλανήτες', ['πόσο απέχει ο Άρης', 'πόσα φεγγάρια έχει ο Κρόνος', '80 κιλά στη Σελήνη', 'μεγαλύτερος πλανήτης']],
    ['Ευρώπη και συμμαχίες', ['πόσες χώρες έχει η Ευρώπη', 'χώρες της ΕΕ', 'είναι η Νορβηγία στην ΕΕ', 'πότε μπήκε η Ελλάδα στο ΝΑΤΟ']],
    ['Χρήσιμα', ['πόσα κόκαλα έχει ο άνθρωπος', 'ταχύτητα του ήχου', 'πόσους δήμους έχει η Ελλάδα', 'τηλέφωνο ασθενοφόρου', 'ζώδιο 5 Μαΐου', 'γενιά Ζ χρονολογίες', 'τι ώρα κλείνουν οι τράπεζες']],
    ['Υγεία', ['πίεση 13 8', 'φυσιολογικοί σφυγμοί', 'πόσες ώρες ύπνου χρειάζεται ένα παιδί 5 ετών', 'από ποιον παίρνει αίμα ο Α+', 'ιδανικό βάρος για 1,75']],
    ['Υπολογιστής και κινητό', ['πώς βγάζω screenshot', 'συντόμευση για αναίρεση', 'screenshot στο κινητό']],
    ['Ρεκόρ', ['μικρότερη χώρα του κόσμου', 'πιο γρήγορο ζώο', 'ψηλότερο βουνό της Ελλάδας', 'παγκόσμιο ρεκόρ 100 μέτρα', 'ψηλότερος άνθρωπος στον κόσμο', 'πλουσιότερη χώρα του κόσμου', 'ρεκόρ θερμοκρασίας Ελλάδα']],
    ['Χημεία', ['σύμβολο χρυσού', 'ατομικός αριθμός σιδήρου', 'μοριακό βάρος νερού', 'ευγενή αέρια']],
    ['Τηλέφωνο', ['2310 τι περιοχή είναι', 'κωδικός Χανίων', 'από πού είναι το +44']],
    ['Φαγητό', ['πόσες θερμίδες έχει μια μπανάνα', 'πόση πρωτεΐνη έχει το αυγό']],
    ['Κατάλογοι', ['νησιά της Ελλάδας', 'χώρες που έχουν ευρώ', 'ποια χώρα έχει κωδικό +30']],
    ['Λέξεις', ['συνώνυμα του ωραίος', 'πώς λέγεται η πεταλούδα στα αγγλικά', 'τι σημαίνει εντροπία', 'αόριστος του write', 'πληθυντικός του child']],
    ['Τώρα', ['καιρός Αθήνα', 'θα βρέξει αύριο στην Αθήνα', 'πόσα μποφόρ έχει η Νάξος', 'θερμοκρασία θάλασσας Κρήτη', 'σεισμός τώρα', 'τι ώρα είναι']],
    ['Έλληνες στο εξωτερικό', ['ελληνικές εκδηλώσεις στη Βοστώνη', 'ελληνικό φαγητό στην Αστόρια']],
    ['Ειδησεογραφικά sites', ['τα πιο δημοφιλή ειδησεογραφικά site', 'τοπικά νέα Χανιά', 'αθλητικά site', 'ποιο ανοίγει περισσότερο, το skai.gr ή το ant1']],
    ['Εργαλεία', ['ισχυρός κωδικός', 'καλημέρα σε μορς', 'πόσα γράμματα έχει η λέξη θάλασσα', 'κορώνα γράμματα']],
  ],
};
const ASKS = /^(?:help|teddy help|what can (?:i|you|we|teddy) (?:ask|do|answer|find)(?: (?:you|here|teddy|for me))?|what (?:can be asked|do you know|questions can (?:i ask|you answer))(?: here)?|how do(?:es)? (?:i use )?(?:this|teddy|you)(?: search)?(?: work)?|βοηθεια|τι (?:μπορω|μπορουμε) να (?:ρωτησω|ρωτησουμε|κανω|ψαξω)(?: εδω)?|τι (?:μπορεισ να (?:κανεισ|απαντησεισ|βρεισ)|ξερεισ|απαντασ)|σε τι (?:ερωτησεισ )?απαντασ)$/;
/** { lang } for a search that asks what can be asked, or null. */
export function tour(query) { const f = fold(String(query)).trim().replace(/\s+/g, ' ').replace(/[?;.!\s]+$/, ''); return ASKS.test(f) ? { lang: /[α-ω]/.test(f) ? 'el' : 'en' } : null; }

/** The card: every example is a search. */
export const tourCard = (h, note) => ({ tour: (q, box, go) => { box.lang = q.lang; const el = q.lang === 'el'; return [el ? 'ΤΙ ΜΠΟΡΕΙΣ ΝΑ ΡΩΤΗΣΕΙΣ' : 'WHAT YOU CAN ASK', TOUR[q.lang].map(([name, l]) => h('div', { class: 'in-say' }, h('b', {}, name), ': ', l.map((x, i) => [i > 0 && ', ', h('button', { class: 'linkish', type: 'button', onclick: () => go(x) }, x)]))), note(el ? 'Αυτά έχουν δική τους απάντηση. Για όλα τα άλλα γράψε ένα θέμα ή μια ερώτηση και το teddy ψάχνει στις σελίδες του.' : 'These have an answer of their own. For everything else write a topic or a question, and teddy looks through its pages.')]; } });
