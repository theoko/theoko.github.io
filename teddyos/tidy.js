// "Sort my downloads into folders", "rename my photos by date", "move all PDFs to Papers": which file would go where, and the lines that do it. Nothing is moved from here: the page only reads, so it writes a script that somebody can look at and run, with its way back. Rules only, in English and Greek. No network and no DOM.
import { dayOf } from '../assets/lib/day.js';
import { PACKED, SETUP } from './chores.js';
import { dayIn } from './photo.js';
import { PICTURES, SOUNDS, VIDEOS, ending } from './shelf.js';

export const fold = s => /^[ -~]*$/.test(s) ? s.toLowerCase() : [...s].map(c => { const x = c.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ'); return x.length === c.length ? x : c; }).join('');
const POLITE = /^(?:(?:please|can you|could you|would you|will you|help me(?: to)?|i(?: would|'d)? (?:want|need|like) to|how (?:do|can|should) i|let'?s|teddy(?:os)?|μπορεισ να(?: μου)?|θα ηθελα να|θελω να(?: μου)?|πωσ (?:να|μπορω να|θα)|βοηθησε με να|σε παρακαλω|παρακαλω|να) )+/, AFTER = /(?: (?:please|for me|now|παρακαλω|σε παρακαλω|για μενα|τωρα))+$/;
const FOLDERS = '(?:(?:different |separate |their own |own |sub ?|new |ξεχωριστουσ |δικουσ τουσ |υπο)?(?:folders?|directories|φακελουσ|φακελο))', BY = '(?:by|per|according to|based on|with|for each|for every|ανα|κατα|με(?: βαση| κριτηριο)?|αναλογα με|για καθε)(?: (?:the|their|its|το|τον|την|τη|τα|καθε))?';
const KEYS = [['kind', 'file ?types?|types?|kinds?|extensions?|formats?|file ?formats?|category|categories|ειδοσ|ειδη|τυπο(?: αρχειου)?|τυπουσ|καταληξη|καταληξεισ|κατηγορια|κατηγοριεσ|μορφη'], ['month', 'months?|months? and years?|years? and months?|month taken|μηνα|μηνεσ|μηνα και (?:ετοσ|χρονο)|ετοσ και μηνα|χρονο και μηνα'], ['year', 'years?|year taken|ετοσ|ετη|χρονο|χρονια|χρονιεσ'], ['day', 'days?|ημερα|μερα|ημερεσ|μερεσ'], ['date', 'dates?|date taken|time|when they were taken|ημερομηνια|ημερομηνιεσ|χρονολογια']], ANY = KEYS.map(k => k[1]).join('|'), keyOf = w => KEYS.find(([, x]) => new RegExp(`^(?:${x})$`).test(w))[0];
const SORT = '(?:sort(?: out)?|organi[sz]e|arrange|group|file|divide|separate|split|put|tidy(?: up)?|order|classify|τακτοποιησε|τακτοποιησω|τακτοποιηση|οργανωσε|οργανωσω|οργανωση|ταξινομησε|ταξινομησω|ταξινομηση|χωρισε|χωρισω|ομαδοποιησε|ομαδοποιησω|βαλε|βαλω|μοιρασε|μοιρασω|συμμαζεψε|συμμαζεψω)', FIRM = /^(?:organi[sz]e|arrange|sort out|classify|τακτοποι|οργαν)/;
const INTO = '(?:into|in|to|inside|σε|μεσα σε)', NAMES = '(?:(?:the|their|all|τα|των|στα|απο τα) )*(?:file ?)?(?:names?|titles?|ονοματα)', OF = '(?:of|in|for|from|on|των|στισ|στα|απο|σε|τουσ|μου)';
/** A name for a folder, or a part of one for a file, as it can stand on every system. */
export const safe = (s, folder = false) => String(s).normalize('NFC').replace(folder ? /[<>:"|?*\\\u0000-\u001f]/g : /[<>:"|?*\\/\u0000-\u001f]/g, ' ').split('/').map(x => x.replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '')).filter(Boolean).join('/').slice(0, 120);
const bare = s => s.replace(/^["'“”«»‘’\s]+|["'“”«»‘’\s.;!?]+$/g, '');

/**
 * What a line wants done with files, or null: { do: 'sort', by, rest } | { do: 'move' | 'copy', to, rest } | { do: 'rename', how, rest, … }.
 * `rest` says which files, in the words of the line, or is ''. A new name keeps its capitals and its accents.
 */
export function tidies(text) {
  const raw = String(text).normalize('NFC').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim().replace(/[?;!.\s]+$/, ''); if (raw.length < 6 || raw.length > 160) return null;
  let s = fold(raw), at = 0; const p = POLITE.exec(s); if (p) { at = p[0].length; s = s.slice(at); } { const v = /^(\p{L}+ε)ισ(?= )/u.exec(s); if (v) { s = v[1] + s.slice(v[0].length); at += 2; } } s = s.replace(AFTER, ''); const el = /[α-ω]/.test(s), typed = x => { const i = s.lastIndexOf(x); return i < 0 ? x : raw.slice(at + i, at + i + x.length); }, out = o => ({ el, ...o, rest: (o.rest || '').trim() });
  let m = new RegExp(`^(${SORT}) (?:up )?(.+?)(?: ${INTO} (?:the )?${FOLDERS})?,? ${BY} (${ANY})(?:,? ${INTO} (?:the )?${FOLDERS})?$`).exec(s);
  // "Sort my photos by date" asks for an order on the page. Folders have to be named, or something that only makes sense with them.
  if (m && (keyOf(m[3]) !== 'date' || new RegExp(FOLDERS).test(s.replace(/^\S+ (?:my |the |this )?folder/, '')) || FIRM.test(m[1]))) return out({ do: 'sort', by: keyOf(m[3]) === 'date' ? 'month' : keyOf(m[3]), rest: m[2].replace(new RegExp(` ${INTO} (?:the )?${FOLDERS}$`), '') });
  m = new RegExp(`^(?:make|create|φτιαξε|φτιαξω|κανε|κανω|δημιουργησε) (?:a |εναν? )?${FOLDERS} ${BY} (${ANY})(?: (?:for|of|with|για|απο) (.+))?$`).exec(s); if (m) return out({ do: 'sort', by: keyOf(m[1]) === 'date' ? 'month' : keyOf(m[1]), rest: m[2] });
  m = new RegExp(`^${SORT} (?:up )?${BY} (${ANY})$`).exec(s); if (m && keyOf(m[1]) !== 'date') return out({ do: 'sort', by: keyOf(m[1]), rest: '' });
  m = new RegExp(`^${SORT} (?:up )?(.+?) ${INTO} (?:the )?${FOLDERS}$`).exec(s) || /^(?:organi[sz]e|arrange|sort out|τακτοποιησε|τακτοποιησω|οργανωσε|οργανωσω) (.+)$/.exec(s); if (m) return out({ do: 'sort', by: '', rest: m[1] });

  m = new RegExp(`^(?:replace|change|αντικαταστησε|αλλαξε|αλλαξω) (?:το |την |τη |all )?(.+?) (?:with|by|to|into|με|σε) (?:το |την |τη )?(.+?) (?:${OF} )?${NAMES}(?: ${OF} (.+))?$`).exec(s); if (m) return SPACE.test(bare(m[1])) ? out({ do: 'rename', how: 'spaces', with: sign(bare(typed(m[2]))), rest: m[3] }) : out({ do: 'rename', how: 'swap', find: bare(typed(m[1])), with: BLANK.test(bare(m[2])) ? ' ' : sign(bare(typed(m[2]))), rest: m[3] });
  m = new RegExp(`^(?:remove|delete|drop|strip|take out|get rid of|cut|βγαλε|βγαλω|αφαιρεσε|αφαιρεσω|σβησε|σβησω) (?:το |την |τη |τα |all |the )*(.+?) (?:from|in|out of|απο|στα) ${NAMES}(?: ${OF} (.+))?$`).exec(s); if (m) return SPACE.test(bare(m[1])) ? out({ do: 'rename', how: 'spaces', with: '_', rest: m[2] }) : out({ do: 'rename', how: 'swap', find: bare(typed(m[1])), with: '', rest: m[2] });
  m = new RegExp(`^(?:add|put|insert|προσθεσε|προσθεσω|βαλε|βαλω) (?:the |a |την |τη |το )?(?:prefix |προθεμα )?(.+?) (?:(at the (?:start|beginning|front) of|before|in front of|to the (?:start|beginning|front) of|at the end of|to the end of|after|to|in|on|στην αρχη απο|στην αρχη|στο τελοσ απο|στο τελοσ|μπροστα απο|μπροστα|πριν απο|μετα απο|σε) )?(?:each of |every )?${NAMES}(?: ${OF} (.+))?$`).exec(s);
  if (m) { const x = bare(m[1]); if (new RegExp(`^(?:${KEYS[4][1]}|day|days|ημερα|μερα)$`).test(x)) return out({ do: 'rename', how: 'date', keep: true, rest: m[3] }); if (/^(?:numbers?|αριθμουσ|αριθμο|αριθμηση)$/.test(x)) return out({ do: 'rename', how: 'number', to: '', keep: true, rest: m[3] }); return out({ do: 'rename', how: /end|after|τελοσ|μετα/.test(m[2] || '') ? 'behind' : 'front', with: bare(typed(m[1])), rest: m[3] }); }
  m = new RegExp(`^(?:make|turn|change|write|κανε|κανω|γραψε|μετατρεψε) ${NAMES}(?: ${OF} (.+?))? (?:to |into |σε |με )?(?:all )?(${LOWER})$`).exec(s) || new RegExp(`^(?:rename|μετονομασε|μετονομασω) (.+?) (?:to|in|into|with|σε|με) (?:all )?(${LOWER})$`).exec(s); if (m) return out({ do: 'rename', how: 'lower', rest: m[1] });
  m = /^(?:number|αριθμησε|αριθμησω) (.+)$/.exec(s); if (m) return out({ do: 'rename', how: 'number', to: '', keep: true, rest: m[1] });
  m = new RegExp(`^(?:rename|name|μετονομασε|μετονομασω|μετονομασια|ονομασε) (.+?),? ${BY} (${KEYS[4][1]}|day|ημερα|the day (?:they were )?taken|day (?:and|&) time|date (?:and|&) time|ημερομηνια και ωρα)(?: (?:they were |it was )?(?:taken|ληψησ|που τραβηχτηκαν))?$`).exec(s); if (m) return out({ do: 'rename', how: 'date', keep: false, rest: m[1] });
  m = /^(?:rename|name|μετονομασε|μετονομασω|ονομασε) (.+?) (?:to|as|into|σε|ωσ) (.+)$/.exec(s); if (m) { const to = safe(bare(typed(m[2])).replace(/\s*(?:0*1\s*,\s*0*2.*|#+|\d+(?:\.\.\.|…).*)$/, '')); return ONE.test(m[1]) || !to ? null : out({ do: 'rename', how: 'number', to, keep: false, rest: m[1] }); }
  m = /^(?:rename|μετονομασε|μετονομασω) (.+)$/.exec(s); if (m) return ONE.test(m[1]) ? null : out({ do: 'rename', how: '', rest: m[1] });

  // "Move everything in photos to Pictures": the goal stands behind the last of these words, except where a folder is called "Notes in English".
  const goal = (much, to) => new RegExp(`^(move|copy|put|μετακινησε|μετακινησω|μετεφερε|μεταφερε|μεταφερω|αντιγραψε|αντιγραψω|βαλε|βαλω) (?:all (?:of )?)?(${much}) (?:${to}) (?:(?:the|a|an|my|one|εναν?) )?(?:(new|νεο) )?(?:(?:folder|directory|φακελο) )?(?:(?:called|named|με ονομα|που λεγεται|με το ονομα) )?(.+?)(?: (folder|directory|φακελο))?$`).exec(s);
  m = (/^(?:move|copy) /.test(s) && goal('.+?', 'to|into')) || goal(el ? '.+' : '.+?', 'to|into|in|inside|under|σε|στο|στον|στη|στην|μεσα (?:σε|στο|στον)');
  if (m && !ONE.test(m[2])) { const to = safe(bare(typed(m[4])), true), named = /folder|directory|φακελο/.test(s.slice(m[1].length + m[2].length)), away = /^(?:the )?(?:trash|bin|recycle bin|usb|cloud|icloud|google drive|dropbox|phone|computer|laptop|καδο|κινητο|υπολογιστη|one place|order|zip|pdf|jpg|png|mp3|mp4)$/.test(fold(to)); if (to && !away && !new RegExp(`^${FOLDERS}$`).test(fold(to)) && (named || !/^(?:put|βαλ)/.test(m[1]))) return out({ do: /^(?:copy|αντιγρα)/.test(m[1]) ? 'copy' : 'move', to, rest: m[2] }); }
  return null;
}
const LOWER = 'lower ?-?case|small letters|lowercase letters|πεζα|μικρα(?: γραμματα)?', SPACE = /^(?:blank |empty |white ?)?(?:spaces?|whitespace|κενα|κενο)$/, BLANK = /^(?:a |ενα )?(?:spaces?|κενα|κενο)$/, ONE = /^(?:it|this|this file|that|the file|αυτο|αυτο το αρχειο|το αρχειο)$|\.[a-z0-9]{2,4}$/;
const sign = x => ({ underscore: '_', underscores: '_', 'κατω παυλα': '_', 'κατω παυλεσ': '_', dash: '-', dashes: '-', hyphen: '-', hyphens: '-', παυλα: '-', παυλεσ: '-', dot: '.', dots: '.', nothing: '', τιποτα: '' })[fold(x)] ?? safe(x);

/** Words for all the files: the line names no kind, day or folder of its own. */
export const EVERYTHING = /^(?:(?:all|of|my|the|these|this|every|everything|loose|messy|whole|here|in|inside|on|computer|folder|directory|desktop|downloads?|files?|stuff|things?|it|them|ολα|ολο|ολων|τα|το|των|τον|στον|αυτον|αυτα|μου|αρχεια|αρχειων|φακελο|φακελουσ|λη?ψεισ|επιφανεια|εργασιασ|την|τισ|πραγματα|εδω|σε|απο) ?)*$/;

const NAMED = {
  pictures: ['Pictures', 'Εικόνες', 'pictures|images|photos|pics|εικονεσ|φωτογραφιεσ'], shots: ['Screenshots', 'Στιγμιότυπα οθόνης', 'screenshots|στιγμιοτυπα(?: οθονησ)?'], videos: ['Videos', 'Βίντεο', 'videos|movies|films|βιντεο|ταινιεσ'], sounds: ['Music and recordings', 'Μουσική και ηχογραφήσεις', 'music|audio|sounds?|songs|music and recordings|μουσικη|ηχοι|τραγουδια|μουσικη και ηχογραφησεισ'],
  papers: ['Documents', 'Έγγραφα', 'documents|docs|papers|pdfs?|εγγραφα'], sheets: ['Spreadsheets', 'Υπολογιστικά φύλλα', 'spreadsheets|sheets|excel|υπολογιστικα φυλλα'], slides: ['Presentations', 'Παρουσιάσεις', 'presentations|slides|παρουσιασεισ'], books: ['Books', 'Βιβλία', 'books|e-?books|βιβλια'],
  packed: ['Archives', 'Συμπιεσμένα', 'archives|zips?|συμπιεσμενα'], setup: ['Installers', 'Εγκατάσταση', 'installers|setup|programs|apps|εγκατασταση|προγραμματα'], code: ['Code and data', 'Κώδικας και δεδομένα', 'code|data|scripts|code and data|κωδικασ'], fonts: ['Fonts', 'Γραμματοσειρές', 'fonts|γραμματοσειρεσ'],
};
const KIND = new Map([['pictures', PICTURES], ['videos', VIDEOS], ['sounds', [...SOUNDS, 'mid', 'midi', 'm3u', 'm3u8']], ['papers', 'pdf doc docx odt rtf txt md pages tex wpd'.split(' ')], ['sheets', 'xls xlsx xlsm ods csv tsv numbers'.split(' ')], ['slides', 'ppt pptx odp key'.split(' ')], ['books', 'epub mobi azw3 fb2 djvu'.split(' ')], ['packed', PACKED], ['setup', SETUP], ['code', 'html htm css js ts jsx tsx json xml yaml yml toml py ipynb java c h cpp cs go rs rb php sh bat ps1 sql db sqlite log ini cfg conf'.split(' ')], ['fonts', 'ttf otf woff woff2'.split(' ')]].flatMap(([k, l]) => l.map(e => [e, k]))), SCREEN = /(?:^|[^a-zα-ω])(?:screen ?shot|screen ?capture|screen recording|screenshot|στιγμιοτυπο)/;
export const kindFor = name => (PICTURES.includes(ending(name)) && SCREEN.test(fold(name)) ? 'shots' : KIND.get(ending(name)) || '');

const up = p => p.split('/').slice(0, -1).join('/'), tail = p => p.split('/').pop(), join = (...l) => l.filter(Boolean).join('/'), two = n => String(n).padStart(2, '0'), cut = name => { const m = /^(.+?)(\.(?:tar\.)?[^.\s/]{1,10})$/.exec(name); return m ? [m[1], m[2]] : [name, '']; };
const MARKS = /^(?:package\.json|pyproject\.toml|setup\.py|requirements\.txt|cargo\.toml|go\.mod|pom\.xml|build\.gradle(?:\.kts)?|composer\.json|gemfile|makefile|cmakelists\.txt|dockerfile|.+\.(?:sln|csproj|xcodeproj|als|aep|prproj|lrcat))$/i, PACKAGE = /\.(?:app|photoslibrary|bundle|framework|xcodeproj|fcpbundle|imovielibrary|logicx|band|rtfd|pages|numbers|key|lrdata|lrlibrary|kext|plugin)$/i;
/** The folders whose files belong to each other, such as the code of a program: a file that is moved out of one of them breaks it. */
export function bound(files) { const out = new Set(); for (const f of files) { if (MARKS.test(f.name)) out.add(up(f.path)); const l = f.path.split('/'); for (let i = 1; i < l.length; i++) if (PACKAGE.test(l[i - 1])) { out.add(l.slice(0, i).join('/')); break; } } return out; }
const inside = (path, set) => { for (let p = up(path); ; p = up(p)) { if (set.has(p)) return true; if (!p) return false; } };
/** The day of a file, and where it comes from: 'shot' the camera, 'name' its name, 'time' its last change. */
export const dayOfFile = f => (f.shot && f.shot !== dayIn(f.name) ? [f.shot, 'shot'] : dayIn(f.name) ? [dayIn(f.name), 'name'] : f.time > 0 ? [f.time, 'time'] : [0, '']);
/** A name with one of these cannot stand on a line of a script. */
const CONTROL = /[\u0000-\u001f\u007f\u2028\u2029]/;
const MATES = /^(?:xmp|aae|thm|srt|lrc|vtt|jpg_original|dop|pp3)$/, stemOf = f => join(up(f.path), cut(f.name)[0].replace(/\.(?:jpe?g|heic|png|dng|nef|cr2|cr3|arw|raf|orf|rw2|mov|mp4)$/i, '').toLowerCase());

/**
 * Which file goes where: { moves: [{ f, to }], stay: { same, bound, undated, unknown, long, odd }, from: { shot, name, time }, made: folders that are new, nested }.
 * `l` are the files that are meant, `files` all that are there. opts: dir (the folder in which it is done), deep (also files in folders under it), guess (a file that says no day goes by its last change), el.
 */
export function plan(want, l, files, { dir = '', deep = false, guess = false, el = false } = {}) {
  const shut = bound(files), stay = { same: 0, bound: 0, undated: 0, unknown: 0, long: 0, odd: 0 }, from = { shot: 0, name: 0, time: 0 }, taken = new Set(files.map(f => fold(f.path))), have = new Map(), mates = new Map(), picked = new Set(l), pairs = [], done = new Set(); let nested = 0;
  for (const f of files) { const p = f.path.split('/'); for (let i = 1; i < p.length; i++) { const d = p.slice(0, i).join('/'); have.set(d, d); } if (MATES.test(ending(f.name)) || VIDEOS.includes(ending(f.name)) || PICTURES.includes(ending(f.name))) { const k = stemOf(f); mates.set(k, [...(mates.get(k) || []), f]); } }
  /** A folder that is there under one of its usual names is used, and not a second one made beside it. */
  const place = k => { const [en, gr, alike] = NAMED[k], re = new RegExp(`^(?:${alike})$`), base = k === 'shots' ? place('pictures') : dir, kids = [...have.keys()].filter(d => up(d) === base && d !== base), got = kids.find(d => tail(d) === (el ? gr : en)) || kids.filter(d => re.test(fold(tail(d)))).sort()[0]; return got || join(base, el ? gr : en); }, places = new Map(), at = k => places.get(k) || places.set(k, place(k)).get(k);
  const inTime = want.how === 'number' || want.how === 'date', { compare } = new Intl.Collator(undefined, { numeric: true }), row = l.map(f => [f, inTime ? dayOfFile(f)[0] : 0]).sort((a, b) => a[1] - b[1] || compare(a[0].path, b[0].path)).map(x => x[0]);
  /** "Move them to Papers" means the folder Papers that is there already, wherever it is, or else a new one beside the folder that they come from. */
  const target = want.to && !want.to.includes('/') && want.do !== 'rename' ? [...have.keys()].filter(d => fold(tail(d)) === fold(want.to)).sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b))[0] || join(dir ? up(dir) : '', want.to) : want.to;
  const lies = f => up(f.path) === dir, counts = new Map(), wide = String(row.length).length;
  const film = f => VIDEOS.includes(ending(f.name)), pic = f => PICTURES.includes(ending(f.name)), mate = f => MATES.test(ending(f.name)), RANK = { shot: 0, name: 1, time: 2 };
  for (let f of row) {
    // The picture speaks for its film and for what an editor wrote about it, whichever of them comes first in the list.
    if (!done.has(f) && (mate(f) || (film(f) && want.by !== 'kind'))) f = (mates.get(stemOf(f)) || []).find(x => x !== f && picked.has(x) && !done.has(x) && (mate(f) ? !mate(x) : pic(x))) || f;
    if (done.has(f) || f.path === 'tidy.sh') continue; if (CONTROL.test(f.path)) { stay.odd++; continue; } if (inside(f.path, shut)) { stay.bound++; continue; } if (want.do !== 'rename' && !deep && !lies(f)) { nested++; continue; }
    // A photo and its short film, or what an editor wrote beside it, share a name and stay together.
    const group = [f, ...(mates.get(stemOf(f)) || []).filter(x => x !== f && !done.has(x) && (MATES.test(ending(x.name)) || (picked.has(x) && want.do !== 'move' && want.do !== 'copy') || (PICTURES.includes(ending(f.name)) && VIDEOS.includes(ending(x.name)) && want.by !== 'kind')))]; for (const x of group) done.add(x);
    let to = '', stem = null; const [day, by] = group.map(dayOfFile).sort((a, b) => RANK[a[1]] - RANK[b[1]])[0], d = new Date(day), dated = day && (by !== 'time' || guess);
    if (want.do === 'move' || want.do === 'copy') to = target; else if (want.do === 'sort') {
      if (want.by === 'kind') { const k = kindFor(f.name); if (!k) { stay.unknown++; continue; } to = at(k); } else { if (!dated) { stay.undated++; continue; } from[by]++; const y = String(d.getFullYear()), mo = `${y}-${two(d.getMonth() + 1)}`; to = join(dir, y, want.by === 'month' ? mo : want.by === 'day' ? `${mo}-${two(d.getDate())}` : ''); }
    } else if (want.do === 'rename') {
      const old = cut(f.name)[0]; to = up(f.path);
      if (want.how === 'date') { if (!dated) { stay.undated++; continue; } from[by]++; const hour = d.getHours() === 12 && !d.getMinutes() && !d.getSeconds(), s = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; stem = want.keep ? (old.startsWith(s) ? old : `${s} ${old}`) : hour ? s : `${s} ${two(d.getHours())}.${two(d.getMinutes())}.${two(d.getSeconds())}`; }
      else if (want.how === 'number') { const n = (counts.get(to) || 0) + 1; counts.set(to, n); const no = String(n).padStart(Math.max(2, wide), '0'); stem = want.keep ? `${no} ${old.replace(/^\d{1,4}[ ._-]+(?=\S)/, '')}` : `${want.to} ${no}`; }
      else if (want.how === 'lower') stem = old.toLowerCase(); else if (want.how === 'spaces') stem = old.trim().replace(/\s+/g, want.with); else if (want.how === 'swap') stem = swap(old, want.find, want.with).replace(/\s+/g, ' ').trim(); else if (want.how === 'front') stem = `${want.with}${/[\s_.-]$/.test(want.with) ? '' : ' '}${old}`; else if (want.how === 'behind') stem = `${old}${/^[\s_.-]/.test(want.with) ? '' : ' '}${want.with}`;
      if (!stem) { stay.same++; continue; }
    }
    if (want.do !== 'rename' && to && f.path.startsWith(to + '/')) { stay.same += group.length; if (from[by] && want.do === 'sort' && want.by !== 'kind') from[by]--; continue; } pairs.push([group, to, stem]);
  }
  const moves = [], gone = want.do === 'copy' ? new Set() : new Set(pairs.flatMap(([g]) => g.map(f => fold(f.path)))), used = new Set(), free = p => { const k = fold(p); return !used.has(k) && (!taken.has(k) || gone.has(k)); };
  for (const [group, to, stem] of pairs) {
    const names = n => group.map(f => { const [old, e] = cut(f.name); return join(to, `${stem ?? old}${n > 1 ? ` (${n})` : ''}${want.how === 'lower' ? e.toLowerCase() : e}`); }); let n = 1, l2 = names(1);
    // Somebody who sorts again finds the files where they are. A name that another file keeps gets a number.
    if (group.every((f, i) => f.path === l2[i])) { stay.same += group.length; for (const f of group) used.add(fold(f.path)); continue; } while (!l2.every(free) && n < 9999) l2 = names(++n); if (l2.some(p => new TextEncoder().encode(tail(p)).length > 240)) { stay.long += group.length; for (const f of group) used.add(fold(f.path)); continue; }
    group.forEach((f, i) => { used.add(fold(l2[i])); if (f.path !== l2[i]) moves.push({ f, to: l2[i] }); else stay.same++; });
  }
  const made = [...new Set(moves.flatMap(m => { const l3 = m.to.split('/'); return l3.slice(1).map((x, i) => l3.slice(0, i + 1).join('/')); }))].filter(d => !have.has(d)).sort(); return { moves, stay, from, made, nested };
}
function swap(name, find, put) { const a = fold(name), b = fold(find); if (!b) return name; let out = '', i = 0; for (let j; (j = a.indexOf(b, i)) >= 0; i = j + b.length) out += name.slice(i, j) + put; return out + name.slice(i); }

/** Moves in an order in which no name is taken when its turn comes. One that only changes capitals, or takes part in a ring, goes by a name between. */
export function steps(moves, copy = false) {
  if (copy) return moves.map(m => [m.f.path, m.to]); const left = new Map(moves.map(m => [fold(m.f.path), [m.f.path, m.to]])), out = [], last = [];
  while (left.size) { let moved = false; for (const [k, [a, b]] of left) if (!left.has(fold(b))) { out.push([a, b]); left.delete(k); moved = true; } if (moved) continue; const [k, [a, b]] = left.entries().next().value, mid = `${a}.teddy-tidy`; out.push([a, mid]); left.delete(k); last.push([mid, b]); if (!left.has(fold(b))) { out.push(last.pop()); } else left.set(fold(mid), last.pop()); }
  return out;
}
const sh = p => `'./${p.replace(/'/g, `'\\''`)}'`, ps = p => `'${p.replace(/\//g, '\\').replace(/['‘’‚‛]/g, x => x + x)}'`;
/** The script for a Mac or Linux. Run with the word undo it takes everything back. */
export function forShell(moves, { folder, copy = false, made = [], now = Date.now() }) {
  const l = steps(moves, copy), day = dayOf(now), clean = folder.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029]/g, ' ');
  return `#!/bin/sh
# ${copy ? 'Copies' : 'Moves or renames'} ${moves.length} ${moves.length === 1 ? 'file' : 'files'} in the folder ${clean}. Written by teddyOS on ${day}.
# It deletes nothing and writes over nothing. Run it inside that folder:  sh tidy.sh
# To take it back:  sh tidy.sh undo${copy ? '  (this removes only the copies that are still the same as their original)' : ''}
if [ ! -e ${sh(l[0][0])} ] && [ ! -e ${sh(l.at(-1)[1])} ]; then echo "This is not the folder that the script was written for. Nothing was changed."; exit 1; fi
ok=0; left=0
go() {
  if [ ! -e "$1" ]; then printf 'Not here: %s\\n' "$1"; left=$((left+1))
  elif [ -e "$2" ]; then printf 'Left alone, because the name is taken: %s\\n' "$2"; left=$((left+1))
  elif mkdir -p "$(dirname "$2")" && ${copy ? 'cp -p' : 'mv'} "$1" "$2"; then case "$2" in *.teddy-tidy) ;; *) ok=$((ok+1));; esac
  else left=$((left+1)); fi
}
${copy ? `back() { if [ -e "$2" ] && cmp -s "$1" "$2"; then rm "$2" && ok=$((ok+1)); else printf 'Left alone: %s\n' "$2"; left=$((left+1)); fi; }\n` : ''}if [ "$1" = undo ]; then
${l.slice().reverse().map(([a, b]) => (copy ? `back ${sh(a)} ${sh(b)}` : `go ${sh(b)} ${sh(a)}`)).join('\n')}
${made.length ? made.slice().reverse().map(d => `rmdir ${sh(d)} 2>/dev/null`).join('\n') + '\n' : ''}else
${l.map(([a, b]) => `go ${sh(a)} ${sh(b)}`).join('\n')}
fi
echo "Done: $ok. Left alone: $left."
`;
}
/** The lines for Windows, to paste into PowerShell. `undo` gives the ones that take it back. The calls to .NET take a name as it is, also with a [ in it, and never write over a file. */
export function forWindows(moves, { folder, copy = false, made = [], undo = false }) {
  let l = steps(moves, copy); if (undo) l = l.slice().reverse().map(([a, b]) => (copy ? [a, b] : [b, a])); const clean = folder.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029]/g, ' '), back = copy && undo;
  return `# ${undo ? 'Takes back what was done' : `${copy ? 'Copies' : 'Moves or renames'} ${moves.length} ${moves.length === 1 ? 'file' : 'files'}`} in the folder ${clean}. ${back ? 'It removes only copies that are still the same as their original.' : 'It deletes nothing and writes over nothing.'}
& {
$here = (Get-Location).ProviderPath; $script:ok = 0; $script:left = 0
function at($p) { [IO.Path]::Combine($here, $p) }
if (-not [IO.File]::Exists((at ${ps(l[0][0])})) -and -not [IO.File]::Exists((at ${ps(l.at(-1)[1])}))) { 'This is not the folder that these lines were written for. Nothing was changed.'; return }
function go($a, $b) {
  $x = at $a; $y = at $b
  if (-not [IO.File]::Exists($x)) { "Not here: $a"; $script:left++; return }
${back ? `  if (-not [IO.File]::Exists($y) -or (Get-FileHash -LiteralPath $x).Hash -ne (Get-FileHash -LiteralPath $y).Hash) { "Left alone: $b"; $script:left++; return }
  try { [IO.File]::Delete($y); $script:ok++ } catch { "Left alone: $b"; $script:left++ }` : `  if ([IO.File]::Exists($y) -or [IO.Directory]::Exists($y)) { "Left alone, because the name is taken: $b"; $script:left++; return }
  try { [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($y)); [IO.File]::${copy ? 'Copy' : 'Move'}($x, $y); if (-not $b.EndsWith('.teddy-tidy')) { $script:ok++ } } catch { "Left alone: $a"; $script:left++ }`}
}
${l.map(([a, b]) => `go ${ps(a)} ${ps(b)}`).join('\n')}
${undo && made.length ? made.slice().reverse().map(d => `try { [IO.Directory]::Delete((at ${ps(d)})) } catch { }`).join('\n') + '\n' : ''}"Done: $script:ok. Left alone: $script:left."
}
`;
}
