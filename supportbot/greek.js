// A question in Greek about a documentation in English: the words of software in English, so that the search has something to find. No DOM and no network.
import { plain } from '../assets/lib/alike.js';

/** Beginnings of Greek words without accents, and what documentation says for them. "=" stands for the whole word, "+" joins words that belong together, and nothing after the colon drops a small word. */
const WORDS = `
βαση+δεδομεν βασεισ+δεδομεν: database
μεταβλητ+περιβαλλοντ: environment variable
εικονικ+περιβαλλον: virtual environment
κωδικ+καταστασ: status code
κωδικ+προσβασ: password
κωδικ+σφαλματ: error code
ονομ+χρηστ: username
πραγματικ+χρον: realtime
προεπιλεγμεν+τιμ: default value
σελιδ+σφαλματ: error page
κεφαλιδ επικεφαλιδ: header
ανεβα ανεβασ αναφορτ: upload
κατεβα κατεβασ: download
αρχει: file
φακελ: folder
εικον φωτογραφ: image
βιντεο: video
φορμ: form
κωδικα: code
κωδικ συνθηματικ: password
τρεχοντ τρεχουσ: current
δυο: two
τρια τρεισ: three
χρηστ: user
συνδε: connect
συνδεθ συνδεσ εισοδ λογκιν: login
αποσυνδε: logout
αυθεντικοποι ταυτοποι πιστοποι: authentication
εξουσιοδοτ δικαιωμ αδει: permission
ασφαλ: security
διακριτικ τοκεν: token
βασ: database
πινακ λιστ: list
πεδι: field
τιμ: value
παραμετρ: parameter
ορισμ: argument
ερωτημ: query
διαδρομ μονοπατ: path
διευθυνσ: address
σωμα: body
αιτημ αιτησ: request
απαντησ απαντησε αποκρισ: response
επιστρ: return
στελν στειλ αποστολ: send
λαμβαν παρ παιρν δεχ: receive
διαβα: read
γραφ γραψ: write
αποθηκευ: save
διαγραφ διαγραψ σβην σβησ: delete
ενημερων ενημερωσ αλλα τροποποι: update
προσθε προσθετ βαλ βαζ: add
αφαιρ βγαλ βγαζ: remove
δημιουργ φτιαχν φτιαξ κανω=δεν: create
εμφανι δειχν δειξ: show
κρυβ κρυψ αποκρυ: hide
ελεγχ επικυρ εγκυρ: validate
περιορι οριο ορια: limit
μηκοσ μηκου: length
χαρακτηρ: character
αριθμ: number
μεγαλυτερ: greater
μικροτερ: less
μηδεν: zero
κειμεν συμβολοσειρ: string
προαιρετικ: optional
υποχρεωτικ απαιτουμεν: required
προεπιλ: default
σφαλμ λαθ: error
εξαιρεσ: exception
χειρι: handle
αποσφαλματ ντιμπαγκ: debug
καταγραφ: logging
δοκιμ τεστ: test
τρεχ τρεξ εκτελ: run
ξεκιν εκκιν: start
σταματ τερματ κλειν κλεισ: shutdown
επανεκκιν: restart
επαναφορτ ξαναφορτ: reload
διακομιστ σερβερ εξυπηρετητ: server
πελατ: client
παραγωγ: production
αναπτυ: deployment
δημοσιευ: deploy
κοντεινερ ντοκερ: docker
διεργασι: process
νημα νηματ: thread
παρασκηνι: background
εργασι: task
ασυγχρον: async
συγχρον: sync
ταχυτητ γρηγορ επιδοσ: performance
ρυθμι παραμετροποι: settings
περιβαλλον: environment
μεταβλητ: variable
εγκαθιστ εγκαταστ: install
εκδοσ: version
βιβλιοθηκ: library
πακετ: package
εξαρτησ: dependency
ενδιαμεσ: middleware
δρομολογ: router
τελικ+σημει: endpoint
ανακατευθυν: redirect
προτυπ: template
στατικ: static
μοντελ: model
σχημ: schema
κλασ: class
συναρτησ: function
τυπ: type
τεκμηριωσ εγγραφ: docs
παραδειγμ: example
τιτλ: title
περιγραφ: description
ετικετ: tag
μεταφρ: translate
σελιδοποι: pagination
ταξινομ: sort
φιλτρ: filter
αναζητ: search
διαφορ συγκρισ συγκριν: difference
εναλλακτικ: alternative
μεγαλ: big
πολλ πολλαπλ περισσοτερ: multiple
κρυφ μυστικ: secret
κλειδ: key
θυρ πορτ: port
τομε ντομειν: domain
πιστοποιητικ: certificate
ηλεκτρονικ+ταχυδρομει μειλ ημειλ: email
ειδοποι: notification
ροη ροησ: stream
συνεδρι: session
κρυφη+μνημ: cache
μνημ: memory
ωρ ημερομηνι: date
αναλυτικ: analytics
απενεργοποι: disable
ενεργοποι: enable
καλει κλησ: call
κουμπ: button
χρωμ: color
σκοτειν: dark
θεμα: theme
οργανων δομη δομ: structure
χωρι σπα: split
εφαρμογ: app
ιστοσελιδ σελιδ: page
μηνυμ: message
συνημμεν: attachment
κεν: empty
αντιγραφ: copy
συμβαν γεγονοτ: event
κατηγορ: category
νεο νεα: new
σερβιρ: serve
ανοιγ ανοιξ: open
μεγεθ: size
κοστιζ κοστ τιμολογ: cost
παραλληλ ταυτοχρον: concurrency
χρον: time
γλωσσ: language
προστατε: protect
ομαδοποι ομαδ: group
επεκτασ: extension
αρχικ: initial
=πωσ =τι =ποιοσ =ποια =ποιο =ποιοι =ποιεσ =που =ποτε =γιατι =ποσο =ποσα =ποσεσ =ποσουσ =να =θα =δεν =μη =μην =και =η =ο =το =τα =οι =τη =την =τησ =τον =του =των =τουσ =τισ =στο =στη =στην =στον =στα =στισ =στουσ =για =με =σε =απο =ωσ =αν =οταν =ενα =εναν =μια =μιασ =ενοσ =μου =σου =μασ =σασ =ειναι =εχω =εχει =εχουν =υπαρχει =υπαρχουν =μπορω =μπορει =μπορουμε =πρεπει =θελω =θελει =κανω =κανει =κανουμε =κατι =καποιο =καποιον =καποια =μεσα =εξω =πριν =μετα =οπωσ =αυτο =αυτη =αυτα =λεει =σημαινει =χρησιμοποιω =χρησιμοποιησω =χρησιμοποιουμε =γινεται =γινει =ορισω =οριζω =πανω =κατω =μονο =ολα =ολεσ =ολουσ =ολοι =καθε =ανα =η =ή =κι =ενω =οσο =περιπου =ακριβωσ =οτι =πωσ =ενασ =μερικα =μερικεσ =μερικουσ =λιγο =πολυ =καλυτερα =καλυτερο =τροποσ =τροπο =αλλο =αλλη =αλλα =περνα =περναω =περασω =βλεπω =δω =παω =μπει =ξερω:`.trim().split('\n').map(l => { const at = l.indexOf(':'); return [l.slice(0, at).split(' ').map(k => k.split('+')), l.slice(at + 1).trim()]; });
// The longest beginning wins: "κωδικ+καταστασ" before "κωδικ", and "αποσυνδε" is not "συνδε".
const KEYS = WORDS.flatMap(([keys, en]) => keys.map(k => [k, en])).sort((a, b) => b[0].length - a[0].length || b[0].join('').length - a[0].join('').length);
const fit = (w, k) => (k[0] === '=' ? w === k.slice(1) : w.startsWith(k));

/** Is this documentation in Greek itself? Then a Greek question needs no other words. `df` counts in how many sections a word stands. */
export const inGreek = df => { let n = 0; for (const w of df.keys()) if (/\p{Script=Greek}{3}/u.test(w) && ++n > 40) return true; return n > df.size / 3; };
/** The question with its Greek words in English, or null when it has none. Words that the table does not know stay as they are, so that the page can say that it missed them. */
export function inEnglish(question) {
  if (!/\p{Script=Greek}{2}/u.test(question)) return null; const what = /^\W*τι (?:ειναι|σημαινει|εννοει) /u.test(plain(question)), all = question.match(/[\p{L}\p{N}_.+#-]*[\p{L}\p{N}_+#]/gu) || [], bare = all.map(plain), out = [];
  for (let i = 0; i < all.length;) { if (!/\p{Script=Greek}/u.test(all[i])) { out.push(all[i++]); continue; } const hit = KEYS.find(([k]) => k.every((p, j) => bare[i + j] && fit(bare[i + j], p))); if (!hit) { out.push(all[i++]); continue; } if (hit[1] && out.at(-1) !== hit[1]) out.push(hit[1]); i += hit[0].length; } return (what && out.length ? 'what is ' : '') + out.join(' ');
}
