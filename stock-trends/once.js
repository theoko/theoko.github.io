// What the pages load once and share. drop() forgets all of it, so that a page that stays open can show what was collected since.
const kept = [];
/** Runs f when it is first asked and gives the same promise to everybody after that. An answer that failed is asked for again by the next one. */
export const once = f => { let p; const g = () => (p ||= f().catch(e => { p = null; throw e; })); g.drop = () => { p = null; }; kept.push(g.drop); return g; };
/** For what is kept in another way: f runs at every drop(). */
export const onDrop = f => { kept.push(f); };
export const drop = () => { for (const f of kept) f(); };
