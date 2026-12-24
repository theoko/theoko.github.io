// What a parish writes in its calendar for its own people, in words that the other lists do not have. The patterns are for titles in lower case without accents.

/** The parish's own business, also when the title names a retreat, a tour or a sale: “Clergy Family Retreat”, “Tsoureki pick up”, “Final Day for Donations”. */
export const OWN = /\bclergy (?:assembl|brotherhood|famil)|\b(?:parish council|board) retreat\b|\b(?:final|last) day (?:for|to(?! (?:see|visit|enjoy)\b))\b|\b(?:final|last) day of (?:[\w-]+ ){0,2}(?:school|education|class(?:es)?|lessons)\b|\bcatechism class\b|\bconference room\b|\bpick.?up\b|\bsale distribution\b|\bresumes?\W*$|\b(?:spring|fall|autumn|winter|school|class|k-\d+) (?:pics?|pictures?|photos?)\W*$/;
/** Groups that meet, and days that only have a name: “Young Adult Ministry”, “Men’s Club 6pm”, “Stewardship Sunday”. A meal or a sale of theirs is an outing and is found before this. */
export const CLUBS = /^\W*(?:[\p{L}’']+ ){1,4}ministry\W*$|\bhome.?school|^\W*seniors @|\b(?:men|women|ladies|seniors?)[’']?s?[’']? club\b|^\W*(?:stewardship|super ?bowl) sunday\W*$|^\W*golden circle|^\W*faith time\W*$|\bhope group\W*$|^\W*daughters of penelope(?:\W*[a-z]{2})?\W*$|^\W*president[’']?s?[’']? day\W*$|\bmah.?jong/u;
/** Sundays before Lent and after Easter that go by their Gospel, and saints with a stop behind every letter: “Paralytic (Cathedral)”, “S.S. Constantine and Helen”. */
export const GOSPEL = /^\W*(?:sunday of )?(?:the )?(?:prodigal son|myrrh.?bear(?:ers|ing women)|paralytic|samaritan woman|blind man|publican (?:and|&) (?:the )?pharisee)\W*(?:\([^)]*\)\W*)?$|^\W*s\. ?s\. \p{L}+/u;
/** “Church event” tells a guest nothing. */
export const EMPTY = /^\W*(?:the )?(?:church|parish|library|hall|community)\W+events?\W*$/;
/** The name day of a priest is kept at his table, like a birthday. */
export const NAME_DAY = /\b(?:fr|father|pres|presvytera|deacon|dn)\b.{1,40}\bname ?day\b/;
/** “Multi purpose room SECURITY”: the last words, in capitals, are for whoever opens the building. */
export const forGuests = place => String(place || '').replace(/(?:^|\s+)(?:NO COFFEE\s+)?SECURITY\W*$/, '');
