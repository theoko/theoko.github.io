# Changelog

Newest first.

## 4.83.0 (2026-12-30)

- Stock Trends: the Fed funds rate, unemployment, inflation, the futures positions and the largest federal contracts are collected every day. The pages show them at once and also when the source does not answer. A copy that is older than 40 hours is said to be old, with its date. On the morning of a release the new month is there within the hour.
- Most contracts of the Department of Defense are published 90 days late, and the page says so.
- When CNN does not answer, the start page, the overview and the brief show the S&P 500 by the closing prices of SPY, its largest fund, and say so.
- A tab that stays open takes over newer data on every page. The start page, the brief, the overview, the page where buyers agree, the put finder and the contracts kept their old numbers before. What somebody has typed or chosen stays, and so do the cards they opened, the order they gave a table and the place where they read. While somebody writes in a field the page waits, ten minutes at most, and a field that is replaced under them passes on what they wrote. When something does not load, the page keeps what it shows and tries again five minutes later.
- In the put finder a bid belongs to one put. After another strike or date the field is empty.
- A trading day whose full list the SEC has not given out yet is marked “so far” on the start page, on its own page and in the list of days. Feed readers get a day only when it is complete.
- An answer in the search field says of which day a number of the market is, not that it was read live.
- Headlines that name Warsh, the chair of the Federal Reserve, count as news about the Fed.
- When a source of the filings has not answered for a day, the foot of Stock Trends names it and since when. “Collected” moves only when something answered.
- Reports of the SEC that do not answer when their day is read are asked again, until they have not answered on ten days. What was known about them from the live list stays until then. A day in a format that the collector does not know is kept out and read again, instead of being saved as a day without trades.
- A collector that failed is tried again at the next of the four daily times, without counting as the collect of the day for the others. A silent Treasury no longer holds up unemployment. A run fails visibly when a main source stays silent for half a day or when the SEC brings out no new price, insider or fund file for longer than it should take.
- Lobbying says which days its filings are from. In the days of a deadline, when 20,000 reports come in, the ones with the large amounts stay. When a run breaks off or the register is silent for hours, the next runs go on from the page that was reached until nothing is missing in between.
- A broken page of another project no longer holds up the filings and prices of Stock Trends, and a page that fails is opened a second time before it counts as broken.

## 4.82.0 (2026-12-30)

- Stock Trends has a price for every share that trades on a US exchange and that Yahoo Finance shows, not only for those in the SEC’s lists. More than half of the shares in the search had none before. They are collected with the others while the market is open.
- Shares under $2 and shares that move little have a price too. A share with too few prices for a number says so and since when it trades here, and one whose price hardly moves says that instead of a number that means nothing.
- The chart of a share’s year is drawn from the daily closes of Yahoo Finance at the end of each week, up to the last trading day, with splits taken out. Before, all but the last weeks came from the SEC’s lists, which have a price only for days on which somebody failed to deliver the share.
- A share that gets no answer once keeps its last price, with its day.
- Prices under $1 are shown with four decimals.
- The put finder leaves out a share that costs under $3 by now, whatever its insiders paid.
- In January the pages of companies keep working: the House’s reports of the new year have a file before the first one is posted, and the chart of a year reads all three years that it touches then.

## 4.81.1 (2026-12-30)

- Nothing changes on the pages. Between two filings runs no machine waits any more: GitHub's own timer holds the next one back (`next-run.yml`, with the environments `wait-12`, `wait-45` and `wait-300`). On 28 and 29 December that waiting took 2,328 of the 3,388 machine minutes of this repository
- The runs no longer stop on Friday night until something starts them again. They wait until Monday at 6 a.m. New York time
- A next run that GitHub does not accept at once is tried five times, and then the run fails where it can be seen

## 4.81.0 (2026-12-27)

- Supportbot puts two to six papers side by side: quotes for a job, job offers, leases, loans or memberships, in English and in Greek. Each has a column with its price, dates and terms, and the sentence that says it.
- The price of a quote is told with the tax, also when the paper gives it without. The lowest price, the earliest start, the least in advance and the longest guarantee are marked, but only when the papers can be compared. A quote whose lines do not add up to its total is named.
- It says what one paper leaves out that another settles, and writes the message that asks for it. A question of your own is put to all of them at once. The table can be saved for Excel or printed.
- With several files open, “which one is cheaper?” and «ποια είναι η πιο φθηνή;» lead there.
- A quote has its own page “Before you accept it”, as a contract has.
- Short lines such as “Hours: 38 per week” and the rows of a table in a PDF, Word or OpenDocument file are read one by one, not as one long sentence. Amounts such as 1 500,00 €, 5.400,-- € and US$ 5,400 are understood.
- tSearch says how to compare quotes and job offers, and «σύγκριση προσφορών» leads to the new page.

## 4.80.0 (2026-12-27)

- Greece news sites has a page where you paste a message that somebody sent you: an SMS from the post or the bank, a mail, a story that goes round. It says whether that has the marks of a scam or of a rumour, in English and in Greek, and shows them in the text.
- It compares the links, mail addresses and phone numbers of the message with those of whom it says it is from, for 34 senders such as ELTA, ACS, the tax office and the banks of Greece, and for the 347 news sites of the list.
- It says what to do now, also for somebody who already pressed the link or paid, and writes an answer to send back. The story can be looked for at fact-checkers and in the news.
- A message that is pasted into the field of the first page leads there, and it is not written into the address of the page any more.
- tSearch says what to do after a scam and where to report one, and answers “is this news true”, “how to spot fake news”, «έπεσα θύμα απάτης τι κάνω», «πού καταγγέλλω απάτη» and «είναι αλήθεια αυτή η είδηση».

## 4.79.0 (2026-12-27)

- Filing search shows sales, profit, margins, cash, debt and other lines over time when several reports of one company are open: each quarter, its change on the year before, the last twelve months and each year, as a chart with a table under it.
- The quarters that no report has by itself are worked out and marked so. The last quarter of a year is the year without its first nine months, and the cash of the second quarter is the half year without the first. Earnings per share are left out there, because they cannot be taken away from each other.
- It answers “sales by quarter”, “which quarter had the lowest profit”, “is growth slowing”, “revenue in the last twelve months”, «πωλήσεις ανά τρίμηνο», «το χειρότερο τρίμηνο σε κέρδη», also for a part of the business that the company marks.
- It says which quarters are missing, and where a later report changed a number that an earlier one had.
- All lines can be saved as one spreadsheet, in full numbers.

## 4.78.0 (2026-12-27)

- teddyOS answers what is coming up: “what do I have on Friday”, “when is my flight to Rome”, “how many days until my exam”, “birthdays in March”, «τι έρχεται», «επόμενα ραντεβού». It reads the days that your notes, documents, calendar files and address books name, and shows each with its sentence, its file and its line.
- It knows what a day is for by the words beside it: an appointment, an exam, travel, a deadline, the end of a contract or a passport, a birthday with the age. Days without such a word stand apart. The day on which an invoice was written does not count, and neither does a bill that says that it was paid.
- Events of a calendar file that come back every week or month show their next day, and those that were cancelled are left out. The first line of a table says what the days under it are for.
- Where 10/1 could be January or October and nothing in the file tells, both days are shown. A missing year is said too.
- The days go into a calendar file, with their hours, or into a spreadsheet.
- “Upcoming deadlines” and “what expires this year” show every deadline of a file. They showed only one of each.

## 4.77.0 (2026-12-27)

- Argus plans a day from the places on your list: “Plan a day” on the page of places says which ones fit, in which order and at what time. It goes by opening hours and holidays, the meal hours of the country, daylight, a table that is booked and the way between two places, on foot, by bus or metro, or by car.
- Each place shows until when it is open, or that nobody knows. What does not fit is listed with the reason and can go into the next day. Sunset and, for the next two weeks, the forecast of Open-Meteo stand above the day.
- The day can be copied as text, added to a calendar, printed, opened in Google Maps, or sent as a link that carries the plan itself and no notes.
- A city without a list yet: one button saves the first six ideas and plans a day of them, and another looks up the hours that are missing.
- tSearch answers “one day in Athens”, “Rome in 3 days” and «μια μέρα στην Αθήνα» with the sights from Wikivoyage and a link to the planner. “How to plan a day out” opens it too. “What to see in Athens in a day” looked for a town called “Athens in a day”.

## 4.76.0 (2026-12-27)

- 0DTE shows what the same trades would have made with an option that ends that day: a call after a break up, a put after a break down. The new tab “With an option” compares four strikes, kept to 4:00 PM or sold where the rule gets out, and says how dear an option may be before the average trade loses.
- No exchange has old prices of such options for this page. Each price comes from a formula and from how far the price went in the same hours of the 20 sessions before, and the page says so. Two fields change how dear the options are and what trading them costs.
- The question field answers about them in English and Greek: “What if I buy calls instead?”, “Which strike is best?”, “How often does the option expire worthless?”, “πόσο χάνει το option από τον χρόνο”. It explains a call, a put, at the money, delta, theta, implied volatility and the premium.
- It also tells when the stop, the target and the losses usually come, how far the price goes after a break, and whether noon turns the day: “How often does it hit the target before noon?”, “πόσο μακριά πάει μετά το σπάσιμο”.
- “What if I trade twice a day” was read as a span of one day, and «δεύτερη συναλλαγή» as Monday. Both say now that the rule takes one trade a day.

## 4.75.0 (2026-12-27)

- tSearch has 32 ready texts for emails and messages, in English and in Greek: a leave request, a sick day, a refund, a complaint about a flight, repairs in a rented home, a reminder about an unpaid invoice, a note to a professor, an invitation to a christening and more. Search “leave request email” or “αίτηση άδειας”, fill in the blanks, and copy it or open it in your email.
- It has 13 calculators with fields: loans, savings, percentages, discounts, tips, VAT, body mass index, age, days between two dates, fuel, units, currencies and sums. Search “mortgage calculator” or “υπολογισμός ΦΠΑ”.
- “Plug type Italy” and “τι πρίζες έχει η Αγγλία” show the plugs and the voltage of 148 countries and territories, and whether the plugs of your country fit there.
- It opens the app of this site that does a job, such as Greek Events for “make a poster for our dance”, Supportbot for “should I sign this lease” and teddyOS for “find duplicate files”.
- New answers: whether an American needs a visa for Greece, how to renew a US passport and how long it takes, a REAL ID, the 50/30/20 rule, money for an emergency, cooked rice, wine on a carpet, why the sky is blue, how a formal email begins and ends.
- “When” may stand at the end in Greek, as in “Απόκριες 2027 πότε είναι”. Name days are found without an article and in the plural: “γιορτή Μαρίας”, “πότε γιορτάζουν οι Θανάσηδες”.
- A mortgage without its years is worked out for 30, and says so. “124 including 24% VAT” is now 100 without the tax; it used to add the tax a second time. A Greek amount with a decimal comma is read in loans and savings.

## 4.74.0 (2026-12-27)

- Stock Trends counts how many shares to buy and sell so that each has the part of the money that you want. Open the positions file of your broker under Portfolio, “Your account”, and press “How much to buy and sell”.
- Write a part for each share, or press “The same for all”. You can add a share that you do not own yet, put in new money, take some out, only buy with the new money and sell nothing, count in whole shares, and leave out small orders.
- It says what stays in cash and what the sales gain against what you paid. It warns when a sale would leave a call that you sold without its shares, and when a loss may not count in a US tax return. The list can be downloaded. Nothing is ordered from the page, and it is no advice.
- The search answers “rebalance my portfolio”, “what is rebalancing” and “how often should I rebalance?”. tSearch knows the first one too, and leads “how did my trades do” to the page that answers it.

## 4.73.0 (2026-12-27)

- GetMyCoat has a page “Ready for tonight?”, for the time before the first guest comes. It opens from the desk and from “Tonight” as long as no coat has come, or when you write “are we ready for tonight?” or «είμαστε έτοιμοι για απόψε;» in the search of the desk.
- It looks at a night that was never closed, coats left from another night, free hangers against how many coats hung at once on the last nights, the name of the venue, the price, the closing time and the change in the drawer.
- It also asks the device: whether the page opens without internet, the camera, the battery, the clock, the room for photos, whether the browser keeps the list, the second device and the last backup. What the browser does not say is left out.
- Below it is a list of your own for what no page can see, such as “test the printer”. The ticks go when the night is over.

## 4.72.0 (2026-12-27)

- Greek Events says which day is still free for something that you organize. Open “Which day is still free?” on the page “Announce your event”, or ask in the search “which Saturday is free for our dance?” or «ποιο Σάββατο είναι ελεύθερο για χορό στη Βοστώνη;».
- Choose a dance, a festival or a quieter event, the day of the week and the month. Each day is compared with the calendar of the city, the big events of cities within 160 km, Great Lent, Holy Week and Easter, holidays, and long weekends on which many people are away.
- A day with something on it says what it is. A press on a day puts it into the form of the poster.
- It says how many events the calendar knows for each month, and keeps the days of months about which it knows little apart from the ones that it calls free.
- “Is February 6 free for our dance?” gets an answer about that day first.

## 4.71.0 (2026-12-27)

- Dev Env AI goes through a project folder before you share it. Open the folder on “Open a project”, or ask “is my project ready to share?” or «θα τρέξει το project μου σε άλλον υπολογιστή;».
- It finds what keeps the project from running elsewhere: packages that the code uses and no list names, files that the code names with other capitals or that .gitignore leaves out, paths into somebody’s home folder, and scripts that start a file that is not there.
- It finds lines that look like a password or a key and shows only their first four characters. It also says when an .env file or a folder of packages would go along.
- It drafts what is missing from what stands in the project: README.md, .env.example, .gitignore and requirements.txt, to save, download or copy. A file that is there stays as it is.
- The answer is there in English and in Greek. The files are read in the page and not uploaded, and the page runs nothing.
- A made-up folder is there to try it with.

## 4.70.0 (2026-12-27)

- Supportbot goes through a contract before you sign it: a lease, a job, work for a client, a loan, a sale, a membership or a promise of secrecy, in English or Greek. Open the file and press “Before you sign it”, or ask “what should I look out for?” or «τι να προσέξω;».
- It shows what deserves a second look, each with its sentence and place: a contract that goes on by itself, a price that one side may change alone, a penalty, money that does not come back, an empty space, limits after you leave a job, and others.
- It works out what follows from the figures: the end, the last day for notice, the cost over the whole time, instalments that do not add up to the loan, an end before the beginning, a number that differs in words and in figures. The dates can go into your calendar.
- It lists what such a contract usually settles and was not found in this one, and writes the questions for the other side as a message that you can change and copy. Nothing is sent.
- The page is there in English and in Greek whatever the language of the contract, and it can be printed. It says itself that it goes by words, can miss something and is no legal advice.
- A made-up lease is there to try it with.
- Claude has a new tool for the documents of your folder, look_over_contract, which does the same.

## 4.69.0 (2026-12-27)

- Greece news sites has a new page, “Tell the papers”, for a club, a school or a theatre with something to announce. Write a town, an island or a prefecture, and it shows which sites of the list write about that place, then the ones around it, those with your subject and the large ones.
- The page writes the text from a few answers, in Greek or in English, as your answers are. You can also put in your own.
- It looks at the text before you send it: a weekday that does not fit its date, a day that has passed or does not exist, “tomorrow” in place of a date, no hour, no phone number or one with a digit too few, a space that was never filled in, a title in capitals.
- “Write to it” finds the contact page of a site through Google and opens a mail in your own mail program, with the address that you put in. The page itself sends nothing. It remembers in your browser which sites you have written to.
- The field on the main page knows more than 400 towns, islands and villages, in Greek, in English and in Greek with Latin letters. “News from Monemvasia” gave nothing before and now shows the sites of Laconia. “Where do I send a press release in Volos?” and «πώς γράφεται ένα δελτίο τύπου» have an answer.
- Greek Events links to the page from the announcement of an event in Greece, and the page takes over what you wrote there.

## 4.68.0 (2026-12-27)

- Filing search puts a whole report on one page. Three plain sentences say what sales, profit, cash and debt did. Under them stand the main lines, why the numbers moved, what may be trouble, what happened to the business and its shares, and what the company expects, each as a sentence of the report with its place.
- The page appears as soon as you open a report. Until now the phrase of the example stayed in the field and the sheet was empty.
- It is there in English and in Greek. You can copy it as text or print it. With the report of the quarter before open too, it also shows new sentences with an amount.
- It says what it did not find, such as a doubt that the company can go on. Only the lines about numbers are written by the page. It does not know what matters most, and it says so.
- “What does it say in short?”, “key takeaways”, “what stands out?”, “was it a good quarter?”, «τι να ξέρω;» and «σε μία σελίδα» open it.

## 4.67.0 (2026-12-27)

- teddyOS shows how a folder would look tidied up. “Sort my downloads by kind”, “organize my photos by month”, “move all PDFs to Papers” and «βάλε τις φωτογραφίες σε φακέλους ανά έτος» give a plan: which file goes into which folder, before anything moves.
- It gives new names to many files at once: by the day and the time a photo was taken, with a number, in small letters, without spaces, or with one word in place of another. The old name stands under the new one.
- The page still only reads your files. For the change it writes a script for Mac and Linux, or lines for PowerShell on Windows, that you run yourself. They delete nothing, write over nothing and can be taken back.
- Files of a program or a project stay where they are, a photo stays with its short film and with what an editor wrote beside it, and a folder that is there already is used under its own name.
- The day of a photo comes from the camera, or else from its name. The last change of a file counts only when you say so, and the page says how many days came from where.

## 4.66.0 (2026-12-27)

- Argus answers a new question about the results of a search, “What do they say?”. It picks whole sentences from the summaries of the papers and puts them under three headings: what they found, what made no difference and what is still open. Each has a link to its paper, the date and how often it was cited.
- Under them stands where to start: the Wikipedia article, a paper that sums up other studies, the most cited one, the newest and what people discussed most.
- It also shows what else comes up often. A press on such a word filters the results.
- Nothing new is asked for this: everything comes from the results that are there. Argus picks sentences by their wording, says so, and leaves retracted papers out.
- “Summarize”, “tl;dr”, “what do the studies say”, “is there a consensus”, «τι λένε», «κάνε μου μια περίληψη» and «τι βρήκαν οι έρευνες» open it, in the field over the results and in the field for a subject.
- The filter over the results finds words also in the part of a long summary that the list does not show.

## 4.65.0 (2026-12-27)

- 0DTE has a new part, “What days do”: how often the opening gap closes, when the highest and the lowest price of the day come, how often a break fails, how often the high of the day before is broken, and 15 more habits of the market.
- Each of them stands next to the same days with a coin that turns every bar up or down. What a coin does as often is no habit, and the page says so.
- The same part shows how far each half hour moves, how wide the opening range is, what comes after several red or green days in a row, the days of the week, the time while New York is shut, and what the opposite of your rule would have made.
- The question field answers these in plain words, in English and Greek: “how often does the gap fill”, “when is the high of the day”, “what happens after 3 red days”, “do the opposite”, «πόσο συχνά κλείνει το κενό», «ποια ώρα κινείται περισσότερο». Many of them got a number about the rule before, which was not the question.
- It explains more words: VWAP, ATR, inside day, outside day, NR7, retest, false breakout, fading and power hour. For VWAP, RSI, MACD and the like it says that the rule does not look at them.

## 4.64.0 (2026-12-27)

- tSearch knows when things happened: “when did ww2 end”, “when did the Titanic sink”, “when did women get the right to vote”, «πότε έπεσε η χούντα», «πότε απελευθερώθηκε η Θεσσαλονίκη». There are 105 moments of Greek and world history, each with how long ago it was, a line about it and its source.
- What lasted has a beginning and an end, and the answer gives the one that you ask for.
- Records are no longer only those of the world: the largest countries, cities, lakes and islands, the highest mountains and the longest rivers of the continents, and many of the European Union, the United States and Greece, have an answer.
- “The second largest country in the world”, «δεύτερο ψηλότερο βουνό της Ελλάδας» and “the 3 largest countries in Europe” are understood too, and every record says what comes next.
- “Largest city in Turkey”, “second longest river in Spain” and «μεγαλύτερο νησί της Ιταλίας» get one answer from Wikidata, for any country, with the rest of the list under it.
- More records: the longest bridge, tunnel and wall, the oldest tree and the oldest city, the fastest car and train, the most visited museum, the busiest airport and others.

## 4.63.0 (2026-12-27)

- Stock Trends has a third tab under Portfolio: “Your trades”. Open the history that your broker lets you download, and it shows what every sale really brought, share by share and year by year, with dividends and fees.
- It says what the same money would have brought in the S&P 500, put in on the same days and for as long.
- For a US tax return it separates short-term from long-term, finds the losses that do not count because the share was bought again within 30 days, and says until when a new purchase would still do that. The sales of a year can be saved in the columns of Form 8949.
- Options count too: expired, bought back, or ended in shares, with the premium in the price of the shares.
- It reads the files of Fidelity, Schwab, Robinhood, Interactive Brokers, E*TRADE, Vanguard, Webull, Trading 212, DEGIRO and Revolut, and any table with the day, buy or sell, the symbol, the quantity and the price. Several files go together, and what stands in two of them counts once.
- The files are read on your device. The trades stay in your browser until you remove them, without the number and the name of the account.
- Questions about yourself have an answer: “how did my trades do”, “did I beat the market”, “my portfolio”. So do “what is a wash sale”, “cost basis” and “Form 1099-B”.

## 4.62.0 (2026-12-27)

- GetMyCoat has a page for lost and found, beside List and Hangers. What turns up without a ticket gets a number, a label to print, a place where it is kept and a photo if you like.
- When somebody asks, type what they say: "black scarf, on Saturday" or «μαύρο κασκόλ, το Σάββατο». It finds the thing in whichever language it was written down, says what fits and what does not, and also looks through the coats that stayed here.
- If nothing like it is here, write down who is looking. The desk says so as soon as something like it turns up, with a message ready in thirteen languages. The message does not say what was found, so that the owner can describe it.
- Two devices that share a list share this one too. Names and mobile numbers stay on the device where they were typed.
- A name and a number are erased when the search is over, after 60 days at the latest. What is no longer here leaves the list after 30 days.
- The practice night has a few found things to try it on.

## 4.61.0 (2026-12-27)

- Greek Events has a page for whoever organizes something, under Calendar and as "Poster and text" in every event of the list. Fill in what you know, and a poster and the text to send stand ready in English, in Greek or in both.
- The poster comes in blue, white, terracotta or black and white, for A4 or Letter: print it, save it as a PDF, or save a picture for phones. It carries a code that opens a page with the day, a map and a button for the calendar.
- A title in one language proposes the one in the other: "Philoptochos bake sale" gives «Πώληση γλυκών της Φιλοπτώχου». It does that only when it understands the whole title.
- Beside the date stands what else there is: other events of your city, feast days, holidays, Great Lent and the other fasts, and how many events the same weekday of other weeks has.
- For the organizer's own website there is a description of the event to paste, which search engines read.
- Nothing that you write is sent anywhere. It stays in your browser, and the link of the code holds it, without your phone, email and note.

## 4.60.0 (2026-12-27)

- Dev Env AI explains a command before you run it. Paste one, or ask "what does tar -xzvf do", "is it safe to run rm -rf build", "what does && mean" or «τι κάνει η εντολή chmod 755 run.sh».
- It says first whether the command only looks, changes files, deletes something for good or runs something from the internet that you have not seen. Then it goes through every part and every option, also behind sudo, xargs, loops, pipes and $( ), and reads the times of a crontab line.
- Where something can be lost there is a warning and, when there is one, a safer form to copy: the list of what would be deleted, --force-with-lease in place of --force, a script that is saved in place of run.
- An option or a program that is not in its lists is named as unknown, not guessed. The page runs nothing.
- A bare command is explained in English, or in Greek when the browser is in Greek, with a button for the other language.

## 4.59.0 (2026-12-27)

- Supportbot answers questions about spreadsheets with sums. Open an Excel, OpenDocument, CSV or TSV file and ask for a total, an average, the middle, the highest, the best month, a share, a change between two periods, what is missing or what stands twice, in English or in Greek.
- Each answer shows the rows that counted and says how many of how many they were. Groups come as a table, groups in time also as bars, and the result can be saved as a spreadsheet or copied.
- "Which customers spent more than 1000" is about the total of each customer, "which customers have orders over 1000" about single orders.
- A word that stands nowhere in the table gets no number: the page says which word it is and names the columns.
- Numbers are read as people write them: 1,234.50 and 1.234,50, € and $, minus signs and brackets, days as numbers or words, months side by side, lines above the names and totals below them. The money sign and the days of a workbook come from its styles.
- "Try a made-up spreadsheet" opens 180 made-up sales of a café. Nothing is uploaded, and no language model takes part.

## 4.58.0 (2026-12-27)

- Greece news sites reads a link that somebody sent you. Paste it, or the whole message, and the page says whose address it is: a site of the list, a short link, a page where anybody can write, an address of the Greek state, or something that only looks like one of them.
- It tells apart an address with letters or digits that look like others, the name of a paper at the wrong place of another address, the same name with another ending or with a word more, and one that is a letter away.
- Links of Facebook, Google, Google Translate, AMP and the Web Archive are read to the page they lead to, and what follows a reader (`fbclid`, `utm_source` and others) can be taken off and the clean link copied.
- Nothing is opened, and a link that was pasted does not go into the address of the page. Whether an article is true, the page cannot tell, and it says so.

## 4.57.0 (2026-12-27)

- Filing search holds a text about a company against its report. Paste an article, a post or what an AI wrote, or write one sentence such as “net sales rose 3.6% to $1.2 billion”, and the page shows which numbers are the same in the report, which differ, with what the report has instead, and which it could not check.
- It tells a number of the year before, of another length of time, a right number with the wrong direction, and a part of the business taken for the whole. “Sales fell”, “sales were flat” and “29.5% of sales” are checked too, in English and Greek.
- What analysts expected, the price of the share, another currency and adjusted numbers are named as such and not called wrong. Neither is an amount that is something else than the line beside it, such as a charge or a new loan.
- A question such as «πόσα είναι τα έσοδα από υπηρεσίες;» finds the part of the sales that it names.

## 4.56.0 (2026-12-27)

- teddyOS reads what your bills, invoices and receipts say. Ask “how much did I pay for electricity in 2025”, “invoices over 500” or «έξοδα ανά μήνα», and it adds up the totals of the papers in your folder, each money apart, with the file and the line of every sum. A copy of a paper counts once, and papers without a total are listed too.
- “What do I have to pay”, “overdue bills” and «πότε λήγει η ασφάλεια» show the deadlines that stand in the papers, the next one first, and make a calendar file of them. The page says that a paper does not always tell whether it was paid.
- It reads papers in English and Greek, the main words of German, French, Italian and Spanish ones, and PDFs that have a whole bill on one line. Photos and scans have no text, and the page says so.
- The search of teddyOS knows that electricity is also “ρεύμα” and “kWh”, and does the same for water, heating, doctors, groceries and trains.

## 4.55.0 (2026-12-27)

- Argus: the field over the results understands a sentence in English and Greek, such as “papers since 2020, the most cited first”, “without GitHub”, “the 5 newest”, “with sleep in the title” or «μόνο έρευνες, τα πιο νέα πρώτα», and says next to the number of results what it understood. “Copy for Claude” and the downloads follow it
- Argus: a question in that field, such as “who is behind it” or “is it growing”, opens its answer
- Argus: “only papers” or “newest first” in the field on top no longer searches for the word “only” or “first”. It offers to filter the results that lie open
- Argus: “This names no subject” is in Greek when the line is in Greek

## 4.54.0 (2026-12-27)

- 0DTE: “What came before” shows what the rule made after an open above or below the last close, after a day that rose or fell, above or below the average of 20 days, with or against each of them, and after a wild or a calm day, with the range that luck explains
- 0DTE: “What came before the day” in the settings keeps only some of these days, such as breaks with the trend after a gap up. The link, the live session, the forward test and the download of the results carry it. Only earlier days and the first price are used
- 0DTE: the question field reads them in English and Greek: “only with the trend”, “skip gap downs”, “how does it do after a red day”, “how often does it gap up”, “only gaps over 0.5%”, «μόνο με gap up και με την τάση», «παίζει ρόλο η τάση;», and explains what a gap, a trend and a moving average are

## 4.53.0 (2026-12-27)

- tSearch: questions about computers get the commands of Dev Env AI, for the system of the visitor and in the language of the question: "how do I rename a branch", "stop all containers", "how do I start a Next.js app on another port", «πώς κάνω reboot», which was read as a recipe before
- tSearch: questions about shares get the answer of Stock Trends: "who bought Nvidia", "what does Berkshire Hathaway own", "what did Pelosi buy", "what are insiders selling", "what is a 13F". What Stock Trends can only guess is left out
- tSearch: a comparison of two tools says what each is for when no pages are about them: "npm vs yarn", "Flask vs Django", «διαφορά ubuntu και debian». "Mac vs Windows" showed the window of a house before
- Dev Env AI: explains ten more words: Linux, Ubuntu, Debian, Fedora, Arch Linux, macOS, Windows, Podman, TCP and UDP, also side by side: "Ubuntu vs Debian", "is Linux better than Windows"
- Stock Trends: "is the market open on January 1" was answered with the day of the past year. It now names the coming one, knows holidays by name until the end of 2027, such as "New Year's Eve", and answers "Fed funds rate" with the rate

## 4.52.0 (2026-12-27)

- Stock Trends: the search field answers questions: "who bought Nvidia", "what does Berkshire Hathaway own", "what is Congress buying", "biggest insider purchases this week". The answer stands on a page of its own, with the trades behind it and a link to each report
- Stock Trends: a question can name a day or a time ("last week", "in November", "on December 22"), an office ("which CEOs are buying"), a smallest amount ("insider buys over $1 million"), a member of the House or a well-known investor
- Stock Trends: it also answers how fearful or greedy a share or the market is, what the VIX, the Fed rate or inflation stand at, when a company is likely to report, when the market is open, and what words such as 13F and 10b5-1 mean
- Stock Trends: a question that the files cannot answer says so, such as the trades of senators, the party of a member, the price of gold, or whether to buy a share
- Stock Trends: the pages of Congress, lobbying, contracts and news can be opened with a name already in their filter, for example `#politics=Nancy Pelosi`

## 4.51.0 (2026-12-27)

- GetMyCoat: a coat that is not on its hanger has a page of its own. It says where to look first: the hangers next to it, the same digits in another order, a tag that hangs upside down, and the coats that came in the same minutes
- GetMyCoat: the same page names the guests who may have left with it by mistake, the likeliest first. Write what hangs there instead, and the list changes. Messages for that guest and for the owner are ready in thirteen languages
- GetMyCoat: a coat that nobody has found stays on the desk and on the last call until it turns up, and its guest is not asked to come and get it. "Not found" in the search brings all of them
- GetMyCoat: hangers can be left out, for example a broken one or those of the staff: "17, 40-45" in the settings, or one press on the rail. They are not offered and do not count as free
- GetMyCoat: the search at the desk and in the list answers questions about the numbers: "how many are still here", "how much did we take last Saturday", "how many black coats", «πόσα χρωστάνε», "are we full"
- GetMyCoat: the page of all nights has a field for questions: "busiest Saturday in December", "takings last month", "which day of the week is the busiest", "how was last Saturday". "Is tonight busier than last Saturday" compares both at the same hour

## 4.50.0 (2026-12-27)

- Greek Events answers when a feast is, for this year or another: "when is Greek Easter 2028", "tsiknopempti", «πότε είναι η Καθαρά Δευτέρα», "when is Saint Nicholas", "what is the next Greek holiday". Under the date stand the events of those days in your city.
- It also says who celebrates: "whose name day is it today", «ποιος γιορτάζει αύριο», "name days in January", "when is Eleni's name day".
- "When is the parade" shows the parade and not every celebration of 25 March. "Online events", "stand up comedy", "who is singing in January" and "learn Greek dancing" are understood too.
- A search such as "bible study" that finds nothing among the events shows the classes, meetings and services at once. When only some of the words are found, the page shows what it has and names the word that is missing.
- For "free events" the page says that the calendars hardly ever give a price.
- The Greek words for lunch, trip, camp, blood drive, basketball and about twenty others find the English titles.

## 4.49.0 (2026-12-27)

- Dev Env AI: 74 more everyday questions have an answer of their own with the commands for your system, 314 now: one test alone, a program step by step, a database or an API from a program, JSON as CSV, a .gitignore, Git LFS and submodules, the commit that broke something, signed commits, repositories on GitHub, a container that keeps restarting, a port in the firewall, Linux on a USB stick and more.
- Dev Env AI says in two or three sentences what a word means: "what is a commit", "git pull vs fetch", "what does CORS mean", «τι είναι το docker compose». It knows 127 words besides the names of the programs, and leads on to the commands that go with them.
- When a question names one language, database or package, the answer shows only the commands for it: "gitignore for python", "connect node to mysql".
- Dev Env AI takes "why is npm install so slow" and "install packages offline" for a question and no longer reads "so" or "offline" as the name of a package. Of 47 questions that it had never seen, 36 got the right answer at once, and 10 of the other 11 have one now.

## 4.48.0 (2026-12-26)

- Supportbot answers questions about a document as a whole: "what is this about?", "give me all the dates", "what is not allowed?", "what was decided?", "what is to do?", «τι λέει αυτό;», «ποιες είναι οι προθεσμίες;». The answer is a list of the document's own sentences. Dates can go to a calendar. Nothing writes a summary, and the page says so. The saved bot and Claude give the same lists.
- Supportbot understands more of how papers are written: a short title in front of a paragraph ("Paper jam: …"), steps one after the other, who was present and who sent the letter, "from 5 to 16 July" as one date, seasons, ages ("can my 14 year old come?"), and amounts per hour, night or person.
- Supportbot knows more everyday words that a paper says in another way: "the paper is stuck" finds the paper jam, "I cannot make it" what to do when the day does not suit, "who is the boss" the chairperson. Of 70 questions about five made-up papers that it had never seen, 46 got the right answer at the first try, before 40. After that round it was 62.
- The lists of what is forbidden and what has to be done leave out sentences such as "whoever cannot help pays", and take "banned", "not before" and "please clear the …".

## 4.47.0 (2026-12-26)

- Greece news sites answers who owns a site, what else the same owner has, whether two sites have the same owner, who has more than one, and where a site has its seat, as far as Wikidata knows. When it names no owner the page says so and where to look: a site in the state's register of online media has to name its owner on its home page.
- Greece news sites: the page of a site shows its owner, its seat, the other sites of the same owner and its articles in Wikipedia. The year is known for 57 sites now, before for 35.
- Greece news sites: "Keep at the top" on the page of a site puts it above the list, where a press opens the site itself. The sites that you keep stay in your browser; "my sites" or «τα δικά μου» shows only them.
- Greece news sites answers for a year of the report ("biggest sites in 2025", "skai in 2025", «ποιο ήταν πρώτο στην Κρήτη το 2026;») and understands "what is lifo?", "what kind of site is gazzetta?", "sites founded in 2012", "where does the data come from?", "which islands have their own newspaper?", "fastest growing sites", "bottom 10" and «από πότε υπάρχει το in.gr;», and says so when nothing on the list is about a subject, such as jobs, cryptocurrencies or checking facts.
- The collector of the news sites asks Wikidata once a month for owners, seats and years. Owners that have died or closed are left out, and so are people that no Wikipedia writes about.

## 4.46.0 (2026-12-26)

- Filing search works out what a report does not write down: debt to equity, working capital, quick ratio, net debt, interest coverage, return on equity and on assets, EBITDA, how long goods stay in stock, how fast customers pay, and what part of the profit goes to dividends. The answer names the lines it was worked out from. When one of them is missing it gives no number and says which one.
- Filing search answers for any cost as a share of the sales or of the costs ("research as a share of sales", «τι ποσοστό των πωλήσεων πάει σε έρευνα;») and for amounts for each share ("book value per share?").
- Filing search understands questions of somebody who has never read a report: "is it healthy?" with a table of eight lines, "is it growing?", "what are the risks?" with the names of the risks, "what did they buy?", "what does management say?", "when was it filed?", "who is the auditor?". It says where to look when a report like this does not have the answer, such as the pay of the chief executive.
- Filing search: the name of a line as reports print it, such as "earnings per share", "long-term debt" or "cost of goods sold", brings the number above the sentences. Before, only some names did.
- Filing search: when a report uses another word for a thing, such as "forward contract" for a hedge, the page says so and shows those sentences.
- Filing search: Greek words that hide inside other words no longer lead astray («αποζημιώσεις» was read as «ζημιές», «παράγωγα» as «αγωγές»), and a question such as «ebitda;» gets a Greek answer.
- Filing search: on phones the table of an answer broke the names of the lines into single letters. The names now stand above their numbers.

## 4.45.0 (2026-12-26)

- teddyOS answers how long videos and recordings are ("videos longer than 10 minutes", "how long are my videos", "πόσα λεπτά βίντεο έχω"), what shape and size pictures and videos have (upright, square, panorama, 4K, megapixels), and at what hour photos were taken ("photos taken at night in 2024"). The lengths and sizes are read from the beginning and the end of each file, on the computer. A file that does not say it is counted and named as such.
- teddyOS compares two files line by line, documents sentence by sentence, and two folders with each other ("compare draft and draft 2", "what is in photos but not in backup"). "The two reports" are found by their names, and without names it shows files that look like versions of each other.
- teddyOS collects phone numbers, email addresses, links and IBANs from files ("phone numbers in my notes", "Nikos phone number", «το τηλέφωνο της Μαρίας»). An IBAN counts only when its length and its check digits are right.
- teddyOS finds files that look broken: empty, only zeros, cut off, or something else than their ending says, such as a web page that was saved as a PDF.
- teddyOS finds photos that look nearly the same, photos that are not sharp and very dark ones. Small versions are compared inside the frame that has no network. Pictures that the browser cannot show, such as HEIC in Chrome, are left out and counted.
- teddyOS lists folders by size, by the number of files or by the last change, and the empty and hidden ones. It answers for one file where it is, how big, how long, when it changed and how many words it has.
- teddyOS understands feast days with a year ("photos from Easter 2024"), an order that is asked for ("sort by name"), one of a kind in Greek («η πιο παλιά φωτογραφία») and "what did I do yesterday". It says so when a question needs something that a page cannot know, such as when a file was last opened.

## 4.44.0 (2026-12-26)

- Argus, the question field takes the subject out of many more questions, in English and in Greek: what studies show ("evidence that vitamin D works" goes to the papers), what somebody says about something, what a thing costs, treatments, "should I", "do I need", "how long does", "where do", "when will". Before, many of these were looked for word for word and found nothing.
- Argus: "Tesla news" looks for Tesla in the news and in public posts, "reinforcement learning papers" in papers, "news from Greece" for Greece. Names such as "fake news", "Hacker News" and "white papers" stay as they are.
- Argus: "problems with Kubernetes", "laws about drones in Greece" or "Greek wildfires 2025" are looked for as they stand and by the two things in them, because a title seldom has the same words side by side.
- Argus: a line that names no subject, such as "what's new" or "top stories today", gets links to pages that show what is on, instead of a search for the word "top". A button looks for the words anyway.
- Argus: the thing in the middle of a question keeps all of its words. "Do heat pumps save money" was read as "heat" and "save money", and "is it cheaper to rent or buy" as "rent" and "or buy".

## 4.43.0 (2026-12-26)

- 0DTE, the question field answers what somebody asks who is new to it: what a word means (0DTE, gamma, stop, target, short, leverage, drawdown, spread and others), how risky the rule is, whether it could lose half of an account or all of it, how much to put into a trade for a given risk, what borrowed money does, and what Kelly's formula says. Each number comes from the trades on the page, and the answer says what it leaves out.
- 0DTE: the rule against simply holding the same money over the same days, with the deepest fall of both.
- 0DTE: an opening range of 5, 15, 30, 60 or any other number of minutes that the prices allow. "Other settings" has these rows too.
- 0DTE: what comes after a lost trade, large against small opening ranges, no trades after 10:00, the last trades in a list.
- 0DTE: the date of the next news, the hours of the exchange on your own clock, how to save the results.
- 0DTE: costs in percent of a trade ("fees are 0.1%") are taken for buying and for selling. Before, "fees 0.1%" was read as ten cents.
- 0DTE: the hours in an answer are those of the table of trades. They were one bar early.
- 0DTE: "sp500" is told that there are no prices of it here, "big against small ranges" no longer sets a limit, and "after a losing day" no longer gives the total.

## 4.42.0 (2026-12-26)

- tSearch: how long until midnight or the new year in another town ("how long until new year in Sydney", «πόση ώρα μένει μέχρι τα μεσάνυχτα στη Νέα Υόρκη»). When the year has already begun there, it says so.
- tSearch: a word in every language of the list ("happy new year in all languages", «ευχαριστώ σε όλες τις γλώσσες»), from Wiktionary. All lines have the same one of its meanings. Pages such as "happy New Year" are found however the question is spelled.
- tSearch, New Year and Epiphany: what Greeks eat, food for luck around the world, black-eyed peas, the blessing of the waters, carols, the gouri and what each charm stands for, when the decorations come down.
- tSearch: New Year's Eve in Boston, and where to watch the ball drop from home.
- tSearch, United States: the states whose minimum wage goes up on 1 January 2027, with the old and the new amount, and when a federal refund comes.
- tSearch, at home: chilling a bottle in a hurry, a bottle in the freezer, wax on a tablecloth (it was taken for a table and got no answer, and the answer forbade the iron that it asked for), what to make of a turkey that is left over.
- tSearch: wishes by name («χρόνια πολλά Βασίλη»), with the day of the feast; the age in a year; the Chinese animal of a year in more wordings.
- tSearch: an answer without a page behind it says what it was worked out from.

## 4.41.0 (2026-12-26)

- Stock Trends, the file of your broker: dividends, trades and other payments below the holdings no longer count as shares. The page says how many lines it left out, and whether they were trades or payments
- Stock Trends: the activity list of Robinhood is recognised as trades, also when most of it is options. The purchases that stand below a share ("Lot 1") and a line for dollars or euros are no shares of their own
- Stock Trends: a price such as "3,845" is read the way that gives the value on the same line, a quantity in words is named instead of dropped without a word, and a fund whose name begins with "Total" is a fund
- Stock Trends: headings in Greek are read, and shares of Athens with a symbol in Greek letters go by their name
- 0DTE: a stop of 0.25% is written as 0.25% in the table of the rules, no longer as 0.3%
- Greek Events: "easter service" and «ακολουθία για το Πάσχα» look at the days of Easter
- Lists with equal entries have the same order in Firefox as in Chrome and Safari

## 4.40.0 (2026-12-26)

- GetMyCoat: a guest who goes out for a smoke and comes back keeps the ticket. Scan it again and press "Hang it again": the coat gets its own hanger, or the next free one when that is taken, and nothing is paid twice
- GetMyCoat: a scanned ticket shows all of its coats, also those that left already
- GetMyCoat: what is too much in the drawer can be marked as tips. The list of nights shows them apart from the takings
- GetMyCoat: the poster and the table cards say until when things can be picked up, in all thirteen languages

## 4.39.0 (2026-12-26)

- Greek Events: the search understands more of what people write: "Good Friday", "the weekend before Lent", "early January", "Presidents' Day weekend", "this winter", "next year", «πριν τα Φώτα»
- Lessons of Greek are a search of their own, the blessing of the waters is found under its name, and a state or a part of a city says which calendar is meant
- Words that no event has are named and the rest is searched. A sentence of which only the city is known no longer shows every event of that city
- Services are listed about six weeks ahead. A search for a later day, such as Easter, now says until when they are listed
- Classes about the liturgy are classes again and no longer stand among the services

## 4.38.0 (2026-12-26)

- tSearch: a question written the way people talk is read as the question in it: "hey, do you happen to know what time it is in Tokyo", «μήπως ξέρεις πότε είναι το Πάσχα». A line above the results says how it was read and offers the words as typed
- Answers for the days around New Year: digital immobilisation of a car, the New Year lottery, the rent that is given back, who gets the coin of the vasilopita, Orthodox Christmas on January 7, what is done for luck in other countries
- The minimum wage of every state of the United States with the changes of January 1, 2027, the days on which Social Security and SSI are paid, the college football playoff and the rounds of the NFL
- "What is open on New Year's Day" in the United States, "when does Lent start", "winter solstice" and "what zodiac animal is 2027" have an answer

## 4.37.0 (2026-12-26)

- Dev Env AI: 240 everyday questions have an answer of their own with the commands for your system, 105 before: repairs in Git, files and folders, PDF, pictures and video, ports, a server with nginx and https, databases, packages and publishing them
- A question that it does not know gets up to three answers that come near, as buttons. In Greek the whole reply is in Greek
- A port in the question goes into the commands: "run react on port 5000"
- The .gitignore of a project on Windows gets its lines from a command that PowerShell knows

## 4.36.0 (2026-12-26)

- Supportbot: a question to your own document gets its answer above the text far more often. Besides a figure this is now a cell of a table, a password, a code or the number of a policy, or the sentence that speaks of the question, always word for word
- It reads more ways of saying things in English and Greek, what is free, what is included and how old one must be, and "ως τις 5" beside a payment as a day of the month
- The bot that you save and the program for Claude answer by the same rules

## 4.35.0 (2026-12-26)

- Greece news sites: each of the 139 sites that were listed only for their address was looked up. 119 now carry their own name, 28 more places are right, and four that are no news sites (two town halls, a laboratory and a shop) are gone
- Its search field answers many more questions: whether a site is in the top 10 or when it came into the top 1,000, who stands above it, the first local site of every region, Macedonia, the Aegean or everything outside Athens, narrow subjects such as shipping or energy, names that begin with a letter, and what the list cannot know, such as prices, copies sold or who reads a site

## 4.34.0 (2026-12-26)

- Filing search was tried on 19 real reports for the first time, from Apple's to a bank's and a foreign company's, and reads their tables better: amounts without "million", percent columns, 13, 17 or 36 weeks, columns of changes between two years, footnote numbers, columns for the parts of a business
- It answers when the loans and bonds are due and at what interest, how much is left for buying back shares, how many stores, employees or vehicles there are, how sales of the same stores went, what a bank takes in, and who signed the report
- When the report leaves out "million" in its own text, the answer says that $305 there is $305 million. When it gives no number for a thing or names no chief executive, it says so and shows no other number

## 4.33.0 (2026-12-26)

- teddyOS finds photos and videos by the day and the place where they were taken: "photos from Naxos last summer", "φωτογραφίες από το Παρίσι το 2019", "photos from abroad", "my oldest photos". It reads what the camera wrote into JPEG, HEIC, PNG, WebP, TIFF, MP4 and MOV files, and takes the day from names such as IMG_20190812 when it is not there
- "Where were my photos taken" shows the towns, islands and countries, with the photos of each. The names come from a list of places from Wikidata, so no place is sent to anybody. A photo that does not say it is counted and not guessed
- In teddyOS a text file counts as a document too, so "documents about taxes" finds "tax return 2025.txt"
- 0DTE writes a rule of 0.25% as 0.25% in its sentences. It said "0.3%" there, and counted with 0.25%

## 4.32.0 (2026-12-26)

- Argus looks between two days: "papers on sleep from 2015 to 2018", "before 2016", "in 2019", in English and Greek, or with a first and a last day under "Narrow it down". A source that cannot be asked for that time says so
- Argus looks for who wrote something: "papers by Yann LeCun on vision", "research from DeepMind", "repos by torvalds". A name asks OpenAlex, Crossref and the Internet Archive, an account asks GitHub, Hacker News or Bluesky, and only results that carry the name are shown. A name alone is enough
- "Something missing?" says when a page is by someone else or from after the last day, and one press changes that
- The programs for Claude take `by`, `since` and `until`, and a manifest takes `by`, `from` and `until`

## 4.31.0 (2026-12-26)

- 0DTE compares what could be done with a trade while it is open: a stop that follows the price, a stop moved to the entry, no target, or a set hour to leave. "Stop and target" has the same entries in up to 13 ways with their average, their difference to the rule, the total and the deepest fall, and says whether luck can explain the best one
- The field in the backtest answers the same in plain words, in English and Greek: "trailing stop 0.3%", "move the stop to break even", "what if I exit at noon", "best time to exit"
- "Copy a link to this rule" gives an address that opens the same settings. The address of the page follows the rule, so that a reload keeps it. Files stay on the device, and the link says nothing of them
- "When does a trade close" in Greek has an answer

## 4.30.0 (2026-12-26)

- GetMyCoat has a closing time in its settings. It stands on the ticket, on the paper and in the messages, in all thirteen languages, and the planner starts with it
- From 45 minutes before closing the desk shows how many coats of tonight are still here, and leads to the last call: every guest with a number on one page, with SMS and WhatsApp buttons that open the message in the guest's language, and whose message was opened already
- The last call has a text to read out for the coats without a phone number, and says which numbers are on the other device
- "Remind" lets the desk choose between "Closing soon" and "Forgotten coat". It only had the second one, also when the guest was still dancing
- What the planner copies is called text and not a link

## 4.29.0 (2026-12-26)

- Greek Events explains the words of a title in its details: GOYA, HOPE and JOY, AHEPA, Vasilopita, Glendi, Orthros, Artoklasia, 85 in all. In Greek it explains only the names and customs of America
- What an organizer has not settled yet, "Ski Trip??" or "Retreat (TBD)", says so in the list and in the details, and leaves the poster to an event that is certain
- A search in Greek Events can be shared: the link opens the same city, words, days and kind of event
- Who serves at the altar, the baking and the practices no longer stand among the events, and services with a rare name are found as services
- tSearch: a question about Greek events understands a day of the week, a date and a season, "greek church services new york sunday", and its link opens Greek Events with the same list

## 4.28.0 (2026-12-26)

- tSearch explains an error that you paste or name: "TypeError: Cannot read properties of undefined", "port 3000 already in use", "σφάλμα CORS". It says why it happens, what to do and the commands for it, with a button to copy each. The explanations are those of Dev Env AI, now also in Greek
- 257 more answers with ready lines of code, for Python, pandas, JavaScript, HTML, CSS, SQL, regular expressions, Git, Linux, Docker, npm and Vim, in English and Greek: "python read csv", "git sync fork", "αντιγραφή αρχείου linux". They load only when a search names one of these
- Dev Env AI: when an error is only named, the page says that the names and numbers in its explanation are an example. It knows more errors by their name, such as an exit code of 137 or a circular import

## 4.27.1 (2026-12-26)

- The site was tried in the engines of Safari and Firefox, and what worked only in Chrome was repaired. A real iPhone has not been tried yet
- An amount means what you wrote, in every browser. In English, 2,50 became 250 in Safari and 0 in Firefox. Now the page reads the whole of it: 2,50 is two and a half, 50,000 is fifty thousand, and 1.234,50 and 1,234.50 are both 1234.50, typed, corrected or pasted, with the sign of the currency or without. The small arrows inside these fields are gone, and the up and down keys still work
- When something in such a field is no number, the page names it and asks for one. Stock Trends, 0DTE and GetMyCoat no longer count with zero in its place, and no longer erase the price that was kept. 0DTE and the portfolio of Stock Trends say which number counts until then
- Stock Trends reads holdings that are pasted with a comma for decimals, such as AAPL 30,5, and tables that have such numbers. Such lines were refused, and a quantity of 0,125 in a table could be read as 125. Where a number can mean two things, such as 1,234 with nothing around it that explains it, the page says how it read it and how to write the other. A line that cannot be read is named, and a comma inside a number that breaks a table is pointed out. A file with trades below the holdings, as Vanguard writes it, is read too, and the page says that the trades are left out
- Enter in the comparison field of Stock Trends and of Greece News Sites works in Safari, where it only closed the list of suggestions
- Back and Forward in Stock Trends return to the place on the page where you were, in Safari before 26.2 and Firefox before 147 too
- tSearch reads a dense page of a PDF to its end in Firefox. Such pages lost their last lines there, and very long ones in Chrome too
- tSearch in Safari: two fingers on the trackpad of a Mac make the maps larger, the timer rings, and the Chinese zodiac finds its dates. Where the browser wants a press before it may sound, a button asks for it
- tSearch gives the same answer in every browser for the next marathon, for the companies on the map of owners and for Greek words in capitals. The cards of currencies and coins show "…" and not 0.00 while the amount is no number, or one of another currency
- GetMyCoat in Safari: the screen stays on from the next tap on when two devices share a night, and photos work in a private window. On an iPhone or iPad the panel for backups says when Safari erases what is saved and how to prevent it. Safari 26 could paint a black box over the top left of the page while the ticket was further down
- GetMyCoat: Firefox prints no empty second page behind a ticket or a poster. A price or a till that is no number, below zero or too large brings the old one back. The first form keeps what you typed when you change the language
- Argus copies the link to a list in older versions of Safari too. Safari deletes what a site keeps when it is used for seven days without opening that site: Argus, its lists of places and the files of tSearch now say so
- A browser that is too old for a page says so, and what to do. Before, parts of the page stayed empty
- 0DTE says "no answer" in every browser when a source cannot be reached, and not the browser's own words for programmers. With a limit for gamma below zero, the live page lists the sessions before today's too. A stop or a target below 0.05%, asked for in words, is smaller than the form takes, and the page now says that it was not set
- A message at the bottom of the window lets a press through to the button or the field under it
- iPhones and iPads: a press on a field or a list no longer enlarges the page, turning the phone no longer enlarges single paragraphs, and a download has a minute for the question that comes before it
- Phones: a tap on the title in Greek Events opens the event, and in Greece News Sites the name and the address under it each take their own taps. Long names stay clear of the curve, and the names under bars fit again after the phone is turned
- Lists of choices show whole letters in WebKit on Linux, and a row with a negative number in Filing Search no longer breaks in two in Firefox
- Dev Env AI names F1 for its commands in Firefox, which keeps Ctrl+Shift+P for a private window. A press into the field of Support Bot chooses the whole question there

## 4.27.0 (2026-12-26)

- Dev Env AI explains the errors people meet while they write code, and no longer only those of an installation: JavaScript, TypeScript, React, Next.js, Vue, Angular, Python, Django, Flask, FastAPI, pandas, PyTorch, Java, Kotlin, Rust, Go, C, C#, PHP, Laravel, Ruby, phones, git, SSH, Docker, Kubernetes, databases, nginx and the keys of services. Of 148 common messages it explained 7 before, and all of them now
- It names the place in your own code that is closest to the error, with file, line and function, and leaves out the lines of packages. A command opens that line in VS Code
- Where the answer is a change in a file, the lines for it are shown with a button to copy them
- An error can be named in words, in English and Greek: "how do I fix a CORS error" or "what does segmentation fault mean"
- A very long pasted line no longer stops the page for seconds

## 4.26.0 (2026-12-26)

- Supportbot answers questions about contracts in plain prose. "How much is the rent?" finds "The tenant pays 640 euros each month", and "When does the lease end?" the date and not the 30 days in the same sentence. Beginning and end, deposit, salary, notice, and what costs how much a month work in English and Greek
- It knows more figures: "two rents", "the fifth of the month", "every Friday", "once in twelve months", "midnight", and a short number after "call"
- On 22 made-up contracts with 207 questions, 5 answers are wrong and 8 are missing. Before, 43 were wrong and 30 missing
- The dates of a document can be saved for a calendar, all of them or the one that answers a question. What comes every month is put in for a year. Dates in the past and dates without a clear day are left out, and the page says how many
- Two versions of a document can be compared: which sentences have other figures or other words, what is new and what is gone. Open both files, or open one and choose "Compare with another version". The changes can be copied

## 4.25.0 (2026-12-26)

- Greece News Sites answers questions about the whole list, in English and Greek: "which region has the most news sites?", "what do Greeks read most?", "which subject grew the most?", "which sites closed?", "always in the top 1,000", «τι άλλαξε τον τελευταίο μήνα;», «ποιος νομός δεν έχει site;». Where it helps, a small table stands under the answer
- Two places or two subjects next to each other: "Crete vs Epirus", «αθλητικά ή οικονομικά»
- Questions about one site: "sites like LiFO", "why is Kathimerini not first?", "history of ANT1 News", "in.gr worldwide"
- "New in the top 1,000" shows the sites that came into that group in a year, and "what left the top 1,000" those that fell out of it. Before, the first one said that there were none
- "Who went up the most" names the site and says from which group to which. Before, it gave the number of sites only
- "Second in Thessaloniki", "number 10" and "least popular" are understood, and it says which places are shared
- The sites of the nationwide channels, of stations that say so in their name, and those that write in English
- "Top 1,000" with a comma found nothing. It works like "top 1000" now
- It says what the list does not know: which sites have a printed paper, why one left the report, how much one is read abroad
- Of 172 questions that were tried on the real list, 110 found nothing before and 8 find nothing now

## 4.24.0 (2026-12-26)

- Filing search reads the marks that companies put on the numbers of their reports ("Inline XBRL", asked for by the SEC): which number it is, for which days, and for which product, country or segment. So far it told all that from the tables alone
- New answers: "which product sells the most?", "sales by region", "which segment fell?", "what share of sales comes from China?", «ποια χώρα πουλάει περισσότερο;», with a small table of the parts, their share and their change
- New answers from the marks: the interest rates of its loans, when they are due, how much it can still borrow, what it owes for leases, orders not yet delivered, the shares on the first page, what is left for buybacks, the dividend of one share
- A line such as "Goods" that is the sum of others is not counted twice, and "Other countries" is not called the largest country
- An answer says how the company itself calls the number. When net income is not marked for each part, it says so and gives the operating income or the sales
- A yearly report answers with the year first, not with the last quarter that it also shows
- A tax below nothing is explained: it added to the result
- New button "Save the marked numbers": all of them as a spreadsheet, with days, unit and part
- The made-up example has such marks too, and a note with its sales by goods and by region
- A PDF and pasted text have no marks. For them everything works as before, from the tables
- Tried with made-up reports only

## 4.23.0 (2026-12-26)

- teddyOS finds files by what they are about together with their kind and their time: "pdfs about taxes from last year", "invoices from March", "what did I write about Teddy", «ποια αρχεία λένε για ενοίκιο». Before, the kind and the time were looked for as words
- A month or a year in the name of a file or of its folder counts as its time too, because a copied file has a new date
- The same paper is found under its other names, and in the other language: CV, resume and βιογραφικό, invoice and τιμολόγιο, lease and μισθωτήριο. The page says what else it looked for
- A Greek word finds a name that is written with Latin letters: «βιογραφικό» finds "viografiko_2025.pdf", and the other way round
- More times: "from March to May", "last night", "on 12 December", "25/12/2025", "Christmas 2024", "last summer", "3 weeks ago", «από προχθές», «από πέρσι το καλοκαίρι»
- "The 5 biggest videos", "three newest photos", "files that start with IMG", "files ending in final" and "files without extension" are understood
- New: "what can I delete" shows installers, unfinished downloads, archives that are unpacked beside them, second copies, empty files and large old files. The page deletes nothing
- New: "what do I have to do" collects the empty boxes and the TODOs of your notes and code, and "how many words are in my notes" and "how many lines of code do I have" count them
- "Rename my photos" and "delete old files" say plainly that the page cannot change files, and show the ones that are meant
- A request in Greek has its whole answer in Greek
- Without a folder, a question that needs one offers to choose it
- Of 92 requests about files that were tried, teddyOS understood 7 before and understands 85 now. "Compare two files" and "broken files" are among those that it still takes for words to look for

## 4.22.0 (2026-12-26)

- Argus understands a question, in English and in Greek. "Does coffee affect sleep?" was looked for word by word, and hardly any text says it like that. Now it looks for texts that say both "coffee" and "sleep", wherever the words stand, in all ten sources: «κάνει κακό ο καφές στον ύπνο;», "effects of caffeine on sleep quality in teenagers", "alternatives to Notion", "best laptop for students", "why do cats purr"
- On 26 December the question word for word had no story on Hacker News and no paper in OpenAlex. "Coffee" and "sleep" together had 74 stories, and 594 papers since 2024
- A repository on GitHub counts with its topics too, so one about "pdf" fits when only its topics say so
- A plus does the same by hand: "coffee + sleep". It counts in the panels too: is it growing, who is behind it, was anything retracted
- A phrase with several things in it, such as "climate change in greece", is looked for as it is and by the things in it
- "Since 2023", "after 2022", "since october", "since monday", "this summer", «από το 2020» and «αυτή την εβδομάδα» say how far back, and "but not Tesla", "-tesla" and «εκτός από την OpenAI» say what to leave out
- "Hacker News threads about Rust", "Wikipedia articles on Byzantine music" and "Python libraries for reading PDFs" ask the place that they name
- Most sources know only English. A subject in Greek gets a button with the same words in English, taken from the Greek Wikipedia
- A Greek word fits with another ending: a search for «καφές» also counts a text that says «του καφέ»
- When nothing says a phrase word for word, a button looks for its words anywhere in a text
- Of 267 sentences, phrases and names that were tried, Argus took 53 apart before and takes 204 apart now. Names such as "Gone with the Wind" and "Euro 2024" stay as they are

## 4.21.0 (2026-12-26)

- The search of Greek Events understands a sentence, in English and in Greek: "a dance in Boston next weekend", "church tomorrow morning", «συναυλία τον Φεβρουάριο», «κάτι για παιδιά το σαββατοκύριακο». It reads the days, the kind, the hours and the city, and says in one line what it read
- When the sentence names another city, a button or Enter opens that city and keeps the search
- When those days have nothing, the page shows the next events that fit, and how many the nearest other cities have
- A word that no event has is named instead of leaving the list empty: "No event here mentions “opera”"
- Good Friday, Sunday school and Καθαρά Δευτέρα stay names and are not taken for a day
- A search for "parade" no longer finds "Paradosi"
- Of 42 searches in each of the 29 cities, 199 of 1,218 found an event before and 536 do now

## 4.20.0 (2026-12-26)

- Supportbot gives the figure itself when a question about a document of yours asks for one: "How long is the notice period?" shows "three months" and below it the sentence that says so, with its page. It knows periods, dates, amounts of money, percentages, times, measures, telephone numbers and addresses, in English and Greek
- "Can I smoke in the flat?" and "Μπορώ να βάλω χλωρίνη;" show the sentence that allows or forbids it
- When a word of the question stands nowhere near the figure, the page says which word, so "How long is the guarantee for the battery?" does not pass off another guarantee as the answer
- A document that was just opened shows what it says: its deadlines, dates, amounts, contacts, what is not allowed and what has to be done, each word for word with its page. The list can be copied
- A bot saved from your own documents answers with the figure too, without internet
- Claude gets the figure first when it asks about a folder of yours, and has a new tool, list_figures, that lists all deadlines, dates and amounts of a document
- Tested with 232 questions about 16 made-up documents. In 7 of them the document has the answer and only the part of the text is shown, without the figure

## 4.19.0 (2026-12-26)

- Dev Env AI answers questions about what is already on the computer, in English and Greek. "Uninstall node" gave the commands that install it. Now "uninstall node", "πώς σβήνω το docker", "update python", "check git version", "where is node", "is docker running", "restart postgres" and "reinstall git" give the commands for that, for each of the tools and each of the five systems
- About 100 everyday jobs: "undo my last commit", "create a branch called login", "merge conflict", "git push rejected", "νέα βάση στην postgres", "kill port 3000", "create a virtual environment", "search text in files", "unzip a file", "exit vim", "docker logs", "npm run dev". A name or a port in the sentence goes into the commands, and jobs that lose something for good say so
- "What is Docker?" and "react vs vue" say in a sentence what each one is for. The page has one for all 66 tools and 55 frameworks and stacks
- A system in the sentence counts: "start postgres on windows" shows PowerShell, and "install docker on ubuntu" the commands of Ubuntu. The choice of the visitor comes back with the next sentence
- A sentence that names something to build stays a plan for the computer: "a script that deletes old files with node" still sets up Node.js
- Greek questions get answers in Greek

## 4.18.0 (2026-12-26)

- GetMyCoat finds the coat of a guest who lost the ticket by what they remember: "black, around 11", "μαύρο, μακρύ, γύρω στις 11", "red scarf", "came an hour ago", "not black". A note in Greek answers a guest who says "black", and the other way round. Before, only the hanger, the name or the phone found a coat
- The search says how it read the words, such as "black, came between 22:30 and 23:30". When no coat has all of it, it says so and shows the closest, and one press shows the coats of that time with nothing noted, because those cannot be ruled out
- It also answers "who has not paid?", "without a ticket", "with a photo", "two pieces", "forgotten", "who left in the last hour" and "hanger 23"
- A note takes one press for each word: black, grey, long, leather, scarf. What was typed stays
- The practice night has a guest who lost the phone too and only remembers the coat and the time
- The backtest of 0DTE takes plain words, in English and Greek: "only shorts, stop 0.3%", "μόνο πτώσεις με στοπ 0,3%", "ether last 3 years", "with $1,000". It sets the form, runs the test, sets the result against the same days before the change, and one press undoes it
- It answers from the results: the best weekday, year or month, longs or shorts, days with news, the win rate, the worst day, losses in a row, how trades end and how long they last, what happened on a given day, for all days or for a part such as "in 2025" or "last 90 days"
- Every comparison says whether luck alone makes a difference of that size. "Best stop" also says what would have been picked on the first half of the trades and how it did on the second. Asked whether a price will rise, the page says that nobody knows

## 4.17.0 (2026-12-26)

- Greece News Sites reads Greek: "Χανιά", "Πρώτο Θέμα", "αθλητικά" and "τοπικά νέα στην Κρήτη" found nothing, because the names, places and subjects of the list are in Latin letters. Greek words with Latin letters work too ("xania")
- Its field takes questions in both languages: "kathimerini or protothema", "ποια ανέβηκαν;", "what fell in Thessaloniki", "oldest newspapers", "founded before 1950", "top 10", "how popular is in.gr?". The answer stands above the names, in the language of the question, and says when the list does not know, such as who owns a site or how many people visit it
- A slip of the finger gets the names that are close, an address that is not on the list can be looked up in the whole report with one press, and a subject that a place does not have leads to the place and to the subject
- tSearch knows seven more subjects of Greek news sites: health, church, education, culture, celebrities, local government, building and transport

## 4.16.0 (2026-12-26)

- Filing search answers questions: "how much cash do they have?", "did sales grow?", "how much do they owe?", "is it profitable?", "how long will the money last?", "how much did Services sell?". The answer has the period, what it was a year before, the line of the table that it comes from, and what the page worked out itself says from which lines
- "Any lawsuits?", "did they lay people off?", "what are the risks?", "is the company in trouble?", "what does the company do?", "who is the CEO?": from the sentences of the report, and it says when it found nothing
- The same questions in Greek, with the answer in Greek and the words of the report as quotes
- With several filings open, the same line of each stands under the answer
- It does not say whether to buy or to sell, and says so
- A line such as "(Unaudited)" between the name of a table and the table took away the table's name and the unit of its numbers
- The link to EDGAR also opens the yearly reports (10-K)

## 4.15.0 (2026-12-26)

- teddyOS sees every file of the folder that you choose, and not only text and documents: photos, videos, music, programs and archives, with their name, day and size. "Biggest files" was the biggest of those that hold text. A picture, a video or a recording opens on the page
- "Duplicate files", "find duplicate photos", "διπλά αρχεία": files with the same content to the last byte, whatever they are called, and how much room the extra copies take. They are compared in the frame that has no network
- "What takes up space", "biggest folders", "what is in downloads", "τι πιάνει χώρο": by folder and by kind, and each folder opens the same for what is in it
- "Files bigger than 100 MB", "photos older than 2 years", "files I haven't touched since March", "pdfs with rent in the name", "photos in downloads", "old downloads", "empty files", "mp4 files", "how much space do my photos take", and the same in Greek
- "Files since 2020" and "files before 2020" were read as files from 2020
- A question in Greek about your files gets its answer in Greek

## 4.14.0 (2026-12-26)

- Argus asks two more open sources. News (GDELT) brings headlines from news sites around the world, and the US Federal Register brings the rules and notices of the American government, with the day until which one can comment. A subject that asked all eight sources asks all ten
- "News about coffee", "νέα για την Apple", "US regulations about crypto" and "executive orders on AI" in Argus ask only the sources that fit
- A link such as `/argus/?q=news about coffee` searches at once
- tSearch: "news about coffee", "what's the latest on the war in Ukraine", "ειδήσεις για την Apple" show the newest headlines that name the thing, each with its site and its age, from the GDELT Project. Nothing is stored, the browser asks when you search
- "What happened today", "world news", "what happened yesterday": the events of the day that people write down in Wikipedia, by subject, each with its source. "Τι έγινε σήμερα στον κόσμο" and "διεθνή νέα" open the list of Greek news sites

## 4.13.0 (2026-12-26)

- "How long to cook chickpeas", "πόση ώρα βράζουν οι φακές", "quinoa water ratio", "how much coffee for 4 cups", porridge, chicken breast, a roast chicken: minutes and water, with the warning about red kidney beans that they need
- "Egg substitute", "τι βάζω αντί για βούτυρο", buttermilk, baking powder, cream, self-raising flour and more: what to use and how much of it
- "How much salt per day", "πόση ζάχαρη την ημέρα", fibre, eggs, fruit and vegetables, vitamins and minerals: the daily amounts of the health organizations. "How much alcohol is safe" was read as a question about a journey
- A computer that restarts by itself, a battery that drains, USB, a flickering screen, a camera, apps that close, a slow iPhone, a forgotten password
- "How many tiles do I need", "how much wallpaper do I need", how many tiles fit in a square metre, a light bulb, a shelf, a door that squeaks
- "Couch to 5k", "πόση άσκηση την εβδομάδα", push-ups, squats, stretching, box breathing
- Paint for a size with a decimal, such as 12.5 m², was worked out for 5 m². It is right now, and the paint is counted in one place only, with 12 m² to the litre

## 4.12.0 (2026-12-26)

- "Laptop won't turn on", "το λάπτοπ δεν φορτίζει", a hot or loud laptop, no sound, a blue screen, a printer that does not print, a laptop on the TV: what to try, in order, with the names in the menus of a Greek Windows
- "How to fix a dripping tap", "πώς βάφω έναν τοίχο", hanging a picture, opening wine with and without a corkscrew
- "How much paint for a room 4 x 5" and "μπογιά για 40 τετραγωνικά" are worked out, and "αναλογία ρύζι νερό" knows nine kinds of rice
- "Calories woman 35 years 65 kg 168 cm" works out the day with the official equations of 2023, "protein for 70 kg" the protein. Also steps, a plank, breathing, meditation, how to stop smoking, antibiotics and alcohol
- "Job interview questions", "how to prepare for a job interview" (it was read as a recipe), the STAR method, "πώς ζητάω αύξηση"
- "Athens airport to Piraeus", "πώς πάω από το αεροδρόμιο στο κέντρο", the buses X95 and X96
- Opening a bank account in Greece, what Tiresias holds on you, "is 720 a good credit score"
- "Who made this site" and "projects on this site" answer from the home page, and under a project that was found the page no longer says that nothing matches

## 4.11.0 (2026-12-26)

- "What to do if you lose your wallet", "έχασα την κάρτα της τράπεζας", "τράκαρα τι κάνω", "μυρίζει αέριο", "έπεσε το ρεύμα": the steps in order, with the numbers to call
- "Τι κάνω σε σεισμό", flood, heatwave, tsunami and fire, from the advice of the authorities
- "Flight delay compensation", a cancelled flight, a missed connection and a lost suitcase: what an airline owes in the EU
- "How much is an ESTA", "etias", "schengen 90 days", "greece golden visa", "greek citizenship by descent", what may go in the cabin bag and how much liquid
- How to write a CV, a cover letter and a resignation, with the notice in Greece and the UK
- "Εισφορές ΕΦΚΑ 2027", "κοινωνικό τιμολόγιο ρεύματος", "τέλος επιτηδεύματος", "έναρξη ατομικής επιχείρησης", "ξέχασα τον ΑΜΚΑ μου"
- Headache, sore throat, cough and a dog bite: what helps, and when to see a doctor
- A question that begins with "what to do if" is no longer read as a trip, and "what to do with kids in London" finds London

## 4.10.0 (2026-12-26)

- Greek Events: the list of kinds has "Vasilopita" and "Food and bake sales" as choices of their own, and days such as "Before Theophany" no longer stand among the events
- "Vasilopita in Chicago", "greek bake sale in Boston" and "κατάδυση του σταυρού στην Αστόρια": tSearch answers with the dates that Greek Events has for that city or part of a city
- "Can i return a gift", "επιστροφή αγοράς από internet", "εγγύηση 2 χρόνια": what a buyer may ask for in the EU, the UK and the US, by the country of the visitor
- "Where to go on new year's eve in Athens", "πρωτοχρονιά στη Θεσσαλονίκη", "times square new year's eve": where, what time and how to get back, until 31 December
- "Τι αλλάζει το 2027", "αυξήσεις συντάξεων 2027", "κατώτατος μισθός 2027", "αφορολόγητο 2027", "παράταση τέλη κυκλοφορίας": answers from what had been announced by 24 December, with the source
- "Next supermoon" and "blue moon 2027" are worked out from the orbit of the moon
- New year's resolutions, how to open champagne, what to do with the tree after the holidays, how long the turkey keeps

## 4.9.0 (2026-12-26)

- "Why is my computer so slow", "iphone storage full", "wifi not working", "δεν φορτίζει το κινητό", "macbook frozen": tSearch says step by step what to try, from the pages of Apple, Google and Microsoft
- tSearch shows how to turn on dark mode, share a connection, delete an app, bring back a deleted photo, move photos to a computer, put a phone on a TV, print from an iPhone, share your location, add a second screen and put two windows side by side, in English and in Greek
- "Do i need a vpn" and "χρειάζομαι antivirus" have an answer that says what each does and what it does not do
- "Transfer photos from iphone to pc" no longer explains how to move to a new iPhone, and "how to split screen on mac" no longer opens a trip

## 4.8.0 (2026-12-26)

- tSearch leads to official websites: "nike website", "eurobank login", "site της Εθνικής Τράπεζας" show the address, as Wikidata has it, for about 790,000 companies, schools, towns, people and programs that Wikipedia has a page about. The page beside the results has a button to the website too
- A page is also found by the name or the address of its website: "nbg.gr" brings the National Bank of Greece
- "Hours until Boxing Day" says on the day itself that it is today

## 4.7.1 (2026-12-25)

- A yearly chart whose older weeks still need a split, while the newest SEC weeks are already right, is written again on the next price run. The run before this left that chart on one factor for every week, so the newest SEC week was scaled when it should have stayed as the SEC printed it

## 4.7.0 (2026-12-25)

- The rest of Stock Trends is kept fresh by GitHub Actions too. The yearly chart of a company, the comparison of shares and "Do your shares move together?" go on from the SEC's last week with daily closes from Yahoo Finance up to the last trading day. A split since then scales the older prices, and a share whose prices do not fit those of the SEC keeps only the SEC's. When the SEC file already has the newest weeks right and only the older ones still need the split, only those older weeks are scaled
- The moves on past results come from daily closes instead of a price about every second day. `data/backtest/steps-live.json` is written once a day, after the close
- News, lobbying filings and new holders above 5% are collected with every filings run, about every 15 minutes on weekdays. Before, once a day. The yearly chart shows a House report as soon as that run has read it
- Treasury yields are collected in the afternoon they are published. Unemployment stays with the daily run
- Quarterly fund reports, the value of the market and the look-back studies stay as they are: their sources publish nothing newer

## 4.6.1 (2026-12-25)

- The filings and price runs start one another: about every 15 minutes from 6 a.m. to 10 p.m. New York time on weekdays, then more slowly overnight. GitHub had not started a single one of the timed runs since 4.5.0. The chain stops for the weekend, and the next timed run or finished daily collect starts it again

## 4.6.0 (2026-12-25)

- Stock Trends shows share prices up to the last trading day, and about once an hour while the market is open. Before, they came only from files of the SEC that end two to five weeks back. The new ones come from Yahoo Finance and stand in `data/backtest/live.json`. Fear and greed, puts, the portfolio, the companies you follow and tSearch use them. What came of buying at a level is still worked out from the prices of the SEC
- When Yahoo answers for fewer than 80 of 100 shares, nothing is written and the last good file stays. Without that file the page shows the SEC's prices as before
- A tab that stays open also notices newer prices, and no data file comes out of the browser's cache without a check
- An earlier weekday without an EDGAR index, such as the day before a holiday, is read from the latest filings instead of being left out
- The portfolio list opens again. It stopped with an error as soon as it needed a price

## 4.5.0 (2026-12-25)

- Stock Trends takes in insider filings through the trading day, not only the next morning. Every quarter hour from 6:07 a.m. to 9:52 p.m. New York time on weekdays, and again after the day's index is due, it reads today's Form 4s from EDGAR and the House reports. When the day's index is out, that full day replaces the partial one
- A Stock Trends tab that stays open looks every five minutes for a newer collect and redraws the filing tables when one is there, without a full reload
- The daily collect still waits 14 hours from the last full run. A filings run in the evening does not skip the next morning's other collectors

## 4.4.0 (2026-12-25)

- "Excel vlookup", "how to calculate percentage in excel", "ημέρες μεταξύ δύο ημερομηνιών excel": tSearch shows the formula, ready to copy, for 31 everyday tasks in Excel, Google Sheets and LibreOffice. A question in Greek gets the semicolons that Greek settings use. A test works the formulas out in LibreOffice where it is installed; XLOOKUP and UNIQUE do not exist there and were not run
- tSearch says step by step how to freeze a row, remove duplicates, add page numbers, turn one page sideways, make a table of contents, change a PDF in Word, join, shrink or sign a PDF, take back or schedule an email, add a printer and make room on an iPhone, each with the page of the maker
- "Is this email a scam", "μου χάκαραν το instagram", "έχει ιό το κινητό μου", "is public wifi safe": tSearch says what to look for and what to do first
- Greek Events drops a sentence that names somebody's christening, wedding or memorial from the description of a service. The service itself stays

## 4.3.0 (2026-12-25)

- tSearch answers in Greek how two people, places or things are connected: "πώς συνδέεται ο Καποδίστριας με την Ελβετία" shows sentences of the Greek Wikipedia, finds a Greek name in every case, and of several people with one name takes the one that most people read about. Where the Greek pages say too little, the English sentences stand apart
- A sentence about a film in which both come up is told after what they did
- tSearch helps with telephones, computers and accounts, step by step and with the page of the maker: a lost or frozen phone, a forgotten Gmail, Apple or iPhone password, blocking a number, updates, backups, factory settings, moving to a new phone, screen recording, the Wi-Fi password, AirPods, clearing Chrome, cancelling Netflix, Spotify, Disney+ and others, deleting an account. It never asks for a password
- "git undo last commit", "css center a div", "python read json file", "how to exit vim": tSearch shows the line itself, ready to copy, for fifty everyday tasks in Git, CSS, JavaScript, Python, SQL, the shell, Docker, npm, Vim and regular expressions. The tests run the JavaScript, Python and Git lines
- "Can you eat raw eggs", "τρώγεται ωμός ο σολομός": tSearch says which foods make people ill when they are not cooked, and what to do instead
- "112", "τι είναι το 166", "αϋπνία", "σκύλος σοκολάτα", "leap year 2028" are enough to get their answer. "Is salmon safe" is no longer read as a journey
- "τι σημαίνει αργία" searches the large index for the word that was asked about, not for the whole question
- tSearch and Support Bot keep what was typed while the page was still loading
- Support Bot: a typed question gets a step of its own for Back
- PDFs that print "fi", "fl" and "ff" as one letter are found by a search that types two
- Stock Trends tells a real fall of a share by half or more from a split, by what happens to the price around it, in the holdings of the funds, the options sold and the look back. A file of holdings that the app wrote is read back with its cost
- 0DTE does not start a second load while the first one runs, and the page of "Your turn" stays still on Buy, Sell and Close
- GetMyCoat names the file of a night that was closed after midnight after that night, and the note of the printed plan stays under the chart
- Greek Events keeps a title that was typed by hand when the language changes
- The fuel card links to the official prices when they do not load
- A page that finds old files after a new version tries more than once to get the new ones

## 4.2.0 (2026-12-25)

- On a slow line tSearch shows the first ten pages of a search while the rest of the site still loads. For somebody who searches right after opening the page on a slow phone that is after about 5 seconds and not after 10, measured in a simulation. The whole answer then takes their place in one step
- The home page says how many pages tSearch searches now: 7.3 million

## 4.1.0 (2026-12-25)

- tSearch knows what goods cost on the world market in every month since 1960: "gold price in 2011", "oil price", "highest silver price ever", "τιμή πετρελαίου", "gold silver ratio", and coffee, cocoa, wheat, copper, natural gas and more than twenty others, with a line of the years
- A new collector, `scripts/goods.mjs`, reads them once a month from the Commodity Price Data of the World Bank (CC BY 4.0) and refuses a table that does not have the prices the world remembers
- "1000 invested in gold in 2000", "$500 of oil in 1990": tSearch says what the money would be now, by the price alone
- "100 dollars in 1980 worth today", "1000 δραχμές το 1980 σε ευρώ", "inflation from 2010 to 2020", "πόσο ανέβηκαν οι τιμές από το 2010": tSearch turns the money of one year into the money of another, with the consumer prices of the World Bank
- tSearch does twenty-four sums about money and markets: compound interest, loans, APR and APY, the rule of 72, yearly growth, margin and markup, option spreads, Black–Scholes, break-even, expected move, position size, average cost, bonds, dividend yield, credit cards, savings goals. It counts what the search says and recommends nothing
- "What to see in Rome", "how to get around Athens", "is it safe to travel to Japan", "τι να δω στη Ρώμη", "πώς πάω στο Ναύπλιο": tSearch reads the guide of Wikivoyage for any place and shows the part that was asked for, with the other parts one tap away
- "How much paint for a 4x5 room", "how many tiles for 12 m2", "πόσα btu για 25 τμ": tSearch counts paint, tiles, floors, wallpaper, bricks, concrete, gravel, soil, the litres of a pool or an aquarium and the size of an air conditioner
- "How to get rid of ants", "how to unclog a drain", "πώς καθαρίζω τη μούχλα", "how long does bread last", "can you freeze bread": tSearch answers questions about the home, each from a source that it names
- The market calendar of tSearch has producer prices, PCE, GDP, retail sales and job openings for 2027, any month of them ("cpi january 2027" says also when January's own numbers come out), the days on which options and VIX contracts end, triple witching, and the hours before the opening, after the close, at night and for futures
- "Αργίες Χρηματιστηρίου Αθηνών 2027", "is the London stock exchange open today", "xetra trading hours": hours and closed days of the exchanges of Athens, London, Frankfurt, Milan and Euronext to the end of 2027
- "Tax day 2027", "estimated tax due dates 2027", "tax extension deadline": American tax days, counted from the rule of the IRS
- "Tip 15% on $64.50 split 4" gives the tip and what each one pays
- "How long to boil potatoes", "how much meat for 10 people", "πόσο κρασί για 12 άτομα", "how many people does 500 g of pasta feed": tSearch helps with the table, from the portion sizes of the British Dietetic Association and other named sources; "units of alcohol in a pint" counts in units of the NHS and in American standard drinks
- "Με ποια σειρά κόβουμε τη βασιλόπιτα", "three wise men names", "when to take down the Christmas tree", "what time does the ball drop", "έθιμα πρωτοχρονιάς": the customs around Christmas and New Year, each with its source
- About forty more days with a name, from Boxing Day and Mothering Sunday to Diwali and the American elections, and the feasts of the Greek saints ("πότε είναι του Αγίου Νικολάου", "πότε γιορτάζει ο Άγιος Γεώργιος")
- "New year in Sydney", "αλλαγή χρόνου στο Τόκιο" say when midnight there is on your clock; "minutes until Christmas" and "seconds until New Year" count down; "which day is Christmas 2027" is understood as "what day"
- "Pick a random name from Anna, Nikos, Maria", "split 12 people into 3 teams", "κλήρωση ονομάτων", "secret santa": names, teams, an order and who gives a present to whom are drawn in your browser. For Secret Santa each one presses their own name, reads it and hides it
- tSearch: small repairs and cleaning, step by step, with the source: a blocked toilet, a toilet that keeps running, defrosting the freezer, a breaker that has tripped, shutting off the water, silver, a phone, glasses, a keyboard and a spill on it, the coffee maker, a knife on a stone, a smoke alarm that chirps, weeds.
- tSearch: "πότε φυτεύουμε ντομάτες", "τι φυτεύουμε τον Μάρτιο", "φρούτα εποχής", "when are cherries in season", "πότε κλαδεύουμε τις ελιές": when 51 vegetables and fruits are planted or ripe in Greece. A month is named only when at least two calendars give it.
- tSearch: "πέφτει η ασφάλεια" no longer opens the travel guide.
- supportbot reads documentation that is not Markdown: reStructuredText, as Flask, Django, Python and CMake write it, AsciiDoc and Jupyter notebooks. Until now a repository such as pallets/flask, which the page itself gives as the example, answered that it has no Markdown files. Each documented function becomes a section of its own, and code keeps its language. It works for a repository on GitHub, for your own files and for Claude. The converter was tried on the 1,980 help files of CMake 3.28; on the 150 longest it keeps 98.6% of the words that pandoc reads there.
- tSearch answers school mathematics and physics. It solves equations with one unknown and pairs with two ("x^2 - 5x + 6 = 0", "x + y = 10, x - y = 2"), keeps fractions and roots exact, and gives derivatives, integrals and factors of polynomials. It turns fractions, decimals and percent into each other, and works out standard deviation, combinations, slopes, speeds, watts and amperes, and the grade that is needed on a final. For a question without numbers it has 96 formulas, rules and constants in English and in Greek ("area of a circle", "ohm's law", "πυθαγόρειο θεώρημα").
- tSearch draws the curve of a function ("y = x^2 - 4", "plot sin x", "γραφική παράσταση ημx") and says where it is 0 and where it turns.
- tSearch knows how long olive oil keeps.
- tSearch shows the calendar of a month or of a whole year, "calendar 2027", "ημερολόγιο Ιανουάριος 2027", with the public holidays of your country in it, and the whole multiplication table, "multiplication table", "προπαίδεια μέχρι το 12".
- Stock Trends: the page of a share offers a newer price than the one that the SEC has printed: what an insider paid or got on the market in the last weeks, with the day and the filing. One press works out the fear and greed of the share with it. On 24 December that was so for 945 companies, and on days with both prices half of them were within 1% of each other.
- Stock Trends: the cards of insider purchases show puts only at prices that an exchange can list, and none for shares under $3, which have no options as a rule.
- 0DTE: when the most calls and the most puts sit at one price, as with Ether on 24 December, the page says that both walls are there instead of naming the same price twice.
- tSearch knows when places are open: the metro, tram and airport trains of Athens and the metro of Thessaloniki, ELTA post offices, KEP and pharmacies, "ωράριο μετρό", and in the United States what banks, the mail, UPS, FedEx and the shops do on a holiday, "usps holidays 2027". The answer names its source, and where a timetable for a holiday is not out yet it says so.
- tSearch counts chances: dice, backgammon rolls, coins, cards, poker hands, lotteries, birthdays in a group, "probability of rolling a 6", "πιθανότητες τζόκερ". The tests count the dice case by case and compare.
- tSearch knows what a mark means at schools and universities of Greece, the United States and the United Kingdom: "letter grade 85", "what is a 2:1", "άριστα πανεπιστήμιο".
- tSearch reads short forms such as "unclog toilet" and "binary of 25".
- tSearch: a card that only guesses that a search is a question stays away when the search is exactly the name of a page, in English or in Greek. "Customs union", "food safety" and "public transport" are no places to travel to, "Όσκαρ Ουάιλντ" is no prize and "NPR" is a radio and not a formula.
- tSearch knows the American tax numbers of 2026 and 2027, read from the IRS, Social Security and Medicare: tax brackets, the standard deduction, 401(k), IRA, HSA, gifts, estates, the raise of Social Security, Medicare Part B, the mileage rate. It also works out pay after federal taxes, "80000 after taxes in texas", and says what is not in the number. The tests compare with the printed tables. "Tax brackets" without a country is answered this way only for a visitor in the United States.
- tSearch helps with guests: glasses in a bottle of wine, shots in a bottle, beers in a keg, pizzas for so many people, appetizers and ice per person, how to warm up food safely and whether food of some days ago can still be eaten, "πόσες πίτσες για 10 άτομα".
- tSearch says how long alcohol stays in the body and that only time makes anybody sober. It gives no sum for driving.
- tSearch reads a day in the Hebrew, Islamic, Ethiopian, Persian, Thai, Japanese, Coptic and Julian calendar: "what year is it in the Hebrew calendar", "hijri date today", "σήμερα με το παλιό ημερολόγιο". The tests compare with printed new years.
- tSearch knows what is open on Christmas Day in the United States, and the animal of a year in more words, "2027 zodiac animal".
- tSearch: "how is X connected with Y" stays with the two things. When their pages speak of each other, no third page and no long chain of links is shown any more; a page between has to be named without the other end, and its own sentence has to name both. That is how the customers of an AI ended up in an answer about a mathematical conjecture.
- tSearch: what somebody announced, reported, proposed or credited stays an announcement. It is quoted whole with a line that says so, the language model in the browser does not get it, and an answer that is surer than its sources is not shown.
- tSearch: a question is answered in the language of the words around its names, so "how is Εικασία του Καραθεοδωρή connected with Claude" gets one language throughout. Questions about a connection in Greek have Greek labels and Greek page names, and the results are the pages about the two things.
- tSearch answers what living in Greece costs and which rules it has, each with the page it was read from: tax on rents, dividends, inheritance, gifts, a home, crypto and cars with the sum worked out, what a law of November 2026 changes for property in 2027 ("φόρος ενοικίων 600 ευρώ τον μήνα", "φόρος κληρονομιάς 200000 αδελφός"), passport, identity card and driving licence, penalty points and parking fines, the traffic ring of Athens for today or another day, tickets, taxis, the Acropolis and days without a ticket, leave from work, pension ages and the days on which OPEKA pays. The change of December 2026 to parking fines is given together with the fact that it counts only from its publication.
- tSearch: "πότε μπαίνουν οι συντάξεις Φεβρουαρίου 2027" is no longer read as a place that enters the new year, "πληρώνουμε" finds the same as "πληρώνω", and "πόσα ένσημα για επίδομα ανεργίας" has an answer.

## 4.0.0 (2026-12-25)

A new design for the home page and all eleven projects. They share one frame: the same bar, titles, fonts, buttons and tables. Every project keeps its own colours, and every address that worked before still works. Everything up to 3.151.0 is in it. Where the entries below name a page or a button, it can have a plainer name now.

### Home
- Seven projects have a picture and one or two plain sentences each, the four younger ones stand below them as cards, and the private ones are a list of names. How the first version was built stands behind a line that opens.
- On the map the names of the projects can be pressed, not only the dots beside them. On small phones the names no longer lie across the headline.
- Printed or saved as a PDF, the page shows all projects. Before, they were missing until somebody had scrolled to them.
- Greek places to eat and shop are counted without those that Greek Events leaves out because they are not Greek.
- The dots without a name keep clear of the names on a small screen, so that a name can be read and pressed.

### Stock Trends
- Fear and greed for every stock with enough prices. The first page shows CNN's index for the market on a dial and a field for one stock. A stock's page says whether it was in fear or in greed, on which day, and why, in three short sentences. Funds such as VOO, VTI and ARKK have a page too.
- The SEC publishes prices two to five weeks late, so each number carries its day. Type what the share costs today and the number is worked out again. It counts until midnight, also on My stocks. Tried on 3,334 shares in December 2026: half were within 5 points of the exact number, 85% within 10.
- A map puts the best-known shares on one line from fear to greed. The full list can be searched and filtered.
- My stocks says first whether your shares are one bet or many, then how much they swing and which one moves them most.
- Six groups in the menu instead of eighteen pages in a row. Some pages have plainer names: Sentiment is now Buyers against sellers, and Agreement is Where they agree. The search in the bar finds a company by ticker, by name and by what people call it ("google", "facebook"). After a typing mistake it asks and does not open something else. Start typing on any page to use it. This replaces the single-letter shortcuts.
- How a purchase or a sale came about stands next to each trade of insiders, and the page of a stock says it in a sentence.
- Repaired: the day and the price beside it did not belong together on many pages. A large fall on the day of results could be told as "less than 5%" when no price was known or when two days added up. Preferred shares, warrants and notes of a bank showed the number of another company or of the bank. A possible share split is named with both of its weeks. A reading of CNN shows its day and hour, and one of more than four days ago is told in the past and names its own day.
- The calculator, the page of puts and the readings on the page about the market are about stocks only. Live options of other markets are in the 0DTE Research Lab.
- In the list of fear and greed a share whose price about halved within a week is marked as a possible split, with the week, because its fear can come from that alone.
- A word in Greek letters finds nothing in the filters by ticker or name. Before, it was passed over and the whole list stood there. "Did you mean one of these?" stands above the names in the bar and no longer under them.

### Argus
- Opens with one question, one field and a hundred eyes instead of 222 results that nobody asked for. Whoever keeps subjects still gets the one that was open last.
- "Ask from Claude" is a page of its own in the bar, and "Compare with" stands under "Is it growing?".
- A slow source holds up nobody: the results stand after five seconds, and a late answer offers itself.
- Under the name of a subject stands what Argus made of your question. A question asked over an open subject starts clean.
- Words in Hebrew, Japanese and Korean ask the Wikipedia of that language, as Greek ones do since 3.79.0. Apostrophes and hyphens of any kind are the same.
- A retracted paper counts less also when people discuss it. "Is this everything?" writes only into its own subject.
- Places can be used on a phone, shows most opening hours in words, reads hours typed as "Mo-fr", and says when a shared link is cut off or the map does not load.
- A quick press of Search takes the words that stand in the field, also when the last change is a moment old. After a deep search the row of sources counts what was read in each of them since.

### Greek Events
- The title is a sentence, "What's on in New York", and the city in it is the control that changes it. The next celebration stands large under it, above the row with the next 14 days. On a phone a feast of today or tomorrow stands over it, with the way to the hours of the services.
- What is over leaves the list at midnight, and a dance that goes on past midnight leaves it when it ends. When the events do not load, the page says so and not that there are none.
- Services of two churches with one name stand under the right one. When a parish holds a service in another church, the hours of the feast say where.
- The search finds English titles by Greek words, forgives accents, apostrophes and the order of words, and says how many services and classes it also finds.
- Days written one by one ("June 4, 5 & 6") are read as first and last day. When the organizer gave no end, the calendar entry says that its two hours are a guess.
- A great feast of today or tomorrow, such as Christmas, stands large under the title when it comes before the next celebration. A page that stays open changes its day at midnight, also on a phone that was only looked at for a moment the evening before.
- A shared event of another city shows that city again when the page is loaded again, and your own city stays as it was. Back also brings back the city that the address names. A city chosen in another tab does not change this one.

### Dev Env AI
- One sentence goes in and the commands come out while you type, for macOS, Windows, Ubuntu or Debian, Fedora and Arch. The imitation of an editor window is gone.
- Words are understood as people write them ("next js", "fast api", "python3.12"), and a typing mistake gets the question "Did you mean Django?". A name behind "without", "not", "no" or "neither" is left out.
- The page says what a terminal is, how to open it, how to get to the folder of the saved script and how to start it. On Windows it says when a new window is needed, and "Copy" ends there. On a Mac copied lines wait for each other.
- "Take it all away again" also stands under the list of what is on this computer. It now says what goes with Docker, Rust, Conda and Ollama, and that MySQL on Windows may take its databases along. Before, it said that the volumes of Docker stay on Windows, and they do not. What was there before the script is left alone.
- "Without TypeScript" gives a project in JavaScript, with its settings file for Tailwind under the name that Vite reads. Before, these words were ignored.
- "Without Tailwind" gives a project of Next.js or Phoenix without it. Where a new project brings Tailwind or TypeScript all the same, as Laravel and NestJS do, the page says so and does not count it as left out. A tool that you leave out comes back when you ask for something else.

### tSearch
- The search box stands inside its own map, where every page is a dot, on a phone the best linked third of them. Every answer from a page or a service still shows its source.
- One box and nothing to choose before a search. Pages, chat, images, videos and news come with the results, the other kinds are under More. "What can I ask?" on the first screen opens everything that has an answer of its own.
- The map of all 500,000 pages looks like the other map and has a place in the bar, as The large map.
- Around a search in Greek the words of the page are Greek too, and an answer begins with the page itself and not with Wikipedia's remarks about other meanings.
- While a source is asked an answer keeps its place, and when the source is silent the card says so. Numbers to call, such as 112, are large buttons, also on the cards with the emergency numbers of a country and with first aid for choking.
- Back returns to the same place, also after "Show more" and when an answer over the list comes later. The search box then shows the search of that place, and not what was typed since. When a search finds nothing, the line over the empty list also says which pages were not searched because their index did not answer. A dropped file opens your files at once. A symbol such as NVDA is no longer called unknown while the filings still load.
- An answer hardly ever begins with "it" or "she" any more when the sentence before it comes from another page.
- A timer goes on and rings while you look at the pictures. Before, it stopped without a word.
- "define run" lists pages about running and not about Linux, which "run" alone still means. It stays that way when the large index has answered.

### 0DTE Research Lab
- Opens with one real trading day: the first fifteen minutes, what the rule did next, and what it made or lost, in plain words. The many buttons became six, and Back goes from page to page.
- The first page also says why there is no session today. "Bad runs" is called "How bad it can get".
- The live session ends with the last price of the day and keeps to one exchange. When that one has not answered for five minutes, the page goes on with the other and says so.
- When you open a price file of your own, the window says at once how it was read, in which time zone and what was left out.
- Option Spreads is now called Price a trade and stands beside the 3:30 spread. You pick what you expect of the price, and one sentence says what the trade can make and lose.
- Results count only sessions that are over. When Binance does not answer, Coinbase now fills in on weekday mornings too.
- Every entry is 0.25 points worse than the close. Below a price of 2,500 these points now shrink with the price, because on a share of $40 they were more than the whole stop. Results for Ether change a little, and forward tests that already run keep their numbers.
- The numbers on the buttons over the list of trades say how many each one shows together with the other choices.

### GetMyCoat
- The first page shows the whole idea: press the button, the ticket tears, one half stays on the hanger and the other goes to the guest's phone. The same night goes on as practice, one step at a time.
- At the desk the two things people do come first, taking a coat and giving one back, and on a phone both stand much higher on the page than before. The till stands beside the button that closes the night.
- The paper ticket is printed from the page of a coat, under "Send it or print it".
- A give-back can be undone from its message, and a double tap gives back only one coat. Cash that was card, or the other way round, is put right with one button and stays with the night it was paid on.
- A ticket link that lost its end says so in the guest's language and shows no other ticket. Another language keeps what a guest has typed.
- Repaired: going Back in Safari could bring up an old list, and the next coat then erased the newer ones. The count of the drawer stays with its evening when the last guest leaves after 7 in the morning.
- When a night is closed, the coats that still hang count as left behind at once. On a small phone the whole form with its button stands above the menu.
- "Erase everything" also erases the name and phone of a guest who was typed and not saved yet, in every open tab. Lists, tickets and the night print dark on white paper, also when the page is dark.
- A comma in a price counts as a decimal point in every number field, typed or pasted, when one or two digits stand behind it. "50,000" is fifty thousand. This holds for the other projects too.
- When the line drops while this version arrives on a phone that still has one from before 3.151.0, the page can wait for the connection. The coats that hang are then listed on it, so that none has to stay.
- Long surnames and phone numbers stay in one piece on small phones.

### Filing search
- Opens with a made-up report from which the sentences with an amount are lifted out. Beside every sentence that was left out stands why.
- What else a report says, what changed in its numbers and what changed in its text stand below it as parts of their own. One button leads through three steps to your own report: find the company by name or ticker, save the page, open it.

### Greece news sites
- The names hang on lines as at a kiosk, the most opened sites largest. Sites with the same numbers share a line and a rank, because the public report gives no visitor counts.
- One rule for all links: a name opens its page here, an address with an arrow opens the site itself. Search, place and subject change the names while you type.

### supportbot
- Every page of a document lies there as a small sheet. Your question lights one of them, and its light falls on the part that answers. Without an answer the light stays off.
- The first example needs no knowledge of programming, and your own file, a folder or a GitHub project is one press away. Making a bot, asking from Claude and the test of its answers are pages of their own.
- Repaired: words with fi, fl or ff in some PDFs were not found, and "Ask" in the preview of the bot did nothing.
- Back and Forward bring the question that the address names, with its answer. A project from GitHub stands in the address as soon as it is read, so that loading the page again opens it again.

### teddyOS
- An empty desktop with the search as its only window, light and dark. Beside the answer stand the five things it understands, each with an example to press, and one line says what the real desktop would open.
- Your files, Permissions and Install have addresses of their own, and what is found in your own files comes before the web.

### Every project
- A page that the browser kept from before a new version fetches everything again by itself when its files no longer fit. Without this it could stay empty for up to ten minutes after this version came out.
- Whoever goes through a page with the keyboard always sees where they are, also going backwards under a bar that stays on top and in the high-contrast colours of Windows. Screen readers get the Greek parts of a search in a Greek voice.

## 3.151.0 (2026-12-25)

- GetMyCoat takes over a new version as a whole. The offline copy used to replace its files one by one. When the line dropped in the middle of that, or every file took longer than 3.5 seconds, the desk got half of each version and stayed empty until there was a good line. Now it goes on with the version it has until every file of the new one is there. A file that is here already no longer waits for the network either

## 3.150.0 (2026-12-24)

- tSearch says what fuel costs: "τιμή βενζίνης", "diesel price in Germany", "τιμή πετρελαίου θέρμανσης", "lpg price greece". The answer has the average price of the week, the one of a week and a year before, the place among the countries of the European Union, the highest price since the list began and a line of three years. "Cheapest petrol in Europe" puts all countries in order, "petrol price Italy vs Greece" two next to each other
- tSearch counts the fuel of a drive ("fuel cost 500 km") with the average price in Greece of that week, for petrol and diesel, instead of a guess
- A new collector, `scripts/fuel.mjs`, reads the prices once a week from the Weekly Oil Bulletin of the European Commission (CC BY 4.0). `scripts/lib/sheet.mjs` reads the Excel file without a library
- tSearch knows nine more things that people ask about their health, with the pages of the NHS and the Irish HSE as the source: high and low blood pressure, constipation, a hangover, vertigo, irritable bowel, back pain, strep A, trouble sleeping and shingles. "How to fall asleep" and "πονάει η μέση μου τι κάνω" get steps, and the signs with which an ambulance is due stand below
- tSearch counts the days of a cycle: "ovulation last period 10 December cycle 30", "πότε έχω ωορρηξία", "next period calculator". It is worked out in the browser
- tSearch answers what whoever lives with an animal asks: "can dogs eat chocolate", "έφαγε ο σκύλος μου σταφύλια τι κάνω", "how long do cats live", "how long is an elephant pregnant". Four animal charities, the Royal Veterinary College and the Merck Veterinary Manual are the sources. For something dangerous the first line says to call a vet at once, and a food that they do not name gets no answer
- tSearch knows the Greek school year: "πότε ανοίγουν τα σχολεία", "έχει σχολείο αύριο", "σχολικές αργίες", and the days of the Panhellenic exams of 2027, whole or for one subject
- tSearch tells the steps beside the road, for a wheel and for jump leads: "πώς αλλάζω λάστιχο", "how to jump start a car"
- "Next meteor shower", "πότε πέφτουν οι Περσείδες": the showers of 2027 with their best night, how many to expect and how much the moon disturbs
- "ΕΝΦΙΑ" and "πότε λήγουν τα τέλη κυκλοφορίας" lead to the page of the tax office, with what being late costs a car. "Paper sizes", "bed sizes", "percentage of 45 out of 60", "length of a marathon", "distance of the penalty spot" and "rio carnival 2027" have an answer too
- tSearch says when the big events of 2027 are: "next f1 race", "μαραθώνιος Αθήνας 2027", "Coachella 2027", "Φεστιβάλ Καννών 2027", "ΔΕΘ 2027", "when is the Met Gala", "world athletics championships 2027". Fifty events and the 24 races of Formula 1, each with its source. After the last day an event has no answer until the next date is known
- "Πότε είναι οι εκλογές", "French election 2027", "next UK general election": the day where one is set, and that none is set where none is
- World days: "world book day", "ημέρα της γυναίκας", "what world day is it today", "παγκόσμιες ημέρες Μαρτίου"
- "ΦΠΑ", "ΦΠΑ στα βιβλία", "ΦΠΑ στα νησιά", "VAT in Germany" and "υψηλότερος ΦΠΑ στην Ευρώπη": the rates of the 27 countries of the European Union and of the United Kingdom, and what belongs to which rate in Greece
- "Ευχές για το νέο έτος", "τι λέμε σε βάφτιση", "birthday wishes", "what do Greeks say at a wedding": the saying, when it is said and what it means, and a message to send, for thirteen occasions
- "Λεκές από κόκκινο κρασί", "how to get blood out of a shirt", "σύμβολα πλυσίματος" and "how to tie a tie" have an answer
- "Instagram post size", "YouTube thumbnail size", "business card size", "how deep is the ocean", "age of the Earth" and "how old is the universe" have one too
- "Calories in a banana", "πόσες θερμίδες έχει ένα αυγό", "calories in a slice of bread", "θερμίδες σε 2 ποτήρια κρασί", "protein in 200 g of chicken breast", "foods high in iron" and "διατροφική αξία μπανάνας": what is in 123 foods, from FoodData Central of the United States Department of Agriculture
- "Can you freeze milk", "μπορώ να βάλω το γάλα στην κατάψυξη", "how long does butter last", "fridge temperature" and "oven temperature conversion" have an answer
- "pH scale", "pH λεμονιού", "offside rule", "roman numerals", "IBAN format Greece", "braille alphabet" and "Άννα σε μπράιγ" have an answer. An IBAN that somebody types is not looked at
- "Why is the ocean salty", "how does wifi work", "why do onions make you cry", "why did the Challenger explode", "γιατί ο ουρανός είναι μπλε" and "πώς φτιάχνεται το γυαλί" get the sentence that answers. Before, about half of such questions got the wrong page or the wrong sentence: a product or a band of the same name, or what the thing causes instead of what causes it. tSearch now also tells "why is it called", "what is it for" and "how is it made" apart
- "How to make tzatziki", "pancake recipe" and "συνταγή για μουσακά" show what you need and what to do, from the Wikibooks Cookbook, with grams, millilitres and Celsius behind the American measures
- teddyOS answers questions itself: "15% of 80", "days until Easter", "who won Euro 2004", "πότε γιορτάζει η Μαρία", first aid, name days, public holidays and the other lists of tSearch. It asks no service for them, and says so when a question needs one, such as the weather
- "What time is it" in tSearch counts the seconds again. The clock stood still
- "Γιατί χασμουριόμαστε", "γιατί γαβγίζουν οι σκύλοι" and "γιατί βρέχει": when the Greek Wikipedia does not say, tSearch asks the English one. The words are translated with Wiktionary, and the card says which question it asked. A word that the dictionary does not have means no answer
- The page of one named thing no longer answers for all of them: the Dead Sea for "why is the sea salty", the Bronze Age for "why do we age", the Chihuahua for "why do dogs bark"
- "Where do penguins live", "πού ζουν οι πιγκουίνοι", "when did the dinosaurs go extinct", "ποιος έχτισε τον Παρθενώνα" and "which country has the most lakes" are answered with the sentences of whole Wikipedia pages when Wikidata has no answer. "Where" needs a sentence with a place, "when" one with a date, "who" one with a name that the question does not have, and "which" one that has everything the question asks for. When no sentence has it, nothing is shown

## 3.149.0 (2026-12-24)

- tSearch can search a third index with all other pages of the English Wikipedia, about 6.8 million, as soon as that is published. It stands on Cloudflare R2 at index.teddysearch.com and is made from Wikimedia's weekly files. The page says of which day the less known pages are. When that host does not answer, the 500,060 best known pages answer alone and the page says so. The map still shows only those.
- tSearch understands long questions better, by general rules. The name of a page inside a question asks for that page: "who sang take me to church" is about Take Me to Church. A word is corrected in a longer question only when the corrected words find a page that fits better, so "gonna" stays "gonna". The best of the pages that come with the site counts by how much of the question it has.
- Measured on 1,656 questions that people typed into Google (MKQA by Apple): the answer stands in the title or the opening of the first page for 25%, up from 18%, among the first three for 39%, up from 36%, and among the first ten for 50%, up from 48%. The 258 searches that the order was made with stay as good as they were, with 218 first.

## 3.147.0 (2026-12-24)

- Dev Env AI has nine more first projects: Tailwind CSS, Hugo, Jekyll, Eleventy, VitePress, Pygame, an extension for VS Code, and a conversation with the Claude API in Python or JavaScript. That makes 55. It also installs Claude Code and Hugo alone.
- Dev Env AI: "React with Tailwind" is one project and not two. Tailwind CSS goes into React, Vue, Svelte, Astro, Angular, SolidJS, Preact, Three.js and the page of a MERN stack, and with Next.js, React Router, Laravel and Phoenix the page says that it is there already.
- Dev Env AI: a request for a chatbot, an app or an agent with Claude gets the program in the language that it names. For a language without one here, the page links to the library.
- Dev Env AI: a blog or a static site is a question of its own, with Hugo, Jekyll, Eleventy and Astro next to WordPress. Greek requests for a blog and for an extension of VS Code are understood.
- Dev Env AI links to the instructions of Prisma, shadcn/ui, Storybook, Playwright, Puppeteer, Scrapy, Strapi, LangChain, htmx, Podman, Caddy and Prometheus, which it has no checked commands for.
- Dev Env AI: a new Next.js project no longer agrees to send feedback on its own.
- The real installs build each pair with Tailwind CSS on Ubuntu, Fedora, Arch, a Mac and Windows, and look for it in the finished styles.
- Dev Env AI: "a game in Python" or "a website in PHP" names a language and not a library, so the page offers the ways in that language: Pygame there, WordPress and Laravel here.
- Dev Env AI: the tasks for VS Code keep a file for a folder that is not there yet beside the tasks, and put it in once the project is made.

## 3.146.0 (2026-12-24)

- tSearch answers what people ask when they are ill: "flu symptoms", "how long does a cold last", "how long is chickenpox contagious", "cold vs flu", "covid or flu", "how to get rid of a cold", "panic attack symptoms", "how to lower a fever", "συμπτώματα διαβήτη", for 38 illnesses, in English and Greek. It is what the health services of England and the United States tell everybody, said shortly, with the page it comes from, when to see a doctor, and that it is no diagnosis.
- tSearch: where every minute counts ("heart attack symptoms", "συμπτώματα εγκεφαλικού", "meningitis symptoms") the answer is to call 112, and the signs come after it.
- tSearch: first aid step by step: "how to do cpr", "choking", "how to stop a nosebleed", "burn first aid", "bee sting", "jellyfish sting", "snake bite", "sprained ankle", "seizure first aid", "έγκαυμα τι κάνω", "πνίγεται το μωρό". CPR and choking have steps of their own for a baby and for a child, and a fever in a child its own answer.
- tSearch: whoever writes that they want to die sees the number of someone who listens, in the web tab and in the AI tab, and no results. "Suicide hotline", also with a country, "domestic violence hotline", "με χτυπάει ο άντρας μου", "child helpline", "poison control number" and "κέντρο δηλητηριάσεων" give the number too. A tap on a number calls it.

## 3.145.0 (2026-12-24)

- Dev Env AI makes a bot: "a Discord bot in Python", "telegram bot with node" or just "a bot", also in Greek, now ends in an installed project with a file that answers "hello". It reads the token of the bot from a file that is kept out of git and says so when there is none. The four libraries were installed and started on Linux, macOS and Windows; none was tried with a real token.
- Dev Env AI: "a website with docker" or "a site and git" asks what the site is to be made with, as "a website" did.
- tSearch has tools to work with on the page: "json validator" checks a JSON by the standard, shows the line of the first mistake and says in words what is wrong, "metronome 120 bpm" keeps the beat and finds the pace of your taps, "color picker" and "tone generator". Nothing you type there is sent.
- tSearch knows what one looks up before buying or measuring: "clothing size chart", "chest 100 cm what size", "jeans size 32", "ring size chart", "tv size for 3 meters", "how to calculate bmi", "tyre pressure", also in Greek.
- tSearch: "wind chill 20 f 15 mph", "heat index 90 f 70%" and "dew point 25 c 60%" by the formulas of the weather services, "resistor brown black red gold" and "4.7k resistor color code" both ways, "phonetic alphabet" and "φωνητικό αλφάβητο", "morse code".
- tSearch: "what is my zodiac sign" shows the days of all twelve.
- tSearch: the overview no longer opens with a page that shares one word with the question by chance. "Ring size chart" showed the Ring of Fire and "resistor colour bands" the colour blue; now a page opens it when the question names that page or when its first sentence has half of the question.

## 3.144.0 (2026-12-24)

- tSearch knows who held an office and when: "16th president of the United States", "who was president before Obama", "ποιος ήταν πρωθυπουργός το 1981", "πρωθυπουργοί της Ελλάδας", "kings of England", "mayors of Chicago", "how many popes have there been", "longest serving US president", "youngest US president", "when was Merkel chancellor". It works for the head of the state and of the government of any country and for every mayor, governor or bishop that Wikidata has as an office. The answers are worked out in your browser from the days on which each one began and ended, as they stand in Wikidata at that moment.
- tSearch: such a card says what the source does not know. It names the years for which Wikidata has nobody, does not tell an end that cannot be right, leaves out the figures of films and the jokes that stand there as presidents, and keeps those who were elected and have not begun apart.
- tSearch: a summary of a Greek page no longer begins with the note "Για άλλες χρήσεις, δείτε…", which points to another page.

## 3.143.0 (2026-12-24)

- tSearch answers what one asks before a journey. "tolls Athens to Thessaloniki" adds up the toll stations of the road one by one, with the prices of 2026 until 31 December and those of 2027 from 1 January on. "fuel cost 500 km" and "βενζίνη για 300 χλμ" count what the fuel costs, and any consumption or price can be put into the question. "KTEO Greece" says when a car is due, what it costs and what a missed date costs.
- tSearch: "best time to call New York from Athens" shows the hours in which both sides are awake or at work, by the clocks of both places on that day, "jet lag Athens to New York" says how many hours the clock moves, which way and for how many days that is felt, and "gmt+2" says what that time zone is now and who lives in it.
- tSearch: "what temperature is a fever" gives the number, the rule for babies and when to call a doctor.

## 3.142.0 (2026-12-24)

- Stock Trends says how much the shares of your account move together: the swing of the whole account in a usual week, how many separate shares it really behaves like, what a move of 1% in the S&P 500 did to it, which shares went up and down together and which did not, and how much of the moves comes from each share next to how much of the money sits in it. It is worked out in your browser from one closing price a week for a year. The daily collector now also writes down on which day each of these prices was made, because two funds on the same index looked different when one was read on a Thursday and the other on a Friday.
- Stock Trends: the comparison of companies has a column that says how closely each one moved with the first.
- tSearch answers what programmers look up: status codes of HTTP ("http 502"), ports by number or by service ("port 443", "mysql port"), rights of files both ways ("chmod 755", "rwxr-xr-x"), lines of cron in words with the next three runs and the other way round ("cron every day at 9"), Unix time, the codes of characters ("ascii code for A", "html code for euro sign"), and how long a download takes ("50 GB at 100 Mbps"), with bits and bytes told apart. "html color red" gives the colour.

## 3.141.0 (2026-12-24)

- 0DTE has a new page, Option Spreads. It prices ten structures, from a single call to an iron condor, on Bitcoin or Ether with the bid and the ask that Deribit shows at that moment, in your own browser: what comes in or goes out after fees, the most that it can make and lose, the chance to end with a profit that the prices themselves imply, and the drawing of the result at every price. For an index you write your own price, volatility and hours, and the page says that these are calculated prices.
- tSearch counts for walkers and runners: steps to kilometres and back, also for your own height ("10.000 βήματα πόσα χιλιόμετρα"), pace, speed and finishing times ("4 hour marathon pace", "12 km/h in min/km"), how long a walk takes, heart rates by age, and the calories that about twenty activities burn, from the 2024 Compendium of Physical Activities.
- tSearch knows the price of electricity at home in the countries of the European Union, from Eurostat in your own browser ("electricity price in greece", "ακριβότερο ρεύμα στην Ευρώπη"), and what a device costs to run ("2000 W heater for 3 hours"), also with a price that you write yourself.
- tSearch knows sizes: paper, screens in inches, sports fields and balls, batteries, beds, cards and SIM cards, passport photos, and the bag that seven airlines let into the cabin without an extra payment. It turns ring sizes and clothes sizes between Europe, the United Kingdom and the United States, and says that "EU" means two different scales for women's clothes.

## 3.140.0 (2026-12-24)

- tSearch answers questions of the kitchen: cups, spoons and sticks to grams and back for about thirty ingredients ("how many grams in a cup of flour", "ένα φλιτζάνι ζάχαρη πόσα γραμμάρια"), oven dials, how hot meat must be inside, how long food keeps in the fridge and in the freezer, how long a turkey, a chicken or a leg of lamb takes, how long it thaws, how many kilos for how many people, and how much caffeine is in a cup. Every card names its source: King Arthur Baking, FAO/INFOODS, Which?, FoodSafety.gov, USDA or EFSA.
- tSearch answers questions of the road: speed limits for cars in 30 European countries, limits of alcohol for drivers, and the fines of the Greek Highway Code ("speed limit in germany", "όριο αλκοόλ", "πρόστιμο κόκκινο φανάρι"). It never says that someone may drive after a drink.
- GetMyCoat prints a ticket on paper for a guest without a phone. The upper part has the number and the QR code and goes to the guest; the lower part stays with the coat. It fits receipt paper of 58 and 80 mm and any other printer, and it carries no name, no phone number and no price. A setting prints one for every coat.

## 3.139.0 (2026-12-24)

- tSearch answers everyday questions about health, each with the organization that published the numbers: blood pressure ("πίεση 13 8", "normal blood pressure", by the European and the American limits), pulse, hours of sleep by age, water in a day, the normal weight for a height, which blood group gives to which ("από ποιον παίρνει ο Α+"), the groups a child can have, and the due date and weeks of a pregnancy. It says that this is no diagnosis, and when to call 112.
- tSearch knows keyboard shortcuts for Windows and Mac ("how to screenshot on mac", "συντόμευση για αναίρεση", "ctrl alt delete mac") and how an iPhone or an Android phone takes a screenshot.
- tSearch reads discounts in words ("80 ευρώ με έκπτωση 20%", "original price 80 after 20% off"), the age of a dog or a cat in human years, "τι μέρα γεννήθηκα 5 Μαΐου 1990" and "is it a full moon tonight".

## 3.138.0 (2026-12-24)

- tSearch answers questions about English words: "past tense of go", "αόριστος του write", "past participle of swim", "conjugate to be", "plural of mouse", "πληθυντικός του child", "singular of criteria" and "comparative of good". The irregular words stand in lists, the others follow the rules, and a word that neither covers gets no answer.
- tSearch says the average salary in every country of the European Union that has a number ("average salary greece", "μέσος μισθός στη Γερμανία", also for another year since 2014): gross for a year and for a month, a year and ten years before, the place among the countries, and for Greece about how much is left after tax and insurance. "Average salary by country" gives the whole list. The numbers come from Eurostat, in your own browser.
- tSearch turns shoe sizes: "42 eu to us", "νούμερο 42 σε uk", "us 9 to eu", "27 cm shoe size", "νούμερα παπουτσιών". It says that the sizes are rounded and differ from maker to maker.
- tSearch understands more ways to ask for number systems ("binary 101010", "το 255 στο δεκαεξαδικό", "0xff"), colours ("rgb to hex 255 0 0") and passwords ("κωδικός 16 χαρακτήρων").

## 3.137.0 (2026-12-24)

- tSearch: more champions, year by year. The football leagues of Spain, Italy, Germany and France since they began, the Greek Cup with every final since 1932, the Copa América, the Nations League and the Tour de France, with the reason where a year has no winner. "Πόσα πρωταθλήματα έχει η Ρεάλ Μαδρίτης" finds the league by the club.
- tSearch: tennis. Who won the Australian Open, Roland Garros, Wimbledon and the US Open in singles, men and women, since 1968, how many Grand Slam titles a player has and in which years, who has the most, and when the next one is played. The totals of the lists are checked against the totals of the pages they come from.
- All apps: on a slow connection a source gets more time before it counts as silent, up to four times as much. How long the first files of the site and the last answers took to begin says how slow the connection is.

## 3.136.0 (2026-12-24)

- Filing search: what changed in the numbers of a report's tables. Each line stands against the same time a year before, as the report itself shows it, or against the report of the quarter before when both are open, with the change and its share. Only changes of 10% or more at first, or all of them, or only the lines with a word, and as a spreadsheet. A row whose columns the page cannot name is counted and left out, columns of change are not taken for periods, and nine months are never held against six. Tried with invented reports only.
- Filing search: a line such as "Three Months Ended" or "Operating Expenses" inside a table no longer makes the page forget that the table is in millions.
- The check that opens every page starts Chrome again when it hangs at the start. Such a start had cost one refresh of the interest rates.

## 3.135.0 (2026-12-24)

- tSearch: pay in Greece. "1500 μικτά σε καθαρά", "1000 καθαρά πόσα μικτά", "κατώτατος μισθός καθαρά", "net salary greece 1500", also with children and by age. The rates are those of 2026, and the tests hold them against published tables.
- tSearch: the tax scale and the tax on an income ("φορολογική κλίμακα 2026", "φόρος για εισόδημα 20000"), the Christmas and Easter bonus with the day they are due, the holiday allowance, days of leave by years of work, severance pay, overtime, Sundays, nights, the minimum daily and hourly wage, and the unemployment benefit by days of insurance.
- tSearch: the official page for the heating allowance, the housing allowance, a solemn declaration or an authorization, certificates of the municipality, the land registry, the transfer of a car, the programme of ERT and COVID-19, and the timetables of a ticket shop for ferries.

## 3.134.0 (2026-12-24)

- tSearch answers "πότε να πάω στην Κρήτη", "weather in Rome in May" and "does it snow in Athens": the usual weather of a place by month, from ten years of Open-Meteo's archive.
- tSearch knows the champions of fifteen competitions and the Olympic Games: who won in a year, how often, and what comes next. The list was read on 24 December 2026, and the card says so once a newer winner may be missing.
- tSearch answers "flag of Japan" with the flag from Wikipedia, and "what is a baby kangaroo called", "group of lions" and "τι φωνή κάνει ο γάιδαρος" from a list of words for animals.
- tSearch answers "είναι ανοιχτά τα μαγαζιά την Κυριακή", "ποιες Κυριακές είναι ανοιχτά τα καταστήματα", "πότε αρχίζουν οι εκπτώσεις" and "ώρες κοινής ησυχίας" by the rules of the law, and gives the festive hours that the traders of Athens propose while they apply. Banks can be asked for one day.
- tSearch names the official page for road tax, pensions, child benefit, Athens tickets, identity cards, criminal records, power cuts and trains in Greece. A pharmacy search with the name of a town no longer shows the list of Attica.
- In "αποτελέσματα εκλογών" the word is a result and not an effect, and question words are no longer taken for places on a map.
- tSearch answers "παγκόσμιο ρεκόρ μαραθωνίου" and "fastest man in the world" for 24 events of athletics, and "tallest man in the world", "πλουσιότερη χώρα του κόσμου", "highest grossing movie" and "ρεκόρ θερμοκρασίας Ελλάδα", each with the page it was read on.

## 3.133.0 (2026-12-24)

- tSearch searches 500,000 pages of Wikipedia in place of 8,000: all of the Greek Wikipedia and the 300,000 English pages that most people read and most pages lead to. The pages that come with the site answer at once, and the best pages of the large index join them a moment later. Above the results stands how many pages were searched and when Wikipedia looked like this.
- tSearch: the large index is made at [theoko/tsearch-index](https://github.com/theoko/tsearch-index) and stands on GitHub Pages as files. A search reads only the parts of them that it needs. GitHub Actions asks Wikipedia every hour what was edited, made, moved or deleted, and a page that was edited in the last two days says so. When the large index does not answer, the page says that too, and shows its own results.
- tSearch: the order of the results follows rules that are counted from the index and hold for any number of pages: how rare a word is, whether a page is called like the search, how many people read it and how many pages lead to it. Of 124 new questions, half of them in Greek, the right page is first for 88. The search of Wikipedia itself has it first for 77. Of the 134 older questions it is first for 130.
- tSearch: a search in Greek brings the Greek text of a page from the large index, without waiting for Wikipedia. What the overview and the panel say goes by the words that were typed also when only half of them were understood.
- tSearch: [a map of all of them](https://theoko.github.io/tsearch/all.html). It reads only the squares on the screen, and more pages come to light the closer one gets. Areas carry the name of the page that most of the area leads to.

## 3.132.0 (2026-12-24)

- tSearch: "ECB interest rate", "fed rate", "επιτόκια ΕΚΤ", "επιτόκια" show the rates of the European Central Bank and of the Federal Reserve as they are now, since when, what they were before, and the day of the next decision. The page asks the two banks in the browser of the visitor.
- tSearch: "gold price", "τιμή χρυσού ανά γραμμάριο", "18k gold price", "πόσο κάνει η χρυσή λίρα": counted from the price of PAX Gold, a token that stands for one ounce, and the card says so. For the sovereign it is the worth of its gold, with a link to the prices of the Bank of Greece.
- tSearch: "κατώτατος μισθός", "minimum wage in Germany" and "κατώτατος μισθός ανά χώρα", from Eurostat. For Greece, Spain and Portugal the number is the one of the fourteen payments, next to the one that Eurostat spreads over twelve months.
- tSearch: a question in Greek that names no country is about Greece: "πόσο είναι ο ΦΠΑ", "πόσο είναι ο πληθωρισμός", "ανεργία 2015". A word by itself stays the name of its page.
- tSearch: "εφημερεύοντα φαρμακεία", "εφημερεύοντα νοσοκομεία", "τιμές καυσίμων", "ραντεβού γιατρό", "taxisnet", "έκδοση διαβατηρίου", "ΑΜΚΑ" and "ESTA" give the address of the site that has the answer, checked on 24 December 2026.
- tSearch: the list of places calls a hamlet in Galicia "Patras" and one in Russia "Kiev". When the best known place of a name is small or missing, the page of that name in Wikipedia decides, so "distance Athens Patras" and "weather in Kiev" are about the cities.
- tSearch: "usd to eur 100", "φαρενάιτ σε κελσίου 100", "ποια είναι η ρίζα του 144" and "ποιο είναι το 15% του 80" are read. A translation stands alone, without an overview about the language, and "εκατ.." has one dot.

## 3.131.0 (2026-12-24)

- tSearch: a search in Greek shows its results in Greek. The title, the text and the link of a result, the overview and the panel beside it come from the same page in the Greek Wikipedia, with the words of the search in bold. A page without a Greek one stays in English, and all of them do when Wikipedia does not answer.
- tSearch: "απόσταση Αθήνα Λονδίνο", "distance Athens London", "πόσα χιλιόμετρα Αθήνα Πάτρα" need no "from" and "to" any more, and "διάρκεια πτήσης Αθήνα Νέα Υόρκη", "how long is the flight from Athens to London" have an answer: worked out from the distance, and the card says so.
- tSearch: "θάλασσα στα γαλλικά", "πώς λέγεται το νερό στα γερμανικά": a Greek word in 32 other languages, over its English words in Wiktionary, each with its meaning. Translations of common words such as "thank you" and "dog" were missing, because Wiktionary writes their tables in a newer way.
- tSearch: two subjects side by side are in Greek when both names are.
- tSearch: "φέτος", "του χρόνου", "πέρσι", "this year" and "next year" work in questions about days. "Πότε πέφτει φέτος το Πάσχα" gave the Easter of next year. "2026 στα λατινικά" and "φόβος και απληστία" have an answer.

## 3.130.0 (2026-12-24)

- tSearch: a question in Greek gets its answer in Greek. Units, old drachmas, sums, dates, feasts, loans, savings, VAT, ages, shapes, weeks, clocks, sunrise and sunset, the moon, timers, coins and dice, the price of bitcoin, colours, synonyms and the hours of the New York exchange answered in English before. Numbers are written the Greek way too: "8,04672 χιλιόμετρα".
- tSearch: "πόσες μέρες είναι από 1/1/2026 μέχρι σήμερα" and "days from January 1 2026 to today" counted 0. "Today" at the end of a stretch is now the real today.
- tSearch: "πόσα λεπτά έχει η ώρα", "πόσα χρόνια έχει ο αιώνας", "years in a decade" and "φάση σελήνης", "τι φεγγάρι έχει απόψε", "what phase is the moon in" have an answer.

## 3.129.0 (2026-12-24)

- tSearch: one thing about the weather is answered by itself, for now or for a day: "will it rain tomorrow in Athens", "θα χιονίσει το Σάββατο στη Λάρισα", "πόσα μποφόρ έχει η Νάξος", "θερμοκρασία θάλασσας Κρήτη", "αφρικανική σκόνη Αθήνα", "air quality London", "UV index", "humidity in Singapore". The numbers come from Open-Meteo at that moment. For the sea the card also looks around the place, since the middle of an island is land, and says so.
- tSearch: a mountain, a region or an island that the gazetteer does not know, such as "Κρήτη" and "Πάρνηθα" in Greek, is found through the coordinates of its page in Wikipedia. That holds for every card that needs a place: weather, time, sunset.
- tSearch: an answer that takes the value of the country of a town asks for both at the same time, so it comes sooner.
- tSearch: "ώρα ανατολής" is the sunrise, not the time in a place of that name.

## 3.128.0 (2026-12-24)

- tSearch: what a traveller asks has an answer from Wikidata: "τι πρίζες έχει η Αγγλία", "do they drive on the left in Cyprus", "voltage in Japan", "ΦΠΑ στην Ελλάδα", "postal code of Athens". A town or an island has the plugs, the voltage, the VAT and the currency of its country, and the card names the country.
- tSearch: any other fact that Wikidata keeps about a page is found by the name that Wikidata itself gives to it, for example "religion in India" or "wingspan of the albatross". There is no list of such facts here. The card says how the fact is called there; when nothing is called just that, or the pages write the words side by side as one thing, there is no card.
- tSearch: "ανεργία στην Ελλάδα", "inflation in Spain 2022", "country with the highest birth rate" and 24 more measures of a country are answered with the numbers of the World Bank (CC BY 4.0), asked at that moment: the newest one, ten years before, the European Union and the world. Poverty lines differ among countries, so poverty is not compared.
- When the newest number of a source is more than three years old, the card says from which year it is.
- Several postal codes or symbols of one thing are told, with how many more there are, and a country with several VAT rates shows them all.

## 3.127.0 (2026-12-24)

- tSearch: "when is the next eclipse", "πότε είναι η επόμενη έκλειψη Ηλίου που φαίνεται από την Ελλάδα" and "lunar eclipse 2028" have an answer: the day, the kind, who sees it, whether Greece does, and the ones after it, until the end of 2030. The dates are from the tables of NASA (Eclipse Predictions by Fred Espenak, NASA's GSFC). A search for the word alone, or for "how does an eclipse work", still brings the pages.
- tSearch: more ways to ask for a day: "σε πόσες μέρες είναι Χριστούγεννα", "how far away is Easter", "when does Ramadan start", "what year was it 30 years ago". "Τι ώρα παίζει ο Ολυμπιακός" no longer brings a clock.
- tSearch: for a word with many meanings that no page here is called, such as "mole", the card tells up to five of them with one sentence each, from Wikipedia. When Wikipedia has the page of a word, no summary of another page is left under it.

## 3.126.0 (2026-12-24)

- tSearch: a word that pages use but that no page here is called, such as "husband", "jaguar" or "gift", now brings its own page from Wikipedia first. Before, the first thing was a page that only has the word in it, such as the one about Pasiphaë. Every fourth of the everyday words was tried: of 464 that the pages have, 321 are such words. When Wikipedia leads to a page that is here, that page goes first; when a word can mean several things, the page says so.
- No panel beside the results says any more that such a word is the page that happens to have it.

## 3.125.0 (2026-12-24)

- tSearch: a search that is one thing in the pages is no question to a card. "Weather conditions" asked for the weather of a place called Conditions, "precise definition" for the word precise, and "λειτουργικό σύστημα", "ώρες λειτουργίας" and "Greek political parties" brought church services and parties. There is no list of such phrases: a card that guessed gives way when at least one in twenty of the best pages with these words has them side by side.
- tSearch: a search that is the name of a page asks for that page. "Age of Enlightenment" asked how old Enlightenment is, and "Μητέρα Τερέζα" who the mother of Teresa is. Who holds an office is still answered.
- "Greek dances" shows the page first and the dances that are on after it.
- `scripts/question-rules.mjs` counts the names of pages that a card takes for a question, and fails when they are more than one in 200.

## 3.124.0 (2026-12-24)

- tSearch answers when a new year begins somewhere else, on your own clock: "what time is New Year in Sydney", "is it 2027 in Tokyo", "which country celebrates New Year first", "New Year around the world", in English and Greek. The clocks are those that the browser knows, for 72 places; any other place is looked up.
- tSearch answers what is left of a year, a month, a week or the day, how much of it has passed, and how many Fridays, weekends or working days are in a month or a year. Public holidays are taken off for the countries that the holiday card knows, and holidays that not everybody has are named.
- "When was the last Fed meeting" gives the day of the last decision or report, next to the next one. The decisions of 2026 of the European Central Bank and the Bank of England are there too.
- The unemployment numbers behind the interest rate page are asked again for the last five years and not two, because every January the numbers of five years are revised.
- All pages and tests were tried with the clock on 1 and 4 January 2027 and on 2 March 2027.

## 3.123.0 (2026-12-24)

- tSearch no longer puts a company above a common word. "coffee" showed Coffee Holding Co, "cat" Caterpillar, "cake" the Cheesecake Factory, and so did 944 of the 979 short words that are also a ticker or a name. The rule has no list of words: what the pages write in small letters is a thing, and the thing comes first. A company with that name comes below it, and only when at least 11% of the investors that report to the SEC own it, such as Apple, Target or Visa. A ticker in capitals, a name that is nothing else ("walmart", "nvda") and a word such as "stock" still bring the company first.
- A title counts without its brackets: "cell" brings Cell (biology) and no longer T cell.
- `scripts/search-rules.mjs` checks both rules on all titles in both languages and on all names and tickers of companies, so that they hold while the index grows. A new index that breaks the rule for titles does not replace the one before.

## 3.122.0 (2026-12-24)

- Filing search shows what else stands in a quarterly report, for when you do not know which phrase to look for: 24 subjects, from doubt that the company can go on, impairments, lawsuits and loan conditions to buybacks, dividends and what it expects. Each sentence is told as a fact, as "there is none", or as something that could happen, and with the quarter before open it says what is new. It goes by words, so it misses what is told in other words. A spreadsheet has all of it.
- Filing search opens PDF and Word files. Rows of tables stay rows, a paragraph that goes over the end of a page is one again, and a row label of two lines too. Tried with invented reports only.
- The made-up example has an impairment, a buyback, a loan condition and a lawsuit, so that the new part has something to show.

## 3.121.0 (2026-12-24)

- The home page and tSearch name five private projects, each with one line: Ergon, Agentic Fleet Sim, Downtime Watcher, Temporal Learning and Deisolate. There is no link and none of their code is here.

## 3.120.0 (2026-12-24)

- tSearch opens faster. The cards that answer questions had grown to two thirds of its code, and the home waited for all of them. Now it opens without them; a question, the first letter typed or the end of loading fetches them. On an imitated slow network and phone (1.6 Mbit/s) the home is ready in 1.4 seconds instead of 3.6, on a faster one in 0.45 instead of 0.9. A page that opens with a question takes about as long as before, at most 0.3 seconds more on the slow one.
- Going back to the home while a search waits for the index no longer throws you into that search when the index arrives.

## 3.119.0 (2026-12-24)

- Greece News Sites has a page for each site: its group in Greece and worldwide, its place among all, in its region, in its town and among those with its subject, and when it changed group in two years. "more" under a name opens it, and the address can be shared.
- Up to four sites next to each other: who comes first and why, in how many months each was in the higher group, every month in a table and as a spreadsheet. A site can be named in Greek letters too, such as "Πρώτο Θέμα". When the report does not tell two apart, the page says so.
- tSearch answers "protothema.gr vs kathimerini.gr", "is LiFO more popular than iefimerida" and "ποιο ανοίγει περισσότερο, το skai.gr ή το ant1", and goes on to the two next to each other. The tool for Claude, `greek_news_sites`, compares two sites too.

## 3.118.0 (2026-12-24)

- tSearch knows the 118 chemical elements, in English and Greek: "symbol of gold", "melting point of iron", "electron configuration of sodium", "ατομικός αριθμός άνθρακα". Also about 75 compounds, the molar mass of any formula, and moles: "molar mass of Ca(OH)2", "how many moles in 36 g of water".
- Telephone codes: "+44", "country code of France", "how to call Greece from the US", and 242 Greek area codes: "2310", "κωδικός Χανίων". For a whole number it names the country or the area and says that it cannot tell whose it is. The number is not sent anywhere. Also the endings of web addresses, such as ".io".
- Records of the world and of Greece, each with its source: "smallest country", "deepest lake", "fastest animal", "ψηλότερο βουνό της Ελλάδας". A narrower question, such as the largest country in Africa, still goes to the pages.
- "τι ώρα κλείνουν οι τράπεζες" and "are banks open today in Greece", with the public holidays.

## 3.117.0 (2026-12-24)

- supportbot answers from your own documents, not only from Markdown: PDF, Word, PowerPoint, Excel, OpenDocument, EPUB and web pages, one by one or a whole folder. The answer names the page, and a PDF opens there. In a long document each chapter counts for itself, so that one does not answer for another. Nothing is uploaded.
- It understands documents and questions in Greek: "πόσο κρατάει η εγγύηση" finds "Η εγγύηση ισχύει για τρία χρόνια". In your own documents it also knows words for the same thing from manuals and terms of sale, such as warranty and guarantee, and a word with one wrong letter. Tried with four invented documents; two of them were asked only after the words for the other two were chosen, and 22 of their 29 questions went right. Then general words were added, and now it is 27. The answers about FastAPI did not change.
- New: "Take it with you" saves a documentation and its bot as one file. It works without a server and without internet, may load and send nothing, and can stand on any site, as a part of a page or behind a button in the corner. You can give it a name, questions to begin with, and an address where a person answers.
- The page and the README said 179 questions with known answers; the test runs 262, and they now say so.
- Claude reads the same kinds of documents in the folders that you name, says on which page of a PDF something stands, and which files could not be read.

## 3.116.0 (2026-12-24)

- teddyOS reads the documents in your folder: PDF, Word, PowerPoint, Excel, OpenDocument and EPUB, up to 40 MB each. Before, it read text and code only and passed them over. They are read after the folder is open, in the same frame without a network, and found by their name until then. A word inside a PDF or a presentation is shown with its page. What could not be read is listed under Files with the reason.
- teddyOS answers questions about the files themselves: "files I changed today", "what was I working on last week", "biggest files", "word documents from last month", "how many files do I have", and in Greek "τι άλλαξα χθες", "μεγαλύτερα αρχεία", "αρχεία αυτής της εβδομάδας". Files shows when each one changed and its size.
- tSearch: your own files can also be PowerPoint, Excel and OpenDocument tables and presentations. A row of a table stays one line, and a day in Excel is read as a day and not as the number that Excel keeps for it.

## 3.115.0 (2026-12-24)

- tSearch: the news sites of Greece, from the list of Greece News Sites. "Most visited news sites in Greece", "local news Crete", "how popular is kathimerini.gr", "greek sports sites", and in Greek "τοπικά νέα Χανιά", "εφημερίδες Ηρακλείου", "αθλητικά site". Some sixty regions, islands and towns are known in both languages, and a place without a site of its own gets those of its region. The card says that the list counts how often a site is opened in Chrome, in groups, and that tSearch does not collect the news of the day.
- Ask from Claude has a tool for them, `greek_news_sites`, and its page shows how fresh this list and the winners of prizes are.

## 3.114.0 (2026-12-24)

- Filing search: with two quarters of one company open, the page shows what changed in the text: sentences that are new, gone or reworded, with the words marked, and those that kept their words and changed only their numbers or dates. All of it, or only the sentences with the phrase, also as a spreadsheet. Tables are not compared. The example at the start has a second made-up quarter for it.

## 3.113.0 (2026-12-24)

- 0DTE: the page knows the days of the Fed's decisions, of the CPI and of the jobs report from February 2021 to the end of 2027, read by hand from the calendars of the Federal Reserve and the Bureau of Labor Statistics. The backtest has a tab "News days" that puts those sessions next to the others, with the 95% range of the difference, the 3:30 spread and Expected Move compare them too, and the trade log can be narrowed to them.
- 0DTE: a new rule, "Skip days with a Fed decision, the CPI or the jobs report". It is off, since the live engine has none. The parameter sweep and the luck check try it next to the other settings, and a forward test can freeze it. Live Session says in its log and among the rules when there is news today.
- tSearch: "when is the next Fed meeting", "ECB meetings 2027", "Bank of England interest rate decision dates 2028", "next CPI report", "is there a Fed meeting today", and in Greek "πότε συνεδριάζει η ΕΚΤ", with the hour there and where the visitor is.
- Ask from Claude has a tool for them, `release_dates`.

## 3.112.0 (2026-12-24)

- tSearch: some sixty small questions have an answer with its source: "how many bones does a human have", "speed of light", "boiling point of water", "how many continents are there", "seven wonders of the world", "12 gods of Olympus", "Greek alphabet", "how long is a marathon", "how many players on a volleyball team", "how many states does Germany have", and in Greek "πόσα δόντια έχει ένας ενήλικας", "πόσες περιφέρειες έχει η Ελλάδα".
- tSearch: emergency numbers of 60 countries. "Emergency number in Greece", "police number in Germany", "911 in Japan", "τηλέφωνο ασθενοφόρου". A search in Greek without a place means Greece. The numbers are in the page itself, read on 24 December 2026.
- tSearch: "zodiac sign May 5" (worked out from the place of the Sun, with the hour on the days between two signs when the year is given), "leo dates", "chinese zodiac 1990", "year of the dragon", "what generation is 1995", "gen z years", and the same in Greek.

## 3.111.0 (2026-12-24)

- tSearch: countries, unions and continents have an answer. "How many countries are in Europe", "NATO members", "is Norway in the EU", "does Bulgaria use the euro", "when did Greece join the EU", "when did the UK leave the EU", "what continent is Egypt in", and in Greek "πόσες χώρες έχει η Ευρώπη", "χώρες της ευρωζώνης", "είναι η Τουρκία στην Ευρώπη". Lists of the European Union, the eurozone, the Schengen area, NATO, the G7, the G20, OPEC, ASEAN, EFTA, the Commonwealth, the United Nations and the continents, read at their own pages on 24 December 2026, with the year in which each country joined for the first four. The card names the source and that day, and says where a line is not clear, such as countries on two continents. BRICS and the OECD have no list, because sources do not agree on who is in.
- Ask from Claude has a tool for them, `countries_in`.

## 3.110.0 (2026-12-24)

- Argus, places: what is open knows the public holidays of the city's own country. Until now it knew only Christmas and New Year's Day, also for Athens and New York. Greece, Cyprus, Germany, France, Italy, Austria, Belgium, Portugal and Ireland joined the United States, the United Kingdom, Canada and Australia. A shop or a museum on the continent counts as unknown on every public holiday, a taverna only on the quietest ones, unless its own hours say more ("PH off", "Dec 25 14:00-20:00").
- Argus, places: a chosen day of the week is the next such day, so on 24 December "Friday" is Christmas Day and says so. "Today" is the day in the city, not the visitor's.
- Greek Events: a city that is not in the list, found on the map, has its own clock and country for what is open now. It had the visitor's clock. A spot that is kept in Argus takes both along.

## 3.109.0 (2026-12-24)

- tSearch: who won which prize. "Nobel Prize in Physics 1921", "best picture 2020", "how many Oscars does Meryl Streep have", "did Einstein win the Nobel Prize", "Greek Nobel Prize winners", "who has won the most Ballon d'Ors", "which country has the most Nobel Prizes", "who won best actor last year", and in Greek "ποιος πήρε το Νόμπελ Λογοτεχνίας το 1963", "πόσες χρυσές μπάλες έχει ο Μέσι", "Έλληνες νομπελίστες". The six Nobel Prizes come from the prize's own service with the reason of the committee; eight Oscars, the Palme d'Or, the Golden Lion, the Ballon d'Or, the NBA's most valuable player, the Fields Medal, the Turing Award, the Abel, Pritzker and Booker prizes come from Wikidata, with corrections made by hand and written down with their sources. The card says when a prize was declined, why a year has none, and which Oscars are not on the list.
- The list is collected every six days (`data/prizes`), and "Refresh data" can be started by hand for one folder.
- Ask from Claude has a tool for them, `prize_winners`.

## 3.108.0 (2026-12-24)

- tSearch: questions about the planets, the Sun and the Moon have an answer. "How far is Mars" gives the distance of this moment, how long the light takes and the day of the next closest approach, worked out from the orbits that JPL publishes and tested against published oppositions. Also moons, size, a day, a year, temperature, "80 kg on the moon", "biggest planet", "closest planet to Earth", "is Pluto a planet", and the same in Greek: "πόσο απέχει ο Άρης", "πόσα φεγγάρια έχει ο Κρόνος", "μεγαλύτερος πλανήτης".
- Ask from Claude has a tool for them, `planet_now`.

## 3.107.0 (2026-12-24)

- tSearch: public holidays have an answer. "Public holidays in Greece 2027", "next bank holiday UK", "is Monday a holiday in Greece", "long weekends 2027", and in Greek "αργίες 2027", "επόμενη αργία", "είναι αργία αύριο", "τριήμερα 2027". Thirteen lists, from Greece and Cyprus to the United States and the parts of the United Kingdom, worked out from the rules of each country and tested against the lists published for 2027. The card says which day off stands for a weekend, which ones private firms in Greece keep only by custom, and when the ministry can move May Day.
- Ask from Claude has a tool for them too, `public_holidays`.
- Greek Events: groups that meet, matters of the clergy, last days for an order and Sundays known by their Gospel no longer stand among the outings, titles such as "Church event" and the name day of a priest are left out, and a note for the staff no longer stands in the place.

## 3.106.0 (2026-12-24)

- Dev Env AI: seven more projects, each with the commands that make it, start it and its address: SolidJS, Preact, Three.js with a first scene, a browser extension (with WXT), Docusaurus, MkDocs and Dash. Three.js, MkDocs and Dash also in the version that a request names.
- Dev Env AI: a request for documentation, for something in 3D or for a dashboard offers the ways to make one. "Επέκταση για chrome", "τεκμηρίωση", "τρισδιάστατη σελίδα" and "πίνακας ελέγχου" are understood too.
- tSearch: "how many days in February 2028", "weeks in 2026", "days in a leap year", "how many weeks until June", "how many months until Christmas" and "when does winter end" have an answer, in Greek too: "πόσες μέρες έχει ο Φεβρουάριος", "πότε τελειώνει ο χειμώνας".
- Corrected: on December 24, "when does winter start" named the winter of next year. It now says that this one began on December 21, and until when it lasts.

## 3.105.0 (2026-12-24)

- GetMyCoat: bags, umbrellas or helmets can have numbers of their own, for example 301 to 350 on a shelf. The desk offers the next free one when you say what it is, a coat never gets one of them, and a typed or scanned number from the shelf says what the thing is. The desk counts the free places of the shelf apart from the hangers, the picture of the rail shows the shelf below it, and "Hanger numbers" prints its numbers too. A second device knows the shelf as well.
- GetMyCoat: the warning that the hangers will run out counts only what hangs on them. A rush of bags with numbers of their own does not set it off.
- GetMyCoat: in the picture of the rail, the numbers above the hangers of the settings can be reached with the keyboard. Until now only the mouse reached them.

## 3.104.0 (2026-12-24)

- tSearch: small tools, in English and Greek: "password generator", "QR code for https://…" with a picture to save, "SOS in Morse code" and back, "word counter", "how many r in strawberry", "uuid", "sha256 of …", Base64, capitals, the NATO alphabet, palindromes, "is 2028 a leap year" and "what time is it". They work in the browser without asking any service.
- tSearch: "what can I ask" and "τι μπορώ να ρωτήσω" show the kinds of questions that have an answer of their own, each with examples to click.
- tSearch: "name day Maria" and "γιορτή Μαρία" find the name day, as "Maria's name day" did.
- tSearch: the full moons of a month or a year: "full moon December 2026", "πανσέληνος Αυγούστου", "full moons 2027".
- tSearch: a question about a share shows first the latest price that a filing on this site gives, with its day.
- tSearch: one card for colours. The older one, which knew fewer ways of writing them, is gone.

## 3.103.0 (2026-12-24)

- tSearch: what a food has in it: "calories in a banana", "how much protein in 200 g chicken", "πόσες θερμίδες έχει μια μπανάνα". The numbers come from the table on the Wikipedia page of the food, asked at that moment.
- tSearch: earthquakes of the past seven days: "earthquake today", "σεισμός τώρα", "earthquakes in California". The list is that of the United States Geological Survey. The card says that smaller ones outside the United States can be missing.
- tSearch: the price of Bitcoin and eleven other coins, in dollars or euros, from Deribit: "bitcoin price", "0.5 btc in euros", "τιμή bitcoin".
- tSearch: colours: "#ff8800", "rgb(255, 136, 0) to hex", "hex code for navy", with the contrast of white and black letters.
- tSearch: calling codes both ways: "country code Greece" and "what country is +30".
- tSearch: "Apple stock price" shows the overview of the company, and "stock market" no longer shows the card of a company with that word in its name.

## 3.102.0 (2026-12-24)

- tSearch: other words, opposites and translations, in English and Greek: "synonyms of happy", "the opposite of hot", "how do you say hello in Greek", "πώς λένε το butterfly στα ελληνικά", "πώς λέγεται η πεταλούδα στα αγγλικά". Wiktionary is asked at that moment and only the word goes there. A translation that Wiktionary itself marks as unchecked is left out.
- Dev Env AI: a new React Router project is made without a Git repository of its own. In a trial on Windows its maker stopped at that step.

## 3.101.0 (2026-12-24)

- tSearch: "how many states are in the USA" and "πολιτείες της Αμερικής" get the list of the states.
- tSearch: the overview next to a list is about the place or person of the list. When no page here is about it, there is none.
- tSearch: "why is the ocean blue" is about the colour and not about the blues, and "μιλάνε" is no longer Milan in a longer question.

## 3.100.0 (2026-12-24)

- Dev Env AI: six more projects, each with its first file, the commands that start it and its address: React Router (Remix), Fastify, Hono, Gradio, Gin and Axum. Fastify and Gradio also in the version that a request names.
- Dev Env AI understands "next 15", "nest js", "ror" and "tensor flow".
- Dev Env AI: Rails 7.0 was made and started on Ubuntu, so the warning about it is gone.
- tSearch: more everyday questions are about their subject: "is coffee bad for you", "what color is the sun", "how long does it take to get to Mars", "when was the first computer invented".

## 3.99.0 (2026-12-24)

- tSearch: a question for a how or a why is about its subject: "how do planes fly" finds the airplane and not the insect, "what causes thunder" is about thunder and not about causality.
- tSearch: "world war 1" is World War I. A plain number stands for the Roman one when a title has that and not the plain one.
- tSearch: when Wikidata is silent, the answer to when something began or ended, or when somebody was born or died, is the date that the first sentence of the page gives, with that sentence under it. In a Greek card the date is in Greek.
- tSearch: next to such a question the overview is about that person or event from the start.

## 3.98.0 (2026-12-24)

- tSearch: a search that wants a list gets one, in English and Greek: "which countries use the euro", "largest islands in Greece", "movies by Kubrick", "ποιες χώρες είναι στην ΕΕ", "πού μιλάνε ισπανικά". Wikidata is asked at that moment, the best known or the largest come first, and the card links to the question that was asked.
- Greek Events: a vigil, an artoklasia and the royal hours count as services.

## 3.97.0 (2026-12-24)

- tSearch: the answer card knows more questions, in English and Greek: how long an animal lives and what it eats, how fast it is, what something is made of or named after, where it comes from, what somebody does for a living, where they studied, which team they play for, who plays in a film, what a program is written in, where a river ends, how many floors a tower has and how many died in a war. When the best known page of a name is no film, the actors are looked up in the film of that name.
- tSearch: the capital of a state is no answer to a question for the capital of the country, and "μιλάνε" is no longer read as Milan.
- Greek Events: a memorial that a parish marks with a cross and a name ("+ Name") stays out, and so do the churches of other peoples that follow the Greek rite.

## 3.96.0 (2026-12-24)

- tSearch reads more questions for the most of something: "which planet is the smallest", "which country has the most people", "ποιος είναι ο μεγαλύτερος πλανήτης", "ποιο βουνό είναι το ψηλότερο". In Greek also with πιο and with the words in -ότερος: "ο πιο ψηλός", "η πλουσιότερη", "το πιο δημοφιλές". It knows that the largest "in the Solar System" is a planet when the sentence or the title says so, and that "among the 50 largest" is not the largest.
- tSearch: when no page answers such a question, there is no overview made of other rivers or other cities.
- tSearch: the overview next to a question for a population, a size or an age is about that place or person from the start. "The population of Greece" was about the exchange of populations of 1923.
- tSearch: "what happens when you die" is about death and not about dice.

## 3.95.0 (2026-12-24)

- Greek Events has twelve cities more: Cleveland, Pittsburgh, Hartford and New Haven, Charlotte, Miami and Fort Lauderdale, St. Louis, Dallas and Fort Worth, Denver, Salt Lake City, Phoenix, San Diego and Seattle. They have the calendar of every night and the map of places to eat, as the seventeen before them, and tSearch knows them too: "greek events in seattle".
- Greek Events leaves out more of what is private or no event: who serves on a Sunday and who hosts the coffee hour, halls booked by a client, the name of a person alone, memorials with the years, and where a priest travels. The readings and the saints of a calendar that has one for every day count as days of the church, and the next Sunday on the page of a festival is not taken for its date.
- tSearch: "largest city in Greece" finds Athens first. Patras stood there, as the largest city of Western Greece. It also reads "most populous" and "most visited", "Africa's largest country", and a nation for a country. A question for the largest or the oldest one gets no overview made of the eighth-largest.
- Dev Env AI on Windows: the plan sets up the compiler that comes with Ruby. Without it a new Rails project had no openssl and did not start, which the trial on a real Windows showed.
- Dev Env AI takes the version of Ruby on Rails from the request, from 7 on: "rails 7.2" makes the project with the newest 7.2, on each system.

## 3.94.0 (2026-12-24)

- tSearch answers where, when and how long: "where is Ithaca" with a link to the map, "when was the battle of Marathon", "when did the war end", "how long did the Peloponnesian War last". Also "who won Euro 2004", "who owns YouTube" and "who killed Julius Caesar". The answers come from Wikidata, and the same works in Greek: "πού βρίσκεται η Ιθάκη;", "πόσο διήρκεσε ο πόλεμος".
- tSearch answers questions for a number, such as "how many islands does Greece have", "how deep is the ocean" and "πόσα οστά έχει το ανθρώπινο σώμα", with the sentence of Wikipedia that has the number and names what is counted. A year does not count as a number, and a question about depth or heat wants the measure beside it.
- When Wikidata has no answer to a question, tSearch reads the pages of Wikipedia for it before it gives up.

## 3.93.0 (2026-12-24)

- tSearch answers questions with yes or no: "is Sydney the capital of Australia", "did Shakespeare write Hamlet", "is Cyprus in the EU", "was Einstein born in Germany", "is Bob Dylan still alive". The answer comes from Wikidata, with what it says instead when the answer is no. The same works in Greek: "είναι η Αθήνα πρωτεύουσα της Ελλάδας;", "ζει ο Μπομπ Ντίλαν;".
- tSearch says neither yes nor no where Wikidata cannot tell: a mountain on a border is shown with both countries, a place whose country is disputed is not judged, and the head of a state is not called a king.
- Any other question of that kind, such as "is a tomato a fruit" or "can dogs eat chocolate", gets the sentences of Wikipedia that have all its words, word for word. When no page says it, the usual results stay.
- In the AI tab "is he still alive" is read with the person that was just spoken of.

## 3.92.0 (2026-12-24)

- tSearch answers a question about two things in one sentence: "which is bigger, Crete or Cyprus", "is Plato older than Aristotle", "who lived longer", "which river is longer". The figures come from Wikidata, and the page says so when Wikidata has nothing for both, or when its dates are too rough to tell. The same works in Greek, with the answer in Greek.
- tSearch says how far two places are apart: "how far is Athens from Sparta", "πόσο απέχει η Αθήνα από τη Σπάρτη". It is the straight line, with a link to the way by road on OpenStreetMap.
- Dev Env AI: the plans for Angular and Electron bring git, as those for Rails and Phoenix do. All four call it while the project is made and stop when it is not there, which a new Windows showed.
- Dev Env AI: a new Astro project asks for its packages once more before it starts, because Astro's own installation gives up on a slow computer.
- Dev Env AI on Windows: the way back with --yes removes Elixir and Erlang without a window that waits for a click.

## 3.91.0 (2026-12-24)

- Stock Trends: a word that several companies share, such as "united", "general" or "bank of", opens the one that most funds hold, and the page names the others with a link to each. Before, the shortest name won, which was often a small company that nobody meant.
- Stock Trends: the list under the box offers the companies in the same order while you type. When nothing fits, the page names the closest tickers, and BRK alone finds Berkshire Hathaway.
- Following and Filing Search look a company up in the same way, and so do the tools that tSearch gives to Claude. They name the others too, so that Claude can ask which one is meant.
- Stock Trends and tSearch write the names of companies as people do: JPMorgan Chase, AT&T, 3M, Bank of America and United Therapeutics, no longer "Jpmorgan", "At&T", "3m", "Bank Of America Corp /De/" and "UNITED THERAPEUTICS". What a company writes in capitals itself, such as NIKE, Inc., stays.
- Greek Events: report cards, assemblies by grade, days without a uniform and class trips of a parish's day school no longer stand among the events. They count as its regular programme.
- Dev Env AI on Windows: Julia answers in the next window. Its installer leaves it off the Path, so the plan puts its folder there. The way back with --yes removes MiKTeX without a window that waits for a click.
- Dev Env AI on a Mac: after Rust was installed, the terminal did not find cargo, because Homebrew leaves it out of the Path. The plan links it now, and a Mac where that is still missing gets it with the same plan. The trial with Tauri on a real Mac found it.
- Dev Env AI on Windows: Elixir and Erlang are put into the Path, which their installers do not do. Without that the plan for Phoenix stopped at mix.
- Dev Env AI: the plans for Ruby on Rails and Phoenix bring git, because both ask for it while the project is made.
- Dev Env AI takes the version that you name for Vue, Nuxt and NestJS too: "vue 2", "nuxt 3" and "nestjs 10" get the command that makes such a project, and the page says when an old version gets no more fixes.
- Argus: "greek church near me" and "closest pharmacy" ask for a map, which Argus does not have. It searches for the rest of the words and names the page that has one, Greek events or Places.

## 3.90.0 (2026-12-24)

- Dev Env AI on Windows: Laravel, Symfony, Spring Boot and Phoenix no longer need a step by hand. The plan installs Composer the way that its makers describe, turns on the parts of PHP that Composer and Laravel need (PHP for Windows comes with all of them off), and takes Erlang and Elixir from winget.
- Dev Env AI: a new Spring Boot project runs with the Maven that it brings along, so nobody has to install one.
- Dev Env AI: a task of VS Code on Windows stopped when winget said that a tool is there already. It goes on now.
- A new project with every framework is now made and started on a real Windows too, as before on Linux and on a Mac.

## 3.89.0 (2026-12-24)

- Dev Env AI takes the version that you name for five more: TensorFlow, PyTorch, Streamlit, Express and React ("tensorflow 2.15", "react 18", "express 4"). For TensorFlow and PyTorch it also takes a Python that their packages on PyPI are made for, because with a newer one pip finds nothing to install. A PyTorch before 2.3 gets the NumPy that it was built for. Where a version cannot work, the page still says that it takes the newest.
- Dev Env AI on Ubuntu and Debian: when a project asks for a range of Python that leaves out the one of the system, such as "below 3.12", the plan now brings a fitting one with uv. Before, it took the one of the system.

## 3.88.0 (2026-12-24)

- Dev Env AI on Arch: since 3.85.0 Perl counted as missing right after it was installed, because Arch keeps its cpanm in a folder that an open terminal does not look into. The trial on a real Arch found it, and the script looks there now.
- tSearch answers who has a name day over several days: "εορτολόγιο Ιανουαρίου", "ποιος γιορτάζει το Σαββατοκύριακο", "name days next week", "τις επόμενες 10 μέρες", "επόμενη γιορτή". Before, only one day or the seven days from today worked. When nobody has one in that time, the card says so and names the next one.

## 3.87.0 (2026-12-24)

- Dev Env AI: a script for a named version could say that a missing tool is already installed. The shell answers "line 22: node: command not found" or "python3.14: command not found", and the script took the number in that message for the version. TensorFlow on a Mac never got its Python that way. Now only what the program itself prints counts.
- Dev Env AI on a Mac: the script and the tasks for VS Code no longer stop at every tool. Homebrew 6 asks before it brings more than the tool itself. The script answers yes, as it always did on Linux, says so, and holds the line to take away for those who want to be asked.

## 3.86.0 (2026-12-24)

- teddyOS understands requests in Greek: "απάντησε στα μηνύματά μου στο WhatsApp", "θέλω να δουλέψω στο filing-search", "πίτσα κοντά μου", "απόρρητο". Before, only Latin letters counted, so a Greek question found nothing, not even in your own files. Accents and the ending of a word no longer matter.
- teddyOS reads your files to the end. It looked only at the first 4,000 characters of each, as the original does. What stands further inside now comes under "Further inside your files", with its line, and opens there. It also reads more kinds of text, such as HTML, CSV, Java and subtitles. Nothing leaves the computer, as before.
- tSearch gives Claude and other assistants two more tools: who has a name day in Greece on a day or when a name celebrates, and whether the stock market in New York is open, with its next session, holidays and half days.

## 3.85.0 (2026-12-24)

- Dev Env AI on a Mac: Homebrew no longer gives `python@3.14` the name `python3`, so after the plan `python3` was still the old one of macOS. The plan now installs `python3`, the newest Python of Homebrew. A project that needs an older one, such as TensorFlow, gets `python@3.14` and makes its environment with `python3.14`.
- Dev Env AI sees when only a part of a tool is there. Ubuntu brings a Python that cannot make an environment, `apt install nodejs` leaves npm out, and some computers have a Java that runs programs but cannot compile. The script took them for installed. It now adds the rest, for Python, Node.js, Java, C++, PHP, Ruby, Perl, Haskell and Lua, and the way back does not take away what was there before. The page also knows Python's message about the missing part.
- Dev Env AI writes a range of versions as a sentence: "asks for ^20.19.0 or ^22.12.0".
- supportbot finds a little more for short questions, such as "redirect to another page", "regex for a parameter" and "virtualenv". 83 of them joined its own test. Of the short ones that were looked at while the ranking was changed, 32 of 38 now show the right page first, after 29; of 38 that were only counted it was 26 before and after. On the 45 older questions that stayed aside the right page comes first 31 times and is among the first three 38 times. They gave 30 and 36 at the first count. A page about testing now comes after the page about the thing itself, unless the question is about tests.

## 3.84.0 (2026-12-24)

- The pages know which day it is. Stock Trends took the day in London for today, so in the evening in New York it said "today" for results that are expected tomorrow. It now goes by the day in New York. Places goes by the visitor's own calendar, and so do the files that GetMyCoat saves: a night that begins on December 31 is saved under that date.
- Dev Env AI makes a project with the version of Angular or Next.js that a request names, such as "an Angular 17 app", and takes a Node.js that this Angular runs with. It says when a version gets no more security fixes.
- Dev Env AI reads "Node 20 app", "Django 4.2 project" and "MySQL 8 database" as versions. It took the number for a count, as in "3 projects".

## 3.83.0 (2026-12-24)

- tSearch says who has a name day: «ποιος γιορτάζει σήμερα», «εορτολόγιο αύριο», «τι γιορτάζουμε στις 28 Οκτωβρίου», "whose name day is it today", for a day or for a week. A new list has the saints with a fixed date that Greek Events does not have, so «πότε γιορτάζει η Ευγενία» has an answer too.
- tSearch knows the hours of the New York stock market: "is the stock market open on Christmas Eve", "what time does Wall Street close today", "stock market holidays 2027". The times are also shown on the visitor's own clock. They are worked out from the rules of the exchange, and a test compares three years with the calendar that the exchange published.
- tSearch says so when no page has the thing that a question is about. «Γιατί κόβουμε βασιλόπιτα» showed the page about Sun Yat-sen, and "how is halloumi made" the one about butter.
- tSearch no longer takes new words for slips of others. "How does wifi work" was read as "how does wife work", and matcha, paella, Kindle, Patreon and almost thirty more had the same fault.

## 3.82.0 (2026-12-24)

- tSearch answers the questions of the season. "Christmas liturgy in Astoria", "Greek Orthodox church Christmas Eve Boston" and "Epiphany Tarpon Springs" had no answer. It knows the days of the great feasts, from Christmas and Theophany to Clean Monday, Easter and Ohi Day, in both languages.
- tSearch answers for the church that a question names, such as "St. Demetrios Astoria" or «Άγιος Δημήτριος στην Αστόρια». It tells apart churches with the same name in different towns, says when a church lists nothing for these days, and links to the church itself. The churches of the part of the city that a question names come first.
- tSearch lists the cuttings of the vasilopita and the parades of a city. A service that a parish writes in Greek and in English is one line.
- Seven pages have their headings in order, for people who listen to a page. Nothing looks different.

## 3.81.0 (2026-12-24)

- tSearch answers "How do I make a website", "how to build a game" and «πώς να φτιάξω εφαρμογή για κινητό» with the ways that Dev Env AI has commands for, and a word on each. A question about anything else, such as a cake or a board game, stays with the encyclopedia.
- tSearch: "how to install Claude Code", or another program that Dev Env AI has no commands for, leads to the instructions of its maker.
- Dev Env AI has choices for a request that says only "an app".

## 3.80.0 (2026-12-24)

- Stock Trends: the search boxes over the tables know the names that people use. "Google" and "Facebook" found no trade of a House member, because the reports say Alphabet and Meta. The name of a state finds the trades of its members.
- Dev Env AI understands a request in Greek, such as «περιβάλλον για Python με Django και PostgreSQL».
- Dev Env AI has an answer for a request that names no tool. "Build a website" or "a game" came back with "No known tool in that text". The page now shows the ways to do it, says what speaks for each one, and leaves the choice to the visitor. A plan without the database that the request asks for offers the five it knows.
- Dev Env AI: "statistics in R" and "a program in C" are read, and Claude Code, XAMPP, IntelliJ IDEA, PyCharm and WSL lead to their own instructions.
- Dev Env AI: on a phone the page goes to the answer when a request names no tool. The answer stood below the form, out of sight.
- Dev Env AI: Fedora 45 has no package for RStudio and .NET 8 any more, which the real installs found. RStudio leads to its own download there, and the plan gives .NET 10 and says so.

## 3.79.0 (2026-12-24)

- Argus takes a whole sentence. "What do people say about Claude Code this month?" was searched word for word and found nothing. It now looks for "Claude Code" in the last month, "papers on sleep" asks the two sources of papers, and "Claude Code vs Cursor" looks for both. The page says what it made of the sentence, and quotes keep one as it is. It works in Greek too.
- Argus looks up a Greek subject in the Greek Wikipedia. A new subject always went to the English one.
- Filing Search finds the reports of a company by its name. "Target" went to the SEC as a ticker and came back with nothing.
- supportbot answers questions in Greek about a documentation in English, and says which English words it searched. Of 16 questions that were written after its list of words, it put the right page first for 11 and among the first three for 14. Before, a question in Greek found a page only when it had an English word in it.

## 3.78.0 (2026-12-24)

- Greek Events: the search finds a church, a feast or a kind of event in both alphabets and however a calendar writes it. "Άγιος Δημήτριος", "agios dimitrios" and "St Demetrios" bring the same events, and so do "χορός" and "dance". Until now a search in Greek found nothing in most cities, because the calendars are in English.
- GetMyCoat: a coat is found by the name as it sounds. A guest who typed "Giorgos" on the phone was not found when the desk typed "Γιώργος", and "γιωργος" without the accent did not find "Γιώργος" either.
- Places finds a spot the same way ("ταβέρνα" and "taverna"), and by its kind in both languages. The box that searches in the results of Argus takes several words in any order and no longer minds accents.
- GetMyCoat refuses a Greek, Cypriot or North American phone number with a digit too many or too few. "69712345678" became a ticket for a phone that does not exist. The desk of a venue in Spain, Cyprus or Norway can type the numbers of its country, which have fewer than ten digits, and digits in Arabic or Persian are read. The search finds a phone also by its first digits.
- 0DTE opens price files as other programs write them. Of the 17 ways of writing that were tried it read 4. Now it reads files with semicolons or tabs, dates like 20261222, 12/22/2026 or 22.12.2026, a date and a time in two columns, decimal commas, AM and PM, no names at all, and Greek names. A file that names no time zone was always read as New York time, so one in UTC gave wrong opening ranges without a word. The page now finds the zone from the hours of the days, and also whether a time is the start or the end of its bar, and says what it took. Bars outside 9:30 to 16:00 are left out. A file with one price a day says why it cannot be tested. A gamma file may be written in any of these ways too.

## 3.77.0 (2026-12-24)

- Dev Env AI has fifteen more tools: Google Cloud CLI, Azure CLI, Firebase CLI, Ansible, Julia, Haskell, Lua, Zig, RStudio, RabbitMQ, LaTeX, Neovim, Postman, Godot and the Arduino IDE. Until now it only linked to their own instructions.
- A request for Django, Flask, Laravel or Symfony with a version makes a project of that version: "Django 4.2" installs the newest 4.2 with a Python that it runs with, and the page says when that version stopped getting security fixes. Which Python or PHP a version runs with comes from endoflife.date.
- Greek news sites: 151 of the 351 sites shared the first place, because the report only says that all of them are in the top 1,000 of Greece. Among sites with the same place, the one in the higher group of the worldwide report now comes first, and the row names that group.
- 0DTE, Forward Test: when no exchange answers the page says so, instead of asking for a moment of patience.
- tSearch answers from the data of this site what used to bring only pages about the words: "greek events in Chicago this weekend", "greek restaurant in Astoria", "who owns GameStop", "nvidia insider selling", "treasury yields today", "is Python 3.9 still supported" and "how to install Docker", in English and, for events, food and installing, in Greek too. Each card says where its numbers come from and links to the app that has the rest.
- tSearch no longer makes an overview when the main word of a search is on no page. "Who owns gamestop" was answered with sentences about real estate trusts and suicide, which only share the word "own". The page now names the missing word and asks Wikipedia. The tool for assistants says the same.
- Stock Trends finds a company by the name that people use. "Google", "Facebook", "Lowe's", "P&G" and "JP Morgan" found nothing, and others led to the wrong one: "Coca-Cola", the example on the page Following, to a bottler, "Zoom" to Zoomcar, "Chase" to a packaging company and "Shell" to its foreign share. The searches of tSearch and its tool for assistants read names the same way.
- A link can bring a request to Dev Env AI: `/dev-env-ai/?ask=flask+with+postgres`.

## 3.76.0 (2026-12-24)

- Dev Env AI on a Mac: the setup script no longer takes the old Python and Ruby of macOS, or the empty `java` that only offers a download, for installed tools. In the last trial on a real Mac it said that Python and Ruby were already there, and they were 3.9 and 2.6. "Check this computer" names them as those of macOS.
- A version in a request is the version that is installed: "Python 3.12 with node 22 and java 17" gives these three, for Node.js, Python, Java, .NET, PostgreSQL, PHP and Ruby. The same holds for a version that a project names. The script looks for that version and not only for any, and where two cannot stand next to each other it says so and changes nothing. Where no package brings a version the page says that the newest one comes.
- The page names the frameworks whose version the commands do not follow, and 35 technologies that it has no commands for, each with a link to its own instructions. A request for "a web API with SQL Server" had left out the database without a word.

## 3.75.0 (2026-12-24)

- Stock Trends, Holders: a report of less than 5% says "under 5% now" and has a choice of its own. Such a report means that the holder fell below the line, and 187 of the 2,043 here are of that kind. Following says the same, and the company rankings of tSearch no longer count these holders as large ones.
- The page explains how a holder can own 100%: the percentage is of one class of share, and a founder often holds all shares of a class with more votes.
- Greek places to eat: tavernas that name another country, such as "Lebanese Taverna", are left out unless the map calls their kitchen Greek. The number on the home page counts only the places that the page shows, 1,381 and not 1,443.

## 3.74.0 (2026-12-24)

- Following and the tool `company_filings` for Claude: trades that a House member reported more than 90 days after they were made have a line of their own and carry their years. A line read "bought $53K to $445K, 25 trades, traded Aug 23 to Jul 22", and the first of these days was in 2019.
- tSearch: such trades no longer count in the company rankings. They were the only reason why 280 of 759 companies stood there under Congress. The map of owners leaves them out too.
- Stock Trends, Cycle: numbers below zero in the table of ten years have the same minus sign as everywhere else.

## 3.73.0 (2026-12-24)

- Stock Trends, Lobbying: a report that the same filer has amended since no longer stands next to its correction. Of the 821 filings here, 22 were such earlier versions. One of them had put a group second on the list with $5,338,780 for a quarter, and its amendment a week later says $538,780. The row of the amendment names the first amount, and one button shows the earlier versions.
- The same page writes a text once that stands under every issue of a report, ends it at a whole word, puts the year next to the quarter, and knows a filer who reports for itself also when the two names differ by a comma or a "The". It says what an amount covers and why some reports have none.
- Stock Trends, Insiders: a purchase of $5 million or more at a single price, in a filing that does not say how it came about, is marked "One block", also on the start page and in the brief. On December 21 $50.5 million into KNOT Offshore Partners stood second among the purchases of the week. A filing of the sellers shows that they had agreed to that price directly. The start page also says when a purchase was on a plan set earlier.
- Greek Events: "Feast of the Nativity Celebrated on Christmas Eve" and the removal of relics are services, not events.

## 3.72.0 (2026-12-24)

- Stock Trends: the headlines of the press are about the market. The index they come from finds every page that has the words "stock market" somewhere, so 60 of the 80 headlines of today were tips ("3 Key Takeaways for Long-Term Investors"), questions, praise of one share, a list of celebrities who died, or a thing that another paper had told already. They are left out.
- On each day the whole market and the economy stand before single companies, and no site has more than three headlines of a day.
- An announcement whose text only says its title again, as those of the Federal Reserve do, stands once. "U. S. stocks" and "S & P 500" are written without the gaps.

## 3.71.0 (2026-12-24)

- Stock Trends: a trade that a House member reported more than 90 days after it was made no longer counts as something that members do now. On December 22 one report brought 3,013 trades, 2,852 of them old, the first from August 2019. It was behind most of the "3,251 trades in two weeks" and moved Sentiment, Agreement and the shares that most members traded.
- Politics leaves the old trades out of the list, says how many they are and in whose report most of them stand, and shows them with one button. The brief and the start page say the same.
- Titles such as "Ms", which the index of the House puts in the middle of a name, are not shown.

## 3.70.0 (2026-12-24)

- Greek Events: a class or a meeting that repeats every week and falls on Christmas Day, New Year's Day or Thanksgiving says so on its card and tells you to ask first. A calendar repeats it on the holiday too, because nobody takes that one week out. The tool `greek_events` for Claude says the same.

## 3.69.0 (2026-12-24)

- Greek Events: lines of a parish calendar that only name the day, such as "Trypho the Martyr" or "Fasting Day", no longer stand among the church services. They were 832 of 2,977. They have a choice of their own, "Saints and feasts of the day". A great feast or the church's own stays among the services as long as its calendar gives no hour for that day, and the card then says "Hour on its site" instead of "All day".
- The calendars to subscribe to, the churches of each feast, the counts of the cities and the tool `greek_events` for Claude follow the same rule.

## 3.68.0 (2026-12-24)

- Stock Trends: an insider's sale says "Options or grant" when all of its shares had come in on the same day, from options that were exercised or units that were paid out. The same Form 4 lists both, so no footnote has to say it. Shares that the company kept for taxes are taken off first, and a sale with some shares from before keeps its old label. A plan, taxes or an offering still come first. The person still chose the day, so Sentiment counts these sales as before.
- The day page, Following and tSearch say the same.

## 3.67.0 (2026-12-24)

- Claude can ask supportbot by itself. The program `supportbot/mcp.mjs` gives it three tools: ask a documentation, read a whole page, and list the pages. It answers for FastAPI, for any public repository on GitHub, and for folders of your own that you name when you start it. The text comes word for word with its code and a link, and Claude hears when the docs may not have the answer. It opens no port, needs no key, and reads only the folders that you name.
- The page of supportbot says how to connect it and shows the exact text that Claude gets for a question.
- Corrected: a link around a name of code, such as the one to `orjson`, stood in the text of supportbot with its brackets and its address. That was so in 80 places.

## 3.66.0 (2026-12-24)

- supportbot finds more. 125 new questions were written before the ranking was changed, single words and "What is …?" among them. On the 45 that stayed aside and have an answer in the documentation, the right page comes first 30 times and is among the first three 37 times. The ranking of 3.64.0 managed 28 and 35, the first version 21 and 34. The gain on unseen questions is small. They gave 30 and 36 at the first count; three small changes came after it.
- "What is a dependency?" opens the page that says what a dependency is, not the one that uses the word most. A heading that is the question, and words that stand together as in the question, count more.
- Corrected: "cookies" and "cookie" counted as two different words; "fast" was found in every mention of FastAPI; a link in a text counted as a word about HTTPS; and Python 3.8 was read as a 3 and an 8.
- It says "I don't know" less often when the page exists: a verb such as "add" that is not on the page no longer counts against it.
- The page runs all 179 questions.

## 3.65.0 (2026-12-24)

- New: [teddyOS](https://theoko.github.io/teddyos/), a Linux desktop that was public as code only. Its Search now runs in the browser: write what you want to do, such as "work on lantern", "reply to my messages" or a question. It decides with the same rules and ranks with the same formula as the original, which a test compares on 132 questions.
- Your files: choose a folder and search its text files. They are read in a frame whose requests the browser refuses, and a button tries that lock in front of you. Nothing is changed in the folder, and the page forgets it when it is closed.
- Permissions work as in the original: built-in help, your files and the web each have a switch, and the page says which of them is a lock and which is only a switch. The web is the pages that tSearch has read, searched on your device.
- Help with replies on WhatsApp, LinkedIn and email: paste a message and take the request to the assistant that you use, or let Chrome's own model draft two replies on the device. It never sends anything.
- With this every project that the home page names, coursework aside, can be opened and used.

## 3.64.0 (2026-12-24)

- New: [supportbot](https://theoko.github.io/supportbot/), which was public as code only. Ask about FastAPI in your own words and read the part of the documentation that answers, with its code and a link. The first version needs a key and Claude for every answer; this page needs neither, and hands the question with its sources over to Claude on request.
- It finds the right page more often than the keyword search of episode 1. On 23 questions that were kept aside until the ranking was done, the right page came first 17 times instead of 13, and was among the first three 22 times instead of 16. The page runs all 54 questions in the browser and shows every one of them, also where it is wrong.
- The examples of code are part of the answers. The first version cut them off, because the documentation keeps them in files of their own.
- It says "I don't know based on the docs" when the page it found does not speak of the names and the rare words of the question, and says which words those are.
- It reads the Markdown documentation of any public repository on GitHub, or files from your device, which are not uploaded.

## 3.63.1 (2026-12-24)

- Greece news sites: 68 sites more, picked by reading the names of the most opened sites of Greece, such as ANT1, Esos, Fos ton Spor, Koini Gnomi of Syros and Sto Nisi of Lesbos. Most of their addresses do not say that they are news sites, so no rule found them.
- Five addresses of the list made by hand were not opened by anybody in two years. The same titles stand there with the address they have now, such as Open TV at tvopen.gr.
- New subjects: celebrities, education and local government.

## 3.63.0 (2026-12-24)

- New: [Greece news sites](https://theoko.github.io/greece-news-sites/), which was public as a Python script only. The news sites of Greece in the order of how often they are opened in Greece, by place and by subject, with two years of history, what went up or down in a year, and a spreadsheet to save.
- The order comes from the Chrome UX Report, which has an open license and a list for Greece alone. The script took it from pages of Similarweb and Ahrefs and from a world list. The report has groups such as "top 1,000" and no order inside them, so sites with the same numbers share a rank and the page says so.
- To the 117 sites put together by hand come those of Wikidata, and sites among the top 10,000 whose address looks like a news site, which are mostly local papers. The last ones are marked, because nobody has checked them.
- Any other address can be looked up in the report of the month.

## 3.62.0 (2026-12-24)

- New: [Filing search](https://theoko.github.io/filing-search/), which was public as a Python script only. Open a company's quarterly report, write a phrase such as "tariff refund", and read the sentences that state an amount. At a limit of 300 characters the script lost the sentence that mattered most, which has 315, so the page shows what was left out and why, the limit to try next, sentences whose amount stands in the sentence after them, and the same words in another order.
- It reads the page of a filing as SEC EDGAR has it. A table row stays one row and says what unit its numbers are in. Several filings are compared side by side and saved as a spreadsheet. Nothing is uploaded, and the example at the start is made up and says so.
- The home page and tSearch lead to it.

## 3.61.2 (2026-12-24)

- tSearch, "what happened": more than the first sentence of the page about the event is shown.
- Greek sentences are no longer cut after abbreviations such as "αρ. 4", "κ." or "δηλ.".

## 3.61.1 (2026-12-24)

- tSearch, "what happened": the answer begins with the first sentence of the page about the event, which says what it was. In Greek it began with a sentence that hung on the one before it.
- Accidents, explosions, shipwrecks and uprisings count as events, so "τι έγινε στο Τσερνόμπιλ" is answered from the page about the accident and not about the town. Of two events the one that the question names more plainly comes first.
- Greek sentences are no longer cut after an initial, such as "Γ." before a surname.

## 3.61.0 (2026-12-24)

- tSearch answers questions that begin with why, how, what happened and effects of, such as "why did the Roman Empire fall", "how do bees make honey" or "τι έγινε στη Σμύρνη το 1922". It asks Wikipedia for the pages, reads up to three of them in full and shows the sentences that say it, word for word and with a link to the place. The overview from the index stands there until then, and stays when the pages have no answer. Greek questions are answered from the Greek Wikipedia.
- A page about the causes, the effects or the event itself speaks first. Films, albums and clubs of the same name, another war with another number, myths, and sentences about the debate step back.
- In AI Mode a follow-up such as "and why did it fall" is read with the thing it is about.
- The model in Chrome writes the short answer here too. What it writes is now shown only when each statement also has its words in the sentence that it cites. Before, only names and numbers were compared.
- A question that is still being typed is not sent to Wikipedia. It waits until the typing stops for about a second.
- Sentences are no longer cut after "No. 4", "Gen." or "Prof.".

## 3.60.1 (2026-12-24)

- tSearch, how two things are related: the names in the question have to be the whole name of a page. "World war 2" was read as the page War, and is now World War II. A name that the index does not know is looked up on Wikipedia, and the chain of links is drawn when that page turns out to be in the index.
- The card no longer says that Chrome downloads its model when the model is there already.

## 3.60.0 (2026-12-24)

- tSearch answers questions about how two things are related, such as "how does the Gaza war link to World War II" or "πώς συνδέεται η Σμύρνη με την Αθήνα". It reads both pages on Wikipedia in full and shows the sentences where one names the other, word for word and with a link to the place. For two that say nothing about each other it looks for a page that joins them. The chain of links that it showed before stands below.
- Where Chrome has its own language model, that model turns the numbered sentences into one answer, on the visitor's device. It does not get sentences that pass on what somebody claims, the answer is shown only when every number and every name in it stands in the others, and the card says that it can be wrong. Without the model the sentences are the answer.
- More ways of asking are understood: relationship between, role of, effect of, influence, have to do with, lead to, and the Greek ones. A name that is not in the index is looked up on Wikipedia.
- tSearch knows the projects that are public as code: teddyOS, supportbot, the list of Greek news sites, the filter for quarterly reports, and ten older ones. The home page names the first four.
- All pages: a slow connection no longer looks like a failure. A download was cut after 7 to 20 seconds even while it was arriving, so tSearch said that its index did not answer below about 2 Mbps. Now only silence of that length counts.

## 3.59.0 (2026-12-24)

- Stock Trends, own holdings: a bull call spread, a butterfly or a put spread is no longer called a loss without a limit. Every own share and every own option covers one sold option and not two, so one put that you hold no longer limits two that you sold. The largest loss on the page is compared in the tests with 400 made-up accounts at every price.
- Greek Events, food and shops: on Christmas Day, New Year's Day, Thanksgiving, Boxing Day in Britain, and Good Friday in Canada and Australia, a place is no longer called open because an ordinary week says so. It says "Call first" with the usual hours, and such a day is not promised as the next opening. When the place wrote down hours for that day or for holidays, those count. A line above the list names the holiday, today or tomorrow.
- Greek Events reads more opening hours: hours for single dates ("Dec 25 off"), for public holidays, and hours without an end ("17:00+"), where it says when the place opened and that nobody wrote when it closes.
- Argus Places: a list for today follows the same rule on Christmas Day and New Year's Day.
- The holidays are worked out from their rules and compared with published lists. A second calculation paints every minute of twelve days for 3,000 made-up places.

## 3.58.0 (2026-12-24)

- GetMyCoat with two devices: nothing is lost any more when the Wi-Fi between them goes and comes back. Until now the later copy of a whole coat counted, so a payment taken on one device could vanish when the other one gave the coat back, and a coat that had left could hang inside again because its ticket was scanned at the other door. Now the later change of each part counts: whether it is there, the money, the hanger, the runner's list, and the rest.
- A night that was closed on one device while the other one was away has the same coats and the same money on both, also for coats that came and left at the second door. Before, a coat that had left could come back to both lists.
- A night that is closed as of an earlier moment holds only what had happened by then. What was given back or paid later belongs to the next night, once and not twice.
- A phone whose clock is behind no longer dates a coat before the night began.
- Two made-up devices play 700 nights in the tests with a connection that comes and goes, and are compared with what really happened to every coat.
- Stock Trends: what following the funds' reports and selling puts would have brought is worked out a second time in the tests, with money and shares in an account, by counting manager after manager, and by adding up every possible end of a share. The numbers on the page agree. One case that has not happened yet is put right: when nothing on a list can be bought, selling the old shares costs money too.

## 3.57.0 (2026-12-24)

- Greek Events reads the hours of services from a parish's own pages for the days on which its calendar has none. Many write "Thursday, December 24: Christmas Eve Service, 7:30 pm" on the front page and leave the calendar empty. Where the calendar gives an hour, or says that there is no service, it stays as it is. The collector now also follows links such as "Service Schedule" and "Christmas services".
- A line that writes another year ("Thursday, December 24, 2020") is no longer read as one of this year, because the days of the week fall the same way every few years.
- The collectors start again when any file changes that they use. Ten files were missing from the list, among them the rules for sales in Stock Trends. A test compares the list with what each collector brings in.
- Stock Trends: the backtest of insiders is worked out a second time in the tests, one trade and one day after the other, on made-up markets whose every price is known. It found one mistake. A purchase that was filed in the days before a share was split was taken for a ticker that belongs to another company, and left out. The backtest is worked out again on the first refresh.
- "1 trades", "1 days" and "Last 1 minutes" are written as one.

## 3.56.0 (2026-12-24)

- tSearch answers everyday sums that have words around them, in English and Greek: a loan or a mortgage ("mortgage 200k 3.5% 30 years"), savings with interest, a price with or without VAT ("124 χωρίς ΦΠΑ 24%"), a tip and a shared bill, pay by the hour or the year, the fuel of a trip, a body mass index, an age from a birthday, Roman and Greek numerals, number systems, primes and factors, averages, the area and volume of simple shapes, colours and the number of the week. All of it is worked out in the browser, and every card says what the number is based on.
- tSearch tosses a coin, rolls dice and draws a number, runs a timer that rings and a stopwatch, and knows the next full moon and the phase of the moon now.
- "sunset in Athens" gives sunrise, sunset, the hours of daylight and how much they changed since the day before, worked out for the place and on its clock, also where the sun does not rise or set at all.

## 3.55.0 (2026-12-24)

### GetMyCoat
- Things with a price of their own, such as a bag, an umbrella or the coats of the staff. The desk asks what it is and takes the right price, and the runner's list says it too. Posters that show the price list them.
- Cash or card, when the venue takes both. A wrong button can be put right without moving the money to another night.
- "Till" on the page of the night: what should be in the drawer, from the start, the cash and what somebody took out, and how much is missing or too much once it is counted. Notes and coins can be counted one by one. "All nights" and the CSV keep it.
- When a ticket is scanned after its coat has left, the desk says when it left and whether anybody scanned the ticket then. The CSV has it for every coat.
- A coat that costs nothing is no longer called unpaid.
- A second device sees the things, their prices, and cash or card. What was counted stays on the device that counted it.

### 0DTE
- "Bad runs" in the backtest: the next 20 to 250 trades drawn by luck from those of the backtest, 5,000 times. It says how deep the fall usually gets and how deep in one run of twenty, how many losses come in a row, what that means for an account, and whether the order of the backtest was lucky.

### Stock Trends
- "One year, and who traded it" says for each week how much of what insiders sold was on a plan set earlier, for taxes, to the company itself or privately to another holder. Until now every sale of the quarterly files looked like a choice of that week.
- The reasons for the largest sales were compared by hand with the filings, and two rules were wrong. "Details on request from the company" was read as a sale to the company, and an offering in which the company took a part of the shares counted as such a sale too. Shares that were paid out in cash in a takeover have a reason of their own now. They had looked like sales on the market, $1.2B in one company.
- When these rules change, the collector reads the footnotes again of the sales that they may judge in another way.

## 3.54.0 (2026-12-24)

### Stock Trends
A Form 4 has one code for "sold" as well. On 18 December the brief said that insiders sold $5.4B, and $5.05B of that was one holder that passed the shares it got in a merger on to an affiliate.
- The collector keeps how each sale came about, as `w`: on a plan set earlier, to pay taxes on shares just received, in an offering, to the company itself, privately to another holder, or on the market (`stock-trends/sales.js`). Where a filing is silent, the price is compared with the prospectuses of those days, also with what the banks leave of it.
- The brief says how much of the day's sales had which reason and lists the companies whose insiders chose to sell. Insiders has "Sales without plans and taxes", and "How" says it for each sale. So do Following, the page of a company and tSearch.
- Sentiment and Agreement leave out sales that nobody chose on that day. A sale for taxes had counted there like any other.
- Sales from before this change are read once more, only for the footnotes.

### Dev Env AI
- "Check this computer" on Windows finds Conda, R, PostgreSQL, MySQL and MongoDB also when their installer left them outside the Path. The page then shows the one command that puts them there, and the plan does not install them again.
- "Another computer with the same tools": after "Check this computer" the page makes a plan for a second computer from what the first one has, also when that one runs another system. What came with the system itself is left out.
- For two computers with the same system there are the two commands with which Homebrew, winget, apt, dnf or pacman copies everything it has installed. Nothing in them accepts a package's terms for you.

## 3.53.0 (2026-12-24)

### Argus
- "Is it growing?" compares two phrases. It draws both in papers, Hacker News and the views of their Wikipedia pages, and says which one more is written about, how many times, and since which year. A lead that could be chance is called level.
- The tool `is_it_growing` for Claude takes a second phrase, `against`.

### tSearch
- The weather of a whole country says that it is measured at a point near its middle.

## 3.52.0 (2026-12-24)

### tSearch
- Two clocks at once: "time difference between Athens and New York" says how many hours lie between two places, what time it is in both, and when in the next year the difference is another one because their clocks do not change together. "5pm Athens in New York" and "3pm GMT" turn an hour of one place into that of another, or of yours. Also in Greek, and with letters such as EST or CET.
- The time in a country with several clocks lists them all. "Time in Australia" had answered with a village of that name in Cuba, and so had its weather, which now asks which part.
- "Time in Atlantis" no longer leaves a card that looks for the place for ever.
- The first days of the seasons and the solstices, Ramadan and the feasts after it, the Jewish feasts and the Lunar New Year: "days until summer", "when is Ramadan", "πότε μπαίνει το καλοκαίρι".

## 3.51.0 (2026-12-24)

### Stock Trends
- The backtest of insiders reads the footnotes too, in the SEC's quarterly tables. Purchases that they place outside the market no longer count in it, in the test of selling puts, in the year chart of a company, or among the companies that insiders and members of the House both bought.
- Purchases in an offering or a private sale of the company have a choice of their own, "From the company itself". The page says how many purchases came about in which way, and for how many the filing is silent.
- The job for the House runs again when the purchases of insiders have changed, so that both agree.
- When three or more insiders of a company bought on one day at one price, the brief says so. That is how a plan or an offering of the company looks, also when the filings are silent.

### Greek Events
- What an earlier night wrote down is sorted by the rules of today when a site does not answer, so a mistake in the kind of an event does not stay until the site is back.
- Festive vespers and liturgies, evening prayers and the streets where a priest blesses houses are no longer shown as events. A group that meets with another helper's name in each title counts as one group.

## 3.50.0 (2026-12-23)

### Stock Trends
A Form 4 has one code for "bought". It covers a trade on the exchange and also shares that the company itself sold. On 22 December the brief said that insiders bought $191.4M, and $163.8M of that was one fund buying in an offering of the company and from two of its officers.
- The collector keeps how each purchase came about, as `w`: on the market, in an offering, directly from the company, through a plan of the company, privately from another holder, or in another class of share. It reads the footnotes at the trade itself (`stock-trends/deals.js`). Notes about who holds the shares do not count.
- Many filings say nothing. For those the prospectuses that the company filed in the days around the purchase are read too. Somebody who paid the price of the offering to the cent bought in the offering, and `q` keeps the prospectus.
- Such purchases have a part of their own in the brief and under Insiders ("Bought outside the market"). They are left out of the title, the largest purchases, the companies with several buyers, Sentiment, Agreement, Build and Puts. Following, the page of a company and tSearch still show them, with a note.
- Shares without a ticker are mostly private funds and are treated the same way.
- Purchases from before this change are read once more, only for the footnotes. The year chart of a company still counts every purchase.

### Greek Events
- Saints' days in the Greek calendar of the archdiocese, rounds of house blessings and the heading "Events Programme" are no events.

## 3.49.0 (2026-12-23)

### Greek Events
25 of the sites that answered without a single date were looked at one by one. Most show their calendar as a picture or had nothing ahead. Four had dates that the collector could not see:
- The cathedral in Tarpon Springs lists every event as one link that begins with "Jan 2" and leaves the year out. `greek-events/links.js` reads such lists. A list whose days are all far from today is taken for an old one.
- The cathedral in Atlanta shows its Teamup calendar without "https:" in front of the address, and Saint George in Downey uses the newer address of Outlook's published calendars. Both feeds are found now.
- The Assumption parish in Homer Glen moved to another site, which its old page links to.
- New: Saint Christopher in Peachtree City (Atlanta), St. Gerasimos in Leichhardt and Saint George in Rose Bay (Sydney), and the Hellenic Society (London).
- The monthly program of a church can stand behind a PDF viewer, whose link holds the address in base64.
- "6-8pm" was read as eight o'clock and "6.15pm" not at all. `greek-events/clock.js` reads hours in one place now: spans, dots, noon and midnight, "μ.μ.", and the hour when an event ends.
- "4, Friday 5 & Saturday" is no title. Two saints of Jerusalem were events because the name of the city holds the word "sale". A ball is an evening out, and the great services of Easter stay services where a dinner follows.

## 3.48.0 (2026-12-23)

### Greek Events
All titles that counted as events or as weekly activities were read, 949 and 760 of them, and the services that lack the usual words. The new rules were compared with the old ones over all 6,798 dates.
- 346 dates leave the events and are services: saints of the day ("Conon the Gardener", with or without the signs of the fasting calendar), days counted from Easter ("Renewal Monday", "2nd Friday after Pascha"), and services under names such as "3rd Salutation", "12 Passion Gospels", "Canon", "Hours" and "Μεγάλη Δευτέρα".
- 96 more are the parish's own week: "Mtg", general assemblies, coffee hours, "Happy New Year". 47 games, groups and classes with the name of a saint are no longer services.
- 15 outings that one word had hidden are events: a Christmas dance of a youth group, a glendi "(no classes)", a play that a parish presents, short courses.
- Halls and days kept for somebody, a blessing of a newborn, a graveside prayer, and entries that are only a person's name are left out. "Contact" and a volunteer's name goes from titles and texts, and so does a meeting's password after "p/w". A performer's name with nothing else goes too: the calendar does not say that it is a show.
- The Greek parade that several parishes write into their calendars is one entry with the hour that most of them give. The text says who gives another.
- A whole day with an hour in its title ("Orthros 9am Divine Liturgy 10am") begins at that hour.
- A festival whose site writes 00:00 behind plain dates keeps its last day. One was a day short.
- Texts that were escaped twice no longer show `&lt;p&gt;`.
- The Greek Theatre in Los Angeles is Greek by name only, so its concerts are gone.

## 3.47.0 (2026-12-23)

### tSearch
The answers above the results (sums, units, money and dates) were asked 481 questions one by one, and then compared with other programs: 60,000 random sums with Python's exact fractions, 4,496 conversions with pint (which has another BTU, different in the seventh digit), and 31,688 questions about days with dateutil and holidays. No answer was wrong. Before, 12 of the 263 questions that got an answer got a wrong one.
- In Greek words a point parts the thousands: "1.000 ευρώ σε δολάρια" was read as one euro, and "1.000 στρέμματα σε εκτάρια" as one stremma. "1.234,5 μέτρα σε πόδια" gave "NaN feet".
- Sums with whole numbers and fractions are exact. 2^40 lost its last digits, and 2^64 is now written out in full. 1/3 + 1/3 also says "Exactly 2/3".
- "log2(8)" gave 2.41 and is 3. "50% + 50%" is 100%. An angle without a sign for degrees is still read in radians, and the card now says so.
- "days since christmas" counted to the next Christmas, not from the last one. A question that ends with the Greek question mark got no answer.
- There is no answer below absolute zero.
- "100 hp in kw" takes the horsepower of 745.7 watts, as the word means in English. The metric one (PS, ίπποι) has its own name, and the card names the other one. The same holds for tons, gallons, pints, cups and fluid ounces.
- New for sums: √, ², ½, mod, "what percent of 80 is 20", "20% έκπτωση στα 80", "3 επί 4", "$50 + 20%", millions.
- New for units: fractions, "half a mile", two units at once ("11 stone 5", "2 hours 30 minutes"), wind in Beaufort, fuel use, cubic meters, angles, data rates, months and years.
- New for money: "πόσα ευρώ είναι 100 δολάρια", "ισοτιμία ευρώ δολαρίου", "2k usd in eur", and drachmas with 19 more currencies that the euro has replaced, at the rates fixed for good.
- New for days: "90 days from today", "days between", weekdays, "what day was 6 june 1944", the feasts that move, American holidays, name days ("πότε γιορτάζει ο Γιώργος") and when the clocks change, up to 2031.

## 3.46.0 (2026-12-23)

### tSearch
Every title was asked as a question, every Greek noun in its other cases, and thousands of titles with a slip in them.
- "Αθήνα" gave the goddess Αθηνά, "μετρό" the metre, "acid" a term about databases and "time" the magazine Time. The accent, the capitals and the English title now tell them apart. Of 9,470 titles 9,464 come first. The other six are five notes with the name of a page, and Java, which is read as the programming language.
- Greek nouns in another case follow the accent too: "του καιρού" is the weather and not Cairo, "του ουρανού" the sky and not Uranus, and "τομάτες" and "Καλαμάτας", which found nothing, find their pages. Of 6,996 forms 48 do not put the page of the noun first, before it was 126. Most of them are forms that two nouns share.
- A longer title is read as that title. "World War II and D-Day" led to the Normandy landings.
- Typing mistakes are compared with the names of all pages, by the price of each slip and by sound. Of 184 common English misspellings 176 lead to the right page, before it was 166, and of 109 Greek ones 105, before it was 89. A word that a page has is not corrected when it stands alone.
- New: Greek in Latin letters ("filosofia", "texniti noimosini", "8alassa") and words typed on the wrong keyboard ("αππλε", "auhna", "uessalon;ikh").

## 3.45.0 (2026-12-23)

### Argus
The counts, the order and the reasons were checked against what the sources really answer. "Is it growing?", the lists of people and places, the works behind a subject and the retracted papers were right. These were not:
- One paper was two results when Hacker News linked to arXiv and OpenAlex to its DOI, and so was a repository written with capitals, a Wikipedia article on its mobile address and a video on its short one. Each is now one result with both sources, and it counts for more. The title, the text and the date come from the source that has the page, not from the one where people talk about it.
- What you kept, left out or had already seen is moved to the new addresses when you open the page. Nothing is lost, and nothing old comes back as new.
- GitHub and Stack Overflow say with an unusual number that they had too many requests, and Argus called that a refusal. It now says what it is. When a source has given all that it gives away in a day, it says to try tomorrow.
- "Search all saved subjects" waits when GitHub's ten searches a minute would not be enough, and says for how long. Before, the later subjects went without GitHub.
- The eyes say in words why a source did not answer, not with a code.

## 3.44.0 (2026-12-23)

### 0DTE
Every calculation was done a second time by a program written from the rules and not from the code. The clock and the calendar of 2016 to 2030, the option prices, gamma, the expected move and the trades agree. These did not:
- The credit that a 25-point spread needs. The page took the share of a spread 0.95% wide, but 25 points on an index at 7,000 are 0.36%, and a narrow spread needs a larger share. It now says how wide each one is.
- "Drawdown" left out a loss at the very beginning, as the original does. It now counts from zero, also in "Through time".
- "Sharpe" took the days with a trade alone and called 252 of them a year, which flatters rules that trade seldom. It now covers every session, and the sweep is sorted by that.
- A candle that opens past the stop closes the trade at its open. The stop's own price was gone by then. This matters for files with holes and jumps.
- The 95% range of few trades is wider, after Student's t. With ten trades it was 13% too narrow.
- "Luck check" gives the coin's side the same gamma wall as its target.
- The page says what the times in the trade log mean, and that a wall without a gamma file is an estimate.

## 3.43.0 (2026-12-23)

### GetMyCoat
- "Taken tonight", "Paid" and the hours of the evening count only this night. A coat that stayed from an earlier night was counted again every night until somebody came for it, with its money, so the till did not agree with the page. Such a coat is still inside and on the list.
- Money belongs to the night it was paid on. A coat of yesterday that is paid today counts today, on this page, in "All nights" and on a second device.
- When nobody closed the last night, the desk and the page of the night say so. One button closes it at the moment it ended, and what happened tonight stays in tonight.

### All pages
- The numbers beside a chart always say what their line stands for. In a chart of whole numbers a line at 2.5 said "3", and a small chart could have "1" twice.

## 3.42.0 (2026-12-23)

### Argus
- Claude can search with Argus by itself. The program `argus/mcp.mjs` gives it eight tools: search, run a saved manifest, whether a subject is growing, who is behind it, what it is built on, which papers were retracted, its other names, and why a link did not come up. It needs Node.js and no key, opens no port, writes nothing and asks only the sources that the page asks. The new section "Ask from Claude" has the steps, and shows the exact text that Claude gets.
- Bluesky is asked only for posts of the chosen time. Before, a search of the last month could bring posts of any age.
- When Crossref knows only the year or the month of a paper, the result shows only that. Before, "2026" became "2026-01-01". When two sources have the same paper, the more exact date stays.

### tSearch
- The part of the program for Claude that speaks the protocol and checks the arguments stands in `assets/lib` now, so that Argus uses the same one.

## 3.41.0 (2026-12-23)

### tSearch
- The spelling correction leaves everyday English words alone. It knew only the words of its own pages, so it took "plumber" for "lumber" and "toffee" for "coffee". Of 2,575 everyday words it changed 360, and now it changes none of them. A list of 2,768 words, written for this site, stands in `tsearch/everyday.js`. The correction of 98 common misspellings is the same as before.
- When no page here has the words, the page asks Wikipedia's own search at that moment and shows up to six pages with their opening sentences. It says that it did. Greek words go to the Greek Wikipedia.

## 3.40.0 (2026-12-23)

### Greek Events
- A Liturgy whose title also says that the hall is closed afterwards counts as a service again. The Christmas Liturgy of one cathedral was hidden among the weekly activities. The Meeting of our Lord on February 2 is a feast and no longer a meeting.
- A feast that a calendar keeps from 00:00 to 23:59 stands as a whole day, and not as a service at midnight. A service without an end no longer shows its hour twice.
- When two calendars of a church name the same service at the same hour, it stands once, with the fuller title.

## 3.39.0 (2026-12-23)

### tSearch
- The ranking of companies and the answers about a company count insider trades as Stock Trends does. A block of shares that several related holders each reported was counted once for every one of them, which showed some sales at twice their size, and a price that was mistyped in a filing could put a company near the top. An assistant that asks through the server had the right numbers already.

### Stock Trends
- The brief said that most of the trades of House members were in the three shares it named. They were a small part of them. It names the shares that the most members reported now, and says that the number behind each counts members.
- Around New Year the lobbying reports of the year before are asked for too. A report belongs to the quarter it covers, so the ones for the last quarter, which are due on January 20, would have been missing.
- The backtest of the House does not stop in January when the index of the new year is not there yet.

## 3.38.0 (2026-12-23)

### Greek Events
- Seven churches more are read for their services: Saint Nicholas, Holy Cross and Saint Michael, Saints Constantine and Helen, and Saint Anthony and Saint John the Baptist in London, Saint Ioannis in Sydney, Saint Paraskevi in Melbourne, and All Saints in Toronto, which has moved to a new address.
- The reader of monthly programs understands more of the ways that churches write them: a program that stands in the page itself, hours that count to 24, Greek and English next to each other, and days that are set apart letter by letter. As before, a line counts only when its day of the week is right for its date.

## 3.37.0 (2026-12-23)

### Dev Env AI
- The plans for Windows were run on a real one, and six tools did not answer afterwards. Rust asked for its program before Windows knew where it is. R was never installed, because PowerShell has a command of its own called R. The installers of R, Conda, PostgreSQL, MySQL and MongoDB leave their programs out of the Path, so the plan puts them there and says so, and the way back takes them out again.
- The C++ build tools for Windows come with the compiler now. Before, only their installer came.
- The way back on Windows takes PHP and FFmpeg away, which winget does not find by their own names, and waits for uninstallers that go on after winget has finished. With --yes the uninstallers of Rust, PostgreSQL and the C++ build tools no longer wait for a click that nobody makes.

## 3.36.0 (2026-12-23)

### Greek Events
- Services that a church prints as a PDF for each month are read as well: Saint John and Saint Irene in Toronto, Kogarah and Belmore in Sydney, and Saint Sophia in London. A program counts only when its days of the week are right for its month, and an hour that could be of the morning or of the evening is left out.

### Dev Env AI
- All 49 plans for a Mac were run on a real one. MongoDB did not come in, because Homebrew 6 no longer trusts a package that a command does not name in full; the plan names both of its packages now, and the script says why.
- The way back forgets the note of a tool that is no longer there.

### Data
- New data is saved only after every page of the site has opened with it in Chrome. A script that throws, a missing file or an empty page keeps the last good data in place. The same check runs on every change, and also reports words such as NaN and pages wider than a phone.

## 3.35.0 (2026-12-23)

### 0DTE
- The backtest, the live session and the forward test know the holidays of the New York exchange and the days it closes at 1 PM. Such days no longer count as sessions, the page says why there is none today, and the clock counts down to the next full one.

### Data
- The daily refresh has four chances a day and not one, because GitHub starts scheduled runs hours late at times or not at all. The first one that finds data older than 14 hours collects, the others stop at once.

## 3.34.0 (2026-12-22)

### Stock Trends
- The year of a company can stand beside up to three others, or beside funds that follow the S&P 500 and the Nasdaq 100, in one chart that starts them all at zero. A table says how far each one went, its largest fall and how much it moves in a usual week. The address keeps the comparison, so it can be sent.

### Greek Events
- On a phone the events come first. A row with the next 14 days shows how many each day has and which one is a feast, and a tap shows that day alone. The filters fold behind one button.
- A dance that goes on after midnight counts for the evening on which it starts.

### Dev Env AI
- A second script takes away what the setup script installed, in the opposite order. It asks before each tool and says so when a tool was on the computer before. Projects, settings and databases stay. It runs for real on Ubuntu, Fedora and Arch in the tests of this repository; the ones for macOS and Windows have not run on such a computer yet.
- On Arch, PostgreSQL no longer counts as installed when only its client programs are there.

### tSearch
- A question about somebody finds them first: "founder of Apple", "who painted the Mona Lisa", "goddess of wisdom", "θεά της σοφίας". When a page says it clearly, the name stands above the results with that sentence and its page, also when Wikidata does not answer. Of 60 new questions that nothing was tuned with, 33 had the right page first, where 16 had before.

## 3.33.0 (2026-12-22)

### Argus
- Opens with results. The last run of each subject stays in this browser, and a subject whose results are older than half a day is searched again by itself. Someone who is reading gets a note about new results first, and the list stays where it is. This can be switched off under the subject.
- The questions about a subject, such as "Is it growing?", stand in one row over the list, and one answer is open at a time. The four that need more sources ask them only when they are pressed.
- A result carries the day it was first found. When no source answers, the earlier results stay.

### tSearch
- A question that one page answers finds that page first: "longest river in Africa", "first man on the moon", "capital of Turkey". Sentences that say what was asked count, not only the words. Of 37 new questions that nothing was tuned with, 28 now have the right page first, where 14 had before.
- A stock symbol such as NVDA shows the page of the company.

### Stock Trends
- The page of a company starts with one year of its price and the weeks in which its insiders and members of the House bought or sold it. The prices are the closing prices that the SEC prints, one a week, and end about four weeks ago.
- What this site knows about a company is there at once. The list of filings follows when the SEC answers, and when it does not, a button asks again.

### 0DTE
- When no exchange answers, the sessions that this device kept are used, with a note that says so. Without any, the home page still shows both strategies and the last gamma readings of this site, and so does the GEX page.

## 3.32.0 (2026-12-22)

### tSearch
- A search that asks for one fact gets the fact, in large letters above the results: "capital of Italy", "how old was Einstein", "με ποιες χώρες συνορεύει η Ελλάδα", "tallest mountain". The page asks Wikidata at that moment and says so. The results, the overview and the panel beside them then follow the answer, so Rome comes before Milan. When Wikidata has no answer the card goes away.

### Greek Events
- The number beside a city is what its list shows for the kind you chose. Before, New York said 907, which counted every service, while the list showed 157 events.

### Stock Trends
- The start page shows the day in six small pictures: the companies that insiders bought and sold on each of ten trading days, the largest purchases, the shares that most House members traded, what the Treasury pays now and a year ago, the S&P 500, and fear and greed. The first four come from the files of this site and stand at once. The other two come from CNN, and are left out when CNN does not answer.

### Dev Env AI
- The welcome page lists everything there is a plan for, 49 tools and 29 frameworks in eight groups. Press what you need, and a line at the bottom says what will be installed on your system.
- Typing only "Go", "R" or "C", or one of them in a list, is understood. "ASP.NET" also gives the commands for a new project.

### 0DTE
- "Stop and target" in the backtest: the same entries left at 49 pairs of stop and target, how the best pair of the first half did in the second, and how far each trade went against you and ahead before it closed.

## 3.31.0 (2026-12-22)

### tSearch
- Questions that join two subjects find the page about both: "capital of France", "how to make bread", "causes of World War I". Of the 102 questions this was tuned with, the right page came first for 52 before and comes first for 77 now, and among the first three for 88 instead of 75. "Capital of Italy" still brings Milan before Rome.
- A Greek name inside a Greek question stands for its page in any case: "πρωτεύουσα της Γαλλίας" is read as the capital of France, and finds Paris.
- The overview stays with its subject. It starts with the first sentence of the page that answers, and only takes more from pages that are linked to it.
- Your own files are also searched for the words exactly as you typed them, and not only for the English names that a Greek question is read as.
- On the map each group has the name that its own words describe, such as Mathematics, Music or Church, where it had the page with the most links, such as Genus or Techno. The names stand in the middle of their group, and the map keeps clear of the panels beside it.

### Argus
- "Something missing?": paste a link that a search should have brought. Argus looks it up and says what in your subject kept it out: the source is off, it is too old, it has a word that you leave out, or it never says your phrase, and then it offers words of its title to search for as well. One button makes each change. A link that no open source knows can be kept under a title of your own.
- A result is scored by its whole text. Before, only the first 400 characters counted, so a paper that names your subject late in its abstract was dropped without a word. The part that is shown is the one that says your phrase.

### GetMyCoat
- "Rail" beside the list of coats: every hanger as a picture, which ones are free, how long each coat has been there, and which ones somebody has to bring. Press a number to see its coat, or a free one to take a coat there.
- A coat can move to another hanger. The guest's ticket still opens it, and the desk also finds it by the number on the ticket.

## 3.30.0 (2026-12-22)

### Dev Env AI
- A new project now goes all the way to the running app. After the commands that make it, the plan says what to save first where a framework makes no page of its own (Flask, FastAPI, Express, Streamlit, plain PHP), which commands start it, and at which address it answers. The VS Code tasks do the same.
- The commands that make a project take the usual choices for you. Before, many of them stopped to ask first.
- "Real installs" makes a project with every framework in an empty Ubuntu, Fedora and Arch, as a normal user, starts it and waits for its answer.
- Fixed on the way: PHP gets its database drivers, so Laravel and WordPress start. Ubuntu gets an Elixir that Phoenix accepts. Rails and Tauri get the libraries they are built with. On Ubuntu and Arch, Rails keeps its gems in the home folder, because the system's own are not for a person to write. Arch gets the parts of .NET that a website needs. Notebooks see the packages of the project, because Jupyter is installed next to them. Phoenix begins with SQLite and needs no server, unless you name one.
- Two frameworks in one wish get a folder each, and the page says when both want the same port.
- TensorFlow has no packages for Python 3.15 yet. Where Fedora or Arch would bring that one, the plan gets Python 3.14 with uv, for this project only. The same now holds for every project that names an upper limit, and the newest Python under the limit is taken, not the oldest.
- On Windows the two dashes in a command like "npm create" are in quotes, or PowerShell would swallow them.

### Stock Trends
- Your account shows for each share how far it usually goes on the day of its results, in percent and in money, and for each option whether results are expected before it ends. A sold option that ends after them is listed under "What deserves a look" when the share went past the strike's distance on one of its last results.
- Options on companies whose shares you do not hold now count there too, with what was filed about them.
- "Results ahead" says for how many shares there are too few prices to tell the move, instead of only showing a dash.

### Greek Events
- Titles without the shorthand of a parish calendar: "--NO--Greek Dance" reads "No Greek Dance", and room letters like "--HR" are gone.

### tSearch
- 1,416 everyday subjects join the list the crawler starts from: organs, countries, inventors, food, animals and films, and the plain words that hardly any page links to, such as earth, house, summer and government. The index grows from 4,866 to 8,000 articles, and the crawler takes the pages first that are linked most.
- Greek words are found in every case and number: "νεφρού", "μέλισσες" and "της Αθήνας" lead to Kidney, Bee and Athens. The same holds in your own files.
- 82 pages that Wikipedia does not connect to a Greek one have a Greek name here. Where its Greek title is the formal word, the everyday one works too: "συκώτι", "φεγγάρι", "τένις", "λουλούδι".
- Corrections of Greek words are rarer and better. A Greek word is only corrected when it stands alone and one letter is off, it keeps its accent, and the words that are right stay as you typed them. Before, a Greek question could lose a correct word to one that looked like it.
- The list of all words now comes ready from the crawler, instead of being made anew in every browser. In a test with a slow phone (4G, a quarter of a computer's speed) the search was ready after 7 seconds instead of 10 with the larger index. When the file is missing or belongs to other pages, the browser makes the list itself as before.
- A name leads to its page also where Wikipedia adds something in brackets: "κρόνος" is Saturn, "spring" the season.
- The crawler asks about ten times a minute. Before, it asked faster and was told to wait after every ten requests.
- The self-test asks 28 more questions, 16 of them in Greek.

### 0DTE Research Lab
- When no exchange answers, for example behind a company's firewall, the page offers what still works: try again, run simulated sessions, or open your own file. Before, it only said so.

### All pages
- A page that cannot load all its parts says so and offers to try again, in Greek where the page is Greek. Before, the coat check stayed empty.

## 3.29.0 (2026-12-22)

### Stock Trends
- "Results ahead" on the insiders' page: which of the companies that insiders bought should publish results in the next 45 days, soonest first, and how far their shares went on the last ones. The days can go into your calendar.
- The page of a company says how far its share went on its last results.
- Puts and the wheel say whether results are expected before the put ends, and how often the share fell further than from here to the strike.
- The days of past results come from the SEC, which your browser asks when you open the table. The moves come from prices that the SEC publishes, the same ones the backtest uses. A day ahead is an estimate from the day a year earlier, and the page says so.

### Dev Env AI
- Fedora and Arch Linux, next to macOS, Windows and Ubuntu or Debian. Each gets its own commands, the check of the computer knows both, and a command in a pasted guide or an error is translated.
- The tools of the original that were missing: Poetry, Pipenv, Conda, Scala, sbt, Tomcat, Perl, Elixir and minikube, and the frameworks Nuxt, Astro, Ember and Phoenix. A plan for Spring Boot now fetches a project to start from.
- A project with `poetry.lock`, `Pipfile`, `environment.yml`, `mix.exs`, `build.sbt` or `cpanfile` is read as what it is.
- Five more errors are explained: a package that Fedora or Arch does not have, a locked package database, an unknown signing key and an Elixir that is too old for Phoenix.
- The page remembers the system you chose.
- On Ubuntu the plan now ends with the Node.js that is supported the longest. Ubuntu 24.04 itself has version 18, which gets no more fixes. Its Gradle is from 2018 and does not run with Java 21, so the plan links to Gradle's own site.
- The check of the computer no longer takes a number out of an error message for a version.
- .NET 8 and 9 stopped getting fixes on 2026-11-10. The plan installs .NET 10 instead, Python 3.14 and Ruby 3.4. A check now looks at every version that the page names and says when its support ends within three months.
- Every plan for Linux was installed for real on Ubuntu, Fedora and Arch, one tool after the other, and each tool was asked for its version. This happens again every time a command changes.

## 3.28.0 (2026-12-22)

### 0DTE Research Lab
- Live Session now works like the engine of the original. It follows the price while the New York session is open (Binance every 2 seconds, Coinbase with every trade) and needs no reload. If the line breaks it connects again, and meanwhile it asks for the price every 30 seconds and says so.
- "The rules, one by one": the opening range, its size, a close outside it before the cutoff, the direction and gamma, each with where it stands now.
- An open trade shows its entry, stop and target, how far the price is from each, and the profit or loss of the moment.
- "What the engine wrote": a log of every step with its time, from the first bar to the exit.
- For Bitcoin and Ether the gamma rule uses the reading of the same morning, taken before the open. Without a reading the rule is off, and the page says so.
- The last five sessions with the same rules are under it. If you turn alerts on, your browser tells you about a breakout, an entry or an exit while you look at another tab.
- The live decisions come from the same code as the backtest. A test plays 260 made-up sessions with four sets of rules bar by bar and compares every one.

### Greek Events
- "Worth going out for": the next festivals, parades, dances, concerts and shows of a city stand above its full list, which begins with everything a parish writes in its calendar. Under them are the next ones of the cities around, with the distance.
- A link to an event that was not among the first 40 of its city opened the city and not the event. Now it opens the event.
- "NYE" in a title is New Year's Eve.
- On a phone the row with your decisions fits on one line.

## 3.27.0 (2026-12-22)

### Argus
- "Is this everything?": a search reads the first results of each source. This reads on until a source has nothing more, or as far as it lets a visitor read, and then looks under the other names of the subject. It says how many results were new each time, so that you can see when more looking brings nothing. The first Argus did this for its list of places, and called it saturation.
- The other names come from Wikipedia: what the first lines of the article call the subject, and the titles that lead to the same article. You can take a name out again, write your own, or use the names in every search.
- A name can mean something else as well: "collaborative learning" is federated learning and also a way to teach a class. What is found under a name is compared with the subject's own results. When the name turns out to mean other things too, only the results that share words with the subject are taken, and the page says how many were not.
- A table says for each source how much it has, how much was read, and where it ended.
- Wikipedia no longer brings pages that have the words only in the navigation box at the bottom. For "federated learning" that was 559 of 628 pages. Each page comes with its short description. Languages with accents are asked this way only when the phrase is written with them.
- Thousands of results are put together by subject about eight times faster than before.

### All pages
- Right after a new version, a page could show new parts that did not work yet, because the browser still had some of the old files for up to ten minutes. Every script and stylesheet now has an address that changes with it.

### GetMyCoat
- The copy for a night without internet is filled from the site itself and keeps one version of each file.

### tSearch
- A PDF that was printed from a page without a title takes the name of its file, not "about:blank".

## 3.26.0 (2026-12-22)

### Stock Trends
- "Your account", under Portfolio: open the file of positions that your broker lets you download, or paste its table. The page reads the files of Fidelity, Interactive Brokers and Schwab and any other table with a symbol and a quantity. The file is read on your device and is not sent anywhere, and account numbers are dropped. Only the SEC is asked, about each company that you hold.
- "What deserves a look" first: a sold option past its strike with two weeks or less left, sold calls without the shares for them, sold puts that need more money than the cash in the file, serious filings, a share that is a quarter of the account or more, results expected within two weeks, and insiders who bought.
- A table says for each share what insiders, members of the House and five kinds of filings did with it, and its fear and greed.
- Each option in one sentence: what you must or may do, until when, and how far the price is from there. A put or call that you hold behind a sold one counts as its limit.
- Build and Following know the shares you hold.

### tSearch
- "Your files": add PDF, Word, OpenDocument, EPUB, Markdown, web pages, tables, code, a whole folder, or the bookmarks of your browser, and search them together with the pages. They are read in the page and stay in your browser, or are gone when you leave if you prefer that.
- They have their own tab with an answer from your own words, a box above the normal results, and a page for every file that shows the places where your words stand. Notes that link to each other with [[names]] show their links both ways.
- The list of pages that the first tSearch kept in JSON opens here too.
- A PDF that is locked, that holds only pictures, or whose letters cannot be told says so and is left out.

## 3.25.0 (2026-12-22)

### Dev Env AI
- "Known security holes in its packages": for a project that you open, or a public one on GitHub, the page reads the lock files and looks every package up on OSV.dev. It says which ones have known holes, the worst first, which package of yours brought each one in, which version closes them and with which command. The version to move to is looked up as well, and when it is a big step the page also names the furthest small one.
- It reads the lock files of npm, Yarn, pnpm, Bun, uv, Poetry, PDM, Pipenv, pip, Go, Cargo, Bundler, Composer, NuGet, Maven, Gradle and Dart. The first thirteen except pip wrote real lock files for the test, and the page’s commands were run with those twelve tools.
- Nothing is asked before you press the button. Then OSV.dev gets names and versions and nothing else, and the names of packages from a private registry stay on the page unless you say otherwise.
- Long commands can be scrolled with the keyboard.

### GetMyCoat
- "Plan a night": how many people the desk needs, half hour by half hour, so that nobody waits longer than you accept, how many hangers the night fills, and what happens with one person fewer. The page plays the night up to 60 times, with the times of your own earlier nights when there are three of them, and says what it assumes when there are not.

## 3.24.0 (2026-12-22)

### 0DTE
- New page "Expected Move": how far Deribit's volatility index expects Bitcoin or Ether to go until 4 PM today, and for every session of the last five years how far it expected and how far the price went, by year and for calm and wild mornings.
- The same question for whole days tells a wrong price from livelier hours: from December 2021 to December 2026 Bitcoin closed inside the expected move on 64 of 100 sessions and on 80 of 100 whole days, because the session held 48% of a day's movement in 27% of its hours. The page shows today's expected move both ways.
- Live Session draws the expected move above and below the open, and says where the last bar stands in it.
- A long download waits and goes on when the exchange stops answering for a moment. Before, it gave up and asked the next one.

### Greek Events
- The next feast has its services: every church of the city with its hours on the evening before and on the day, all of them or only the Liturgy, and one file for your calendar. The line above the events says in how many churches there is a Liturgy. The same opens under any feast that churches have in their calendars.

### Argus
- Each result says what to know before you open it: retracted, a preprint, the journal, free to read with a link to the text, a repository that is archived or has no licence, a question without an accepted answer, the discussion on Hacker News. The filter finds these words too.
- "Was anything retracted?": the retracted papers about a phrase, which a normal search leaves out without saying so, how many they are among all of them, and newer papers that still cite one.

### All pages
- The keyboard reaches a table that is wider than the screen and moves it sideways.

### tSearch
- The map no longer stops the page for about two seconds on a computer without a graphics card. There 3.23.0 let the processor imitate one. A real card gets its programs while the data is still on the way.

## 3.23.0 (2026-12-22)

### tSearch
- The graphics card draws the links and pages of the map, so it moves smoothly on a phone. It looks the same. Without a graphics card the page draws it as before.
- The map appears as soon as the links are known. The search in the text is ready a moment later.
- Claude can ask for the fear and greed of one company, what came of buying at that level, and the list of the most fearful or the greediest companies that known funds own.
- The ways to search and the examples stand in the page itself, so nothing jumps when the script arrives.

### Stock Trends
- Cycle has a new part, "What the government pays to borrow": the yields from one month to thirty years next to those of a year before, the gap between ten years and two for every month since 1990, and what unemployment and all shares did after each time the gap was below zero, next to what they did after any month.
- The yields come from the daily table of the U.S. Treasury, which is one day old, in place of a copy that was over a week behind. The first page loads about 1.4 MB less for it.

### All pages
- The first text is as quick as before 3.22.0 again. The rules of the fonts are in the head of each page, and the text no longer waits for the font files.
- Amounts of money are written faster in long tables.

## 3.22.0 (2026-12-22)

### All pages, faster on a phone
- The pages carry their own fonts (SIL Open Font License). No page asks Google for them any more, and GetMyCoat has its font without internet too.
- Each page names all of its modules in its head, so that they come together and not one after the other. `scripts/heads.mjs` writes the list and a test keeps it right.
- Room is kept for what is still loading. Text no longer jumps when it comes in Stock Trends, Greek Events, Argus and tSearch.

### tSearch
- The index is built in about half the time and in short steps, so the page answers the finger while it reads. The results are the same: 489 searches were compared with the version before.
- The small map on the first page is drawn once and turned, instead of drawn again on every frame.
- "Fear and greed" has its own answer, with or without a company, and "greed" is no longer read as "greek".

## 3.21.0 (2026-12-22)

### Stock Trends
- Sentiment has a second tab, "Fear and greed": a number from 0 to 100 for every company, as the original had it for the market portal, with its weights. On a full year of prices it gives the same result. It opens with the companies that known funds own, the most fearful first. Every other share with enough prices can be looked up.
- "Did it pay to buy fear?": every month since autumn 2022, the companies that funds owned by the reports of that time, sorted by their number, and what they did in the next one, three and six months against all of them. Companies that failed later are in it.
- The page of a company shows its number.
- Prices come from the SEC two to four weeks late, and the page says up to which day.

### tSearch
- "NVDA fear and greed", or just the ticker, shows the number on the card of the company.

### All apps
- Small grey text is darker in tSearch, Argus, Greek Events and Dev Env AI, so that it can be read (4.5 to 1 or more against the page). A test keeps it so.
- Pages have headings in order, a main area and named menus, so that a screen reader can move through them. Months in Greek Events are headings.

## 3.20.0 (2026-12-22)

### Dev Env AI
- A plan from the address of a public project on GitHub: paste it, or write "owner/name", and the page reads the list of files and then only those that say what the project needs. The plan begins with the commands that fetch the project, and its setup guide is one click away. The address of the page can be sent to somebody (`?repo=owner/name`).
- Private projects, wrong addresses and the hourly limit of GitHub each get a message that says what to do.

### GetMyCoat
- Tonight: "The rest of tonight". How many coats came and went in the last half hour, when half of them and nine in ten have usually gone, how many coats the night will probably reach, and a chart of tonight against the usual night. It is counted from the earlier nights on the device, the same weekday when there are three of them.
- The desk and that page warn when the hangers will run out at the pace of the last half hour.
- Charts: a line may end before the others do.

## 3.19.0 (2026-12-22)

### tSearch
- A second map, "who owns what", as the original drew the funds: 33 well-known funds and the members of the House on one side, the companies that at least two of them have on the other. The more owners, the larger the dot. A click lists who has a company and how much, or what a fund or member has in common with others. Funds come from their Form 13F reports, members from their transaction reports of the last twelve months.
- The way between two owners: pick one, press "Connect with…" and pick another, and the map shows the shares and funds that join them. Its address can be sent to somebody.
- Two kinds of shares of one company are one company on the map, and index funds are left out.

### Argus
- "What is it built on?": the works that papers about a phrase cite most, read from the references of a hundred of them, and newer papers that build on the same works without ever saying the phrase. A search by words cannot find those. Tools that everyone cites are marked, and each work can be kept with your results.

### Stock Trends
- Backtest: "Selling puts", the put portfolio of the original. One put on every company that insiders bought, with the strike that the Puts page would have picked that day, held to the end, over about four years. The premiums are calculated and the page says so. It also checks the odds that the Puts page shows against what happened, year by year.

## 3.18.0 (2026-12-22)

### Stock Trends
- Backtest: "House members". What came of buying every share that members of the House reported buying since December 2021, from about 2,600 reports of the Clerk, bought on the first close after the report was filed. With the time between trade and report, what they sold, and what copying each member would have brought next to what luck alone does.
- Backtest: "Both at once", the "Consensus" portfolio that the original wanted to follow: companies that insiders and members of the House bought within 90 days of each other.
- A purchase whose ticker now belongs to another company is left out, and a company that changed its name is not.

### Greek Events
- "All cities": one list of the festivals, parades, Epiphany dives, dances, concerts and shows of all 17 cities, with a button for each kind, a map with the number per city, search by city name and one calendar to subscribe to. Every event keeps the time of its own city. The same choice works inside one city.
- The days of a parish's yearly festival are read from the page or the site that it keeps for it, up to a year ahead. They count only when the page writes the year next to them.
- A parade that several parishes announce is one event that names the others.
- The saint of the day in a parish calendar, such as "Basil the Confessor", is a service and no longer an event.

## 3.17.0 (2026-12-22)

### 0DTE Research Lab
- New page "Four Rule Sets": the three strategies that this research tried first run next to the rules of the live engine, on the same days, with the same size and costs. Each one shows how often it wins, how often it would have to win to break even, how often a coin does as well, and every quarter or year on its own. The tests compare them trade by trade with the output of the Python originals.
- New tab "Verdict" in the backtest: three things that would make the idea wrong, fixed before the results. Enough trades, money left after costs, and a better average than all breakouts without a filter. A blind pick of the same number of days shows how much of the difference is luck.
- 3:30 Spread: "Priced" splits the sessions into calm, middle and wild days by the volatility index and shows whether waiting for calm days pays.
- "Use the live engine's filters" never gave a trade without a gamma file: the estimate of gamma needs a wide opening range and the cap allows only narrow ones. The GEX limit now stays off until a file is loaded, and the page says why.
- While other prices load, the open page shows the progress instead of the old results, and two pages that need the same prices share one download.

### GetMyCoat
- One ticket for all the coats of a guest. "One more coat on this ticket" keeps the phone number and the code, a scan finds every hanger, and one press gives all of them back. A ticket that was sent before the second coat came stays good.
- A list for the closing rush. While a line is waiting the camera stays on, every ticket goes on "Bring these", and the coats stand there in the order they hang, with the longest wait marked. With two devices one person scans at the door and the other reads the list next to the coats.
- The practice night has two tickets with several coats and a rush of four guests.

## 3.16.0 (2026-12-22)

### Dev Env AI
- A pasted setup guide runs inside VS Code too, as the original extension did it. Its steps become tasks that run one after the other, each in the folder where the guide has it, with the Python environment open and the settings that the guide types. Programs that keep running, such as a web server, start in terminals of their own.
- The terminal waits for you where a person has to decide or fill something in: a script that comes straight from the internet, a cluster or cloud account, a command that this page does not know, an empty line in the .env file. An .env file that is there already stays as it is.
- You tick which parts of the guide run. Tests, clean-up, deployment and other parts that not everyone needs are not ticked at first. No task deletes something by itself.
- The page reads guides more completely: "cd web && npm install" and the same command in a second folder were lost before. A README that quotes an error message is read as a guide.

### Stock Trends
- Cycle: "What the market costs". The value of all public U.S. shares against GDP in every quarter since 1952, their price against ten years of profits, and how much shares grew in the ten years after each quarter. The numbers come from the Federal Reserve's Financial Accounts, and the page says what they do not prove. It has no vote on where the cycle stands.

### Greek Events
- Montreal: the services of the Greek Orthodox Community of West Island and two celebrations of its school, read from its own pages.
- Titles that a site writes in capitals are easier to read now.

## 3.15.1 (2026-12-22)

- Argus: the lists in "Who is behind it?" start right under their headings, also when a longer one is open beside them.

## 3.15.0 (2026-12-22)

### Dev Env AI
- The plan runs inside VS Code, step by step in its own terminal, as the original extension did. The page writes the tasks and saves them straight into the project folder, without touching a file that is there. A step that is already done is skipped, the list stops at the first step that fails, and one file holds the commands for macOS, Windows and Linux.
- For a project that you open, installing its packages, its checks and its start are tasks too. Start opens each part in its own terminal, side by side.
- The page also writes down the VS Code extensions that belong to the tools, and the dev container installs them. The daily check makes sure that each one exists and is not deprecated.
- On Windows the script stopped when winget answered that a package was already there. It goes on now. The commands also name winget's own source, so the terms of the Microsoft Store no longer have to be accepted first.

### Argus
- "Who is behind it?": the people, institutions and journals with the most papers about a phrase in the last five years, and the sites whose stories Hacker News read most. A number opens what they wrote.

### Greek Events
- The same event from two sites is listed once, also when one of them writes "[FREE] 39th" in front of it. An entry that names all days of a festival goes before one that names an hour of the first.
- 00:00 in a calendar is no longer shown as an hour, except on the nights that begin at midnight.
- A last day for applications is no event, and neither is the name of the venue.
- Under the list stand links to other sites with Greek events that the page does not read, because they forbid it or collect from others themselves.

## 3.14.0 (2026-12-22)

### Home page
- One line under six of the projects says what the app holds right now: how large the search index is, the next open event and its city, what insiders filed on the last day, the newest versions of the main tools. Each line opens that page. It comes from the data the apps themselves show, and without data there is no line.

### All pages
- Right after a new version goes out, a browser can hold old files next to new ones, and then a page did not start. It now notices, fetches its files again and opens once more by itself.

### tSearch
- Comparisons find companies under their short name: "Tesla vs BMW", "Ford vs Toyota", "Chelsea vs Arsenal". When both names have another meaning, the pair that belongs together is taken, as in "Oracle vs SAP".
- The card says what else a name can mean, and one click compares that instead.

### Greek Events
- New organizers: the Anglo-Hellenic League and the Hellenic Observatory of the LSE in London, the Antipodes Festival in Melbourne and the Greek Festival of Sydney.
- The names of people who bake the altar bread or pay for a coffee hour are taken out of titles, as those of memorials already were.
- A site that writes 00:00 because it only knows the day no longer gives an event at midnight.
- A link can open a city: `greek-events/?city=chicago`. The city you picked yourself is remembered as before.

## 3.13.0 (2026-12-22)

### tSearch
- Two subjects side by side: "Greece vs Portugal", "compare coffee and tea" or "difference between gold and silver" shows both with a picture, their first sentence and the facts that Wikidata has about both, with a bar where a number can be compared. It works for any page of Wikipedia, in the AI tab too, and in Greek ("σύγκριση Ελλάδα με Κύπρο").
- When a name has several meanings, the other name decides: "Rust vs Go" is about the languages and "Mercury vs Venus" about the planets.

### 0DTE
- New page Your Turn: trade a past session candle by candle, with the date and the price hidden, the same stop, target and costs as the rules and one trade a day. Then the page shows which day it was and what the rules did. It adds up both over the sessions you played and says whether the gap is more than luck. The score stays in the browser.

### Argus
- "Is it growing?": how much was written about a phrase in each of the last ten years, out of every 100,000 papers, on Hacker News and in views of its Wikipedia page, with the last full year next to the one five years before. A change that chance could bring is not called growth.

## 3.12.0 (2026-12-22)

### Stock Trends
- New page Agreement: shares that several kinds of filings speak for at the same time, out of insiders, House members, stock pickers, well-known funds and new owners of more than 5%, with what each of them says. It says how many such shares luck alone would bring, among companies of the same size.
- The page also looks back: when insiders bought a share since 2022, did it help that stock pickers were buying it too? The past does not say so. The shares stood lower after three months and higher after twelve.
- The page of a company shows what the five kinds of filings say about it.
- The menu fits at every width again.

### GetMyCoat
- The desk can take a photo of a coat, when taking it in or later on its ticket. It shows next to the coat in every list and opens in full size, so nobody has to argue about which coat it is.
- A photo stays on the device that took it. It is made small, loses what the camera wrote into the file, is in no link, code or backup, and is erased once the coat is given back and the night is closed. A paired device sees that there is one and gets it only when somebody opens it there.

## 3.11.0 (2026-12-22)

### Stock Trends
- Holders has a new part, "If you had followed them": what came of buying the 20 shares that most stock pickers owned, had just bought, held as their largest or had just sold, each time on the first close after the reports were due, for almost five years. Next to it stand the S&P 500, small companies and simply the 20 largest companies, with the range that so few quarters leave open.
- The ten largest shares of each well-known fund, copied the same way. A fund whose report came late keeps its older list, and funds that stopped reporting are named.
- Companies that got a new number after a merger or a move count as one company, so nobody seems to have sold them.
- The parts of the Holders page no longer draw over each other when one of them loads slowly.

### Dev Env AI
- A plan now comes with files for everyone on the project: a dev container, a Compose file for the databases and, for a real project, a GitHub Actions workflow that runs the project's own checks. Versions are the ones the project asks for, that have an image and that get security fixes the longest. Seven sample projects were built and tested in real containers and workflows.
- The plan says when the folder already has one of these files.
- The daily job also reads which versions have an image.

### Argus
- Results about the same thing are folded under the best one, each with the reason, and can be left out together. What you kept stays. The reading list and the CSV say which results belong together.
- Texts from Hacker News no longer show codes such as `&#x2F;` in place of a character.
- Long lists open in steps of a hundred. Before, the results after the first 150 were not shown.

## 3.10.1 (2026-12-22)

- Greek Events: hall rentals, private parties and blessings of newborns in a parish calendar are left out, and so are the names of families that host a coffee hour.

## 3.10.0 (2026-12-22)

### Greek Events
- The collector reads the calendars of many parishes that it could not read before: the calendar widget of the Archdiocese's parish sites, calendars on Outlook, Teamup and Tockify, dates in a page's own calendar script, very large calendars, and days written out as a list, in English or Greek. In a trial run over the 17 cities the events went from 794 to 1,292.
- "Add what you found": paste a post, an email or an invitation, or choose a photo of a poster, and the form is filled in. Text and photo are read on the device. The event goes into your own list, and a link sends it to a friend, who sees that it does not come from an organizer.
- Events that were not there on your last visit to a city are marked as new, and one button shows only those.
- "Food and shops" covers all 17 cities, and leaves out places that the map lists for gyros next to falafel or kebab.
- Names of people in memorials and offerings are taken out, and calendars that a site has switched off in its page are not read.

### Stock Trends
- "Following" shows when the companies you follow are likely to publish their next results, from the same quarter a year ago, with a file for your calendar. The page of a company shows it too. In a check against the last four quarters, 98% of the estimates for 50 large companies and 89% of those for 332 companies picked at random were within a week.

## 3.9.0 (2026-12-22)

### 0DTE
- "Forward Test": the rules are frozen today and only sessions after that count. Before it starts, the page says what the backtest promises for the chosen number of trades and how often rules without any edge would pass. At that trade it says whether the promise held. Everything stays in the browser and no order is sent.

### GetMyCoat
- The guest's pages come in thirteen languages and open in the one of the guest's phone: Greek, English, German, French, Italian, Spanish, Dutch, Polish, Romanian, Turkish, Russian, Chinese and Arabic. The translations were written without a native speaker's check.
- The desk picks the language of a guest's messages, and a phone number from another country keeps its country code.
- "Poster" prints an A4 sheet or four table cards with the code that guests scan, in up to six languages. "Hanger numbers" prints numbers in three sizes with a code each, whole or in two halves, and scanning one opens that hanger at the desk.

### tSearch
- Claude can ask tSearch: `tsearch/mcp.mjs` answers over the Model Context Protocol with nine tools, for the pages and their links, public filings, Greek events and the age of the data. It runs on the visitor's computer, opens no port and needs no package.
- "Ask from Claude" shows how to connect it, runs the same tools in the page, and lists what the main collections of the site hold and when they were read.

## 3.8.0 (2026-12-22)

### Stock Trends
- "Following": press the star next to a company, or type tickers and names, and the page shows day by day what its insiders, House members, holders over 5% and the company itself filed. What came since the last visit is marked as new, also in the brief and next to the link in the menu. The list stays in the browser, and a link carries it to another device.
- News filings (8-K) say what they are about, such as results or directors, where they showed item numbers.
- The portfolio uses the last close that the SEC has published when no price is typed and that close is newer than the position. The S&P 500 is measured over the same days.
- A company is found by the shortest name that fits.

### Greek Events
- "Food and shops": Greek restaurants, bakeries, cafés, bars and shops of each city from OpenStreetMap, with "open now", distance, a map, and a button that keeps a place in Argus Places. Collected once a week.

### Dev Env AI
- "Check this computer": one command that only reads and prints version numbers. The page then says which tools are there, which are too old for the project and which get no more security fixes, and leaves out of the setup script what is already in place. End-of-support dates come from endoflife.date.
- Versions that a project asks for are read from package.json, .nvmrc, .python-version, pyproject.toml, go.mod, pom.xml, composer.json, Gemfile, .csproj and Terraform files.

## 3.7.0 (2026-12-22)

### 0DTE
- The backtest covers up to five years of five-minute candles of Bitcoin or Ether, where it had 60 days of Bitcoin. The visitor's browser downloads them from Binance (Coinbase if Binance does not answer) and keeps finished sessions on the device, with a button that deletes them.
- "Through time" shows the result of the rules year by year, and what happens when every quarter is traded with the setting that was best over the four quarters before it.
- The 3:30 spread has a price: each day's credit is calculated from Deribit's volatility index as it stood before 3:30, and set against what the spread paid back at the close.
- Position size in dollars and a range cap in percent, because a point means something else at every price.

### GetMyCoat
- "All nights" adds up every night on the device: when people come by weekday and hour, how many coats hang at once, the fastest quarter hour, how long coats stay, takings and what was left behind, with a CSV. It warns when the hangers nearly ran out. The practice night has eight made-up nights behind it to show the page.
- Up to 400 nights are kept, up from 60. Beyond the newest 60 only the summary stays, without names or notes.

### Greek Events
- Events also come from the organizers' own sites in New York, Toronto, Montreal, London, Melbourne and Sydney, among them sites that publish no calendar: the dates are read from the page itself.
- Calendars of day schools, lists of name days, menu headings and the same event under two titles are left out. Services written in short ("O & DL") or in Greek count as services.

## 3.6.0 (2026-12-22)

### tSearch
- The search box answers on its own: sums and percentages, units, currencies, the days until or between dates, Easter, the time and the weather of a town, and what a word means. It understands English and Greek. Sums, units and dates are worked out in the browser. Weather comes from Open-Meteo, rates from the European Central Bank through Frankfurter, and meanings from Wiktionary.

### Argus
- Each result can be kept or left out. Kept results stay when a source stops showing them, and left-out ones do not come back. Once there are enough choices, Argus names the words that set the two groups apart and adds one to the search when you press it.
- A table shows what each source brought over all runs, how much of it you kept, and which sources stopped answering or never found anything. A run without a connection counts against none of them.

### Stock Trends
- Every trading day has its own page: what insiders bought and sold, companies that several insiders bought within a week, House members' reports, new holders over 5% and official announcements. The same days come as an RSS and a JSON feed.
- Mistakes and repeats inside the filings no longer count. A trade that several holders of the same shares each report counts once, a price over ten times the highest of the last year is set aside (one filing named $1.7 million a share), and so are shares that one filing reports as sold and as bought at the same price. In the last 28 filing days this set aside 66 of 6,293 trades and brought the reported purchases from $110.7 billion down to $3.3 billion. The page lists the ones it left out, with links. The backtest counts repeats once and drops the same transfers.

### Fixes
- Greek Events: a link to a tab no longer opens the page scrolled past its header.
- GetMyCoat: when the camera is refused while a second device is being connected, the message is readable and the other way opens by itself.

## 3.5.0 (2026-12-22)

### GetMyCoat
- Two devices can share one list over the venue's own Wi-Fi, with no server and no account. The second device scans one code and shows another back; from then on coats taken in or given back on either one appear on the other. Names and phone numbers stay on the device that took them. Each device hands out its own hanger numbers, so they never meet.

### 0DTE
- The trade log filters by result, side, exit and weekday, with its own totals and curve, and says that a part picked after the fact proves little.
- GEX shows the price at which total gamma changes sign, a curve of gamma against price, and a history. Deribit answers only for the present moment, so the site now takes one reading a day of Bitcoin and Ether and keeps it, starting on 22 December 2026.
- A slow answer from one price source no longer replaces the results of another one picked after it.

### Greek Events
- Feast days: the next twelve months of Orthodox feasts, name days and national days, worked out from the date of Easter, each with the churches of the city that carry its name. Any of them, or the whole year, can go to your calendar. Above the events the page names the next feast.
- The list of sources shows the feast day of each church.

## 3.4.0 (2026-12-22)

### Stock Trends
- Large holders now shows what 8,700 large managers own, from the SEC's Form 13F data for the last two quarters: which shares the stock pickers bought and sold, what 36 well-known funds hold, and which funds hold each company. Investment firms file these up to 45 days after a quarter ends, and the page says so.
- The page of a company lists the known funds that own it.
- Share classes work under every spelling: BRK.B, as House members write it, now opens the company page and counts their trades, and Puts finds its prices.
- The collector goes back 30 trading days instead of five, a part on each run until it has them all.

### Dev Env AI
- Paste an error and get the reason and the commands that fix it, for 41 common errors of npm, Python, Docker, git, databases and others. For an error that is not on the list you can ask an AI model on your own computer.

### tSearch
- New tab Videos. It searches Wikimedia Commons, the PeerTube sites and collections of the Internet Archive that institutions keep, and plays the video inside the page. Nothing loads from the site of a video before you press play, except its picture.

## 3.3.0 (2026-12-22)

### Stock Trends
- New page Puts: for each company whose insiders bought, a put under what they paid. You choose the date and the risk, and the page finds the strike, its worth and the chance that it ends under it. The numbers come from how much the share moved over the last year in SEC closing prices, not from market quotes, and the page says so.
- Type the bid of your broker and the card says whether it pays more or less than last year's movement justifies.
- The Backtest job also writes how much each share moved over the last year.
- The menu fits on a laptop screen.

### 0DTE
- New tab Luck check in the backtest. It tosses a coin for the side of the same trades 5,000 times and shows how often the coin does as well as the rules.
- It also picks the best setting on the first half of the days and shows how that setting did on the second half.

### Argus
- A form for the subject: what to look for, what makes it better, what to leave out, how far back and where. It writes the manifest, and a manifest still fills the form.
- Each subject you search for is saved in your browser. One button searches all of them and lists what is new in each.
- A social post that mentions the subject no longer ranks above a paper or a page about it.
- "Copy for Claude" copies the best results as a reading list with a question on top.

### tSearch
- The weekly crawl gets an hour instead of half of one, because the last one ran out of time at 4,866 of 6,200 articles. A crawl that ends early is tried again the next day.

### Greek Events
- Correct a title, a day, an hour or a place, hide an event, or hide everything from one organizer. It stays in your browser, and you can undo it.
- Share a link that opens one event.
- Show only this weekend, the next 7 or the next 30 days.
- When an event names no place, the details show the address of its organizer.

## 3.2.0 (2026-12-22)

### tSearch
- Short forms and other names lead to the right page: `ww2`, `flu`, `gpu`, `ml`, `ΗΠΑ`, `ΑΕΠ`. Most come from the other spellings that Wikipedia lists for each page. The page says how it read the word, and the words as typed are one click away.
- Everyday subjects joined the index: health, music, food, sports, cities, countries, animals, companies and Greek places.
- "What is a black hole" and "black holes" open with the page Black hole.
- New self-test page: 61 searches run in your browser against the live index, misses included, and a look at how the score of any search adds up.
- The page builds its index about 40% faster.

### GetMyCoat
- A practice night with made-up guests: send someone to the desk, take and give back coats, find one without a ticket, remind a guest, close the night. It has its own place in the tab, so the venue's coats are never touched, and it sends nothing.

### Dev Env AI
- Reads a whole setup guide, pasted or opened as a file: the tools for your own system, the versions it asks for, the commands in order, the settings to fill in, the ports and the people to ask. Commands that delete, switch a protection off or run a downloaded script are held back, and values that look like real secrets are left out.

### Stock Trends
- Headlines read normally again: "The Tug-of-War", "NASDAQ-100", "$1.1B" instead of the spaces that the news index puts around punctuation.

## 3.1.0 (2026-12-22)

- Stock Trends has a Backtest page: five years of insider purchases from SEC data sets against closing prices the SEC publishes, next to the S&P 500 and small companies. A new daily job collects it and does nothing while the SEC has no new file.
- Argus has a Places page: your own spots per city with photo, vibes, notes and opening hours, an "open then" filter, a map, ideas from Wikipedia, a check that a place still exists, and lists that travel inside a link. Spots stay in the browser.
- New tests: `tests/backtest.test.mjs`, `tests/places.test.mjs`.

## 3.0.0 (2026-12-22)

- tSearch has its original look again: the teddy home page, results with a cited overview and a knowledge panel, AI, images, news, forums, finance, projects and maps, in light and dark.
- The map is a page of its own again. It draws every page, names its clusters, shows a page alone with its neighbours and finds the path between any two.
- tSearch includes the notes of the original library, and its crawler first reads the articles those notes point to.
- Questions such as "how are Plato and Aristotle connected" are answered with the chain of links between the two pages.
- A search leaves out pages that have only the common half of the question, such as the Black Sea for "black holes".
- The news tab shows links shared on Hacker News at once, while the slower GDELT archive answers.
- Company rankings are back, counted from the public filings on this site.
- Stock Trends has its original "Super Intelligence" look and pages again: start, brief, cycle, news, sentiment, build and portfolio, next to insiders, politics, options, company, holders, contracts and lobbying.
- The brief and the cycle page read the market live in the visitor's browser: Fear & Greed and the S&P 500 from CNN, yields, jobs, prices, futures positions and crypto. Eight fixed rules vote on the mood, and each rule is printed on the page. A source that fails is named, and its rule does not vote.
- Build and Portfolio keep their positions in the browser. Prices of today are typed in, because no free source lets a page without a server read stock prices.
- GetMyCoat has its original look again: the landing page with the phone, the dashboard with its table, the QR page with the four steps, and the ticket. It can now write the "you forgot your coat" message of the original, for the venue to send, and it has a dark theme for the night.
- 0DTE Research Lab has its original dashboard again: the sidebar, the status line, the two strategies side by side, session outcomes, equity curve, trade log, sweep and chart. The 3:30 page has its distribution, weekday and expectancy tabs back, and the GEX page shows live gamma by strike and by expiry.
- Greek Community Events has the look of the original Argus radar again: cities as tabs, months and weeks, details under each event, and a plan of what you go to, may go to or skip. The plan stays in the browser and downloads as a calendar file.
- Argus shares that look. Each source is an eye that opens while it searches.
- Dev Env AI looks like the editor its original extension runs in, with the command palette, the output channel, the terminal and the script in a tab.
- The daily run also collects announcements of the Fed, the SEC, the CFTC, the BEA, the EIA and the ECB, and headlines.

## 2.0.0 (2026-12-22)

- Every project on the home page opens a working app at its own address: tSearch, Argus, Greek Community Events, Stock Trends, 0DTE Research Lab, GetMyCoat and Dev Env AI.
- A daily GitHub Actions run collects public filings, community events and the search index into `data/`.
- Greek Community Events tells events from church services and weekly classes. It leaves out family occasions, phone numbers, emails and online meeting links.
- tSearch reads 2,600 Wikipedia pages, shared evenly between its starting topics, with one request for every twenty pages.
- Unit tests run on every push.
- The tSearch link points to the app on this site. teddysearch.com did not answer (error 521) when it was checked on 2026-12-22.

## 1.1.0 (2026-11-26)

- Home page redesigned around a graph of the projects and what they are built with.
