// "What can I delete", "how many words are in my notes", "what do I have to do", "rename my photos": what somebody wants to get done with a folder. Rules only, in English and Greek. No network and no DOM.
export const PACKED = 'zip rar 7z tar gz tgz bz2 xz zst'.split(' '), SETUP = 'dmg pkg exe msi deb rpm apk appimage iso'.split(' ');

const MY = '(?:(?:my|the|this|these|all|of|old) )*', DISK = '(?: (?:on|in|from) (?:my |the |this )*(?:disk|drive|computer|laptop|mac|pc|folder))?';
const SPARE = new RegExp(`^(?:(?:what|which(?: files| ones)?|files) (?:can|could|should|may) i (?:safely )?(?:delete|remove|get rid of|throw away)(?: safely| here| from here)?|(?:what|which)(?: files)? (?:is|are) (?:safe to delete|not needed|useless|junk)|(?:how (?:do|can) i )?(?:free|clear|make|save|get)(?: up)?(?: some| more)* (?:disk |storage )?(?:space|room)${DISK}|(?:how (?:do|can) i )?(?:clean|tidy|declutter)(?: up)? ${MY}(?:folders?|disk|files|downloads|computer)|${MY}(?:junk|useless|unneeded|unnecessary|temporary|temp|leftover) files${DISK}|(?:τι|ποια(?: αρχεια)?) (?:μπορω|πρεπει|επιτρεπεται) να (?:σβησω|διαγραψω|πεταξω)|ποια(?: αρχεια)? (?:δεν χρειαζομαι|ειναι (?:αχρηστα|περιττα))|(?:(?:πωσ|θελω) (?:να |θα |μπορω να )?)?(?:ελευθερωσω|ελευθερωσε|αδειασω|κανω|εξοικονομησω|κερδισω) (?:λιγο )?χωρο(?: στον (?:δισκο|υπολογιστη)(?: μου)?)?|(?:(?:πωσ|θελω) (?:να |μπορω να )?)?(?:καθαρισε|καθαρισω|ξεκαθαρισε|ξεκαθαρισω|συμμαζεψε|συμμαζεψω) (?:(?:τον|το|τα|τουσ) )?(?:φακελο|φακελουσ|δισκο|αρχεια|υπολογιστη)(?: μου)?|(?:τα )?(?:αχρηστα|περιττα|προσωρινα) αρχεια)$`);
const TODO = /^(?:(?:(?:find|show|list|see|what are|me|all|any|the|my|open) )*(?:todos?|to-dos?|to do lists?|to-do lists?|todo lists?|fixmes?|(?:open|unfinished|pending|remaining) (?:tasks|items))(?: (?:in|from) (?:(?:my|the|these|this|all) )*(?:files?|notes|folders?|code|projects?))?|what(?:'?s| is)? left to do|what (?:do i (?:still )?(?:have|need)|else do i have) to do(?: today| next)?|τι (?:αλλο )?εχω να κανω(?: σημερα)?|τι (?:μου )?(?:εμεινε|μενει) να κανω|(?:(?:οι|ολεσ|βρεσ|δειξε|μου|τισ|ποιεσ|ειναι) )*εκκρεμοτητεσ(?: μου)?|(?:η )?λιστα (?:με )?(?:τισ )?(?:εκκρεμοτητεσ|εργασιεσ)(?: μου)?)$/;
const SUM = /^(?:(?:count|how many|number of|what is the number of|ποσεσ|μετρησε(?: τισ)?|ποσεσ ειναι οι) )(?:the )?(lines|words|γραμμεσ|λεξεισ)(?= |$) ?(.*)$/;
const CHANGE = /^(?:(?:please|can you|could you|help me|i want to|i need to|how (?:do|can) i|μπορεισ να|θελω να|πωσ (?:να|μπορω να)|βοηθησε με να) )*(delete|remove|erase|trash|rename|move|copy|convert|compress|zip|unzip|extract|resize|merge|print|σβησε|σβησω|διαγραψε|διαγραψω|μετονομασε|μετονομασω|μετακινησε|μετακινησω|μετεφερε|μεταφερω|μετατρεψε|μετατρεψω|συμπιεσε|συμπιεσω|αντιγραψε|αντιγραψω|τυπωσε|εκτυπωσε)(?: all)? (.+?)(?: (?:to|into|as|by|with|σε|στο|στον|στη|στην) (?!the name|name|ονομα).+)?$/;

/** { ask: 'spare' | 'todo' } or { ask: 'sum', unit: 'lines' | 'words', rest } or { ask: 'change', rest }, or null. `rest` says which files are meant. */
export function asks(s) {
  if (SPARE.test(s)) return { ask: 'spare' }; if (TODO.test(s)) return { ask: 'todo' }; const n = SUM.exec(s); if (n) return { ask: 'sum', unit: /^(?:l|γ)/.test(n[1]) ? 'lines' : 'words', rest: n[2] };
  const c = CHANGE.exec(s); return c ? { ask: 'change', rest: c[2] } : null;
}

const HALF = /\.(?:crdownload|part|partial|download|tmp|temp|bak|old|swp|dmp)$|^~\$|~$/i, AGAIN = /(?: \(\d{1,2}\)| copy(?: \d{1,2})?| - copy| - αντίγραφο| αντίγραφο(?: \d{1,2})?)(?=\.[^.]+$|$)/iu, YEAR = 365 * 864e5;
/** What may not be needed any more, in groups that share no file: [{ key, files, bytes }], the biggest first. Nothing is opened for it, and nothing is deleted. */
export function spare(files, now = Date.now()) {
  const dirs = new Set(), names = new Set(files.map(f => f.path)), end = f => (/\.([a-z0-9]{1,8})$/i.exec(f.name)?.[1] || '').toLowerCase(), m = new Map(); for (const f of files) { const l = f.path.split('/'); for (let i = 1; i < l.length; i++) dirs.add(l.slice(0, i).join('/')); }
  for (const f of files) {
    const e = end(f), first = f.path.replace(AGAIN, ''), key = SETUP.includes(e) ? 'setup' : HALF.test(f.name) ? 'half' : PACKED.includes(e) && dirs.has(f.path.replace(/(?:\.tar)?\.[a-z0-9]+$/i, '')) ? 'packed' : f.size === 0 ? 'empty' : first !== f.path && names.has(first) ? 'again' : f.size >= 1e8 && f.time > 0 && now - f.time > YEAR ? 'large' : ''; if (!key) continue;
    const g = m.get(key) || m.set(key, { key, files: [], bytes: 0 }).get(key); g.files.push(f); g.bytes += f.size || 0;
  }
  for (const g of m.values()) g.files.sort((a, b) => b.size - a.size || a.path.localeCompare(b.path)); return [...m.values()].sort((a, b) => b.bytes - a.bytes || b.files.length - a.files.length);
}
