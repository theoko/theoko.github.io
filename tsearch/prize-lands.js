// The countries that a question about a prize can name, in English and Greek, and what Wikidata calls them as citizenships, with the states that came before them.
const L = '\\p{L}*';
export const LANDS = {
  Greece: { en: 'Greece', el: 'την Ελλάδα', words: `greeks?|greece|hellenic|ελλην(?:εσ|ασ|ιδα|ιδεσ|ων|ικ${L})|ελλαδα|ελλαδασ`, as: ['Greece', 'Kingdom of Greece'] },
  Cyprus: { en: 'Cyprus', el: 'την Κύπρο', words: `cypriots?|cyprus|κυπρι${L}|κυπρο|κυπρου|κυπροσ`, as: ['Cyprus'] },
  US: { en: 'the United States', el: 'τις ΗΠΑ', words: `usa?|u\\.s\\.(?:a\\.?)?|united states(?: of america)?|americans?|america|ηπα|αμερικ${L}|ηνωμεν(?:εσ|ων) πολιτει(?:εσ|ων)(?: τησ αμερικησ)?`, as: ['United States'] },
  UK: { en: 'the United Kingdom', el: 'το Ηνωμένο Βασίλειο', words: `uk|u\\.k\\.?|united kingdom|(?:great )?britain|british|england|english|βρεταν${L}|αγγλ${L}|ηνωμενο(?:υ)? βασιλειο(?:υ)?`, as: ['United Kingdom', 'United Kingdom of Great Britain and Ireland'] },
  Germany: { en: 'Germany', el: 'τη Γερμανία', words: `germans?|germany|γερμαν${L}`, as: ['Germany', 'German Empire', 'German Reich', 'Weimar Republic', 'Nazi Germany', 'West Germany', 'East Germany', 'allied-occupied Germany', 'Kingdom of Prussia', 'Kingdom of Bavaria', 'Kingdom of Württemberg', 'Kingdom of Hanover', 'Electorate of Hesse'] },
  France: { en: 'France', el: 'τη Γαλλία', words: `french|france|γαλλ${L}`, as: ['France'] },
  Italy: { en: 'Italy', el: 'την Ιταλία', words: `italians?|italy|ιταλ${L}`, as: ['Italy', 'Kingdom of Italy', 'Kingdom of Sardinia'] },
  Spain: { en: 'Spain', el: 'την Ισπανία', words: `spanish|spain|spaniards?|ισπαν${L}`, as: ['Spain', 'Second Spanish Republic'] },
  Portugal: { en: 'Portugal', el: 'την Πορτογαλία', words: `portuguese|portugal|πορτογαλ${L}`, as: ['Portugal', 'Kingdom of Portugal'] },
  Sweden: { en: 'Sweden', el: 'τη Σουηδία', words: `swedish|sweden|swedes?|σουηδ${L}`, as: ['Sweden'] },
  Norway: { en: 'Norway', el: 'τη Νορβηγία', words: `norwegians?|norway|νορβηγ${L}`, as: ['Norway'] },
  Denmark: { en: 'Denmark', el: 'τη Δανία', words: `danish|denmark|danes?|δαν(?:ια|ιασ|οσ|οι|ων|εζα|εζεσ|ικ${L})`, as: ['Denmark', 'Kingdom of Denmark'] },
  Finland: { en: 'Finland', el: 'τη Φινλανδία', words: `finnish|finland|finns?|φινλανδ${L}`, as: ['Finland', 'Grand Duchy of Finland'] },
  Netherlands: { en: 'the Netherlands', el: 'την Ολλανδία', words: `dutch|netherlands|holland|ολλανδ${L}`, as: ['Netherlands', 'Kingdom of the Netherlands'] },
  Belgium: { en: 'Belgium', el: 'το Βέλγιο', words: `belgians?|belgium|βελγ${L}`, as: ['Belgium'] },
  Switzerland: { en: 'Switzerland', el: 'την Ελβετία', words: `swiss|switzerland|ελβετ${L}`, as: ['Switzerland'] },
  Austria: { en: 'Austria', el: 'την Αυστρία', words: `austrians?|austria|αυστρι${L}`, as: ['Austria', 'Cisleithania', 'Austria–Hungary', 'Austrian Empire'] },
  Hungary: { en: 'Hungary', el: 'την Ουγγαρία', words: `hungarians?|hungary|ουγγ(?:α)?ρ${L}`, as: ['Hungary', 'Kingdom of Hungary'] },
  Poland: { en: 'Poland', el: 'την Πολωνία', words: `polish|poland|poles?|πολων${L}`, as: ['Poland', 'Second Polish Republic'] },
  Ireland: { en: 'Ireland', el: 'την Ιρλανδία', words: `irish|ireland|ιρλανδ${L}`, as: ['Ireland', 'Republic of Ireland', 'Irish Free State'] },
  Russia: { en: 'Russia and the Soviet Union', el: 'τη Ρωσία και τη Σοβιετική Ένωση', words: `russians?|russia|soviets?|soviet union|ussr|ρωσ${L}|σοβιετικ${L}(?: ενωσ${L})?|εσσδ`, as: ['Russia', 'Russian Empire', 'Soviet Union', 'Russian Socialist Federative Soviet Republic'] },
  Ukraine: { en: 'Ukraine', el: 'την Ουκρανία', words: `ukrainians?|ukraine|ουκραν${L}`, as: ['Ukraine'] },
  Turkey: { en: 'Turkey', el: 'την Τουρκία', words: `turkish|turkey|türkiye|turks?|τουρκ${L}`, as: ['Turkey'] },
  Romania: { en: 'Romania', el: 'τη Ρουμανία', words: `romanians?|romania|ρουμαν${L}`, as: ['Romania', 'Kingdom of Romania'] },
  Bulgaria: { en: 'Bulgaria', el: 'τη Βουλγαρία', words: `bulgarians?|bulgaria|βουλγαρ${L}`, as: ['Bulgaria'] },
  Albania: { en: 'Albania', el: 'την Αλβανία', words: `albanians?|albania|αλβαν${L}`, as: ['Albania'] },
  Israel: { en: 'Israel', el: 'το Ισραήλ', words: `israelis?|israel|ισραηλ${L}`, as: ['Israel'] },
  Egypt: { en: 'Egypt', el: 'την Αίγυπτο', words: `egyptians?|egypt|αιγυπτ${L}`, as: ['Egypt', 'Kingdom of Egypt', 'Republic of Egypt', 'Sultanate of Egypt', 'Khedivate of Egypt', 'United Arab Republic'] },
  Iran: { en: 'Iran', el: 'το Ιράν', words: `iranians?|iran|persians?|ιραν${L}`, as: ['Iran', 'Pahlavi Iran'] },
  India: { en: 'India', el: 'την Ινδία', words: `indians?|india|ινδ(?:ια|ιασ|οσ|οι|η|ων|ικ${L})`, as: ['India', 'British Raj', 'Dominion of India'] },
  Pakistan: { en: 'Pakistan', el: 'το Πακιστάν', words: `pakistanis?|pakistan|πακισταν${L}`, as: ['Pakistan'] },
  China: { en: 'China', el: 'την Κίνα', words: `chinese|china|κιν(?:α|ασ|εζ${L})`, as: ["People's Republic of China", 'Republic of China', 'China'] },
  Japan: { en: 'Japan', el: 'την Ιαπωνία', words: `japanese|japan|ιαπων${L}`, as: ['Japan', 'Empire of Japan'] },
  Korea: { en: 'South Korea', el: 'τη Νότια Κορέα', words: `(?:south )?koreans?|(?:south )?korea|(?:νοτι${L} )?κορε(?:α|ασ|ατ${L})|νοτιοκορεατ${L}`, as: ['South Korea'] },
  Australia: { en: 'Australia', el: 'την Αυστραλία', words: `australians?|australia|αυστραλ${L}`, as: ['Australia'] },
  'New Zealand': { en: 'New Zealand', el: 'τη Νέα Ζηλανδία', words: `new zealand(?:ers?)?|(?:νεα |νεασ )ζηλανδι${L}|νεοζηλανδ${L}`, as: ['New Zealand', 'Dominion of New Zealand'] },
  Canada: { en: 'Canada', el: 'τον Καναδά', words: `canadians?|canada|καναδ${L}`, as: ['Canada'] },
  Mexico: { en: 'Mexico', el: 'το Μεξικό', words: `mexicans?|mexico|μεξικ${L}`, as: ['Mexico'] },
  Argentina: { en: 'Argentina', el: 'την Αργεντινή', words: `argentin(?:a|ian|ians|e)|αργεντιν${L}`, as: ['Argentina'] },
  Brazil: { en: 'Brazil', el: 'τη Βραζιλία', words: `brazilians?|brazil|βραζιλ${L}`, as: ['Brazil'] },
  Chile: { en: 'Chile', el: 'τη Χιλή', words: `chileans?|chile|χιλ(?:η|ησ|ιαν${L})`, as: ['Chile'] },
  Colombia: { en: 'Colombia', el: 'την Κολομβία', words: `colombians?|colombia|κολομβι${L}`, as: ['Colombia'] },
  'South Africa': { en: 'South Africa', el: 'τη Νότια Αφρική', words: `south africans?|south africa|νοτι(?:α|ασ) αφρικ${L}|νοτιοαφρικαν${L}`, as: ['South Africa'] },
};
const READ = Object.entries(LANDS).map(([id, l]) => [id, new RegExp(`^(?:the )?(?:${l.words})$`, 'u')]);
/** The country that some words name, without accents and in small letters: a key of LANDS, or ''. */
export const land = text => READ.find(([, re]) => re.test(text))?.[0] || '';
/** Whether citizenships, "Greece|France", hold this country. */
export const from = (id, lands) => String(lands || '').split('|').some(x => LANDS[id].as.includes(x));
/** A Greek name without its article and as a subject: "την Κύπρο" becomes "Κύπρος". */
export const plain = el => el.replace(/(^| )(?:την?|τον|το|τις) /g, '$1').replace(/^(?:Κύπρο|Αίγυπτο|Καναδά)$/, '$&ς');
